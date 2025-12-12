using backend_comandera.Data;
using backend_comandera.DTOs;
using backend_comandera.Models;
using backend_comandera.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace backend_comandera.Services
{
    public interface IOrderService
    {
        Task<List<OrderDto>> GetAllAsync();
        Task<List<OrderDto>> GetByTableAsync(int tableId);
        Task<List<OrderDto>> GetActiveAsync();
        Task<OrderDto?> GetByIdAsync(int id);
        Task<OrderDto?> CreateAsync(CreateOrderRequest request, int userId);
        Task<OrderDto?> UpdateAsync(int id, UpdateOrderRequest request);
        Task<OrderDto?> AddItemAsync(int orderId, AddOrderItemRequest request);
        Task<bool> RemoveItemAsync(int orderId, int itemId);
        Task<OrderDto?> UpdateItemAsync(int orderId, int itemId, UpdateOrderItemRequest request);
        Task<bool> DeleteAsync(int id);
    }

    public class OrderService : IOrderService
    {
        private readonly ApplicationDbContext _context;
        private readonly ITableService _tableService;
        private readonly IPrinterService _printerService;

        public OrderService(ApplicationDbContext context, ITableService tableService, IPrinterService printerService)
        {
            _context = context;
            _tableService = tableService;
            _printerService = printerService;
        }

        public async Task<List<OrderDto>> GetAllAsync()
        {
            return await _context.Orders
                .Include(o => o.Table)
                .Include(o => o.User)
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                        .ThenInclude(p => p.Category)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => MapToDto(o))
                .ToListAsync();
        }

        public async Task<List<OrderDto>> GetByTableAsync(int tableId)
        {
            return await _context.Orders
                .Where(o => o.TableId == tableId && o.Status != OrderStatus.Paid && o.Status != OrderStatus.Cancelled)
                .Include(o => o.Table)
                .Include(o => o.User)
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                        .ThenInclude(p => p.Category)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => MapToDto(o))
                .ToListAsync();
        }

        public async Task<List<OrderDto>> GetActiveAsync()
        {
            return await _context.Orders
                .Where(o => o.Status != OrderStatus.Paid && o.Status != OrderStatus.Cancelled)
                .Include(o => o.Table)
                .Include(o => o.User)
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                        .ThenInclude(p => p.Category)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => MapToDto(o))
                .ToListAsync();
        }

        public async Task<OrderDto?> GetByIdAsync(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Table)
                .Include(o => o.User)
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                        .ThenInclude(p => p.Category)
                .FirstOrDefaultAsync(o => o.Id == id);

            return order == null ? null : MapToDto(order);
        }

        public async Task<OrderDto?> CreateAsync(CreateOrderRequest request, int userId)
        {
            var table = await _context.Tables.FindAsync(request.TableId);
            if (table == null) return null;

            var order = new Order
            {
                TableId = request.TableId,
                UserId = userId,
                Notes = request.Notes,
                DiscountPercent = request.DiscountPercent,
                Status = OrderStatus.Pending
            };

            // Add items if provided
            foreach (var itemRequest in request.Items)
            {
                var product = await _context.Products.FindAsync(itemRequest.ProductId);
                if (product != null)
                {
                    var orderItem = new OrderItem
                    {
                        ProductId = itemRequest.ProductId,
                        Quantity = itemRequest.Quantity,
                        UnitPrice = product.Price,
                        Notes = itemRequest.Notes
                    };
                    orderItem.CalculateSubtotal();
                    order.Items.Add(orderItem);
                }
            }

            order.CalculateTotals();

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // Update table status
            await _tableService.UpdateTableStatusFromOrders(order.TableId);

            var createdOrderDto = await GetByIdAsync(order.Id);
            
            // Auto-print order to Kitchen/Bar
            if (createdOrderDto != null)
            {
                // Fire and forget printing to avoid blocking response
                _ = _printerService.PrintOrderAsync(createdOrderDto);
            }

            return createdOrderDto;
        }

        public async Task<OrderDto?> UpdateAsync(int id, UpdateOrderRequest request)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return null;

            if (request.Status != null && Enum.TryParse<OrderStatus>(request.Status, out var status))
            {
                order.Status = status;
                if (status == OrderStatus.Paid || status == OrderStatus.Cancelled)
                {
                    order.CompletedAt = DateTime.UtcNow;
                }
            }
            if (request.Notes != null) order.Notes = request.Notes;
            
            // Update Ticket PaymentMethod if provided
            if (!string.IsNullOrEmpty(request.PaymentMethod))
            {
                // Ensure Ticket is loaded
                var ticket = await _context.Tickets.FirstOrDefaultAsync(t => t.OrderId == id);
                if (ticket != null)
                {
                    ticket.PaymentMethod = request.PaymentMethod;
                }
            }
            if (request.DiscountPercent.HasValue)
            {
                order.DiscountPercent = request.DiscountPercent.Value;
                order.CalculateTotals();
            }

            order.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Update table status
            await _tableService.UpdateTableStatusFromOrders(order.TableId);

            return await GetByIdAsync(order.Id);
        }

        public async Task<OrderDto?> AddItemAsync(int orderId, AddOrderItemRequest request)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null) return null;

            var product = await _context.Products.FindAsync(request.ProductId);
            if (product == null) return null;

            // Check if item already exists
            var existingItem = order.Items.FirstOrDefault(i => i.ProductId == request.ProductId && i.Notes == request.Notes);
            if (existingItem != null)
            {
                existingItem.Quantity += request.Quantity;
                existingItem.CalculateSubtotal();
            }
            else
            {
                var orderItem = new OrderItem
                {
                    OrderId = orderId,
                    ProductId = request.ProductId,
                    Quantity = request.Quantity,
                    UnitPrice = product.Price,
                    Notes = request.Notes
                };
                orderItem.CalculateSubtotal();
                order.Items.Add(orderItem);
            }

            order.CalculateTotals();
            await _context.SaveChangesAsync();

            return await GetByIdAsync(orderId);
        }

        public async Task<bool> RemoveItemAsync(int orderId, int itemId)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null) return false;

            var item = order.Items.FirstOrDefault(i => i.Id == itemId);
            if (item == null) return false;

            order.Items.Remove(item);
            _context.OrderItems.Remove(item);

            order.CalculateTotals();
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<OrderDto?> UpdateItemAsync(int orderId, int itemId, UpdateOrderItemRequest request)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null) return null;

            var item = order.Items.FirstOrDefault(i => i.Id == itemId);
            if (item == null) return null;

            if (request.Quantity.HasValue)
            {
                if (request.Quantity.Value <= 0)
                {
                    order.Items.Remove(item);
                    _context.OrderItems.Remove(item);
                }
                else
                {
                    item.Quantity = request.Quantity.Value;
                }
            }
            
            // Actualizar precio unitario (solo Admin debería poder hacer esto)
            if (request.UnitPrice.HasValue && request.UnitPrice.Value >= 0)
            {
                item.UnitPrice = request.UnitPrice.Value;
            }
            
            // Recalcular subtotal del item
            item.CalculateSubtotal();
            
            if (request.Notes != null) item.Notes = request.Notes;

            order.CalculateTotals();
            await _context.SaveChangesAsync();

            return await GetByIdAsync(orderId);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null) return false;

            order.Status = OrderStatus.Cancelled;
            order.CompletedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _tableService.UpdateTableStatusFromOrders(order.TableId);

            return true;
        }

        private static OrderDto MapToDto(Order order)
        {
            return new OrderDto
            {
                Id = order.Id,
                TableId = order.TableId,
                TableName = order.Table?.Name ?? "",
                UserId = order.UserId,
                UserName = order.User?.FullName ?? order.User?.Username ?? "",
                Status = order.Status.ToString(),
                Subtotal = order.Subtotal,
                TaxRate = order.TaxRate,
                TaxAmount = order.TaxAmount,
                DiscountPercent = order.DiscountPercent,
                DiscountAmount = order.DiscountAmount,
                Total = order.Total,
                Notes = order.Notes,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt,
                Items = order.Items.Select(i => new OrderItemDto
                {
                    Id = i.Id,
                    ProductId = i.ProductId,
                    ProductName = i.Product?.Name ?? "",
                    CategoryName = i.Product?.Category?.Name ?? "", // Populate CategoryName
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    Subtotal = i.Subtotal,
                    Notes = i.Notes
                }).ToList()
            };
        }
    }
}

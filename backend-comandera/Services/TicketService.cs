using backend_comandera.Data;
using backend_comandera.DTOs;
using backend_comandera.Models;
using backend_comandera.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace backend_comandera.Services
{
    public interface ITicketService
    {
        Task<List<TicketDto>> GetAllAsync();
        Task<TicketDto?> GetByIdAsync(int id);
        Task<TicketDto?> GetByOrderIdAsync(int orderId);
        Task<TicketDto?> CreateAsync(CreateTicketRequest request);
        Task<bool> MarkAsPrintedAsync(int id);
    }

    public class TicketService : ITicketService
    {
        private readonly ApplicationDbContext _context;
        private readonly IOrderService _orderService;
        private readonly IPrinterService _printerService;

        public TicketService(ApplicationDbContext context, IOrderService orderService, IPrinterService printerService)
        {
            _context = context;
            _orderService = orderService;
            _printerService = printerService;
        }

        public async Task<List<TicketDto>> GetAllAsync()
        {
            var tickets = await _context.Tickets
                .Include(t => t.Order)
                    .ThenInclude(o => o!.Table)
                .Include(t => t.Order)
                    .ThenInclude(o => o!.User)
                .Include(t => t.Order)
                    .ThenInclude(o => o!.Items)
                        .ThenInclude(i => i.Product)
                .OrderByDescending(t => t.GeneratedAt)
                .ToListAsync();

            var result = new List<TicketDto>();
            foreach (var ticket in tickets)
            {
                var orderDto = await _orderService.GetByIdAsync(ticket.OrderId);
                if (orderDto != null)
                {
                    result.Add(new TicketDto
                    {
                        Id = ticket.Id,
                        OrderId = ticket.OrderId,
                        TicketNumber = ticket.TicketNumber,
                        GeneratedAt = ticket.GeneratedAt,
                        IsPrinted = ticket.IsPrinted,
                        PaymentMethod = ticket.PaymentMethod,
                        Order = orderDto
                    });
                }
            }

            return result;
        }

        public async Task<TicketDto?> GetByIdAsync(int id)
        {
            var ticket = await _context.Tickets
                .Include(t => t.Order)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (ticket == null) return null;

            var orderDto = await _orderService.GetByIdAsync(ticket.OrderId);
            if (orderDto == null) return null;

            return new TicketDto
            {
                Id = ticket.Id,
                OrderId = ticket.OrderId,
                TicketNumber = ticket.TicketNumber,
                GeneratedAt = ticket.GeneratedAt,
                IsPrinted = ticket.IsPrinted,
                PaymentMethod = ticket.PaymentMethod,
                Order = orderDto
            };
        }

        public async Task<TicketDto?> GetByOrderIdAsync(int orderId)
        {
            var ticket = await _context.Tickets
                .FirstOrDefaultAsync(t => t.OrderId == orderId);

            if (ticket == null) return null;

            return await GetByIdAsync(ticket.Id);
        }

        public async Task<TicketDto?> CreateAsync(CreateTicketRequest request)
        {
            var order = await _context.Orders
                .Include(o => o.Ticket)
                .FirstOrDefaultAsync(o => o.Id == request.OrderId);

            if (order == null) return null;

            // Check if ticket already exists
            if (order.Ticket != null)
            {
                // If the order is paid but the ticket has a different payment method (e.g. was printed before payment), update it
                // We trust the request.PaymentMethod if the order is being paid now, or if we are correcting it.
                // However, without Order.PaymentMethod source of truth, we rely on the Ticket's current state or the Service update logic.
                
                if (order.Status == OrderStatus.Paid && !string.IsNullOrEmpty(request.PaymentMethod) && order.Ticket.PaymentMethod != request.PaymentMethod)
                {
                    order.Ticket.PaymentMethod = request.PaymentMethod;
                    await _context.SaveChangesAsync();
                }

                var existingTicket = await GetByIdAsync(order.Ticket.Id);
                // Print Ticket
                if (existingTicket != null) _ = _printerService.PrintCustomerTicketAsync(existingTicket);

                return existingTicket;
            }

            var ticket = new Ticket
            {
                OrderId = request.OrderId,
                TicketNumber = Ticket.GenerateTicketNumber(),
                PaymentMethod = request.PaymentMethod,
                GeneratedAt = DateTime.UtcNow
            };

            _context.Tickets.Add(ticket);

            await _context.SaveChangesAsync();

            var createdTicket = await GetByIdAsync(ticket.Id);
             // Print Ticket
            if (createdTicket != null) _ = _printerService.PrintCustomerTicketAsync(createdTicket);

            return createdTicket;
        }

        public async Task<bool> MarkAsPrintedAsync(int id)
        {
            var ticket = await _context.Tickets.FindAsync(id);
            if (ticket == null) return false;

            ticket.IsPrinted = true;
            ticket.PrintedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return true;
        }
    }
}

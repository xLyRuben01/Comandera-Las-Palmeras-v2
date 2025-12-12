using backend_comandera.Data;
using backend_comandera.DTOs;
using backend_comandera.Models;
using backend_comandera.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace backend_comandera.Services
{
    public interface ITableService
    {
        Task<List<TableDto>> GetAllAsync();
        Task<TableDto?> GetByIdAsync(int id);
        Task<TableDto?> CreateAsync(CreateTableRequest request);
        Task<TableDto?> UpdateAsync(int id, UpdateTableRequest request);
        Task<bool> DeleteAsync(int id);
        Task UpdateTableStatusFromOrders(int tableId);
    }

    public class TableService : ITableService
    {
        private readonly ApplicationDbContext _context;

        public TableService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<TableDto>> GetAllAsync()
        {
            return await _context.Tables
                .Where(t => t.IsActive)
                .Select(t => new TableDto
                {
                    Id = t.Id,
                    Name = t.Name,
                    Description = t.Description,
                    Status = t.Status.ToString(),
                    Capacity = t.Capacity,
                    PositionX = t.PositionX,
                    PositionY = t.PositionY,
                    ActiveOrdersCount = t.Orders.Count(o => o.Status != OrderStatus.Paid && o.Status != OrderStatus.Cancelled)
                })
                .OrderBy(t => t.PositionY)
                .ThenBy(t => t.PositionX)
                .ToListAsync();
        }

        public async Task<TableDto?> GetByIdAsync(int id)
        {
            var table = await _context.Tables
                .Include(t => t.Orders.Where(o => o.Status != OrderStatus.Paid && o.Status != OrderStatus.Cancelled))
                .FirstOrDefaultAsync(t => t.Id == id && t.IsActive);

            if (table == null) return null;

            return new TableDto
            {
                Id = table.Id,
                Name = table.Name,
                Description = table.Description,
                Status = table.Status.ToString(),
                Capacity = table.Capacity,
                PositionX = table.PositionX,
                PositionY = table.PositionY,
                ActiveOrdersCount = table.Orders.Count
            };
        }

        public async Task<TableDto?> CreateAsync(CreateTableRequest request)
        {
            var table = new Table
            {
                Name = request.Name,
                Description = request.Description,
                Capacity = request.Capacity,
                PositionX = request.PositionX,
                PositionY = request.PositionY,
                Status = TableStatus.Free
            };

            _context.Tables.Add(table);
            await _context.SaveChangesAsync();

            return new TableDto
            {
                Id = table.Id,
                Name = table.Name,
                Description = table.Description,
                Status = table.Status.ToString(),
                Capacity = table.Capacity,
                PositionX = table.PositionX,
                PositionY = table.PositionY,
                ActiveOrdersCount = 0
            };
        }

        public async Task<TableDto?> UpdateAsync(int id, UpdateTableRequest request)
        {
            var table = await _context.Tables.FindAsync(id);
            if (table == null) return null;

            if (request.Name != null) table.Name = request.Name;
            if (request.Description != null) table.Description = request.Description;
            if (request.Capacity.HasValue) table.Capacity = request.Capacity.Value;
            if (request.PositionX.HasValue) table.PositionX = request.PositionX.Value;
            if (request.PositionY.HasValue) table.PositionY = request.PositionY.Value;
            if (request.Status != null && Enum.TryParse<TableStatus>(request.Status, out var status))
            {
                table.Status = status;
            }

            await _context.SaveChangesAsync();

            var activeOrdersCount = await _context.Orders
                .CountAsync(o => o.TableId == id && o.Status != OrderStatus.Paid && o.Status != OrderStatus.Cancelled);

            return new TableDto
            {
                Id = table.Id,
                Name = table.Name,
                Description = table.Description,
                Status = table.Status.ToString(),
                Capacity = table.Capacity,
                PositionX = table.PositionX,
                PositionY = table.PositionY,
                ActiveOrdersCount = activeOrdersCount
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var table = await _context.Tables.FindAsync(id);
            if (table == null) return false;

            table.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task UpdateTableStatusFromOrders(int tableId)
        {
            var table = await _context.Tables.FindAsync(tableId);
            if (table == null) return;

            var hasActiveOrders = await _context.Orders
                .AnyAsync(o => o.TableId == tableId && o.Status != OrderStatus.Paid && o.Status != OrderStatus.Cancelled);

            table.Status = hasActiveOrders ? TableStatus.Occupied : TableStatus.Free;
            await _context.SaveChangesAsync();
        }
    }
}

using backend_comandera.Data;
using backend_comandera.DTOs;
using backend_comandera.Models;
using Microsoft.EntityFrameworkCore;

namespace backend_comandera.Services
{
    public interface IStatsService
    {
        Task<DailySalesDto> GetDailySalesAsync();
        Task<List<SalesHistoryDto>> GetSalesHistoryAsync(string period, DateTime? startDate, DateTime? endDate);
    }

    public class StatsService : IStatsService
    {
        private readonly ApplicationDbContext _context;

        public StatsService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DailySalesDto> GetDailySalesAsync()
        {
            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);

            var tickets = await _context.Tickets
                .Include(t => t.Order)
                .Where(t => t.GeneratedAt >= today && t.GeneratedAt < tomorrow)
                .ToListAsync();

            var total = tickets.Sum(t => t.Order?.Total ?? 0);
            var cash = tickets.Where(t => t.PaymentMethod == "Efectivo").Sum(t => t.Order?.Total ?? 0);
            var card = tickets.Where(t => t.PaymentMethod == "Tarjeta").Sum(t => t.Order?.Total ?? 0);

            return new DailySalesDto
            {
                Date = today,
                TotalSales = total,
                CashSales = cash,
                CardSales = card,
                TicketCount = tickets.Count
            };
        }

        public async Task<List<SalesHistoryDto>> GetSalesHistoryAsync(string period, DateTime? startDate, DateTime? endDate)
        {
            var query = _context.Tickets.Include(t => t.Order).AsQueryable();

            if (startDate.HasValue)
                query = query.Where(t => t.GeneratedAt >= startDate.Value);
            
            if (endDate.HasValue)
                query = query.Where(t => t.GeneratedAt <= endDate.Value);

            var tickets = await query.ToListAsync();

            // Grouping in memory (EF Core limitation with SQLite date functions sometimes)
            IEnumerable<IGrouping<string, Ticket>> grouped;

            switch (period.ToLower())
            {
                case "month":
                    grouped = tickets.GroupBy(t => t.GeneratedAt.ToString("yyyy-MM"));
                    break;
                case "year":
                    grouped = tickets.GroupBy(t => t.GeneratedAt.ToString("yyyy"));
                    break;
                case "day":
                default:
                    grouped = tickets.GroupBy(t => t.GeneratedAt.ToString("yyyy-MM-dd"));
                    break;
            }

            return grouped.Select(g => new SalesHistoryDto
            {
                Label = g.Key,
                TotalSales = g.Sum(t => t.Order?.Total ?? 0),
                CashSales = g.Where(t => t.PaymentMethod == "Efectivo").Sum(t => t.Order?.Total ?? 0),
                CardSales = g.Where(t => t.PaymentMethod == "Tarjeta").Sum(t => t.Order?.Total ?? 0),
                TicketCount = g.Count()
            }).OrderBy(x => x.Label).ToList();
        }
    }
}

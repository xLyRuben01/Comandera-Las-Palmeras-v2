using backend_comandera.DTOs;
using backend_comandera.Hubs;
using Microsoft.AspNetCore.SignalR;
using System.Text;

namespace backend_comandera.Services
{
    public interface IPrinterService
    {
        Task PrintOrderAsync(OrderDto order);
        Task PrintCustomerTicketAsync(TicketDto ticket);
    }

    public class PrinterService : IPrinterService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<PrinterService> _logger;
        private readonly IHubContext<PrintHub> _hubContext;

        public PrinterService(IConfiguration configuration, ILogger<PrinterService> logger, IHubContext<PrintHub> hubContext)
        {
            _configuration = configuration;
            _logger = logger;
            _hubContext = hubContext;
        }

        public async Task PrintOrderAsync(OrderDto order)
        {
            var barPrinter = _configuration["PrinterSettings:BarPrinter"] ?? "POS-80C";
            var kitchenPrinter = _configuration["PrinterSettings:KitchenPrinter"] ?? "POS-80C-V2";

            var barItems = new List<OrderItemDto>();
            var kitchenItems = new List<OrderItemDto>();

            // 1. Split items by Category
            foreach (var item in order.Items)
            {
                if (IsDrink(item)) 
                {
                    barItems.Add(item);
                }
                else
                {
                    kitchenItems.Add(item);
                }
            }

            // 2. Print Bar Ticket (Drinks)
            if (barItems.Any())
            {
                var content = GenerateCommandTicket(order, barItems, "BARRA");
                await SendPrintJobAsync(barPrinter, "Order", content);
            }

            // 3. Print Kitchen Ticket (Food)
            if (kitchenItems.Any())
            {
                var content = GenerateCommandTicket(order, kitchenItems, "COCINA");
                await SendPrintJobAsync(kitchenPrinter, "Order", content);
            }
        }

        public async Task PrintCustomerTicketAsync(TicketDto ticket)
        {
            var barPrinter = _configuration["PrinterSettings:BarPrinter"] ?? "POS-80C";
            var content = GenerateCustomerReceipt(ticket);
            await SendPrintJobAsync(barPrinter, "CustomerTicket", content);
        }

        private async Task SendPrintJobAsync(string printerName, string jobType, byte[] content)
        {
            var printJob = new PrintJob
            {
                JobId = Guid.NewGuid().ToString(),
                PrinterName = printerName,
                JobType = jobType,
                Content = content,
                CreatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Sending print job {JobId} to printer {Printer} via SignalR", printJob.JobId, printerName);

            // Send to all connected print agents (they will filter by printer name)
            await _hubContext.Clients.All.SendAsync("PrintJob", printJob);
        }

        private bool IsDrink(OrderItemDto item)
        {
            // Route by Category Name
            if (!string.IsNullOrEmpty(item.CategoryName) && 
                item.CategoryName.Contains("Bebida", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }

            // Fallback to name heuristic for safety or legacy data
            var lower = item.ProductName.ToLower();
            return lower.Contains("cerveza") || 
                   lower.Contains("coca") || 
                   lower.Contains("fanta") || 
                   lower.Contains("agua") || 
                   lower.Contains("vino") || 
                   lower.Contains("copa") || 
                   lower.Contains("cafe") || 
                   lower.Contains("café") ||
                   lower.Contains("té") ||
                   lower.Contains("nestea") ||
                   lower.Contains("aquarius");
        }

        private byte[] GenerateCommandTicket(OrderDto order, List<OrderItemDto> items, string section)
        {
            var sb = new StringBuilder();

            // ESC/POS Commands
            const string ESC = "\x1B";
            const string GS = "\x1D";
            const string Initialize = ESC + "@";
            const string AlignCenter = ESC + "a" + "\x01";
            const string AlignLeft = ESC + "a" + "\x00";
            const string FontNormal = ESC + "!" + "\x00";
            const string FontBold = ESC + "!" + "\x08";
            const string FontBig = GS + "!" + "\x11"; // Double width & height
            const string CutPaper = GS + "V" + "\x41" + "\x00";

            sb.Append(Initialize);
            
            // Header
            sb.Append(AlignCenter);
            sb.Append(FontBig);
            sb.Append(section + "\n");
            sb.Append(FontBold);
            sb.Append("MESA: " + order.TableName + "\n");
            sb.Append(FontNormal);
            sb.Append("Comanda: #" + order.Id + "\n");
            sb.Append(DateTime.Now.ToString("dd/MM/yyyy HH:mm") + "\n");
            sb.Append("Camarero: " + order.UserName + "\n");
            sb.Append("--------------------------------\n");

            // Items
            sb.Append(AlignLeft);
            foreach (var item in items)
            {
                // Format: QTY x PRODUCT
                sb.Append(FontBold);
                sb.Append($"{item.Quantity} x {item.ProductName}\n");
                if (!string.IsNullOrEmpty(item.Notes))
                {
                    sb.Append(FontNormal);
                    sb.Append($"  (Nota: {item.Notes})\n");
                }
                sb.Append("\n");
            }
            
            sb.Append("--------------------------------\n");
            sb.Append("\n\n\n\n"); // Feed line
            sb.Append(CutPaper);

            return Encoding.GetEncoding("ISO-8859-1").GetBytes(sb.ToString());
        }

        private byte[] GenerateCustomerReceipt(TicketDto ticket)
        {
            var sb = new StringBuilder();
            var order = ticket.Order;

            // ESC/POS Commands
            const string ESC = "\x1B";
            const string GS = "\x1D";
            const string Initialize = ESC + "@";
            const string AlignCenter = ESC + "a" + "\x01";
            const string AlignLeft = ESC + "a" + "\x00";
            const string FontNormal = ESC + "!" + "\x00";
            const string FontBold = ESC + "!" + "\x08";
            const string CutPaper = GS + "V" + "\x41" + "\x00";

            sb.Append(Initialize);
            
            // Header
            sb.Append(AlignCenter);
            sb.Append(FontBold);
            sb.Append("LAS PALMERAS\n");
            sb.Append(FontNormal);
            sb.Append("Restaurante & Bar\n");
            sb.Append(DateTime.Now.ToString("dd/MM/yyyy HH:mm") + "\n");
            sb.Append($"Ticket: #{ticket.TicketNumber}\n");
            sb.Append($"Mesa: {order.TableName}\n");
            sb.Append("--------------------------------\n");

            // Items
            sb.Append(AlignLeft);
            foreach (var item in order.Items)
            {
                var lineTotal = item.Subtotal.ToString("F2");
                sb.Append($"{item.Quantity} x {item.ProductName}");
                // Align price to right (simple spacing for now)
                sb.Append($"  {lineTotal} EUR\n");
            }
            
            sb.Append("--------------------------------\n");
            
            // Totals
            sb.Append(AlignLeft); 
            sb.Append($"Subtotal: {order.Subtotal:F2} EUR\n");
            if (order.DiscountAmount > 0)
            {
                sb.Append($"Descuento ({order.DiscountPercent}%): -{order.DiscountAmount:F2} EUR\n");
            }
            sb.Append(FontBold);
            sb.Append($"TOTAL: {order.Total:F2} EUR\n");
            sb.Append(FontNormal);
            sb.Append($"IVA Incluido ({order.TaxAmount:F2} EUR)\n");
            
            sb.Append("\n");
            sb.Append($"Forma de Pago: {ticket.PaymentMethod}\n");
            
            sb.Append(AlignCenter);
            sb.Append("\nGracias por su visita!\n");
            sb.Append("\n\n\n\n");
            sb.Append(CutPaper);

            return Encoding.GetEncoding("ISO-8859-1").GetBytes(sb.ToString());
        }
    }
}

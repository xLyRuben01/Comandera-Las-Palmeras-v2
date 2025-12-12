namespace backend_comandera.DTOs
{
    public class DailySalesDto
    {
        public DateTime Date { get; set; }
        public decimal TotalSales { get; set; }
        public decimal CashSales { get; set; }
        public decimal CardSales { get; set; }
        public int TicketCount { get; set; }
    }

    public class SalesHistoryDto
    {
        public string Label { get; set; } = string.Empty;
        public decimal TotalSales { get; set; }
        public decimal CashSales { get; set; }
        public decimal CardSales { get; set; }
        public int TicketCount { get; set; }
    }
}

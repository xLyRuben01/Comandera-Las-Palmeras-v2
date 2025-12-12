using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using backend_comandera.Models.Enums;

namespace backend_comandera.Models
{
    public class Order
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int TableId { get; set; }

        [Required]
        public int UserId { get; set; }

        public OrderStatus Status { get; set; } = OrderStatus.Pending;

        [Column(TypeName = "decimal(10, 2)")]
        public decimal Subtotal { get; set; } = 0;

        [Column(TypeName = "decimal(5, 2)")]
        public decimal TaxRate { get; set; } = 10; // IVA 10%

        [Column(TypeName = "decimal(10, 2)")]
        public decimal TaxAmount { get; set; } = 0;

        [Column(TypeName = "decimal(5, 2)")]
        public decimal DiscountPercent { get; set; } = 0;

        [Column(TypeName = "decimal(10, 2)")]
        public decimal DiscountAmount { get; set; } = 0;

        [Column(TypeName = "decimal(10, 2)")]
        public decimal Total { get; set; } = 0;

        [MaxLength(500)]
        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public DateTime? CompletedAt { get; set; }

        // Navigation properties
        [ForeignKey("TableId")]
        public virtual Table? Table { get; set; }

        [ForeignKey("UserId")]
        public virtual User? User { get; set; }

        public virtual ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();

        public virtual Ticket? Ticket { get; set; }

        // Calculate totals
        public void CalculateTotals()
        {
            // Si el precio incluye IVA, Total es la suma de los items (que ya tienen precio con IVA)
            Total = Items.Sum(i => i.Subtotal);

            // Aplicar descuento sobre el total bruto
            DiscountAmount = Total * (DiscountPercent / 100);
            Total -= DiscountAmount;

            // Desglosar base imponible e impuestos
            // Total = Base * (1 + TaxRate/100)  =>  Base = Total / (1 + TaxRate/100)
            decimal taxFactor = 1 + (TaxRate / 100);
            var baseAmount = Total / taxFactor;
            
            TaxAmount = Total - baseAmount;
            Subtotal = baseAmount; // Subtotal en DB guardará la base imponible

            UpdatedAt = DateTime.UtcNow;
        }
    }
}

using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend_comandera.Models
{
    public class Ticket
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int OrderId { get; set; }

        [Required]
        [MaxLength(20)]
        public string TicketNumber { get; set; } = string.Empty;

        public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;

        public bool IsPrinted { get; set; } = false;

        public DateTime? PrintedAt { get; set; }

        [MaxLength(50)]
        public string PaymentMethod { get; set; } = "Efectivo"; // Efectivo, Tarjeta, Mixto

        // Navigation properties
        [ForeignKey("OrderId")]
        public virtual Order? Order { get; set; }

        // Generate unique ticket number
        public static string GenerateTicketNumber()
        {
            return $"TK{DateTime.UtcNow:yyyyMMdd}{Guid.NewGuid().ToString()[..6].ToUpper()}";
        }
    }
}

using System.ComponentModel.DataAnnotations;
using backend_comandera.Models.Enums;

namespace backend_comandera.Models
{
    public class Table
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(100)]
        public string Description { get; set; } = string.Empty;

        public TableStatus Status { get; set; } = TableStatus.Free;

        public int Capacity { get; set; } = 4;

        public int PositionX { get; set; } = 0;

        public int PositionY { get; set; } = 0;

        public bool IsActive { get; set; } = true;

        // Navigation properties
        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}

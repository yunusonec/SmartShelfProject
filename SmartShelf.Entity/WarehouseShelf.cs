using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace SmartShelf.Entity
{
    public class WarehouseShelf
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid(); 

        [Required, StringLength(100)]
        public string CompanyId { get; set; } = null!; 

        [Required, StringLength(50)]
        public string ShelfCode { get; set; } = null!; 

        [Required, StringLength(200)]
        public string ShelfName { get; set; } = null!;

        [Required, StringLength(30)]
        public string ZoneType { get; set; } = string.Empty;

        public decimal Capacity { get; set; } 

        public decimal CurrentOccupancy { get; set; } 

        public bool IsActive { get; set; } = true; 

        public bool IsDeleted { get; set; } = false; 

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow; 

        public DateTime? UpdatedAt { get; set; } 

        [StringLength(200)]
        public string? CreatedBy { get; set; } 
    }
}

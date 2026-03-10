using SmartShelf.Entity;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace SmartShelf.Manager.DTOs
{
    public class UpdateShelfDto
    {
        [Required]
        public Guid Id { get; set; }

        [Required]
        public string CompanyId { get; set; } = string.Empty;

        [Required]
        public string ShelfName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Bölge Tipi (ZoneType) zorunludur.")]
        [StringLength(30)]
        public string ZoneType { get; set; } = string.Empty;

        [Range(1.0, 100000.0)]
        public decimal Capacity { get; set; }

        [Range(0.0, 100000.0)]
        public decimal CurrentOccupancy { get; set; }

        public bool IsActive { get; set; }
    }
}

using SmartShelf.Entity;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace SmartShelf.Manager.DTOs
{
    public class CreateShelfDto
    {
        [Required(ErrorMessage = "Şirket kimliği (CompanyId) zorunludur.")]
        public string CompanyId { get; set; } = string.Empty;

        [Required(ErrorMessage = "Raf Kodu zorunludur.")]
        [MaxLength(50, ErrorMessage = "Raf kodu en fazla 50 karakter olabilir.")]
        public string ShelfCode { get; set; } = string.Empty;

        [Required(ErrorMessage = "Raf Adı zorunludur.")]
        [MaxLength(100, ErrorMessage = "Raf adı en fazla 100 karakter olabilir.")]
        public string ShelfName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Bölge Tipi (ZoneType) zorunludur.")]
        [StringLength(30)]
        public string ZoneType { get; set; } = string.Empty;

        [Range(1.0, 100000.0, ErrorMessage = "Kapasite 0'dan büyük olmalıdır.")]
        public decimal Capacity { get; set; }

        public string CreatedBy { get; set; } = "System";
    }
}

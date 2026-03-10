using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace SmartShelf.Manager.DTOs
{
    public class DeleteShelfDto
    {
        [Required]
        public Guid Id { get; set; }
        [Required]
        public string CompanyId { get; set; }
    }
}

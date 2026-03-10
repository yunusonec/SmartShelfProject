using Microsoft.AspNetCore.Mvc;
using SmartShelf.Manager;
using SmartShelf.Manager.DTOs;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace SmartShelf.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ShelfController : ControllerBase
    {
        private readonly IShelfManager _manager;

        public ShelfController(IShelfManager manager)
        {
            _manager = manager;
        }

        [HttpGet("list/{companyId}")]
        public async Task<IActionResult> GetList(
            string companyId,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 25,
            [FromQuery] string? searchTerm = null,
            [FromQuery] string? zoneType = null,
            CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(companyId)) return BadRequest("CompanyId is required."); 

            var (data, totalCount) = await _manager.GetPagedShelvesAsync(companyId, page, pageSize, searchTerm, zoneType);

            return Ok(new
            {
                Success = true,
                Data = data,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id, [FromQuery] string companyId, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(companyId)) return BadRequest("CompanyId is required.");

            var entity = await _manager.GetShelfByIdAsync(id);

            if (entity == null) return NotFound("Kayıt bulunamadı.");

            if (entity.CompanyId != companyId) return Forbid(); 

            return Ok(entity);
        }

        [HttpPost("create")]
        public async Task<IActionResult> Create([FromBody] CreateShelfDto dto, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(dto.CompanyId)) return BadRequest("CompanyId is required.");

            var result = await _manager.CreateShelfAsync(dto);
            return Ok(result);
        }

        [HttpPost("update")]
        public async Task<IActionResult> Update([FromBody] UpdateShelfDto dto, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(dto.CompanyId)) return BadRequest("CompanyId is required.");

            var result = await _manager.UpdateShelfAsync(dto);

            if (result.StatusCode == 404) return NotFound(result.Message);
            if (result.StatusCode == 403) return Forbid();

            return Ok(new { Success = true });
        }

        [HttpPost("delete")]
        public async Task<IActionResult> Delete([FromBody] DeleteShelfDto dto, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(dto.CompanyId)) return BadRequest("CompanyId is required.");

            var result = await _manager.DeleteShelfAsync(dto);

            if (result.StatusCode == 404) return NotFound(result.Message);
            if (result.StatusCode == 403) return Forbid();

            return Ok(new { Success = true });
        }
    }
}
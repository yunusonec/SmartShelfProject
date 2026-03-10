using SmartShelf.Entity;
using SmartShelf.Manager.DTOs;
using SmartShelf.Repository;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SmartShelf.Manager
{
    public class ShelfManager : IShelfManager
    {
        private readonly IShelfRepository _repository;

        public ShelfManager(IShelfRepository repository)
        {
            _repository = repository;
        }

        public async Task<WarehouseShelf?> GetShelfByIdAsync(Guid id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<(List<WarehouseShelf> Data, int TotalCount)> GetPagedShelvesAsync(string companyId, int page, int pageSize, string? searchTerm, string? zoneType)
        {
            int skip = (page - 1) * pageSize;
            var data = await _repository.GetPagedAsync(companyId, skip, pageSize, searchTerm, zoneType);
            var totalCount = await _repository.GetTotalCountAsync(companyId, searchTerm, zoneType);

            return (data, totalCount);
        }

        public async Task<WarehouseShelf> CreateShelfAsync(CreateShelfDto dto)
        {
            var shelf = new WarehouseShelf
            {
                Id = Guid.NewGuid(),
                CompanyId = dto.CompanyId,
                ShelfCode = dto.ShelfCode,
                ShelfName = dto.ShelfName,
                ZoneType = dto.ZoneType,
                Capacity = dto.Capacity,
                CurrentOccupancy = 0,
                IsActive = true,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = dto.CreatedBy
            };

            await _repository.AddAsync(shelf);
            return shelf;
        }

        public async Task<(int StatusCode, string Message)> UpdateShelfAsync(UpdateShelfDto dto)
        {
            var existingShelf = await _repository.GetByIdAsync(dto.Id);

            if (existingShelf == null) return (404, "Kayıt bulunamadı.");
            if (existingShelf.CompanyId != dto.CompanyId) return (403, "Bu kaydı güncelleme yetkiniz yok.");

            existingShelf.ShelfName = dto.ShelfName;
            existingShelf.ZoneType = dto.ZoneType;
            existingShelf.Capacity = dto.Capacity;
            existingShelf.CurrentOccupancy = dto.CurrentOccupancy;
            existingShelf.IsActive = dto.IsActive;
            existingShelf.UpdatedAt = DateTime.UtcNow;

            await _repository.UpdateAsync(existingShelf);
            return (200, "Başarılı");
        }

        public async Task<(int StatusCode, string Message)> DeleteShelfAsync(DeleteShelfDto dto)
        {
            var existingShelf = await _repository.GetByIdAsync(dto.Id);

            if (existingShelf == null) return (404, "Kayıt bulunamadı.");
            if (existingShelf.CompanyId != dto.CompanyId) return (403, "Bu kaydı silme yetkiniz yok.");

            existingShelf.IsDeleted = true;
            existingShelf.UpdatedAt = DateTime.UtcNow;

            await _repository.UpdateAsync(existingShelf);
            return (200, "Başarılı");
        }
    }
}
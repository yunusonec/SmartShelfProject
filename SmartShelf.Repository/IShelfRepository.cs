using SmartShelf.Entity;
using System;
using System.Collections.Generic;
using System.Text;

namespace SmartShelf.Repository
{
    public interface IShelfRepository
    {
        Task<WarehouseShelf?> GetByIdAsync(Guid id);
        Task<List<WarehouseShelf>> GetPagedAsync(string companyId, int skip, int take, string? searchTerm, string? zoneType);
        Task<int> GetTotalCountAsync(string companyId, string? searchTerm, string? zoneType);
        Task AddAsync(WarehouseShelf shelf);
        Task UpdateAsync(WarehouseShelf shelf);
    }
}

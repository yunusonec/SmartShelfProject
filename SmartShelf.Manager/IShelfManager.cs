using SmartShelf.Entity;
using SmartShelf.Manager.DTOs;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SmartShelf.Manager
{
    public interface IShelfManager
    {
        Task<WarehouseShelf?> GetShelfByIdAsync(Guid id);
        Task<(List<WarehouseShelf> Data, int TotalCount)> GetPagedShelvesAsync(string companyId, int page, int pageSize, string? searchTerm, string? zoneType);
        Task<WarehouseShelf> CreateShelfAsync(CreateShelfDto dto);
        Task<(int StatusCode, string Message)> UpdateShelfAsync(UpdateShelfDto dto);
        Task<(int StatusCode, string Message)> DeleteShelfAsync(DeleteShelfDto dto);
    }
}
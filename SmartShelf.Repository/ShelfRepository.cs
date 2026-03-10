using Microsoft.EntityFrameworkCore;
using SmartShelf.Entity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SmartShelf.Repository
{
    public class ShelfRepository : IShelfRepository
    {
        private readonly AppDbContext _context;

        public ShelfRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<WarehouseShelf?> GetByIdAsync(Guid id)
        {
            return await _context.WarehouseShelves
                .FirstOrDefaultAsync(s => s.Id == id && !s.IsDeleted);
        }

        public async Task<List<WarehouseShelf>> GetPagedAsync(string companyId, int skip, int take, string? searchTerm, string? zoneType)
        {
            var query = _context.WarehouseShelves.AsQueryable()
                .Where(s => s.CompanyId == companyId && !s.IsDeleted);

            if (!string.IsNullOrWhiteSpace(searchTerm))
                query = query.Where(s => s.ShelfCode.Contains(searchTerm) || s.ShelfName.Contains(searchTerm));

            if (!string.IsNullOrWhiteSpace(zoneType))
                query = query.Where(s => s.ZoneType == zoneType);

            return await query
                .OrderByDescending(s => s.CreatedAt)
                .Skip(skip)
                .Take(take)
                .ToListAsync();
        }

        public async Task<int> GetTotalCountAsync(string companyId, string? searchTerm, string? zoneType)
        {
            var query = _context.WarehouseShelves.AsQueryable()
                .Where(s => s.CompanyId == companyId && !s.IsDeleted);

            if (!string.IsNullOrWhiteSpace(searchTerm))
                query = query.Where(s => s.ShelfCode.Contains(searchTerm) || s.ShelfName.Contains(searchTerm));

            if (!string.IsNullOrWhiteSpace(zoneType))
                query = query.Where(s => s.ZoneType == zoneType);

            return await query.CountAsync();
        }

        public async Task AddAsync(WarehouseShelf shelf)
        {
            await _context.WarehouseShelves.AddAsync(shelf);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(WarehouseShelf shelf)
        {
            _context.Entry(shelf).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }
    }
}
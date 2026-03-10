using Microsoft.EntityFrameworkCore;
using SmartShelf.Entity;
using System;
using System.Collections.Generic;
using System.Text;

namespace SmartShelf.Repository
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        public DbSet<WarehouseShelf> WarehouseShelves { get; set; }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            var entries = ChangeTracker.Entries<WarehouseShelf>();

            foreach (var entry in entries)
            {
                if (entry.State == EntityState.Added)
                {
                    entry.Entity.CreatedAt = DateTime.UtcNow;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Property(e => e.CreatedAt).IsModified = false;
                    entry.Property(e => e.CreatedBy).IsModified = false;

                }
            }

            return base.SaveChangesAsync(cancellationToken);
        }
    }
}

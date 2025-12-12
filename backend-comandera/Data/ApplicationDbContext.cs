using Microsoft.EntityFrameworkCore;
using backend_comandera.Models;

namespace backend_comandera.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Table> Tables { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Ticket> Tickets { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configuration
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(e => e.Username).IsUnique();
            });

            // Table configuration
            modelBuilder.Entity<Table>(entity =>
            {
                entity.HasIndex(e => e.Name).IsUnique();
            });

            // Order configuration
            modelBuilder.Entity<Order>(entity =>
            {
                entity.HasOne(o => o.Table)
                    .WithMany(t => t.Orders)
                    .HasForeignKey(o => o.TableId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(o => o.User)
                    .WithMany(u => u.Orders)
                    .HasForeignKey(o => o.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // OrderItem configuration
            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.HasOne(oi => oi.Order)
                    .WithMany(o => o.Items)
                    .HasForeignKey(oi => oi.OrderId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(oi => oi.Product)
                    .WithMany(p => p.OrderItems)
                    .HasForeignKey(oi => oi.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Ticket configuration
            modelBuilder.Entity<Ticket>(entity =>
            {
                entity.HasIndex(e => e.TicketNumber).IsUnique();
                
                entity.HasOne(t => t.Order)
                    .WithOne(o => o.Ticket)
                    .HasForeignKey<Ticket>(t => t.OrderId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Product configuration
            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasOne(p => p.Category)
                    .WithMany(c => c.Products)
                    .HasForeignKey(p => p.CategoryId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Seed initial data
            SeedData(modelBuilder);
        }

        private void SeedData(ModelBuilder modelBuilder)
        {
            // Hash generado correctamente para "admin123"
            var adminHash = BCrypt.Net.BCrypt.HashPassword("admin123");
            var camareroHash = BCrypt.Net.BCrypt.HashPassword("admin123");
            
            // Seed admin user (password: admin123)
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Username = "admin",
                    PasswordHash = "$2a$11$K5Zq3FhxoP1s8X9y2vM4cOJQ7N8rL6tW0iU3yR5qE1wS9dH2jK4xG", // admin123
                    Role = "Admin",
                    FullName = "Administrador",
                    IsActive = true,
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                },
                new User
                {
                    Id = 2,
                    Username = "camarero",
                    PasswordHash = "$2a$11$K5Zq3FhxoP1s8X9y2vM4cOJQ7N8rL6tW0iU3yR5qE1wS9dH2jK4xG", // admin123
                    Role = "Camarero",
                    FullName = "Camarero Demo",
                    IsActive = true,
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                }
            );

            // Seed tables
            modelBuilder.Entity<Table>().HasData(
                new Table { Id = 1, Name = "Mesa 1", Capacity = 4, PositionX = 0, PositionY = 0 },
                new Table { Id = 2, Name = "Mesa 2", Capacity = 4, PositionX = 1, PositionY = 0 },
                new Table { Id = 3, Name = "Mesa 3", Capacity = 6, PositionX = 2, PositionY = 0 },
                new Table { Id = 4, Name = "Mesa 4", Capacity = 2, PositionX = 0, PositionY = 1 },
                new Table { Id = 5, Name = "Mesa 5", Capacity = 4, PositionX = 1, PositionY = 1 },
                new Table { Id = 6, Name = "Mesa 6", Capacity = 8, PositionX = 2, PositionY = 1 },
                new Table { Id = 7, Name = "Barra 1", Capacity = 2, PositionX = 0, PositionY = 2 },
                new Table { Id = 8, Name = "Barra 2", Capacity = 2, PositionX = 1, PositionY = 2 }
            );

            // Seed categories
            modelBuilder.Entity<Category>().HasData(
                new Category { Id = 1, Name = "Bebidas", DisplayOrder = 1 },
                new Category { Id = 2, Name = "Entrantes", DisplayOrder = 2 },
                new Category { Id = 3, Name = "Platos Principales", DisplayOrder = 3 },
                new Category { Id = 4, Name = "Postres", DisplayOrder = 4 },
                new Category { Id = 5, Name = "Cafés e Infusiones", DisplayOrder = 5 }
            );

            // Seed products
            modelBuilder.Entity<Product>().HasData(
                // Bebidas
                new Product { Id = 1, Name = "Agua Mineral", Price = 2.00m, CategoryId = 1, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 2, Name = "Coca-Cola", Price = 2.50m, CategoryId = 1, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 3, Name = "Cerveza", Price = 2.80m, CategoryId = 1, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 4, Name = "Vino Tinto Copa", Price = 3.50m, CategoryId = 1, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 5, Name = "Zumo de Naranja", Price = 3.00m, CategoryId = 1, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                // Entrantes
                new Product { Id = 6, Name = "Ensalada Mixta", Price = 6.50m, CategoryId = 2, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 7, Name = "Patatas Bravas", Price = 5.00m, CategoryId = 2, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 8, Name = "Croquetas Caseras", Price = 7.00m, CategoryId = 2, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 9, Name = "Jamón Ibérico", Price = 15.00m, CategoryId = 2, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                // Platos Principales
                new Product { Id = 10, Name = "Entrecot a la Plancha", Price = 18.00m, CategoryId = 3, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 11, Name = "Lubina al Horno", Price = 16.00m, CategoryId = 3, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 12, Name = "Paella Valenciana", Price = 14.00m, CategoryId = 3, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 13, Name = "Hamburguesa Gourmet", Price = 12.00m, CategoryId = 3, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                // Postres
                new Product { Id = 14, Name = "Tarta de Queso", Price = 5.50m, CategoryId = 4, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 15, Name = "Helado Artesano", Price = 4.50m, CategoryId = 4, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 16, Name = "Brownie con Nata", Price = 6.00m, CategoryId = 4, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                // Cafés
                new Product { Id = 17, Name = "Café Solo", Price = 1.50m, CategoryId = 5, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 18, Name = "Café con Leche", Price = 1.80m, CategoryId = 5, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 19, Name = "Cortado", Price = 1.60m, CategoryId = 5, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 20, Name = "Infusión", Price = 2.00m, CategoryId = 5, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
            );
        }
    }
}

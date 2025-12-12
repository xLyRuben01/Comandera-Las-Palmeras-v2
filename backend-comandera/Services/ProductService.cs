using backend_comandera.Data;
using backend_comandera.DTOs;
using backend_comandera.Models;
using Microsoft.EntityFrameworkCore;

namespace backend_comandera.Services
{
    public interface IProductService
    {
        Task<List<ProductDto>> GetAllAsync();
        Task<List<ProductDto>> GetByCategoryAsync(int categoryId);
        Task<ProductDto?> GetByIdAsync(int id);
        Task<ProductDto?> CreateAsync(CreateProductRequest request);
        Task<ProductDto?> UpdateAsync(int id, UpdateProductRequest request);
        Task<bool> DeleteAsync(int id);
        Task<List<CategoryDto>> GetAllCategoriesAsync();
        Task<CategoryDto?> CreateCategoryAsync(CreateCategoryRequest request);
    }

    public class ProductService : IProductService
    {
        private readonly ApplicationDbContext _context;

        public ProductService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<ProductDto>> GetAllAsync()
        {
            return await _context.Products
                .Where(p => p.IsActive)
                .Include(p => p.Category)
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category != null ? p.Category.Name : "",
                    ImageUrl = p.ImageUrl,
                    IsAvailable = p.IsAvailable
                })
                .OrderBy(p => p.CategoryId)
                .ThenBy(p => p.Name)
                .ToListAsync();
        }

        public async Task<List<ProductDto>> GetByCategoryAsync(int categoryId)
        {
            return await _context.Products
                .Where(p => p.IsActive && p.CategoryId == categoryId)
                .Include(p => p.Category)
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category != null ? p.Category.Name : "",
                    ImageUrl = p.ImageUrl,
                    IsAvailable = p.IsAvailable
                })
                .OrderBy(p => p.Name)
                .ToListAsync();
        }

        public async Task<ProductDto?> GetByIdAsync(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

            if (product == null) return null;

            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                CategoryId = product.CategoryId,
                CategoryName = product.Category?.Name ?? "",
                ImageUrl = product.ImageUrl,
                IsAvailable = product.IsAvailable
            };
        }

        public async Task<ProductDto?> CreateAsync(CreateProductRequest request)
        {
            var product = new Product
            {
                Name = request.Name,
                Description = request.Description,
                Price = request.Price,
                CategoryId = request.CategoryId,
                ImageUrl = request.ImageUrl,
                IsAvailable = true,
                IsActive = true
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            var category = await _context.Categories.FindAsync(product.CategoryId);

            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                CategoryId = product.CategoryId,
                CategoryName = category?.Name ?? "",
                ImageUrl = product.ImageUrl,
                IsAvailable = product.IsAvailable
            };
        }

        public async Task<ProductDto?> UpdateAsync(int id, UpdateProductRequest request)
        {
            var product = await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
            if (product == null) return null;

            if (request.Name != null) product.Name = request.Name;
            if (request.Description != null) product.Description = request.Description;
            if (request.Price.HasValue) product.Price = request.Price.Value;
            if (request.CategoryId.HasValue) product.CategoryId = request.CategoryId.Value;
            if (request.ImageUrl != null) product.ImageUrl = request.ImageUrl;
            if (request.IsAvailable.HasValue) product.IsAvailable = request.IsAvailable.Value;

            await _context.SaveChangesAsync();

            var category = await _context.Categories.FindAsync(product.CategoryId);

            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                CategoryId = product.CategoryId,
                CategoryName = category?.Name ?? "",
                ImageUrl = product.ImageUrl,
                IsAvailable = product.IsAvailable
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return false;

            product.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<CategoryDto>> GetAllCategoriesAsync()
        {
            return await _context.Categories
                .Where(c => c.IsActive)
                .Select(c => new CategoryDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    DisplayOrder = c.DisplayOrder,
                    ProductCount = c.Products.Count(p => p.IsActive)
                })
                .OrderBy(c => c.DisplayOrder)
                .ToListAsync();
        }

        public async Task<CategoryDto?> CreateCategoryAsync(CreateCategoryRequest request)
        {
            var category = new Category
            {
                Name = request.Name,
                Description = request.Description,
                DisplayOrder = request.DisplayOrder,
                IsActive = true
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Description = category.Description,
                DisplayOrder = category.DisplayOrder,
                ProductCount = 0
            };
        }
    }
}

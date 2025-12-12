namespace backend_comandera.DTOs
{
    // Auth DTOs
    public class LoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public string RefreshToken { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
        public UserDto User { get; set; } = null!;
    }

    public class RefreshTokenRequest
    {
        public string RefreshToken { get; set; } = string.Empty;
    }

    public class RegisterRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Role { get; set; } = "Camarero";
    }

    // User DTOs
    public class UserDto
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
    }

    public class CreateUserRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = "Camarero";
        public string FullName { get; set; } = string.Empty;
    }

    public class UpdateUserRequest
    {
        public string? FullName { get; set; }
        public string? Role { get; set; }
        public string? Password { get; set; }
        public bool? IsActive { get; set; }
    }

    // Table DTOs
    public class TableDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public int PositionX { get; set; }
        public int PositionY { get; set; }
        public int ActiveOrdersCount { get; set; }
    }

    public class UpdateTableRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Status { get; set; }
        public int? Capacity { get; set; }
        public int? PositionX { get; set; }
        public int? PositionY { get; set; }
    }

    public class CreateTableRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Capacity { get; set; } = 4;
        public int PositionX { get; set; } = 0;
        public int PositionY { get; set; } = 0;
    }

    // Category DTOs
    public class CategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
        public int ProductCount { get; set; }
    }

    public class CreateCategoryRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;
    }

    // Product DTOs
    public class ProductDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public bool IsAvailable { get; set; }
    }

    public class CreateProductRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int CategoryId { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
    }

    public class UpdateProductRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public decimal? Price { get; set; }
        public int? CategoryId { get; set; }
        public string? ImageUrl { get; set; }
        public bool? IsAvailable { get; set; }
    }

    // Order DTOs
    public class OrderDto
    {
        public int Id { get; set; }
        public int TableId { get; set; }
        public string TableName { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public decimal Subtotal { get; set; }
        public decimal TaxRate { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal DiscountPercent { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal Total { get; set; }
        public string Notes { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<OrderItemDto> Items { get; set; } = new();
    }

    public class CreateOrderRequest
    {
        public int TableId { get; set; }
        public string Notes { get; set; } = string.Empty;
        public decimal DiscountPercent { get; set; } = 0;
        public List<CreateOrderItemRequest> Items { get; set; } = new();
    }

    public class UpdateOrderRequest
    {
        public string? Status { get; set; }
        public string? Notes { get; set; }
        public decimal? DiscountPercent { get; set; }
        public string? PaymentMethod { get; set; }
    }

    public class AddOrderItemRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; } = 1;
        public string Notes { get; set; } = string.Empty;
    }

    // OrderItem DTOs
    public class OrderItemDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal Subtotal { get; set; }
        public string Notes { get; set; } = string.Empty;
        public string CategoryName { get; set; } = string.Empty;
    }

    public class CreateOrderItemRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; } = 1;
        public string Notes { get; set; } = string.Empty;
    }

    public class UpdateOrderItemRequest
    {
        public int? Quantity { get; set; }
        public string? Notes { get; set; }
        public decimal? UnitPrice { get; set; } // Solo Admin puede usar este campo
    }

    // Ticket DTOs
    public class TicketDto
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public string TicketNumber { get; set; } = string.Empty;
        public DateTime GeneratedAt { get; set; }
        public bool IsPrinted { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public OrderDto Order { get; set; } = null!;
    }

    public class CreateTicketRequest
    {
        public int OrderId { get; set; }
        public string PaymentMethod { get; set; } = "Efectivo";
    }

    // Print DTOs
    public class PrintTicketRequest
    {
        public int TicketId { get; set; }
    }

    public class PrintOrderRequest
    {
        public int OrderId { get; set; }
        public string PrinterType { get; set; } = "Kitchen"; // Kitchen, Bar
    }
}

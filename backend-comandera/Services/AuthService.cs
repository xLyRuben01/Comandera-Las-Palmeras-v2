using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using backend_comandera.Data;
using backend_comandera.DTOs;
using backend_comandera.Models;
using Microsoft.EntityFrameworkCore;

namespace backend_comandera.Services
{
    public interface IAuthService
    {
        Task<LoginResponse?> LoginAsync(LoginRequest request);
        Task<LoginResponse?> RefreshTokenAsync(string refreshToken);
        Task<(bool Success, string? Error, UserDto? User)> RegisterAsync(RegisterRequest request);
        string GenerateAccessToken(User user);
        string GenerateRefreshToken();
    }

    public class AuthService : IAuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private static readonly Dictionary<string, (int UserId, DateTime Expiry)> _refreshTokens = new();

        public AuthService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            Console.WriteLine($"[LOGIN] Intentando login con usuario: '{request.Username}'");
            
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Username == request.Username && u.IsActive);

            if (user == null)
            {
                Console.WriteLine($"[LOGIN] Usuario '{request.Username}' no encontrado o inactivo");
                var allUsers = await _context.Users.Select(u => u.Username).ToListAsync();
                Console.WriteLine($"[LOGIN] Usuarios existentes: {string.Join(", ", allUsers)}");
                return null;
            }

            Console.WriteLine($"[LOGIN] Usuario encontrado: {user.Username}, verificando contraseña...");
            Console.WriteLine($"[LOGIN] Contraseña recibida: '{request.Password}'");
            Console.WriteLine($"[LOGIN] Hash almacenado: '{user.PasswordHash}'");
            
            try 
            {
                var isValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);
                Console.WriteLine($"[LOGIN] Resultado BCrypt.Verify: {isValid}");
                
                if (!isValid)
                {
                    Console.WriteLine($"[LOGIN] Contraseña incorrecta para usuario '{request.Username}'");
                    return null;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[LOGIN] ERROR en BCrypt.Verify: {ex.Message}");
                return null;
            }

            Console.WriteLine($"[LOGIN] Login exitoso para '{request.Username}'");

            var accessToken = GenerateAccessToken(user);
            var refreshToken = GenerateRefreshToken();

            var expiryDays = _configuration.GetValue<int>("JwtSettings:RefreshTokenExpirationDays", 7);
            _refreshTokens[refreshToken] = (user.Id, DateTime.UtcNow.AddDays(expiryDays));

            var expiryMinutes = _configuration.GetValue<int>("JwtSettings:AccessTokenExpirationMinutes", 60);

            return new LoginResponse
            {
                Token = accessToken,
                RefreshToken = refreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes),
                User = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Role = user.Role,
                    FullName = user.FullName,
                    IsActive = user.IsActive
                }
            };
        }

        public async Task<LoginResponse?> RefreshTokenAsync(string refreshToken)
        {
            if (!_refreshTokens.TryGetValue(refreshToken, out var tokenData))
            {
                return null;
            }

            if (tokenData.Expiry < DateTime.UtcNow)
            {
                _refreshTokens.Remove(refreshToken);
                return null;
            }

            var user = await _context.Users.FindAsync(tokenData.UserId);
            if (user == null || !user.IsActive)
            {
                return null;
            }

            _refreshTokens.Remove(refreshToken);

            var newAccessToken = GenerateAccessToken(user);
            var newRefreshToken = GenerateRefreshToken();

            var expiryDays = _configuration.GetValue<int>("JwtSettings:RefreshTokenExpirationDays", 7);
            _refreshTokens[newRefreshToken] = (user.Id, DateTime.UtcNow.AddDays(expiryDays));

            var expiryMinutes = _configuration.GetValue<int>("JwtSettings:AccessTokenExpirationMinutes", 60);

            return new LoginResponse
            {
                Token = newAccessToken,
                RefreshToken = newRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes),
                User = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Role = user.Role,
                    FullName = user.FullName,
                    IsActive = user.IsActive
                }
            };
        }

        public string GenerateAccessToken(User user)
        {
            var secretKey = _configuration["JwtSettings:SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey not configured");
            var issuer = _configuration["JwtSettings:Issuer"];
            var audience = _configuration["JwtSettings:Audience"];
            var expiryMinutes = _configuration.GetValue<int>("JwtSettings:AccessTokenExpirationMinutes", 60);

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim("fullName", user.FullName)
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public string GenerateRefreshToken()
        {
            return Guid.NewGuid().ToString("N") + Guid.NewGuid().ToString("N");
        }

        public async Task<(bool Success, string? Error, UserDto? User)> RegisterAsync(RegisterRequest request)
        {
            Console.WriteLine($"[REGISTER] Intentando registrar usuario: '{request.Username}'");
            
            // Validar que el username no exista
            if (await _context.Users.AnyAsync(u => u.Username == request.Username))
            {
                Console.WriteLine($"[REGISTER] Usuario '{request.Username}' ya existe");
                return (false, "El nombre de usuario ya existe", null);
            }

            // Validar el rol
            var validRoles = new[] { "Admin", "Camarero", "Chef", "Cajero" };
            if (!validRoles.Contains(request.Role))
            {
                return (false, "Rol inválido. Roles válidos: Admin, Camarero, Chef, Cajero", null);
            }

            // Crear hash de la contraseña
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);
            Console.WriteLine($"[REGISTER] Contraseña original: '{request.Password}'");
            Console.WriteLine($"[REGISTER] Hash generado: '{passwordHash}'");

            // Crear usuario con contraseña hasheada
            var user = new User
            {
                Username = request.Username,
                PasswordHash = passwordHash,
                FullName = request.FullName,
                Role = request.Role,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            
            Console.WriteLine($"[REGISTER] Usuario '{request.Username}' creado con ID: {user.Id}");

            var userDto = new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Role = user.Role,
                FullName = user.FullName,
                IsActive = user.IsActive
            };

            return (true, null, userDto);
        }
    }
}

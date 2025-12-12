using Microsoft.AspNetCore.Mvc;
using backend_comandera.DTOs;
using backend_comandera.Services;

namespace backend_comandera.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            var result = await _authService.LoginAsync(request);
            
            if (result == null)
            {
                return Unauthorized(new { message = "Usuario o contraseña incorrectos" });
            }

            return Ok(result);
        }

        [HttpPost("refresh")]
        public async Task<ActionResult<LoginResponse>> RefreshToken([FromBody] RefreshTokenRequest request)
        {
            var result = await _authService.RefreshTokenAsync(request.RefreshToken);
            
            if (result == null)
            {
                return Unauthorized(new { message = "Token de refresco inválido o expirado" });
            }

            return Ok(result);
        }

        [HttpPost("register")]
        public async Task<ActionResult<UserDto>> Register([FromBody] RegisterRequest request)
        {
            var (success, error, user) = await _authService.RegisterAsync(request);
            
            if (!success)
            {
                return BadRequest(new { message = error });
            }

            return Ok(new { message = "Usuario creado exitosamente", user });
        }

        // Endpoint de debug para verificar usuarios (QUITAR EN PRODUCCIÓN REAL)
        [HttpGet("debug/users")]
        public ActionResult GetDebugUsers()
        {
            return Ok(new { message = "Usa POST /api/auth/login para autenticarte" });
        }
    }
}

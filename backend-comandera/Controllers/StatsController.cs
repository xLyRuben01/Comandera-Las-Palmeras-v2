using backend_comandera.DTOs;
using backend_comandera.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend_comandera.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StatsController : ControllerBase
    {
        private readonly IStatsService _statsService;

        public StatsController(IStatsService statsService)
        {
            _statsService = statsService;
        }

        [HttpGet("daily")]
        public async Task<ActionResult<DailySalesDto>> GetDailySales()
        {
            var stats = await _statsService.GetDailySalesAsync();
            return Ok(stats);
        }

        [HttpGet("history")]
        [Authorize(Roles = "Admin")] // Only Admin can see full history
        public async Task<ActionResult<List<SalesHistoryDto>>> GetSalesHistory([FromQuery] string period = "day", [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null)
        {
            var stats = await _statsService.GetSalesHistoryAsync(period, startDate, endDate);
            return Ok(stats);
        }
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend_comandera.DTOs;
using backend_comandera.Services;

namespace backend_comandera.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TablesController : ControllerBase
    {
        private readonly ITableService _tableService;

        public TablesController(ITableService tableService)
        {
            _tableService = tableService;
        }

        [HttpGet]
        public async Task<ActionResult<List<TableDto>>> GetAll()
        {
            var tables = await _tableService.GetAllAsync();
            return Ok(tables);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TableDto>> GetById(int id)
        {
            var table = await _tableService.GetByIdAsync(id);
            if (table == null)
            {
                return NotFound(new { message = "Mesa no encontrada" });
            }
            return Ok(table);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<TableDto>> Create([FromBody] CreateTableRequest request)
        {
            var table = await _tableService.CreateAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = table!.Id }, table);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<TableDto>> Update(int id, [FromBody] UpdateTableRequest request)
        {
            var table = await _tableService.UpdateAsync(id, request);
            if (table == null)
            {
                return NotFound(new { message = "Mesa no encontrada" });
            }
            return Ok(table);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> Delete(int id)
        {
            var result = await _tableService.DeleteAsync(id);
            if (!result)
            {
                return NotFound(new { message = "Mesa no encontrada" });
            }
            return NoContent();
        }
    }
}

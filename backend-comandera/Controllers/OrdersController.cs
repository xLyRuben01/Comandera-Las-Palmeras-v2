using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend_comandera.DTOs;
using backend_comandera.Services;

namespace backend_comandera.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpGet]
        public async Task<ActionResult<List<OrderDto>>> GetAll()
        {
            var orders = await _orderService.GetAllAsync();
            return Ok(orders);
        }

        [HttpGet("active")]
        public async Task<ActionResult<List<OrderDto>>> GetActive()
        {
            var orders = await _orderService.GetActiveAsync();
            return Ok(orders);
        }

        [HttpGet("table/{tableId}")]
        public async Task<ActionResult<List<OrderDto>>> GetByTable(int tableId)
        {
            var orders = await _orderService.GetByTableAsync(tableId);
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<OrderDto>> GetById(int id)
        {
            var order = await _orderService.GetByIdAsync(id);
            if (order == null)
            {
                return NotFound(new { message = "Comanda no encontrada" });
            }
            return Ok(order);
        }

        [HttpPost]
        public async Task<ActionResult<OrderDto>> Create([FromBody] CreateOrderRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var userId = int.Parse(userIdClaim.Value);
            var order = await _orderService.CreateAsync(request, userId);
            
            if (order == null)
            {
                return BadRequest(new { message = "No se pudo crear la comanda" });
            }
            
            return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<OrderDto>> Update(int id, [FromBody] UpdateOrderRequest request)
        {
            var order = await _orderService.UpdateAsync(id, request);
            if (order == null)
            {
                return NotFound(new { message = "Comanda no encontrada" });
            }
            return Ok(order);
        }

        [HttpPost("{id}/items")]
        public async Task<ActionResult<OrderDto>> AddItem(int id, [FromBody] AddOrderItemRequest request)
        {
            var order = await _orderService.AddItemAsync(id, request);
            if (order == null)
            {
                return NotFound(new { message = "Comanda o producto no encontrado" });
            }
            return Ok(order);
        }

        [HttpPut("{orderId}/items/{itemId}")]
        public async Task<ActionResult<OrderDto>> UpdateItem(int orderId, int itemId, [FromBody] UpdateOrderItemRequest request)
        {
            var order = await _orderService.UpdateItemAsync(orderId, itemId, request);
            if (order == null)
            {
                return NotFound(new { message = "Comanda o item no encontrado" });
            }
            return Ok(order);
        }

        [HttpDelete("{orderId}/items/{itemId}")]
        public async Task<ActionResult> RemoveItem(int orderId, int itemId)
        {
            var result = await _orderService.RemoveItemAsync(orderId, itemId);
            if (!result)
            {
                return NotFound(new { message = "Comanda o item no encontrado" });
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var result = await _orderService.DeleteAsync(id);
            if (!result)
            {
                return NotFound(new { message = "Comanda no encontrada" });
            }
            return NoContent();
        }
    }
}

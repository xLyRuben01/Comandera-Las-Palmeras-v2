using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend_comandera.DTOs;
using backend_comandera.Services;

namespace backend_comandera.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TicketsController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketsController(ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        [HttpGet]
        public async Task<ActionResult<List<TicketDto>>> GetAll()
        {
            var tickets = await _ticketService.GetAllAsync();
            return Ok(tickets);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TicketDto>> GetById(int id)
        {
            var ticket = await _ticketService.GetByIdAsync(id);
            if (ticket == null)
            {
                return NotFound(new { message = "Ticket no encontrado" });
            }
            return Ok(ticket);
        }

        [HttpGet("order/{orderId}")]
        public async Task<ActionResult<TicketDto>> GetByOrderId(int orderId)
        {
            var ticket = await _ticketService.GetByOrderIdAsync(orderId);
            if (ticket == null)
            {
                return NotFound(new { message = "Ticket no encontrado para esta comanda" });
            }
            return Ok(ticket);
        }

        [HttpPost]
        public async Task<ActionResult<TicketDto>> Create([FromBody] CreateTicketRequest request)
        {
            var ticket = await _ticketService.CreateAsync(request);
            if (ticket == null)
            {
                return BadRequest(new { message = "No se pudo crear el ticket" });
            }
            return CreatedAtAction(nameof(GetById), new { id = ticket.Id }, ticket);
        }

        [HttpPost("{id}/print")]
        public async Task<ActionResult> MarkAsPrinted(int id)
        {
            var result = await _ticketService.MarkAsPrintedAsync(id);
            if (!result)
            {
                return NotFound(new { message = "Ticket no encontrado" });
            }
            return Ok(new { message = "Ticket marcado como impreso" });
        }
    }
}

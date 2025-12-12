using Microsoft.AspNetCore.SignalR;
using backend_comandera.DTOs;

namespace backend_comandera.Hubs
{
    /// <summary>
    /// SignalR Hub for managing print clients and sending print jobs
    /// </summary>
    public class PrintHub : Hub
    {
        private readonly ILogger<PrintHub> _logger;

        public PrintHub(ILogger<PrintHub> logger)
        {
            _logger = logger;
        }

        public override async Task OnConnectedAsync()
        {
            _logger.LogInformation("Print client connected: {ConnectionId}", Context.ConnectionId);
            await Clients.Caller.SendAsync("Connected", $"Connected as {Context.ConnectionId}");
            await base.OnConnectedAsync();
        }

        public override Task OnDisconnectedAsync(Exception? exception)
        {
            _logger.LogInformation("Print client disconnected: {ConnectionId}", Context.ConnectionId);
            return base.OnDisconnectedAsync(exception);
        }

        /// <summary>
        /// Called by print agent to register which printers it can handle
        /// </summary>
        public async Task RegisterPrinters(string[] printerNames)
        {
            foreach (var printer in printerNames)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"printer_{printer}");
                _logger.LogInformation("Client {ConnectionId} registered for printer: {Printer}", Context.ConnectionId, printer);
            }
            await Clients.Caller.SendAsync("PrintersRegistered", printerNames);
        }

        /// <summary>
        /// Called by print agent to confirm a print job was completed
        /// </summary>
        public Task ConfirmPrint(string jobId, bool success, string? error = null)
        {
            if (success)
            {
                _logger.LogInformation("Print job {JobId} completed successfully", jobId);
            }
            else
            {
                _logger.LogError("Print job {JobId} failed: {Error}", jobId, error);
            }
            return Task.CompletedTask;
        }
    }

    /// <summary>
    /// Print job data sent to print agents
    /// </summary>
    public class PrintJob
    {
        public string JobId { get; set; } = Guid.NewGuid().ToString();
        public string PrinterName { get; set; } = "";
        public string JobType { get; set; } = ""; // "Order" or "CustomerTicket"
        public byte[] Content { get; set; } = Array.Empty<byte>();
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}

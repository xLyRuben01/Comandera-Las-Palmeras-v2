namespace backend_comandera.Models.Enums
{
    public enum TableStatus
    {
        Free = 0,
        Occupied = 1,
        Reserved = 2,
        Waiting = 3
    }

    public enum OrderStatus
    {
        Pending = 0,
        InProgress = 1,
        Ready = 2,
        Served = 3,
        Paid = 4,
        Cancelled = 5
    }

    public enum UserRole
    {
        Admin,
        Camarero,
        Chef,
        Cajero
    }
}

namespace CarRental.DTOs.Requests
{
    public class RentalRequestDTO
    {
        public int CarId { get; set; }
        public string UserId { get; set; } = string.Empty; 
        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }
    }
}

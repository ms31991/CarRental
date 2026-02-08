namespace CarRental.DTOs.Requests
{
    public class CarRequestDTO
    {
        public string Brand { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public int Year { get; set; }
        public int PricePerDay { get; set; }
        public bool IsAvailable { get; set; } = true;
        public string? ImageUrl { get; set; }= string.Empty;

    }
}

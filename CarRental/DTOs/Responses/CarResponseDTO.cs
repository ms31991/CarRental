namespace CarRental.DTOs.Responses
{
    public class CarResponseDTO
    {
        public int Id { get; set; }
        public string Brand { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public int Year { get; set; }
        public int PricePerDay { get; set; }
        public bool IsAvailable { get; set; }
        public string? ImageUrl { get; set; }

    }
}

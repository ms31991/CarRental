using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System.ComponentModel.DataAnnotations;

namespace CarRental.Data
{
    public class Car
    {
        [Key]
        public int Id { get; set; }
        [Required]
        public string Brand { get; set; }
        [Required]
        public string Model { get; set; }
        [Required]
        public int Year { get; set; }
        [Required]
        public int PricePerDay { get; set; }
        [Required]
        public bool IsAvailable {  get; set; }
        public string? ImageUrl { get; set; }


    }
}

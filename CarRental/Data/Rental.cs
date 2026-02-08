using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace CarRental.Data
{
    public class Rental
    {

        [Key]
        public int RentalId { get; set; }
        [Required]
        public int CarId { get; set; }
        public Car Car { get; set; }
        [Required]
        public string UserId { get; set; } = string.Empty; 
        public IdentityUser User { get; set; } = default!;
        [Required]
        public DateOnly StartDate { get; set; }

        [Required]
        public DateOnly EndDate { get; set; }
        public decimal TotalPrice {  get; set; }
    }
}

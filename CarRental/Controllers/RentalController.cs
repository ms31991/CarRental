using CarRental.Data;
using CarRental.DTOs.Requests;
using CarRental.DTOs.Responses;
using CarRental.Repository.Implemetations;
using CarRental.Repository.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CarRental.Controllers
{
    [ApiController]
    public class RentalController : ControllerBase
    {
        private readonly IRentalRepository _rentalRepository;
        private readonly UserManager<IdentityUser> _userManager;
        private readonly ICarRepository _carRepository;

        public RentalController(
            IRentalRepository rentalRepository,
            UserManager<IdentityUser> userManager,
            ICarRepository carRepository)
        {
            _rentalRepository = rentalRepository;
            _userManager = userManager;
            _carRepository = carRepository;
        }

        [HttpGet("/api/rental")]
        [Authorize(Roles = "Admin")]

        public ActionResult<List<RentalResponseDTO>> GetRentals()
        {
            var rent = _rentalRepository.GetRentals();

            var resp = rent.Select(r => new RentalResponseDTO
            {
                RentalId = r.RentalId,
                CarId = r.CarId,
                Brand = r.Car.Brand,
                Model = r.Car.Model,

                UserId = r.UserId,
                UserName = r.User.UserName,
                Email = r.User.Email,

                StartDate = r.StartDate,
                EndDate = r.EndDate,
                TotalPrice = r.TotalPrice
            }).ToList();

            return Ok(resp);
        }

        [Authorize]
        [HttpGet("/api/rental/{id:int}")]
        [Authorize(Roles = "Admin")]

        public ActionResult<RentalResponseDTO> GetRentalById(int id)
        {
            var rental = _rentalRepository.GetRentalById(id);
            if (rental == null) return NotFound($"Rental with id {id} not found!");

            var resp = new RentalResponseDTO
            {
                RentalId = rental.RentalId,
                CarId = rental.CarId,
                Brand = rental.Car.Brand,
                Model = rental.Car.Model,

                UserId = rental.UserId,
                UserName = rental.User.UserName,
                Email = rental.User.Email,

                StartDate = rental.StartDate,
                EndDate = rental.EndDate,
                TotalPrice = rental.TotalPrice
            };

            return Ok(resp);
        }

        [Authorize]
        [HttpPost("/api/rental")]
        public async Task<IActionResult> AddRental([FromBody] RentalRequestDTO rental)
        {
            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (userId == null)
                    return Unauthorized("User not authenticated");

                var car = _carRepository.GetCarById(rental.CarId);
                if (car == null)
                    return NotFound("Car not found");

                // ✅ Convert string to DateOnly
                if (!DateOnly.TryParse(rental.StartDate.ToString(), out var startDate))
                    return BadRequest("Invalid start date");

                if (!DateOnly.TryParse(rental.EndDate.ToString(), out var endDate))
                    return BadRequest("Invalid end date");

                if (_rentalRepository.OverlapRental(rental.CarId, startDate, endDate))
                    return Conflict("Car already rented");

                var days = endDate.DayNumber - startDate.DayNumber;
                if (days <= 0) days = 1;

                var rentalEntity = new Rental
                {
                    CarId = rental.CarId,
                    UserId = userId,
                    StartDate = startDate,
                    EndDate = endDate,
                    TotalPrice = days * car.PricePerDay
                };

                var created = _rentalRepository.AddRental(rentalEntity);
                return Ok(created);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error: {ex.Message}");
            }
        }

        [Authorize]
        [HttpGet("/api/my-reservations")]
        public ActionResult<List<RentalResponseDTO>> GetMyReservations()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var rent = _rentalRepository.GetRentals()
                .Where(r => r.UserId == userId)
                .ToList();

            var resp = rent.Select(r => new RentalResponseDTO
            {
                RentalId = r.RentalId,
                CarId = r.CarId,
                Brand = r.Car.Brand,
                Model = r.Car.Model,

                UserId = r.UserId,
                UserName = r.User.UserName,
                Email = r.User.Email,

                StartDate = r.StartDate,
                EndDate = r.EndDate,
                TotalPrice = r.TotalPrice
            }).ToList();

            return Ok(resp);
        }


        [HttpPut("/api/rental/{id:int}")]
        public async Task<IActionResult> UpdateRental(RentalRequestDTO rental, int id)
        {
            if (rental.EndDate < rental.StartDate)
                return BadRequest("EndDate must be >= StartDate");

            var existing = _rentalRepository.GetRentalById(id);
            if (existing == null)
                return NotFound($"Rental with id {id} not found!");

            var existingCar = _carRepository.GetCarById(rental.CarId);
            if (existingCar == null)
                return NotFound($"Car with id {rental.CarId} does not exist!");

            var existingUser = await _userManager.FindByIdAsync(rental.UserId);
            if (existingUser == null)
                return NotFound($"User with id {rental.UserId} does not exist!");

            if (_rentalRepository.OverlapRental(rental.CarId, rental.StartDate, rental.EndDate, id))
                return Conflict("Car is already rented in this period.");

            var days = rental.EndDate.DayNumber - rental.StartDate.DayNumber;
            if (days == 0) days = 1;
            var total = days * existingCar.PricePerDay;

            existing.StartDate = rental.StartDate;
            existing.EndDate = rental.EndDate;
            existing.UserId = rental.UserId;
            existing.CarId = rental.CarId;
            existing.TotalPrice = total;

            _rentalRepository.UpdateRental(existing);
            return Ok("Successfully updated!");
        }


        [HttpDelete("/api/rental/{id:int}")]
        public IActionResult DeleteRental(int id)
        {
            var rent = _rentalRepository.GetRentalById(id);
            if (rent == null) return NotFound($"Rental with id {id} not found!");

            _rentalRepository.DeleteRental(id);
            return Ok("Rent successfully deleted!");
        }
    }
}

using CarRental.Data;
using CarRental.DTOs.Requests;
using CarRental.DTOs.Responses;
using CarRental.Repository.Implemetations;
using CarRental.Repository.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CarRental.Controllers
{
    [ApiController]
    [Route("[controller]")]


    public class CarController:ControllerBase
    {
        private readonly ICarRepository _carRepository;
        private readonly IRentalRepository _rentalRepository;
        public CarController(ICarRepository carRepository, IRentalRepository rentalRepository)
        {
            _carRepository = carRepository;
            _rentalRepository = rentalRepository;   
        }

        [HttpGet("/api/car")]

        public ActionResult<List<CarRequestDTO>>GetCars()
        {
            try
            {
                var cars = _carRepository.GetCars();
                var resp = cars.Select(u => new CarResponseDTO
                {
                    Id = u.Id,
                    Brand = u.Brand,
                    Model = u.Model,
                    Year = u.Year,
                    PricePerDay = u.PricePerDay,
                    IsAvailable = u.IsAvailable,
                    ImageUrl = u.ImageUrl,


                }).ToList();
                return Ok(resp);
            }
            catch (Exception ex)
            {
                return Problem(ex.Message);
            }

        }



        [HttpGet("/api/car/{id}")]

        public IActionResult GetCarById(int id)
        {
            try
            {
                var car = _carRepository.GetCarById(id);

                if (car == null)
                {
                    return NotFound("Car not found!!!");
                }
                return Ok(new CarResponseDTO
                {
                    Id = car.Id,
                    Brand = car.Brand,
                    Model = car.Model,
                    Year = car.Year,
                    PricePerDay = car.PricePerDay,
                    IsAvailable = car.IsAvailable,
                    ImageUrl = car.ImageUrl,
                });

            }
            catch (Exception ex)
            {
                return Problem(ex.Message);
            }

        }
        [HttpGet  ("/api/cars/search")]
        public ActionResult <List<CarResponseDTO>>SearchCars(
            string? brand,string? model,int? year,bool? available,int? minprice,int? maxprice)
        {
            try
            {
                var cars = _carRepository.GetCars().AsQueryable();

                if (!string.IsNullOrEmpty(brand))
                    cars = cars.Where(c => c.Brand.ToLower().Contains(brand.ToLower()));

                if (!string.IsNullOrEmpty(model))
                    cars = cars.Where(c => c.Model.ToLower().Contains(model.ToLower()));

                if (year.HasValue)
                    cars = cars.Where(c => c.Year == year.Value);

                if (available.HasValue)
                    cars = cars.Where(c => c.IsAvailable == available.Value);

                if (minprice.HasValue)
                    cars = cars.Where(c => c.PricePerDay >= minprice.Value);

                if (maxprice.HasValue)
                    cars = cars.Where(c => c.PricePerDay <= maxprice.Value);

                var resp = cars.Select(c => new CarResponseDTO
                {
                    Id = c.Id,
                    Brand = c.Brand,
                    Model = c.Model,
                    Year = c.Year,
                    PricePerDay = c.PricePerDay,
                    IsAvailable = c.IsAvailable,
                    ImageUrl=c.ImageUrl,
                }).ToList();

                return Ok(resp);

            }
            catch (Exception ex)
            {
                return Problem(ex.Message);
            }


        }
        [HttpGet("/api/car/test-auth")]
        [Authorize(Roles = "Admin")]
        public IActionResult TestAuth()
        {
            var userRole = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;
            var allClaims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();

            return Ok(new
            {
                message = "Auth works!",
                role = userRole,
                allClaims = allClaims
            });
        }


        [HttpPost("/api/car")]
        [Authorize(Roles = "Admin")]
        public IActionResult AddCar(CarRequestDTO car)
        {
            try
            {
                var exists = _carRepository.GetCars().Any(c =>
                     c.Brand.ToLower() == car.Brand.ToLower() &&
                     c.Model.ToLower() == car.Model.ToLower() &&
                     c.Year == car.Year);

                int currentYear = DateTime.Now.Year;

                if (car.Year < 1990 || car.Year > currentYear)
                    return BadRequest($"Year must be between 1990 and {currentYear}");

                if (exists)
                    return Conflict("Car already exists (same brand, model, year)!");


                var carr = new Car
                {
                    Brand = car.Brand,
                    Model =car.Model,
                    Year = car.Year,
                    PricePerDay = car.PricePerDay,
                    IsAvailable = car.IsAvailable,
                    ImageUrl=car.ImageUrl,
                };
                _carRepository.AddCar(carr);
                return Ok("Successfully added!");
            }
            catch (Exception ex)
            {
                return Problem(ex.Message);

            }
        }
        [HttpPut("/api/car/{id:int}")]
        [Authorize(Roles = "Admin")]

        public IActionResult UpdateCar(CarRequestDTO car,int id) {
            try
            {
                var existingcar = _carRepository.GetCarById(id);
                if (existingcar == null)
                {
                    return NotFound($"Car with id {id} not found!!");

                }
                existingcar.Brand = car.Brand;
                existingcar.Model = car.Model;
                existingcar.Year = car.Year;
                existingcar.PricePerDay = car.PricePerDay;
                existingcar.IsAvailable = car.IsAvailable;
                existingcar.ImageUrl = car.ImageUrl;

                _carRepository.UpdateCar(existingcar);

                return Ok("Car succesfully updated!!");
            }
            catch (Exception ex) {
                return Problem(ex.Message);

            }


        }

        [HttpDelete("/api/car/{id:int}")]
        [Authorize(Roles = "Admin")]

        public IActionResult DeleteCar(int id)
        {
            try
            {
                var car = _carRepository.GetCarById(id);
                if (car == null)
                    return NotFound("Car not found!");


                var rentals = _rentalRepository.GetRentals()
                .Where(r => r.CarId == id)
                .ToList();

                foreach (var r in rentals)
                {
                    _rentalRepository.DeleteRental(r.RentalId);
                }


                _carRepository.DeleteCar(id);
                return Ok("Car Succesfuly deleted!");
            }
            catch (Exception ex)
            {
                return Problem(ex.Message);

            }

        }
        
    }
}

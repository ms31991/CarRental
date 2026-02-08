using CarRental.Data;
using CarRental.Repository.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CarRental.Repository.Implemetations
{
    public class RentalRepository:IRentalRepository
    {
        private readonly AppDbContext _context;

        public RentalRepository(AppDbContext context)
        {
            _context=context;
        }
        public List<Rental> GetRentals()
        {
            return _context.Rentals
                .Include(r => r.Car)
                .Include(r => r.User)
                .ToList();
        }

        public Rental? GetRentalById(int id)
        {
            return _context.Rentals
                .Include(r => r.Car)
                .Include(r => r.User)
                .FirstOrDefault(r => r.RentalId == id);
        }
        public string AddRental(Rental rental)
        {
            _context.Rentals.Add(rental);
            _context.SaveChanges();
            return "Succesfully added!!";
        }
        public void UpdateRental(Rental rental)
        {
            _context.Rentals.Update(rental);
            _context.SaveChanges(); 
        }
        public void DeleteRental(int id)
        {
            var r=_context.Rentals.Find(id);
            if (r == null) return;             

            _context.Rentals.Remove(r);
            _context.SaveChanges();
        }

        public bool OverlapRental(int carId, DateOnly startDate, DateOnly endDate, int? ignoreRentalId = null)
        {
        var query = _context.Rentals.AsQueryable();
            if (ignoreRentalId.HasValue)
                query = query.Where(r => r.RentalId != ignoreRentalId.Value);

            return query.Any(r=>r.CarId==carId&&startDate<=r.EndDate&&endDate>=r.StartDate);
        }
    }
}

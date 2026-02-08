using CarRental.Data;
using CarRental.Repository.Interfaces;

namespace CarRental.Repository.Implemetations
{
    public class CarRepository :ICarRepository
    {
        private readonly AppDbContext _context;
        public CarRepository(AppDbContext context) {
            _context = context;
        }

       public List<Car> GetCars()
        {
            return _context.Cars.ToList();
        }
        public Car GetCarById(int id)
        {
            return _context.Cars.Find(id);
        }
        public string AddCar(Car car)
        {
            _context.Cars.Add(car);
            _context.SaveChanges();
            return "Successful added!";
        }
        public void UpdateCar(Car car)
        {
            _context.Cars.Update(car);
            _context.SaveChanges();
        }
        public void DeleteCar(int id)
        {
            var c = _context.Cars.Find(id);
            _context.Cars.Remove (c);
            _context.SaveChanges();
        }
    }
}

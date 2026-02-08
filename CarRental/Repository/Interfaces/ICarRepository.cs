using CarRental.Data;

namespace CarRental.Repository.Interfaces
{
    public interface ICarRepository
    {
        List<Car> GetCars();
        Car GetCarById(int id);
        public string AddCar(Car car);
        public void UpdateCar(Car car);
        public void DeleteCar(int id);
    }
}

using CarRental.Data;

namespace CarRental.Repository.Interfaces
{
    public interface IRentalRepository
    {
        List<Rental>GetRentals();
        Rental GetRentalById(int id);
        public string AddRental(Rental rental);
        public void UpdateRental(Rental rental);
        public void DeleteRental(int id);
        
        bool OverlapRental(int carId,DateOnly startDate,DateOnly endDate,int? ignoreRentalId=null);
    }
}

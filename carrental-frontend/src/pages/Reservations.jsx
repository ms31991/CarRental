import { useEffect, useState } from "react";
import axios from "axios";

export const Reserve = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5183/api/my-reservations",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setReservations(res.data || []);
      } catch (e) {
        setError(
          (typeof e.response?.data === "string" && e.response.data) ||
            "Failed to load reservations"
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  // ✅ DELETE RESERVATION
  const handleCancel = async (id) => {
    const ok = window.confirm("Are you sure you want to cancel this reservation?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await axios.delete(`http://localhost:5183/api/rental/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 🔥 hiqe nga lista pa reload
      setReservations((prev) => prev.filter((r) => r.rentalId !== id));
    } catch (e) {
      alert(
        (typeof e.response?.data === "string" && e.response.data) ||
          "Failed to cancel reservation"
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading)
    return (
      <div style={{ paddingTop: "90px" }} className="text-center">
        Loading...
      </div>
    );

  if (error)
    return (
      <div style={{ paddingTop: "90px" }} className="alert alert-danger container">
        {error}
      </div>
    );

  return (
    <div className="container" style={{ paddingTop: "90px" }}>
      <h2 className="fw-bold mb-3">My Reservations</h2>

      {reservations.length === 0 ? (
        <div className="alert alert-info">
          You don’t have any reservations yet.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover table-bordered align-middle">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Car</th>
                <th>From</th>
                <th>To</th>
                <th>Total (€)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r, i) => (
                <tr key={r.rentalId}>
                  <td>{i + 1}</td>
                  <td className="fw-semibold">
                    {r.brand} {r.model}
                  </td>
                  <td>{new Date(r.startDate).toLocaleDateString()}</td>
                  <td>{new Date(r.endDate).toLocaleDateString()}</td>
                  <td className="fw-bold text-success">€ {r.totalPrice}</td>
                  <td>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      disabled={deletingId === r.rentalId}
                      onClick={() => handleCancel(r.rentalId)}
                    >
                      {deletingId === r.rentalId ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Cancelling...
                        </>
                      ) : (
                        "Cancel"
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

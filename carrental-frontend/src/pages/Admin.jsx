import { useEffect, useState } from "react";
import axios from "axios";

export const Admin = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchReservations = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:5183/api/rental", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReservations(res.data || []);
    } catch (err) {
      setError("Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  // ✅ ADMIN CANCEL (delete anyone)
  const handleCancel = async (id) => {
    const ok = window.confirm("Cancel this reservation?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await axios.delete(`http://localhost:5183/api/rental/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // hiqe direkt nga tabela pa reload
      setReservations((prev) => prev.filter((r) => r.rentalId !== id));
    } catch (err) {
      const msg =
        (typeof err.response?.data === "string" && err.response.data) ||
        err.response?.data?.title ||
        err.response?.data?.error ||
        "Failed to cancel reservation";
      alert(msg);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop: "100px" }} className="text-center">
        Loading reservations...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ paddingTop: "100px" }} className="alert alert-danger container">
        {error}
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: "100px" }}>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-bold mb-0">All Reservations (Admin)</h2>

        <button className="btn btn-outline-primary" onClick={fetchReservations}>
          Refresh
        </button>
      </div>

      {reservations.length === 0 ? (
        <div className="alert alert-info">No reservations found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Email</th>
                <th>Car</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Total (€)</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((r, index) => (
                <tr key={r.rentalId}>
                  <td>{index + 1}</td>
                  <td className="fw-semibold">{r.userName || "N/A"}</td>
                  <td>{r.email || "N/A"}</td>
                  <td>
                    {r.brand} {r.model}
                  </td>
                  <td>{new Date(r.startDate).toLocaleDateString()}</td>
                  <td>{new Date(r.endDate).toLocaleDateString()}</td>
                  <td className="fw-bold text-success">
                    €{Number(r.totalPrice || 0).toFixed(2)}
                  </td>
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

// src/pages/Cars.jsx
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Footer } from "../components/Footer";

const API = "http://localhost:5183";

// fallback image (se via.placeholder.com te ti po dështon DNS)
const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
      <rect width='100%' height='100%' fill='#e9ecef'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#6c757d' font-size='24' font-family='Arial'>
        No Image
      </text>
    </svg>
  `);

function apiError(err, fallback = "Something went wrong") {
  return (
    (typeof err?.response?.data === "string" && err.response.data) ||
    err?.response?.data?.title ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}

export const Cars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add car modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingCar, setSavingCar] = useState(false);
  const [addError, setAddError] = useState("");

  // Delete
  const [deletingId, setDeletingId] = useState(null);

  // Add car form fields
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [pricePerDay, setPricePerDay] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState("");

  // Reserve modal
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reserveError, setReserveError] = useState("");
  const [reserving, setReserving] = useState(false);

  const token = localStorage.getItem("token") || "";
  const isAdmin = useMemo(() => (localStorage.getItem("role") || "").toLowerCase() === "admin", []);

  const fetchCars = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/api/car`);
      setCars(res.data || []);
    } catch (err) {
      setError(apiError(err, "Failed to load cars"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // ---------- ADD CAR ----------
  const resetAddForm = () => {
    setBrand("");
    setModel("");
    setYear("");
    setPricePerDay("");
    setIsAvailable(true);
    setImageUrl("");
    setAddError("");
  };

  const openAddModal = () => {
    resetAddForm();
    setShowAddModal(true);
  };

  const closeAddModal = () => setShowAddModal(false);

  const handleAddCar = async (e) => {
    e.preventDefault();
    setAddError("");

    if (!token) {
      setAddError("You must be logged in (missing token).");
      return;
    }

    if (!brand.trim() || !model.trim()) {
      setAddError("Brand and Model are required.");
      return;
    }

    const y = Number(year);
    const p = Number(pricePerDay);

    if (!Number.isFinite(y) || y < 1990) {
      setAddError("Year must be a valid number (>= 1990).");
      return;
    }

    if (!Number.isFinite(p) || p <= 0) {
      setAddError("Price per day must be a valid number (> 0).");
      return;
    }

    setSavingCar(true);
    try {
      await axios.post(
        `${API}/api/car`,
        {
          brand: brand.trim(),
          model: model.trim(),
          year: y,
          pricePerDay: p,
          isAvailable,
          imageUrl: imageUrl.trim() || null,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      closeAddModal();
      await fetchCars();
    } catch (err) {
      setAddError(apiError(err, "Failed to add car"));
    } finally {
      setSavingCar(false);
    }
  };

  // ---------- DELETE CAR ----------
  const handleDeleteCar = async (id, name) => {
    if (!isAdmin) return;

    if (!token) {
      alert("You must be logged in (missing token).");
      return;
    }

    const ok = window.confirm(`Delete ${name}? This cannot be undone.`);
    if (!ok) return;

    setDeletingId(id);
    try {
      await axios.delete(`${API}/api/car/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchCars();
    } catch (err) {
      alert(apiError(err, "Failed to delete car"));
    } finally {
      setDeletingId(null);
    }
  };

  // ---------- RESERVE ----------
  const openReserveModal = (car) => {
    setSelectedCar(car);
    setStartDate("");
    setEndDate("");
    setReserveError("");
    setShowReserveModal(true);
  };

  const closeReserveModal = () => {
    setShowReserveModal(false);
    setSelectedCar(null);
    setReserveError("");
  };

  // input type="date" jep automatikisht YYYY-MM-DD
  const calcDaysTotal = () => {
    if (!selectedCar || !startDate || !endDate) return { days: 0, total: 0 };

    const s = new Date(startDate);
    const e = new Date(endDate);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return { days: 0, total: 0 };
    if (e < s) return { days: 0, total: 0 };

    let days = Math.round((e - s) / (1000 * 60 * 60 * 24));
    if (days === 0) days = 1;

    const total = days * (Number(selectedCar.pricePerDay) || 0);
    return { days, total };
  };

  const handleReserve = async (e) => {
    e.preventDefault();
    setReserveError("");

    if (!selectedCar) return;

    if (!token) {
      setReserveError("You must be logged in (missing token).");
      return;
    }

    if (!startDate || !endDate) {
      setReserveError("Select start and end date.");
      return;
    }

    const s = new Date(startDate);
    const en = new Date(endDate);

    if (Number.isNaN(s.getTime()) || Number.isNaN(en.getTime())) {
      setReserveError("Invalid date.");
      return;
    }

    if (en < s) {
      setReserveError("End date must be after start date.");
      return;
    }

    setReserving(true);
    try {
      await axios.post(
        `${API}/api/rental`,
        {
          carId: selectedCar.id,
          startDate: startDate, // ✅ YYYY-MM-DD
          endDate: endDate,     // ✅ YYYY-MM-DD
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      closeReserveModal();
      await fetchCars();
      alert("Reservation created!");
    } catch (err) {
      setReserveError(apiError(err, "Failed to reserve"));
    } finally {
      setReserving(false);
    }
  };

  // ---------- UI ----------
  if (loading) {
    return (
      <div style={{ paddingTop: "90px" }} className="text-center">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ paddingTop: "90px" }} className="alert alert-danger container">
        {error}
      </div>
    );
  }

  return (
    <>
      <div className="container" style={{ paddingTop: "100px" }}>
        <div className="d-flex align-items-center justify-content-between mb-4">

          {isAdmin && (
            <button className="btn btn-warning fw-semibold" onClick={openAddModal}>
              <i className="bi bi-plus-circle me-2"></i>
              Add Car
            </button>
          )}
        </div>

        <div className="d-flex flex-column gap-3">
          {cars.map((car) => {
            const carName = `${car.brand} ${car.model}`;
            return (
              <div className="card shadow-sm border-0" key={car.id}>
                <div className="card-body">
                  <div className="d-flex flex-column flex-lg-row gap-3 align-items-lg-center">
                    <div style={{ width: "170px" }}>
                      <img
                        src={car.imageUrl || FALLBACK_IMG}
                        alt={carName}
                        className="img-fluid rounded"
                        style={{ width: "170px", height: "110px", objectFit: "cover" }}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                    </div>

                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        {car.isAvailable && <span className="badge bg-primary">Top Pick</span>}
                        <h4 className="mb-0 fw-bold">{carName}</h4>
                        <span className="text-muted">({car.year})</span>
                      </div>

                      <div className="d-flex flex-wrap gap-3 text-muted">
                        <span>
                          <i className="bi bi-cash-coin me-1"></i>€{car.pricePerDay}/day
                        </span>
                        <span>
                          <i className="bi bi-check2-circle me-1"></i>
                          {car.isAvailable ? "Available" : "Not available"}
                        </span>
                        <span>
                          <i className="bi bi-geo-alt me-1"></i>Skopje Downtown
                        </span>
                      </div>
                    </div>

                    <div className="text-lg-end">
                      {isAdmin ? (
                        <button
                          className="btn btn-outline-danger px-4"
                          disabled={deletingId === car.id}
                          onClick={() => handleDeleteCar(car.id, carName)}
                        >
                          {deletingId === car.id ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Deleting...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-trash me-2"></i>
                              Delete
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          className="btn btn-success px-4"
                          disabled={!car.isAvailable}
                          onClick={() => openReserveModal(car)}
                        >
                          View deal
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- MODAL: ADD CAR ---------- */}
        {showAddModal && (
          <>
            <div className="modal-backdrop fade show" onClick={closeAddModal} style={{ cursor: "pointer" }} />
            <div className="modal fade show d-block" tabIndex="-1" role="dialog">
              <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title fw-bold">Add Car</h5>
                    <button type="button" className="btn-close" onClick={closeAddModal}></button>
                  </div>

                  <form onSubmit={handleAddCar}>
                    <div className="modal-body">
                      {addError && (
                        <div className="alert alert-danger py-2">
                          <small>{addError}</small>
                        </div>
                      )}

                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Brand</label>
                          <input className="form-control" value={brand} onChange={(e) => setBrand(e.target.value)} required />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Model</label>
                          <input className="form-control" value={model} onChange={(e) => setModel(e.target.value)} required />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label fw-semibold">Year</label>
                          <input type="number" className="form-control" value={year} onChange={(e) => setYear(e.target.value)} required />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label fw-semibold">Price / day (€)</label>
                          <input
                            type="number"
                            className="form-control"
                            value={pricePerDay}
                            onChange={(e) => setPricePerDay(e.target.value)}
                            required
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label fw-semibold">Availability</label>
                          <select className="form-select" value={isAvailable ? "true" : "false"} onChange={(e) => setIsAvailable(e.target.value === "true")}>
                            <option value="true">Available</option>
                            <option value="false">Not available</option>
                          </select>
                        </div>

                        <div className="col-12">
                          <label className="form-label fw-semibold">Image URL</label>
                          <input className="form-control" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                          <div className="form-text">Optional.</div>
                        </div>

                        <div className="col-12">
                          <label className="form-label fw-semibold">Preview</label>
                          <div className="border rounded p-2 d-flex justify-content-center">
                            <img
                              src={imageUrl.trim() || FALLBACK_IMG}
                              alt="preview"
                              style={{ maxWidth: "100%", maxHeight: "220px", objectFit: "cover" }}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_IMG;
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={closeAddModal} disabled={savingCar}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-warning fw-semibold" disabled={savingCar}>
                        {savingCar ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Saving...
                          </>
                        ) : (
                          "Save Car"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ---------- MODAL: RESERVE ---------- */}
        {showReserveModal && selectedCar && (
          <>
            <div className="modal-backdrop fade show" onClick={closeReserveModal} style={{ cursor: "pointer" }} />
            <div className="modal fade show d-block" tabIndex="-1" role="dialog">
              <div className="modal-dialog modal-md modal-dialog-centered" role="document">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title fw-bold">
                      Reserve: {selectedCar.brand} {selectedCar.model}
                    </h5>
                    <button type="button" className="btn-close" onClick={closeReserveModal}></button>
                  </div>

                  <form onSubmit={handleReserve}>
                    <div className="modal-body">
                      {reserveError && (
                        <div className="alert alert-danger py-2">
                          <small>{reserveError}</small>
                        </div>
                      )}

                      <div className="mb-3">
                        <label className="form-label fw-semibold">Start Date</label>
                        <input 
                          type="date" 
                          className="form-control" 
                          value={startDate} 
                          onChange={(e) => setStartDate(e.target.value)} 
                          min={new Date().toISOString().split('T')[0]}
                          required 
                        />
                        <small className="text-muted">Click to open calendar</small>
                      </div>

                      <div className="mb-2">
                        <label className="form-label fw-semibold">End Date</label>
                        <input 
                          type="date" 
                          className="form-control" 
                          value={endDate} 
                          onChange={(e) => setEndDate(e.target.value)} 
                          min={startDate || new Date().toISOString().split('T')[0]}
                          required 
                        />
                        <small className="text-muted">Click to open calendar</small>
                      </div>

                      {(() => {
                        const { days, total } = calcDaysTotal();
                        return (
                          <div className="mt-3 p-3 bg-light rounded">
                            <div className="row">
                              <div className="col-6">
                                <div className="text-muted small">Price/day:</div>
                                <div className="fw-bold">€{selectedCar.pricePerDay}</div>
                              </div>
                              <div className="col-6">
                                <div className="text-muted small">Days:</div>
                                <div className="fw-bold">{days > 0 ? days : '-'}</div>
                              </div>
                            </div>
                            <hr className="my-2" />
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="fw-semibold">Total:</span>
                              <span className="fs-4 fw-bold text-success">€{total}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={closeReserveModal} disabled={reserving}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-success" disabled={reserving}>
                        {reserving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Reserving...
                          </>
                        ) : (
                          "Confirm Reservation"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <Footer />
    </>
  );
};
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSuccess("");

    if (password !== confirmPassword) {
      setErrors(["Passwords do not match."]);
      return;
    }

    setLoading(true);

    try {
      // 1) REGISTER
      await axios.post("http://localhost:5183/api/auth/register", {
        UserName: username,
        Email: email,
        Password: password,
      });

      // 2) AUTO LOGIN
      const loginRes = await axios.post("http://localhost:5183/api/auth/login", {
        Email: email,
        Password: password,
      });

      const data = loginRes.data;

      // ruaj ne localStorage (per Navbar / pages)
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role || "User");
      localStorage.setItem("username", data.userName || "");
      localStorage.setItem("email", data.email || "");

      // optional (nese navbar e degjon kete event)
      window.dispatchEvent(new Event("authChanged"));

      setSuccess("Account created! Logged in successfully.");

      // shko ne home (ose /cars)
window.location.reload();
      setTimeout(() => navigate("/"));

    } catch (err) {
      const data = err.response?.data;

      if (Array.isArray(data)) {
        setErrors(data.map((e) => e.description || "Registration error."));
      } else if (typeof data === "string") {
        setErrors([data]);
      } else {
        setErrors([data?.error || data?.title || "Registration failed. Try again."]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center position-relative"
      style={{
        paddingTop: "120px",
        backgroundImage:
          "url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=2070')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          backdropFilter: "blur(8px)",
          backgroundColor: "rgba(0, 0, 0, 0.35)",
        }}
      ></div>

      <div className="container position-relative" style={{ zIndex: 1 }}>
        <div className="row justify-content-center">
          <div className="col-sm-10 col-md-7 col-lg-5 col-xl-4">
            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-4">
                <div className="text-center mb-3">
                  <div
                    className="bg-warning bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: "60px", height: "60px" }}
                  >
                    <i className="bi bi-person-plus-fill text-dark fs-3"></i>
                  </div>
                  <h3 className="mt-2 mb-1 fw-bold">Create Account</h3>
                  <p className="text-muted small mb-0">Register to Premium Rental</p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Username</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="john_doe"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      minLength={3}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="john.doe@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Password</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                    <div className="form-text">Minimum 6 characters.</div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Confirm Password</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>

                  {errors.length > 0 && (
                    <div className="alert alert-danger py-2" role="alert">
                      <ul className="mb-0 mt-1">
                        {errors.map((msg, i) => (
                          <li key={i}>
                            <small>{msg}</small>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {success && (
                    <div className="alert alert-success py-2" role="alert">
                      <small>
                        <i className="bi bi-check-circle-fill me-2"></i>
                        {success}
                      </small>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-warning w-100 mb-3 fw-semibold"
                    disabled={loading}
                    style={{
                      background: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
                      border: "none",
                    }}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </button>

                  <div className="text-center">
                    <p className="text-muted mb-0 small">
                      Already have an account?{" "}
                      <a href="/login" className="text-decoration-none fw-semibold">
                        Sign In
                      </a>
                    </p>
                  </div>
                </form>
              </div>
            </div>

            <div className="text-center mt-3">
              <p className="text-white small mb-0">
                Secured by encryption • Premium Rental
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

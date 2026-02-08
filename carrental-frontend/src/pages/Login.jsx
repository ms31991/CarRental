import { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../components/AuthContext";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5183/api/auth/login", {
        Email: email,
        Password: password,
      });

      console.log("LOGIN RESPONSE:", res.data);

      const token = res.data.token || res.data.Token;
      const userName = res.data.userName || res.data.UserName;
      const userEmail = res.data.email || res.data.Email;

      // ✅ role vjen si "Admin" -> e kthejm "admin"
      const role = (res.data.role || res.data.Role || "user").toLowerCase();

      // ✅ update context + localStorage
      login({
        token,
        user: { userName, email: userEmail },
        role,
      });

      setSuccess("Login successful! Redirecting...");

      setTimeout(() => {
        navigate("/");
      }, 400);
    } catch (err) {
      setError(
        (typeof err.response?.data === "string" && err.response.data) ||
          err.response?.data?.error ||
          err.response?.data?.title ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center position-relative"
      style={{
        paddingTop: "70px",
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
                    className="bg-primary bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: "60px", height: "60px" }}
                  >
                    <i className="bi bi-person-fill text-white fs-3"></i>
                  </div>
                  <h3 className="mt-2 mb-1 fw-bold">Welcome</h3>
                  <p className="text-muted small mb-0">
                    Sign in to Premium Rental
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label
                      htmlFor="email"
                      className="form-label small fw-semibold"
                    >
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      placeholder="john.doe@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label
                      htmlFor="password"
                      className="form-label small fw-semibold mb-0"
                    >
                      Password
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      id="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>

                  {error && (
                    <div
                      className="alert alert-danger alert-dismissible fade show py-2"
                      role="alert"
                    >
                      <small>{error}</small>
                      <button
                        type="button"
                        className="btn-close btn-close-sm"
                        onClick={() => setError("")}
                      ></button>
                    </div>
                  )}

                  {success && (
                    <div
                      className="alert alert-success alert-dismissible fade show py-2"
                      role="alert"
                    >
                      <small>
                        <i className="bi bi-check-circle-fill me-2"></i>
                        {success}
                      </small>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary w-100 mb-3 fw-semibold"
                    disabled={loading}
                    style={{
                      background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      border: "none",
                    }}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        ></span>
                        Signing In...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </button>

                  <div className="text-center">
                    <p className="text-muted mb-0 small">
                      Don&apos;t have an account?{" "}
                      <a
                        href="/register"
                        className="text-decoration-none fw-semibold"
                      >
                        Sign Up
                      </a>
                    </p>
                  </div>
                </form>
              </div>
            </div>

            <div className="text-center mt-3">
              <p className="text-white small mb-0">
                Secured by encryption • Your data is safe with us
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

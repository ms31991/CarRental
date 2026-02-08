import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./AuthContext";

export const Navbar = () => {
  const { isLoggedIn, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isAdmin = (role || "").toLowerCase() === "admin";
  const isUser = isLoggedIn && !isAdmin;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark fixed-top w-100">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2" to="/">
          <img
            src="/logo.png"
            alt="rental"
            style={{ paddingLeft: "25px", height: "65px", width: "auto" }}
          />
          <span>Premium Rental</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarMain">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-2">
            <li className="nav-item">
              <Link className="nav-link" to="/cars">
                Cars
              </Link>
            </li>

            {isLoggedIn && (
              <>
                {isAdmin && (
                  <li className="nav-item">
                    <Link className="btn btn-warning px-3 fw-semibold" to="/secretadmin">
                      Admin Panel
                    </Link>
                  </li>
                )}

                {isUser && (
                  <li className="nav-item">
                    <Link className="btn btn-warning px-3 fw-semibold" to="/reservations">
                      My Reservations
                    </Link>
                  </li>
                )}

                <li className="nav-item">
                  <button className="btn btn-danger" onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              </>
            )}

            {!isLoggedIn && (
              <li className="nav-item">
                <Link className="nav-link" to="/login">
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { Footer } from "../components/Footer";
export const Home = () => {
  const navigate = useNavigate();

  return (
    <div style={{ paddingTop: "80px" }}>
      {/* HERO SECTION */}
      <section
        className="position-relative text-light py-5"
        style={{
          minHeight: "70vh",
          backgroundImage:
            "url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=2070')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        ></div>

        <div className="container text-center position-relative" style={{ zIndex: 1, paddingTop: "120px" }}>
          <h1 className="display-3 fw-bold mb-3">Premium Car Rental</h1>
          <p className="lead fs-4 mb-4">
            Drive Luxury. Drive Comfort. Drive Freedom.
          </p>
          <button
            className="btn btn-warning btn-lg px-5 py-3 fw-semibold"
            onClick={() => navigate("/cars")}
          >
            View Cars
          </button>
        </div>
      </section>

      {/* OUR CARS - GALLERY */}
      <section className="py-5 bg-light">
        <div className="container">
          <h2 className="text-center mb-2 fw-bold">Our Cars</h2>
          <p className="text-center text-muted mb-5">
            Choose the perfect car for your journey
          </p>

          <div className="row g-4">
            {[
              "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=2070",
              "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070",
              "https://images.unsplash.com/photo-1614200187524-dc4b892acf16?q=80&w=2070",
              "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=2070",
              "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=2070",
              "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=2070",
            ].map((img, index) => (
              <div className="col-md-4" key={index}>
                <div className="card border-0 shadow-sm overflow-hidden">
                  <img
                    src={img}
                    className="card-img-top"
                    alt="car"
                    style={{ height: "300px", objectFit: "cover" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-5">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">Why Choose Us</h2>

          <div className="row text-center">
            <div className="col-md-4">
              <h4 className="fw-semibold">Luxury Vehicles</h4>
              <p className="text-muted">
                Latest models with premium comfort and performance.
              </p>
            </div>
            <div className="col-md-4">
              <h4 className="fw-semibold">Affordable Prices</h4>
              <p className="text-muted">
                Transparent pricing with no hidden fees.
              </p>
            </div>
            <div className="col-md-4">
              <h4 className="fw-semibold">24/7 Support</h4>
              <p className="text-muted">
                We are always here to help you on the road.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

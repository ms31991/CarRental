import "bootstrap-icons/font/bootstrap-icons.css";

export const Footer = () => {
  return (
    <>
      <footer className="bg-dark text-light pt-5 pb-3">
        <div className="container">
          <div className="row">

            {/* About Section */}
            <div className="col-md-4 mb-4">
              <h5 className="fw-bold mb-3">About Premium Rental</h5>
              <p>
                Premium Rental is a luxury car rental service offering modern,
                reliable, and comfortable vehicles for every journey. 
                Drive with confidence, style, and freedom.
              </p>
            </div>

            {/* Quick Links */}
            <div className="col-md-2 mb-4">
              <h5 className="fw-bold mb-3">Quick Links</h5>
              <ul className="list-unstyled">
                <li><a href="/" className="text-light text-decoration-none">Home</a></li>
                <li><a href="/cars" className="text-light text-decoration-none">Cars</a></li>
                <li><a href="/reserve" className="text-light text-decoration-none">Reserve</a></li>
                <li><a href="/about" className="text-light text-decoration-none">About Us</a></li>
                <li><a href="/contact" className="text-light text-decoration-none">Contact</a></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="col-md-3 mb-4">
              <h5 className="fw-bold mb-3">Contact</h5>
              <p className="mb-1">📍 Skopje, North Macedonia</p>
              <p className="mb-1">📞 +389 70 000 000</p>
              <p className="mb-1">✉️ info@premiumrental.com</p>
            </div>

            {/* Social Media */}
            <div className="col-md-3 mb-4">
              <h5 className="fw-bold mb-3">Follow Us</h5>
              <a href="#" className="text-light fs-4 me-3">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="#" className="text-light fs-4 me-3">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#" className="text-light fs-4 me-3">
                <i className="bi bi-twitter"></i>
              </a>
              <a href="#" className="text-light fs-4">
                <i className="bi bi-youtube"></i>
              </a>
            </div>

          </div>

          <hr className="bg-light" />

          <div className="text-center">
            <p className="mb-0">
              &copy; {new Date().getFullYear()} Premium Rental. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

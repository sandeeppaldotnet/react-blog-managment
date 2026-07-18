// ============================================================
// Footer.jsx — Site footer with brand + learning note
// ============================================================

// Container keeps footer content aligned with the rest of the layout
import { Container } from "react-bootstrap";
// Link for internal routing
import { Link } from "react-router-dom";

/**
 * Footer — shared bottom section for every page
 */
function Footer() {
  // Render the footer
  return (
    // Semantic footer element with custom class for styling
    <footer className="app-footer mt-auto">
      {/* Bootstrap container for consistent horizontal padding */}
      <Container className="py-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        {/* Brand + short tagline */}
        <div>
          {/* Brand name as a home link */}
          <Link to="/" className="footer-brand">
            Inkora
          </Link>
          {/* Supporting sentence for students */}
          <p className="footer-note mb-0">
            Learn React Context, routing, and Bootstrap by building blogs.
          </p>
        </div>
        {/* Copyright uses the current year dynamically */}
        <small className="footer-copy">
          © {new Date().getFullYear()} Inkora · Blog Management
        </small>
      </Container>
    </footer>
  );
}

// Default export for App layout
export default Footer;

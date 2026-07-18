// ============================================================
// NotFound.jsx — 404 fallback route
// ============================================================

// Bootstrap layout
import { Container, Button } from "react-bootstrap";
// Link back home
import { Link } from "react-router-dom";

/**
 * NotFound — shown for unknown URLs
 */
function NotFound() {
  // Render a simple centered message
  return (
    <section className="section-block">
      <Container className="text-center py-5">
        {/* Large status code */}
        <p className="display-3 fw-bold mb-2 notfound-code">404</p>
        {/* Headline */}
        <h1 className="section-title h3">Page not found</h1>
        {/* Support text */}
        <p className="section-support mb-4">
          That route does not exist in this learning blog app.
        </p>
        {/* CTA back home */}
        <Button as={Link} to="/" className="btn-brand">
          Go to homepage
        </Button>
      </Container>
    </section>
  );
}

// Default export
export default NotFound;

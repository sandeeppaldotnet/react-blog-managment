// ============================================================
// LoadingSpinner.jsx — Centered Bootstrap spinner for async waits
// ============================================================

// Spinner is Bootstrap's loading indicator component
import { Spinner } from "react-bootstrap";

/**
 * LoadingSpinner — optional `label` prop for accessible status text
 */
function LoadingSpinner({ label = "Loading..." }) {
  // Render a vertically centered spinner block
  return (
    // Custom class centers content and adds vertical padding
    <div className="loading-wrap" role="status" aria-live="polite">
      {/* Bootstrap spinner with brand accent color via CSS */}
      <Spinner animation="border" className="loading-spinner" />
      {/* Visible label for students / screen readers */}
      <p className="loading-label mt-3 mb-0">{label}</p>
    </div>
  );
}

// Default export
export default LoadingSpinner;

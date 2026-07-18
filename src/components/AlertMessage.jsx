// ============================================================
// AlertMessage.jsx — Reusable Bootstrap alert for success / errors
// ============================================================

// Alert is Bootstrap's dismissible message box
import { Alert } from "react-bootstrap";

/**
 * AlertMessage — shows a message when `message` is truthy
 * Props:
 *  - variant: Bootstrap color ("danger", "success", "info"...)
 *  - message: text to display
 *  - onClose: optional dismiss handler
 */
function AlertMessage({ variant = "danger", message, onClose }) {
  // If there is no message, render nothing
  if (!message) {
    // null = no DOM output
    return null;
  }

  // Render the Bootstrap alert
  return (
    // dismissible only if an onClose handler was provided
    <Alert
      variant={variant}
      // Convert onClose into a boolean for the dismissible prop
      dismissible={Boolean(onClose)}
      // Wire the X button to the parent callback
      onClose={onClose}
      className="alert-message"
    >
      {/* Display the message text */}
      {message}
    </Alert>
  );
}

// Default export
export default AlertMessage;

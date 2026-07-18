// ============================================================
// Login.jsx — Session login via AuthContext + DummyJSON /auth/login
// Demo: username emilys / password emilyspass
// ============================================================

// React state for the form
import { useState } from "react";
// Router helpers for redirect after login
import { useNavigate, useLocation, Link, Navigate } from "react-router-dom";
// Bootstrap form UI
import { Container, Row, Col, Form, Button, Card } from "react-bootstrap";
// Login icon
import { FiLogIn } from "react-icons/fi";

// Auth Context for session management
import { useAuth } from "../context/AuthContext";

// Shared alert
import AlertMessage from "../components/AlertMessage";

/**
 * Login — public page that creates a Context session
 */
function Login() {
  // Auth helpers from Context API
  const { login, error, setError, clearError, isAuthenticated } = useAuth();
  // navigate after successful login
  const navigate = useNavigate();
  // location.state.from remembers the protected page the user wanted
  const location = useLocation();

  // Controlled form fields
  const [username, setUsername] = useState("emilys");
  const [password, setPassword] = useState("emilyspass");
  // Local submitting flag disables the button during the request
  const [submitting, setSubmitting] = useState(false);

  // Where to send the user after login (default: dashboard)
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  // If already logged in, bounce away from the login form
  if (isAuthenticated) {
    // Navigate is the React Router way to redirect during render
    return <Navigate to="/dashboard" replace />;
  }

  /**
   * handleSubmit — validate, call Context.login, then redirect
   */
  const handleSubmit = async (event) => {
    // Stop the browser from doing a classic form POST refresh
    event.preventDefault();
    // Clear previous Context error
    clearError();
    // Basic client-side validation
    if (!username.trim() || !password.trim()) {
      // Set a friendly validation error into Context
      setError("Username and password are required.");
      // Stop submit
      return;
    }
    // Disable the button
    setSubmitting(true);
    // try/catch around the async login call
    try {
      // AuthContext.login talks to DummyJSON and saves localStorage
      await login(username.trim(), password);
      // Redirect to the original private page or dashboard
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // Put API error message into Context for the alert
      setError(err.message || "Login failed. Check the demo credentials.");
    } finally {
      // Re-enable the button
      setSubmitting(false);
    }
  };

  // Render login layout
  return (
    <section className="section-block login-section">
      <Container>
        <Row className="justify-content-center">
          <Col md={7} lg={5}>
            {/* Login card — cards are OK here because this IS the interaction */}
            <Card className="login-card border-0">
              <Card.Body className="p-4 p-md-5">
                {/* Heading */}
                <h1 className="section-title h3 mb-2">Welcome back</h1>
                <p className="section-support mb-4">
                  Sign in with the demo credentials to manage posts.
                </p>

                {/* Error alert from AuthContext */}
                <AlertMessage
                  variant="danger"
                  message={error}
                  onClose={clearError}
                />

                {/* Login form */}
                <Form onSubmit={handleSubmit}>
                  {/* Username field */}
                  <Form.Group className="mb-3" controlId="loginUsername">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      required
                    />
                  </Form.Group>

                  {/* Password field */}
                  <Form.Group className="mb-4" controlId="loginPassword">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </Form.Group>

                  {/* Submit */}
                  <Button
                    type="submit"
                    className="btn-brand w-100"
                    disabled={submitting}
                  >
                    <FiLogIn className="me-2" aria-hidden="true" />
                    {submitting ? "Signing in..." : "Sign in"}
                  </Button>
                </Form>

                {/* Demo hint for students */}
                <div className="demo-hint mt-4">
                  <strong>Demo login:</strong>
                  <div>
                    username: <code>emilys</code>
                  </div>
                  <div>
                    password: <code>emilyspass</code>
                  </div>
                </div>

                {/* Back home */}
                <p className="text-center mt-4 mb-0">
                  <Link to="/" className="read-link">
                    ← Back to home
                  </Link>
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

// Default export
export default Login;

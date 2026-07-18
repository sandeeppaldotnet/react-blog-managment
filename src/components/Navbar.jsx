// ============================================================
// Navbar.jsx — Top navigation bar (Bootstrap 5 + React Bootstrap)
// Shows brand, links, and login/logout based on AuthContext
// ============================================================

// Import React Bootstrap navbar building blocks
import {
  // Navbar is the outer sticky header container
  Navbar,
  // Nav holds the link items
  Nav,
  // Container keeps content aligned with Bootstrap grid
  Container,
  // Button for login / logout actions
  Button,
  // NavDropdown for the logged-in user menu
  NavDropdown,
} from "react-bootstrap";
// Link / NavLink give client-side routing without full page reload
import { Link, NavLink, useNavigate } from "react-router-dom";
// Icons for visual polish
import { FiEdit3, FiBookOpen, FiLogIn, FiLogOut, FiUser } from "react-icons/fi";
// Read session state from AuthContext
import { useAuth } from "../context/AuthContext";

/**
 * AppNavbar — shared header used on every page via App layout
 */
function AppNavbar() {
  // Pull auth values from Context API
  const { user, isAuthenticated, logout } = useAuth();
  // useNavigate lets us redirect after logout
  const navigate = useNavigate();

  /**
   * handleLogout — clear session then go to Home
   */
  const handleLogout = () => {
    // Call Context logout (clears state + localStorage)
    logout();
    // Send the student back to the homepage
    navigate("/");
  };

  // Render the sticky dark navbar
  return (
    // expand="lg" collapses links into a hamburger on small screens
    <Navbar expand="lg" className="app-navbar" sticky="top" variant="dark">
      {/* Bootstrap container centers content with side padding */}
      <Container>
        {/* Brand uses Link so it routes without refresh */}
        <Navbar.Brand as={Link} to="/" className="brand-mark">
          {/* Small icon next to the brand name */}
          <FiBookOpen className="brand-icon" aria-hidden="true" />
          {/* Brand name — hero-level identity signal in the chrome */}
          <span className="brand-text">Inkora</span>
        </Navbar.Brand>

        {/* Hamburger toggle for mobile viewports */}
        <Navbar.Toggle aria-controls="main-nav" />

        {/* Collapsible nav content */}
        <Navbar.Collapse id="main-nav">
          {/* Left / center navigation links */}
          <Nav className="ms-auto align-items-lg-center gap-lg-2">
            {/* Home link — NavLink adds .active automatically */}
            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>
            {/* Blog list link */}
            <Nav.Link as={NavLink} to="/posts">
              Blog
            </Nav.Link>

            {/* Show management links only when logged in */}
            {isAuthenticated ? (
              // Fragment groups multiple nodes without an extra DOM element
              <>
                {/* Dashboard link for managing posts */}
                <Nav.Link as={NavLink} to="/dashboard">
                  Dashboard
                </Nav.Link>
                {/* Shortcut button to create a new post */}
                <Button
                  as={Link}
                  to="/posts/create"
                  variant="light"
                  size="sm"
                  className="ms-lg-2 btn-create"
                >
                  {/* Pencil icon */}
                  <FiEdit3 className="me-1" aria-hidden="true" />
                  {/* Button label */}
                  New Post
                </Button>
                {/* Dropdown showing the logged-in user's name */}
                <NavDropdown
                  // Title combines icon + first name
                  title={
                    // Span groups icon and text inside the dropdown toggle
                    <span className="d-inline-flex align-items-center gap-1">
                      {/* User icon */}
                      <FiUser aria-hidden="true" />
                      {/* Prefer firstName; fall back to username */}
                      {user?.firstName || user?.username}
                    </span>
                  }
                  // Unique id required by Bootstrap dropdown
                  id="user-menu"
                  align="end"
                >
                  {/* Email shown as disabled item for context */}
                  <NavDropdown.Item disabled>
                    {user?.email}
                  </NavDropdown.Item>
                  {/* Divider line */}
                  <NavDropdown.Divider />
                  {/* Logout action */}
                  <NavDropdown.Item onClick={handleLogout}>
                    {/* Logout icon */}
                    <FiLogOut className="me-2" aria-hidden="true" />
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              // Guest view: show Login button
              <Button
                as={Link}
                to="/login"
                variant="outline-light"
                size="sm"
                className="ms-lg-2"
              >
                {/* Login icon */}
                <FiLogIn className="me-1" aria-hidden="true" />
                Login
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

// Default export so App.jsx can import it easily
export default AppNavbar;

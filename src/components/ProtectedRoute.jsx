// ============================================================
// ProtectedRoute.jsx — Blocks guests from private pages
// Uses AuthContext session flag + React Router Navigate
// ============================================================

// Navigate redirects; Outlet renders the nested child route
import { Navigate, Outlet, useLocation } from "react-router-dom";
// Read authentication state from Context
import { useAuth } from "../context/AuthContext";
// Spinner while session is restoring from localStorage
import LoadingSpinner from "./LoadingSpinner";

/**
 * ProtectedRoute — wrap private routes in App.jsx
 * Example: <Route element={<ProtectedRoute />}> ... </Route>
 */
function ProtectedRoute() {
  // isAuthenticated = user + token exist
  // loading = true while we restore session on refresh
  const { isAuthenticated, loading } = useAuth();
  // location lets us send the user back after login
  const location = useLocation();

  // While restoring session, show a spinner (avoid false redirect)
  if (loading) {
    // Reuse the shared loading component
    return <LoadingSpinner label="Checking session..." />;
  }

  // If not logged in, redirect to /login and remember where they were
  if (!isAuthenticated) {
    // replace avoids stacking login redirects in browser history
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Logged in — render the nested child route element
  return <Outlet />;
}

// Default export for the router
export default ProtectedRoute;

// ============================================================
// App.jsx — Root layout + React Router route table
// Wraps pages with Navbar / Footer and Context providers
// ============================================================

// React Router building blocks
import { BrowserRouter, Routes, Route } from "react-router-dom";
// Bootstrap CSS (must be imported once near the top of the app)
import "bootstrap/dist/css/bootstrap.min.css";
// Our global styles (brand colors, hero, cards...)
import "./index.css";

// Context providers for session + local blog overlays
import { AuthProvider } from "./context/AuthContext";
import { BlogProvider } from "./context/BlogContext";

// Shared chrome components
import AppNavbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Page components
import Home from "./pages/Home";
import Posts from "./pages/Posts";
import PostDetail from "./pages/PostDetail";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreatePost from "./pages/CreatePost";
import EditPost from "./pages/EditPost";
import NotFound from "./pages/NotFound";

/**
 * App — composition root for the whole SPA
 */
function App() {
  // Return the provider + router tree
  return (
    // AuthProvider makes login session available everywhere
    <AuthProvider>
      {/* BlogProvider makes local create/edit/delete overlays available */}
      <BlogProvider>
        {/* BrowserRouter enables clean URLs like /posts/5 */}
        <BrowserRouter>
          {/* Flex column shell so footer sticks to the bottom */}
          <div className="app-shell d-flex flex-column min-vh-100">
            {/* Sticky top navigation */}
            <AppNavbar />
            {/* Main grows to push footer down */}
            <main className="flex-grow-1">
              {/* Routes switch which page component is shown */}
              <Routes>
                {/* Public homepage */}
                <Route path="/" element={<Home />} />
                {/* Public blog list */}
                <Route path="/posts" element={<Posts />} />
                {/* Public login */}
                <Route path="/login" element={<Login />} />

                {/* Protected routes share ProtectedRoute as a layout route */}
                
                <Route element={<ProtectedRoute />}>
                  {/* Dashboard table */}
                  <Route path="/dashboard" element={<Dashboard />} />
                  {/* Create form — static path ranked above /posts/:id */}
                  <Route path="/posts/create" element={<CreatePost />} />
                  {/* Edit form */}
                  <Route path="/posts/:id/edit" element={<EditPost />} />
                </Route>

                {/* Public post detail — :id is a URL param (after /create) */}
                <Route path="/posts/:id" element={<PostDetail />} />

                {/* Catch-all 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            {/* Site footer */}
            <Footer />
          </div>
        </BrowserRouter>
      </BlogProvider>
    </AuthProvider>
  );
}

// Default export consumed by main.jsx
export default App;

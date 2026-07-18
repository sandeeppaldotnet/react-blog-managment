// ============================================================
// Home.jsx — Attractive landing page (hero + featured posts)
// Design: one composition hero, brand-first, Bootstrap 5
// ============================================================

// React hooks for data fetching lifecycle
import { useEffect, useState } from "react";
// Bootstrap layout primitives
import { Container, Row, Col, Button } from "react-bootstrap";
// Client-side navigation links
import { Link } from "react-router-dom";
// Icons for CTA and feature strip
import { FiArrowRight, FiShield, FiZap, FiLayout } from "react-icons/fi";
// API helper to load posts
import { fetchPosts } from "../api/blogApi";
// BlogContext overlays (local create/edit/delete)
import { useBlog } from "../context/BlogContext";
// Reusable card + spinner
import PostCard from "../components/PostCard";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

/**
 * Home — first viewport focuses on brand + one CTA + atmosphere
 */
function Home() {
  // Featured posts array for the section below the hero
  const [posts, setPosts] = useState([]);
  // Loading flag while posts are fetched
  const [loading, setLoading] = useState(true);
  // Error message if the API call fails
  const [error, setError] = useState("");
  // applyOverlays merges remote posts with local student changes
  const { applyOverlays } = useBlog();

  // Fetch a small set of posts when Home mounts
  useEffect(() => {
    // Define an async function inside useEffect (useEffect itself can't be async)
    async function loadFeatured() {
      // try/catch so network failures become UI-friendly errors
      try {
        // Load the first 6 posts for the featured grid
        const data = await fetchPosts(6, 0);
        // Merge with local overlays then keep at most 6 cards
        setPosts(applyOverlays(data.posts || []).slice(0, 6));
      } catch (err) {
        // Show the error message from the thrown Error
        setError(err.message || "Failed to load featured posts");
      } finally {
        // Always stop the spinner — success or failure
        setLoading(false);
      }
    }
    // Kick off the fetch
    loadFeatured();
    // applyOverlays identity is stable enough for this learning app
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render the homepage
  return (
    // Fragment groups hero + sections without an extra wrapper div
    <>
      {/* ========== HERO: one full-bleed composition, brand first ========== */}
      <section className="hero-section">
        {/* Full-bleed photographic atmosphere */}
        <div className="hero-atmosphere" aria-hidden="true" />
        {/* Soft vignette for text readability */}
        <div className="hero-vignette" aria-hidden="true" />
        {/* Decorative floating orb — motion without clutter */}
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="hero-orb hero-orb-two" aria-hidden="true" />

        {/* Content sits above the atmosphere */}
        <Container className="hero-content">
          <Row className="align-items-center min-hero">
            <Col lg={9} xl={8}>
              {/* Brand as the dominant first-viewport signal */}
              <p className="hero-brand">Inkora</p>
              {/* Single headline — supports the brand, does not overpower it */}
              <h1 className="hero-headline">
                Stories shaped with clarity.
              </h1>
              {/* One short supporting sentence */}
              <p className="hero-support">
                A modern blog workspace where students learn React Context,
                routing, and polished Bootstrap UI by publishing real posts.
              </p>
              {/* One CTA group */}
              <div className="hero-cta d-flex flex-wrap gap-3">
                {/* Primary CTA → blog list */}
                <Button as={Link} to="/posts" className="btn-hero-primary">
                  Explore posts
                  <FiArrowRight className="ms-2" aria-hidden="true" />
                </Button>
                {/* Secondary CTA → login */}
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-light"
                  className="btn-hero-secondary"
                >
                  Open dashboard
                </Button>
              </div>
            </Col>
          </Row>
        </Container>

        {/* Gentle scroll cue at the bottom of the hero */}
        <div className="hero-scroll" aria-hidden="true">
          <span className="hero-scroll-line" />
          <span className="hero-scroll-label">Scroll</span>
        </div>
      </section>

      {/* ========== LEARNING PILLARS (no free-API marketing) ========== */}
      <section className="section-block">
        <Container>
          {/* Section headline + one supporting sentence */}
          <div className="section-head mb-4">
            <h2 className="section-title">Built for learning</h2>
            <p className="section-support">
              Every screen teaches a real React pattern without Redux complexity.
            </p>
          </div>
          <Row className="g-4">
            {/* Pillar 1 — routing & layout */}
            <Col md={4}>
              <div className="feature-item">
                <FiLayout className="feature-icon" aria-hidden="true" />
                <h3 className="feature-title">Protected routes</h3>
                <p className="feature-text">
                  Public reading stays open. Creating and managing posts only
                  unlocks after a Context-powered login session.
                </p>
              </div>
            </Col>
            {/* Pillar 2 — session */}
            <Col md={4}>
              <div className="feature-item">
                <FiShield className="feature-icon" aria-hidden="true" />
                <h3 className="feature-title">Context sessions</h3>
                <p className="feature-text">
                  AuthContext keeps the user logged in across refreshes with
                  localStorage — a clear alternative to Redux.
                </p>
              </div>
            </Col>
            {/* Pillar 3 — UI */}
            <Col md={4}>
              <div className="feature-item">
                <FiZap className="feature-icon" aria-hidden="true" />
                <h3 className="feature-title">Modern Bootstrap UI</h3>
                <p className="feature-text">
                  Responsive layouts, forms, and alerts use Bootstrap 5 so you
                  can focus on React logic first.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ========== FEATURED POSTS ========== */}
      <section className="section-block section-featured">
        <Container>
          <div className="section-head mb-4 d-flex flex-wrap justify-content-between align-items-end gap-2">
            <div>
              <h2 className="section-title">Featured stories</h2>
              <p className="section-support mb-0">
                A curated set of recent posts to explore the reading experience.
              </p>
            </div>
            {/* Link to the full blog index */}
            <Button as={Link} to="/posts" variant="link" className="read-link">
              View all
              <FiArrowRight className="ms-1" aria-hidden="true" />
            </Button>
          </div>

          {/* Error banner if fetch failed */}
          <AlertMessage
            variant="danger"
            message={error}
            onClose={() => setError("")}
          />

          {/* Loading / empty / grid states */}
          {loading ? (
            // Spinner while waiting for posts
            <LoadingSpinner label="Loading featured posts..." />
          ) : posts.length === 0 ? (
            // Friendly empty state
            <p className="text-muted">No posts available right now.</p>
          ) : (
            // Bootstrap responsive card grid
            <Row className="g-4">
              {/* Map each post into a column + PostCard */}
              {posts.map((post) => (
                // md=6 lg=4 → 2 cols tablet, 3 cols desktop
                <Col key={post.id} md={6} lg={4}>
                  {/* Reusable post card component */}
                  <PostCard post={post} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>
    </>
  );
}

// Default export for the router
export default Home;

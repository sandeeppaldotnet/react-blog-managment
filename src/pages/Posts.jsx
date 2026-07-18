// ============================================================
// Posts.jsx — Blog listing with search + tag filters
// ============================================================

// React hooks
import { useEffect, useState } from "react";
// Bootstrap UI pieces
import {
  Container,
  Row,
  Col,
  Form,
  InputGroup,
  Button,
  Badge,
} from "react-bootstrap";
// Search icon
import { FiSearch } from "react-icons/fi";
// API functions
import {
  fetchPosts,
  searchPosts,
  fetchPostsByTag,
  fetchTags,
} from "../api/blogApi";
// Local create/edit/delete overlays
import { useBlog } from "../context/BlogContext";
// Shared UI components
import PostCard from "../components/PostCard";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

/**
 * Posts — full blog index page
 */
function Posts() {
  // Visible posts after overlays
  const [posts, setPosts] = useState([]);
  // Tag list for filter chips
  const [tags, setTags] = useState([]);
  // Controlled search input value
  const [query, setQuery] = useState("");
  // Currently selected tag (empty string = all)
  const [activeTag, setActiveTag] = useState("");
  // Loading / error UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // BlogContext helper
  const { applyOverlays } = useBlog();

  /**
   * loadPosts — central loader used by mount / search / tag clicks
   */
  const loadPosts = async (mode = "all", value = "") => {
    // Show spinner for every reload
    setLoading(true);
    // Clear previous error
    setError("");
    // try/catch for network errors
    try {
      // Placeholder for the API response
      let data;
      // Choose which DummyJSON endpoint to call
      if (mode === "search" && value.trim()) {
        // Search by free-text query
        data = await searchPosts(value.trim());
      } else if (mode === "tag" && value) {
        // Filter by a single tag
        data = await fetchPostsByTag(value);
      } else {
        // Default: first 24 posts
        data = await fetchPosts(24, 0);
      }
      // Merge API posts with local overlays
      setPosts(applyOverlays(data.posts || []));
    } catch (err) {
      // Surface the error in the UI
      setError(err.message || "Could not load posts");
      // Clear posts on failure so we don't show stale data
      setPosts([]);
    } finally {
      // Hide spinner
      setLoading(false);
    }
  };

  // On mount: load posts + tags
  useEffect(() => {
    // Load the default post list
    loadPosts("all");
    // Also load tags for the filter row
    async function loadTags() {
      // try/catch — tags are nice-to-have, don't break the page
      try {
        // Fetch all tags from DummyJSON
        const data = await fetchTags();
        // DummyJSON may return strings or {slug,name,url} objects
        const normalized = (Array.isArray(data) ? data : [])
          // Map objects to a display string
          .map((t) => (typeof t === "string" ? t : t.slug || t.name))
          // Drop empties
          .filter(Boolean)
          // Keep the chip row short for a clean UI
          .slice(0, 12);
        // Save tags into state
        setTags(normalized);
      } catch {
        // Silently ignore tag load failures
      }
    }
    // Fire tag loader
    loadTags();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * handleSearch — form submit for the search box
   */
  const handleSearch = (event) => {
    // Prevent full page refresh on form submit
    event.preventDefault();
    // Clear active tag when searching
    setActiveTag("");
    // Load search results
    loadPosts("search", query);
  };

  /**
   * handleTagClick — toggle a tag filter
   */
  const handleTagClick = (tag) => {
    // If the same tag is clicked again, clear the filter
    if (activeTag === tag) {
      // Reset active tag
      setActiveTag("");
      // Clear search box
      setQuery("");
      // Reload all posts
      loadPosts("all");
      // Exit early
      return;
    }
    // Set the new active tag
    setActiveTag(tag);
    // Clear search box so modes don't conflict
    setQuery("");
    // Load posts for this tag
    loadPosts("tag", tag);
  };

  /**
   * handleClear — reset filters back to the default list
   */
  const handleClear = () => {
    // Empty the search input
    setQuery("");
    // Clear tag selection
    setActiveTag("");
    // Reload default posts
    loadPosts("all");
  };

  // Render the page
  return (
    // Page shell with vertical padding
    <section className="section-block">
      <Container>
        {/* Page header */}
        <div className="section-head mb-4">
          <h1 className="section-title">All posts</h1>
          <p className="section-support">
            Search titles and bodies, or filter by tags.
          </p>
        </div>

        {/* Search form */}
        <Form onSubmit={handleSearch} className="mb-3">
          <InputGroup className="search-bar">
            {/* Controlled text input */}
            <Form.Control
              type="search"
              placeholder="Search posts..."
              value={query}
              // Update React state on every keystroke
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search posts"
            />
            {/* Submit button */}
            <Button type="submit" className="btn-brand">
              <FiSearch className="me-1" aria-hidden="true" />
              Search
            </Button>
            {/* Clear filters button */}
            <Button
              type="button"
              variant="outline-secondary"
              onClick={handleClear}
            >
              Clear
            </Button>
          </InputGroup>
        </Form>

        {/* Tag filter chips */}
        <div className="tag-row mb-4 d-flex flex-wrap gap-2">
          {/* Map each tag to a clickable badge-button */}
          {tags.map((tag) => (
            <Button
              key={tag}
              size="sm"
              // Highlight the active tag
              variant={activeTag === tag ? "dark" : "outline-secondary"}
              className="tag-chip"
              onClick={() => handleTagClick(tag)}
            >
              {/* Hash prefix is visual only */}
              #{tag}
            </Button>
          ))}
        </div>

        {/* Active filter hint */}
        {(activeTag || query) && (
          <p className="text-muted small mb-3">
            Showing results for{" "}
            <Badge bg="secondary">
              {activeTag ? `#${activeTag}` : `"${query}"`}
            </Badge>
          </p>
        )}

        {/* Error alert */}
        <AlertMessage
          variant="danger"
          message={error}
          onClose={() => setError("")}
        />

        {/* Content states */}
        {loading ? (
          <LoadingSpinner label="Loading posts..." />
        ) : posts.length === 0 ? (
          <p className="text-muted">No posts matched your filters.</p>
        ) : (
          <Row className="g-4">
            {/* Render a PostCard for each post */}
            {posts.map((post) => (
              <Col key={post.id} md={6} lg={4}>
                <PostCard post={post} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </section>
  );
}

// Default export
export default Posts;

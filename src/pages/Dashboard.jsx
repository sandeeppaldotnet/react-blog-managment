// ============================================================
// Dashboard.jsx — Protected management table for posts
// ============================================================

// React hooks
import { useEffect, useState } from "react";
// Router Link
import { Link } from "react-router-dom";
// Bootstrap table UI
import {
  Container,
  Table,
  Button,
  Badge,
  Row,
  Col,
} from "react-bootstrap";
// Icons
import { FiEdit2, FiTrash2, FiPlus, FiEye } from "react-icons/fi";
// API
import { fetchPosts, deletePost } from "../api/blogApi";
// Contexts
import { useAuth } from "../context/AuthContext";
import { useBlog } from "../context/BlogContext";
// Shared UI
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

/**
 * Dashboard — only reachable via ProtectedRoute when logged in
 */
function Dashboard() {
  // Current user from AuthContext
  const { user } = useAuth();
  // Overlay helpers from BlogContext
  const { applyOverlays, markDeleted, findLocalPost } = useBlog();

  // Posts shown in the management table
  const [posts, setPosts] = useState([]);
  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  // Track which row is deleting (disable that button only)
  const [deletingId, setDeletingId] = useState(null);

  /**
   * loadDashboard — fetch posts and apply overlays
   */
  const loadDashboard = async () => {
    // Show spinner
    setLoading(true);
    // Clear previous error
    setError("");
    // try/catch network
    try {
      // Load a larger batch for management
      const data = await fetchPosts(30, 0);
      // Merge with local create/edit/delete overlays
      setPosts(applyOverlays(data.posts || []));
    } catch (err) {
      // Show error
      setError(err.message || "Failed to load dashboard posts");
    } finally {
      // Hide spinner
      setLoading(false);
    }
  };

  // Load once on mount
  useEffect(() => {
    // Call loader
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * handleDelete — delete one row from the table
   */
  const handleDelete = async (postId) => {
    // Confirm destructive action
    const ok = window.confirm(`Delete post #${postId}?`);
    // Abort on cancel
    if (!ok) return;
    // Mark this row as busy
    setDeletingId(postId);
    // Clear messages
    setError("");
    setSuccess("");
    // try/catch
    try {
      // Skip remote DELETE for local-only posts
      if (!findLocalPost(postId)) {
        // Call DummyJSON simulated delete
        await deletePost(postId);
      }
      // Update local overlay
      markDeleted(postId);
      // Remove from current table state immediately
      setPosts((prev) => prev.filter((p) => Number(p.id) !== Number(postId)));
      // Success toast-like alert
      setSuccess(`Post #${postId} deleted.`);
    } catch (err) {
      // Show failure
      setError(err.message || "Delete failed");
    } finally {
      // Clear busy row
      setDeletingId(null);
    }
  };

  // Render dashboard
  return (
    <section className="section-block">
      <Container>
        {/* Header */}
        <Row className="align-items-end mb-4 g-3">
          <Col md>
            <h1 className="section-title mb-1">Dashboard</h1>
            <p className="section-support mb-0">
              Signed in as{" "}
              <strong>
                {user?.firstName} {user?.lastName}
              </strong>{" "}
              (@{user?.username})
            </p>
          </Col>
          <Col md="auto">
            {/* Create new post */}
            <Button as={Link} to="/posts/create" className="btn-brand">
              <FiPlus className="me-1" aria-hidden="true" />
              Create post
            </Button>
          </Col>
        </Row>

        {/* Alerts */}
        <AlertMessage
          variant="danger"
          message={error}
          onClose={() => setError("")}
        />
        <AlertMessage
          variant="success"
          message={success}
          onClose={() => setSuccess("")}
        />

        {/* Learning note about local overlays */}
        <p className="demo-hint mb-3">
          Tip: Create, edit, and delete stay visible in this app through{" "}
          <code>localStorage</code> and BlogContext while you learn.
        </p>

        {/* Table / loading / empty */}
        {loading ? (
          <LoadingSpinner label="Loading dashboard..." />
        ) : posts.length === 0 ? (
          <p className="text-muted">No posts to manage.</p>
        ) : (
          <div className="table-responsive dashboard-table-wrap">
            <Table hover className="dashboard-table align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Tags</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* One row per post */}
                {posts.map((post) => (
                  <tr key={post.id}>
                    {/* Id cell */}
                    <td className="text-muted">#{post.id}</td>
                    {/* Title cell */}
                    <td className="dashboard-title">{post.title}</td>
                    {/* Tags cell */}
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {(post.tags || []).slice(0, 3).map((tag) => (
                          <Badge
                            key={tag}
                            bg="light"
                            text="dark"
                            className="tag-badge"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    {/* Actions cell */}
                    <td className="text-end text-nowrap">
                      {/* View */}
                      <Button
                        as={Link}
                        to={`/posts/${post.id}`}
                        size="sm"
                        variant="outline-secondary"
                        className="me-1"
                        title="View"
                      >
                        <FiEye aria-hidden="true" />
                      </Button>
                      {/* Edit */}
                      <Button
                        as={Link}
                        to={`/posts/${post.id}/edit`}
                        size="sm"
                        variant="outline-dark"
                        className="me-1"
                        title="Edit"
                      >
                        <FiEdit2 aria-hidden="true" />
                      </Button>
                      {/* Delete */}
                      <Button
                        size="sm"
                        variant="outline-danger"
                        title="Delete"
                        disabled={deletingId === post.id}
                        onClick={() => handleDelete(post.id)}
                      >
                        <FiTrash2 aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Container>
    </section>
  );
}

// Default export
export default Dashboard;

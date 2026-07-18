// ============================================================
// PostDetail.jsx — Single post view + comments from DummyJSON
// ============================================================

// React hooks
import { useEffect, useState } from "react";
// Router hooks for URL params and navigation
import { Link, useNavigate, useParams } from "react-router-dom";
// Bootstrap components
import {
  Container,
  Row,
  Col,
  Badge,
  Button,
  ListGroup,
  Image,
} from "react-bootstrap";
// Icons
import { FiArrowLeft, FiEdit2, FiTrash2, FiHeart, FiMessageCircle } from "react-icons/fi";
// API helpers
import {
  fetchPostById,
  fetchCommentsByPostId,
  fetchUserById,
  deletePost,
  getPostCoverImage,
} from "../api/blogApi";
// Auth + Blog contexts
import { useAuth } from "../context/AuthContext";
import { useBlog } from "../context/BlogContext";
// Shared UI
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

/**
 * PostDetail — reads :id from the URL
 */
function PostDetail() {
  // Pull the dynamic :id segment from /posts/:id
  const { id } = useParams();
  // navigate() for redirect after delete
  const navigate = useNavigate();
  // Auth flag for showing edit/delete
  const { isAuthenticated } = useAuth();
  // Local overlay helpers
  const { getOverlayPost, findLocalPost, markDeleted } = useBlog();

  // Post object shown on the page
  const [post, setPost] = useState(null);
  // Author profile from /users/:id
  const [author, setAuthor] = useState(null);
  // Comments array
  const [comments, setComments] = useState([]);
  // Loading / error / delete-loading flags
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Load post + author + comments whenever `id` changes
  useEffect(() => {
    // Async loader function
    async function loadDetail() {
      // Reset UI state for a new id
      setLoading(true);
      setError("");
      setPost(null);
      setAuthor(null);
      setComments([]);

      // try/catch around the whole load flow
      try {
        // First check if this is a locally created post
        const local = findLocalPost(id);
        // Variable that will hold the final post object
        let resolved;
        // If local exists, use it; otherwise fetch from DummyJSON
        if (local) {
          // Local student-created post
          resolved = local;
        } else {
          // Fetch from free API
          const apiPost = await fetchPostById(id);
          // Apply edit / delete overlays
          resolved = getOverlayPost(apiPost);
        }

        // If overlays say it was deleted / missing...
        if (!resolved) {
          // Throw so the catch block shows a friendly message
          throw new Error("Post not found");
        }

        // Save post into state
        setPost(resolved);

        // Load author if we have a userId
        if (resolved.userId) {
          // try/catch so author failure does not break the page
          try {
            // Fetch user profile
            const user = await fetchUserById(resolved.userId);
            // Save author
            setAuthor(user);
          } catch {
            // Ignore author errors
          }
        }

        // Load comments (local posts may have none on the API)
        try {
          // Only call comments API for numeric DummyJSON ids that exist remotely
          const commentData = await fetchCommentsByPostId(id);
          // Save comments array
          setComments(commentData.comments || []);
        } catch {
          // Local-only posts may 404 — keep empty comments
          setComments([]);
        }
      } catch (err) {
        // Show error to the student
        setError(err.message || "Failed to load post");
      } finally {
        // Always hide spinner
        setLoading(false);
      }
    }
    // Run loader
    loadDetail();
    // Re-run when the route id changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /**
   * handleDelete — call DummyJSON delete + markDeleted overlay
   */
  const handleDelete = async () => {
    // Confirm before destructive action
    const ok = window.confirm("Delete this post? This cannot be undone.");
    // Abort if the student cancels
    if (!ok) return;
    // Show deleting state on the button
    setDeleting(true);
    // try/catch for API errors
    try {
      // Local-only posts skip the remote delete call
      const local = findLocalPost(id);
      // If it exists on DummyJSON, call DELETE
      if (!local) {
        // Simulated delete on DummyJSON
        await deletePost(id);
      }
      // Always update local overlay so UI hides the post
      markDeleted(id);
      // Go back to the blog list
      navigate("/posts");
    } catch (err) {
      // Show delete error
      setError(err.message || "Delete failed");
      // Re-enable the button
      setDeleting(false);
    }
  };

  // Loading state
  if (loading) {
    // Full-page spinner
    return <LoadingSpinner label="Loading article..." />;
  }

  // Error / not found state
  if (error || !post) {
    // Friendly fallback with a back link
    return (
      <section className="section-block">
        <Container>
          <AlertMessage variant="danger" message={error || "Post not found"} />
          <Button as={Link} to="/posts" variant="outline-secondary">
            <FiArrowLeft className="me-1" aria-hidden="true" />
            Back to posts
          </Button>
        </Container>
      </section>
    );
  }

  // Cover image from free picsum service
  const cover = getPostCoverImage(post.id, 1200, 560);
  // Likes count supports both DummyJSON shapes
  const likes = post.reactions?.likes ?? post.reactions ?? 0;

  // Render article layout
  return (
    <article className="section-block">
      <Container>
        {/* Back link */}
        <Button
          as={Link}
          to="/posts"
          variant="link"
          className="read-link px-0 mb-3"
        >
          <FiArrowLeft className="me-1" aria-hidden="true" />
          Back to posts
        </Button>

        {/* Hero cover for the article */}
        <div className="detail-cover mb-4">
          <img src={cover} alt={post.title} className="detail-cover-img" />
        </div>

        <Row className="justify-content-center">
          <Col lg={9}>
            {/* Tags */}
            <div className="mb-3 d-flex flex-wrap gap-2">
              {(post.tags || []).map((tag) => (
                <Badge key={tag} bg="light" text="dark" className="tag-badge">
                  #{tag}
                </Badge>
              ))}
            </div>

            {/* Title */}
            <h1 className="detail-title">{post.title}</h1>

            {/* Meta row: author + likes + comments count */}
            <div className="detail-meta d-flex flex-wrap align-items-center gap-3 mb-4">
              {/* Author block */}
              {author && (
                <div className="d-flex align-items-center gap-2">
                  {/* Avatar image from DummyJSON */}
                  <Image
                    src={author.image}
                    alt={author.firstName}
                    roundedCircle
                    width={40}
                    height={40}
                  />
                  {/* Author full name */}
                  <span>
                    {author.firstName} {author.lastName}
                  </span>
                </div>
              )}
              {/* Likes */}
              <span className="post-meta">
                <FiHeart className="me-1" aria-hidden="true" />
                {likes} likes
              </span>
              {/* Comments count */}
              <span className="post-meta">
                <FiMessageCircle className="me-1" aria-hidden="true" />
                {comments.length} comments
              </span>
            </div>

            {/* Management actions for logged-in students */}
            {isAuthenticated && (
              <div className="d-flex flex-wrap gap-2 mb-4">
                {/* Edit navigates to the edit form */}
                <Button
                  as={Link}
                  to={`/posts/${post.id}/edit`}
                  variant="outline-dark"
                  size="sm"
                >
                  <FiEdit2 className="me-1" aria-hidden="true" />
                  Edit
                </Button>
                {/* Delete triggers confirm + API + overlay */}
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <FiTrash2 className="me-1" aria-hidden="true" />
                  {deleting ? "Deleting..." : "Delete"}
                </Button>
              </div>
            )}

            {/* Article body — split paragraphs on newlines when present */}
            <div className="detail-body">
              {(post.body || "")
                // Split on blank lines for readable paragraphs
                .split(/\n+/)
                .map((paragraph, index) => (
                  // Use index as key because paragraphs are static text
                  <p key={index}>{paragraph}</p>
                ))}
            </div>

            {/* Comments section */}
            <section className="comments-block mt-5">
              <h2 className="section-title h4 mb-3">Comments</h2>
              {/* Empty state */}
              {comments.length === 0 ? (
                <p className="text-muted">No comments yet for this post.</p>
              ) : (
                // Bootstrap list group of comments
                <ListGroup variant="flush" className="comment-list">
                  {comments.map((comment) => (
                    <ListGroup.Item key={comment.id} className="comment-item">
                      {/* Commenter name */}
                      <strong className="comment-user">
                        {comment.user?.fullName ||
                          comment.user?.username ||
                          "Reader"}
                      </strong>
                      {/* Comment body */}
                      <p className="mb-0 mt-1">{comment.body}</p>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </section>
          </Col>
        </Row>
      </Container>
    </article>
  );
}

// Default export
export default PostDetail;

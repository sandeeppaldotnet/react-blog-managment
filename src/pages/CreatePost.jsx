// ============================================================
// CreatePost.jsx — Protected form to add a new blog post
// ============================================================

// React state
import { useState } from "react";
// Navigate after successful create
import { useNavigate, Link } from "react-router-dom";
// Bootstrap form
import { Container, Row, Col, Form, Button, Card } from "react-bootstrap";
// Icon
import { FiSave } from "react-icons/fi";
// API create helper
import { createPost } from "../api/blogApi";
// Contexts
import { useAuth } from "../context/AuthContext";
import { useBlog } from "../context/BlogContext";
// Alert
import AlertMessage from "../components/AlertMessage";

/**
 * CreatePost — POST /posts/add then save into BlogContext overlay
 */
function CreatePost() {
  // Logged-in user (needed for userId)
  const { user } = useAuth();
  // Local overlay saver
  const { addLocalPost } = useBlog();
  // Router navigate
  const navigate = useNavigate();

  // Controlled form fields
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  // Comma-separated tags string for a simple student-friendly input
  const [tagsInput, setTagsInput] = useState("react, learning");
  // UI flags
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /**
   * handleSubmit — validate + create via DummyJSON + save locally
   */
  const handleSubmit = async (event) => {
    // Prevent page reload
    event.preventDefault();
    // Clear old error
    setError("");

    // Trim values for validation
    const cleanTitle = title.trim();
    const cleanBody = body.trim();

    // Require title and body
    if (!cleanTitle || !cleanBody) {
      // Show validation error
      setError("Title and content are required.");
      // Stop
      return;
    }

    // Convert "a, b, c" into ["a", "b", "c"]
    const tags = tagsInput
      // Split on commas
      .split(",")
      // Trim each piece
      .map((t) => t.trim())
      // Drop empty pieces
      .filter(Boolean);

    // Disable button
    setSubmitting(true);

    // try/catch API
    try {
      // Call DummyJSON create endpoint (simulated remote create)
      const created = await createPost({
        // Post title
        title: cleanTitle,
        // Post body / content
        body: cleanBody,
        // Author id from the logged-in session
        userId: user?.id || 1,
        // Optional tags array
        tags,
      });

      // DummyJSON often returns the same fake id (e.g. 251) for every create.
      // Generate a unique local id so students can create multiple posts safely.
      const uniqueId = Number(`9${Date.now().toString().slice(-8)}`);

      // Build a complete local post object for overlays
      const localPost = {
        // Prefer our unique local id over the repeated API id
        id: uniqueId,
        // Keep the API id for learning / debugging in DevTools
        apiId: created.id,
        // Title from response or form
        title: created.title || cleanTitle,
        // Body from response or form
        body: created.body || cleanBody,
        // userId from response or session
        userId: created.userId || user?.id || 1,
        // Tags from response or parsed input
        tags: created.tags || tags,
        // Default reactions so PostCard can render likes
        reactions: created.reactions || { likes: 0, dislikes: 0 },
        // Flag so students can spot locally created items in DevTools
        _local: true,
      };

      // Save into BlogContext + localStorage
      addLocalPost(localPost);
      // Go to the new post detail page
      navigate(`/posts/${localPost.id}`);
    } catch (err) {
      // Show API error
      setError(err.message || "Could not create post");
      // Re-enable button
      setSubmitting(false);
    }
  };

  // Render form
  return (
    <section className="section-block">
      <Container>
        <Row className="justify-content-center">
          <Col lg={8}>
            {/* Form card — interaction container */}
            <Card className="form-card border-0">
              <Card.Body className="p-4 p-md-5">
                <h1 className="section-title h3 mb-2">Create a post</h1>
                <p className="section-support mb-4">
                  Submit the form, then keep a local copy via Context.
                </p>

                <AlertMessage
                  variant="danger"
                  message={error}
                  onClose={() => setError("")}
                />

                <Form onSubmit={handleSubmit}>
                  {/* Title */}
                  <Form.Group className="mb-3" controlId="createTitle">
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="A clear, specific headline"
                      required
                    />
                  </Form.Group>

                  {/* Body */}
                  <Form.Group className="mb-3" controlId="createBody">
                    <Form.Label>Content</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={8}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="Write your article body here..."
                      required
                    />
                  </Form.Group>

                  {/* Tags */}
                  <Form.Group className="mb-4" controlId="createTags">
                    <Form.Label>Tags (comma separated)</Form.Label>
                    <Form.Control
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="react, javascript, vite"
                    />
                  </Form.Group>

                  {/* Actions */}
                  <div className="d-flex flex-wrap gap-2">
                    <Button
                      type="submit"
                      className="btn-brand"
                      disabled={submitting}
                    >
                      <FiSave className="me-1" aria-hidden="true" />
                      {submitting ? "Publishing..." : "Publish post"}
                    </Button>
                    <Button
                      as={Link}
                      to="/dashboard"
                      variant="outline-secondary"
                    >
                      Cancel
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

// Default export
export default CreatePost;

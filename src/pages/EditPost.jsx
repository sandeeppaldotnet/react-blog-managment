// ============================================================
// EditPost.jsx — Protected form to update an existing post
// ============================================================

// React hooks
import { useEffect, useState } from "react";
// Router params + navigation
import { useNavigate, useParams, Link } from "react-router-dom";
// Bootstrap form
import { Container, Row, Col, Form, Button, Card } from "react-bootstrap";
// Icon
import { FiSave } from "react-icons/fi";
// API helpers
import { fetchPostById, updatePost } from "../api/blogApi";
// Blog overlays
import { useBlog } from "../context/BlogContext";
// Shared UI
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

/**
 * EditPost — PUT /posts/:id then saveEditedPost overlay
 */
function EditPost() {
  // Read :id from the URL
  const { id } = useParams();
  // Navigate after save
  const navigate = useNavigate();
  // Overlay helpers
  const { getOverlayPost, findLocalPost, saveEditedPost } = useBlog();

  // Form fields
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  // UI state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load the post into the form when id changes
  useEffect(() => {
    // Async loader
    async function loadPost() {
      // Show spinner
      setLoading(true);
      // Clear error
      setError("");
      // try/catch
      try {
        // Prefer local post if the student created it
        let resolved = findLocalPost(id);
        // Otherwise fetch from DummyJSON and apply edits
        if (!resolved) {
          // Remote fetch
          const apiPost = await fetchPostById(id);
          // Apply overlays (may return null if deleted)
          resolved = getOverlayPost(apiPost);
        }
        // Missing post
        if (!resolved) {
          // Throw for catch block
          throw new Error("Post not found");
        }
        // Fill form fields from the resolved post
        setTitle(resolved.title || "");
        setBody(resolved.body || "");
        setTagsInput((resolved.tags || []).join(", "));
      } catch (err) {
        // Show load error
        setError(err.message || "Failed to load post for editing");
      } finally {
        // Hide spinner
        setLoading(false);
      }
    }
    // Run
    loadPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /**
   * handleSubmit — validate + update API + save overlay
   */
  const handleSubmit = async (event) => {
    // Prevent reload
    event.preventDefault();
    // Clear error
    setError("");

    // Trim
    const cleanTitle = title.trim();
    const cleanBody = body.trim();

    // Validate
    if (!cleanTitle || !cleanBody) {
      setError("Title and content are required.");
      return;
    }

    // Parse tags
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    // Disable button
    setSubmitting(true);

    // Payload shared by API + overlay
    const fields = {
      title: cleanTitle,
      body: cleanBody,
      tags,
    };

    // try/catch
    try {
      // Local-only posts skip remote PUT
      if (!findLocalPost(id)) {
        // Call DummyJSON update
        await updatePost(id, fields);
      }
      // Always save overlay so UI reflects the edit
      saveEditedPost(id, fields);
      // Go back to detail page
      navigate(`/posts/${id}`);
    } catch (err) {
      // Show error
      setError(err.message || "Update failed");
      // Re-enable button
      setSubmitting(false);
    }
  };

  // Loading
  if (loading) {
    return <LoadingSpinner label="Loading editor..." />;
  }

  // Render editor
  return (
    <section className="section-block">
      <Container>
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="form-card border-0">
              <Card.Body className="p-4 p-md-5">
                <h1 className="section-title h3 mb-2">Edit post #{id}</h1>
                <p className="section-support mb-4">
                  Your edits are saved through BlogContext so the UI stays
                  consistent while you learn.
                </p>

                <AlertMessage
                  variant="danger"
                  message={error}
                  onClose={() => setError("")}
                />

                {/* Only show the form if we successfully loaded a post */}
                {!error && (
                  <Form onSubmit={handleSubmit}>
                    {/* Title */}
                    <Form.Group className="mb-3" controlId="editTitle">
                      <Form.Label>Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </Form.Group>

                    {/* Body */}
                    <Form.Group className="mb-3" controlId="editBody">
                      <Form.Label>Content</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={8}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        required
                      />
                    </Form.Group>

                    {/* Tags */}
                    <Form.Group className="mb-4" controlId="editTags">
                      <Form.Label>Tags (comma separated)</Form.Label>
                      <Form.Control
                        type="text"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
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
                        {submitting ? "Saving..." : "Save changes"}
                      </Button>
                      <Button
                        as={Link}
                        to={`/posts/${id}`}
                        variant="outline-secondary"
                      >
                        Cancel
                      </Button>
                    </div>
                  </Form>
                )}

                {/* If load failed, offer a way back */}
                {error && (
                  <Button as={Link} to="/dashboard" variant="outline-secondary">
                    Back to dashboard
                  </Button>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

// Default export
export default EditPost;

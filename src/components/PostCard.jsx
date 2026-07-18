// ============================================================
// PostCard.jsx — Reusable blog card used on Home + Posts pages
// ============================================================

// React Bootstrap layout + badge components
import { Card, Badge, Button } from "react-bootstrap";
// Link for navigation to post detail
import { Link } from "react-router-dom";
// Icons for reactions / tags feel
import { FiArrowRight, FiHeart } from "react-icons/fi";
// Helper that builds a free cover image URL from post id
import { getPostCoverImage } from "../api/blogApi";

/**
 * PostCard — receives one `post` object as a prop
 */
function PostCard({ post }) {
  // Safety: if post is missing, render nothing
  if (!post) {
    // Returning null tells React to render no DOM for this component
    return null;
  }

  // Pick a cover image using the free picsum service
  const cover = getPostCoverImage(post.id, 640, 400);
  // Truncate long bodies for the card preview
  const excerpt =
    // If body exists, take first 110 characters and add ellipsis
    post.body && post.body.length > 110
      ? `${post.body.slice(0, 110)}...`
      : // Otherwise use the body as-is (or empty string)
        post.body || "";

  // Render the card
  return (
    // h-100 makes cards equal height inside Bootstrap columns
    <Card className="post-card h-100 border-0">
      {/* Cover image — full width of the card */}
      <div className="post-card-media">
        {/* img uses alt text from the post title for accessibility */}
        <Card.Img
          variant="top"
          src={cover}
          alt={post.title}
          className="post-card-img"
        />
      </div>
      {/* Card body holds title, excerpt, tags, CTA */}
      <Card.Body className="d-flex flex-column">
        {/* Tag badges row (first two tags only to avoid clutter) */}
        <div className="mb-2 d-flex flex-wrap gap-1">
          {/* Optional chaining: tags might be undefined on local posts */}
          {(post.tags || []).slice(0, 2).map((tag) => (
            // Each tag becomes a small Bootstrap badge
            <Badge key={tag} bg="light" text="dark" className="tag-badge">
              {/* Display the tag text */}
              {tag}
            </Badge>
          ))}
        </div>
        {/* Post title */}
        <Card.Title as="h3" className="post-card-title">
          {/* Link wraps the title so the whole heading is clickable */}
          <Link to={`/posts/${post.id}`} className="stretched-link-title">
            {post.title}
          </Link>
        </Card.Title>
        {/* Short excerpt from the body */}
        <Card.Text className="post-card-excerpt flex-grow-1">
          {excerpt}
        </Card.Text>
        {/* Footer row: likes + read more */}
        <div className="d-flex justify-content-between align-items-center mt-2">
          {/* Reactions / likes from DummyJSON */}
          <span className="post-meta">
            {/* Heart icon */}
            <FiHeart className="me-1" aria-hidden="true" />
            {/* DummyJSON nests likes under reactions; support both shapes */}
            {post.reactions?.likes ?? post.reactions ?? 0}
          </span>
          {/* Explicit Read button for clarity */}
          <Button
            as={Link}
            to={`/posts/${post.id}`}
            variant="link"
            className="read-link p-0"
          >
            Read
            {/* Arrow icon */}
            <FiArrowRight className="ms-1" aria-hidden="true" />
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

// Default export for use in Home / Posts pages
export default PostCard;

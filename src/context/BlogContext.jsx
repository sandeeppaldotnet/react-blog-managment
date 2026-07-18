// ============================================================
// BlogContext.jsx — Local overlays for create / edit / delete
// WHY? DummyJSON simulates writes but does NOT persist them.
// We keep local copies in localStorage so students still see
// their Create / Edit / Delete changes during the session.
// ============================================================

// Import React Context tools
import {
  // createContext builds the shared blog data box
  createContext,
  // useContext reads the box in child components
  useContext,
  // useState holds local posts / deleted ids
  useState,
  // useEffect restores local overlays from localStorage
  useEffect,
} from "react";

// Create the Blog Context (null until BlogProvider wraps the tree)
const BlogContext = createContext(null);

// Storage keys for local overlays
const LOCAL_POSTS_KEY = "blog_mgmt_local_posts";
const DELETED_IDS_KEY = "blog_mgmt_deleted_ids";
const EDITED_POSTS_KEY = "blog_mgmt_edited_posts";

/**
 * BlogProvider — wraps the app next to AuthProvider
 */
export function BlogProvider({ children }) {
  // Posts the student created in this browser (array)
  const [localPosts, setLocalPosts] = useState([]);
  // Ids the student deleted (so we hide them from API results)
  const [deletedIds, setDeletedIds] = useState([]);
  // Map of id -> edited fields for posts changed after fetch
  const [editedPosts, setEditedPosts] = useState({});

  // Restore overlays from localStorage when the app first loads
  useEffect(() => {
    // Read locally created posts
    const savedPosts = localStorage.getItem(LOCAL_POSTS_KEY);
    // Read deleted id list
    const savedDeleted = localStorage.getItem(DELETED_IDS_KEY);
    // Read edited post map
    const savedEdited = localStorage.getItem(EDITED_POSTS_KEY);

    // Restore local posts if present
    if (savedPosts) {
      // try/catch protects against bad JSON
      try {
        // Parse and set local posts array
        setLocalPosts(JSON.parse(savedPosts));
      } catch {
        // Ignore corrupt data
      }
    }
    // Restore deleted ids if present
    if (savedDeleted) {
      // try/catch protects against bad JSON
      try {
        // Parse and set deleted ids array
        setDeletedIds(JSON.parse(savedDeleted));
      } catch {
        // Ignore corrupt data
      }
    }
    // Restore edited posts if present
    if (savedEdited) {
      // try/catch protects against bad JSON
      try {
        // Parse and set edited posts object map
        setEditedPosts(JSON.parse(savedEdited));
      } catch {
        // Ignore corrupt data
      }
    }
    // Run only once on mount
  }, []);

  /**
   * addLocalPost — save a newly created post into localStorage overlay
   */
  const addLocalPost = (post) => {
    // Functional update guarantees we use the latest array
    setLocalPosts((prev) => {
      // Put the newest post at the front of the list
      const next = [post, ...prev];
      // Persist the updated array
      localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(next));
      // Return the new array to React state
      return next;
    });
  };

  /**
   * markDeleted — hide a post id from future list / detail views
   */
  const markDeleted = (id) => {
    // Convert id to Number for consistent comparisons
    const numericId = Number(id);
    // Functional update for the deleted-ids array
    setDeletedIds((prev) => {
      // Avoid duplicates if the same id is deleted twice
      if (prev.includes(numericId)) {
        // Already deleted — keep previous array unchanged
        return prev;
      }
      // Append the new deleted id
      const next = [...prev, numericId];
      // Persist deleted ids
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(next));
      // Return updated array
      return next;
    });
    // Also remove it from localPosts if it was user-created
    setLocalPosts((prev) => {
      // Filter out the deleted post
      const next = prev.filter((p) => Number(p.id) !== numericId);
      // Persist filtered local posts
      localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(next));
      // Return filtered array
      return next;
    });
  };

  /**
   * saveEditedPost — store field overrides for an existing API post
   */
  const saveEditedPost = (id, fields) => {
    // Normalize id to a string key for the object map
    const key = String(id);
    // Functional update for the edited map
    setEditedPosts((prev) => {
      // Merge previous overrides with the new fields
      const next = {
        // Keep all other edited posts
        ...prev,
        // Merge existing overrides for this id with new fields
        [key]: { ...(prev[key] || {}), ...fields },
      };
      // Persist the map
      localStorage.setItem(EDITED_POSTS_KEY, JSON.stringify(next));
      // Return updated map
      return next;
    });
    // If this is a locally created post, update that array too
    setLocalPosts((prev) => {
      // Map over local posts and patch the matching one
      const next = prev.map((p) =>
        // If ids match, spread old post + new fields
        Number(p.id) === Number(id) ? { ...p, ...fields } : p
      );
      // Persist updated local posts
      localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(next));
      // Return updated array
      return next;
    });
  };

  /**
   * applyOverlays — merge API posts with local create/edit/delete state
   * Call this after every fetch so the UI shows student changes
   */
  const applyOverlays = (apiPosts = []) => {
    // Start from API posts, drop deleted ones, apply edits
    const mergedApi = apiPosts
      // Remove posts the student deleted
      .filter((p) => !deletedIds.includes(Number(p.id)))
      // Apply any edited field overrides
      .map((p) => {
        // Look up edits by string id key
        const edits = editedPosts[String(p.id)];
        // If edits exist, merge them onto the API post
        return edits ? { ...p, ...edits } : p;
      });

    // Local posts that are not deleted (already filtered on delete)
    const visibleLocal = localPosts.filter(
      // Extra safety: skip if somehow still in deletedIds
      (p) => !deletedIds.includes(Number(p.id))
    );

    // Local posts first (newest student work), then API posts
    return [...visibleLocal, ...mergedApi];
  };

  /**
   * getOverlayPost — return one post after applying local overlays
   * Useful on the detail / edit pages
   */
  const getOverlayPost = (apiPost) => {
    // If nothing came from the API, try local posts only
    if (!apiPost) {
      // Return undefined / null if no local match either
      return null;
    }
    // If this id was deleted, treat it as missing
    if (deletedIds.includes(Number(apiPost.id))) {
      // Signal "not found" to the detail page
      return null;
    }
    // Merge any edited fields onto the API post
    const edits = editedPosts[String(apiPost.id)];
    // Return merged object (or original if no edits)
    return edits ? { ...apiPost, ...edits } : apiPost;
  };

  /**
   * findLocalPost — look up a post the student created locally
   */
  const findLocalPost = (id) => {
    // Find by numeric id comparison
    return localPosts.find((p) => Number(p.id) === Number(id)) || null;
  };

  // Bundle shared blog helpers for child components
  const value = {
    // Array of student-created posts
    localPosts,
    // Array of deleted post ids
    deletedIds,
    // Map of edited post overrides
    editedPosts,
    // Add a newly created post
    addLocalPost,
    // Mark a post as deleted
    markDeleted,
    // Save edit overrides
    saveEditedPost,
    // Merge API list with overlays
    applyOverlays,
    // Merge one API post with overlays
    getOverlayPost,
    // Find a local-only post by id
    findLocalPost,
  };

  // Provide blog helpers to the component tree
  return (
    // BlogContext.Provider exposes `value` via useBlog()
    <BlogContext.Provider value={value}>
      {/* Render child routes / pages */}
      {children}
    </BlogContext.Provider>
  );
}

/**
 * useBlog — custom hook for BlogContext
 */
export function useBlog() {
  // Read BlogContext value
  const context = useContext(BlogContext);
  // Guard: must be inside BlogProvider
  if (!context) {
    // Clear error for students who forget the Provider wrapper
    throw new Error("useBlog must be used inside a BlogProvider");
  }
  // Return shared blog helpers
  return context;
}

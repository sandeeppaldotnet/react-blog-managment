// ============================================================
// blogApi.js — All HTTP calls to the free DummyJSON API
// DummyJSON docs: https://dummyjson.com/docs
// Base URL is free, needs no API key, and supports CORS
// ============================================================

// Store the API base URL in one place so we can change it easily later
const BASE_URL = "https://dummyjson.com";

/**
 * Helper: convert a failed HTTP response into a readable Error
 * Students: always check response.ok — fetch does NOT throw on 404/500
 */
async function handleResponse(response) {
  //200 If the server replied with an error status (4xx / 5xx)...
  if (!response.ok) {
    // Try to read the error message from the JSON body
    let message = "Something went wrong while talking to the API";
    // try/catch because the body might not be valid JSON
    try {
      // Parse the error JSON returned by DummyJSON
      const errorData = await response.json();
      // Prefer the API's message if it exists
      message = errorData.message || message;
    } catch {
      // Ignore JSON parse errors — keep the default message
    }
    // Throw so the calling code can catch and show an alert
    throw new Error(message);
  }
  // Parse and return the successful JSON body
  return response.json();
}

/**
 * LOGIN — POST /auth/login
 * Demo user from DummyJSON: username "emilys" / password "emilyspass"
 * Returns user object + accessToken used for session management
 */
export async function loginUser(username, password) {
  // Send a POST request with JSON credentials
  const response = await fetch(`${BASE_URL}/auth/login`, {
    // HTTP method for creating a login session
    method: "POST",
    // Tell the server we are sending JSON
    headers: {
      "Content-Type": "application/json",
    },
    // Convert the JS object into a JSON string for the request body
    body: JSON.stringify({
      // Username typed by the student in the login form
      username:username,
      // Password typed by the student in the login form
      password:password,
      // Keep the token valid for 60 minutes (DummyJSON option)
      expiresInMins: 30,
    }),
  });
  // Validate status and return parsed user + token data
  return handleResponse(response);
}

/**
 * GET ALL POSTS — GET /posts?limit=&skip=
 * Used on Home (featured) and Blog list pages
 */
export async function fetchPosts(limit = 30, skip = 0) {
  // Build the URL with query parameters for pagination
  const response = await fetch(
    `${BASE_URL}/posts?limit=${limit}&skip=${skip}`
  );
  // Return { posts: [...], total, skip, limit }
  return handleResponse(response);
}

/**
 * GET ONE POST — GET /posts/:id
 * Used on the Post Detail page
 */
export async function fetchPostById(id) {
  // Request a single post by its numeric id
  const response = await fetch(`${BASE_URL}/posts/${id}`);
  // Return the post object (title, body, tags, reactions, userId...)
  return handleResponse(response);
}

/**
 * SEARCH POSTS — GET /posts/search?q=
 * Used when the student types in the search box
 */
export async function searchPosts(query) {
  // Encode the query so spaces / special characters are URL-safe
  const response = await fetch(
    `${BASE_URL}/posts/search?q=${encodeURIComponent(query)}`
  );
  // Return matching posts in the same shape as fetchPosts
  return handleResponse(response);
}

/**
 * GET POSTS BY TAG — GET /posts/tag/:tag
 * Used for category / tag filtering on the Blog list page
 */
export async function fetchPostsByTag(tag) {
  // Encode the tag name for safe use inside the URL path
  const response = await fetch(
    `${BASE_URL}/posts/tag/${encodeURIComponent(tag)}`
  );
  // Return posts that contain this tag
  return handleResponse(response);
}

/**
 * GET ALL TAGS — GET /posts/tags
 * Used to build the tag filter chips
 */
export async function fetchTags() {
  // Request the full list of available post tags
  const response = await fetch(`${BASE_URL}/posts/tags`);
  // Return an array of tag objects / strings
  return handleResponse(response);
}

/**
 * CREATE POST — POST /posts/add
 * Note: DummyJSON simulates create (does not permanently save on their server)
 * We still store the returned post in localStorage via BlogContext
 */
export async function createPost(postData) {
  // Send a POST request to create a new blog post
  const response = await fetch(`${BASE_URL}/posts/add`, {
    // HTTP method for creating a resource
    method: "POST",
    // Declare JSON content type
    headers: {
      "Content-Type": "application/json",
    },
    // Stringify title, body, userId, and tags
    body: JSON.stringify(postData),
  });
  // Return the newly created post object (with a fake id from the API)
  return handleResponse(response);
}

/**
 * UPDATE POST — PUT /posts/:id
 * Note: DummyJSON simulates update; we mirror the change in BlogContext
 */
export async function updatePost(id, postData) {
  // Send a PUT request to replace / update the post
  const response = await fetch(`${BASE_URL}/posts/${id}`, {
    // HTTP method for full update
    method: "PUT",
    // Declare JSON content type
    headers: {
      "Content-Type": "application/json",
    },
    // Stringify the fields we want to update
    body: JSON.stringify(postData),
  });
  // Return the updated post object from the API
  return handleResponse(response);
}

/**
 * DELETE POST — DELETE /posts/:id
 * Note: DummyJSON simulates delete; we mark it deleted in BlogContext
 */
export async function deletePost(id) {
  // Send a DELETE request for the given post id
  const response = await fetch(`${BASE_URL}/posts/${id}`, {
    // HTTP method for removing a resource
    method: "DELETE",
  });
  // Return confirmation object (isDeleted: true from DummyJSON)
  return handleResponse(response);
}

/**
 * GET COMMENTS FOR A POST — GET /posts/:id/comments
 * Used on the Post Detail page under the article body
 */
export async function fetchCommentsByPostId(id) {
  // Request all comments that belong to this post
  const response = await fetch(`${BASE_URL}/posts/${id}/comments`);
  // Return { comments: [...], total, skip, limit }
  return handleResponse(response);
}

/**
 * GET USER BY ID — GET /users/:id
 * Used to show author name / avatar on post cards and detail
 */
export async function fetchUserById(id) {
  // Request a single user profile by id
  const response = await fetch(`${BASE_URL}/users/${id}`);
  // Return the user object (firstName, lastName, image, email...)
  return handleResponse(response);
}

/**
 * Helper: build a free Unsplash-style cover image URL from post id
 * picsum.photos gives free placeholder photos — perfect for demos
 */
export function getPostCoverImage(postId, width = 800, height = 500) {
  // Use the post id as a seed so each post gets a stable image
  return `https://picsum.photos/seed/blog${postId}/${width}/${height}`;
}

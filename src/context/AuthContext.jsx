// ============================================================
// AuthContext.jsx — Session management with React Context API
// WHY Context? So any component can read login state without
// prop-drilling (passing props through many parent levels).
// We intentionally avoid Redux so students learn Context first.
// ============================================================

// Import React hooks and the Context factory
import {
  // createContext: builds a shared "box" of data
  createContext,
  // useContext: lets a child component read that box
  useContext,
  // useState: stores mutable UI / session values
  useState,
  // useEffect: runs side-effects (here: restore session on refresh)
  useEffect,
} from "react";
// Import the login API function from our service layer
import { loginUser } from "../api/blogApi";

// Create the Context object (default value is null until Provider wraps the app)
const AuthContext = createContext(null);

// LocalStorage key — keep it in one constant to avoid typos
const SESSION_KEY = "blog_mgmt_session";

/**
 * AuthProvider — wraps the whole app in main.jsx / App.jsx
 * Children components can call useAuth() to access session data
 */
export function AuthProvider({ children }) {
  // user holds the logged-in profile (or null if logged out)
  const [user, setUser] = useState(null);
  // token stores the DummyJSON accessToken for the session
  const [token, setToken] = useState(null);
  // loading is true while we restore session from localStorage
  const [loading, setLoading] = useState(true);
  // error stores login failure messages for the Login page
  const [error, setError] = useState("");

  // On first mount, try to restore a previous session from localStorage
  useEffect(() => {
    // Read the saved JSON string (or null if nothing was saved)
    const saved = localStorage.getItem(SESSION_KEY);
    console.log("useEffect:",saved);
    // Only restore if something exists
    if (saved) {
      // try/catch protects against corrupted JSON in storage
      try {
        // Convert the string back into a JavaScript object
        const session = JSON.parse(saved);
        console.log("session:",session);
        // Put the user object back into React state
        setUser(session.user);
        // Put the token back into React state
        setToken(session.token);
      } catch {
        // If parse fails, wipe the bad data so the app can continue
        localStorage.removeItem(SESSION_KEY);
      }
    }
    // Finished restoring — stop showing the global loading state
    setLoading(false);
    // Empty dependency array = run this effect only once on mount
  }, []);

  /**
   * login — calls DummyJSON auth API and saves the session
   * Demo credentials: username "emilys" / password "emilyspass"
   */
  const login = async (username, password) => {
    // Clear any previous error before a new attempt
    setError("");
    // Call the free DummyJSON login endpoint
    const data = await loginUser(username, password);
    console.log("LoginData:",data);
    // Build a clean user object from the API response
    const sessionUser = {
      // Unique numeric id from DummyJSON
      id: data.id,
      // Login username
      username: data.username,
      // Display first name
      firstName: data.firstName,
      // Display last name
      lastName: data.lastName,
      // Email address
      email: data.email,
      // Profile image URL from DummyJSON
      image: data.image,
    };
    // Prefer accessToken; fall back to token for older DummyJSON responses
    const accessToken = data.accessToken || data.token;
    // Update React state with the logged-in user
    setUser(sessionUser);
    // Update React state with the session token
    setToken(accessToken);
    // Persist session so a page refresh keeps the user logged in
    localStorage.setItem(
      SESSION_KEY,
      // JSON.stringify converts the object into a storage-safe string
      JSON.stringify({ user: sessionUser, token: accessToken })
    );
    // Return the user so the Login page can navigate after success
    return sessionUser;
  };

  /**
   * logout — clears React state AND localStorage
   */
  const logout = () => {
    // Remove user from memory
    setUser(null);
    // Remove token from memory
    setToken(null);
    // Remove the saved session so refresh stays logged out
    localStorage.removeItem(SESSION_KEY);
  };

  /**
   * clearError — lets the Login form reset the error banner
   */
  const clearError = () => {
    // Set error back to an empty string
    setError("");
  };

  // Boolean convenience flag used by ProtectedRoute and Navbar
  const isAuthenticated = Boolean(user && token);

  // Bundle everything we want to share with child components
  const value = {
    // Current logged-in user object (or null)
    user,
    // JWT-like access token from DummyJSON
    token,
    // True while restoring session from localStorage
    loading,
    // Last login error message (if any)
    error,
    // Setter used when login() throws — Login page may also set this
    setError,
    // Clears the error string
    clearError,
    // Async login function
    login,
    // Logout function
    logout,
    // Easy boolean for "is the user logged in?"
    isAuthenticated,
  };

  // Provide the value to every descendant component
  return (
    // AuthContext.Provider makes `value` available via useAuth()
    <AuthContext.Provider value={value}>
      {/* Render whatever App / routes are wrapped by AuthProvider */}
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth — custom hook so components never import AuthContext directly
 * Example: const { user, login, logout } = useAuth();
 */
export function useAuth() {
  // Read the nearest AuthContext.Provider value
  const context = useContext(AuthContext);
  // If someone calls useAuth outside AuthProvider, fail loudly
  if (!context) {
    // Throw a clear error so students know the wrapping is missing
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  // Return the shared session object
  return context;
}

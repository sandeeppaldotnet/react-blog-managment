// ============================================================
// main.jsx — Vite entry file: mounts React into #root
// ============================================================

// StrictMode highlights potential problems during development
import { StrictMode } from "react";
// createRoot is the React 19 way to mount an app
import { createRoot } from "react-dom/client";
// Root App component with providers + routes
import App from "./App.jsx";

// Find the empty <div id="root"> from index.html
const rootElement = document.getElementById("root");

// Create a React root and render the App tree
createRoot(rootElement).render(
  // StrictMode wraps App so React can warn about unsafe patterns
  <StrictMode>
    {/* App contains Context providers, Router, and all pages */}
    <App />
  </StrictMode>
);

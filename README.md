# Inkora — Blog Management (React 19 + Vite)

A student-friendly **blog management** app built with:

- **React 19** + **Vite** (JavaScript, not TypeScript)
- **Context API** for session management (no Redux)
- **Bootstrap 5** + React Bootstrap for a modern UI
- REST helpers for posts, comments, tags, and login

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Demo login

| Field    | Value        |
|----------|--------------|
| Username | `emilys`     |
| Password | `emilyspass` |

## What you will learn

1. **Context API** — `AuthContext` stores user + token; `BlogContext` keeps create/edit/delete overlays
2. **React Router** — public pages vs `ProtectedRoute`
3. **REST with fetch** — login, list, search, tags, CRUD, comments
4. **Bootstrap 5** — navbar, forms, tables, alerts, responsive grid

## Project structure

```
src/
  api/blogApi.js          → HTTP helpers for posts & auth
  context/AuthContext.jsx → login session + localStorage
  context/BlogContext.jsx → local create/edit/delete overlays
  components/             → Navbar, PostCard, ProtectedRoute...
  pages/                  → Home, Posts, Detail, Login, Dashboard...
  App.jsx                 → providers + routes
  main.jsx                → React 19 createRoot entry
```

## Note about create / edit / delete

Remote write endpoints may only simulate changes.  
This app stores your updates in `localStorage` through `BlogContext` so the UI still reflects Create / Edit / Delete while you learn.

## Scripts

| Command         | Purpose              |
|-----------------|----------------------|
| `npm run dev`   | Start development    |
| `npm run build` | Production build     |
| `npm run preview` | Preview the build  |

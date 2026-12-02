# PulseChat backend

The backend uses Node.js, Express, MongoDB/Mongoose, and Socket.IO. The HTTP app,
server startup, database connection, routes, and feature modules are kept
separate so that business logic can be added without growing a single app file.

## Run locally

1. Install MongoDB locally or provide a MongoDB connection URI.
2. Copy `.env.example` to `.env` and set `MONGODB_URI`.
3. Install dependencies with `npm install`.
4. Start the API and Socket.IO server with `npm run dev`.

The API listens on port `4000` by default. `GET /api/v1/health` reports API and
database status. `CLIENT_URLS` accepts a comma-separated list of allowed client
origins.

## Structure

```text
src/
  app.js                 Express middleware and HTTP routes
  server.js              Database-first startup and graceful shutdown
  config/
    database.js          MongoDB connection lifecycle
    env.js               Environment configuration
  middlewares/
    error-handler.js     Centralized API error responses
    not-found.js         Unknown API route handling
  modules/
    health/              Health endpoint example (route/controller/service)
    auth/                Add authentication features here
    users/               Add user and admin account logic here
    conversations/       Add conversation logic here
    messages/             Add message logic here
    calls/                Add call and call-history logic here
  realtime/
    socket.js            Socket.IO server setup
  routes/
    index.js             Versioned API route registry
  utils/
    app-error.js         Shared operational error type
```

The current users, conversations, and messages screens in the client still use
demo data; no production account or chat operations are exposed by this setup.

# PulseChat backend

The backend uses Node.js, Express, MongoDB/Mongoose, and Socket.IO. The HTTP app,
server startup, database connection, routes, and feature modules are kept
separate so that business logic can be added without growing a single app file.

## Run locally

1. Install MongoDB locally or provide a MongoDB connection URI.
2. Copy `.env.example` to `.env`; set `MONGODB_URI`, a random `JWT_SECRET` of
   at least 32 characters, and a strong `ADMIN_INITIAL_PASSWORD`.
3. Install dependencies with `npm install`.
4. Start the API and Socket.IO server with `npm run dev`.

The API listens on port `4000` by default. `GET /api/v1/health` reports API and
database status. `CLIENT_URLS` accepts a comma-separated list of allowed client
origins. On first startup, the backend creates the protected administrator at
`ADMIN_EMAIL` (defaults to `vuongchiminh866@gmail.com`). The initial password
must be at least 12 characters and include uppercase, lowercase, a number, and
a symbol, with no spaces. Keep `.env` local and do not commit it.

## Authentication

- `POST /api/v1/auth/register`: accepts `fullName`, `password`, and exactly one
  of `email` or `phone`.
- `POST /api/v1/auth/login`: accepts `identifier`, `password`, and optional
  `rememberMe`.
- `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`,
  `PATCH /api/v1/auth/profile`, and `POST /api/v1/auth/change-password` require
  an authenticated session where applicable.
- Session JWTs are stored in HttpOnly cookies. Passwords are bcrypt-hashed;
  they are not JWTs and are never returned by the API.
- `GET /api/v1/admin/users`, `GET /api/v1/admin/stats`, and
  `DELETE /api/v1/admin/users/:userId` require the admin role.
- Authenticated administrators receive `users:registered` Socket.IO events
  after each successful registration.

The root administrator is protected from deletion by admin APIs and Mongoose
delete operations. A MongoDB owner can still bypass application safeguards and
delete or alter records directly; database credentials must be protected.
Password reset is not available until an email/SMS delivery provider is
configured. Chat, contact, and call data are not yet persisted by backend APIs.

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
  models/
    user.model.js         User schema, roles, and protected system account
  modules/
    health/               Health endpoint (route/controller/service)
    auth/                 Registration, sessions, profile, and password logic
    admin/                User management and live dashboard statistics
  realtime/
    socket.js            Socket.IO server setup
  routes/
    index.js             Versioned API route registry
  utils/
    app-error.js         Shared operational error type
```

The client has no seeded sample accounts, conversations, messages, or call
history. Account and admin operations use MongoDB; chat and contact backend
operations are not implemented yet.

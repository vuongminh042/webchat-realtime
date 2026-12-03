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

- `POST /api/v1/auth/register`: accepts `fullName`, `email`, and `password`;
  sends an email OTP. The account is created only after verification.
- `POST /api/v1/auth/register/verify` verifies the registration OTP, and
  `POST /api/v1/auth/register/resend` requests another code.
- `POST /api/v1/auth/login`: accepts an email `identifier`, `password`, and
  optional `rememberMe`.
- `POST /api/v1/auth/google`: verifies a Google ID token on the server and
  starts a normal PulseChat session. A first-time Google email creates a
  regular user account; Google is not automatically linked to an existing
  email/password account, and the system administrator must use the existing
  administrator login.
- `POST /api/v1/auth/forgot-password` requests a reset OTP, and
  `POST /api/v1/auth/reset-password` verifies the OTP and changes the password.
- `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`,
  `PATCH /api/v1/auth/profile`, and `POST /api/v1/auth/change-password` require
  an authenticated session where applicable.
- Email OTP delivery uses SMTP settings in `.env` (`SMTP_HOST`, `SMTP_PORT`,
  `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM`). Codes expire after
  five minutes by default, allow five attempts, and can be resent once per
  minute; these limits can be adjusted with the `OTP_*` variables.
- To configure Google Sign-In, create a Google OAuth client ID for a Web
  application. Add the local frontend origin (`http://localhost:5173`) and
  each production frontend origin to its authorized JavaScript origins. Set
  the same client ID as `GOOGLE_CLIENT_ID` in `server/.env` and
  `VITE_GOOGLE_CLIENT_ID` in `client/.env`; restart both processes after
  changing the values. The client ID is public configuration, not a client
  secret.
- Session JWTs are stored in HttpOnly cookies. Passwords are bcrypt-hashed;
  they are not JWTs and are never returned by the API.
- `GET /api/v1/admin/users`, `GET /api/v1/admin/stats`, and
  `DELETE /api/v1/admin/users/:userId` require the admin role.
- Authenticated administrators receive `users:registered` Socket.IO events
  after each successful registration.

The root administrator is protected from deletion by admin APIs and Mongoose
delete operations. A MongoDB owner can still bypass application safeguards and
delete or alter records directly; database credentials must be protected.
Legacy accounts without an email address cannot sign in until an email address
is assigned. Chat, contact, and call data are not yet persisted by backend APIs.

### Remove legacy phone data

The application no longer uses phone numbers for accounts. To permanently
remove the old `phone` field from user documents and drop MongoDB indexes that
include it, back up the database first, then run this command from `server`:

```powershell
$env:CONFIRM_PHONE_DATA_REMOVAL = 'YES'
npm run migrate:remove-phone-data
Remove-Item Env:CONFIRM_PHONE_DATA_REMOVAL
```

The migration is irreversible, is safe to rerun, and is not run automatically
when the server starts. Accounts without an email address still need an email
assigned before they can sign in.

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
    email-otp.model.js    Expiring registration and password-reset OTPs
  modules/
    health/               Health endpoint (route/controller/service)
    auth/                 Email/Google authentication, sessions, and password logic
      auth.google.service.js  Google ID token verification and account lookup
    admin/                User management and live dashboard statistics
  realtime/
    socket.js            Socket.IO server setup
  routes/
    index.js             Versioned API route registry
  utils/
    app-error.js         Shared operational error type
    email.js             SMTP email delivery
```

The client has no seeded sample accounts, conversations, messages, or call
history. Account and admin operations use MongoDB; chat and contact backend
operations are not implemented yet.

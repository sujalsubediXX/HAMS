# HAMS API

## Local setup

1. Copy `.env.example` to `.env`, set `MONGO_URI`, and replace `JWT_SECRET` with a randomly generated secret of at least 32 characters.
2. Install dependencies with `npm install`.
3. Bootstrap the first administrator once by setting `ADMIN_NAME`, `ADMIN_EMAIL`, and a 12+ character `ADMIN_PASSWORD` in the environment, then running `npm run create-admin`. Remove those bootstrap values afterward. Public admin self-registration is intentionally disabled.
4. Start with `npm run dev`. The frontend's Vite proxy forwards `/api`, `/health`, and `/uploads` to port 3000.

## Deployment configuration

Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL` (comma-separated exact origins), and `API_PUBLIC_URL` (the publicly reachable API origin). Use HTTPS. If the frontend and API are cross-site, set `COOKIE_SAME_SITE=none`; this requires HTTPS. Configure `EMAIL_USER` and `EMAIL_PASS` plus SMTP settings (or Gmail credentials) before creating doctors; onboarding rolls back if the credentials email cannot be delivered.

Uploaded images are stored on local disk under `uploads/`. Production deployments must attach persistent storage or replace this adapter with managed object storage. Before applying the new unique user-email index to an existing database, identify and resolve duplicate email records. This application is not a substitute for a deployment-specific security, privacy, backup, monitoring, and healthcare compliance review.
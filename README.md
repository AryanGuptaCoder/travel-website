# Wanderly — Tours & Travels Booking Platform

A MERN-style full-stack travel portal built from the supplied Tours & Travels Website specification. It includes a responsive React storefront and an Express/MongoDB API.

## Implemented in this build
- Public homepage, curated package catalogue, search, category/budget filters and sorting.
- Package detail pages with highlights, itinerary, inclusions and exclusions.
- Customer registration/login using bcrypt password hashing and JWT sessions.
- Custom trip inquiry wizard saved to MongoDB.
- Booking request flow with traveler names, date validation, seat availability decrement, booking reference, 25% indicative deposit calculation and customer booking history.
- Customer cancellation request and seat restoration.
- Admin dashboard with counts, package creation/unpublishing, booking/payment status management, inquiry pipeline stages and customer list.
- Seed data for five sample India tours and a seeded admin account.
- Security middleware, API rate limiting, request logging and environment-based configuration.

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas connection string

## Run locally
1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` and the admin password.
3. From the project root run:
   ```bash
   npm run install:all
   npm run seed --prefix server
   npm run dev
   ```
4. Open http://localhost:5173.

API runs at http://localhost:5000. Health check: `/api/health`.

## Demo admin
The seed script creates the admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`. Defaults are `admin@wanderly.com` / `ChangeMe123!`. Change these immediately and do not use the defaults in production.

## Deploy
- Backend: deploy `server` as a Node web service; set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `PORT`.
- Frontend: deploy `client` as a static site with build command `npm install && npm run build` and publish directory `dist`; set `VITE_API_URL` to your deployed backend API URL including `/api`.
- Run `npm run seed` in the server environment once to create the admin and sample packages.

## Important production gaps
This is a functional booking-request MVP, not a fully certified travel-commerce operation. Online payment gateway, OTP/Google SSO, email/WhatsApp notifications, downloadable PDF vouchers/invoices, passport vault, live supplier/GDS inventory, real-time maps, tax/TCS calculation, agent wallet/credit ledger, corporate approval chains, audit exports and full DPDP/GDPR legal review are not wired to live providers. The booking flow intentionally does not collect card data or claim a payment has been taken. Connect a payment provider using hosted/tokenized checkout and verified webhooks before accepting payments. Add transactional inventory locking for high concurrency before production scale.

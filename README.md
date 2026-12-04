# Wanderly — Tours & Travel Booking Platform

A full-stack tours and travel booking website built with **React, Node.js, Express and MongoDB**. Wanderly lets customers explore travel packages, save favourites and submit booking requests, while administrators manage packages, availability, bookings and customer inquiries.

**Live website:** https://travel-website-frontend-62n5.onrender.com  
**Source code:** https://github.com/AryanGuptaCoder/travel-website

---

## Project highlights

- Responsive travel website with a public homepage and package catalogue.
- Customer registration, login and protected customer dashboard.
- Browse package details, including itinerary, inclusions, exclusions and available seats.
- Search, category and budget filters, and package sorting.
- Wishlist with add/remove actions and persistence after refresh.
- Booking requests with traveler details, date validation and booking reference.
- Customer booking history and cancellation requests.
- Seat availability updates when bookings are made and seats are restored after cancellation.
- Admin dashboard for managing travel packages, bookings and customer inquiries.
- Create and edit packages, manage itinerary days, inclusions and exclusions, and set group size and available seats.
- Publish or unpublish packages to control whether customers can see them.
- Admin booking-status and payment-status management.
- Contact inquiry submission and inquiry management.
- Password hashing, JWT-based authentication, protected admin routes, security middleware and API rate limiting.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Deployment | Render |

## Live demo

Open the deployed website:

**https://travel-website-frontend-62n5.onrender.com**

The application has separate customer and administrator experiences. Administrator access is controlled by the backend; do not publish administrator credentials in this repository or README.

## Run the project locally

### Prerequisites

- Node.js 20 or later
- npm
- A MongoDB database, either local or MongoDB Atlas

### 1. Clone the repository

```bash
git clone https://github.com/AryanGuptaCoder/travel-website.git
cd travel-website
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure the backend environment

Copy `server/.env.example` to `server/.env` and fill in the values for your environment. At minimum, configure:

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — a long, random secret used to sign tokens
- `CLIENT_URL` — frontend origin allowed by the backend
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` — administrator account configuration
- `PORT` — backend port, if required by your environment

Never commit real passwords, API keys, database credentials or production secrets.

### 4. Seed the database (if using the project's seed script)

```bash
npm run seed --prefix server
```

Run the seed script only when you intend to create the sample data and configured administrator account. Check the seed script before running it against a database that already contains data.

### 5. Start the development servers

From the project root:

```bash
npm run dev
```

The Vite frontend normally runs at **http://localhost:5173** and the API at **http://localhost:5000**. The backend health endpoint is available at `/api/health`.

## Deployment

This project can be deployed as separate frontend and backend services.

### Backend service

Deploy the `server` directory as a Node.js web service. Configure the required environment variables in the hosting provider's dashboard, including `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Do not put secrets in source code.

### Frontend service

Deploy the `client` directory as a static site.

- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_URL`, set to the deployed backend API base URL, including `/api`

After changing environment variables, redeploy the relevant service and verify the live customer and administrator workflows.

## Repository structure

```text
travel-website/
├── client/       # React + Vite frontend
├── server/       # Express API, models, routes and seed script
├── package.json  # Root development and installation scripts
└── README.md
```

## Current scope and production considerations

Wanderly is a functional booking-request application and project portfolio build. A booking request and an administrator-managed payment status do **not** mean that money has been collected.

The current project documentation does not establish integration with a live payment gateway, airline/hotel supplier inventory, email or WhatsApp delivery, or real-time travel inventory. These should be integrated and tested before using the website for commercial bookings.

The booking flow updates seat availability, but high-concurrency production use should add an atomic inventory update or database transaction to prevent simultaneous requests from overselling seats. Review authentication, authorization, input validation, backups, privacy notices and applicable legal requirements before production use.

## Future improvements

- Integrate a hosted payment gateway with verified payment webhooks.
- Add booking confirmation emails and downloadable invoices or vouchers.
- Add automated tests and CI checks.
- Improve inventory concurrency handling and operational monitoring.
- Add richer maps, destination galleries and customer reviews.

## Author

**Aryan Gupta**  
GitHub: [@AryanGuptaCoder](https://github.com/AryanGuptaCoder)

---

If you find an issue or have a suggestion, feel free to open a GitHub issue.

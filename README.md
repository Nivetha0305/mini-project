# TelecomPro

TelecomPro is a full-stack telecom management system with customer self-service and administrative operations. It provides tools to manage mobile plans, subscriptions, usage, billing, payments, complaints, and notifications.

## What’s included

### Customer portal

- Account dashboard for active plan, data/call/SMS usage, outstanding bill, recent activity, and recommended plans.
- Browse prepaid and postpaid plans, compare up to three plans, subscribe monthly or yearly, and review subscription history.
- View usage summaries, charts, and daily usage records.
- Review bills, pay using the simulated payment flow, and download invoice and payment receipt PDFs.
- Submit support complaints and track their status and responses.
- Read notifications and manage profile details.

### Admin portal

- Dashboard and reports for customer, subscription, plan, revenue, payment, and complaint activity.
- Search and manage customer accounts and mobile plans.
- Activate, suspend, or cancel subscriptions and record demonstration usage.
- Manage billing, customer complaints, and notifications.
- Review activity logs.

### UI/UX

- Responsive layouts for desktop, tablet, and mobile.
- Customer mobile experience with a compact header, swipeable summary/plan cards, and fixed bottom navigation.
- Consistent black, green, and blue visual palette, with reusable page headings, cards, form controls, and status indicators.
- Customer and admin portals share the same design system while retaining role-specific navigation.

## Technology

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Recharts, Lucide icons, Axios, jsPDF.
- **Backend:** Node.js, Express, Mongoose, JWT authentication.
- **Database:** MongoDB.

## Requirements

- Node.js and npm (Node.js 18 or newer recommended).
- A running MongoDB instance, either local or hosted.

## Run locally

Open two terminals from the project root.

### 1. Configure the backend

In PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` and set `MONGO_URI` to your MongoDB connection string. Set a unique, long `JWT_SECRET` for any environment beyond local demonstration.

Example configuration:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/telecompro
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
```

Install backend dependencies, optionally seed demo data, and start the API:

```powershell
cd backend
npm install
npm run seed
npm run dev
```

The API listens at `http://localhost:5000`. Check `http://localhost:5000/api/health` to verify it is responding.

> **Warning:** `npm run seed` clears the existing TelecomPro collections before inserting demo data. Only run it against a disposable/local database.

### 2. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000`. To use another API base URL, define `VITE_API_URL` in the frontend environment (for example, `VITE_API_URL=https://your-api.example.com/api`).

## Demo accounts

These accounts are created by the seed script:

| Portal | Email | Password |
| --- | --- | --- |
| Customer | `customer@gmail.com` | `1234` |
| Admin | `admin@telecompro.com` | `123456` |

These credentials are for local demonstration only. Do not use them in a public or production deployment.

## Useful commands

| Directory | Command | Purpose |
| --- | --- | --- |
| `backend` | `npm run dev` | Start the API with Nodemon |
| `backend` | `npm start` | Start the API with Node |
| `backend` | `npm run seed` | Reset and populate the demo database |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Create the production frontend build in `frontend/dist` |
| `frontend` | `npm run preview` | Preview the production build locally |

## Project layout

```text
backend/
  config/          MongoDB connection
  controllers/     API request handlers
  middleware/     Authentication and error handling
  models/          Mongoose schemas
  routes/          Express API routes
  utils/           Logging and demo data seeding
frontend/
  src/components/  Shared UI components
  src/context/     Authentication and toast contexts
  src/layouts/     Shared customer/admin layout
  src/pages/       Customer and admin screens
  src/services/    API client
  src/utils/       PDF generation
```

## Security and configuration notes

- Keep `backend/.env` private; it is excluded from Git. Use `backend/.env.example` as a starting point.
- Change the demo JWT secret and seeded passwords before using the application outside a local demo.
- Payments are simulated by the application; no real payment provider is connected.
- Usage values are demonstration/admin-recorded telemetry, not live carrier network usage.

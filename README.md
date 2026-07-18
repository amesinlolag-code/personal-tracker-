# Personal Expense Tracker

A full-stack personal expense tracker built with Next.js, MongoDB, Tailwind CSS, and Jest. The app supports secure authentication, protected expense CRUD, dashboard analytics, filtering/sorting, CSV export, and automated tests.

## Live demo

Deployment is prepared for Vercel, but the public URL is not yet published from this environment. The app is ready to be connected to a Vercel project with the environment variables below.

## Features

- Authentication with register, login, logout, and JWT-based session cookies
- Secure password hashing with bcrypt
- Expense CRUD scoped to the logged-in user only
- Dashboard statistics for the current month and year
- Category breakdown with a pie chart and recent-expense list
- Search and filtering by category, date range, minimum/maximum amount, plus sorting by date or amount
- CSV export for the filtered expense set
- Responsive UI with loading, validation, and empty-state feedback
- Automated unit and API tests with GitHub Actions CI

## Tech stack

- Next.js 14 (App Router)
- React 18
- MongoDB Atlas + Mongoose
- JWT + bcryptjs
- Tailwind CSS
- Recharts
- Jest
- GitHub Actions

## Project structure

- src/app/api/auth for authentication routes
- src/app/api/expenses for CRUD, summary, and export endpoints
- src/app/dashboard and src/app/expenses for protected pages
- src/components for shared UI components
- src/lib for auth, database, logging, and pure utility functions
- src/models for Mongoose schemas

## Setup

### 1. Create a MongoDB Atlas cluster

1. Create a free cluster at MongoDB Atlas.
2. Add a database user.
3. Allow access from anywhere for deployment and local testing.
4. Copy the connection string and insert your database name into it.

### 2. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

Fill in the values:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.example.mongodb.net/expense-tracker?retryWrites=true&w=majority
JWT_SECRET=replace-this-with-a-long-random-string
```

### 3. Install and run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### 4. Run tests

```bash
npm test -- --runInBand --ci
npm run build
```

## API overview

All protected routes require the auth cookie set after login.

| Method | Route | Description |
| --- | --- | --- |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in and create a session cookie |
| POST | /api/auth/logout | Clear the session cookie |
| GET | /api/auth/me | Fetch the current signed-in user |
| GET | /api/expenses | List expenses with filters and pagination |
| POST | /api/expenses | Create an expense |
| GET | /api/expenses/:id | Read one expense |
| PUT | /api/expenses/:id | Update one expense |
| DELETE | /api/expenses/:id | Delete one expense |
| GET | /api/expenses/summary | Dashboard summary data |
| GET | /api/expenses/export | Download expenses as CSV |

## Screenshots

Screenshots can be added after running the app locally or after publishing the deployment URL.

## Future improvements

- Password reset via email
- Recurring expenses
- Monthly budget tracking and alerts
- Multi-currency support
- Receipt image upload and OCR

## AI usage

See AI_USAGE.md for a full record of the tools used, the generated code, the areas that needed correction, and how the implementation was verified.

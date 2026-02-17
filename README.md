# 🏠 Smart Hostel Complaint & Issue Tracking System

A full-stack web application for hostel complaint management. Students submit maintenance complaints (no login), while technicians and admins manage them through authenticated dashboards.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS v4, React Router, Axios, Recharts |
| Backend | Node.js, Express.js, Prisma ORM |
| Database | PostgreSQL (Supabase compatible) |
| Auth | JWT + bcrypt (Admin & Technician only) |

## Features

- **Student Portal** — Multi-step complaint submission (Category → Issue → Details) with auto-generated tracking ID
- **Complaint Tracking** — Public tracking by ID with SLA color indicators + resolution confirmation
- **Technician Dashboard** — View/filter assigned complaints, update status (Start → Resolve)
- **Admin Dashboard** — All complaints, analytics charts (by category, status, daily trend, technician performance), SLA breach monitoring
- **SLA Escalation** — Auto-escalation (Green → Yellow → Red) based on complaint age; auto-marks ESCALATED after 3 days

## Folder Structure

```
├── backend/
│   ├── prisma/           # Schema + seed
│   ├── controllers/      # Business logic
│   ├── routes/           # API endpoints
│   ├── middleware/        # Auth + validation
│   ├── utils/            # Escalation + tracking ID
│   ├── server.js         # Entry point
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, StatusBadge
│   │   ├── pages/        # StudentPortal, TrackComplaint, Login, TechnicianDashboard, AdminDashboard
│   │   ├── App.jsx
│   │   ├── api.js        # Axios instance
│   │   └── index.css     # Design system
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or Supabase)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Copy `backend/.env.example` to `backend/.env` and set your values:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres"
JWT_SECRET="your-secret-key"
PORT=5000
```

### 3. Run Database Migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 4. Seed Sample Data

```bash
cd backend
npx prisma db seed
```

### 5. Start Development Servers

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hostel.com | password123 |
| Technician (Electricity) | rajesh@hostel.com | password123 |
| Technician (Plumbing) | sunil@hostel.com | password123 |
| Technician (General) | amit@hostel.com | password123 |

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/complaints` | — | Submit complaint |
| GET | `/api/complaints/track/:trackingId` | — | Track complaint |
| POST | `/api/complaints/:id/confirm` | — | Confirm resolution |
| POST | `/api/auth/login` | — | Staff login |
| GET | `/api/technician/complaints` | JWT | Technician's complaints |
| PATCH | `/api/technician/complaints/:id` | JWT | Update status |
| GET | `/api/admin/complaints` | JWT | All complaints |
| GET | `/api/admin/analytics` | JWT | Analytics data |
| PATCH | `/api/admin/assign/:complaintId` | JWT | Assign technician |

## Complaint Status Lifecycle

```
PENDING → IN_PROGRESS → RESOLVED_BY_TECHNICIAN → CONFIRMED_BY_STUDENT
                ↓
            ESCALATED (auto after 3 days)
```

## SLA Color Coding

| Age | Color | Level |
|-----|-------|-------|
| 0–1 days | 🟢 Green | Within SLA |
| 2 days | 🟡 Yellow | Approaching deadline |
| 3+ days | 🔴 Red | SLA breached / Escalated |

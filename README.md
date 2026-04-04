# 🎓 Campus Grievance Management System

A full-stack web application for campus hostel complaint management. Students submit maintenance complaints (no login required), while technicians and admins manage them through authenticated dashboards with SLA-based escalation and real-time analytics.

## Tech Stack

| Layer | Technology |
|-------|-----------:|
| Frontend | React (Vite), Tailwind CSS v4, React Router, Axios, Recharts |
| Backend | Node.js, Express.js, Prisma ORM |
| Database | PostgreSQL (Supabase compatible) |
| Auth | JWT + bcrypt (Admin & Technician only) |

## Features

- **Student Portal** — Multi-step complaint submission (Category → Issue → Verify) with enrollment verification and auto-generated tracking ID
- **Complaint Tracking** — Track by ID or phone number with SLA color indicators, days-pending badges, and resolution confirmation
- **Technician Dashboard** — Sidebar layout with issue queue, status updates (Start → Resolve), days pending, click-to-call
- **Admin Dashboard** — All complaints view, analytics charts (by category, status, daily trend, technician performance), urgent marking, SLA breach monitoring
- **SLA Escalation** — Auto-escalation (Green → Yellow → Red) based on complaint age; auto-marks ESCALATED after 3 days
- **Auto-Close** — Complaints resolved but unconfirmed by student for 3+ days are automatically closed
- **Urgent Complaints** — Admins can mark complaints as urgent for priority handling

## Hostel Houses

| House | Code |
|-------|------|
| Punjab House | PH |
| UP House | UH |
| Rajasthan House | RH |
| Nepal House | NH |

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
│   │   ├── components/   # Navbar, StatusBadge, DaysPendingBadge, HostelBadge, ComplaintCard, etc.
│   │   ├── pages/        # StudentPortal, TrackComplaint, Login, TechnicianDashboard, AdminDashboard
│   │   ├── App.jsx
│   │   ├── api.js        # Axios instance
│   │   └── index.css     # Kinetic Obsidian design system
│   └── vite.config.js
├── DEPLOYMENT.md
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
| Admin | admin@campus.com | password123 |
| Technician (Electricity) | rajesh@campus.com | password123 |
| Technician (Plumbing) | sunil@campus.com | password123 |
| Technician (General) | amit@campus.com | password123 |

## Student Enrollment Numbers

| Enrollment | Name | Hostel |
|------------|------|--------|
| ENR001 | Soham Roy | Punjab House / PH-101 |
| ENR002 | Priya Sharma | UP House / UH-205 |
| ENR003 | Arjun Mehta | Rajasthan House / RH-310 |
| ENR004 | Neha Singh | Punjab House / PH-402 |
| ENR005 | Rahul Joshi | Nepal House / NH-501 |

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/complaints` | — | Submit complaint |
| GET | `/api/complaints/track/:trackingId` | — | Track complaint |
| GET | `/api/complaints/phone/:phoneNumber` | — | Track by phone |
| POST | `/api/complaints/:id/confirm` | — | Confirm resolution |
| POST | `/api/auth/login` | — | Staff login |
| GET | `/api/students/:enrollmentNumber` | — | Lookup student |
| GET | `/api/technician/complaints` | JWT | Technician's complaints |
| PATCH | `/api/technician/complaints/:id` | JWT | Update status |
| GET | `/api/admin/complaints` | JWT | All complaints |
| GET | `/api/admin/analytics` | JWT | Analytics data |
| GET | `/api/admin/technicians` | JWT | List technicians |
| PATCH | `/api/admin/assign/:complaintId` | JWT | Assign technician |
| PATCH | `/api/admin/complaints/:id/urgent` | JWT | Toggle urgent |
| GET | `/api/health` | — | Health check |

## Complaint Status Lifecycle

```
PENDING → IN_PROGRESS → RESOLVED_BY_TECHNICIAN → CONFIRMED_BY_STUDENT
                ↓                      ↓
            ESCALATED            AUTO-CLOSED (3 days)
         (auto after 3 days)
```

## SLA Color Coding

| Age | Color | Level |
|-----|-------|-------|
| 0–1 days | 🟢 Green | Within SLA |
| 2 days | 🟡 Yellow | Approaching deadline |
| 3+ days | 🔴 Red | SLA breached / Escalated |

# 🚀 Smart Hostel Complaint System — Setup & Run Guide

Follow these steps **in order** to get the project running locally on your machine.

---

## Prerequisites

Make sure you have these installed:

| Tool       | Version  | Download Link                        |
| ---------- | -------- | ------------------------------------ |
| **Node.js** | 18+     | https://nodejs.org                   |
| **npm**     | (comes with Node.js) |                         |
| **PostgreSQL** | Any (or use [Supabase](https://supabase.com)) | https://www.postgresql.org/download/ |

---

## Step-by-Step Setup

### Step 1 — Clone or Open the Project

Open a terminal and navigate to the project root:

```bash
cd e:\Smart_Complaint
```

---

### Step 2 — Install Backend Dependencies

```bash
cd backend
npm install
```

This installs Express, Prisma, bcrypt, JWT, and all other backend packages.

---

### Step 3 — Configure the Backend `.env` File

Open (or create) `backend/.env` and set these variables:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres"
JWT_SECRET="your-super-secret-jwt-key-change-this"
PORT=5000
```

> **Tip:** A template is provided in `backend/.env.example`. You can copy it:
>
> ```bash
> copy .env.example .env
> ```
>
> Then edit `.env` with your actual database credentials.

---

### Step 4 — Run Database Migrations (Prisma)

This creates all the database tables:

```bash
cd backend
npx prisma migrate dev --name init
```

> If this is a fresh database, Prisma will set up the entire schema automatically.

---

### Step 5 — Seed the Database

This populates the database with default admin, technicians, and sample data:

```bash
cd backend
npx prisma db seed
```

---

### Step 6 — Install Frontend Dependencies

Open a **new terminal** (or navigate back):

```bash
cd frontend
npm install
```

This installs React, Vite, Tailwind CSS v4, Recharts, and all frontend packages.

---

### Step 7 — Start the Backend Server

In one terminal:

```bash
cd backend
npm run dev
```

✅ Backend runs at: **http://localhost:5000**

---

### Step 8 — Start the Frontend Dev Server

In a **second terminal**:

```bash
cd frontend
npm run dev
```

✅ Frontend runs at: **http://localhost:5173**

---

## 🎉 You're All Set!

Open **http://localhost:5173** in your browser to use the application.

---

## Default Login Credentials

| Role                     | Email               | Password      |
| ------------------------ | ------------------- | ------------- |
| Admin                    | admin@hostel.com    | password123   |
| Technician (Electricity) | rajesh@hostel.com  | password123   |
| Technician (Plumbing)    | sunil@hostel.com   | password123   |
| Technician (General)     | amit@hostel.com    | password123   |

> **Note:** Students do **not** need to log in — they can submit and track complaints directly.

---

## Quick Command Reference

| Action                        | Command                            | Directory  |
| ----------------------------- | ---------------------------------- | ---------- |
| Install backend dependencies  | `npm install`                      | `backend/` |
| Install frontend dependencies | `npm install`                      | `frontend/`|
| Run database migrations       | `npx prisma migrate dev --name init` | `backend/` |
| Seed the database             | `npx prisma db seed`              | `backend/` |
| Start backend server          | `npm run dev`                      | `backend/` |
| Start frontend server         | `npm run dev`                      | `frontend/`|
| Open Prisma Studio (DB GUI)   | `npx prisma studio`               | `backend/` |
| Build frontend for production | `npm run build`                    | `frontend/`|

---

## Troubleshooting

| Issue | Solution |
| ----- | -------- |
| `prisma: command not found` | Run `npm install` in `backend/` first |
| Database connection error | Double-check `DATABASE_URL` in `backend/.env` |
| Port 5000 already in use | Change `PORT` in `.env` or kill the process using that port |
| Frontend can't reach API | Make sure backend is running on port 5000 first |
| `MODULE_NOT_FOUND` error | Delete `node_modules` and run `npm install` again |

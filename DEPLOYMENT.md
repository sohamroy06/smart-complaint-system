# 🚀 Deployment Guide — Campus Grievance Management System

This guide covers deploying the application using **Render** (Backend), **Netlify** (Frontend), and **Supabase** (PostgreSQL Database).

---

## Architecture Overview

```
┌─────────────┐       ┌──────────────┐       ┌───────────────┐
│   Netlify    │──────▶│    Render     │──────▶│   Supabase    │
│  (Frontend)  │  API  │   (Backend)   │  DB   │ (PostgreSQL)  │
│  React/Vite  │       │   Express.js  │       │               │
└─────────────┘       └──────────────┘       └───────────────┘
```

---

## 1. Database — Supabase

### Setup
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Settings → Database** and copy the connection string (URI format)
3. The connection string looks like:
   ```
   postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

### Note
- The free tier supports up to 500 MB storage and 2 GB transfer
- Enable Row Level Security (RLS) if needed for additional security

---

## 2. Backend — Render

### Setup
1. Go to [render.com](https://render.com) and create a **New Web Service**
2. Connect your GitHub repository
3. Configure:

| Setting | Value |
|---------|-------|
| **Root Directory** | `backend` |
| **Build Command** | `npm install && npx prisma generate && npx prisma migrate deploy` |
| **Start Command** | `npm start` |
| **Runtime** | Node |

### Environment Variables

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Supabase connection string |
| `JWT_SECRET` | A strong random secret (32+ chars) |
| `PORT` | `10000` (Render default) |
| `NODE_ENV` | `production` |

### Post-Deploy
After the first deploy, seed the database:
```bash
# Connect to Render Shell or run locally with production DATABASE_URL
cd backend
npx prisma db seed
```

---

## 3. Frontend — Netlify

### Setup
1. Go to [netlify.com](https://netlify.com) and create a **New Site from Git**
2. Connect your GitHub repository
3. Configure:

| Setting | Value |
|---------|-------|
| **Base directory** | `frontend` |
| **Build command** | `npm run build` |
| **Publish directory** | `frontend/dist` |

### Environment Variables

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | Your Render backend URL (e.g., `https://your-app.onrender.com/api`) |

### Redirect Rules
Create `frontend/public/_redirects` with:
```
/*    /index.html   200
```
This ensures React Router handles all client-side routes.

---

## 4. Environment Variable Reference

### Backend (`backend/.env`)
```env
# Database
DATABASE_URL="postgresql://postgres:PASSWORD@db.PROJECT.supabase.co:5432/postgres"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters"

# Server
PORT=5000

# Optional
NODE_ENV=production
```

### Frontend (`frontend/.env`)
```env
# API Base URL — points to your deployed backend
VITE_API_URL=https://your-app.onrender.com/api
```

---

## 5. Deployment Checklist

- [ ] Supabase project created and connection string obtained
- [ ] Backend deployed on Render with correct env vars
- [ ] Database migrated: `npx prisma migrate deploy`
- [ ] Database seeded: `npx prisma db seed`
- [ ] Frontend deployed on Netlify with `VITE_API_URL` set
- [ ] `_redirects` file in `frontend/public/`
- [ ] Test all user flows: Submit → Track → Login → Dashboard
- [ ] Verify CORS allows Netlify domain

---

## 6. Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors | Ensure `cors()` in `server.js` allows the Netlify domain |
| 404 on page refresh | Add `_redirects` file (see step 3) |
| Database connection fails | Check `DATABASE_URL` format and Supabase firewall settings |
| Build fails on Render | Ensure `prisma generate` runs before `npm start` |
| API returns 401 | Check `JWT_SECRET` is the same between login and subsequent requests |

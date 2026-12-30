# City Complaint & Service Request Platform

A full-stack city complaint platform. Citizens report road, water,
electricity and waste problems, and track them until they are resolved.
Admins manage complaints and update their status.

## Live Demo

- **Frontend (Vercel):** https://city-complaint.vercel.app
- **Backend API (Render):** https://city-complaint.onrender.com
- **API Docs (Swagger):** https://city-complaint.onrender.com/docs

## Project Structure

```text
city-complaint/
├── frontend/   React + React Router + Tailwind CSS + DaisyUI
└── backend/    FastAPI + PostgreSQL + JWT + bcrypt
```

## Features

- JWT login/signup with bcrypt password hashing
- Admin and normal user roles with protected routes
- Refresh-token rotation and forgot/reset password
- Complaint CRUD with frontend and backend validation
- Search, category/status filter, sorting and pagination
- Admin dashboard with statistics and user list
- Responsive UI with loading, error and empty states

## Run Locally

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts

- Admin: `admin@example.com` / `Admin@123`
- User: `user@example.com` / `User@123`

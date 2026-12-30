# City Complaint — Backend (FastAPI + PostgreSQL)

FastAPI backend with JWT authentication (bcrypt password hashing), role-based
access (admin/user), refresh-token rotation, forgot/reset password, and
complaint CRUD with search, filter, sorting and pagination.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set DATABASE_URL to your PostgreSQL
python -m app.seed     # demo admin/user + sample complaints
uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

Without `DATABASE_URL`, it falls back to a local SQLite file for quick testing.
In production, set `DATABASE_URL` to PostgreSQL (Neon/Supabase/Render).

## Demo accounts

- Admin: `admin@example.com` / `Admin@123`
- User: `user@example.com` / `User@123`

## Deploy (Render)

- Live API: https://city-complaint.onrender.com
- Live API Docs: https://city-complaint.onrender.com/docs
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment: `DATABASE_URL`, `SECRET_KEY`, `FRONTEND_URL`

## Main endpoints

- `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/refresh`
- `POST /api/auth/logout` · `POST /api/auth/forgot-password` · `POST /api/auth/reset-password`
- `GET /api/auth/me`
- `GET /api/complaints?search=&category=&status=&priority=&date_from=&date_to=&sort=&page=&page_size=`
- `GET /api/complaints/my` · `GET /api/complaints/{id}`
- `POST /api/complaints` · `PUT /api/complaints/{id}` · `DELETE /api/complaints/{id}`
- `PATCH /api/complaints/{id}/status` (admin)
- `GET /api/admin/stats` · `GET /api/admin/users` (admin)

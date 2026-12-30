# City Complaint — Frontend (React)

React + React Router + Tailwind CSS + DaisyUI + React Icons + React Hot Toast.

Pages: Home, Complaints (search/filter/sort/pagination), Complaint Details,
Login, Signup, Forgot/Reset Password, User Dashboard, Create/Edit Complaint,
Admin Dashboard, Manage Complaints, Admin Users. Role-based routes and UI,
loading/error/empty states, delete confirmation modal, fully responsive.

## Run locally

```bash
npm install
cp .env.example .env   # VITE_API_URL = backend address
npm run dev
```

Open http://localhost:5173 (backend must be running on http://127.0.0.1:8000).

## Demo accounts

- Admin: `admin@example.com` / `Admin@123`
- User: `user@example.com` / `User@123`

## Deploy (Vercel / Netlify)

- Live Site: https://city-complaint.vercel.app
- Build command: `npm run build`
- Output folder: `dist`
- Environment: `VITE_API_URL` = live backend URL (Render)
- SPA fallback: all routes must rewrite to `index.html`
  (Vercel does this automatically for Vite; on Netlify add a `_redirects`
  file with `/* /index.html 200` — already included in `public/`).

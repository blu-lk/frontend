# Blu Frontend (Next.js App Router)

Standalone public website, booking platform, customer/worker workspace, and interactive Digital Tools suite for **Blu Sri Lanka**, powered by the Laravel API in `../blubackend`.

## Local Development

1. Start the Laravel API backend on `http://127.0.0.1:8000`:
   ```bash
   php ../blubackend/artisan serve --host=127.0.0.1 --port=8000
   ```
2. Start the Next.js frontend on `http://localhost:3000`:
   ```bash
   npm install
   npm run dev
   ```

## Production Deployment (Vercel + cPanel)

### 1. Laravel Backend on cPanel (`api.blu.lk`)
- Point subdomain `api.blu.lk` (A record to your cPanel server IP) to `blubackend/public`.
- In `blubackend/.env`:
  ```env
  APP_URL=https://api.blu.lk
  FRONTEND_URL=https://blu.lk
  CORS_ALLOWED_ORIGINS=https://blu.lk,https://www.blu.lk
  ```
- Keep Laravel Admin Panel accessible at `https://api.blu.lk/login` and `https://api.blu.lk/home`.

### 2. Next.js Frontend on Vercel (`blu.lk` & `www.blu.lk`)
1. Push the `frontend/` folder to its own GitHub repository (e.g., `blu-lk/blufrontend`), or set **Root Directory** to `frontend` in Vercel.
2. Add Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_API_URL=https://api.blu.lk`
   - `NEXT_PUBLIC_SITE_URL=https://blu.lk`
3. Connect custom domains `blu.lk` and `www.blu.lk` in Vercel and update DNS records per Vercel's instructions.

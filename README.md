# Studz — Full Stack Learning Platform

React + Vite frontend with a **NestJS + MongoDB** backend and **Google Gemini** AI.

## Features

- **Student study setup** with an embedded AI assistant to browse K-12 lessons and a button to the full chat assistant
- **Teacher AI insights** — Gemini analysis of mentored student progress and quiz attempts
- **K-12 marquee** on the landing page (Grade 7–12 lessons only)
- **School browser** at registration — search schools by name or district
- **Notes export** — PDF, Word (`.docx`), and Excel (`.xlsx`) only
- **Email verification** (Nodemailer) — signup verification and password reset with hashed tokens
- **Security** — Helmet headers, API rate limiting, role confirmation codes server-side only

## Prerequisites

- Node.js 18+
- MongoDB (local install or Docker)
- [Google Gemini API key](https://aistudio.google.com/apikey)

---

## Step-by-step setup

### 1. Start MongoDB

From the project root (`studz/`):

```bash
docker compose up -d
```

This runs MongoDB on `127.0.0.1:27017`. If you use MongoDB Atlas or another host, skip Docker and use your connection string in step 2.

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and set these values:

| Variable | What to put | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/studz` |
| `JWT_SECRET` | Long random secret for login tokens | `my-super-secret-key-at-least-32-chars` |
| `GEMINI_API_KEY` | Key from [Google AI Studio](https://aistudio.google.com/apikey) | `AIzaSy...` |
| `CORS_ORIGIN` | Frontend URL (usually leave as-is locally) | `http://localhost:5173` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `ROLE_CONFIRM_*` | Codes for teacher/admin registration (**backend only** — never exposed to the browser) | See table below |

**Where to get each secret:**

1. **MongoDB URI**
   - Local Docker: `mongodb://127.0.0.1:27017/studz`
   - MongoDB Atlas: Dashboard → Connect → Drivers → copy URI, replace `<password>` with your DB user password, append database name: `...mongodb.net/studz`

2. **Gemini API key**
   - Go to https://aistudio.google.com/apikey
   - Create API key → paste into `GEMINI_API_KEY=`
   - Without this key, AI chat, study setup assistant, and teacher insights run in limited offline mode

3. **JWT_SECRET**
   - Any long random string (32+ characters). Used to sign login sessions — keep it private

4. **SMTP (email verification & password reset)**
   - Add to `backend/.env`:
     ```env
     APP_URL=http://localhost:5173
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=your-email@gmail.com
     SMTP_PASS=your-gmail-app-password
     SMTP_FROM=Studz <your-email@gmail.com>
     ```
   - **Gmail:** enable 2FA, then create an [App Password](https://myaccount.google.com/apppasswords) and use it as `SMTP_PASS` (not your normal Gmail password).
   - **Other providers:** use their SMTP host/port (e.g. Outlook `smtp.office365.com`, SendGrid SMTP relay, Mailtrap for testing).
   - If SMTP is **not** configured, verification and reset links are **printed in the backend console** so you can still test locally.

Install and run the API:

```bash
npm install
npm run start:dev
```

API base: `http://localhost:3001/api`

On first start, demo users and sample data are seeded automatically.

### 3. Configure the frontend

From the project root:

```bash
cd ..
cp .env.example .env
npm install
npm run dev
```

**Frontend `.env`:**

| Variable | What to put |
|----------|-------------|
| `VITE_API_URL` | `/api` (default — Vite proxies to backend on port 3001) |

Create `.env` from `.env.example` so API calls resolve correctly even without reading Vite proxy defaults.

If the backend runs elsewhere (e.g. production), set:

```env
VITE_API_URL=https://your-api-domain.com/api
```

App: `http://localhost:5173`

### 4. Run both together (optional)

From project root:

```bash
npm run dev:all
```

---

## Demo accounts (seeded on first backend start)

| Email | Password | Role |
|-------|----------|------|
| `superadmin@studz.com` | `admin123` | Super admin |
| `admin@greenhills.edu` | `admin123` | School admin |
| `aline@greenhills.edu` | `admin123` | Teacher |
| `student@greenhills.edu` | `admin123` | Student |

## Registration confirmation IDs

Set **only** in `backend/.env` (never in frontend code):

| Role | Env variable | Default ID |
|------|--------------|------------|
| Teacher | `ROLE_CONFIRM_TEACHER` | `STUDZ-TEACH-2026` |
| School admin | `ROLE_CONFIRM_SCHOOL_ADMIN` | `STUDZ-SCHOOL-ADMIN` |
| Super admin | `ROLE_CONFIRM_SUPER_ADMIN` | `STUDZ-SUPER-ADMIN` |

Students must pick a school at signup. Teachers and admins enter the matching confirmation ID; the server validates it.

## Security notes

- **Rate limits** (per IP, per minute): login 10, register 5, forgot/resend 3.
- **Verification & reset tokens** are stored as SHA-256 hashes in MongoDB (plain token only appears in the email).
- **Helmet** adds standard HTTP security headers on the API.
- **Legacy users** without a verification token are auto-marked verified on backend startup so existing accounts are not locked out.
- **New users** must verify email before login; dashboard routes redirect unverified sessions to `/verify-email`.

---

## Environment file reference

### `backend/.env` (required)

```env
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/studz
JWT_SECRET=change-me-in-production-use-long-random-string
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your-gemini-api-key
CORS_ORIGIN=http://localhost:5173
APP_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=Studz <your-email@gmail.com>
ROLE_CONFIRM_TEACHER=STUDZ-TEACH-2026
ROLE_CONFIRM_SCHOOL_ADMIN=STUDZ-SCHOOL-ADMIN
ROLE_CONFIRM_SUPER_ADMIN=STUDZ-SUPER-ADMIN
```

### `.env` (frontend, optional for local dev)

```env
VITE_API_URL=/api
```

**Never commit real `.env` files** — only `.env.example` is tracked. Copy examples to `.env` and fill in your secrets locally.

---

## New API endpoints

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `POST` | `/api/ai/study-setup` | Student | AI help browsing lessons during study setup |
| `GET` | `/api/ai/teacher-performance` | Teacher | Gemini analysis of mentored students |
| `GET` | `/api/catalog/schools` | Public | List schools for signup browser |

---

## Troubleshooting

- **“Could not reach the AI server”** — Backend not running, or wrong `VITE_API_URL`
- **AI replies are generic/offline** — Set a valid `GEMINI_API_KEY` in `backend/.env` and restart the backend
- **No verification email received** — Check `SMTP_*` vars in `backend/.env`, spam folder, or backend console for the dev fallback link
- **Login says “verify your email”** — Click the link in the verification email, or use **Resend verification** on `/verify-email`
- **Login fails / 401** — Check `JWT_SECRET` is set; MongoDB must be running
- **MongoDB connection error** — Run `docker compose up -d` or fix `MONGODB_URI`

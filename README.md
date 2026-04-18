# University Academic Management System (UAMS)

A production-grade web portal for university academic management covering **attendance tracking**, **assignment management**, and **examination marks**, with a public landing page and secure role-based dashboards.

## Tech Stack

- **Frontend:** React 18 + Vite + Vanilla CSS
- **Backend:** Node.js + Express (JavaScript, ESM)
- **Database:** PostgreSQL + Prisma ORM
- **Real-time:** Socket.IO
- **Security:** JWT + Refresh Rotation, Argon2id, Zod, Helmet, CORS, Rate Limiting
- **Validation:** Zod schemas on all endpoints

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### Setup

```bash
# 1. Clone & install
cd att_app
npm install

# 2. Configure environment
copy .env.example server\.env
# Edit server/.env with your PostgreSQL credentials

# 3. Initialize database
cd server
npx prisma migrate dev --name init
node prisma/seed.js
cd ..

# 4. Start development servers
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:3000

### Default Credentials

| Role    | Email              | Password     |
|---------|-------------------|-------------|
| Admin   | admin@uams.edu    | Admin@123   |
| Teacher | teacher@uams.edu  | Teacher@123 |
| Student | student1@uams.edu | Student@123 |

## Architecture

```
att_app/
├── server/           # Express API + Socket.IO
│   ├── prisma/       # Schema, migrations, seed
│   └── src/
│       ├── config/   # Env, CORS, Helmet
│       ├── lib/      # Prisma, JWT, Password, Audit, Upload
│       ├── middleware/# Auth, RBAC, Validation, Rate Limiting
│       ├── modules/  # Auth, User, Batch, Attendance, Assignment, Exam
│       └── socket/   # Socket.IO server
├── client/           # React + Vite
│   └── src/
│       ├── api/      # Axios modules
│       ├── context/  # Auth provider
│       ├── hooks/    # useSocket
│       ├── components/# Layout, Modals
│       └── pages/    # Landing, Admin, Teacher, Student dashboards
└── docs/             # Excel template
```

## Features

### Attendance Tracking
- Session lifecycle (Create → Start → Student marks → Stop)
- Real-time live counter via Socket.IO
- Proxy flagging and teacher corrections
- Excel roster upload for batch enrollment
- CSV export

### Assignment Management
- Teacher creates assignments per batch (title, description, due date, max marks)
- Students submit text or file before deadline
- Teacher grades with remarks
- Students see own grades only (IDOR-protected)

### Examination Marks
- Teacher creates exams per batch
- Bulk marks entry grid
- Auto grade calculation (A/B/C/D/F)
- Publish / reopen with audit trail
- Students see own marks, percentage, grade

### Security
- JWT access + refresh token rotation
- Argon2id password hashing
- Role-based access control (RBAC) on every route
- Zod validation on all inputs
- Helmet security headers
- CORS allowlist
- Rate limiting + brute-force lockout
- Complete audit trail
- File upload MIME validation
- Generic error messages (no info leakage)

## API Endpoints

### Auth
- `POST /api/auth/signup` — Register (defaults to STUDENT)
- `POST /api/auth/login` — Login
- `POST /api/auth/refresh` — Rotate tokens
- `POST /api/auth/logout` — Revoke token

### Users (Admin)
- `GET /api/users` — List all users
- `PATCH /api/users/:id/role` — Assign role
- `GET /api/users/me` — Current profile

### Batches
- `POST /api/batches` — Create batch
- `GET /api/batches` — List batches
- `POST /api/batches/:id/enroll` — Upload roster (Excel)
- `GET /api/batches/:id/students` — List students

### Attendance
- `POST /api/attendance/sessions` — Create session
- `PATCH /api/attendance/sessions/:id/start` — Start
- `PATCH /api/attendance/sessions/:id/stop` — Stop
- `POST /api/attendance/sessions/:id/mark` — Mark attendance
- `PATCH /api/attendance/records/:id/correct` — Correct record
- `GET /api/attendance/sessions/:id/export` — CSV export
- `GET /api/attendance/history` — Student history

### Assignments
- `POST /api/assignments` — Create
- `GET /api/assignments` — List
- `POST /api/assignments/:id/submit` — Submit (file/text)
- `GET /api/assignments/:id/submissions` — Teacher: list
- `PATCH /api/assignments/submissions/:id/grade` — Grade
- `GET /api/assignments/:id/my-submission` — Student: own

### Exams
- `POST /api/exams` — Create
- `GET /api/exams` — List
- `POST /api/exams/:id/marks` — Bulk enter marks
- `PATCH /api/exams/:id/publish` — Publish
- `PATCH /api/exams/:id/reopen` — Reopen
- `GET /api/exams/:id/my-marks` — Student: own marks

### Audit Logs (Admin)
- `GET /api/audit-logs` — Paginated audit trail

# LeaveFlow 🗓️

A full-stack HR Leave Management portal designed for modern IT teams. Employees can apply for leave, track approval status, and view their leave balance. Employers can approve or reject requests with remarks, post company announcements, manage leave policies, view an employee directory, and monitor trends through an analytics dashboard — all within a clean, role-based interface.

**Tech Stack:** Vue.js 3 · Tailwind CSS · Node.js (Express) · MongoDB Atlas · JWT Auth

---

## Features

### Employee
- Sign up and log in securely
- Apply for leave with type, start/end date, reason (and label for "Other" type)
- View status of own leave requests (Pending / Approved / Rejected)
- See employer remarks on reviewed requests
- View leave balance with remaining days per type
- Profile page with leave history and stats
- Team calendar showing who's on approved leave

### Employer
- Sign up and log in securely
- View all employee leave requests in one dashboard
- Approve or reject requests with an optional remark
- Post company-wide announcements (Normal / Important / Urgent)
- Employee directory with per-person leave stats and search
- Analytics dashboard — leave by type, by month, approval rate, key insights
- Leave policy settings — set max days per leave type, auto-synced to all employees

### Both Roles
- 🔔 Notification bell — real-time in-app alerts for approvals, rejections, and new applications
- 📅 Team calendar — visual monthly view of approved leaves
- 📢 Announcements feed
- JWT-based authentication with role-based access control
- Input validation on both frontend and backend
- Responsive UI built with Vue 3 + Tailwind CSS

---

## Project Structure

```
leaveflow/
├── backend/
│   ├── middleware/
│   │   └── auth.js              # JWT verify + role guard
│   ├── models/
│   │   ├── User.js              # User schema (employee / employer)
│   │   ├── Leave.js             # Leave request schema
│   │   ├── LeaveBalance.js      # Per-employee leave balance
│   │   ├── LeavePolicy.js       # Company-wide leave policy (max days)
│   │   ├── Announcement.js      # Company announcements
│   │   └── Notification.js      # In-app notifications
│   ├── routes/
│   │   ├── auth.js              # /api/auth/*
│   │   ├── leaves.js            # /api/leaves/*
│   │   ├── announcements.js     # /api/announcements/*
│   │   ├── balance.js           # /api/balance/*
│   │   ├── notifications.js     # /api/notifications/*
│   │   ├── employees.js         # /api/employees/* (directory + analytics)
│   │   └── policy.js            # /api/policy/*
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── index.js         # Axios instance with token interceptor
    │   ├── views/
    │   │   ├── Login.vue
    │   │   ├── Signup.vue
    │   │   ├── Dashboard.vue    # Main dashboard with sidebar widgets
    │   │   ├── ApplyLeave.vue   # Leave application form
    │   │   ├── Announcements.vue
    │   │   ├── TeamCalendar.vue
    │   │   ├── Profile.vue      # Leave balance + history
    │   │   ├── Directory.vue    # Employer: employee list
    │   │   ├── Analytics.vue    # Employer: charts + insights
    │   │   └── Policy.vue       # Employer: leave day limits
    │   ├── App.vue              # Header, footer, notification bell, nav
    │   ├── main.js
    │   ├── router.js
    │   └── style.css
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Local Setup

### Prerequisites

- Node.js v18+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/leaveflow.git
cd leaveflow
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/leaveflow?retryWrites=true&w=majority
JWT_SECRET=any_long_random_string
NODE_ENV=development
```

```bash
npm run dev   # starts on http://localhost:5000
```

Verify by visiting `http://localhost:5000` — you should see:
```json
{ "message": "LeaveFlow API running", "db": "connected" }
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev   # starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register with name, email, password, role |
| POST | `/api/auth/login` | Public | Login → returns JWT token |
| GET | `/api/auth/me` | Auth | Get current logged-in user |

### Leaves
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/leaves` | Employee | Submit a leave request |
| GET | `/api/leaves` | Auth | Employee: own leaves · Employer: all leaves |
| GET | `/api/leaves/calendar` | Auth | All approved leaves (for calendar view) |
| GET | `/api/leaves/:id` | Auth | Get a single leave request |
| PATCH | `/api/leaves/:id/review` | Employer | Approve or reject with optional remark |

### Announcements
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/announcements` | Auth | Get all announcements |
| POST | `/api/announcements` | Employer | Create an announcement |
| DELETE | `/api/announcements/:id` | Employer | Delete an announcement |

### Leave Balance
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/balance/me` | Employee | Get own leave balance |
| GET | `/api/balance/all` | Employer | Get all employees' balances |
| PATCH | `/api/balance/:employeeId` | Employer | Update an employee's balance |

### Notifications
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/notifications` | Auth | Get own notifications |
| PATCH | `/api/notifications/read-all` | Auth | Mark all as read |
| PATCH | `/api/notifications/:id/read` | Auth | Mark one as read |

### Employees & Analytics
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/employees` | Employer | All employees with leave stats |
| GET | `/api/employees/analytics` | Employer | Aggregated analytics data |

### Leave Policy
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/policy` | Auth | Get current leave policy |
| PATCH | `/api/policy` | Employer | Update policy (syncs all balances) |

---

## Request / Response Examples

**Apply for leave:**
```json
POST /api/leaves
{
  "leaveType": "sick",
  "startDate": "2024-06-01",
  "endDate": "2024-06-03",
  "reason": "Fever and rest needed"
}
```

**Review a leave request:**
```json
PATCH /api/leaves/:id/review
{
  "status": "approved",
  "reviewNote": "Approved. Get well soon!"
}
```

**Update leave policy:**
```json
PATCH /api/policy
{
  "sick": 12,
  "casual": 12,
  "annual": 18,
  "maternity": 180,
  "paternity": 15,
  "other": 5
}
```

---

## Deployment

### Backend → [Render](https://render.com) (free tier)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service → connect your repo
3. Set root directory to `backend`
4. Build command: `npm install` · Start command: `npm start`
5. Add environment variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`
6. Deploy — you'll get a URL like `https://leaveflow-api.onrender.com`

### Frontend → [Vercel](https://vercel.com) (free tier)

1. Go to [vercel.com](https://vercel.com) → New Project → import your repo
2. Set root directory to `frontend`
3. Add environment variable: `VITE_API_URL=https://leaveflow-api.onrender.com`
4. Deploy — you'll get a URL like `https://leaveflow.vercel.app`

---

## Deployment Topology

```
User Browser
     │
     ▼
Vercel  ──────────────────────  Vue.js 3 SPA (Tailwind CSS)
     │
     │  HTTPS REST API calls
     ▼
Render  ──────────────────────  Node.js + Express API
     │
     │  Mongoose ODM
     ▼
MongoDB Atlas  ───────────────  Cloud Database (Free M0 Tier)
```

---

## Environment Variables

| Variable | Location | Description |
|----------|----------|-------------|
| `MONGODB_URI` | `backend/.env` | MongoDB Atlas connection string |
| `JWT_SECRET` | `backend/.env` | Secret key for signing JWTs (keep private) |
| `PORT` | `backend/.env` | Server port (default: 5000) |
| `NODE_ENV` | `backend/.env` | `development` or `production` |
| `VITE_API_URL` | `frontend/.env` | Backend base URL |

---

## Role-Based Access Summary

| Feature | Employee | Employer |
|---------|----------|----------|
| Apply for leave | ✅ | ❌ |
| View own leave history | ✅ | ❌ |
| View all employee requests | ❌ | ✅ |
| Approve / Reject with remark | ❌ | ✅ |
| Leave balance tracker | ✅ | ❌ |
| Team calendar | ✅ | ✅ |
| Announcements (read) | ✅ | ✅ |
| Announcements (create/delete) | ❌ | ✅ |
| Notification bell | ✅ | ✅ |
| Profile page | ✅ | ✅ |
| Employee directory | ❌ | ✅ |
| Analytics dashboard | ❌ | ✅ |
| Leave policy settings | ❌ | ✅ |

---

## Security Notes

- Passwords are hashed with bcrypt (salt rounds: 12) before storage — never stored in plain text
- JWT tokens expire after 7 days
- All protected routes require `Authorization: Bearer <token>` header
- Role-based middleware (`authorize('employer')`) blocks unauthorized access at the API level
- Environment variables used for all sensitive config — never committed to version control

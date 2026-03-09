# LeaveFlow — Step-by-Step Setup Guide

Follow these steps **in order**. The most common cause of signup/connection failures is a missing or incorrect `.env` file.

---

## Step 1 — Get a Free MongoDB Atlas Database

1. Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for free
3. Create a **Free (M0) cluster** — pick any region
4. When asked to create a user:
   - Set a username, e.g. `leaveflow`
   - Set a password (no special characters like `@` or `/` — they break the URI)
   - Click **Create User**
5. When asked about connection:
   - Choose **"My Local Environment"**
   - Add IP: `0.0.0.0/0` (allow all — easier for development)
   - Click **Add Entry**
6. Click **Connect → Compass or Drivers → Node.js**
7. Copy the connection string. It looks like:
   ```
   mongodb+srv://leaveflow:yourpassword@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   ```
8. Change `/?retryWrites` to `/leaveflow?retryWrites` (adds the database name):
   ```
   mongodb+srv://leaveflow:yourpassword@cluster0.abcde.mongodb.net/leaveflow?retryWrites=true&w=majority
   ```

---

## Step 2 — Create the Backend `.env` File

Inside the `backend/` folder, create a file named exactly `.env` (not `.env.example`, not `.env.txt`):

```
PORT=5000
MONGODB_URI=mongodb+srv://leaveflow:yourpassword@cluster0.abcde.mongodb.net/leaveflow?retryWrites=true&w=majority
JWT_SECRET=leaveflow_super_secret_key_2024
NODE_ENV=development
```

> **Windows tip:** Open Notepad, paste the content above, then File → Save As → filename: `.env` → Save as type: All Files → save inside the `backend/` folder.

---

## Step 3 — Create the Frontend `.env` File

Inside the `frontend/` folder, create a file named `.env`:

```
VITE_API_URL=http://localhost:5000
```

---

## Step 4 — Install and Run

Open **two separate terminal windows** (Command Prompt / PowerShell / Terminal).

**Terminal 1 — Backend:**
```bash
cd leaveflow/backend
npm install
npm run dev
```

You should see:
```
🚀 LeaveFlow API running at http://localhost:5000
✅ Connected to MongoDB Atlas
```

**Terminal 2 — Frontend:**
```bash
cd leaveflow/frontend
npm install
npm run dev
```

You should see:
```
  VITE v5.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

---

## Step 5 — Open the App

Go to [http://localhost:5173](http://localhost:5173) in your browser.

- Click **Sign up**
- Choose **Employee** or **Employer**
- Fill in name, email, password → Submit

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Cannot connect to localhost:5000` | Make sure Terminal 1 (backend) is running and shows "Connected to MongoDB" |
| `MongoDB connection error` | Check your `MONGODB_URI` in `backend/.env` — no typos, correct password |
| `Signup fails silently` | Open browser DevTools (F12) → Network tab → check the failed request's response |
| Port 5000 already in use | Change `PORT=5001` in `backend/.env` and `VITE_API_URL=http://localhost:5001` in `frontend/.env` |
| Frontend shows blank page | Make sure `frontend/.env` exists with `VITE_API_URL=http://localhost:5000` |
| `.env` file not found | On Windows, enable "Show hidden files" in File Explorer to verify the file exists |

---

## Verify Backend is Running

Open [http://localhost:5000](http://localhost:5000) in your browser.

You should see:
```json
{ "message": "LeaveFlow API running", "db": "connected" }
```

If `db` shows `"disconnected"`, your MongoDB URI is wrong.

---

## Quick Test with curl (optional)

```bash
# Test signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"123456","role":"employee"}'
```

Should return a token and user object.

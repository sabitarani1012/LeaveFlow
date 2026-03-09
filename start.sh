#!/bin/bash
echo ""
echo "=========================================="
echo "  LeaveFlow - Quick Setup"
echo "=========================================="
echo ""

# Backend
echo "[1/4] Installing backend dependencies..."
cd backend
npm install

if [ ! -f .env ]; then
    cp .env.example .env
    echo ""
    echo "*** ACTION REQUIRED ***"
    echo "Open backend/.env and paste your MongoDB Atlas URI, then run again."
    echo ""
    exit 1
fi
echo "Backend ready."

# Frontend
echo ""
echo "[2/4] Installing frontend dependencies..."
cd ../frontend
npm install
if [ ! -f .env ]; then
    cp .env.example .env
fi
echo "Frontend ready."

echo ""
echo "=========================================="
echo "  Starting LeaveFlow..."
echo "=========================================="
echo ""
echo "Backend:  http://localhost:5000"
echo "Frontend: http://localhost:5173"
echo ""

# Start backend in background
cd ../backend
npm run dev &
BACKEND_PID=$!

sleep 2

# Start frontend in background
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo "Press Ctrl+C to stop both servers"
wait

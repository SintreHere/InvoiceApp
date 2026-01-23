#!/bin/bash

echo "🚀 InvoiceGenex - Full Stack Startup Script"
echo "==========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js is installed${NC}"
echo ""

# Start MongoDB if not running
echo "Checking MongoDB..."
if ! pgrep -x "mongod" > /dev/null; then
    echo -e "${YELLOW}⚠️  MongoDB not running. Starting MongoDB...${NC}"
    # Try to start MongoDB (adjust path as needed)
    brew services start mongodb-community 2>/dev/null || echo "Please start MongoDB manually"
    sleep 2
else
    echo -e "${GREEN}✅ MongoDB is running${NC}"
fi

echo ""
echo "==========================================="
echo "Starting Servers..."
echo "==========================================="
echo ""

# Start Backend
echo "Starting Backend Server on port 5001..."
cd backend
PORT=5001 npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
sleep 3

# Check if backend started successfully
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}❌ Backend failed to start${NC}"
    cat /tmp/backend.log
    exit 1
fi

echo -e "${GREEN}✅ Backend started successfully${NC}"
echo ""

# Start Frontend
echo "Starting Frontend on port 3000..."
cd ../
npm start > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
sleep 5

echo -e "${GREEN}✅ Frontend started${NC}"
echo ""

echo "==========================================="
echo "🎉 All Services Started!"
echo "==========================================="
echo ""
echo "Frontend:  http://localhost:3000"
echo "Backend:   http://localhost:5001"
echo "API Docs:  http://localhost:5001/api/docs"
echo ""
echo "Backend PID:  $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop the servers:"
echo "  kill $BACKEND_PID  # Stop backend"
echo "  kill $FRONTEND_PID # Stop frontend"
echo ""
echo "Or Ctrl+C to stop both"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "Shutting down..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "Done!"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Keep script running
wait

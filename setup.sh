#!/bin/bash

echo "Setting up 3D Word Cloud Analyzer..."

# Check requirements
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 not found"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "Error: Node.js not found"
    exit 1
fi

# Setup backend
echo "Installing backend dependencies..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -q -r requirements.txt
python3 -c "import nltk; nltk.download('stopwords', quiet=True); nltk.download('punkt', quiet=True)"
cd ..

# Setup frontend
echo "Installing frontend dependencies..."
cd frontend
npm install --silent
cd ..

# Start servers
echo ""
echo "Starting servers..."
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop"

# Cleanup function
cleanup() {
    echo "Stopping servers..."
    kill $(jobs -p) 2>/dev/null
    exit
}
trap cleanup SIGINT SIGTERM

# Start both servers
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000 &

cd ../frontend
npm run dev &

wait

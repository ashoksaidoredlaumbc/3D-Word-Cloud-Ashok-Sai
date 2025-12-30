# 3D Word Cloud Analyzer

This project analyzes articles from URLs and visualizes the most important keywords as an interactive 3D word cloud. You can rotate it, zoom in, and explore the topics in different 3D patterns.

## What It Does

Paste in any article URL, and the app will:
- Extract the text content
- Identify the most important keywords using TF-IDF
- Display them in a 3D space where you can interact with them
- Let you switch between 9 different 3D layouts (sphere, helix, DNA double helix, etc.)

Double-click any word to highlight similar words. The app also caches results, so if you analyze the same URL twice, it loads instantly.

## Prerequisites

Before running the setup script, make sure you have these installed:

**Python 3.8 or higher**
- Check: `python3 --version`
- Install: https://www.python.org/downloads/

**Node.js 18 or higher**
- Check: `node --version`
- Install: https://nodejs.org/

## Quick Start

Once you have Python and Node.js installed, run:

```bash
chmod +x setup.sh
./setup.sh
```

This installs everything and starts both the backend and frontend. Open http://localhost:5173 in your browser.

## Manual Setup

If you want to set things up yourself:

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -c "import nltk; nltk.download('stopwords'); nltk.download('punkt')"
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Tech Stack

**Frontend:**
- React with TypeScript for the UI
- Three.js (via react-three-fiber) for 3D rendering
- Vite as the build tool

**Backend:**
- FastAPI for the REST API
- scikit-learn for TF-IDF analysis
- NLTK for text processing (stopwords, tokenization)
- BeautifulSoup4 for scraping article content
- Requests for fetching URLs

## How to Use

1. Enter an article URL (or click one of the sample links)
2. Click "Analyze" and wait a few seconds
3. Interact with the 3D cloud:
   - Click and drag to rotate
   - Scroll to zoom in/out
   - Right-click and drag to pan
   - Hover over words to see their weight and rank
   - Double-click words to highlight similar ones
4. Try different 3D patterns from the selector
5. Adjust how many words to display (1-50)

## Project Structure

```
backend/
  main.py          - FastAPI server and endpoints
  analyzer.py      - TF-IDF analysis logic
  fetcher.py       - Article fetching and parsing
  requirements.txt - Python dependencies

frontend/
  src/
    App.tsx                    - Main app component
    components/
      UrlInput.tsx             - URL input form
      WordCloud3D.tsx          - 3D visualization
    api.ts                     - Backend API client
    types.ts                   - TypeScript interfaces
  package.json                 - Node dependencies
```

## Notes

- The backend runs on port 8000, frontend on 5173
- Works best with articles that have 500+ words
- The app caches analyzed URLs in memory for faster re-analysis

## Troubleshooting

**"Python not found"** - Install Python 3.8 or higher

**"Node not found"** - Install Node.js 18 or higher

**Backend won't start** - Make sure you activated the virtual environment (`source backend/venv/bin/activate`)

**CORS errors** - Check that the backend is running on port 8000

**403 Forbidden errors** - Some sites block automated requests, try a different article

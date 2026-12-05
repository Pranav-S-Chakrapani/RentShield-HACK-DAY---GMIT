# RentShield

RentShield is a stateless rental agreement and tenancy risk reader for Indian tenants, grounded in Karnataka residential tenancy law and fair clause templates.

## Prerequisites

- Python 3.11+
- Node.js 18+ and npm
- A Google Gemini API key (`GEMINI_API_KEY`)

## Setup & Run

### 1. Backend (FastAPI)

```bash
cd backend
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_actual_key
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend runs on `http://localhost:8000` (health check: `GET /health`, audit endpoint: `POST /api/audit`).

### 2. Frontend (React + Vite + TailwindCSS)

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Usage

1. Open `http://localhost:5173` in your browser.
2. Paste your residential rental agreement text into the textarea (3 sample agreements are available in `backend/data/`: `sample_predatory.txt`, `sample_fair.txt`, and `sample_borderline.txt` for demo use).
3. Click **Run Audit** to run the 5-stage audit pipeline and view the risk score, English / ಕನ್ನಡ summary & top 3 action items, extracted terms, flagged clauses, fair redline suggestions, and a ready-to-send negotiation message.
4. Under **Protect Your Deposit — Move-In Checklist**, enter your name and property address, upload up to 10 move-in photos, and click **Generate Certificate** to download a SHA-256 timestamped **Move-In Condition Certificate** PDF.

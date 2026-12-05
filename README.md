# Mandi-Sathi — Full-Stack Bihar Post-Harvest & Mandi Advisor Portal

**Mandi-Sathi** is an offline-resilient, full-stack React + Express + Tailwind CSS web portal built for **Stage 03 — Selling (Post-Harvest Storage, Fair Pricing, and Finding Buyers)** for Bihar farmers (**PromptWars x Quad AI Patna**).

---

## Solving Real Bihar Constraints

1. **Full-Screen Responsive Web Portal + Entry-Level Smartphone Support:**
   - Responsive `max-w-6xl mx-auto` layout featuring a sticky `Navbar`, `HeroBanner` with 1-tap Bihar presets, `MandiRatesTicker`, side-by-side `AdvisorForm` + `DecisionDashboard`, and `HistoryPanel`.
   - High sunlight contrast (`#FAF8F5` Warm Wheat Cream, `#14532D` Deep Forest Green, `#D97706` Mustard Harvest Gold), minimum `48px` touch targets, and a **Low-Data Mode** toggle that strips shadows, transitions, and decorative icons.
2. **Dual-Layer Offline Resilience (Backend + Client Fallback):**
   - `backend/` provides Express REST endpoints (`POST /api/analyze`, `GET /api/mandi-rates`, `GET /api/history`, `DELETE /api/history`) powered by Gemini (`gemini-2.5-flash`) with an automatic deterministic Bihar MSP & moisture fallback.
   - If rural mobile data drops or the backend is unreachable, `frontend/src/services/api.js` seamlessly switches to an identical client-side deterministic engine and `localStorage` (`mandi_sathi_history`) with zero error screens.
3. **Bihar-Specific 2026–27 MSP & Mandi Norms:**
   - Covers **Paddy (Common)**, **Maize**, **Wheat**, **Makhana**, and **Litchi** across **Patna (Gulzarbagh)**, **Purnea Anaj Mandi**, **Muzaffarpur Mandi**, **Bhagalpur**, **Samastipur**, and **Arrah (Bhojpur)**, including the **PACS 17% moisture cutoff**.
4. **Strict English Interface:**
   - All UI labels, API responses, advisory steps, and buyer negotiation pitches are in clear English.

---

## Architecture & Folder Structure

- Visual & UX specifications: [`design.md`](./design.md)
- Detailed 5-step farmer journey: [`USER_FLOW.md`](./USER_FLOW.md)

```text
mandi-sathi/
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js              # Express REST API server (port 5000)
│   ├── routes/
│   │   └── advisorRoutes.js   # POST /api/analyze, GET /api/mandi-rates, GET/DELETE /api/history
│   ├── data/
│   │   └── biharMandiData.js  # Bihar districts, 2026-27 MSP rates, storage costs, presets
│   └── utils/
│       └── geminiService.js   # Gemini API integration + deterministic offline/fallback engine
├── frontend/
│   ├── package.json
│   ├── vercel.json            # SPA rewrite rules for Vercel deployment
│   ├── vite.config.js         # Vite + Tailwind CSS + /api proxy to localhost:5000
│   ├── .env.example
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       ├── data/
│       │   └── biharMandiData.js
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── HeroBanner.jsx
│       │   ├── MandiRatesTicker.jsx
│       │   ├── AdvisorForm.jsx
│       │   ├── DecisionDashboard.jsx
│       │   └── HistoryPanel.jsx
│       └── services/
│           └── api.js         # Calls Express backend with automatic client-side offline fallback
├── render.yaml                # Render Blueprint for backend deployment
├── design.md
├── USER_FLOW.md
└── README.md
```

---

## Local Setup & Running

### 1. Start the Backend API (`port 5000`)
```bash
cd backend
npm install
cp .env.example .env   # Optional: set GEMINI_API_KEY for live Gemini 2.5 Flash
npm run dev            # or: npm start
```

### 2. Start the Frontend Portal (`port 5173`)
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server proxies `/api/*` requests directly to `http://localhost:5000`. If the backend is stopped or the browser goes offline, the frontend automatically switches to its cached offline engine.

### 3. Production Frontend Build
```bash
cd frontend
npm run build
npm run preview
```

---

## Deployment (Render + Vercel)

### Backend on Render (`backend/`)
You can deploy via the root [`render.yaml`](./render.yaml) Blueprint or create a Render **Web Service** manually:
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `GEMINI_API_KEY` *(optional)* — enables live Gemini 2.5 Flash advice; falls back to the deterministic engine if omitted.
  - `CORS_ORIGIN` *(optional)* — comma-separated Vercel frontend URLs (e.g. `https://mandi-sathi.vercel.app`). Leave blank to allow all origins.

### Frontend on Vercel (`frontend/`)
Create a Vercel project pointing to this repository:
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_BASE_URL` — your deployed Render URL (e.g. `https://mandi-sathi-backend.onrender.com`). Both base URLs and `/api`-suffixed URLs are normalized automatically.

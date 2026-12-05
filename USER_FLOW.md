# Mandi-Sathi — Farmer User Flow (5 Steps, Full-Stack Portal)

Mandi-Sathi is engineered for **Stage 03 — Selling (Post-Harvest Storage, Fair Pricing, and Finding Buyers)** for Bihar farmers, backed by an Express REST API (`backend/`) and an offline-resilient React portal (`frontend/`).

---

## Step 1 — Portal Arrival, Live Rates & Connectivity Check
1. User opens the Mandi-Sathi web portal (`max-w-6xl mx-auto`).
2. `Navbar` immediately reports live connectivity and engine status:
   - **`Online: Live AI`** when connected to the Express backend with `GEMINI_API_KEY` configured.
   - **`Online: Bihar API`** when connected to the Express backend running its deterministic Bihar MSP engine.
   - **`Offline: Cached Engine`** when offline or when the backend is unreachable (client-side fallback active).
3. A **1-tap `Low-Data Mode` toggle** strips shadows, transitions, and decorative icons for budget smartphones and slow rural links.
4. On load, `frontend/src/services/api.js` calls `GET /api/mandi-rates` (falling back to cached Bihar data if offline) to hydrate **`MandiRatesTicker`** and **`HeroBanner`** with **3 One-Click Bihar Field Presets** (*Purnea Maize*, *Patna Paddy*, *Muzaffarpur Litchi*).

## Step 2 — Quick Crop & Offer Entry (`AdvisorForm`)
Farmer clicks a preset in `HeroBanner`, taps any crop card in `MandiRatesTicker`, or fills the 5-field form (all inputs `>= 48px` tall):
1. **Crop:** `Paddy (Common)`, `Maize`, `Wheat`, `Makhana`, or `Litchi`, with a live **2026–27 MSP / Benchmark badge** underneath.
2. **Bihar District / Mandi:** `Patna (Gulzarbagh)`, `Purnea Anaj Mandi`, `Muzaffarpur Mandi`, `Bhagalpur`, `Samastipur`, or `Arrah (Bhojpur)`.
3. **Quantity (Quintals):** Numeric lot size (`qtl`).
4. **Moisture / Condition:** `Dry (<14%)`, `Medium (14–17%)`, `High Moisture (>17%)`, or `Perishable Fresh`.
5. **Local Trader Offered Price (`₹/qtl`):** Farm-gate quote from the local trader/aggregator.

## Step 3 — Full-Stack AI + Deterministic Fallback Analysis
When the farmer clicks **Analyze Offer & Storage**:
- **Online Backend Path (`POST /api/analyze`):** Frontend posts the offer to `backend/routes/advisorRoutes.js`, which invokes `backend/utils/geminiService.js` (`gemini-2.5-flash` via `GEMINI_API_KEY`) with Bihar 2026–27 MSP and PACS 17% moisture norms, falling back seamlessly to the backend deterministic calculator if the key is missing, timed out, or rate-limited.
- **Client-Side Offline Fallback (`frontend/src/services/api.js`):** If the device has no network or the Express server is unreachable, `analyzeOffer` automatically executes `calculateClientOfflineAdvice` locally so the farmer **never** sees a network error screen.

## Step 4 — Multi-Card `DecisionDashboard` & 1-Tap Buyer Pitch
The right-hand dashboard renders immediately with:
- **Verdict Badge:** `SELL NOW` (`#15803D`), `DRY & HOLD` (`#B45309`), or `COLD STORAGE` (`#B91C1C`) + source tag (`Live AI (Gemini 2.5 Flash)` or `Offline Cached Engine`).
- **3 KPI Cards:** Fair Price Range (`₹/qtl`), Estimated Net Gain (`+₹`), and Recommended Selling Channel (*PACS / BSFC MSP Center*, *eNAM Mandi Auction*, *Cold Storage + FPO Reefer Dispatch*, etc.).
- **Spoilage Risk Meter:** Risk bar and percentage (`Low`, `Medium`, `High`) with agronomic explanation.
- **Next 3 Action Steps** + **1-Tap Copy Buyer Pitch** box pre-drafted in English with district, crop, lot weight, MSP/benchmark, and target price.

## Step 5 — Synced Offline & Server History (`HistoryPanel`)
- Every evaluation is stored in `localStorage` (`mandi_sathi_history`, up to 20 entries) and recorded on the backend (`GET /api/history`, `DELETE /api/history`).
- Farmers can click any saved card in `HistoryPanel` to reload its inputs and full Decision Dashboard even in dead-zone fields without mobile data, or clear history anytime..

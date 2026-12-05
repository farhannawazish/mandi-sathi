# Mandi-Sathi — Visual & UX Design Architecture

## 1. Minimalist Portal Layout
- **Single Slim Navbar (`Navbar.jsx`, `h-16`):**
  - Clean white top bar (`bg-white border-b border-stone-200 px-4 sm:px-6`) with:
    - Left: **Mandi-Sathi** title + compact `Bihar` badge.
    - Center: **3 Quick Demo Pills** (*Purnea Maize*, *Patna Paddy*, *Muzaffarpur Litchi*) for 1-tap evaluation.
    - Right: **`Saved Checks (N)`** drawer toggle, **Low-Data** toggle, and a single synced status indicator (`Live AI` or `Offline Ready`).
- **2-Column Analytical Workspace (`max-w-6xl mx-auto py-6 sm:py-8 grid lg:grid-cols-12 gap-6`):**
  - **Left Card (`lg:col-span-5` — `AdvisorForm.jsx`, `p-6 space-y-5`):**
    1. **What are you selling? / Crop:** 5 compact pills (`Paddy`, `Maize`, `Wheat`, `Makhana`, `Litchi`) with the 2026–27 MSP/Benchmark badge right next to the label.
    2. **District / Mandi:** Clean dropdown selector for the 6 Bihar mandi hubs.
    3. **How dry is your crop?:** 4 tactile buttons (`Dry • Ready to store`, `Medium • 14–17%`, `Wet • >17% needs drying`, `Fresh • Perishable`).
    4. **Quantity (Quintals) & Buyer's Offer (₹ per quintal):** Large numeric inputs with `-10`/`+10` and `-₹50`/`+₹50` stepper buttons for zero-typing smartphone entry.
  - **Right Card (`lg:col-span-7` — `DecisionDashboard.jsx`, `p-6 divide-y divide-stone-100`):**
    1. **Clear Verdict Header + Voice Readout:** Outcome-coded top accent (`#14532D` `SELL NOW`, `#B45309` `DRY & HOLD`, `#0F766E` `COLD STORAGE`), 1 short summary sentence, and a 1-tap offline **`Listen` / `Stop`** button (`window.speechSynthesis`).
    2. **3 Big Numbers Side-by-Side:** `Your Offer` vs. `Fair Target` vs. `Extra Earnings (+₹)`.
    3. **3 Short Bullet Steps:** Concise, scannable steps (max 10 words per bullet).
    4. **Primary Action Row:** Prominent **`Copy Pitch`** (`Copied ✓`) and **`Send on WhatsApp`** buttons, with an expandable `View message` preview.
- **Slide-Over History Drawer (`HistoryPanel.jsx`):**
  - Hidden behind **`Saved Checks (N)`** in the navbar; opens a clean right-hand drawer backed by `localStorage` (`mandi_sathi_history`).
- **Touch Targets & Viewport:** Minimum `48px` (`min-h-[48px]`) on all form pills/inputs and action buttons, zero horizontal scrolling (`overflow-x-hidden`).

## 2. Color Palette
High outdoor sunlight contrast without generic purple or blue gradients:

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| Background | Warm Wheat Cream | `#FAF8F5` | Main portal canvas |
| Surface / Cards | Crisp Off-White | `#FFFFFF` | Navbar, input card, decision card, history drawer |
| Borders | Stone | `#E7E5E4` | Card outlines, input borders, dividers |
| Primary Brand / Action | Deep Forest Green | `#14532D` | Active pills, `Copy Buyer Pitch`, `SELL NOW` accent |
| Secondary / Accent | Mustard Harvest Gold | `#D97706` | `Offline Ready` status dot |
| Primary Text | Charcoal | `#1C1917` | Headings, numeric comparisons, primary copy |
| Secondary Text | Muted Earth | `#57534E` | Field metadata, channel label, toggle controls |
| Verdict: `DRY & HOLD` | Warm Amber | `#B45309` | Verdict badge & top card accent |
| Verdict: `COLD STORAGE` | Slate Teal | `#0F766E` | Verdict badge & top card accent |

## 3. Low-Data Mode & Strict English UI
- **Low-Data Mode:** Persisted in `localStorage` (`mandi_sathi_low_data`), disables animations, transitions, shadows, and decorative icons for entry-level Android smartphones.
- **Language:** Strict English UI, labels, API responses, and negotiation pitches throughout.

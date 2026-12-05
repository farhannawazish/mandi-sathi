# Mandi-Sathi — Visual & UX Design Architecture

## 1. Above-the-Fold Hierarchy & Full-Screen Portal Layout
- **Cohesive Top Band (`Navbar` + `HeroBanner`):**
  - Sticky Deep Forest Green (`#14532D`) `Navbar` seamlessly joins a full-width `#14532D` Top Hero Strip (`py-6 px-4 sm:px-6`) with a concise 1-line headline (*"Check Fair Mandi & MSP Value Before You Sell"*) on the left and compact **Quick Demo Scenario Pills** (*Purnea Maize*, *Patna Paddy*, *Muzaffarpur Litchi*) with `hover:-translate-y-0.5 transition-all duration-200` on the right.
  - Connectivity badge reports `Online: Live AI`, `Online: Bihar API`, or `Smart Offline Mode Ready` cleanly when the local backend is offline or unreachable.
- **Compact Horizontal Rate Ticker (`MandiRatesTicker`):**
  - Single-line scrollable ticker bar (`bg-[#F3EFEA] border-b border-[#E7E5E4] py-2.5`) directly beneath the hero strip displaying live 2026–27 Bihar benchmarks (*Paddy ₹2,441 • Maize ₹2,410 • Wheat ₹2,585 • Makhana ₹14,500 • Litchi ₹6,500*); clicking any item selects that crop in the analyzer below.
- **2-Column Analytical Workspace (`max-w-6xl mx-auto mt-6 grid lg:grid-cols-12 gap-6`):**
  - **Left Card (`lg:col-span-5` — `AdvisorForm`):** Tactile segmented pill buttons for Crop and Moisture Grade (`Dry <14%`, `Medium 14–17%`, `Wet >17%`, `Fresh Perishable`), Bihar District selector, and large numeric inputs with inline quick-adjust buttons (`+10 qtl`, `+₹50`). Auto-calculates smoothly on load and input change.
  - **Right Card (`lg:col-span-7` — `DecisionDashboard`):** Live Decision Canvas with outcome-coded verdict header band, loading skeleton shimmer (`animate-pulse`) during API calls, 3-column financial comparison (Trader Bid vs. Fair Mandi/MSP vs. Net Profit Gain), typographic dividers (`divide-y divide-stone-100`) for Selling Channel, Spoilage Risk, 3 Action Steps, and a 1-tap Buyer Negotiation Pitch with `"Copied to Clipboard ✓"` feedback.
- **History Grid (`HistoryPanel`):** Responsive 1/2/3-column grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) of saved checks persisted in `localStorage` (`mandi_sathi_history`).
- **Touch Targets:** Minimum `48px` (`min-h-[48px]`) height on all interactive buttons, pills, inputs, and selects with zero horizontal page scrolling (`overflow-x-hidden`).

## 2. Color Palette
High outdoor sunlight contrast without generic purple or blue gradients:

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| Background | Warm Wheat Cream | `#FAF8F5` | Main portal canvas |
| Ticker Strip | Warm Oat | `#F3EFEA` | Compact horizontal MSP ticker bar |
| Surface / Cards | Crisp Off-White | `#FFFFFF` | Analyzer form, decision canvas, history cards |
| Borders | Subtle Stone | `#E7E5E4` | Card outlines, input borders, dividers |
| Primary Brand / Action | Deep Forest Green | `#14532D` | Navbar, Hero strip, active pills, `SELL NOW` header |
| Secondary / Accent | Mustard Harvest Gold | `#D97706` | Active demo pill, MSP badge, copy pitch CTA |
| Primary Text | Charcoal | `#1C1917` | Headings, financial numerals, primary copy |
| Secondary Text | Muted Earth | `#57534E` | Section labels, subtitles, metadata |
| Verdict: `SELL NOW` | Deep Emerald | `#14532D` | Decision header band & safe status |
| Verdict: `DRY & HOLD` | Warm Amber | `#B45309` | Decision header band & drying warning |
| Verdict: `COLD STORAGE` | Slate Teal | `#0F766E` | Decision header band & cold-chain alert |
| Risk Meter: High | Alert Red | `#B91C1C` | High spoilage risk indicator |

## 3. Smooth Micro-Interactions & Low-Data Mode
- **Transitions:** Active crop/moisture pills, preset buttons, card states, and copy confirmation use `transition-all duration-200 ease-out`.
- **Low-Data Mode Toggle:** Persisted in `localStorage` (`mandi_sathi_low_data`), applies `.low-data` to disable all animations, transitions, box shadows, and gradients while hiding decorative icons and preserving flat high-contrast borders for entry-level Android phones.

## 4. Language Policy
- Strict **English UI, labels, badges, API responses, and AI outputs** throughout.

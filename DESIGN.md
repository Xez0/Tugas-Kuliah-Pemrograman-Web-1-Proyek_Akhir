# DESIGN.md - RestoDecide 72: Sistem Simulasi Keputusan Restoran
*Proyek Akhir Pemrograman Web 1 (Soal Undian 07) — NIM 241011402572 (Hadi Sulaiman)*

---

## 1. Design Read & Subject Grounding (antislop Part 3 & frontend-design)
Reading this as: **Artisanal Culinary & Restaurant Operations Command System** for executive chefs, kitchen managers, and academic evaluators.
- **Subject Matter:** Restaurant kitchen logistics, 7 bulk commodities (sirloin beef, chicken fillet, seafood, rice/noodles, organic vegetables, core spices, cream/oil), 12 heritage Nusantara & western recipes (`MN-072` s.d. `MN-083`), sudden order cancellation/rescheduling (`A mod 3 = 2`), service speed optimization (`B mod 3 = 1`), 25% tighter cooking deadline (`C mod 3 = 2`), and decision score ranking (`D mod 2 = 0`).
- **Aesthetic Direction:** Warm Culinary Executive & Editorial Kitchen Ledger. Replacing cold, sterile generic AI SaaS templates with a tangible, warm restaurant atmosphere: French linen canvas, crisp porcelain plates, saffron flame accents, deep bistro charcoal ink, and artisanal kitchen typography.

## 2. Liveliness Dials
- **ENERGY:** `2` (Balanced, high-clarity operational command center with culinary warmth)
- **RHYTHM:** `2` (Structured operational sheets with telemetry KPI cards, recipe grids, precision SVG inventory gauges, and comparative alternative matrices)
- **MOTION:** `1` (Purposeful state transitions: hover, active tab, focus rings, theme flip; zero decorative endless looping pulses or float animations)

## 3. Calibrated Color Palette & Semantic Roles
- `--ground: #f7f5f0` (Light: Warm linen/travertine ground; Dark: `#121315` deep bistro slate)
- `--surface: #ffffff` (Light: Crisp porcelain white sheet; Dark: `#1a1c20` cast iron card)
- `--raised: #f0ece3` (Light: Warm oat / tone-stepped well; Dark: `#22252a` secondary well)
- `--active: #e6dfd3` (Light: Warm navigation active pill; Dark: `#2d3138`)
- `--border: #e8e4dc` (Light: Tactile quiet panel border; Dark: `#2a2d34`)
- `--rule: #efebe4` (Table and item divider line)
- `--control: #cbcaa6` (Border on inputs, selects, and outline controls)
- `--text: #18191c` (Primary deep espresso ink, 16.8:1 contrast on white; Dark: `#f4f3ef` warm milk)
- `--muted: #54514c` (Secondary descriptions and unit labels, 6.5:1 contrast; Dark: `#a8a49c`)
- `--faint: #6c6861` (Meta notes, formulas, timestamps, 5.0:1 contrast; Dark: `#88847c`)
- `--accent: #c25e2e` (Saffron Flame / Artisan Copper — primary CTA, active tab line, focus indicator; Dark: `#e07a3c`)
- `--positive: #1c734e` (Sage Kitchen Green — fulfilled order, budget surplus, optimal status; Dark: `#34a872`)
- `--negative: #c22934` (Burgundy Crimson — ingredient deficit, deadline breach, invalid input; Dark: `#e6515c`)
- `--warning: #9a5600` (Spiced Turmeric — order reschedule, near-capacity alert; Dark: `#e09b2d`)
- `--pill-pos-bg: #e6f4ea` / `--pill-pos-ink: #135237`
- `--pill-neg-bg: #fde8e8` / `--pill-neg-ink: #82181f`
- `--pill-warn-bg: #fef3c7` / `--pill-warn-ink: #854d0e`

## 4. Typography Hierarchy
- **Headline & Branding Face:** `Plus Jakarta Sans` (weights 600, 700, 800) with tight tracking (`-0.02em`) for editorial presence and clear authority.
- **Reading & Form Face:** `IBM Plex Sans` (weights 400, 500, 600) for crystal-clear readability and comfortable scanning.
- **Data & Numerical Face:** `IBM Plex Mono` applied to all `<code>`, numbers, IDs (`MN-072` s.d. `MN-083`), NIM (`241011402572`), and modulo math with `font-variant-numeric: tabular-nums`.
- **Scale:**
  - Page `H1`: `28px` (desktop), `24px` (mobile), line-height 1.25, weight 700.
  - Section `H2`: `18px`, line-height 1.3, weight 600.
  - Sub-heading `H3`: `15px`, line-height 1.4, weight 600.
  - Body copy: `14px`, line-height 1.55.
  - Micro / Meta: `12px`, line-height 1.4.

## 5. Decision Reasons (antislop R-31)
- **Why this color:** Warm linen and saffron copper reflect the real world of kitchen stoves, spices, and gastronomy, providing rich character without falling into the generic AI blue/purple gradient or sterile grey-box void.
- **Why this typography:** `Plus Jakarta Sans` delivers premium editorial character on headings, while `IBM Plex Sans/Mono` ensures recipe measurements (gram, ml, Rupiah) align in tabular columns.
- **Why this layout:** Left sidebar (`E mod 2 = 0`) ensures rapid access to all 7 required course pages, while the right work sheet presents dense culinary recipes, telemetry KPI strips, and resolution matrices.
- **Why remove arrows:** Generic `→` arrows on every nav link are a hallmark of AI slop (R-08). Removing them and using tasteful active indicators restores human design intentionality.
- **Why custom SVG charts:** Handcrafted SVG bar charts provide clear visual feedback on stock depletion and deficit warnings without clipping text or loading bloated third-party chart libraries.

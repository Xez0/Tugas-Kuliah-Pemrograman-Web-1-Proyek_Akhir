# DESIGN.md - RestoDecide 72 (Distilled Kitchen Ledger System)
*Proyek Akhir Pemrograman Web 1 (Soal Undian 07) — NIM 241011402572 (Hadi Sulaiman)*

## 1. Visual Direction & Distilled Principles
- **Mode:** Operate & Read (fast scannability, zero decorative clutter, flat section hierarchy without nested card wrappers).
- **Palette:**
  - `--ground`: `#f4f6f9` (cool porcelain slate sidebar canvas)
  - `--surface`: `#ffffff` (main content canvas)
  - `--raised`: `#f0f3f7` (KPI wells, table headers, subtle utility groups)
  - `--border` / `--rule`: `#d7dee8` / `#e6ebf2`
  - `--text` / `--muted`: `#12151a` / `#4b5260`
  - `--accent`: `#a6481d` (Saffron Copper for active states and primary CTAs)
  - Semantic states: Positive `#156644` (`#eaf5ee`), Negative `#b5222d` (`#fdebee`), Warning `#8f4f00` (`#fef4e2`).
- **Typography:** Single UI family `Onest` paired with `IBM Plex Mono` for tabular codes, prices, and NIM calculations.
- **Native First (`/ponytail` + `modern-web-guidance`):** Native `<progress>` bars replace custom SVGs, `:user-invalid` handles post-interaction validation, `<details>` manages custom recipe input, and `.table-wrap[tabindex="0"][role="region"]` keeps wide tables keyboard-scrollable.

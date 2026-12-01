# DESIGN.md - RestoDecide 72 (Distilled Kitchen Ledger System)

_Proyek Akhir Pemrograman Web 1 (Soal Undian 07) — NIM 241011402572 (Hadi Sulaiman)_

## 1. Visual Direction & Distilled Principles

- **Mode:** Operate & Read (fast scannability, zero decorative clutter, flat section hierarchy without nested card wrappers).
- **Palette:**
  - `--ground`: `#f5f6f8` (cool slate sidebar canvas)
  - `--surface`: `#ffffff` (main content canvas)
  - `--raised`: `#f0f2f5` (subtle utility headers & groups)
  - `--border` / `--rule`: `#dce1e8` / `#eaedf2`
  - `--text` / `--muted`: `#14171c` / `#505764`
  - `--accent`: `#a6481d` (Saffron Copper for active states and primary CTAs)
  - Semantic states: Positive `#156644` (`#eaf5ee`), Negative `#b5222d` (`#fdebee`), Warning `#8f4f00` (`#fef4e2`).
- **Typography:** Single UI family `Onest` paired with `IBM Plex Mono` for tabular codes, prices, and NIM calculations.
- **Native First & Responsive (`modern-web-guidance` + `/ponytail`):** Fluid `clamp()` headings, `100dvh` layout, sticky left sidebar (`>960px`, `E mod 2 = 0`) collapsing cleanly to a top bar with native `popover="auto"` navigation (`<=960px`), `@container` `.table-stackable` & `.table-menu-sim` cards on narrow containers, `:user-invalid` post-interaction validation, `<details>` for secondary panels, and `.table-wrap[tabindex="0"][role="region"]` keeping wide tables keyboard-accessible.

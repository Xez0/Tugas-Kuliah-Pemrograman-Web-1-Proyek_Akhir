# DESIGN.md - RestoDecide 72 (Dapur Nusantara 72)

_Proyek Akhir Pemrograman Web 1 (Soal Undian 07) — NIM 241011402572 (Hadi Sulaiman)_

## 1. Visual Direction & Distilled Principles

- **Mode:** Operate & Read (fast scannability across laptop/PC monitors up to `1180px` content width and compact viewports without decorative clutter).
- **Palette:**
  - `--ground`: `#f5f6f8` (cool slate sidebar canvas)
  - `--surface`: `#ffffff` (main content canvas)
  - `--raised`: `#f0f2f5` (subtle utility headers & groups)
  - `--border` / `--rule`: `#dce1e8` / `#eaedf2`
  - `--text` / `--muted`: `#14171c` / `#505764`
  - `--accent`: `#a6481d` (Saffron Copper for active states and primary CTAs)
  - Semantic states: Positive `#156644` (`#eaf5ee`), Negative `#b5222d` (`#fdebee`), Warning `#8f4f00` (`#fef4e2`).
- **Typography:** Single UI family `Onest` (`clamp(14.5px, 14px + 0.12vw, 15.5px)`) paired with `IBM Plex Mono` for tabular codes, prices, capacity counts, and NIM calculations.
- **Native First & Responsive (`modern-web-guidance` + `/ponytail`):** Fluid `1180px` desktop/laptop canvas with `232px` sticky left sidebar (`>960px`, `E mod 2 = 0`), collapsing cleanly to a top bar with native `popover="auto"` navigation (`<=960px`), `@container` `.table-stackable` & `.table-menu-sim` cards on narrow containers, `:user-invalid` post-interaction validation, `<details>` for custom recipe editing, and `.table-wrap[tabindex="0"][role="region"]` keeping tables keyboard-accessible.

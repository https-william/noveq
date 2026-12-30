# NOVEQ Design System (`DESIGN.md`)

Single source of truth for **NOVEQ** — handcrafted Nigerian leather slippers for women, men, and couples (`noveq.com.ng`).

## 1. Dual-Surface Architecture

| Surface | Polarity & Theme | Primary Typography | Purpose |
| --- | --- | --- | --- |
| **Storefront (`/`, `/shop`, `/story`, `/bag`, `/checkout`)** | Warm gallery paper (`#F7F6F3`), matte box black (`#111110`), sharp `0px` edges | `Instrument Serif` / `Newsreader` display + `Inter` body + `tabular-nums` on prices | Calm editorial lookbook; product photography leads, zero clutter |
| **Operations Desk (`/admin`)** | Architectural stone daylight (`.studio-theme`: `#EEF0F3` canvas, `#FFFFFF` cards, `12px` panels, `9px` buttons, `1px` hairlines) | `Inter` UI + monospace `tabular-nums` on prices, order IDs, stock, and counts | Fast, calm, single-layer operational precision (Operate mode) |

## 2. Core Tokens (`src/app/globals.css`)

### Brand & Leather Palette
- `--bone` / `--surface-canvas` (storefront): `#F7F6F3`
- `--ink-black` / `--ink-primary`: `#111110`
- `--ink-secondary`: `#2A1B15` (espresso)
- `--ink-muted`: `#524B45` (**8.4:1** on `#FFFFFF`, **7.3:1** on `#EEF0F3`)
- `--ink-faint`: `#655E57` (**6.5:1** on `#FFFFFF`, **5.6:1** on `#EEF0F3`)
- `--cat-flats`: `#111110`
- `--cat-platforms`: `#8F522B` (cognac)
- `--cat-men`: `#524B45`
- `--cat-couples`: `#5A2028` (burgundy)

### Admin Stone Tokens (`.studio-theme`)
- `--surface-canvas`: `#EEF0F3`
- `--surface-elevated`: `#FFFFFF`
- `--surface-raised`: `#F7F8FA`
- `--surface-toolbar`: `#FAFBFC`
- `--hairline`: `rgba(17, 17, 16, 0.14)`
- `--hairline-strong`: `rgba(17, 17, 16, 0.24)`

### Semantic Severity Ramp
- Neutral: `#544942`
- Low / Healthy: `#166534`
- Medium / Attention: `#9A5B13`
- High: `#B45309`
- Critical / Error: `#7F1D1D`

### Named z-index Ladder
`--z-nav: 30` < `--z-dropdown: 40` < `--z-modal: 50` < `--z-toast: 60`

## 3. Anti-Slop & Craft Rules
1. **Uppercase `NOVEQ`** everywhere (wordmark, packaging, email headers, metadata).
2. **No `transition-all`** — animate explicit GPU properties (`transform`, `opacity`, `background-color`, `color`, `border-color`).
3. **No eyebrows or middot strings** in UI copy; use sentence-case labels and plain-English descriptions.
4. **No nested bordered boxes** inside `/admin` split panes — separate inner groups with `--surface-raised` tone and spacing.
5. **One primary action per viewport** — avoid duplicating `Log Sale` or checkout buttons on the same screen.
6. **Zero external logo `<img>` tags in email** — use pure HTML/CSS serif `NOVEQ` wordmark (`renderEmailWordmarkHtml()`).
7. **Mobile-native floor**: `viewport-fit=cover`, `100svh` on hero, `16px` minimum input text on coarse pointers, `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`.

## 4. Product Pricing Standard
- Flats: **₦22,000** (`EU 34–44`)
- Platforms: **₦25,000** (`EU 34–44`)
- Men: **₦27,000** (`EU 40–46`)
- Couples Sets: **₦45,000** (dual `Her size` + `His size` selector)

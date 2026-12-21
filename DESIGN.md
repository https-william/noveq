# NOVEQ Design System (`DESIGN.md`)

Single authoritative visual and token contract for the NOVEQ storefront (`src/`). Reconciles `src/config/tokens.ts` and `src/app/globals.css`.

## 1. Colour Palette (Warm Editorial Bone & Espresso)

| Token | Value | Role |
| :--- | :--- | :--- |
| `--noveq-black` / `--ink-black` | `#111111` | Primary ink on light surfaces, dark footer ground, solid primary CTAs |
| `--noveq-charcoal` | `#1c1c1c` | Secondary dark surface, dark hairline dividers |
| `--noveq-ivory` | `#f4f3ef` | Primary mark and copy on dark surfaces |
| `--noveq-sand` | `#cecbbe` | Muted metadata and subtle borders on dark surfaces |
| `--noveq-brass` | `#b89b72` | Restrained champagne brass accent |
| `--espresso` | `#2A1B15` | Hover/active state for primary dark buttons, secondary warm ink |
| `--cocoa` | `#5B4033` | Eyebrow labels, hairlines (`<= 14%` opacity on light), light focus ring |
| `--bone` | `#F4F1EA` | Primary light page canvas |
| `--warm-white` | `#FAF8F4` | Tonal alternating section surface (subtle lift over `--bone`) |
| `--muted-taupe` | `#544942` | Secondary copy on light surfaces (WCAG AA compliant) |
| `--muted-taupe-on-dark` | `#D0C6BD` | Secondary copy on dark surfaces |
| `--oxblood` | `#5A2028` | Rare editorial/validation accent only |

**Forbidden:** Raw Tailwind zinc/gray borders (`border-zinc-900`), uncalibrated hexes (`#F4F0E8`, `#0A0A0A`), pure white `#FFFFFF` page bleach, or dark opaque island cards (`bg-espresso` / `bg-[#111111]`) floating inside light `--bone` pages.

## 2. Typography (Single Editorial Voice)

- **Display / Headings / Wordmark:** `font-editorial` (`Newsreader`, weight `400`, normal/italic) — **one single serif voice** across hero, section headings, product titles, and proof blocks. (Do **not** mix `font-rayleigh` into storefront sections.)
- **UI Labels / Eyebrows / CTAs:** `font-sans` (`Inter`), uppercase, `10px–11px`, `tracking-[0.18em]` to `tracking-[0.22em]`, `font-medium`.
- **Body Copy:** `font-sans` (`Inter`), `15px–16px`, `leading-[1.65]`, max readable width `max-w-xl`.
- **Prices & Counts:** `tabular-nums` on every `₦` price, stock count, and cart badge.
- **Forbidden:** `font-mono` in consumer-facing storytelling or product cards.

## 3. Architectural Geometry & Elevation

- **Border Radius:** Sharp `0px` (`rounded-none`) to subtle `2px` (`rounded-[2px]`) on cards, buttons, image stages, variation bars, and editorial frames. Avoid bubbly `rounded-full` pill CTAs and `rounded-2xl` outer card trays. (Circular `rounded-full` is reserved strictly for tiny `8–16px` colour swatches/dots.)
- **Elevation:** Flat. Zero `shadow-apple-*` / outer drop shadows on cards or media frames. Separation comes from **`1px` hairline dividers** (`border-cocoa/14`, `border-r`, `border-b`) and alternating `--bone` / `--warm-white` bands.

## 4. Layout & Rhythm

- **Header:** Single-row `<= 68px` (`h-16`) bar. On `/` hero above the fold (`y <= 60px`), overlays transparently with `0px` opaque slab and ivory ink. Transitions cleanly to solid `--bone` with dark `--ink-black` ink and hairline bottom rule on scroll or on interior routes (`/shop`, `/shop/[slug]`, `/story`, `/journal`, `/care`, `/contact`, `/policies`). Maximum 6 controls total.
- **Hero:** `~80–84svh` (`720–760px` on `1440×900`) so the next band peeks above the fold. Headline + concise sentence (zero orphan last word) + single hairline-underlined uppercase text CTA.
- **Product Grids:** Column count **matches live product count** (`2` products = `grid-cols-1 md:grid-cols-2`, never a 3-col grid with a blank slot). Full-width hairline-divided cells, harmonized ground tone, `>= 40%` breathing room where studio shots allow.
- **Storytelling:** Edge-to-edge 50/50 photo/text splits or macro craft bands. Zero nested double-bordered text boxes.
- **PDP:** Asymmetric `~60/40` split. Unframed stacked photos on left (no double-padded outer tray); crisp title, material line, price, description, rectangular shade/size selectors, single `0px` solid `#111111` primary CTA (`>= 48px`), quiet delivery line, tonal advisor bar on right.

## 5. Accessibility, Motion & Truthfulness

- **Focus Rings:** Light backgrounds use default dark `--cocoa` outline (`:focus-visible`). Use `.focus-dark` (ivory outline) **exclusively** inside dark `#111111` / hero photo overlays.
- **Transitions:** Explicit properties only (e.g. `transition-[color,background-color,border-color,opacity,transform]`). **Zero `transition-all`.**
- **Copy Truth:** Zero em-dashes in UI copy. Never hardcode stale style counts (`2 of 4`), seasonal banners past cutoff, or unverified inclusions. Real brand assets (matte black embossed box, repeating tissue, woven black footbed label, gold heart hardware) are verified from studio photography.

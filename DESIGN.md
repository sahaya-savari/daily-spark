# DESIGN.md - Daily Spark Design System & Architecture

## 1. Principles
- **Warm Editorial Minimalism (Siftix / Tuya Language)**: Calm warm stone canvas (`#F3F2EE`), crisp elevated white cards (`#FFFFFF`), deep charcoal ink (`#1A1A1A`), and purposeful orange (`#F97316`) and green (`#16A34A`) status accents. Clean dark counterpart (`#121210` / `#1B1B18`) available in Appearance and the website header.
- **100% Offline & Local Sovereignty**: Zero accounts, zero telemetry, no CDN font requests. `Plus Jakarta Sans` is bundled locally in `src/assets/fonts/`.
- **Thumb-First Tactile Rhythm**: Floating pill navigation bar (`60px` height, 4 tabs) paired with a separate `60x60` circular charcoal `+` FAB, and `3px` vertical left status bars on habit cards.

## 2. Color Tokens
| Token | Warm Light (Default) | Clean Dark | Role |
| :--- | :--- | :--- | :--- |
| `--canvas` / `--background` | `#F3F2EE` | `#121210` | Primary page canvas |
| `--surface` / `--card` | `#FFFFFF` | `#1B1B18` | Elevated cards, floating nav pill, sheets |
| `--surface-soft` / `--surface-2` | `#F8F7F4` | `#23231F` | Inputs, secondary containers, recessed trays |
| `--surface-muted` | `#EAE8E3` | `#2C2C27` | Inactive chart dots, progress tracks |
| `--ink` / `--foreground` | `#1A1A1A` | `#F5F4F0` | Primary text, primary pill buttons, `+` FAB |
| `--ink-secondary` | `#5C5B57` | `#C2C0B8` | Body copy, secondary descriptions |
| `--faint` | `#8C8B86` | `#8E8D85` | Captions, metadata, inactive icons |
| `--border` | `#E5E3DD` | `#2E2E29` | Subtle hairline borders |
| `--orange` / `--ember` | `#F97316` | `#F97316` | Active progress bars, streak accents, focus highlights |
| `--green` / `--green-bright` | `#16A34A` / `#22C55E` | `#22C55E` / `#4ADE80` | Completed state, positive trend pills |
| `--blue` | `#2563EB` | `#60A5FA` | Secondary informational icon badges |
| `--danger` | `#DC2626` | `#F87171` | Destructive actions and warnings |

## 3. Typography Hierarchy
- **Display & UI Body**: `Plus Jakarta Sans` (400-700, locally bundled at `src/assets/fonts/plus-jakarta-sans-latin.woff2`), tight negative tracking (`-0.025em` to `-0.035em` on headings).
- **Fallback Sans**: `Inter` (locally bundled).
- **Numeric / Code Readouts**: `JetBrains Mono` (tabular-nums) reserved for PIN codes, keyboard shortcuts, and counters.

## 4. Spacing, Radii & Elevation
- **Radius**: `22px` cards, `18px` habit/row cards, `14px` buttons & icon tiles, `999px` pill nav/badges/CTAs, `28px` dialogs/sheets.
- **Shadows**: Soft ambient card shadow (`0 6px 18px rgba(26, 26, 26, 0.04)`) and floating nav shadow (`0 10px 28px rgba(26, 26, 26, 0.09)`). Zero heavy backdrop-blur glassmorphism on cards.

## 5. Signature Components & Motion
- **Charts (`src/components/charts/`)**:
  - `DotMatrixChart`: 7-row rounded-square SVG dot matrix with floating green trend badge.
  - `MiniTrendChart`: Rounded vertical bars with smooth `#F97316` cubic Bezier trend line and day-number labels.
- **React Bits Animations (`src/components/reactbits/`)**:
  - `BlurText`, `ShinyText`, `SpotlightCard`, `Magnet`, `ClickSpark` (demand-driven RAF for 0% idle CPU), `CountUp`.
- **3D Web Experience (`src/components/landing/`)**:
  - `Tilt3DCard`: GPU-accelerated pointer-tracking 3D tilt container.
  - `Habit3DMatrix`: Interactive 28-day pure CSS 3D isometric habit cube matrix (zero WebGL bundle overhead).
- **Security Headers (`public/_headers`)**: PWA-safe OWASP response headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`, `CSP`) for Cloudflare Pages / Netlify hosts.
- **Android System Bars**: `capacitor.config.ts` sets `plugins.SystemBars.style = 'LIGHT'`, paired with `#F3F2EE` splash/status/navigation backgrounds and `windowLightStatusBar` in `android/app/src/main/res/values/styles.xml`.

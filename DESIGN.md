# DESIGN.md: Alt-Rock Editorial Portfolio System

Design Read: Reading this as a personal Computerized Accounting & ERP portfolio for internship recruiters and peers, in an anti-mainstream Alt-Rock / Pop-Punk / Dark-Pop editorial zine and vinyl liner-notes language (Paramore, My Chemical Romance, The Neighbourhood, Pierce The Veil, Chase Atlantic), dial ENERGY 3 / RHYTHM 3 / MOTION 2 (`DESIGN_VARIANCE: 9`, `MOTION_INTENSITY: 6`, `VISUAL_DENSITY: 4`).

## 1. Visual Identity & Core Motif
- **Identity Motif:** Vinyl Liner Notes (`SIDE A // 01..05`), Backstage Concert Ticket Stubs for achievements, and a Darkroom Contact Sheet for photography.
- **One-Line Reasons (R-31):**
  - *Color:* Pitch-void `#070709` paired with bone-white `#F2F0EB`, bruised-plum `#17131D`, and dried crimson `#F05252`/`#B81D24` captures nocturnal dark-pop and post-hardcore liner notes while keeping text >= 5.4:1 contrast.
  - *Typography:* `Syne` display headlines deliver jagged concert-poster presence, `Plus Jakarta Sans` keeps long-form accounting copy legible for HRD, and `JetBrains Mono` frames catalog indices (`A1`, `TKT-01`, `01A`).
  - *Shape:* Locked `2px` sharp geometry (`rounded-[2px]`) across cards, buttons, inputs, and badges evokes printed zines and vinyl sleeves; only the spinning turntable vinyl disc is circular.
  - *Texture:* Subtle `0.038` SVG film grain overlay mirrors analog vinyl jacket stock without obscuring text.
  - *Motion:* A single kinetic marquee tape strip on the overview page, restrained reveal transitions, grayscale-to-color hover on photography, and a spinning vinyl disc strictly coupled to audio playback state (zero endless idle loops, zero blurred fog orbs).

## 2. WCAG-Verified Palette & Theme Presets
- **Core Neutrals:**
  - `--bg-void`: `#070709`
  - `--bg-surface`: `#111114`
  - `--text-primary`: `#F2F0EB` (17.67:1 on Void, 16.55:1 on Surface)
  - `--text-muted`: `#A8A6AE` (8.37:1 on Void, 7.84:1 on Surface)
  - `--border-subtle`: `#2B2933`
  - `--border-interactive`: `#5E5B66` (3.03:1 on Void, WCAG 1.4.11 PASS)
- **Preset 1 (`crimson`, default): Crimson Liner Notes**
  - `--bg-plum`: `#17131D`, `--accent`: `#F05252` (5.78:1 on Void, 5.42:1 on Surface), `--accent-solid`: `#B81D24` with `--accent-fg`: `#FFFFFF` (6.48:1).
- **Preset 2 (`violet`): After Hours Violet**
  - `--bg-plum`: `#14101D`, `--accent`: `#B794F4` (8.20:1 on Void, 7.68:1 on Surface), `--accent-solid`: `#6D28D9` with `--accent-fg`: `#FFFFFF` (7.10:1).
- **Preset 3 (`noir`): Wiped Out Monochrome**
  - `--bg-plum`: `#141416`, `--accent`: `#F2F0EB` (17.67:1), `--accent-solid`: `#F2F0EB` with `--accent-fg`: `#070709` (17.67:1).

## 3. Hard Quality Locks
- Zero em dashes (`—`) in UI copy or code strings.
- Zero blurred radial orbs or decorative pulsing status dots.
- Minimum `44x44px` interactive tap targets, explicit `:focus-visible` outlines (`2px solid var(--accent)`), and full `prefers-reduced-motion` support.
- Single consistent primary CTA label (`Send a Message`) across nav, hero, and banners.

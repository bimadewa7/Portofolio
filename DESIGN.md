# DESIGN.md: Scott Pilgrim Split-LP & Alt-Rock Editorial Portfolio

Design Read: Reading this as a personal Computerized Accounting & ERP portfolio for internship recruiters and peers, in an anti-mainstream Scott Pilgrim graphic-novel and Alt-Rock / Pop-Punk / Dark-Pop Split-LP language (Paramore, My Chemical Romance, The Neighbourhood, Pierce The Veil, Chase Atlantic), dial ENERGY 3 / RHYTHM 3 / MOTION 2 (`DESIGN_VARIANCE: 9`, `MOTION_INTENSITY: 6`, `VISUAL_DENSITY: 4`).

## 1. Visual Identity & Core Motif
- **Split-LP Format:** Side A (`01 Bio`, `02 Expertise`, `03 Track Record`) leads with Crimson Red + Smoky Violet duotone shadows/accents; Side B (`04 Gallery`, `05 Contact`) flips to Smoky Violet primary + Crimson Red duotone shadows/accents.
- **Scott Pilgrim Visual FX (Visual-Only):**
  - Hard offset comic panel & arcade button shadows (`4px 4px 0` / `5px 5px 0`) with tactile press-in (`translate(3px, 3px)`).
  - Contextual Comic Pop callout bursts (`POW!`, `COPIED!`, `SPIN!`, `SNAP!`, `FLICK!`, `SENT!`) on button clicks.
  - Diagonal Stage Wipe SPA transitions (`STAGE 02 // EXPERTISE`, etc.).
  - Subtle Comic Halftone corner dot patterns masked cleanly away from center copy.
  - Character Intro hero card (`LVL 05 // ACCOUNTING STUDENT`) on Overview.
- **Interactive Gallery:** Swipeable infinite-loop Album Stack synchronized with a looping 35mm Film Roll that pauses on press/hold or hover.

## 2. WCAG-Verified Palette & Theme Presets
- **Core Neutrals:** `--bg-void: #070709`, `--bg-surface: #111114`, `--text-primary: #F2F0EB` (17.67:1), `--text-muted: #A8A6AE` (8.37:1), `--border-subtle: #2B2933`, `--border-interactive: #5E5B66` (3.03:1 WCAG 1.4.11 PASS).
- **Default Preset (`split-duotone`): Split-LP Duotone**
  - Side A: `--accent: #F05252` (5.78:1), `--accent-solid: #B81D24` with `#FFFFFF` (6.48:1), `--accent-alt: #B794F4`, `--accent-alt-solid: #6D28D9`, `--bg-plum: #17131D`.
  - Side B: `--accent: #B794F4` (8.20:1), `--accent-solid: #6D28D9` with `#FFFFFF` (7.10:1), `--accent-alt: #F05252`, `--accent-alt-solid: #B81D24`, `--bg-plum: #151021`.
- **Additional Presets:** `crimson` (Crimson Liner Notes), `violet` (After Hours Violet), `noir` (Wiped Out Monochrome).

## 3. Hard Quality Locks
- Zero em dashes in UI copy or code strings.
- Zero blurred radial orbs or decorative pulsing status dots.
- Minimum `44x44px` interactive tap targets, explicit `:focus-visible` outlines (`2px solid var(--accent)`), and full `prefers-reduced-motion` support.
- Single consistent primary CTA label (`Send a Message`).

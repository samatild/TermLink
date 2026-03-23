# Fallout Terminal Homepage — Copilot Instructions

## Project Overview

A personal homepage styled as a retro Fallout terminal from the wasteland. The site features a fully interactive terminal emulator and a Fallout-themed navigation menu below it.

**Live at:** `http://localhost:3000` (dev) or deployed to Vercel
**Stack:** Next.js 16 (App Router), TypeScript, CSS Modules

---

## Design Language

### Aesthetic
Fallout 1/2 terminal aesthetic meets modern web — a CRT monitor display with phosphor glow, scanlines, curvature, and glitch effects. Think: you're sitting in front of a dusty CRT in a post-apocalyptic bunker.

### Color Palette
| Token | Value | Usage |
|-------|-------|-------|
| `--green` | `#00ff41` | Primary terminal text (Fallout pip-boy green) |
| `--green-dim` | `#00cc33` | Secondary/muted text |
| `--green-glow` | `rgba(0, 255, 65, 0.6)` | Text glow halos |
| `--bg-dark` | `#0a0a0a` | Screen background |
| `--bg-bezel` | `#1a1a1a` | Monitor bezel |
| `--amber` | `#ffb000` | Warnings, highlights (sparingly) |

### Typography
- **Primary:** VT323 (Google Fonts) — retro terminal feel
- **Fallback:** 'Share Tech Mono', 'Courier New', monospace
- **Size scale:** 14px base, 16px terminal, 12px labels, 10px ASCII art

### CRT Effects (CSS)
The terminal has multiple layered effects:
1. **Scanlines** — repeating linear gradient overlay
2. **Scanline sweep** — single animated line moving down screen (8s loop)
3. **Flicker** — subtle opacity oscillation (0.15s loop)
4. **Phosphor glow** — multi-layered `text-shadow` on all text
5. **Vignette** — radial gradient darkening corners
6. **Screen curvature** — `perspective(1000px) rotateX(1deg)` on wrapper
7. **Noise/grain** — SVG `feTurbulence` filter animated via CSS
8. **Glitch** — occasional `hue-rotate` + `skewX` on header (CSS keyframes)
9. **Screen reflection** — subtle linear gradient sheen overlay
10. **Power-on** — screen expands from center on load

---

## Component Inventory

### `Terminal.tsx` (`src/components/Terminal.tsx`)
The main interactive terminal emulator.

**States:**
- Boot sequence (pre-rendered in HTML — visible immediately, no JS required)
- Ready (input focused, cursor blinking)
- Output lines (scrollable, auto-scrolls to bottom)

**Virtual file system** (defined in-component):
```
readme.txt   — Welcome message + system notice
about.txt    — Sam's bio (edit this!)
contact.txt  — Email, GitHub, LinkedIn links
projects.txt — List of projects with status
secrets.txt  — "ACCESS DENIED" Easter egg
```

**Supported commands:**
```
help        — Show command list
whoami      — Returns "guest@robco-net"
ls          — List files (-la for long format)
cat <file>  — Read a file
clear       — Clear terminal output
date        — Current datetime
echo <text> — Print text
pwd         — Returns "/home/guest"
uname       — System info (-a for full)
history     — (not yet implemented)
neofetch    — ASCII art system info
```

**Implementation notes:**
- `'use client'` directive required
- `outputIdRef` starts at 18 (matches pre-rendered lines in INITIAL_LINES)
- Commands are case-insensitive
- Output lines use `type`: `'input' | 'output' | 'system' | 'error'`

### `Terminal.module.css` (`src/components/Terminal.module.css`)
All CSS for the terminal component. Uses CSS Modules with fallback class names.

Key class structure:
```
.terminalWrapper      — outer bezel + power LED
.screenContainer      — CRT screen (curvature, vignette, noise)
.scanlines            — static scanlines overlay
.scanlineMove         — animated scanline sweep
.flicker              — flicker animation
.glitch               — header glitch animation
.terminalHeader       — title bar with window dots
.terminalBody         — scrollable output area
.outputLine           — individual line (input/output/system/error variants)
.promptLine           — input row with prompt + cursor
.commandInput         — hidden-ish input (transparent bg, styled caret)
.cursor               — blinking block cursor
.powerLed             — power LED indicator
```

### `IconSection.tsx` (`src/components/IconSection.tsx`)
Fallout-themed navigation menu below the terminal.

**Appearance:** `╔══╗` box with numbered menu items `[1]` through `[5]`
**Items:** About, Projects, Contact, LinkedIn, GitHub
**Behavior:** External links open in new tab; internal links use `#` anchors
**Hover:** `>>>` arrows animate, row glows

### `page.tsx` (`src/app/page.tsx`)
Main page — renders `<Terminal />` and `<IconSection />`

### `layout.tsx` (`src/app/layout.tsx`)
Root layout. Imports Google Fonts (VT323, Share Tech Mono). Sets page metadata/title.

### `globals.css` (`src/app/globals.css`)
Global resets, font stack, scrollbar styling, and CSS custom properties (design tokens).

---

## Development

### Commands
```bash
npm run dev      # Development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Production server (after build)
```

### Adding New Terminal Commands
1. Add the command handler in `Terminal.tsx`'s `executeCommand()` switch
2. Add help text in the `help` case if it's user-facing
3. Optionally add a virtual file for `cat` access

### Adding New Navigation Items
1. Add item to the `links` array in `IconSection.tsx`
2. Update the box-drawing characters to accommodate more/fewer items

### Customizing Content
| What | Where |
|------|-------|
| Bio / about text | `about.txt` in Terminal.tsx |
| Projects list | `projects.txt` in Terminal.tsx |
| Contact info | `contact.txt` in Terminal.tsx |
| Page title / meta | `layout.tsx` metadata |
| Color palette | `globals.css` CSS variables |

---

## File Structure
```
fallout-terminal/
├── .github/
│   └── copilot-instructions.md   ← You are here
├── src/
│   ├── app/
│   │   ├── globals.css           ← Design tokens, resets
│   │   ├── layout.tsx            ← Root layout, fonts
│   │   ├── page.tsx              ← Main page
│   │   └── page.module.css
│   └── components/
│       ├── Terminal.tsx           ← Terminal emulator
│       ├── Terminal.module.css    ← CRT effects
│       └── IconSection.tsx        ← Navigation menu
├── next.config.js
├── package.json
└── tsconfig.json
```

<div align="center">

# KINETIC — Architectural Performance Footwear

**An Apple-inspired luxury e-commerce showcase engineered with zero build steps, scroll-scrubbed choreography, and a full interactive storefront.**

[![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Design_Tokens-1572B6?style=flat-square&logo=css3&logoColor=white)](styles/tokens.css)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](js/app.js)
[![i18n](https://img.shields.io/badge/Language-EN_%7C_TR-B59B78?style=flat-square)](#key-features)
[![Zero Build](https://img.shields.io/badge/Build-Zero_Dependencies-1D1D1F?style=flat-square)](#local-preview)

[Screenshots](#-screenshots) · [Key Features](#-key-features) · [Collection](#-the-lineup) · [Architecture](#-project-architecture) · [Local Preview](#-local-preview)

</div>

---

## Screenshots

### Desktop Storefront — AERO-01 Carbon Hero
Studio alabaster (`#FBFBFD`), metallic display typography, live colorway switcher, and telemetry readouts.

![KINETIC Hero Desktop](docs/screenshots/hero-desktop.png)

<details open>
<summary><b>Interactive Engineering, Configurator, Shopping Bag & Mobile</b></summary>

| Anatomy of Propulsion (Interactive Hotspots) | Quick View Configurator |
| :---: | :---: |
| ![Anatomy of Propulsion](docs/screenshots/engineering-gallery.png) | ![Quick View Modal](docs/screenshots/quickview-modal.png) |

| Shopping Bag Drawer (`KINETIC10` Applied) | Mobile Storefront (`390×844`) |
| :---: | :---: |
| ![Shopping Bag Drawer](docs/screenshots/shopping-bag.png) | <img src="docs/screenshots/mobile-hero.png" alt="KINETIC Mobile Hero" width="240" /> |

</details>

---

## Key Features

- **Titanium & Obsidian Design System:** Zero-blue luxury palette (`#FBFBFD` alabaster studio, `#000000` obsidian cinema, `#B59B78` brushed warm titanium) powered by centralized CSS custom properties in [`styles/tokens.css`](styles/tokens.css), liquid-glass headers, and WCAG-verified contrast.
- **Scroll-Scrubbed Choreography:** Sticky `260vh` cinema narrative stage, scroll-progress sub-navigation hairline, interactive exploded propulsion diagram with hotspot layer switching (`01 Knit · 02 Carbon · 03 Bio-Rubber`), horizontal peeking gallery (*Take a closer look*), parallax Bento telemetry counters, and an obsidian keynote closing finale.
- **Full Client-Side Storefront (`localStorage`):**
  - Reactive state store (`kinetic_store_v1`) persisting bag items, promo code, and language preference.
  - **Quick View Configurator** with colorway swatches, EU size picker, and integrated **Size Guide** (`EU / US / UK / CM`).
  - **Slide-Over Shopping Bag** with live quantity controls, free express shipping threshold progress (`$250`), promo code **`KINETIC10`** (`10% off`), and simulated checkout flow.
  - **Category Filtering** (*All Models*, *Road Racing*, *Daily Tempo*, *Trail*) and **3-Slot Side-by-Side Comparison** table.
- **Instant Search & Flagship Booking:** Keyboard-accessible search modal (`⌘K` / `Ctrl+K`) and private gait-session booking modal for Zurich, Tokyo, New York, and Istanbul flagship labs.
- **Live Bilingual UI (`EN / TR`):** Instant client-side English and Turkish translation across navigation, product specs, modals, toasts, and checkout without page reloads.

---

## The Lineup

| Model | SKU | Category | Weight | Drop | Stack | Plate Geometry | Energy Return | Price |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- | :---: | :---: |
| **AERO-01 Carbon** | `KN-001` | Road Racing | `185 g` | `8 mm` | `38 / 30 mm` | Forked Aerospace Carbon (`1.4 mm`) | `88%` | `$240` |
| **STRIDE X** | `KN-024` | Daily Tempo | `198 g` | `8 mm` | `36 / 28 mm` | Nylon-Carbon Composite | `82%` | `$210` |
| **VORTEX LOW** | `KN-019` | Daily Tempo | `174 g` | `6 mm` | `31 / 25 mm` | Midfoot Shank | `84%` | `$195` |
| **MONOLITH TRAIL** | `KN-031` | Trail | `242 g` | `6 mm` | `35 / 29 mm` | Dual Rock-Shield Carbon | `80%` | `$260` |

### Keyboard Shortcuts & Promo Code

| Trigger | Action |
| :--- | :--- |
| `⌘K` / `Ctrl+K` | Open instant product search modal |
| `Esc` | Close active modal, bag drawer, or mobile menu |
| `Enter` / `Space` | Activate focused product, gallery, or fitting card |
| Promo: `KINETIC10` | Apply **10% discount** inside the shopping bag drawer |

---

## Project Architecture

```text
kinetic-sneaker/
├── index.html                  # Semantic single-page narrative & accessible modal/drawer shells
├── styles/
│   ├── tokens.css              # Color, typography, elevation, glass & motion design tokens
│   └── main.css                # Responsive layouts, sticky cinema stage, cards & overlays
├── js/
│   ├── app.js                  # Application bootstrap, event delegation & keyboard shortcuts
│   ├── data.js                 # Product catalog, engineering layers, stores, size guide & EN/TR copy
│   ├── store.js                # Reactive client state store with localStorage persistence
│   ├── ui.js                   # Dynamic DOM renderers, Quick View, Bag, Search, Compare & modals
│   └── scroll.js               # Scroll-scrubbed cinema stage, parallax & layer-stepping logic
├── assets/
│   └── images/                 # Studio photography (colorways, anatomy cutaway, flagship store)
└── docs/
    └── screenshots/            # Desktop & mobile README preview screenshots
```

---

## Local Preview

No Node.js, bundler, or build step is required. Serve the repository root with any static HTTP server:

```bash
git clone https://github.com/Ahmetdemirci17/kinetic-sneaker.git
cd kinetic-sneaker
python3 -m http.server 8080
```

Open **`http://localhost:8080`** in your browser.

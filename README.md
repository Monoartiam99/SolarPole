[![CI](https://github.com/Monoartiam99/SolarPole/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Monoartiam99/SolarPole/actions/workflows/ci.yml)

<div align="center">

<img src="frontend/public/assets/images/logo.png" alt="SolarPole logo" width="110" />

# ☀️ SolarPole

### AI-powered rooftop solar analysis for India

**Draw your roof on a satellite map, get an energy estimate, a 25-year financial projection and an AI solar consultant — before you spend a rupee.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-solarpole--in.vercel.app-F59E0B?style=for-the-badge&logo=vercel&logoColor=white)](https://solarpole-in.vercel.app/)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#-contributing)
[![Data: NASA POWER](https://img.shields.io/badge/Data-NASA%20POWER-0B3D91?logo=nasa&logoColor=white)](https://power.larc.nasa.gov/)
[![Made for India](https://img.shields.io/badge/Made%20for-India-138808)](https://solarpole-in.vercel.app/)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white)

[**Live Demo**](https://solarpole-in.vercel.app/) · [**Report a Bug**](../../issues) · [**Request a Feature**](../../issues) · [**Contribute**](#-contributing)

</div>

---

## 📖 Table of Contents

- [☀️ SolarPole](#️-solarpole)
    - [AI-powered rooftop solar analysis for India](#ai-powered-rooftop-solar-analysis-for-india)
  - [📖 Table of Contents](#-table-of-contents)
  - [🌍 Why SolarPole?](#-why-solarpole)
  - [✨ Features](#-features)
    - [🗺️ Roof \& site setup](#️-roof--site-setup)
    - [⚡ Energy \& weather](#-energy--weather)
    - [💰 Financial analysis](#-financial-analysis)
    - [🌱 Environmental impact](#-environmental-impact)
    - [🤖 AI consultant](#-ai-consultant)
    - [📄 Reports](#-reports)
    - [📷 Screenshots](#-screenshots)
    - [🌐 Languages](#-languages)
  - [⚙️ Calculation Model \& Assumptions](#️-calculation-model--assumptions)
  - [🛠️ Tech Stack](#️-tech-stack)
  - [📁 Project Structure](#-project-structure)
  - [🚀 Getting Started](#-getting-started)
    - [Prerequisites](#prerequisites)
    - [Option 1 — Run the full app locally (recommended)](#option-1--run-the-full-app-locally-recommended)
    - [Option 2 — Work on the landing page (React + Vite)](#option-2--work-on-the-landing-page-react--vite)
    - [Deploying to Vercel](#deploying-to-vercel)
  - [🔐 Configuration](#-configuration)
  - [🗺️ Roadmap](#️-roadmap)
  - [🤝 Contributing](#-contributing)
    - [Reporting bugs](#reporting-bugs)
  - [⚠️ Limitations \& Responsible Use](#️-limitations--responsible-use)
  - [📄 License](#-license)
  - [🙌 Acknowledgements](#-acknowledgements)

## 🌍 Why SolarPole?

India has some of the best solar resources in the world, but a homeowner who just wants to know *"Is rooftop solar worth it for my house?"* usually has to wait for an installer's site visit and quote.

SolarPole gives a **fast, free, data-backed first answer**. It combines satellite imagery of your actual roof, NASA irradiance data for your location, and transparent engineering and finance models, then lets an AI assistant explain the results in plain language.

> **Goal:** make preliminary rooftop-solar feasibility analysis simple, accessible and open for everyone in India.

## ✨ Features

### 🗺️ Roof & site setup
- **Satellite map** (Leaflet) with satellite, hybrid and street layers, restricted to India
- **Draw your roof** as a polygon, or **auto-detect building footprints** from OpenStreetMap and click to select them
- **Multi-building and multi-roof-section** support
- **Obstacle marking** (water tanks, stair-cases, etc.) so panels are not placed on them
- **Automatic panel layout** with rotation optimisation to fit as many panels as possible
- **Tilt control** with an optimal-tilt hint based on latitude
- **Roof azimuth control** (slider, numeric input and S/SE/SW/E/W/N presets, default due south) with a per-section direction in multi-roof mode and the yield difference vs due south shown live
- **Location search** (Nominatim geocoding) and "locate me"
- **Nearby-building shading** analysis

### ⚡ Energy & weather
- Monthly and annual **energy production** estimates (kWh)
- Location-specific **solar irradiance** from bundled NASA POWER datasets (2020–2025, monthly, regional coverage of India), with nearest-grid-point lookup and a safe fallback
- Temperature, cloud and humidity **derating** applied month by month
- Interactive **Chart.js** visualisations

### 💰 Financial analysis
- System cost, **payback period**, **ROI**, **NPV**, **IRR** and **LCOE**
- **Tiered DISCOM tariff** modelling and **net-metering export credit**
- **25-year projection** with panel degradation, tariff inflation and maintenance escalation
- Built-in **catalogue of 8 panel models** with AI-assisted recommendation
- Investment rating tiers: *excellent / good / moderate / poor*

### 🌱 Environmental impact
- Estimated CO₂ avoided and tree-equivalent impact

### 🤖 AI consultant
- Chat assistant (Groq, `llama-3.3-70b-versatile`) that can explain your results, suggest ROI improvements and answer questions on MNRE / DISCOM / net-metering rules

### 📄 Reports
- One-click **PDF report** export (jsPDF + html2canvas)

<<<<<<< HEAD

### 📷 Screenshots


=======
### 🌐 Languages
- Switch between **English and Hindi** from the language selector; the preference is saved across navigation.

<!--
📸 Add screenshots here once you have them, for example:
>>>>>>> pr-9

<p align="center">

  <img src="docs/screenshots/homepage.png" width="48%" alt="homepage" /> 
  <img src="docs/screenshots/Dashboard.png" width="48%" alt="Dashboard" />
  <img src="docs/screenshots/solar_panel.png" width="48%"  alt="solarpanel" />
  <img src="docs/screenshots/Energy and financial analysis.png" width="48%" alt="Financial analysis dashboard" />
  <img src="docs/screenshots/sidebar.png"  width="48%" alt="sidebar" />

</p>


## 🧠 How It Works

```mermaid
flowchart TD
    A[📍 Search or locate your address] --> B[🛰️ Draw roof or auto-detect building<br/>OpenStreetMap via Overpass]
    B --> C[🔲 Auto-layout panels<br/>rotation, tilt, obstacles]
    C --> D[🌤️ Look up nearest NASA POWER<br/>irradiance and climate data]
    D --> E[⚡ Compute monthly and annual<br/>energy with derating factors]
    E --> F[💰 Tariff slabs + net metering<br/>payback, ROI, NPV, IRR, LCOE]
    F --> G[🌱 CO₂ and environmental impact]
    G --> H[🤖 AI consultant + 📄 PDF report]
```

### Architecture

```mermaid
flowchart LR
    subgraph Browser
        L[Landing page<br/>React + Vite + Tailwind]
        APP[Solar calculator<br/>solar_advanced.html<br/>Leaflet · Chart.js · Turf.js]
        CSV[(NASA POWER CSVs<br/>data/Weather Data)]
    end
    subgraph "Backend proxies (Python)"
        OV[/api/overpass/]
        GQ[/api/groq/]
    end
    L -->|Launch app| APP
    APP --> CSV
    APP --> OV --> OSM[(OpenStreetMap<br/>Overpass API)]
    APP --> GQ --> GROQ[(Groq API)]
```

The Python proxies keep API keys off the client, validate input (e.g. India-only, size-capped bounding boxes) and add mirror fallback for Overpass.

## ⚙️ Calculation Model & Assumptions

At its core, energy output follows the standard relationship:

$$E = A \times G \times \eta \times PR$$

| Symbol | Meaning |
|--------|---------|
| `E` | Estimated energy output |
| `A` | Total panel area |
| `G` | Solar irradiation for the period (NASA POWER) |
| `η` | Panel efficiency |
| `PR` | Performance ratio (temperature, cloud, shading, tilt, azimuth, system losses, degradation) |

$$\text{Payback Period} = \frac{\text{Net System Cost}}{\text{Annual Savings}}$$

All assumptions live in code as named constants so they can be reviewed and improved (see `calculateSolar()` in [`frontend/solar_advanced.html`](frontend/solar_advanced.html)). The current defaults:

| Area | Assumption |
|------|-----------|
| Panel | 550 W, 2.0 m², 22.5 % efficiency, −0.32 %/°C temperature coefficient |
| System cost | ₹48 per watt (all-in) |
| System losses | 92 % system efficiency, 1.5 % shading loss |
| Degradation | 2 % in year 1, then 0.5 %/year |
| Tilt / azimuth | Optimal tilt ≈ latitude (0.4 % loss per degree off); azimuth default true south (180°), loss vs south from a tilt-aware lookup in [`frontend/azimuth.js`](frontend/azimuth.js) based on [PVGIS](https://re.jrc.ec.europa.eu/pvg_tools/en/) / [NREL PVWatts](https://pvwatts.nlr.gov/downloads/pvwattsv5.pdf) orientation data (at 25° tilt: SE/SW ≈ 95 % of south, E/W ≈ 83 %, north ≈ 62 %; smaller losses at low tilt) |
| Tariff | Tiered slabs (₹3.0 / 4.5 / 6.5 / 8.0 per unit, Delhi reference) |
| Net-metering export credit | ₹3.5 / kWh |
| Default household usage | 6,000 kWh / year |
| Financial horizon | 25 years, 8 % discount rate, 3 % tariff inflation |
| Maintenance | ₹800 per kW per year, +2 % per year |
| Grid emission factor | 0.79 kg CO₂ / kWh |

> These are defaults for a *preliminary* estimate. Making them state-specific and user-editable is one of the best ways to contribute (see [Roadmap](#-roadmap)).

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Landing page** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, Lucide |
| **Calculator app** | Vanilla JavaScript in `solar_advanced.html` |
| **Mapping & geometry** | Leaflet, Leaflet.draw, Turf.js, OpenStreetMap, Nominatim |
| **Charts & reports** | Chart.js, jsPDF, html2canvas |
| **AI** | Groq API (`llama-3.3-70b-versatile`) |
| **Solar data** | NASA POWER (bundled monthly CSVs) |
| **Backend** | Python proxies (standard library only) |
| **Hosting** | Vercel |

## 📁 Project Structure

```text
SolarPole/
├── frontend/               # Vite app, calculator, and browser assets
│   ├── index.html
│   ├── solar_advanced.html
│   ├── src/                # React + TypeScript landing page
│   │   └── assets/         # React-imported assets
│   ├── public/
│   │   ├── assets/images/  # Static logos and imagery
│   │   └── data/           # NASA POWER monthly CSVs (2020–2025)
├── backend/                # Python API implementations and local server
│   ├── api/                # Vercel-compatible API handler implementations
│   └── server_local.py     # Local server for static frontend and API proxies
├── api/                    # Vercel entry-point adapters for backend/api/
├── package.json            # Frontend build tooling/configuration
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
└── docs/
```

## 🚀 Getting Started

### Prerequisites

- **Python 3.8+** (for the local server — no extra packages needed)
- **Node.js 18+** and npm (only if you want to work on the React landing page)
- A free **[Groq API key](https://console.groq.com/keys)** (for the AI chat features)
- An internet connection (map tiles, CDN libraries, OpenStreetMap and Groq are loaded remotely)

### Option 1 — Run the full app locally (recommended)

```bash
# 1. Clone
git clone https://github.com/Monoartiam99/SolarPole.git
cd SolarPole

# 2. Add your API key
echo "GROQ_API_KEY=your_groq_api_key_here" > .env

# 3. Start the server from the repository root
python3 backend/server_local.py
```

Then open:

| URL | What |
|-----|------|
| http://localhost:8000/solar_advanced.html | Solar calculator |
| http://localhost:8000/index.html | Landing page entry |

> `server_local.py` exits immediately if `GROQ_API_KEY` is missing or still set to a placeholder.

### Option 2 — Work on the landing page (React + Vite)

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (landing page + calculator)
npm run preview    # preview the production build
npm run lint       # TypeScript type-check
```

> The Vite dev server does not run the Python proxies. For anything that uses building detection or the AI chat, use Option 1.

### Deploying to Vercel

The root `api/*.py` files are Vercel entry-point adapters to the implementations in `backend/api/`. Vercel's default root-level build and function discovery are retained. Set `GROQ_API_KEY` in **Project → Settings → Environment Variables**.

## 💾 Save, load & share a project

The calculator can save an analysis and reopen it later — no account, nothing uploaded:

- **Save project** downloads a `solarpole-project.json` file; **Open project** loads one back.
- **Share link** copies a URL with the project deflated + base64url-encoded in the `#p=` fragment (never sent to a server). Very detailed roofs fall back to the file download.
- The session **autosaves** to `localStorage` (`solarpole.autosave.v1`) and offers to restore on reload; **Clear saved** deletes it.

⚠️ Project files and share links contain the roof location — only send them to people you trust.

Format (version 1, inputs only — results are recomputed on load):

```json
{
  "app": "SolarPole",
  "schemaVersion": 1,
  "savedAt": "2026-12-07T12:00:00Z",
  "location": { "lat": 28.61394, "lng": 77.20901 },
  "roof": [[28.614, 77.209], [28.614, 77.2092], [28.6138, 77.2092]],
  "roofSections": [{ "polygon": [[28.614, 77.209]], "tiltDeg": 28, "azimuthDeg": 180 }],
  "obstacles": [{ "lat": 28.6139, "lng": 77.2091, "radius": 1.5, "type": "AC Unit" }],
  "settings": { "tiltDeg": 28, "azimuthDeg": 180, "panelCount": 12, "manualRoofArea": null }
}
```

Imports are validated as untrusted input (app/version check, India bounding box, 500-vertex and 256 KB caps, unknown fields ignored) in `frontend/project-state.js`, covered by `node --test frontend/project-state.test.cjs`.

## 🔐 Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Yes (for AI features) | Your Groq API key. Never commit it — `.env*` is already in `.gitignore`. |

## 🗺️ Roadmap

Ideas where help is especially welcome. Items are grouped by difficulty.

**🟢 Good first issues**
- [ ] Add 2–3 screenshots / a demo GIF to this README
- [ ] Add a `.env.example` file
- [ ] Add unit tests for the pure calculation functions (tilt derating, tiered tariff, IRR)
- [ ] Improve accessibility (keyboard navigation, ARIA labels, contrast)
- [ ] Add Hindi and other regional-language UI strings

**🟡 Intermediate**
- [ ] State-wise electricity tariffs and net-metering rules (currently a Delhi reference)
- [ ] Make assumptions (cost per watt, tariff, usage, discount rate) editable in the UI
- [x] Let users choose roof azimuth instead of assuming true south
- [ ] Show a transparent step-by-step calculation breakdown
- [ ] Keep emission-factor and result values consistent between the dashboard and PDF report
- [ ] Add a free, openly licensed satellite-imagery option as an alternative base layer

**🔴 Advanced**
- [ ] Break the large `solar_advanced.html` into modules / migrate to React + TypeScript
- [ ] Integrate central and state subsidy schemes (e.g. PM Surya Ghar)
- [ ] 3D shading simulation using building heights
- [ ] Satellite-based automatic rooftop detection
- [ ] Installer / commercial-property dashboards and loan/EMI scenarios
- [ ] Automated CI (lint, tests, build) via GitHub Actions

## 🤝 Contributing
## 🤝 Contributing

[📖 Read the Contributing Guidelines](CONTRIBUTING.md)

[📜 Code of Conduct](CODE_OF_CONDUCT.md)




[📖 Read the Contributing Guidelines](CONTRIBUTING.md)

[📜 Code of Conduct](CODE_OF_CONDUCT.md)

Contributions of all kinds are welcome — code, bug reports, documentation, translations, data improvements and ideas.

1. **Find something to work on** — check the [roadmap](#-roadmap) or open [issues](../../issues). For larger changes, please open an issue first to discuss the approach.
2. **Fork** the repository and create a branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Set up locally** by following [Getting Started](#-getting-started).
4. **Make your changes.** Keep them focused, and:
   - Run `npm run lint` if you touched TypeScript
   - Test the calculator manually in the browser (draw a roof → calculate → check each tab)
   - Never commit API keys or `.env` files
5. **Commit** with a clear message, e.g. `feat: add state-wise tariff table` or `fix: handle empty NASA grid cell`
6. **Push** and open a **Pull Request** describing *what* changed and *why* (screenshots help for UI changes).

### Reporting bugs

Please include your browser and OS, the location/roof you tried (approximate is fine), what you expected, what happened, and any console errors.

## ⚠️ Limitations & Responsible Use

SolarPole provides **preliminary estimates for awareness and exploration**. Real-world performance and returns depend on site conditions, shading, equipment, installation quality, local tariffs, subsidies and utility rules. Current known limitations:

- Coverage is limited to **India**
- Tariffs, costs and export rates are **simplified defaults**, not live prices
- Roof azimuth uses a simplified tilt-aware loss lookup (PVGIS/PVWatts-based, east/west treated symmetrically) rather than an hourly site simulation; shading analysis is simplified
- Roof area from drawn polygons and OpenStreetMap footprints can differ from reality

**Always get a professional site survey and a formal quote before making an installation or investment decision.**

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

## 🙌 Acknowledgements

- [NASA POWER](https://power.larc.nasa.gov/) — solar and meteorological data
- [OpenStreetMap](https://www.openstreetmap.org/) contributors and the [Overpass API](https://overpass-api.de/) — building footprints and geocoding
- [Leaflet](https://leafletjs.com/), [Leaflet.draw](https://github.com/Leaflet/Leaflet.draw), [Turf.js](https://turfjs.org/), [Chart.js](https://www.chartjs.org/), [jsPDF](https://github.com/parallax/jsPDF)
- [Groq](https://groq.com/) — fast LLM inference for the AI consultant
- The open-source community that makes projects like this possible

---

<div align="center">

**Built to make rooftop solar decisions clearer for India. ☀️**

If SolarPole helps you, consider giving it a ⭐ — it helps others discover the project.

</div>

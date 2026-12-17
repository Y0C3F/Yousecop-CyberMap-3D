# Yousecop-CyberMap-3D

[![Version](https://img.shields.io/badge/version-v1.1.0-38bdf8?style=for-the-badge)](MODE_OPERATOIRE.md)
[![Live Sync](https://img.shields.io/badge/Auto--Sync-1s_Real--Time-ff2d55?style=for-the-badge)](MODE_OPERATOIRE.md)
[![3D Engine](https://img.shields.io/badge/3D_Engine-Three.js_60_FPS-2563eb?style=for-the-badge)](index.html)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0ea5e9?style=for-the-badge)](https://y0c3f.github.io/Yousecop-CyberMap-3D/)

**Yousecop-CyberMap-3D** is a standalone, zero-backend **Global Cyber Threat Map & Telemetry Command Center** extracted from **YouSecOps**, powered by a lightweight **60 FPS Three.js WebGL 3D Globe** with **1-second automatic real-time synchronization**, **Clear Filters**, and **2 selectable UI themes** (**ToolNova Night-City** default and **Royal World**).

📖 **Mode Opératoire (FR)**: [MODE_OPERATOIRE.md](MODE_OPERATOIRE.md)

---

## Project Context & Why It Exists

Security Operations Centers (SOCs), incident responders, and executive briefings need an immediate, visual situational awareness layer that unifies **geospatial attack telemetry**, **multi-source vendor threat feeds**, and **SIEM event streams** without heavy backend infrastructure or licensing overhead.

**Yousecop-CyberMap-3D** solves this by delivering an instant, browser-native 3D & 2D cyber threat observatory:
- **Zero-Backend Deployment**: Runs directly from static files or any local HTTP server with no database or API keys required.
- **60 FPS WebGL Optimization**: Uses a direct Three.js sphere with capped DPR (`1.5`), pre-computed `QuadraticBezierCurve3` attack arcs, and automatic `requestAnimationFrame` pausing when inactive.
- **SOC Wallboard Ready**: Built-in **1-second auto-sync** (`LIVE SYNC 1s`) continuously streams simulated advisory, APT, DDoS, and WAF telemetry across all views.

---

## Screenshots

### 1. ToolNova Night-City Theme (Default — 3D Threat Globe & Telemetry HUD)
![Yousecop-CyberMap-3D ToolNova Night-City 3D Globe](docs/screenshots/cybermap-toolnova.png)

### 2. Royal World Theme (`W [GLOBE] RLD` — Daylight Blue Marble & Node Inspector)
![Yousecop-CyberMap-3D Royal World Theme](docs/screenshots/cybermap-royal.png)

---

## Core Modules (4 Views)

| View | Description | Key Capabilities |
| :--- | :--- | :--- |
| **3D Threat Globe** | Lightweight 60 FPS Three.js WebGL Earth | Animated 3D attack arcs & sparks, 2 dashed orbital rings, pointer-drag inertia, focus selector across 18 global hubs, 4 floating threat callouts, live waveform equalizer (`99.4% MITIGATED`), and **Clear Filters**. |
| **2D Satellite Arc Map** | Interactive Leaflet geospatial map | Switchable layers (**🛰️ Satellite Réel HD**, **🌌 Kaspersky Cyber Dark**, **🗺️ OpenStreetMap**), animated SVG Bezier attack arcs, clickable city markers with APT metadata, and live feed sidebar. |
| **Multi-Source Feeds** | Vendor threat-map telemetry grid | Live-updating metrics and scrolling terminal logs for **Radware**, **FortiGuard**, **SecureGateway**, and **HTTPCS**. |
| **SIEM Console & Analytics** | Searchable attack stream & charts | Real-time SIEM table (`Time`, `Attack ID`, `Threat Actor`, `Target`, `Vector`, `Port`, `Route`, `Severity`, `Status`), search/severity filters, **Clear Filters**, **CSV export**, **Top Attack Origins**, and **Attack Distribution**. |

---

## Architecture & Project Structure

```text
Yousecop-CyberMap-3D/
├── index.html                        # 4-view dual-theme SOC command center shell
├── README.md                         # Project context, screenshots, and usage guide
├── MODE_OPERATOIRE.md                # French step-by-step operational guide
├── CODE_OF_CONDUCT.md                # Contributor Covenant v2.1
├── CONTRIBUTING.md                   # Contribution workflow & verification checklist
├── SECURITY.md                       # Security policy & responsible disclosure
├── LICENSE                           # MIT License
├── .github/                          # Issue & Pull Request templates
├── docs/screenshots/                 # Verified UI screenshots
└── assets/
    ├── css/styles.css                # ToolNova Night-City & Royal World stylesheets
    └── js/
        ├── data.js                   # 18 global hubs, 14 attack routes, APT & vendor seeds
        └── app.js                    # 60 FPS Three.js globe, Leaflet arcs, 1s live sync
```

---

## Quick Start

```powershell
git clone https://github.com/Y0C3F/Yousecop-CyberMap-3D.git
cd Yousecop-CyberMap-3D
python -m http.server 8771 --bind 127.0.0.1
```

Open **http://127.0.0.1:8771** in your browser.

### SOC Wallboard Keyboard Shortcuts
- `1`–`4`: Switch between `3D Globe`, `2D Satellite`, `Multi-Source`, and `SIEM Console`
- `T`: Toggle between **ToolNova Night-City** and **Royal World** themes
- `Space`: Pause / resume 3D Globe rotation

---

## Contributing & Governance

- [Mode Opératoire (FR)](MODE_OPERATOIRE.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [MIT License](LICENSE)

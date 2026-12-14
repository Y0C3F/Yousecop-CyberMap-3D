# Yousecop-CyberMap-3D

[![Version](https://img.shields.io/badge/version-v1.1.0-38bdf8?style=for-the-badge)](MODE_OPERATOIRE.md)
[![Live Sync](https://img.shields.io/badge/Auto--Sync-1s_Real--Time-ff2d55?style=for-the-badge)](MODE_OPERATOIRE.md)
[![3D Engine](https://img.shields.io/badge/3D_Engine-Three.js_60_FPS-2563eb?style=for-the-badge)](index.html)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

**Yousecop-CyberMap-3D** is a standalone, zero-backend **Global Cyber Threat Map & Telemetry Command Center** extracted from **YouSecOps**, powered by a lightweight **60 FPS Three.js WebGL 3D Globe** with **1-second automatic real-time synchronization**, **Clear Filters**, and **2 selectable UI themes** (**ToolNova Night-City** default and **Royal World**).

📖 **Mode Opératoire (FR)**: [MODE_OPERATOIRE.md](MODE_OPERATOIRE.md)

---

## Dual UI Themes

1. **ToolNova Night-City (Default)** — Midnight-obsidian canvas, glowing holographic pedestal, Night-City Earth lights, 2 dashed orbital rings, live threat waveform + mitigation rate card, 4 floating threat callouts around the globe, and a 3-column Real-Time Insights / Live Sync Shield / Activity Feed footer.
2. **Royal World** — Deep cobalt space-blue gradient, daylight Blue Marble Earth, and giant `EXPLORE LIVE THREATS / W [GLOBE] RLD` backdrop with floating node inspector.

---

## Core Modules (4 Views)

1. **3D Global Threat Globe (`Three.js` 60 FPS)** — Lightweight WebGL Earth with capped DPR (`1.5`), pre-computed `QuadraticBezierCurve3` attack arcs, animated glowing sparks, pointer-drag inertia, auto-pause RAF on hidden/inactive tabs, attack-type filter pills, and **Clear Filters**.
2. **2D Satellite Arc Map (`Leaflet`)** — Switchable layers (**🛰️ Satellite Réel HD**, **🌌 Kaspersky Cyber Dark**, **🗺️ OpenStreetMap**) with animated SVG Bezier attack arcs and 18 clickable city markers.
3. **Multi-Source Threat Feeds** — Live-updating telemetry cards for **Radware**, **FortiGuard**, **SecureGateway**, and **HTTPCS**.
4. **SIEM Attack Console & Analytics** — Real-time Cyber Attack Console Stream table with search, severity filter, **Clear Filters**, **CSV export**, **Top Attack Origins**, and **Attack Distribution**.

---

## Run Locally

```powershell
cd Yousecop-CyberMap-3D
python -m http.server 8771 --bind 127.0.0.1
```

Then open **http://127.0.0.1:8771** in your browser.

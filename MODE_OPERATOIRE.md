# Mode Opératoire — Yousecop-CyberMap-3D

## 1. Présentation générale

**Yousecop-CyberMap-3D** est une application web autonome (100 % côté client) extraite du module **CyberMap** de **YouSecOps**, propulsée par un moteur **Three.js 60 FPS** ultra-fluide avec **synchronisation automatique chaque seconde**, **Clear Filters**, et **2 thèmes UI sélectionnables** (**ToolNova Night** par défaut et **Royal World**).

---

## 2. Démarrage rapide

```powershell
cd "c:\Users\Y0C3F.DESKTOP-OO6R7AG\Desktop\App for github\Yousecop-CyberMap-3D"
python -m http.server 8771 --bind 127.0.0.1
```
Ouvrir ensuite **http://127.0.0.1:8771**.

---

## 3. Thèmes & Fonctionnement des 4 vues

- **Sélecteur de thème (`#cm-theme-select`)** :
  - **Theme: ToolNova Night** *(défaut)* : globe Night-City sur piédestal holographique, 4 cartes d'alertes flottantes, waveform temps réel (`99.4% MITIGATED`), et barre basse `REAL-TIME INSIGHTS` / `LIVE SYNC · 1s` / `ACTIVITY FEED`.
  - **Theme: Royal World** : fond bleu royal spatial avec typographie `EXPLORE LIVE THREATS / W [GLOBE] RLD`, globe Blue Marble et inspecteur de nœud.
- **4 vues** : `3D Globe`, `2D Satellite` (Esri Satellite HD / Kaspersky Dark / OSM), `Multi-Source` (Radware, FortiGuard, SecureGateway, HTTPCS), et `SIEM Console` (recherche, sévérité, `Clear Filters`, export CSV).

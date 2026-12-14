/* ============================================================================
   Yousecop-CyberMap-3D — 60 FPS Three.js Globe & Dual-Theme Telemetry Engine
   ============================================================================ */
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ── State ──────────────────────────────────────────────────────────────────
  let activeView = "globe";
  let activeTheme = "toolnova";
  let activeTypeFilter = "All";
  let focusedCityId = "beijing";
  let autoSpin = true;
  let tick = 0;
  let attackCount = 2847;
  let blockedCount = 28471;
  let mapProvider = "satellite";
  let customRoutes = [];

  // 3D Globe state (Direct Three.js — 60 FPS)
  let renderer = null;
  let scene = null;
  let camera = null;
  let globeGroup = null;
  let earthMat = null;
  let arcGroup = null;
  let sparkMeshes = [];
  let rafId = null;
  let rotY = -2.0;
  let rotX = 0.35;
  let targetRotY = null;
  let targetRotX = null;
  let velY = 0;
  let dragging = false;
  let lastPointer = { x: 0, y: 0 };
  const loadedTextures = {};

  // 2D Leaflet state
  let leafletMap = null;
  let leafletTile = null;
  let leafletArcSvg = null;

  const sevCol = {
    critical: window.CM_PALETTE.RED,
    high: window.CM_PALETTE.ORANGE,
    medium: window.CM_PALETTE.BLUE,
    low: window.CM_PALETTE.GREEN,
  };

  let feedItems = Array.from({ length: 16 }, (_, i) => ({
    src: window.CM_SRCS[i % window.CM_SRCS.length],
    dst: window.CM_DSTS[i % window.CM_DSTS.length],
    type: window.CM_TYPES[i % window.CM_TYPES.length],
    sev: window.CM_SEVS[i % window.CM_SEVS.length],
    ts: `${i * 7 + 2}s ago`,
  }));

  let streamAttacks = Array.from({ length: 12 }, (_, i) => {
    const s = window.CM_STREAM_SEEDS;
    const orig = s.origins[i % s.origins.length];
    const dest = s.destinations[i % s.destinations.length];
    return {
      id: `ATK-${100000 + i * 719}`,
      time: new Date(Date.now() - i * 15000).toLocaleTimeString([], { hour12: false }),
      attacker: s.attackers[i % s.attackers.length],
      target: s.targets[i % s.targets.length],
      vector: s.vectors[i % s.vectors.length],
      port: s.ports[i % s.ports.length],
      origin: `${orig[0]} ${orig[1]}`,
      destination: `${dest[0]} ${dest[1]}`,
      severity: s.severities[i % s.severities.length],
      status: s.statuses[i % s.statuses.length],
    };
  });

  const feedsState = JSON.parse(JSON.stringify(window.CM_FEEDS_INIT));

  // ── Helpers ────────────────────────────────────────────────────────────────
  function latLngToVec3(lat, lng, r = 1) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  function filteredRoutes() {
    const allRoutes = [...window.CM_ROUTES, ...customRoutes];
    if (activeTypeFilter === "All") return allRoutes;
    return allRoutes.filter((r) => r.type.toLowerCase().includes(activeTypeFilter.toLowerCase()));
  }

  function inferFeedMeta(text) {
    const s = String(text || "").toLowerCase();
    if (s.includes("ransom")) return { type: "Ransomware", col: window.CM_PALETTE.RED };
    if (s.includes("ddos") || s.includes("flood")) return { type: "DDoS", col: window.CM_PALETTE.ORANGE };
    if (s.includes("phish")) return { type: "Phishing", col: window.CM_PALETTE.BLUE };
    if (s.includes("c2") || s.includes("beacon") || s.includes("cobalt")) return { type: "C2", col: window.CM_PALETTE.PURPLE };
    return { type: "Exploit", col: window.CM_PALETTE.GREEN };
  }

  function ensureCity(ref, fallbackIndex) {
    if (ref && typeof ref === "object" && ref.id && typeof ref.lat === "number" && typeof ref.lng === "number") {
      if (!window.CM_CITIES.some((c) => c.id === ref.id)) {
        window.CM_CITIES.push({
          id: String(ref.id),
          label: ref.name || ref.label || String(ref.id),
          country: ref.country || "Custom",
          lat: ref.lat,
          lng: ref.lng,
          col: ref.col || window.CM_PALETTE.CYAN,
          role: ref.role || "CUSTOM NODE",
          count: ref.count || 1,
          group: ref.group || "Imported Feed",
        });
      }
      return String(ref.id);
    }
    if (typeof ref === "string" && window.CM_CITIES.some((c) => c.id === ref)) {
      return ref;
    }
    return window.CM_CITIES[fallbackIndex % window.CM_CITIES.length].id;
  }

  function parseThreatFeed(rawText) {
    const data = JSON.parse(rawText);
    const routes = [];
    const citiesLen = window.CM_CITIES.length || 1;
    const stixTypes = new Set(["indicator", "attack-pattern", "threat-actor", "sighting", "intrusion-set", "malware"]);

    if (data && data.type === "bundle" && Array.isArray(data.objects)) {
      data.objects.forEach((obj, idx) => {
        if (!obj || !stixTypes.has(obj.type)) return;
        const label = obj.name || obj.pattern || obj.description || obj.type;
        const meta = inferFeedMeta(`${obj.type} ${label} ${(obj.labels || []).join(" ")}`);
        const fromId = ensureCity(obj.x_from, idx);
        const toId = ensureCity(obj.x_to, (idx + 3) % citiesLen);
        routes.push({
          from: fromId,
          to: toId,
          type: meta.type,
          col: obj.x_col || meta.col,
          label: String(label).slice(0, 64),
          imported: true,
        });
      });
    } else {
      const items = Array.isArray(data) ? data : Array.isArray(data?.routes) ? data.routes : [];
      items.forEach((item, idx) => {
        if (!item || typeof item !== "object") return;
        const meta = inferFeedMeta(item.type || item.label);
        const fromId = ensureCity(item.from, idx);
        const toId = ensureCity(item.to, (idx + 2) % citiesLen);
        routes.push({
          from: fromId,
          to: toId,
          type: item.type || meta.type,
          col: item.col || meta.col,
          label: item.label || `${fromId} -> ${toId}`,
          imported: true,
        });
      });
    }
    return routes;
  }

  // ── 60 FPS Three.js Globe ──────────────────────────────────────────────────
  function buildFallbackTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#071a44");
    g.addColorStop(0.5, "#0d2b6b");
    g.addColorStop(1, "#051230");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
    for (let y = 0; y <= 256; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    return new THREE.CanvasTexture(c);
  }

  function loadThemeEarthTexture(theme) {
    if (!earthMat || typeof THREE === "undefined") return;
    const url =
      theme === "royal"
        ? "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        : "https://unpkg.com/three-globe/example/img/earth-night.jpg";
    if (loadedTextures[url]) {
      earthMat.map = loadedTextures[url];
      earthMat.needsUpdate = true;
      return;
    }
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      url,
      (tex) => {
        loadedTextures[url] = tex;
        if (earthMat) {
          earthMat.map = tex;
          earthMat.color.setHex(0xffffff);
          earthMat.needsUpdate = true;
        }
      },
      undefined,
      () => {}
    );
  }

  function rebuildGlobeArcs() {
    if (!arcGroup || typeof THREE === "undefined") return;
    while (arcGroup.children.length) arcGroup.remove(arcGroup.children[0]);
    sparkMeshes = [];

    const cityMap = Object.fromEntries(window.CM_CITIES.map((c) => [c.id, c]));
    const sparkGeo = new THREE.SphereGeometry(0.017, 6, 6);

    filteredRoutes().forEach((r, idx) => {
      const a = cityMap[r.from];
      const b = cityMap[r.to];
      if (!a || !b) return;
      const v1 = latLngToVec3(a.lat, a.lng, 1.012);
      const v2 = latLngToVec3(b.lat, b.lng, 1.012);
      const dist = v1.distanceTo(v2);
      const mid = v1.clone().add(v2).multiplyScalar(0.5).normalize().multiplyScalar(1.08 + dist * 0.24);
      const curve = new THREE.QuadraticBezierCurve3(v1, mid, v2);
      const pts = curve.getPoints(26);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(r.col), transparent: true, opacity: 0.72 });
      arcGroup.add(new THREE.Line(lineGeo, lineMat));

      const sparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(r.col) });
      const spark = new THREE.Mesh(sparkGeo, sparkMat);
      arcGroup.add(spark);
      sparkMeshes.push({ mesh: spark, pts, t: (idx * 0.13) % 1, speed: 0.22 + (idx % 4) * 0.06 });
    });

    // City beacon dots
    const dotGeo = new THREE.SphereGeometry(0.016, 6, 6);
    window.CM_CITIES.forEach((c) => {
      const m = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c.col) }));
      m.position.copy(latLngToVec3(c.lat, c.lng, 1.015));
      if (c.id === focusedCityId) m.scale.setScalar(1.7);
      arcGroup.add(m);
    });
  }

  function animateGlobe(now) {
    if (activeView !== "globe" || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animateGlobe);
    if (!renderer || !scene || !camera || !globeGroup) return;

    if (targetRotY !== null && targetRotX !== null) {
      rotY += (targetRotY - rotY) * 0.08;
      rotX += (targetRotX - rotX) * 0.08;
      if (Math.abs(targetRotY - rotY) < 0.004 && Math.abs(targetRotX - rotX) < 0.004) {
        targetRotY = null;
        targetRotX = null;
      }
    } else if (!dragging) {
      rotY += velY + (autoSpin ? 0.0028 : 0);
      velY *= 0.92;
    }

    globeGroup.rotation.y = rotY;
    globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, rotX));

    // Animate sparks smoothly along precomputed arc points
    const dt = 0.016;
    for (let i = 0; i < sparkMeshes.length; i++) {
      const sp = sparkMeshes[i];
      sp.t = (sp.t + sp.speed * dt) % 1;
      const idx = Math.min(sp.pts.length - 1, Math.floor(sp.t * (sp.pts.length - 1)));
      sp.mesh.position.copy(sp.pts[idx]);
    }

    renderer.render(scene, camera);
    void now;
  }

  function startGlobeLoop() {
    if (!rafId && activeView === "globe" && !document.hidden) {
      rafId = requestAnimationFrame(animateGlobe);
    }
  }

  function initGlobe() {
    const el = $("globe-container");
    if (!el || typeof THREE === "undefined") return;
    const w = el.clientWidth || 400;
    const h = el.clientHeight || 400;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.z = 3.25;

    scene.add(new THREE.AmbientLight(0xdbeafe, 1.25));
    const dir = new THREE.DirectionalLight(0x60a5fa, 0.95);
    dir.position.set(4, 2, 4);
    scene.add(dir);

    globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const sphereGeo = new THREE.SphereGeometry(1, 40, 40);
    earthMat = new THREE.MeshPhongMaterial({
      map: buildFallbackTexture(),
      specular: new THREE.Color(0x1e40af),
      shininess: 14,
    });
    globeGroup.add(new THREE.Mesh(sphereGeo, earthMat));

    // Subtle atmospheric rim
    const atmoGeo = new THREE.SphereGeometry(1.06, 32, 32);
    const atmoMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, side: THREE.BackSide });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 2 thin orbital ellipses matching ToolNova aesthetic
    const makeOrbit = (tiltX, tiltZ, radius) => {
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.35 })
      );
      line.computeLineDistances();
      line.rotation.x = tiltX;
      line.rotation.z = tiltZ;
      return line;
    };
    scene.add(makeOrbit(0.45, 0.28, 1.28));
    scene.add(makeOrbit(-0.32, -0.4, 1.38));

    arcGroup = new THREE.Group();
    globeGroup.add(arcGroup);

    // Pointer drag controls
    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", (e) => {
      dragging = true;
      targetRotY = null;
      targetRotX = null;
      lastPointer = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      rotY += dx * 0.007;
      rotX += dy * 0.005;
      velY = dx * 0.002;
      lastPointer = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("pointerup", () => { dragging = false; });

    window.addEventListener("resize", () => {
      if (!renderer || !camera || !el) return;
      const nw = el.clientWidth || 400;
      const nh = el.clientHeight || 400;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startGlobeLoop();
    });

    loadThemeEarthTexture(activeTheme);
    rebuildGlobeArcs();
    focusCity("beijing");
    startGlobeLoop();
  }

  // ── Theme Switcher ─────────────────────────────────────────────────────────
  function setTheme(theme) {
    activeTheme = theme;
    document.body.setAttribute("data-theme", theme);
    if ($("cm-theme-select")) $("cm-theme-select").value = theme;
    loadThemeEarthTexture(theme);
  }

  // ── View Switching ─────────────────────────────────────────────────────────
  function switchView(id) {
    activeView = id;
    document.querySelectorAll(".cm-view").forEach((el) => el.classList.toggle("active", el.id === `view-${id}`));
    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === id);
    });
    if (id === "globe") {
      startGlobeLoop();
    } else if (id === "map2d") {
      initLeafletMap();
      setTimeout(() => {
        if (leafletMap) {
          leafletMap.invalidateSize();
          renderLeafletArcs();
        }
      }, 100);
    } else if (id === "feeds") {
      renderFeeds();
    } else if (id === "siem") {
      renderSiem();
    }
  }

  // ── Focus City & Floating Callouts ─────────────────────────────────────────
  function focusCity(cityId) {
    focusedCityId = cityId;
    const city = window.CM_CITIES.find((c) => c.id === cityId) || window.CM_CITIES[1];
    $("globe-city-select").value = city.id;
    $("gi-role").textContent = city.role === "src" ? "⚠ ATTACK ORIGIN" : "🎯 TARGET HUB";
    $("gi-role").style.color = city.role === "src" ? "#fda4af" : "#67e8f9";
    $("gi-count").textContent = `${city.n.toLocaleString()} incidents`;
    $("gi-title").textContent = `${city.label} · ${city.country}`;
    $("gi-group").textContent = city.group;

    const linked = window.CM_ROUTES.filter((r) => r.from === city.id || r.to === city.id);
    $("gi-routes").innerHTML = linked.length
      ? linked.slice(0, 3).map((r) => {
          const otherId = r.from === city.id ? r.to : r.from;
          const other = window.CM_CITIES.find((c) => c.id === otherId);
          return `<div>${r.from === city.id ? "→" : "←"} <span class="text-sky-300">${esc(other?.label || otherId)}</span> · <span style="color:${r.col}">${esc(r.type)}</span></div>`;
        }).join("")
      : "<div>Monitoring regional perimeter</div>";

    targetRotY = -((city.lng + 90) * Math.PI) / 180;
    targetRotX = (city.lat * Math.PI) / 180;
    rebuildGlobeArcs();
  }

  function renderCallouts() {
    const items = feedItems.slice(0, 4);
    items.forEach((it, idx) => {
      const box = $(`callout-${idx}`);
      if (!box) return;
      const sc = sevCol[it.sev] || "#38bdf8";
      box.innerHTML = `<div class="flex items-center justify-between gap-2 mb-1">
        <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase" style="background:${sc}25;color:${sc}">${esc(it.type)}</span>
        <span class="text-[10px] font-mono text-slate-400">${esc(it.ts)}</span>
      </div>
      <div class="text-xs font-bold text-white truncate">${esc(it.src)} → <span class="text-sky-300">${esc(it.dst)}</span></div>
      <div class="text-[10px] font-mono text-sky-200/65 mt-0.5 uppercase">${esc(it.sev)} · Intercepted</div>`;
    });
  }

  function renderWaveform() {
    const el = $("cm-wave-bars");
    if (!el) return;
    if (!el.children.length) {
      el.innerHTML = Array.from({ length: 18 }, () => `<div class="cm-wave-bar" style="height:10px"></div>`).join("");
    }
    Array.from(el.children).forEach((bar) => {
      bar.style.height = `${6 + Math.floor(Math.random() * 20)}px`;
    });
  }

  function renderTypePills() {
    const types = ["All", "Ransomware", "APT/C2", "DDoS", "Phishing", "BEC Fraud", "Espionage"];
    const html = types
      .map((t) => `<button type="button" class="cm-pill ${t === activeTypeFilter ? "active" : ""}" data-atk-type="${esc(t)}">${esc(t)}</button>`)
      .join("");
    $("globe-type-pills").innerHTML = html;
    $("map2d-type-pills").innerHTML = html;
    document.querySelectorAll("[data-atk-type]").forEach((b) => {
      b.addEventListener("click", () => {
        activeTypeFilter = b.dataset.atkType;
        renderTypePills();
        rebuildGlobeArcs();
        renderLeafletArcs();
      });
    });
  }

  // ── 2D Satellite Map (Leaflet) ─────────────────────────────────────────────
  function renderMapLayerButtons() {
    $("map2d-layers").innerHTML = Object.values(window.CM_MAP_PROVIDERS)
      .map((p) => `<button type="button" class="cm-pill ${p.id === mapProvider ? "active" : ""}" data-map-prov="${p.id}">${esc(p.name)}</button>`)
      .join("");
    document.querySelectorAll("[data-map-prov]").forEach((b) => {
      b.addEventListener("click", () => {
        mapProvider = b.dataset.mapProv;
        renderMapLayerButtons();
        if (leafletMap && leafletTile) {
          leafletMap.removeLayer(leafletTile);
          const cfg = window.CM_MAP_PROVIDERS[mapProvider];
          leafletTile = L.tileLayer(cfg.url, { attribution: cfg.attribution, maxZoom: cfg.maxZoom }).addTo(leafletMap);
        }
      });
    });
  }

  function renderLeafletArcs() {
    if (!leafletMap || !leafletArcSvg) return;
    const size = leafletMap.getSize();
    leafletArcSvg.setAttribute("width", String(size.x));
    leafletArcSvg.setAttribute("height", String(size.y));
    const cityMap = Object.fromEntries(window.CM_CITIES.map((c) => [c.id, c]));

    leafletArcSvg.innerHTML = filteredRoutes()
      .map((r) => {
        const a = cityMap[r.from];
        const b = cityMap[r.to];
        if (!a || !b) return "";
        const p1 = leafletMap.latLngToContainerPoint([a.lat, a.lng]);
        const p2 = leafletMap.latLngToContainerPoint([b.lat, b.lng]);
        const mx = (p1.x + p2.x) / 2;
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const my = Math.min(p1.y, p2.y) - dist * 0.42 - 24;
        const d = `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
        const len = Math.max(40, Math.round(dist * 0.9));
        return `<g>
          <path d="${d}" fill="none" stroke="${r.col}" stroke-width="2" opacity="0.28" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="${r.col}" stroke-width="1.6" opacity="0.88" stroke-linecap="round" stroke-dasharray="${len} 2400">
            <animate attributeName="stroke-dashoffset" from="0" to="${-(len + 2400)}" dur="${r.dur}s" repeatCount="indefinite"/>
          </path>
          <circle r="3.2" fill="${r.col}"><animateMotion dur="${r.dur}s" repeatCount="indefinite" path="${d}"/></circle>
        </g>`;
      })
      .join("");
  }

  function initLeafletMap() {
    if (leafletMap || typeof window.L === "undefined") return;
    leafletMap = L.map("leaflet-map", { center: [20, 10], zoom: 2, minZoom: 2, maxZoom: 6, scrollWheelZoom: false });
    const cfg = window.CM_MAP_PROVIDERS[mapProvider];
    leafletTile = L.tileLayer(cfg.url, { attribution: cfg.attribution, maxZoom: cfg.maxZoom }).addTo(leafletMap);

    window.CM_CITIES.forEach((city) => {
      L.circleMarker([city.lat, city.lng], {
        radius: city.role === "src" ? 7 : 5.5,
        color: city.col,
        fillColor: city.col,
        fillOpacity: 0.85,
        weight: 2,
      })
        .bindPopup(
          `<div style="background:#041236;color:#f8fafc;padding:10px 14px;border-radius:10px;border:1px solid ${city.col};min-width:170px">
            <div style="font-weight:800;font-size:14px;color:${city.col}">${esc(city.label)} · ${esc(city.country)}</div>
            <div style="font-size:11px;color:#cbd5e1;margin:2px 0">${city.role === "src" ? "⚠ Attack Origin" : "🎯 Target Hub"}</div>
            <div style="font-size:11px;color:#7dd3fc">${esc(city.group)}</div>
            <div style="font-family:monospace;font-size:16px;font-weight:800;margin-top:4px">${city.n} incidents</div>
          </div>`
        )
        .addTo(leafletMap);
    });

    leafletArcSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    Object.assign(leafletArcSvg.style, { position: "absolute", top: "0", left: "0", pointerEvents: "none", zIndex: "500", overflow: "visible" });
    leafletMap.getContainer().appendChild(leafletArcSvg);
    leafletMap.on("move zoom moveend zoomend resize", renderLeafletArcs);
    renderLeafletArcs();
  }

  // ── Live Feed Lists ────────────────────────────────────────────────────────
  function renderFeedLists() {
    const activityHtml = feedItems
      .slice(0, 6)
      .map((it) => {
        const sc = sevCol[it.sev] || "#38bdf8";
        return `<div class="flex items-center justify-between gap-2">
          <span class="truncate"><span class="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style="background:${sc}"></span><strong class="text-white">${esc(it.type)}</strong> · <span class="text-rose-300">${esc(it.src)}</span> → <span class="text-sky-300">${esc(it.dst)}</span></span>
          <span class="font-mono text-[10px] text-slate-400 shrink-0">${esc(it.ts)}</span>
        </div>`;
      })
      .join("");
    if ($("globe-feed-list")) $("globe-feed-list").innerHTML = activityHtml;

    if ($("map2d-feed-list")) {
      $("map2d-feed-list").innerHTML = feedItems
        .slice(0, 14)
        .map((it) => {
          const sc = sevCol[it.sev] || "#38bdf8";
          return `<div class="rounded-lg p-2 border border-white/10 bg-slate-950/50">
            <div class="flex items-center justify-between text-[10px] mb-0.5">
              <span class="px-1.5 py-0.5 rounded font-bold uppercase" style="background:${sc}22;color:${sc}">${esc(it.type)}</span>
              <span class="font-mono text-slate-400">${esc(it.ts)}</span>
            </div>
            <div class="text-[11px] truncate"><span class="text-rose-300 font-semibold">${esc(it.src)}</span> → <span class="text-sky-300 font-semibold">${esc(it.dst)}</span></div>
          </div>`;
        })
        .join("");
    }
  }

  // ── Multi-Source Threat Feeds ──────────────────────────────────────────────
  function renderFeeds() {
    const cards = [
      {
        title: "📡 Radware Live Threat Map",
        desc: "Real-time Global DDoS & Web Application Attack tracking.",
        url: "https://livethreatmap.radware.com/",
        col: "#ff2d55",
        agent: "RADWARE_DDoS_AGENT",
        metrics: [["PEAK RATE", feedsState.radware.stats.peakRate], ["ACTIVE DDOS", feedsState.radware.stats.activeDdos], ["TARGET SECTOR", feedsState.radware.stats.targetSector]],
        logs: feedsState.radware.logs.map((l) => `[${l.ts}] ${l.type} → ${l.target} @ ${l.rate}`),
      },
      {
        title: "🛡️ FortiGuard Threat Map",
        desc: "Live Global Intrusion Attempts, Malware Transmissions, and C2 activity.",
        url: "https://fortiguard.fortinet.com/threat-map",
        col: "#ff9f0a",
        agent: "FORTIGUARD_IPS_AGENT",
        metrics: [["ACTIVE IPs", feedsState.fortiGuard.stats.activeIps], ["ACTIVE C2", feedsState.fortiGuard.stats.activeC2], ["BLOCKED MALWARE", feedsState.fortiGuard.stats.malwareBlocked.toLocaleString()]],
        logs: feedsState.fortiGuard.logs.map((l) => `[${l.ts}] ${l.threat} → ${l.target} [${l.action}]`),
      },
      {
        title: "📧 SecureGateway Map",
        desc: "Live telemetry from secure mail transfers filtering phishing & attachment threats.",
        url: "https://securegateway.com/map/v5/",
        col: "#0af0ff",
        agent: "MAIL_GATEWAY_AGENT",
        metrics: [["SPAM BLOCKED", feedsState.secureGateway.stats.spamBlocked.toLocaleString()], ["MAL ATTACHMENTS", feedsState.secureGateway.stats.malAttachments], ["PROXY ALERTS", feedsState.secureGateway.stats.proxyAlerts]],
        logs: feedsState.secureGateway.logs.map((l) => `[${l.ts}] ${l.type} from ${l.sender} [${l.action}]`),
      },
      {
        title: "🌐 HTTPCS Threat Map",
        desc: "Real-time web vulnerability scanning logs blocking SQLi, XSS, and traversals.",
        url: "https://map.httpcs.com/",
        col: "#30d158",
        agent: "HTTPCS_WAF_AGENT",
        metrics: [["XSS BLOCKED", feedsState.httpcs.stats.xssBlocked], ["SQLi BLOCKED", feedsState.httpcs.stats.sqliBlocked], ["TRAVERSAL ALERTS", feedsState.httpcs.stats.traversalAlerts]],
        logs: feedsState.httpcs.logs.map((l) => `[${l.ts}] ${l.attack} src ${l.src} (${l.path})`),
      },
    ];

    $("feeds-grid").innerHTML = cards
      .map(
        (c) => `<div class="cm-glass p-4 flex flex-col gap-3" style="border-left:4px solid ${c.col}">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-display font-bold text-sm" style="color:${c.col}">${esc(c.title)}</h3>
            <a href="${esc(c.url)}" target="_blank" rel="noreferrer" class="cm-btn ghost text-[11px]">External Map ↗</a>
          </div>
          <p class="text-xs text-sky-100/70">${esc(c.desc)}</p>
          <div class="grid grid-cols-3 gap-2">
            ${c.metrics.map(([k, v]) => `<div class="rounded-lg p-2 bg-slate-950/60 border border-white/10"><div class="text-[9px] font-mono text-sky-200/60">${esc(k)}</div><div class="font-mono text-xs font-extrabold text-white truncate mt-0.5">${esc(v)}</div></div>`).join("")}
          </div>
          <div class="rounded-lg p-2.5 bg-slate-950/75 border border-white/10 font-mono text-[10.5px] space-y-1">
            <div class="text-sky-300/60 border-b border-white/10 pb-1">SYSTEM FEED LOGS: ${esc(c.agent)}</div>
            ${c.logs.map((line) => `<div class="text-slate-200 truncate">${esc(line)}</div>`).join("")}
          </div>
        </div>`
      )
      .join("");
  }

  // ── SIEM Console & Analytics ───────────────────────────────────────────────
  function filteredSiem() {
    const q = ($("siem-search")?.value || "").trim().toLowerCase();
    const sev = $("siem-sev")?.value || "all";
    return streamAttacks.filter((a) => {
      if (sev !== "all" && a.severity !== sev) return false;
      return !q || `${a.id} ${a.attacker} ${a.target} ${a.vector} ${a.origin} ${a.destination}`.toLowerCase().includes(q);
    });
  }

  function renderSiem() {
    const rows = filteredSiem();
    $("siem-body").innerHTML =
      rows
        .map((a) => {
          const sc = sevCol[a.severity] || "#38bdf8";
          const stCol = a.status === "Blocked" || a.status === "Mitigated" ? "#30d158" : a.status === "Detected" ? "#ff9f0a" : "#ff2d55";
          return `<tr class="hover:bg-white/5">
            <td class="p-2.5 font-mono text-slate-400">${esc(a.time)}</td>
            <td class="p-2.5 font-mono text-slate-200 font-semibold">${esc(a.id)}</td>
            <td class="p-2.5 text-rose-300 font-bold">${esc(a.attacker)}</td>
            <td class="p-2.5 text-white">${esc(a.target)}</td>
            <td class="p-2.5 font-mono text-sky-300">${esc(a.vector)}</td>
            <td class="p-2.5 font-mono text-amber-300">${a.port}</td>
            <td class="p-2.5 text-slate-200">${esc(a.origin)} → <span class="text-sky-300">${esc(a.destination)}</span></td>
            <td class="p-2.5"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase" style="background:${sc}22;color:${sc}">${esc(a.severity)}</span></td>
            <td class="p-2.5 font-bold" style="color:${stCol}">${esc(a.status)}</td>
          </tr>`;
        })
        .join("") || '<tr><td colspan="9" class="p-6 text-center text-slate-400">No SIEM events match current filters.</td></tr>';

    $("siem-origins").innerHTML = window.CM_TOP_ORIGINS.map(
      (o) => `<div>
        <div class="flex items-center justify-between text-xs mb-1">
          <span>${o.flag} <strong>${esc(o.name)}</strong> <span class="text-sky-200/60">(${esc(o.group)})</span></span>
          <span class="font-mono font-bold" style="color:${o.col}">${o.n}</span>
        </div>
        <div class="h-1.5 rounded bg-white/10 overflow-hidden"><div class="h-full rounded" style="width:${(o.n / 312) * 100}%;background:${o.col}"></div></div>
      </div>`
    ).join("");

    const tot = window.CM_ATK_TYPES.reduce((s, x) => s + x.n, 0);
    $("siem-dist").innerHTML = window.CM_ATK_TYPES.map((a) => {
      const pct = Math.round((a.n / tot) * 100);
      return `<div>
        <div class="flex items-center justify-between text-xs mb-1">
          <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1.5" style="background:${a.col}"></span>${esc(a.label)}</span>
          <span class="font-mono font-bold" style="color:${a.col}">${a.n} (${pct}%)</span>
        </div>
        <div class="h-1.5 rounded bg-white/10 overflow-hidden"><div class="h-full rounded" style="width:${Math.min(pct * 2, 100)}%;background:${a.col}"></div></div>
      </div>`;
    }).join("");
  }

  // ── 1-Second Auto-Sync Loop ────────────────────────────────────────────────
  function syncTick() {
    tick += 1;
    $("cm-clock").textContent = new Date().toLocaleTimeString([], { hour12: false });
    $("cm-tick").textContent = `#${tick}`;

    attackCount += Math.floor(Math.random() * 4) + 1;
    blockedCount += Math.floor(Math.random() * 14) + 4;
    $("kpi-attacks").textContent = attackCount.toLocaleString();
    $("kpi-blocked").textContent = blockedCount.toLocaleString();

    const s = window.CM_STREAM_SEEDS;
    const newItem = {
      src: pick(window.CM_SRCS),
      dst: pick(window.CM_DSTS),
      type: pick(window.CM_TYPES),
      sev: pick(window.CM_SEVS),
      ts: "just now",
    };
    feedItems = [newItem, ...feedItems.slice(0, 18)].map((x, i) => ({ ...x, ts: i === 0 ? "just now" : `${i * 4 + 1}s ago` }));

    const orig = pick(s.origins);
    const dest = pick(s.destinations);
    const newEvt = {
      id: `ATK-${Math.floor(100000 + Math.random() * 900000)}`,
      time: new Date().toLocaleTimeString([], { hour12: false }),
      attacker: pick(s.attackers),
      target: pick(s.targets),
      vector: pick(s.vectors),
      port: pick(s.ports),
      origin: `${orig[0]} ${orig[1]}`,
      destination: `${dest[0]} ${dest[1]}`,
      severity: pick(s.severities),
      status: pick(s.statuses),
    };
    streamAttacks = [newEvt, ...streamAttacks.slice(0, 29)];

    const mod = tick % 4;
    if (mod === 0) {
      feedsState.radware.stats.activeDdos += Math.random() > 0.5 ? 1 : -1;
      feedsState.radware.logs = [{ ts: "Just now", type: "UDP Flood", target: pick(["London Transit", "Paris Health Grid", "Morocco Customs"]), rate: `${140 + (tick % 200)} Gbps` }, ...feedsState.radware.logs.slice(0, 2)];
    } else if (mod === 1) {
      feedsState.fortiGuard.stats.malwareBlocked += 12;
      feedsState.fortiGuard.logs = [{ ts: "Just now", threat: pick(["Log4j.RCE.Attempt", "SMB.BufferOverflow", "C2.Beacon"]), target: pick(["Tokyo Node", "Berlin Bank", "US Defense"]), action: "BLOCKED" }, ...feedsState.fortiGuard.logs.slice(0, 2)];
    } else if (mod === 2) {
      feedsState.secureGateway.stats.spamBlocked += 7;
      feedsState.secureGateway.logs = [{ ts: "Just now", type: "Spearphishing PDF", sender: "alert@verify-mfa.top", action: "BLOCKED" }, ...feedsState.secureGateway.logs.slice(0, 2)];
    } else {
      feedsState.httpcs.stats.sqliBlocked += 3;
      feedsState.httpcs.logs = [{ ts: "Just now", attack: "SQLi (UNION SELECT)", path: "/api/v1/auth/login", src: `185.220.${10 + (tick % 90)}.${20 + (tick % 80)}` }, ...feedsState.httpcs.logs.slice(0, 2)];
    }

    renderWaveform();
    renderCallouts();
    renderFeedLists();
    if (activeView === "feeds") renderFeeds();
    if (activeView === "siem") renderSiem();
  }

  // ── Clear Filters ──────────────────────────────────────────────────────────
  function clearAllFilters() {
    activeTypeFilter = "All";
    if ($("siem-search")) $("siem-search").value = "";
    if ($("siem-sev")) $("siem-sev").value = "all";
    renderTypePills();
    rebuildGlobeArcs();
    renderLeafletArcs();
    if (activeView === "siem") renderSiem();
  }

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  document.addEventListener("DOMContentLoaded", () => {
    if (typeof lucide !== "undefined") lucide.createIcons();

    const citySel = $("globe-city-select");
    citySel.innerHTML = window.CM_CITIES.map((c) => `<option value="${esc(c.id)}">Focus: ${esc(c.country)} (${esc(c.label)})</option>`).join("");
    citySel.addEventListener("change", () => focusCity(citySel.value));

    $("cm-theme-select").addEventListener("change", (e) => setTheme(e.target.value));
    document.querySelectorAll("[data-view]").forEach((btn) => btn.addEventListener("click", () => switchView(btn.dataset.view)));
    $("btn-clear-all").addEventListener("click", clearAllFilters);

    $("btn-import-feed")?.addEventListener("click", () => $("cm-feed-file")?.click());
    $("cm-feed-file")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = parseThreatFeed(String(reader.result || ""));
          if (!parsed.length) return;
          customRoutes = [...customRoutes, ...parsed];
          const cityMap = Object.fromEntries(window.CM_CITIES.map((c) => [c.id, c]));
          const nowStr = new Date().toLocaleTimeString([], { hour12: false });
          const newEvents = parsed.map((r, idx) => ({
            id: `STIX-${Date.now().toString().slice(-4)}-${idx + 1}`,
            time: nowStr,
            attacker: `Feed (${r.type})`,
            target: cityMap[r.to]?.label || r.to,
            vector: r.label || r.type,
            port: 443,
            origin: cityMap[r.from]?.label || r.from,
            destination: cityMap[r.to]?.label || r.to,
            severity: "high",
            status: "IMPORTED",
          }));
          streamAttacks = [...newEvents, ...streamAttacks].slice(0, 40);
          const newFeeds = parsed.map((r) => ({
            src: cityMap[r.from]?.label || r.from,
            dst: cityMap[r.to]?.label || r.to,
            type: `${r.type} (Feed)`,
            sev: "high",
            ts: "Imported",
          }));
          feedItems = [...newFeeds, ...feedItems].slice(0, 20);
          if ($("cm-imported-count")) $("cm-imported-count").textContent = String(customRoutes.length);
          $("btn-clear-imported")?.classList.remove("hidden");
          rebuildGlobeArcs();
          renderLeafletArcs();
          renderFeedLists();
          renderCallouts();
          if (activeView === "siem") renderSiem();
        } catch (err) {
          console.error("Threat feed import error:", err);
        } finally {
          e.target.value = "";
        }
      };
      reader.readAsText(file);
    });
    $("btn-clear-imported")?.addEventListener("click", () => {
      customRoutes = [];
      if ($("cm-imported-count")) $("cm-imported-count").textContent = "0";
      $("btn-clear-imported")?.classList.add("hidden");
      rebuildGlobeArcs();
      renderLeafletArcs();
      renderFeedLists();
      renderCallouts();
    });

    const toggleSpin = () => {
      autoSpin = !autoSpin;
      $("btn-globe-rotate").textContent = autoSpin ? "Pause Spin" : "Resume Spin";
    };
    $("btn-globe-rotate").addEventListener("click", toggleSpin);
    $("btn-rail-spin").addEventListener("click", toggleSpin);

    $("siem-search").addEventListener("input", renderSiem);
    $("siem-sev").addEventListener("change", renderSiem);
    $("btn-siem-clear").addEventListener("click", () => {
      $("siem-search").value = "";
      $("siem-sev").value = "all";
      renderSiem();
    });
    $("btn-siem-csv").addEventListener("click", () => {
      let csv = "Time;ID;Attacker;Target;Vector;Port;Origin;Destination;Severity;Status\n";
      filteredSiem().forEach((a) => {
        csv += `"${a.time}";"${a.id}";"${a.attacker}";"${a.target}";"${a.vector}";"${a.port}";"${a.origin}";"${a.destination}";"${a.severity}";"${a.status}"\n`;
      });
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Yousecop_CyberMap_SIEM_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    renderTypePills();
    renderMapLayerButtons();
    renderWaveform();
    renderCallouts();
    renderFeedLists();
    initGlobe();

    $("cm-clock").textContent = new Date().toLocaleTimeString([], { hour12: false });
    setInterval(syncTick, 1000);

    // SOC Wallboard Keyboard Shortcuts (1-4 views, T theme toggle, Space spin)
    document.addEventListener("keydown", (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.metaKey || e.ctrlKey || e.altKey) return;
      const viewKeys = { "1": "globe", "2": "map2d", "3": "feeds", "4": "siem" };
      if (viewKeys[e.key]) {
        switchView(viewKeys[e.key]);
      } else if (e.key.toLowerCase() === "t") {
        setTheme(activeTheme === "toolnova" ? "royal" : "toolnova");
      } else if (e.code === "Space" && activeView === "globe") {
        e.preventDefault();
        toggleSpin();
      }
    });
  });
})();

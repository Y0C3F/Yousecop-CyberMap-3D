/* ============================================================================
   Yousecop-CyberMap-3D — Threat Telemetry & Geospatial Datasets
   Extracted from YouSecOps CyberMap.jsx
   ============================================================================ */

window.CM_PALETTE = {
  RED: "#ff2d55",
  ORANGE: "#ff9f0a",
  BLUE: "#0af0ff",
  PURPLE: "#bf5af2",
  GREEN: "#30d158",
  PINK: "#ff375f",
  TEAL: "#5ac8fa",
};

window.CM_CITIES = [
  { id: "moscow", label: "Moscow", country: "Russia", isoA3: "RUS", lat: 55.75, lng: 37.62, role: "src", col: "#ff2d55", n: 312, group: "APT28 / Sandworm" },
  { id: "beijing", label: "Beijing", country: "China", isoA3: "CHN", lat: 39.91, lng: 116.39, role: "src", col: "#ff375f", n: 287, group: "APT41 / Volt Typhoon" },
  { id: "tehran", label: "Tehran", country: "Iran", isoA3: "IRN", lat: 35.69, lng: 51.39, role: "src", col: "#bf5af2", n: 98, group: "APT33 / Charming Kitten" },
  { id: "pyongyang", label: "Pyongyang", country: "North Korea", isoA3: "PRK", lat: 39.02, lng: 125.75, role: "src", col: "#bf5af2", n: 76, group: "Lazarus Group" },
  { id: "minsk", label: "Minsk", country: "Belarus", isoA3: "BLR", lat: 53.90, lng: 27.57, role: "src", col: "#ff2d55", n: 43, group: "UNC1151 / Ghostwriter" },
  { id: "brasilia", label: "Brasília", country: "Brazil", isoA3: "BRA", lat: -15.78, lng: -47.93, role: "src", col: "#5ac8fa", n: 54, group: "BEC Crime Groups" },
  { id: "lagos", label: "Lagos", country: "Nigeria", isoA3: "NGA", lat: 6.46, lng: 3.39, role: "src", col: "#ff9f0a", n: 31, group: "BEC / Carding" },
  { id: "bucharest", label: "Bucharest", country: "Romania", isoA3: "ROU", lat: 44.43, lng: 26.10, role: "src", col: "#ff9f0a", n: 29, group: "Ransomware Affiliates" },
  { id: "newyork", label: "New York", country: "United States", isoA3: "USA", lat: 40.71, lng: -74.01, role: "dst", col: "#0af0ff", n: 224, group: "US Financial Sector" },
  { id: "london", label: "London", country: "United Kingdom", isoA3: "GBR", lat: 51.51, lng: -0.12, role: "dst", col: "#ff9f0a", n: 178, group: "UK Gov / Finance" },
  { id: "berlin", label: "Berlin", country: "Germany", isoA3: "DEU", lat: 52.52, lng: 13.40, role: "dst", col: "#ff9f0a", n: 142, group: "EU Institutions / Industrial" },
  { id: "paris", label: "Paris", country: "France", isoA3: "FRA", lat: 48.86, lng: 2.35, role: "dst", col: "#ff9f0a", n: 119, group: "French Gov / Telecom" },
  { id: "tokyo", label: "Tokyo", country: "Japan", isoA3: "JPN", lat: 35.69, lng: 139.69, role: "dst", col: "#0af0ff", n: 134, group: "Japanese Defense / Tech" },
  { id: "seoul", label: "Seoul", country: "South Korea", isoA3: "KOR", lat: 37.57, lng: 126.98, role: "dst", col: "#0af0ff", n: 98, group: "Korean Finance / Crypto" },
  { id: "sydney", label: "Sydney", country: "Australia", isoA3: "AUS", lat: -33.87, lng: 151.21, role: "dst", col: "#30d158", n: 47, group: "AU Critical Infrastructure" },
  { id: "singapore", label: "Singapore", country: "Singapore", isoA3: "SGP", lat: 1.35, lng: 103.82, role: "dst", col: "#5ac8fa", n: 78, group: "ASEAN Finance / Logistics" },
  { id: "chicago", label: "Chicago", country: "United States", isoA3: "USA", lat: 41.88, lng: -87.63, role: "dst", col: "#0af0ff", n: 87, group: "US Manufacturing / Healthcare" },
  { id: "dubai", label: "Dubai", country: "UAE", isoA3: "ARE", lat: 25.20, lng: 55.27, role: "dst", col: "#5ac8fa", n: 62, group: "UAE Gov / Energy" },
];

window.CM_ROUTES = [
  { from: "moscow", to: "newyork", type: "Ransomware", col: "#ff2d55", dur: 3.2 },
  { from: "beijing", to: "berlin", type: "APT/C2", col: "#ff375f", dur: 4.1 },
  { from: "tehran", to: "dubai", type: "DDoS", col: "#ff9f0a", dur: 2.8 },
  { from: "pyongyang", to: "seoul", type: "Phishing", col: "#bf5af2", dur: 2.5 },
  { from: "moscow", to: "london", type: "Wiper", col: "#ff2d55", dur: 3.6 },
  { from: "beijing", to: "tokyo", type: "Espionage", col: "#ff375f", dur: 3.0 },
  { from: "minsk", to: "paris", type: "Ransomware", col: "#ff2d55", dur: 3.8 },
  { from: "brasilia", to: "chicago", type: "BEC Fraud", col: "#5ac8fa", dur: 4.5 },
  { from: "lagos", to: "london", type: "BEC Fraud", col: "#5ac8fa", dur: 4.2 },
  { from: "bucharest", to: "berlin", type: "Carding", col: "#ff9f0a", dur: 2.9 },
  { from: "moscow", to: "singapore", type: "APT/C2", col: "#ff375f", dur: 4.8 },
  { from: "beijing", to: "sydney", type: "Espionage", col: "#ff375f", dur: 5.2 },
  { from: "tehran", to: "newyork", type: "DDoS", col: "#ff9f0a", dur: 3.3 },
  { from: "pyongyang", to: "chicago", type: "Phishing", col: "#bf5af2", dur: 4.0 },
];

window.CM_SRCS = ["Moscow, RU", "Beijing, CN", "Tehran, IR", "Pyongyang, KP", "Minsk, BY", "Lagos, NG", "Bucharest, RO", "Brasília, BR"];
window.CM_DSTS = ["New York, US", "London, GB", "Berlin, DE", "Paris, FR", "Tokyo, JP", "Seoul, KR", "Singapore, SG", "Chicago, US"];
window.CM_TYPES = ["Ransomware", "APT C2", "DDoS", "Phishing", "BEC Fraud", "Wiper", "Carding", "Espionage", "Supply Chain"];
window.CM_SEVS = ["critical", "critical", "critical", "high", "high", "medium"];

window.CM_TOP_ORIGINS = [
  { flag: "🇷🇺", name: "Russia", n: 312, col: "#ff2d55", group: "APT28, Sandworm, Turla" },
  { flag: "🇨🇳", name: "China", n: 287, col: "#ff375f", group: "APT41, Volt Typhoon, APT10" },
  { flag: "🇺🇸", name: "USA (Botnets)", n: 156, col: "#ff9f0a", group: "Criminal botnet infrastructure" },
  { flag: "🇮🇷", name: "Iran", n: 98, col: "#bf5af2", group: "APT33, APT34, Charming Kitten" },
  { flag: "🇰🇵", name: "N. Korea", n: 76, col: "#bf5af2", group: "Lazarus Group, BlueNoroff" },
  { flag: "🇧🇷", name: "Brazil", n: 54, col: "#5ac8fa", group: "BEC, Banking Trojan groups" },
  { flag: "🇧🇾", name: "Belarus", n: 43, col: "#ff2d55", group: "UNC1151, Ghostwriter" },
  { flag: "🇳🇬", name: "Nigeria", n: 31, col: "#ff9f0a", group: "BEC, SilverTerrier" },
];

window.CM_ATK_TYPES = [
  { label: "Ransomware", n: 634, col: "#ff2d55" },
  { label: "APT / State", n: 412, col: "#ff375f" },
  { label: "DDoS", n: 389, col: "#ff9f0a" },
  { label: "Phishing", n: 354, col: "#bf5af2" },
  { label: "Cryptojacking", n: 211, col: "#5ac8fa" },
  { label: "BEC / Fraud", n: 198, col: "#0af0ff" },
  { label: "Supply Chain", n: 87, col: "#30d158" },
  { label: "Wiper", n: 43, col: "#ff2d55" },
];

window.CM_MAP_PROVIDERS = {
  satellite: {
    id: "satellite",
    name: "🛰️ Satellite Réel HD",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri World Imagery (HD Satellite)",
    maxZoom: 19,
  },
  cyberdark: {
    id: "cyberdark",
    name: "🌌 Kaspersky Cyber Dark",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri Dark Canvas",
    maxZoom: 16,
  },
  osm: {
    id: "osm",
    name: "🗺️ OpenStreetMap",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  },
};

window.CM_STREAM_SEEDS = {
  attackers: ["APT28 (Fancy Bear)", "Lazarus Group", "LockBit 3.0", "APT41 (Double Dragon)", "Charming Kitten", "RansomHub", "Volt Typhoon", "LulzSec Morocco", "Sandworm", "Rhysida Affiliate", "Black Basta", "UNC1151"],
  targets: ["US Department of Defense", "NHS Healthcare Trust", "Deutsche Bank AG", "Tokyo Energy Grid", "Seoul Crypto Exchange", "Moroccan Customs Registry", "Airbus France", "Siemens Industrial SCADA", "Sydney Port Authority", "UK Ministry of Defence"],
  vectors: ["Log4Shell RCE (CVE-2021-44228)", "Shellshock Bash RCE", "SSH Brute-Force Probing", "SQL Injection in REST API", "Kubernetes API Exploit", "Active Directory Privilege Esc.", "Spring4Shell (CVE-2022-22965)", "Out-of-Bound Buffer Overflow", "SMBv3 Remote Code Execution", "Kerberoasting Attack"],
  ports: [22, 80, 443, 3389, 445, 8080, 21, 23, 1521, 5060],
  origins: [["Russia", "🇷🇺"], ["China", "🇨🇳"], ["North Korea", "🇰🇵"], ["Iran", "🇮🇷"], ["Belarus", "🇧🇾"], ["Brazil", "🇧🇷"], ["Nigeria", "🇳🇬"], ["Romania", "🇷🇴"]],
  destinations: [["United States", "🇺🇸"], ["United Kingdom", "🇬🇧"], ["Germany", "🇩🇪"], ["France", "🇫🇷"], ["Japan", "🇯🇵"], ["South Korea", "🇰🇷"], ["Singapore", "🇸🇬"], ["Australia", "🇦🇺"]],
  severities: ["critical", "critical", "high", "high", "medium", "low"],
  statuses: ["Blocked", "Blocked", "Blocked", "Mitigated", "Detected", "Active"],
};

window.CM_FEEDS_INIT = {
  radware: {
    stats: { peakRate: "842 Gbps", activeDdos: 47, targetSector: "Financial Services" },
    logs: [
      { ts: "10s ago", type: "SYN Flood", target: "Deutsche Bank AG", rate: "240 Gbps" },
      { ts: "45s ago", type: "DNS Amplification", target: "Rabat Telecom Hub", rate: "180 Gbps" },
    ],
  },
  fortiGuard: {
    stats: { activeIps: 1842, activeC2: 84, malwareBlocked: 945201 },
    logs: [
      { ts: "5s ago", threat: "SMB.Remote.Code.Execution", target: "US DoD host", action: "BLOCKED" },
      { ts: "20s ago", threat: "Trojan.Agent.Generic", target: "Paris Admin Server", action: "QUARANTINED" },
    ],
  },
  secureGateway: {
    stats: { spamBlocked: 42938, malAttachments: 1402, proxyAlerts: 14 },
    logs: [
      { ts: "2s ago", type: "Phishing attachment", sender: "bounce@scamparty.xyz", action: "STRIPPED" },
      { ts: "30s ago", type: "Credential Harvesting Link", sender: "hr-support@officemail.com", action: "BLOCKED" },
    ],
  },
  httpcs: {
    stats: { xssBlocked: 482, sqliBlocked: 1429, traversalAlerts: 84 },
    logs: [
      { ts: "1s ago", attack: "SQLi (UNION SELECT)", path: "/api/v1/auth/login", src: "185.220.101.5" },
      { ts: "12s ago", attack: "Directory Traversal", path: "/../../etc/passwd", src: "92.118.160.2" },
    ],
  },
};

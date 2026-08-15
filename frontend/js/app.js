/* Bangalore Pincode Explorer — frontend logic
 * Talks to the Express backend at API_BASE. Falls back to a small
 * embedded sample if the backend isn't reachable, so the UI still works
 * for a quick look without the server running.
 */

const API_BASE = "http://localhost:5000/api";

const FALLBACK_DATA = [
  { pincode: "560001", area: "Bangalore GPO / City Market", zone: "Central" },
  { pincode: "560034", area: "Koramangala", zone: "South" },
  { pincode: "560038", area: "Indiranagar", zone: "East" },
  { pincode: "560066", area: "Whitefield", zone: "East" },
  { pincode: "560100", area: "Electronic City", zone: "South" },
  { pincode: "560102", area: "HSR Layout", zone: "South" },
  { pincode: "560003", area: "Malleshwaram", zone: "Central" },
  { pincode: "560011", area: "Rajajinagar", zone: "West" },
  { pincode: "560080", area: "Yelahanka New Town", zone: "North" },
  { pincode: "560037", area: "Marathahalli", zone: "East" }
];

const state = {
  all: [],
  zones: [],
  activeZone: null,
  query: "",
  usingFallback: false
};

const el = {
  searchInput: document.getElementById("search-input"),
  zoneChips: document.getElementById("zone-chips"),
  cardGrid: document.getElementById("card-grid"),
  emptyState: document.getElementById("empty-state"),
  resultCount: document.getElementById("result-count"),
  apiDot: document.getElementById("api-dot"),
  apiText: document.getElementById("api-text"),
  overlay: document.getElementById("detail-overlay"),
  detailClose: document.getElementById("detail-close"),
  detailPincode: document.getElementById("detail-pincode"),
  detailArea: document.getElementById("detail-area"),
  detailZone: document.getElementById("detail-zone")
};

async function init() {
  el.apiDot.classList.add("pulsing");
  try {
    const res = await fetch(`${API_BASE}/pincodes`);
    if (!res.ok) throw new Error("bad response");
    state.all = await res.json();
    state.usingFallback = false;
    el.apiDot.classList.remove("pulsing");
    el.apiDot.classList.add("ok");
    el.apiText.textContent = "connected to API";
  } catch (err) {
    state.all = FALLBACK_DATA;
    state.usingFallback = true;
    el.apiDot.classList.remove("pulsing");
    el.apiText.textContent = "offline sample data (start the backend for the full directory)";
  }

  state.zones = [...new Set(state.all.map((p) => p.zone))].sort();
  renderZoneChips();
  render();

  el.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value.trim().toLowerCase();
    render();
  });

  el.detailClose.addEventListener("click", closeDetail);
  el.overlay.addEventListener("click", (e) => {
    if (e.target === el.overlay) closeDetail();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDetail();
  });
}

function renderZoneChips() {
  el.zoneChips.innerHTML = "";

  const allChip = makeChip("All zones", null);
  el.zoneChips.appendChild(allChip);

  state.zones.forEach((zone) => {
    el.zoneChips.appendChild(makeChip(zone, zone));
  });
}

function makeChip(label, value) {
  const btn = document.createElement("button");
  btn.className = "chip" + (state.activeZone === value ? " active" : "");
  btn.textContent = label;
  btn.type = "button";
  btn.addEventListener("click", () => {
    state.activeZone = value;
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
  return btn;
}

function getFiltered() {
  return state.all.filter((p) => {
    const matchesZone = !state.activeZone || p.zone === state.activeZone;
    const matchesQuery =
      !state.query ||
      p.pincode.includes(state.query) ||
      p.area.toLowerCase().includes(state.query) ||
      p.zone.toLowerCase().includes(state.query);
    return matchesZone && matchesQuery;
  });
}

function render() {
  const results = getFiltered();

  el.resultCount.textContent = `${results.length} ${
    results.length === 1 ? "entry" : "entries"
  } in the directory`;

  el.cardGrid.innerHTML = "";

  if (results.length === 0) {
    el.emptyState.hidden = false;
    return;
  }
  el.emptyState.hidden = true;

  results
    .slice()
    .sort((a, b) => a.pincode.localeCompare(b.pincode))
    .forEach((p) => el.cardGrid.appendChild(makeCard(p)));
}

function makeCard(p) {
  const card = document.createElement("button");
  card.className = "pin-card";
  card.type = "button";
  card.innerHTML = `
    <span class="pin-zone-tag">${p.zone}</span>
    <div class="pin-code">${p.pincode}</div>
    <div class="pin-area">${p.area}</div>
  `;
  card.addEventListener("click", () => openDetail(p));
  return card;
}

function openDetail(p) {
  el.detailPincode.textContent = p.pincode;
  el.detailArea.textContent = p.area;
  el.detailZone.textContent = p.zone;
  el.overlay.hidden = false;
}

function closeDetail() {
  el.overlay.hidden = true;
}

init();

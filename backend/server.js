const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Load pincode data once at startup
const DATA_PATH = path.join(__dirname, "data", "pincodes.json");
let pincodes = [];

function loadData() {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  pincodes = JSON.parse(raw);
}
loadData();

// --- Routes ---

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", total: pincodes.length });
});

// Get all pincodes (optionally filter by zone)
app.get("/api/pincodes", (req, res) => {
  const { zone } = req.query;
  if (zone) {
    const filtered = pincodes.filter(
      (p) => p.zone.toLowerCase() === String(zone).toLowerCase()
    );
    return res.json(filtered);
  }
  res.json(pincodes);
});

// Search by pincode or area name: /api/pincodes/search?q=koramangala
app.get("/api/pincodes/search", (req, res) => {
  const q = (req.query.q || "").trim().toLowerCase();
  if (!q) return res.json(pincodes);

  const results = pincodes.filter(
    (p) =>
      p.pincode.includes(q) ||
      p.area.toLowerCase().includes(q) ||
      p.zone.toLowerCase().includes(q)
  );
  res.json(results);
});

// List distinct zones
app.get("/api/zones", (req, res) => {
  const zones = [...new Set(pincodes.map((p) => p.zone))].sort();
  res.json(zones);
});

// Get a single pincode's details
app.get("/api/pincodes/:code", (req, res) => {
  const match = pincodes.find((p) => p.pincode === req.params.code);
  if (!match) {
    return res.status(404).json({ error: "Pincode not found" });
  }
  res.json(match);
});

app.listen(PORT, () => {
  console.log(`Bangalore Pincode Explorer API running on http://localhost:${PORT}`);
});

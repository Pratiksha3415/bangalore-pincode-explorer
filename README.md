# Bangalore Pincode Explorer

A small full-stack reference app for looking up Bangalore (Bengaluru) postal codes and their areas — search by pincode or locality name, filter by zone, and browse a catalog-card view of the city's postal grid.

- **Backend:** Node.js + Express REST API
- **Frontend:** Vanilla HTML/CSS/JS (no build step, no framework)
- **Data:** ~90 curated Bangalore pincode → area → zone entries (`backend/data/pincodes.json`)

## Project structure

```
bangalore-pincode-explorer/
├── backend/
│   ├── server.js           # Express API
│   ├── package.json
│   └── data/
│       └── pincodes.json   # pincode dataset
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
└── README.md
```

## Getting started

### 1. Run the backend

```bash
cd backend
npm install
npm start
```

The API starts on **http://localhost:5000**.

### 2. Run the frontend

The frontend is static — no build tools needed. From the `frontend/` folder, serve it with any static server, for example:

```bash
cd frontend
npx serve .
# or: python3 -m http.server 8080
```

Then open the printed URL (e.g. `http://localhost:8080`) in your browser.

> The frontend expects the API at `http://localhost:5000/api` (see `API_BASE` in `frontend/js/app.js`). If your backend runs elsewhere, update that constant. If the backend isn't running, the page still loads with a small offline sample so you can see the UI.

## API reference

| Method | Endpoint                       | Description                                   |
|--------|---------------------------------|------------------------------------------------|
| GET    | `/api/health`                   | Health check + total record count             |
| GET    | `/api/pincodes`                 | All pincodes. Optional `?zone=South` filter    |
| GET    | `/api/pincodes/search?q=koramangala` | Search by pincode, area name, or zone     |
| GET    | `/api/pincodes/:code`           | Single pincode lookup, e.g. `/api/pincodes/560034` |
| GET    | `/api/zones`                    | Distinct list of zones                         |

Example:

```bash
curl http://localhost:5000/api/pincodes/search?q=whitefield
```

```json
[{ "pincode": "560066", "area": "Whitefield", "zone": "East" }]
```

## Features

- Live search across pincode, area name, and zone
- Zone filter chips (Central, East, West, North, South)
- Click any entry to open a detail card
- Graceful offline fallback in the UI if the API is unreachable

## Data accuracy

The dataset is a **curated reference list**, hand-compiled to cover well-known Bangalore localities across all postal zones. It is meant for exploration and demo purposes, not as an authoritative source. Bangalore has 260+ post offices in total, and this app covers a representative subset (~90 entries). For dispatch-critical or legal use, always verify against [India Post's official pincode directory](https://www.indiapost.gov.in).

## Extending it

- Add more entries to `backend/data/pincodes.json` (same `{ pincode, area, zone }` shape)
- Swap the JSON file for a real database (SQLite/Postgres) without changing the API contract
- Add a `POST /api/pincodes` route if you want the app to accept new entries
- Deploy the backend (Render/Railway/Fly.io) and point `API_BASE` in `app.js` at the deployed URL

## License

Free to use and modify for personal or educational purposes.

# NIFTY50 Dashboard

A lightweight, static NIFTY dashboard built with **Vite + React + Tailwind** and deployed via **GitHub Pages**.

## Features
- Project-site friendly: `base: '/nifty-50-dash/'`
- Minimal data contract (works with just `tickers` + `lastUpdated`)
- Auto-upgrades when you add richer fields (index summary, gainers/losers, contributors, per-ticker metrics)
- No external UI deps; tiny UI primitives in `src/components/ui/*`
- GitHub Actions workflow that deploys `frontend/dist`

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Deploy (GitHub Pages)
1. Push to `main`. The workflow at `.github/workflows/pages.yml` builds and deploys automatically.
2. Pages URL: `https://<your-user>.github.io/nifty-50-dash/`

## Data
Static JSON served from `frontend/public/data/snapshot.json`. Minimal working shape:

```json
{
  "tickers": ["RELIANCE", "TCS", "INFY"],
  "lastUpdated": "2025-10-02T12:00:00Z"
}
```

Optional richer fields (auto-detected by the UI) are shown in `frontend/public/data/snapshot.example.json`.

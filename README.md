# Expense Tracker

React + TypeScript + Vite. No backend or database: data lives in the browser's `localStorage`.

## Run locally
```
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push to a GitHub repo on the `main` branch.
2. Repo Settings → Pages → Source: **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push.

## Data
Stored only in your browser on this device. Clearing site data erases it, so use
**Export JSON** to back up and **Import JSON** to restore.

# MUI practice pages

Practice pages built with React, Vite and MUI (Material UI). All the content is invented sample content.

## Open the pages online

| Page | Link |
|---|---|
| Store returns (3 steps) | [Open](https://johnl336.github.io/mui-record/pages/returns/) |
| Dinner bill splitter | [Open](https://johnl336.github.io/mui-record/pages/dinner/) |
| City Library reservations | [Open](https://johnl336.github.io/mui-record/pages/library/) |
| Fitness studio with booking | [Open](https://johnl336.github.io/mui-record/pages/booking/) |
| Fitness studio schedule (the "before" version) | [Open](https://johnl336.github.io/mui-record/pages/schedule/) |
| First practice cards (rate your session) | [Open](https://johnl336.github.io/mui-record/pages/practice/) |

The main address, <https://johnl336.github.io/mui-record/>, shows the store returns page too.
The pages fit both desktop and phone screens.

## Run on your computer

```
npm install
npm run dev
```

Then open <http://localhost:5173/>. The same six pages are at `/pages/returns/`, `/pages/dinner/`, `/pages/library/`, `/pages/booking/`, `/pages/schedule/` and `/pages/practice/` (keep the `/` at the end).

## How it is put online

Every upload to the `main` branch builds the site and publishes it with GitHub Pages (see `.github/workflows/deploy.yml`).

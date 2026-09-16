# Paces

A fast, minimal running pace calculator. Enter any two of time, distance, and pace — the third is computed live, along with speed and mile/km splits.

Live at **[paces.setlist.run](https://paces.setlist.run)**.

## Features

- Three-way conversion between time, distance, and pace — edit any field, the others follow
- Miles and kilometers side-by-side; pace shown per mile and per km
- Quick-pick distances for 5K, 10K, half marathon, marathon, and more
- Cumulative split table (miles or km) with a highlighted finish row for fractional distances
- Marathon key points in the split table: every 5K plus the half, in both miles and km
- Speed readout in mph and kph
- Dark mode, persisted state (your last inputs are restored on reload), and one-click reset

## Stack

- [Next.js 15](https://nextjs.org) with `output: 'export'` for a fully static build
- React 18, TypeScript, Tailwind CSS
- [shadcn/ui](https://ui.shadcn.com) primitives (Radix under the hood)
- Deployed as static assets on Cloudflare Pages

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

Static output lands in `out/` and is deployable to any static host.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds and deploys to the `paces` Cloudflare Pages project. The legacy `paces.kaufman.io` host 301s to `paces.setlist.run`, keeping path and query, via a Redirect Rule on the `kaufman.io` Cloudflare zone. Pages `_redirects` can't redirect between domains, so the rule lives in Cloudflare, not this repo.

## Project layout

```
app/              Next.js app-router entry (page, layout, styles)
components/       Footer, icons, and shadcn/ui primitives
lib/              Pace/time math, unit conversions, React hooks
public/           Static assets
```

Built by [setlist.run](https://setlist.run).

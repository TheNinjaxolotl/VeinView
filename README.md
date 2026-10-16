# ExitIQ — Never Get Charged by Surprise

> Congressional App Challenge — Track free trials, detect dark patterns, cancel with confidence.

## What it does

ExitIQ is a **local-first** web app that:
- 🛡️ **Trial Shield** — shows the exact safe date to cancel a trial before charges hit
- 🔍 **Dark Pattern Detector** — paste any cancellation page text; flags manipulative tactics
- 📝 **Cancellation Coach** — generates ready-to-send emails, phone scripts, and dispute letters
- 💰 **Savings Simulator** — animated compound-interest chart showing what you'd save if invested
- 📅 **Cash-flow Calendar** — every renewal shown as a cash-flow event
- 🤖 **AI Assistant** — answers questions about your own subscriptions
- 🧟 **Regret Meter** — monthly check-ins that recommend keep / pause / cancel / downgrade

## Privacy First

All data lives in your browser's `localStorage`. Nothing is sent to any server. No account required. No tracking.

## Running locally

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

## Tech Stack

- **React 18 + Vite 5** — fast, modern
- **Tailwind CSS 3** — consistent design system with custom ExitIQ tokens
- **Framer Motion 11** — micro-interactions and page transitions
- **Recharts** — animated charts for the Savings Simulator
- **Lucide React** — icons
- **date-fns** — date manipulation
- **vite-plugin-pwa** — installable PWA, offline support

## Build

```bash
npm run build   # outputs to dist/
npm run preview # preview the production build
```

## Honesty Rules

ExitIQ never claims to cancel subscriptions on your behalf. All cancellation guides are illustrative and sourced from public knowledge — always verify with the official service. Demo data is clearly labeled as demo.

## Congressional App Challenge

Built for originality, functionality, design, and technical skill. Judged on a 2-minute demo video.

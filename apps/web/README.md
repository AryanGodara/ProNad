# @pronad/web

Marketing site, API explorer, docs, and contact page for ProNad. Wallet-aware via Privy + wagmi for the (forthcoming) `/admin` route.

## Stack

- **Next.js 16** App Router (Turbopack stable)
- **React 19** — Server Components by default; `'use client'` only at the leaves that need browser APIs
- **Tailwind v4** (CSS-first config in `globals.css`)
- **Privy** + **wagmi 2** + **viem 2** for wallet wiring (Monad as a custom chain)
- **JetBrains Mono** + **Inter** via `next/font/google`

## Run locally

From the repo root:

```bash
bun install
bun run dev      # turbo runs every workspace's dev task; web lives at http://localhost:3000
```

Or, just this app:

```bash
cd apps/web && bun run dev
```

## Pages

| Route | Purpose | Components |
|---|---|---|
| `/` | Landing — 9 sections from the design bundle | `_components/landing/*.tsx` |
| `/api` | RFQ API explorer with live POST to the quoter | `_components/api-explorer.tsx` |
| `/docs` | Hand-written docs (MDX migration in v2) | inline |
| `/contact` | Audience-aware contact form | `_components/contact-form.tsx` |

## Environment variables

```bash
# Public — inlined at build, safe to expose
NEXT_PUBLIC_PRIVY_APP_ID=replace-me
NEXT_PUBLIC_QUOTER_URL=http://localhost:8080
NEXT_PUBLIC_DEFAULT_CHAIN_ID=10143
```

If `NEXT_PUBLIC_PRIVY_APP_ID` is empty, the Privy provider is skipped and the app still renders — useful for first-time clones without a Privy account.

## Deploy

See the **Vercel deploy steps** section in the [root README](../../README.md#vercel-deploy-steps).

# DeckFlip 🪵

**Faceless AI video generator for deck builders and deck remodeling contractors.**

Upload before/after photos of a deck build → get a faceless, narration-backed
before/after video optimized for TikTok, Reels, and Shorts. No face time, no editing skills.

> *"This yard had no deck. Now look at it."*
> — DeckFlip auto-generated narration hook

---

## Why This Niche

A finished deck is one of the highest-impact transformations in the trades. A rotted gray
platform or a bare dirt yard becomes a clean Trex composite deck with real stairs, new
railing and lighting. The before/after gap is enormous and it is *the* sales pitch.

**Live view-count evidence (YouTube, verified Dec 31 2026 via `yt-dlp`):**

| Search | Top view counts |
|---|---|
| `deck makeover before and after` | 10.55M · 876K · 86K · 39K |
| `building a deck step by step` | 9.66M · 8.70M · 2.99M · 2.80M · 1.23M |
| `composite deck installation before and after` | 5.34M · 1.57M · 1.46M · 1.19M · 1.10M |
| `outdoor living deck build timelapse` | 2.12M · 1.49M · 447K · 400K · 399K |
| `deck builder transformation` | 1.75M · 507K · 399K · 389K |

**The buyers are already the top creators.** Premier Outdoor Living — a professional deck and
outdoor-living contractor — publishes build timelapses at 2.12M, 1.49M, 447K, 400K and 399K
views. The deck contractor is already making this format; they just cannot produce it for
every job they finish.

**TikTok tags in play:** `#deckbuilding` · `#compositedeck` · `#deckremodel` ·
`#deckmakeover` · `#outdoorliving` · `#beforeandafter` · `#satisfyingprocess` ·
`#homeimprovement`

**Why it works as a product:**

- **Zero audience mismatch.** Every deck contractor already shoots the before and the after —
  usually from a drone or handheld vertical. The raw material already exists.
- **A finished deck is the only ad that matters.** For this buyer the transformation *is* the
  sales pitch. A homeowner signs an $8K–$60K build after seeing the yard go from dirt to deck.
- **The work is inherently faceless.** Footings, ledger, joists, decking, railings, stairs,
  lighting — no presenter needed. Perfect for a faceless model.
- **High ticket, real budget.** A $8K–$60K build means one extra closed job per month pays
  for this many times over.
- **Zero coverage in the portfolio.** No existing app serves deck builders — the portfolio
  covers auto detail, HVAC, tint, pool, lawn, pressure washing, pet, hair, brow, lash, nail,
  tattoo, teeth, golf, combat, flooring, cabinet refinishing, stamped concrete, artificial turf,
  wedding and more — but nothing for decks.

**Comparators checked and rejected:** vinyl siding installation (2.46M top but DIY-skewed —
Home RenoVision DIY and Home Depot lead it, not contractors), basement waterproofing (1.99M,
single-channel concentration, not a visual transformation), foundation repair (max 242K — dead
vertical), vinyl fence installation (max 800K), garage door replacement (max 1.04M).

---

## Stack

- **Backend:** NestJS 11 · TypeScript · MongoDB (Mongoose) · GraphQL (Apollo) · JWT
- **Media:** FFmpeg pipeline · TTS narration service · Cloudinary upload
- **Frontend:** Next.js · React · Material UI (dark theme) · Apollo Client
- **Publishing:** TikTok · Instagram Reels · YouTube Shorts (social accounts module)

---

## Core Features

- **Deck job intake** — job type (build / rebuild / repair / resurface / add-on / custom
  design), deck material (composite, pressure-treated, cedar, IPEX, PVC, metal), deck style
  (small patio → multi-level → wraparound → commercial), before/after images, location.
- **One-click faceless video generation** — 6 render styles:
  `DECK_REVEAL`, `DRONE_TRANSFORM`, `FRAMING_DETAIL`, `OUTDOOR_LIVING`, `BEFORE_AFTER`,
  `FULL_PROJECT_REVEAL`; aspect ratios 9:16 / 1:1 / 16:9.
- **Narration that sells the job** — TTS hooks written for deck contractors, not generic
  home-improvement filler.
- **Trending caption + hashtag library** — per-style captions carrying `#deckbuilding`,
  `#compositedeck`, `#deckremodel`, `#outdoorliving`.
- **Social publishing** — connect TikTok / Instagram / YouTube and publish straight from the
  dashboard.
- **Stripe billing** — Starter / Pro / Team subscriptions with Stripe Checkout, webhook-driven
  subscription state, customer portal, and per-plan monthly video quota enforced on generation.
- **Deployment pipeline** — GitHub Actions CI (typecheck + jest + `next build`), Render blueprint
  for API + static frontend, Dockerfile for container deploys.
- **Launch assets** — landing page copy, cold email / DM / phone scripts, 30-day launch plan and
  activation checklist in `LAUNCH.md`.

---

## Billing

```graphql
query { plans { tier name priceMonthly monthlyVideoQuota features } }
query { myQuota { allowed used limit tier } }
mutation { createCheckoutSession(tier: PRO) { url } }
```

Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and the three `STRIPE_PRICE_*` ids in `.env`.
Without a Stripe key the API still runs and returns a local checkout URL, so the flow is testable
in development.

---

## Getting Started

```bash
# Backend
npm install
cp .env.example .env
npm run start:dev        # http://localhost:4000/graphql

# Frontend
cd frontend
npm install
npm run dev              # http://localhost:3000
```

**Environment:** `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `OPENAI_API_KEY` (TTS),
`TIKTOK_*` / `INSTAGRAM_*` / `YOUTUBE_*` for publishing, `STRIPE_*` for billing.
See `.env.example`.

---

## API (GraphQL)

```graphql
mutation {
  createDeckJob(input: {
    jobType: BUILD
    deckMaterial: COMPOSITE
    deckStyle: TWO_TIER
    beforeImageUrl: "https://..."
    afterImageUrl: "https://..."
  }) { _id }
}

mutation {
  generateVideo(input: {
    deckJobId: "<job id>"
    beforeImageUrl: "https://..."
    afterImageUrl: "https://..."
    style: DRONE_TRANSFORM
    aspectRatio: R9_16
  }) { _id status outputUrl }
}
```

---

## Revenue Model

| Plan | Price | Includes |
|---|---|---|
| Starter | $49/mo | 15 videos/mo |
| Pro | $99/mo | 40 videos/mo + auto-posting |
| Team | $249/mo | 3 seats + API access |

~50–100 Pro subscribers → $5K–$10K/mo.

---

## License

MIT

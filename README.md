# SeatVault — Global AI Subscription Slot Marketplace

> Buy, sell, or gift unused subscription slots for **Claude**, **ChatGPT**, **Cursor**, **Midjourney**, **Perplexity**, **Runway**, **ElevenLabs**, and **Gemini** worldwide — protected by automated escrow, scheduled credential rotation, verified identity badges, real-time analytics, and direct buyer–seller messaging.

![Next.js](https://img.shields.io/badge/Next.js-App%20Router-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%26%20Auth-FFCA28?style=flat-square&logo=firebase&logoColor=000)
![Motion](https://img.shields.io/badge/Motion-Animated%20UI-0052FF?style=flat-square)

---

## Screenshots

### 1. Seamless Glassy Header, Animated Hero & Marketplace Catalog
![SeatVault Hero and Marketplace](docs/screenshots/hero-marketplace.jpg)

### 2. Escrow Settlement, Credential Rotation & Real-Time Analytics Dashboard
![SeatVault Escrow & Analytics Dashboard](docs/screenshots/dashboard-analytics.jpg)

### 3. Interactive AI Stack Savings Calculator, 3-Stage Escrow Protocol & Footer
![SeatVault Savings Calculator and Footer](docs/screenshots/calculator-footer.jpg)

---

## Core Features

- **Buy, Sell, or Give Away Free ($0)** — Publish paid subscription slots with automatic retail-vs-shared savings calculations, or share spare seats with students and builders at **0% platform fee**.
- **Automated Escrow Protection** — Paid seat settlements are held in escrow until the buyer verifies active seat access, with one-click **Release Escrow**, **Dispute Freeze**, and **Seller Refund** workflows.
- **Automated Credential Rotation** — Configure scheduled vault token rotation windows from **6h to 168h** and trigger manual instant credential refreshes from the dashboard without exposing master billing logins.
- **Real-Time Analytics Dashboard** — Live Recharts visualizations tracking monthly earnings, escrow-protected volume, active sharing periods, platform breakdown, and verified identity status.
- **Interactive AI Stack Savings & Earnings Calculator** — Switch between buyer savings and seller seat recovery modes to estimate annual savings or payout across major AI tools.
- **Buyer–Seller Direct Messaging** — Scoped real-time Firestore conversations linked directly to listings so members can confirm workspace access before and during a sharing cycle.
- **Verified Identity Badges & Order-Bound Ratings** — Only authenticated buyers tied to an actual escrow order can publish ratings and reviews, preventing fake reputation scores.
- **Price Tracking Alerts** — Watch specific AI platforms for price drops below a target ceiling or filter exclusively for `$0` community free gifts.
- **Community Forum** — Create threads across Deals, Security, Guides, and Free Gifts with real-time replies and member upvotes.
- **Global Localization & Multi-Currency Display** — Supports **6 languages** (`English`, `Español`, `Français`, `Deutsch`, `日本語`, and `العربية` with automatic RTL layout) and **5 currencies** (`USD`, `EUR`, `GBP`, `JPY`, `AED`), alongside Light and Dark themes.
- **SEO & Performance** — Built on **Next.js App Router** with `next/font/google`, OpenGraph/Twitter metadata, Schema.org JSON-LD structured data, and GPU-accelerated `motion/react` animations.

---

## Architecture & Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js (App Router) + React 19 + TypeScript |
| Styling & Motion | Tailwind CSS v4 (`@tailwindcss/postcss`), `motion/react`, `lucide-react` |
| Data Visualization | Recharts |
| Authentication & Database | Firebase Authentication (Google Sign-In) & Cloud Firestore |
| Security Rules | Hardened `firestore.rules` validated with `@firebase/eslint-plugin-security-rules` |

### Project Structure

```text
├── docs/
│   └── screenshots/              # README UI screenshots
├── public/
│   └── images/                   # Optimized marketplace studio visuals
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind v4 tokens, flat button styles, keyframes
│   │   ├── layout.tsx            # Root layout, Google Fonts, SEO metadata & JSON-LD
│   │   └── page.tsx              # App Router entry point with ErrorBoundary
│   ├── components/
│   │   ├── Navbar.tsx            # Compact glassy floating header + SeatVaultLogo
│   │   ├── HeroSection.tsx       # Flowing cobalt ribbon hero + interactive vault preview
│   │   ├── ProductCard.tsx       # Uniform 3-column subscription seat cards
│   │   ├── SavingsCalculator.tsx # Interactive buyer savings & seller earnings calculator
│   │   ├── EscrowTrustSection.tsx# 3-stage escrow walkthrough, member reviews & FAQ
│   │   ├── DashboardView.tsx     # Analytics charts, escrow controls & token rotation
│   │   ├── MessagesView.tsx      # Scoped buyer–seller real-time messaging
│   │   ├── PriceAlertsView.tsx   # Price ceiling & free-gift trackers
│   │   ├── CommunityForumView.tsx# Topic threads, replies & upvotes
│   │   ├── Footer.tsx            # Multi-column footer with CTA band & regional preferences
│   │   ├── CreateListingModal.tsx
│   │   ├── ListingDetailModal.tsx
│   │   ├── ReviewModal.tsx
│   │   └── ErrorBoundary.tsx
│   ├── lib/
│   │   ├── catalog.ts            # Platform catalog metadata & curated preview listings
│   │   ├── firebase.ts           # SSR-safe Firebase Auth & Firestore client SDK
│   │   └── i18n.ts               # 6-language dictionary & 5-currency formatter
│   ├── types/
│   │   └── marketplace.ts        # Shared TypeScript interfaces
│   └── App.tsx                   # Client workspace state & Firestore realtime subscriptions
├── firebase-blueprint.json       # Firestore schema blueprint
├── firestore.rules               # Role- and ownership-enforced Firestore security rules
├── next.config.ts                # Next.js configuration
└── postcss.config.mjs            # Tailwind CSS v4 PostCSS plugin
```

---

## Firestore Data Model & Security

SeatVault enforces strict ownership and field-level integrity in `firestore.rules`:

- `users/{uid}` — Member profiles, verification badges, and aggregate rating stats.
- `listings/{listingId}` — Paid and `$0` free-gift seat listings with available slot counts and rotation cadence.
- `orders/{orderId}` — Escrow orders (`escrow_held`, `released`, `disputed`, `refunded`) restricted exclusively to the participating buyer and seller.
- `conversations/{conversationId}/messages/{messageId}` — Direct messages scoped to the two participants.
- `reviews/{reviewId}` — Order-bound reviews verified against real buyer orders.
- `priceAlerts/{alertId}` — Private per-user target price and free-gift watchers.
- `forumPosts/{postId}/replies/{replyId}` — Public community discussions with authenticated authorship checks.

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- A configured Firebase project with **Authentication (Google Provider)** and **Cloud Firestore** enabled.

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure Firebase environment variables (or copy firebase-applet-config.example.json to firebase-applet-config.json)
cp .env.example .env.local

# 3. Start the Next.js development server on port 3000
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs Next.js dev server at `http://0.0.0.0:3000` |
| `npm run build` | Builds the production Next.js App Router bundle |
| `npm run start` | Starts the production Next.js server on port `3000` |
| `npm run lint` | Runs TypeScript static type checking (`tsc --noEmit`) |
| `npm run clean` | Removes `.next` and `dist` build artifacts |

---

## License

Apache-2.0

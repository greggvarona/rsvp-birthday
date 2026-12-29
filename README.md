# Enchanted Floral 2nd Birthday Invitation (`rsvp-birthday`)

Next.js (App Router) online birthday invitation with a **dusty pink, warm beige, ivory white, and enchanted garden floral** theme. Includes a wax-seal envelope reveal, live countdown, `.ics` Save-the-Date download, Fairy Garden Wishes wall, RSVP form (capped at 100 guests), and a passcode-protected Host RSVP Dashboard.

Runs locally with zero database setup (JSON fallback) and deploys cleanly to **Vercel + Turso**.

---

## Prerequisites

- **Node.js 18+** (tested on Node 24)
- **npm**

---

## Run Locally (Quick Start)

1. **Clone the repo and install dependencies:**

   ```bash
   git clone https://github.com/greggvarona/rsvp-birthday.git
   cd rsvp-birthday
   npm install
   ```

2. **Start the Next.js dev server:**

   ```bash
   npm run dev
   ```

3. **Open in your browser:**
   - **Invitation:** http://localhost:3456
   - **Host RSVP Dashboard:** http://localhost:3456/host (default passcode: `princess2`)

When `TURSO_DATABASE_URL` is not set, RSVPs and wishes are saved locally in `data/rsvps.json`.

---

## Run Locally with Turso (Optional)

1. Copy the example environment file:

   ```bash
   cp .env.example .env.local
   ```

2. Fill in `.env.local`:

   ```env
   TURSO_DATABASE_URL=libsql://your-db-name-your-org.turso.io
   TURSO_AUTH_TOKEN=your-turso-auth-token
   HOST_PIN=princess2
   ```

   *(To test with a local SQLite file instead of a remote Turso DB, set `TURSO_DATABASE_URL=file:./data/local.db` and leave `TURSO_AUTH_TOKEN` blank.)*

3. Start the dev server (Next.js automatically loads `.env.local`):

   ```bash
   npm run dev
   ```

The `rsvps` table is created automatically on the first request (matching `schema.sql`).

---

## Production Build Locally

```bash
npm run build
npm start
```

---

## Customize Party Details

Edit `party-config.json` to update:
- `childName`, `titlePrefix`, `age`, `headline`, `tagline`
- `eventDateISO`, `eventEndISO`, `displayDate`, `displayTime`
- `venueName`, `venueAddress`, `mapsUrl`
- `dressCode`, `giftNote`, `hostNames`, `hostContact`, `rsvpDeadline`
- `maxGuests` (default: `100`)
- `hostPin` (default: `princess2` — overridable via `HOST_PIN`)
- `schedule` (garden timeline items)

---

## Deploy to Vercel + Turso

1. Create a free database at [turso.tech](https://turso.tech) and copy `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` (or connect Turso from Vercel's Marketplace).
2. Import `greggvarona/rsvp-birthday` in Vercel (Vercel auto-detects Next.js).
3. Add `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and optionally `HOST_PIN` under **Settings → Environment Variables**.
4. Deploy (and optionally attach a custom domain under **Settings → Domains**).

---

## Project Structure

```text
├── data/rsvps.json                # Local JSON fallback storage
├── party-config.json              # Editable party details & 100-guest cap
├── schema.sql                     # Turso/SQLite table schema (auto-applied)
├── next.config.mjs                # Next.js configuration
└── src/
    ├── lib/
    │   ├── config.ts              # Loads party-config.json & host passcode check
    │   └── store.ts               # Turso (@libsql/client) + local JSON store, CSV & ICS helpers
    ├── components/
    │   ├── FloralArtwork.tsx      # Botanical floral garland, fairy toadstool meadow & wax seal SVGs
    │   ├── FloatingPetals.tsx     # Subtle drifting floral petals canvas
    │   └── InvitationClient.tsx   # Interactive invitation, countdown, RSVP form & wishes wall
    └── app/
        ├── layout.tsx             # Google Fonts (Cormorant Garamond & Quicksand) + metadata
        ├── globals.css            # Dusty pink, warm beige, ivory white & sage theme styles
        ├── page.tsx               # SSR Invitation page (/)
        ├── host/page.tsx          # Host RSVP Dashboard (/host)
        └── api/                   # Next.js Route Handlers (/api/*)
```

# Princess & Fairy 2nd Birthday Invitation (`rsvp-birthday`)

Soft-pink princess & fairy online birthday invitation with an interactive wax-seal envelope reveal, live countdown, `.ics` Save-the-Date download, Fairy Wishes Wall, RSVP form (capped at 100 guests), and a passcode-protected Host RSVP Dashboard.

Built for zero-config local development (JSON file storage) and free deployment on **Vercel + Turso**.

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

2. **Start the local server:**

   ```bash
   npm start
   ```

3. **Open in your browser:**
   - **Invitation:** http://localhost:3456
   - **Host RSVP Dashboard:** http://localhost:3456/host (default passcode: `princess2`)

By default (when `TURSO_DATABASE_URL` is not set), RSVPs and wishes are saved locally in `data/rsvps.json`.

> To run on a different port:
> ```bash
> PORT=4000 npm start
> ```

---

## Run Locally with Turso (Optional)

To test against a Turso database (or a local SQLite file via `@libsql/client`):

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Fill in `.env`:

   ```env
   TURSO_DATABASE_URL=libsql://your-db-name-your-org.turso.io
   TURSO_AUTH_TOKEN=your-turso-auth-token
   HOST_PIN=princess2
   ```

   *(For a local SQLite file without a Turso account, set `TURSO_DATABASE_URL=file:./data/local.db` and leave `TURSO_AUTH_TOKEN` blank.)*

3. Start the server with your `.env` loaded:

   ```bash
   node --env-file=.env server.mjs
   ```

The `rsvps` table is created automatically on the first request (see `schema.sql` for the table definition).

---

## Customize Party Details

Edit `party-config.json` to update:
- `childName`, `titlePrefix`, `age`, `headline`, `tagline`
- `eventDateISO`, `eventEndISO`, `displayDate`, `displayTime`
- `venueName`, `venueAddress`, `mapsUrl`
- `dressCode`, `giftNote`, `hostNames`, `hostContact`, `rsvpDeadline`
- `maxGuests` (default: `100`)
- `hostPin` (default: `princess2` — can also be overridden with the `HOST_PIN` environment variable)
- `schedule` (timeline items shown on the invitation)

To clear the sample RSVPs/wishes before sharing the live link, empty `data/rsvps.json` (`[]`) for local mode or remove entries from `/host`.

---

## Deploy to Vercel + Turso

1. **Create a free Turso database:**
   - Sign up at [turso.tech](https://turso.tech), create a database, and copy its `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` (or connect Turso via the Vercel Marketplace).
2. **Import the repo in Vercel:**
   - Import `greggvarona/rsvp-birthday` in Vercel (no build command required; `vercel.json` configures static files and `/api/*` routes).
3. **Set Environment Variables in Vercel** (**Settings → Environment Variables**):
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `HOST_PIN` *(optional, overrides `hostPin` in `party-config.json`)*
4. **Deploy** (and optionally add a custom domain under **Settings → Domains**).

---

## Project Structure

```text
├── api/                 # Vercel serverless API routes (/api/*)
├── data/rsvps.json      # Local JSON fallback storage (used when Turso is not configured)
├── lib/
│   ├── config.mjs       # Loads party-config.json & host passcode check
│   └── store.mjs        # Turso (@libsql/client) + local JSON storage, CSV & ICS helpers
├── public/
│   ├── index.html       # Main invitation page
│   ├── host.html        # Host RSVP dashboard (/host)
│   ├── styles.css       # Soft-pink princess & fairy styling
│   └── app.js           # Envelope reveal, countdown, RSVP form, wishes wall
├── party-config.json    # Editable party details & capacity limit
├── schema.sql           # SQLite/Turso table schema (auto-applied on first request)
├── server.mjs           # Local Node.js dev server (mirrors Vercel routes)
└── vercel.json          # Vercel rewrites and function config
```

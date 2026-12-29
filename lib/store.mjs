import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RSVPS_PATH = path.join(__dirname, '..', 'data', 'rsvps.json');

let pool = null;
let schemaReady = null;
let jsonWriteQueue = Promise.resolve();

function getConnectionString() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

export function isPostgresEnabled() {
  return Boolean(getConnectionString());
}

function getPool() {
  if (!pool) {
    const connectionString = getConnectionString();
    const isLocal =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1') ||
      connectionString.includes('sslmode=disable');

    pool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(`
        CREATE TABLE IF NOT EXISTS rsvps (
          id TEXT PRIMARY KEY,
          guest_name TEXT NOT NULL,
          attending BOOLEAN NOT NULL,
          adults INTEGER NOT NULL DEFAULT 0,
          kids INTEGER NOT NULL DEFAULT 0,
          contact TEXT NOT NULL DEFAULT '',
          dietary TEXT NOT NULL DEFAULT '',
          wish TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  return schemaReady;
}

function rowToRsvp(row) {
  return {
    id: row.id,
    guestName: row.guest_name,
    attending: Boolean(row.attending),
    adults: Number(row.adults) || 0,
    kids: Number(row.kids) || 0,
    contact: row.contact || '',
    dietary: row.dietary || '',
    wish: row.wish || '',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

async function readJsonRsvps() {
  try {
    const raw = await fs.readFile(RSVPS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonRsvps(rsvps) {
  jsonWriteQueue = jsonWriteQueue.then(async () => {
    await fs.mkdir(path.dirname(RSVPS_PATH), { recursive: true });
    const tmp = `${RSVPS_PATH}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(rsvps, null, 2), 'utf8');
    await fs.rename(tmp, RSVPS_PATH);
  });
  return jsonWriteQueue;
}

export async function listRsvps() {
  if (isPostgresEnabled()) {
    await ensureSchema();
    const { rows } = await getPool().query(
      'SELECT id, guest_name, attending, adults, kids, contact, dietary, wish, created_at FROM rsvps ORDER BY created_at ASC'
    );
    return rows.map(rowToRsvp);
  }
  return readJsonRsvps();
}

export function summarize(rsvps, maxGuests = 100) {
  let confirmedGuests = 0;
  let confirmedAdults = 0;
  let confirmedKids = 0;
  let acceptedResponses = 0;
  let declinedResponses = 0;

  for (const r of rsvps) {
    if (r.attending) {
      acceptedResponses += 1;
      confirmedAdults += Number(r.adults) || 0;
      confirmedKids += Number(r.kids) || 0;
      confirmedGuests += (Number(r.adults) || 0) + (Number(r.kids) || 0);
    } else {
      declinedResponses += 1;
    }
  }

  return {
    maxGuests,
    confirmedGuests,
    confirmedAdults,
    confirmedKids,
    remainingSpots: Math.max(0, maxGuests - confirmedGuests),
    acceptedResponses,
    declinedResponses,
    totalResponses: rsvps.length,
  };
}

export function validateRsvpInput(body) {
  const guestName = String(body?.guestName || '').trim().slice(0, 100);
  const attending = Boolean(body?.attending);
  const adults = attending ? Math.max(0, Math.min(10, Number(body?.adults) || 0)) : 0;
  const kids = attending ? Math.max(0, Math.min(10, Number(body?.kids) || 0)) : 0;
  const contact = String(body?.contact || '').trim().slice(0, 120);
  const dietary = String(body?.dietary || '').trim().slice(0, 200);
  const wish = String(body?.wish || '').trim().slice(0, 400);

  if (!guestName) {
    return { error: 'Please enter your name.', status: 400 };
  }
  if (attending && adults + kids < 1) {
    return { error: 'Please include at least 1 guest when attending.', status: 400 };
  }

  return {
    data: { guestName, attending, adults, kids, contact, dietary, wish },
  };
}

export async function createRsvp(input, maxGuests = 100, hostNames = 'the host') {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  if (isPostgresEnabled()) {
    await ensureSchema();
    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      await client.query('LOCK TABLE rsvps IN SHARE ROW EXCLUSIVE MODE');
      const { rows: existingRows } = await client.query(
        'SELECT COALESCE(SUM(adults + kids), 0)::int AS total FROM rsvps WHERE attending = true'
      );
      const currentConfirmed = existingRows[0]?.total || 0;
      const partySize = input.attending ? input.adults + input.kids : 0;

      if (input.attending && currentConfirmed + partySize > maxGuests) {
        await client.query('ROLLBACK');
        const remaining = Math.max(0, maxGuests - currentConfirmed);
        const err = new Error(
          `Only ${remaining} spot(s) remain under the ${maxGuests}-guest limit. Please contact ${hostNames}.`
        );
        err.status = 409;
        throw err;
      }

      const { rows: inserted } = await client.query(
        `INSERT INTO rsvps (id, guest_name, attending, adults, kids, contact, dietary, wish, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, guest_name, attending, adults, kids, contact, dietary, wish, created_at`,
        [id, input.guestName, input.attending, input.adults, input.kids, input.contact, input.dietary, input.wish, createdAt]
      );
      await client.query('COMMIT');

      const all = await listRsvps();
      return { rsvp: rowToRsvp(inserted[0]), summary: summarize(all, maxGuests) };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  const rsvps = await readJsonRsvps();
  const currentSummary = summarize(rsvps, maxGuests);
  if (input.attending && currentSummary.confirmedGuests + input.adults + input.kids > maxGuests) {
    const err = new Error(
      `Only ${currentSummary.remainingSpots} spot(s) remain under the ${maxGuests}-guest limit. Please contact ${hostNames}.`
    );
    err.status = 409;
    throw err;
  }

  const entry = { id, ...input, createdAt };
  rsvps.push(entry);
  await writeJsonRsvps(rsvps);
  return { rsvp: entry, summary: summarize(rsvps, maxGuests) };
}

export async function deleteRsvp(id, maxGuests = 100) {
  if (isPostgresEnabled()) {
    await ensureSchema();
    const result = await getPool().query('DELETE FROM rsvps WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return null;
    }
    const all = await listRsvps();
    return { deleted: id, summary: summarize(all, maxGuests) };
  }

  const rsvps = await readJsonRsvps();
  const next = rsvps.filter((r) => r.id !== id);
  if (next.length === rsvps.length) {
    return null;
  }
  await writeJsonRsvps(next);
  return { deleted: id, summary: summarize(next, maxGuests) };
}

export function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {};
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 64 * 1024) {
        const err = new Error('Payload too large');
        err.status = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        const err = new Error('Invalid JSON');
        err.status = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function formatIcsDate(iso) {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcs(text = '') {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function buildIcs(config) {
  const title = `${config.titlePrefix} ${config.childName}'s ${config.age}nd Birthday`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Princess Fairy Birthday Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@birthday-invite`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(config.eventDateISO)}`,
    `DTEND:${formatIcsDate(config.eventEndISO)}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(`${config.tagline} Dress code: ${config.dressCode}`)}`,
    `LOCATION:${escapeIcs(`${config.venueName}, ${config.venueAddress}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function escapeCsv(val = '') {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsv(rsvps) {
  const header = [
    'Guest Name',
    'Status',
    'Adults',
    'Kids',
    'Total Guests',
    'Contact',
    'Dietary / Notes',
    'Birthday Wish',
    'Submitted At',
  ];
  const rows = rsvps.map((r) => [
    r.guestName,
    r.attending ? 'Attending' : 'Declined',
    r.adults,
    r.kids,
    (Number(r.adults) || 0) + (Number(r.kids) || 0),
    r.contact || '',
    r.dietary || '',
    r.wish || '',
    r.createdAt,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');
const CONFIG_PATH = path.join(__dirname, 'party-config.json');
const RSVPS_PATH = path.join(__dirname, 'data', 'rsvps.json');
const PORT = Number(process.env.PORT || 3456);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

async function readConfig() {
  const raw = await fs.readFile(CONFIG_PATH, 'utf8');
  return JSON.parse(raw);
}

async function readRsvps() {
  try {
    const raw = await fs.readFile(RSVPS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let writeQueue = Promise.resolve();
function writeRsvps(rsvps) {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(RSVPS_PATH), { recursive: true });
    const tmp = `${RSVPS_PATH}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(rsvps, null, 2), 'utf8');
    await fs.rename(tmp, RSVPS_PATH);
  });
  return writeQueue;
}

function summarize(rsvps, maxGuests) {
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

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 64 * 1024) {
        reject(new Error('Payload too large'));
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
        reject(new Error('Invalid JSON'));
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

function escapeCsv(val = '') {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function isHostAuthorized(req, url, config) {
  const headerPin = req.headers['x-host-pin'];
  const queryPin = url.searchParams.get('pin');
  const pin = headerPin || queryPin || '';
  return pin === String(config.hostPin || '');
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (req.method === 'GET' && pathname === '/api/config') {
      const config = await readConfig();
      const { hostPin, ...publicConfig } = config;
      return sendJson(res, 200, publicConfig);
    }

    if (req.method === 'GET' && pathname === '/api/rsvps/summary') {
      const [config, rsvps] = await Promise.all([readConfig(), readRsvps()]);
      return sendJson(res, 200, summarize(rsvps, config.maxGuests || 100));
    }

    if (req.method === 'GET' && pathname === '/api/wishes') {
      const rsvps = await readRsvps();
      const wishes = rsvps
        .filter((r) => r.wish && r.wish.trim().length > 0)
        .map((r) => ({
          id: r.id,
          guestName: r.guestName,
          wish: r.wish.trim(),
          createdAt: r.createdAt,
        }))
        .reverse();
      return sendJson(res, 200, { wishes });
    }

    if (req.method === 'POST' && pathname === '/api/rsvps') {
      const body = await readBody(req);
      const guestName = String(body.guestName || '').trim().slice(0, 100);
      const attending = Boolean(body.attending);
      const adults = attending ? Math.max(0, Math.min(10, Number(body.adults) || 0)) : 0;
      const kids = attending ? Math.max(0, Math.min(10, Number(body.kids) || 0)) : 0;
      const contact = String(body.contact || '').trim().slice(0, 120);
      const dietary = String(body.dietary || '').trim().slice(0, 200);
      const wish = String(body.wish || '').trim().slice(0, 400);

      if (!guestName) {
        return sendJson(res, 400, { error: 'Please enter your name.' });
      }
      if (attending && adults + kids < 1) {
        return sendJson(res, 400, { error: 'Please include at least 1 guest when attending.' });
      }

      const [config, rsvps] = await Promise.all([readConfig(), readRsvps()]);
      const maxGuests = config.maxGuests || 100;
      const currentSummary = summarize(rsvps, maxGuests);

      if (attending && currentSummary.confirmedGuests + adults + kids > maxGuests) {
        return sendJson(res, 409, {
          error: `Only ${currentSummary.remainingSpots} spot(s) remain under the ${maxGuests}-guest limit. Please contact ${config.hostNames || 'the host'}.`,
        });
      }

      const entry = {
        id: crypto.randomUUID(),
        guestName,
        attending,
        adults,
        kids,
        contact,
        dietary,
        wish,
        createdAt: new Date().toISOString(),
      };

      rsvps.push(entry);
      await writeRsvps(rsvps);

      return sendJson(res, 201, {
        rsvp: entry,
        summary: summarize(rsvps, maxGuests),
      });
    }

    if (req.method === 'GET' && pathname === '/api/host/rsvps') {
      const config = await readConfig();
      if (!isHostAuthorized(req, url, config)) {
        return sendJson(res, 401, { error: 'Invalid host passcode.' });
      }
      const rsvps = await readRsvps();
      return sendJson(res, 200, {
        summary: summarize(rsvps, config.maxGuests || 100),
        rsvps: [...rsvps].reverse(),
      });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/host/rsvps/')) {
      const config = await readConfig();
      if (!isHostAuthorized(req, url, config)) {
        return sendJson(res, 401, { error: 'Invalid host passcode.' });
      }
      const id = decodeURIComponent(pathname.slice('/api/host/rsvps/'.length));
      const rsvps = await readRsvps();
      const next = rsvps.filter((r) => r.id !== id);
      if (next.length === rsvps.length) {
        return sendJson(res, 404, { error: 'RSVP not found.' });
      }
      await writeRsvps(next);
      return sendJson(res, 200, {
        deleted: id,
        summary: summarize(next, config.maxGuests || 100),
      });
    }

    if (req.method === 'GET' && pathname === '/api/host/export.csv') {
      const config = await readConfig();
      if (!isHostAuthorized(req, url, config)) {
        return sendJson(res, 401, { error: 'Invalid host passcode.' });
      }
      const rsvps = await readRsvps();
      const header = ['Guest Name', 'Status', 'Adults', 'Kids', 'Total Guests', 'Contact', 'Dietary / Notes', 'Birthday Wish', 'Submitted At'];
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
      const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="birthday-rsvps.csv"',
      });
      return res.end(csv);
    }

    if (req.method === 'GET' && pathname === '/api/calendar.ics') {
      const config = await readConfig();
      const title = `${config.titlePrefix} ${config.childName}'s 2nd Birthday`;
      const ics = [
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
      res.writeHead(200, {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="${(config.childName || 'birthday').toLowerCase()}-2nd-birthday.ics"`,
      });
      return res.end(ics);
    }

    // Static files
    let relPath = pathname === '/' ? '/index.html' : pathname === '/host' ? '/host.html' : pathname;
    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(PUBLIC_DIR, safePath);
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    try {
      const stat = await fs.stat(filePath);
      if (stat.isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const content = await fs.readFile(filePath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        return res.end(content);
      }
    } catch {
      // fall through to 404
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Birthday invitation server running at http://localhost:${PORT}`);
});

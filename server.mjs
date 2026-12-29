import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import configHandler from './api/config.mjs';
import wishesHandler from './api/wishes.mjs';
import calendarHandler from './api/calendar.mjs';
import rsvpsHandler from './api/rsvps/index.mjs';
import rsvpsSummaryHandler from './api/rsvps/summary.mjs';
import hostRsvpsHandler from './api/host/rsvps/index.mjs';
import hostRsvpDeleteHandler from './api/host/rsvps/[id].mjs';
import hostExportHandler from './api/host/export.mjs';
import { isPostgresEnabled } from './lib/store.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');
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

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (pathname === '/api/config') return await configHandler(req, res);
    if (pathname === '/api/wishes') return await wishesHandler(req, res);
    if (pathname === '/api/calendar.ics' || pathname === '/api/calendar') {
      return await calendarHandler(req, res);
    }
    if (pathname === '/api/rsvps') return await rsvpsHandler(req, res);
    if (pathname === '/api/rsvps/summary') return await rsvpsSummaryHandler(req, res);
    if (pathname === '/api/host/rsvps') return await hostRsvpsHandler(req, res);
    if (pathname.startsWith('/api/host/rsvps/')) {
      req.query = { id: decodeURIComponent(pathname.slice('/api/host/rsvps/'.length)) };
      return await hostRsvpDeleteHandler(req, res);
    }
    if (pathname === '/api/host/export.csv' || pathname === '/api/host/export') {
      return await hostExportHandler(req, res);
    }

    const relPath = pathname === '/' ? '/index.html' : pathname === '/host' ? '/host.html' : pathname;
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
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const mode = isPostgresEnabled() ? 'Postgres (DATABASE_URL/POSTGRES_URL)' : 'Local JSON (data/rsvps.json)';
  console.log(`Birthday invitation server running at http://localhost:${PORT} [${mode}]`);
});

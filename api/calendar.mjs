import { readConfig } from '../lib/config.mjs';
import { buildIcs, sendJson } from '../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const config = await readConfig();
    const ics = buildIcs(config);
    const filename = `${(config.childName || 'birthday').toLowerCase()}-2nd-birthday.ics`;
    res.writeHead(200, {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
    res.end(req.method === 'HEAD' ? '' : ics);
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to generate calendar invite' });
  }
}

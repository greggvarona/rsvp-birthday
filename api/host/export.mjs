import { isHostAuthorized, readConfig } from '../../lib/config.mjs';
import { buildCsv, listRsvps, sendJson } from '../../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const config = await readConfig();
    if (!isHostAuthorized(req, config)) {
      return sendJson(res, 401, { error: 'Invalid host passcode.' });
    }
    const rsvps = await listRsvps();
    const csv = buildCsv(rsvps);
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="birthday-rsvps.csv"',
    });
    res.end(csv);
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to export CSV' });
  }
}

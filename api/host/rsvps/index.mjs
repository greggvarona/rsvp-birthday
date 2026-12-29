import { isHostAuthorized, readConfig } from '../../../lib/config.mjs';
import { listRsvps, sendJson, summarize } from '../../../lib/store.mjs';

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
    return sendJson(res, 200, {
      summary: summarize(rsvps, config.maxGuests || 100),
      rsvps: [...rsvps].reverse(),
    });
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to load RSVPs' });
  }
}

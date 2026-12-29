import { readConfig } from '../../lib/config.mjs';
import { listRsvps, sendJson, summarize } from '../../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const [config, rsvps] = await Promise.all([readConfig(), listRsvps()]);
    return sendJson(res, 200, summarize(rsvps, config.maxGuests || 100));
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to load RSVP summary' });
  }
}

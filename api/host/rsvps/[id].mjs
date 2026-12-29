import { isHostAuthorized, readConfig } from '../../../lib/config.mjs';
import { deleteRsvp, sendJson } from '../../../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const config = await readConfig();
    if (!isHostAuthorized(req, config)) {
      return sendJson(res, 401, { error: 'Invalid host passcode.' });
    }
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const id = req.query?.id || decodeURIComponent(url.pathname.split('/').pop() || '');
    if (!id) {
      return sendJson(res, 400, { error: 'Missing RSVP id.' });
    }
    const result = await deleteRsvp(id, config.maxGuests || 100);
    if (!result) {
      return sendJson(res, 404, { error: 'RSVP not found.' });
    }
    return sendJson(res, 200, result);
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to delete RSVP' });
  }
}

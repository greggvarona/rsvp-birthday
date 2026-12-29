import { readConfig } from '../../lib/config.mjs';
import { createRsvp, readJsonBody, sendJson, validateRsvpInput } from '../../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const body = await readJsonBody(req);
    const validated = validateRsvpInput(body);
    if (validated.error) {
      return sendJson(res, validated.status || 400, { error: validated.error });
    }
    const config = await readConfig();
    const result = await createRsvp(
      validated.data,
      config.maxGuests || 100,
      config.hostNames || 'the host'
    );
    return sendJson(res, 201, result);
  } catch (err) {
    console.error(err);
    return sendJson(res, err.status || 500, { error: err.message || 'Could not save RSVP' });
  }
}

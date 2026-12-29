import { readConfig, getPublicConfig } from '../lib/config.mjs';
import { sendJson } from '../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const config = await readConfig();
    return sendJson(res, 200, getPublicConfig(config));
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to load configuration' });
  }
}

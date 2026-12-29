import { listRsvps, sendJson } from '../lib/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const rsvps = await listRsvps();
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
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Failed to load wishes' });
  }
}

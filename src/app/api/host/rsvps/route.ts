import { NextResponse } from 'next/server';
import { isHostAuthorized, readConfig } from '@/lib/config';
import { listRsvps, summarize } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const config = await readConfig();
    if (!isHostAuthorized(req, config)) {
      return NextResponse.json({ error: 'Invalid host passcode.' }, { status: 401 });
    }
    const rsvps = await listRsvps();
    return NextResponse.json({
      summary: summarize(rsvps, config.maxGuests || 100),
      rsvps: [...rsvps].reverse(),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to load RSVPs' }, { status: 500 });
  }
}

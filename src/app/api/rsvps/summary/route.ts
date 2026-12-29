import { NextResponse } from 'next/server';
import { readConfig } from '@/lib/config';
import { listRsvps, summarize } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [config, rsvps] = await Promise.all([readConfig(), listRsvps()]);
    return NextResponse.json(summarize(rsvps, config.maxGuests || 100));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to load RSVP summary' }, { status: 500 });
  }
}

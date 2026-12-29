import { NextResponse } from 'next/server';
import { extractWishes, listRsvps } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rsvps = await listRsvps();
    return NextResponse.json({ wishes: extractWishes(rsvps) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to load wishes' }, { status: 500 });
  }
}

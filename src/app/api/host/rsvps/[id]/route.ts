import { NextResponse } from 'next/server';
import { isHostAuthorized, readConfig } from '@/lib/config';
import { deleteRsvp } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const config = await readConfig();
    if (!isHostAuthorized(req, config)) {
      return NextResponse.json({ error: 'Invalid host passcode.' }, { status: 401 });
    }
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: 'Missing RSVP id.' }, { status: 400 });
    }
    const result = await deleteRsvp(decodeURIComponent(id), config.maxGuests || 100);
    if (!result) {
      return NextResponse.json({ error: 'RSVP not found.' }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to delete RSVP' }, { status: 500 });
  }
}

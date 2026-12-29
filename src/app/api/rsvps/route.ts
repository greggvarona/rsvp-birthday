import { NextResponse } from 'next/server';
import { readConfig } from '@/lib/config';
import { createRsvp, StoreError, validateRsvpInput } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const validated = validateRsvpInput(body);
    if (validated.error || !validated.data) {
      return NextResponse.json({ error: validated.error }, { status: validated.status || 400 });
    }
    const config = await readConfig();
    const result = await createRsvp(
      validated.data,
      config.maxGuests || 100,
      config.hostNames || 'the host'
    );
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error(err);
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Could not save RSVP' }, { status: 500 });
  }
}

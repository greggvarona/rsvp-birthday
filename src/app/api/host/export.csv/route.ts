import { NextResponse } from 'next/server';
import { isHostAuthorized, readConfig } from '@/lib/config';
import { buildCsv, listRsvps } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const config = await readConfig();
    if (!isHostAuthorized(req, config)) {
      return NextResponse.json({ error: 'Invalid host passcode.' }, { status: 401 });
    }
    const rsvps = await listRsvps();
    const csv = buildCsv(rsvps);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="birthday-rsvps.csv"',
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 });
  }
}

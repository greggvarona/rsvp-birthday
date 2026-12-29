import { NextResponse } from 'next/server';
import { readConfig } from '@/lib/config';
import { buildIcs } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await readConfig();
    const ics = buildIcs(config);
    const filename = `${(config.childName || 'birthday').toLowerCase()}-2nd-birthday.ics`;
    return new NextResponse(ics, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to generate calendar invite' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getPublicConfig, readConfig } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await readConfig();
    return NextResponse.json(getPublicConfig(config));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to load configuration' }, { status: 500 });
  }
}

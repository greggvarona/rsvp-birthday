import fs from 'node:fs/promises';
import path from 'node:path';

export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
}

export interface PartyConfig {
  childName: string;
  titlePrefix: string;
  age: number;
  headline: string;
  tagline: string;
  eventDateISO: string;
  eventEndISO: string;
  displayDate: string;
  displayTime: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  dressCode: string;
  giftNote: string;
  hostNames: string;
  hostContact: string;
  rsvpDeadline: string;
  maxGuests: number;
  hostPin: string;
  schedule: ScheduleItem[];
}

export type PublicPartyConfig = Omit<PartyConfig, 'hostPin'>;

const CONFIG_PATH = path.join(process.cwd(), 'party-config.json');

export async function readConfig(): Promise<PartyConfig> {
  const raw = await fs.readFile(CONFIG_PATH, 'utf8');
  const config = JSON.parse(raw) as PartyConfig;
  if (process.env.HOST_PIN) {
    config.hostPin = process.env.HOST_PIN;
  }
  return config;
}

export function getPublicConfig(config: PartyConfig): PublicPartyConfig {
  const { hostPin: _pin, ...publicConfig } = config;
  return publicConfig;
}

export function isHostAuthorized(req: Request, config: PartyConfig): boolean {
  const url = new URL(req.url);
  const headerPin = req.headers.get('x-host-pin');
  const queryPin = url.searchParams.get('pin');
  const pin = String(headerPin || queryPin || '');
  return pin.length > 0 && pin === String(config.hostPin || '');
}

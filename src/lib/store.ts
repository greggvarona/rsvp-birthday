import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient, type Client, type Row } from '@libsql/client';
import type { PartyConfig } from './config';

export interface RsvpEntry {
  id: string;
  guestName: string;
  attending: boolean;
  adults: number;
  kids: number;
  contact: string;
  dietary: string;
  wish: string;
  createdAt: string;
}

export interface RsvpInput {
  guestName: string;
  attending: boolean;
  adults: number;
  kids: number;
  contact: string;
  dietary: string;
  wish: string;
}

export interface RsvpSummary {
  maxGuests: number;
  confirmedGuests: number;
  confirmedAdults: number;
  confirmedKids: number;
  remainingSpots: number;
  acceptedResponses: number;
  declinedResponses: number;
  totalResponses: number;
}

export interface WishItem {
  id: string;
  guestName: string;
  wish: string;
  createdAt: string;
}

const RSVPS_PATH = path.join(process.cwd(), 'data', 'rsvps.json');

let dbClient: Client | null = null;
let schemaReady: Promise<unknown> | null = null;
let jsonWriteQueue: Promise<void> = Promise.resolve();

function getTursoUrl(): string {
  return process.env.TURSO_DATABASE_URL || '';
}

export function isTursoEnabled(): boolean {
  return Boolean(getTursoUrl());
}

function getClient(): Client {
  if (!dbClient) {
    dbClient = createClient({
      url: getTursoUrl(),
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
  }
  return dbClient;
}

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getClient()
      .execute(`
        CREATE TABLE IF NOT EXISTS rsvps (
          id TEXT PRIMARY KEY,
          guest_name TEXT NOT NULL,
          attending INTEGER NOT NULL,
          adults INTEGER NOT NULL DEFAULT 0,
          kids INTEGER NOT NULL DEFAULT 0,
          contact TEXT NOT NULL DEFAULT '',
          dietary TEXT NOT NULL DEFAULT '',
          wish TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        );
      `)
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  await schemaReady;
}

function rowToRsvp(row: Row): RsvpEntry {
  return {
    id: String(row.id),
    guestName: String(row.guest_name),
    attending: Boolean(Number(row.attending)),
    adults: Number(row.adults) || 0,
    kids: Number(row.kids) || 0,
    contact: String(row.contact || ''),
    dietary: String(row.dietary || ''),
    wish: String(row.wish || ''),
    createdAt: String(row.created_at),
  };
}

async function readJsonRsvps(): Promise<RsvpEntry[]> {
  try {
    const raw = await fs.readFile(RSVPS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpEntry[]) : [];
  } catch {
    return [];
  }
}

function writeJsonRsvps(rsvps: RsvpEntry[]): Promise<void> {
  jsonWriteQueue = jsonWriteQueue.then(async () => {
    await fs.mkdir(path.dirname(RSVPS_PATH), { recursive: true });
    const tmp = `${RSVPS_PATH}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(rsvps, null, 2), 'utf8');
    await fs.rename(tmp, RSVPS_PATH);
  });
  return jsonWriteQueue;
}

export async function listRsvps(): Promise<RsvpEntry[]> {
  if (isTursoEnabled()) {
    await ensureSchema();
    const res = await getClient().execute(
      'SELECT id, guest_name, attending, adults, kids, contact, dietary, wish, created_at FROM rsvps ORDER BY created_at ASC'
    );
    return res.rows.map(rowToRsvp);
  }
  return readJsonRsvps();
}

export function extractWishes(rsvps: RsvpEntry[]): WishItem[] {
  return rsvps
    .filter((r) => r.wish && r.wish.trim().length > 0)
    .map((r) => ({
      id: r.id,
      guestName: r.guestName,
      wish: r.wish.trim(),
      createdAt: r.createdAt,
    }))
    .reverse();
}

export function summarize(rsvps: RsvpEntry[], maxGuests = 100): RsvpSummary {
  let confirmedGuests = 0;
  let confirmedAdults = 0;
  let confirmedKids = 0;
  let acceptedResponses = 0;
  let declinedResponses = 0;

  for (const r of rsvps) {
    if (r.attending) {
      acceptedResponses += 1;
      confirmedAdults += Number(r.adults) || 0;
      confirmedKids += Number(r.kids) || 0;
      confirmedGuests += (Number(r.adults) || 0) + (Number(r.kids) || 0);
    } else {
      declinedResponses += 1;
    }
  }

  return {
    maxGuests,
    confirmedGuests,
    confirmedAdults,
    confirmedKids,
    remainingSpots: Math.max(0, maxGuests - confirmedGuests),
    acceptedResponses,
    declinedResponses,
    totalResponses: rsvps.length,
  };
}

export function validateRsvpInput(
  body: Record<string, unknown>
): { data?: RsvpInput; error?: string; status?: number } {
  const guestName = String(body?.guestName || '').trim().slice(0, 100);
  const attending = Boolean(body?.attending);
  const adults = attending ? Math.max(0, Math.min(10, Number(body?.adults) || 0)) : 0;
  const kids = attending ? Math.max(0, Math.min(10, Number(body?.kids) || 0)) : 0;
  const contact = String(body?.contact || '').trim().slice(0, 120);
  const dietary = String(body?.dietary || '').trim().slice(0, 200);
  const wish = String(body?.wish || '').trim().slice(0, 400);

  if (!guestName) {
    return { error: 'Please enter your name.', status: 400 };
  }
  if (attending && adults + kids < 1) {
    return { error: 'Please include at least 1 guest when attending.', status: 400 };
  }

  return {
    data: { guestName, attending, adults, kids, contact, dietary, wish },
  };
}

export class StoreError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export async function createRsvp(
  input: RsvpInput,
  maxGuests = 100,
  hostNames = 'the host'
): Promise<{ rsvp: RsvpEntry; summary: RsvpSummary }> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  if (isTursoEnabled()) {
    await ensureSchema();
    const tx = await getClient().transaction('write');
    try {
      const sumRes = await tx.execute(
        'SELECT COALESCE(SUM(adults + kids), 0) AS total FROM rsvps WHERE attending = 1'
      );
      const currentConfirmed = Number(sumRes.rows[0]?.total) || 0;
      const partySize = input.attending ? input.adults + input.kids : 0;

      if (input.attending && currentConfirmed + partySize > maxGuests) {
        await tx.rollback();
        const remaining = Math.max(0, maxGuests - currentConfirmed);
        throw new StoreError(
          `Only ${remaining} spot(s) remain under the ${maxGuests}-guest limit. Please contact ${hostNames}.`,
          409
        );
      }

      await tx.execute({
        sql: `INSERT INTO rsvps (id, guest_name, attending, adults, kids, contact, dietary, wish, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          id,
          input.guestName,
          input.attending ? 1 : 0,
          input.adults,
          input.kids,
          input.contact,
          input.dietary,
          input.wish,
          createdAt,
        ],
      });
      await tx.commit();

      const all = await listRsvps();
      return { rsvp: { id, ...input, createdAt }, summary: summarize(all, maxGuests) };
    } catch (err) {
      await tx.rollback().catch(() => {});
      throw err;
    } finally {
      tx.close();
    }
  }

  const rsvps = await readJsonRsvps();
  const currentSummary = summarize(rsvps, maxGuests);
  if (input.attending && currentSummary.confirmedGuests + input.adults + input.kids > maxGuests) {
    throw new StoreError(
      `Only ${currentSummary.remainingSpots} spot(s) remain under the ${maxGuests}-guest limit. Please contact ${hostNames}.`,
      409
    );
  }

  const entry: RsvpEntry = { id, ...input, createdAt };
  rsvps.push(entry);
  await writeJsonRsvps(rsvps);
  return { rsvp: entry, summary: summarize(rsvps, maxGuests) };
}

export async function deleteRsvp(
  id: string,
  maxGuests = 100
): Promise<{ deleted: string; summary: RsvpSummary } | null> {
  if (isTursoEnabled()) {
    await ensureSchema();
    const res = await getClient().execute({
      sql: 'DELETE FROM rsvps WHERE id = ?',
      args: [id],
    });
    if (!res.rowsAffected) {
      return null;
    }
    const all = await listRsvps();
    return { deleted: id, summary: summarize(all, maxGuests) };
  }

  const rsvps = await readJsonRsvps();
  const next = rsvps.filter((r) => r.id !== id);
  if (next.length === rsvps.length) {
    return null;
  }
  await writeJsonRsvps(next);
  return { deleted: id, summary: summarize(next, maxGuests) };
}

function formatIcsDate(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcs(text = ''): string {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function buildIcs(config: PartyConfig): string {
  const title = `${config.titlePrefix} ${config.childName}'s ${config.age}nd Birthday`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Princess Fairy Birthday Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@birthday-invite`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(config.eventDateISO)}`,
    `DTEND:${formatIcsDate(config.eventEndISO)}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(`${config.tagline} Dress code: ${config.dressCode}`)}`,
    `LOCATION:${escapeIcs(`${config.venueName}, ${config.venueAddress}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function escapeCsv(val: unknown = ''): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsv(rsvps: RsvpEntry[]): string {
  const header = [
    'Guest Name',
    'Status',
    'Adults',
    'Kids',
    'Total Guests',
    'Contact',
    'Dietary / Notes',
    'Birthday Wish',
    'Submitted At',
  ];
  const rows = rsvps.map((r) => [
    r.guestName,
    r.attending ? 'Attending' : 'Declined',
    r.adults,
    r.kids,
    (Number(r.adults) || 0) + (Number(r.kids) || 0),
    r.contact || '',
    r.dietary || '',
    r.wish || '',
    r.createdAt,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}

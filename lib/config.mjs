import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.join(__dirname, '..', 'party-config.json');

export async function readConfig() {
  const raw = await fs.readFile(CONFIG_PATH, 'utf8');
  const config = JSON.parse(raw);
  if (process.env.HOST_PIN) {
    config.hostPin = process.env.HOST_PIN;
  }
  return config;
}

export function getPublicConfig(config) {
  const { hostPin, ...publicConfig } = config;
  return publicConfig;
}

export function isHostAuthorized(req, config) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const headerPin = req.headers['x-host-pin'];
  const queryPin = url.searchParams.get('pin');
  const pin = String(headerPin || queryPin || '');
  return pin.length > 0 && pin === String(config.hostPin || '');
}

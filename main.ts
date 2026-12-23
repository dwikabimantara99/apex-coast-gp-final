// Apex Coast GP — Deterministic make.fun program/v1 packager (Node 22 stdlib only).
// Copies static game/ and 4 real screenshots/ to /output (or MAKEFUN_OUTPUT_DIR) and emits dossier.json.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const WORK_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT_TARGET = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const PACK_LIMITS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function checkInputsReady(base: string): void {
  const pagePath = join(base, 'game', 'index.html');
  if (!existsSync(pagePath)) throw new Error('game/index.html is missing.');
  const shotDir = join(base, 'screenshots');
  if (!existsSync(shotDir)) throw new Error('screenshots/ directory is missing.');
  const images = readdirSync(shotDir).filter((f) => !f.startsWith('.') && statSync(join(shotDir, f)).isFile()).sort();
  if (images.length < 3 || images.length > 4) {
    throw new Error(`Expected 3 or 4 screenshot files in screenshots/, got ${images.length}.`);
  }
}

function buildApexBundle(): void {
  checkInputsReady(WORK_ROOT);
  mkdirSync(OUT_TARGET, { recursive: true });
  cpSync(join(WORK_ROOT, 'game'), join(OUT_TARGET, 'game'), { recursive: true });
  mkdirSync(join(OUT_TARGET, 'screenshots'), { recursive: true });
  cpSync(join(WORK_ROOT, 'screenshots'), join(OUT_TARGET, 'screenshots'), { recursive: true });
  const dossier = buildDossier(OUT_TARGET, PACK_LIMITS);
  writeFileSync(join(OUT_TARGET, 'dossier.json'), dossier);
}

try {
  buildApexBundle();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Apex dossier build refused: ${err.message}`);
  } else {
    console.error(err instanceof Error ? err.message : String(err));
  }
  process.exitCode = 1;
}

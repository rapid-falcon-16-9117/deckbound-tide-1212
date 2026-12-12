// Brine & Ember — entry packer.
// Copies the playable game and its screenshots into the output directory,
// then writes the canonical dossier describing exactly what was copied.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The dossier caps this bounty is scored under: generous text room,
// up to eight screenshots of at most 256 KiB each.
const CAPS = {
  text_max_bytes: 1024 * 1024,
  screenshots: { max: 8, max_bytes: 256 * 1024 },
};

function stageFolder(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) {
    throw new Error(`packer: missing ${name}/ next to main.ts — nothing to stage`);
  }
  cpSync(from, join(outDir, name), { recursive: true });
}

// Fail loudly on a bad screenshot instead of shipping a broken dossier:
// every shot must be a real JPEG (FF D8 magic) of at most 256 KiB.
function checkScreenshots(): string[] {
  const dir = join(here, 'screenshots');
  const shots = readdirSync(dir).filter(f => /\.jpe?g$/i.test(f)).sort();
  if (shots.length < 3) throw new Error(`packer: only ${shots.length} screenshots, need at least 3`);
  for (const shot of shots) {
    const path = join(dir, shot);
    const head = readFileSync(path).subarray(0, 2);
    if (head[0] !== 0xff || head[1] !== 0xd8) throw new Error(`packer: ${shot} is not a JPEG`);
    const bytes = statSync(path).size;
    if (bytes > 256 * 1024) throw new Error(`packer: ${shot} is ${bytes} bytes, over the 256 KiB cap`);
  }
  return shots;
}

const shots = checkScreenshots();
// Start from a clean output dir so stale files never leak into the dossier.
rmSync(join(outDir, 'game'), { recursive: true, force: true });
rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
stageFolder('game');
stageFolder('screenshots');
console.log(`brine-and-ember: ${shots.length} screenshots verified (${shots.join(', ')})`);

const dossier = buildDossier(outDir, CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`brine-and-ember: staged game + screenshots, dossier ${dossier.length} bytes -> ${outDir}`);

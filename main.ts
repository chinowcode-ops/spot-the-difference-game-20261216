// The hand-in program for the make.fun bounty "Make the best spot the
// difference game" (best-spot-the-difference-game-20261216-0400).
//
// It assembles the entry in the output directory the platform provides
// (MAKEFUN_OUTPUT_DIR, or /output): the playable game under game/, the
// screenshots under screenshots/, and the dossier.json that describes
// them, built with the kit's own library so the dossier always matches
// what the scorer rebuilds from the same files.
//
// The output directory itself is sacred: this program never removes,
// recreates, or re-permissions it. It only clears the entries inside
// it (loosening read-only ones first, so a grader's read-only copy can
// be replaced), then copies the fresh entry in. Run with plain Node 22:
//
//   MAKEFUN_OUTPUT_DIR=/tmp/out-test node main.ts
import { createHash } from 'node:crypto';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty hands its scorer (gate.json): the text budget for
// the dossier, the screenshot limits, and the game tree limits.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

/** Make one entry writable, recursing into directories, so a read-only
 * copy left by an earlier run can be cleared. The entry itself is
 * never removed here — only loosened. */
function loosen(path: string): void {
  const st = lstatSync(path);
  if (st.isDirectory()) {
    chmodSync(path, 0o755);
    for (const name of readdirSync(path)) loosen(join(path, name));
  } else {
    chmodSync(path, 0o644);
  }
}

/** Empty the output directory without touching the directory itself:
 * every entry inside is loosened, then removed. */
function clearInside(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    loosen(path);
    rmSync(path, { recursive: true, force: true });
  }
}

/** Copy a whole tree, entries in sorted order so the copy is stable
 * from run to run. */
function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  const names = readdirSync(src, { withFileTypes: true })
    .map((entry) => entry.name)
    .sort();
  for (const name of names) {
    const from = join(src, name);
    const to = join(dst, name);
    if (lstatSync(from).isDirectory()) copyTree(from, to);
    else copyFileSync(from, to);
  }
}

if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
clearInside(OUT);
copyTree(join(ROOT, 'game'), join(OUT, 'game'));
copyTree(join(ROOT, 'screenshots'), join(OUT, 'screenshots'));

const dossier = buildDossier(OUT, CAPS);
const dossierPath = join(OUT, 'dossier.json');
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);

const sha256 = createHash('sha256').update(dossier).digest('hex');
console.log(`dossier.json: ${dossier.length} bytes, sha256 ${sha256}`);
console.log(`entry assembled in ${OUT}`);

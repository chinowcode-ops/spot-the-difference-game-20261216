// Cari Bedanya — Pagi Nusantara — the hand-in program.
//
// This is the entrypoint of the "Cari Bedanya — Pagi Nusantara"
// spot-the-difference game for the make.fun bounty "Make the best spot the
// difference game". It takes the finished game out of this repository and
// packs it the way the bounty wants it: a fresh output directory holding a
// copy of game/, a copy of screenshots/, and a dossier.json built by the
// kit's own library, vendor/makefun-game.ts.
//
// Run it from the repository root:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; inside the
// grader the sandbox sets it to /output itself. MAKEFUN_BOT_DIR names this
// repository when the grader mounts it somewhere other than the working
// directory; at home the file's own folder is the repository.
//
// The run is deterministic on purpose: the same repository always writes
// the same bytes, so the grader's two runs agree byte for byte. Nothing
// here reads the clock, the network, or any file outside the repository.
//
// One rule shapes the whole program: the output directory itself is never
// removed, moved or re-created — it may be a mount the grader owns. Only
// the entries inside it are cleared, and a copy left read-only by an
// earlier run is given write permission before it is removed.

import { createHash } from 'node:crypto';
import {
  chmodSync, closeSync, cpSync, existsSync, lstatSync, mkdirSync,
  openSync, readdirSync, readSync, rmSync, writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

// ---------------------------------------------------------------- the game

// What this entry hands in: three Nusantara morning scenes, each drawn
// twice side by side with a few hidden differences between them. The
// player taps each difference on either picture, against the clock, for
// points — while the beach, the tea garden and the rumah gadang stay drawn
// from the same code on both sides.
const GAME_NAME = 'Cari Bedanya — Pagi Nusantara';

// The two folders the output must hold, copied whole from the repository.
const HAND_IN_FOLDERS = ['game', 'screenshots'] as const;

// The dossier caps are the bounty's own gate numbers: the text budget, at
// most four screenshots of at most 256 KiB each, and the game tree's limits.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

// ---------------------------------------------------------------- locations

/** Where this repository lives: the grader's mount, or this file's folder. */
function repositoryRoot(): string {
  const mounted = process.env.MAKEFUN_BOT_DIR;
  if (mounted !== undefined && mounted !== '') return resolve(mounted);
  return fileURLToPath(new URL('.', import.meta.url));
}

/** Where the hand-in goes: the grader's /output, or ./out at home. */
function outputRoot(): string {
  const given = process.env.MAKEFUN_OUTPUT_DIR;
  if (given !== undefined && given !== '') return resolve(given);
  return resolve('out');
}

// ---------------------------------------------------------------- packing

/**
 * Empty an output directory without ever removing the directory itself.
 * A grader-owned mount must stay in place: only the entries inside it are
 * cleared, and the directory is created only when it is missing.
 */
function clearOutput(dir: string, repo: string): void {
  if (dir === repo || dir === '/' || dir === '') {
    throw new Error(`refusing to clear ${dir}: that is not an output directory`);
  }
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    const target = join(dir, entry);
    makeRemovable(target);
    rmSync(target, { recursive: true, force: true });
  }
}

/**
 * Give the current user write access through a tree so it can be removed.
 * A previous run may have left read-only copies behind (the repository is
 * mounted read-only and the copies inherit that), and deleting those needs
 * write permission on every directory along the way. Loosening is
 * best-effort: an entry owned by someone else cannot be chmodded, but it
 * can still be unlinked when its parent directory allows it, so a failed
 * chmod must not stop the removal attempt. Symlinks are left alone: only
 * the link itself is removed, never its target.
 */
function makeRemovable(target: string): void {
  const info = lstatSync(target);
  if (info.isSymbolicLink()) return;
  if (!info.isDirectory()) {
    try {
      chmodSync(target, 0o644);
    } catch {
      // Owned by someone else; unlinking may still succeed.
    }
    return;
  }
  for (const entry of readdirSync(target)) {
    makeRemovable(join(target, entry));
  }
  try {
    chmodSync(target, 0o755);
  } catch {
    // Owned by someone else; unlinking may still succeed.
  }
}

/** Copy one repository folder into the output, as plain files. */
function mirrorFolder(repo: string, out: string, name: string): number {
  const from = join(repo, name);
  const to = join(out, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in the repository`);
  cpSync(from, to, { recursive: true, dereference: true });
  return countFiles(to);
}

/** How many regular files a directory tree holds. */
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

const sha256Hex = (bytes: Uint8Array): string =>
  createHash('sha256').update(bytes).digest('hex');

// ------------------------------------------------------- refusal reporting

/**
 * Every reason buildDossier would refuse the output, one line each, found
 * by walking the output the same way the library does. buildDossier itself
 * stops at the first refusal; this lists them all so a failed run says
 * everything that is wrong, not just the first thing.
 */
function findRefusals(out: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  const gameDir = join(out, 'game');
  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    found.push('dossier: game/ is missing or not a directory');
  } else {
    let entries = 0;
    let bytes = 0;
    let indexBytes = -1;
    const stack: string[] = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const dir = rel === '' ? gameDir : join(gameDir, rel);
      let listing;
      try {
        listing = readdirSync(dir, { withFileTypes: true });
      } catch {
        found.push(`dossier: game/${rel === '' ? '' : `${rel}/`} cannot be read`);
        continue;
      }
      for (const entry of listing) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(path) > GAME_PATH_MAX_BYTES) {
          found.push(`dossier cap: game/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(GAME_PATH_MAX_BYTES)})`);
        }
        entries += 1;
        const full = join(gameDir, path);
        const info = lstatSync(full);
        if (info.isDirectory()) stack.push(path);
        else if (info.isFile()) {
          bytes += info.size;
          if (path === 'index.html') indexBytes = info.size;
        } else {
          found.push(`dossier: game/${path} is a symbolic link or special file`);
        }
      }
    }
    if (entries > 993) found.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max 993)`);
    if (bytes > 50331648) found.push(`dossier cap: game/'s files come to ${fmt(bytes)} bytes (max ${fmt(50331648)})`);
    if (indexBytes === -1) found.push('dossier: game/index.html is missing');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(out, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    found.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)}): ${shots.join(', ')}`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const size = lstatSync(path).size;
      if (size > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(pngHead) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }
  return found;
}

// ---------------------------------------------------------------- main

function handIn(): void {
  const repo = repositoryRoot();
  const out = outputRoot();

  clearOutput(out, repo);
  const copied = HAND_IN_FOLDERS.map((name) => [name, mirrorFolder(repo, out, name)] as const);

  // The dossier is built from the output copy, never from the repository:
  // what the grader scores is exactly what this program just wrote.
  let dossier: Uint8Array;
  try {
    dossier = buildDossier(out, DOSSIER_CAPS);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    const found = findRefusals(out, DOSSIER_CAPS);
    const lines = found.length > 0
      ? found.map((line) => `  ${line}`)
      : [`  ${err.message}`];
    console.error([
      `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
      ...lines,
      `(buildDossier stopped at the first it met: ${err.message})`,
    ].join('\n'));
    process.exitCode = 1;
    return;
  }
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  // The file must stay readable for whoever scores it, whatever umask
  // this process inherited: pin it world-readable explicitly.
  chmodSync(dossierPath, 0o644);

  const gameFiles = copied.find(([name]) => name === 'game')?.[1] ?? 0;
  const shotFiles = copied.find(([name]) => name === 'screenshots')?.[1] ?? 0;
  console.log(`${GAME_NAME} — hand-in ready in ${out}`);
  console.log(`  game/: ${gameFiles} files`);
  console.log(`  screenshots/: ${shotFiles} files`);
  console.log(`  dossier.json: ${dossier.length} bytes, sha256 ${sha256Hex(dossier)}`);
}

handIn();

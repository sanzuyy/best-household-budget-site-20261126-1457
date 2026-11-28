// HomeLedger hand-in (Node 22, standard library only).
//
// The entry is the static site in app/ — plain HTML, CSS and ES modules,
// no build step, nothing fetched from the network. This program gathers
// the hand-in: it copies app/ and screenshots/ next to this file into the
// output directory and writes dossier.json there, using the vendored
// make.fun library to build the dossier exactly as the scorer expects.
// The vendor copy must stay untouched: the scorer checks the dossier is
// byte for byte what its own copy of that library writes.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    const src = join(from, name);
    const target = join(to, name);
    if (statSync(src).isDirectory()) copyTree(src, target);
    else cpSync(src, target);
  }
}

mkdirSync(dest, { recursive: true });
copyTree(join(repoRoot, 'app'), join(dest, 'app'));
const shots = join(repoRoot, 'screenshots');
if (existsSync(shots)) copyTree(shots, join(dest, 'screenshots'));

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the rest refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB, or app/ past 993 files / 16 MiB,
// counted against /output's own 1000-entry cap with screenshots/ and
// dossier.json.
writeFileSync(
  join(dest, 'dossier.json'),
  buildDossier(dest, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

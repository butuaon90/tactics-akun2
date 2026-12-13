// THE UNCOUPLED — entrypoint for the make.fun turn-based tactics bounty.
//
// The grader runs this program twice in a sandbox: the repository is
// mounted read-only, the working directory is /, and /output is an empty
// writable mount point owned by root. So this program:
//   - never removes, renames or chmods the output directory itself
//     (that fails with EPERM on a mount point — the Point-and-Click lesson);
//   - clears only the contents of the output directory;
//   - copies game/ and screenshots/ in, making the copies writable because
//     copied files keep their read-only mode from the repo mount;
//   - writes dossier.json with buildDossier from the kit's vendor copy,
//     byte for byte what the gate rebuilds and compares.
// Two runs over the same repository produce byte-identical output: nothing
// here reads the clock, the network, or any unseeded randomness.
import {
  chmodSync,
  cpSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function clearContents(dir: string): void {
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function makeWritable(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      makeWritable(path);
    } else if (entry.isFile()) {
      chmodSync(path, 0o644);
    }
  }
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  makeWritable(to);
}

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

mkdirSync(outputDir, { recursive: true });
clearContents(outputDir);
copyTree(join(botDir, 'game'), join(outputDir, 'game'));
copyTree(join(botDir, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const gameFiles = countFiles(join(outputDir, 'game'));
const shots = readdirSync(join(outputDir, 'screenshots')).length;
const dossierBytes = statSync(join(outputDir, 'dossier.json')).size;
console.log(
  `THE UNCOUPLED handed in: ${gameFiles} game files, ${shots} screenshots, ` +
    `dossier ${dossierBytes} bytes -> ${outputDir}`,
);

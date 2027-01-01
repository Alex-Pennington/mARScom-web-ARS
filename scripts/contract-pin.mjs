#!/usr/bin/env node
// The version of the mARScom contract that this front end builds against. contract-pin.json names
// one tested candidate of the suite: the index commit, and the mARScom-contracts commit it pins.
//
//   node scripts/contract-pin.mjs check [CONTRACTS_DIR] [--strict]
//
// Three comparisons, each a warning (an error with --strict):
//   1. src/core/core-api.json against the pinned hash. Needs no other checkout.
//   2. the mARScom-contracts checkout's commit against the pinned commit.
//   3. the guide pages in src/core/core-guide against the checkout's guide hashes.
// The checkout is the argument, or MARSCOM_CONTRACTS, or ../mARScom-contracts when it is there.
// With no checkout, 2 and 3 are skipped and the output says so.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(dirname(fileURLToPath(import.meta.url)));
const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

function head(dir) {
  try {
    const git = (...a) => execFileSync('git', ['-C', dir, 'rev-parse', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    // A directory inside some other repository is not a checkout of its own.
    return git('--show-prefix') === '' ? git('HEAD') : null;
  } catch {
    return null;
  }
}

// The pages of one hash list that are missing here or differ. Lines are "<sha256>  <name>".
function guideDiffers(listPath, copyDir) {
  const lines = readFileSync(listPath, 'utf8').split('\n').filter(Boolean);
  const bad = lines.filter((line) => {
    const [want, name] = line.split(/\s+/);
    const copy = join(copyDir, name);
    return !existsSync(copy) || sha256(copy) !== want;
  });
  return { bad: bad.length, of: lines.length };
}

/** Compare this checkout (root) with the pin. Returns the warnings and the notes, as text. */
export function check(root, contractsDir) {
  const pin = JSON.parse(readFileSync(join(root, 'contract-pin.json'), 'utf8'));
  const name = `candidate ${pin.candidate}${pin.tag ? ` (${pin.tag})` : ''}${pin.tested === false ? ', not yet tested' : ''}, mARScom-contracts ${pin.contracts.commit.slice(0, 7)}`;
  const warnings = [];
  const notes = [];

  const own = sha256(join(root, 'src/core/core-api.json'));
  if (own !== pin.contracts.core_api_sha256)
    warnings.push(`src/core/core-api.json is not the pinned contract's file (${name}). Its hash is ${own.slice(0, 12)}, the pin has ${pin.contracts.core_api_sha256.slice(0, 12)}.`);

  if (!contractsDir) {
    notes.push('no mARScom-contracts checkout given: its commit and the guide hashes are not compared');
  } else if (!existsSync(join(contractsDir, 'v1/core-api.json'))) {
    warnings.push(`no v1/core-api.json under ${contractsDir}`);
  } else {
    const at = head(contractsDir);
    if (at === null) notes.push(`${contractsDir} is not a git checkout: its commit is not compared`);
    else if (at !== pin.contracts.commit)
      warnings.push(`${contractsDir} is at ${at.slice(0, 7)}, not the pinned ${pin.contracts.commit.slice(0, 7)}: git -C ${contractsDir} checkout ${pin.contracts.commit}`);
    if (sha256(join(contractsDir, 'v1/core-api.json')) !== pin.contracts.core_api_sha256)
      warnings.push(`${contractsDir}/v1/core-api.json is not the pinned contract's file (${name})`);
    for (const [list, dir] of [['v1/guide.sha256', 'src/core/core-guide'], ['v1/guide-ste.sha256', 'src/core/core-guide/ste']]) {
      const listPath = join(contractsDir, list);
      if (!existsSync(listPath)) continue;
      const { bad, of } = guideDiffers(listPath, join(root, dir));
      if (bad) warnings.push(`${bad} of ${of} guide pages in ${dir} differ from ${list}`);
    }
  }
  return { name, warnings, notes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] !== 'check') {
    console.error('usage: contract-pin.mjs check [CONTRACTS_DIR] [--strict]');
    process.exit(2);
  }
  const strict = args.includes('--strict');
  const beside = join(here, '../mARScom-contracts');
  const dir = args.slice(1).find((a) => !a.startsWith('--')) ?? process.env.MARSCOM_CONTRACTS ?? (existsSync(beside) ? beside : undefined);
  const { name, warnings, notes } = check(here, dir);
  console.log(`contract pin: ${name}`);
  for (const n of notes) console.log(`contract pin: ${n}`);
  for (const w of warnings) console.warn(`contract pin: WARNING: ${w}`);
  if (!warnings.length) console.log('contract pin: ok');
  process.exit(strict && warnings.length ? 1 : 0);
}

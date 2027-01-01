import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from './contract-pin.mjs';

const ROOT = join(import.meta.dirname, '..');
// Scratch under the worktree's .tmp/, never /tmp.
const SCRATCH = join(ROOT, '.tmp');
const sha = (text) => createHash('sha256').update(text).digest('hex');

// A copy of this checkout's pin and contract file, and one guide page in each language.
function tree() {
  mkdirSync(SCRATCH, { recursive: true });
  const d = mkdtempSync(join(SCRATCH, 'pin-'));
  mkdirSync(join(d, 'src/core/core-guide/ste'), { recursive: true });
  cpSync(join(ROOT, 'contract-pin.json'), join(d, 'contract-pin.json'));
  cpSync(join(ROOT, 'src/core/core-api.json'), join(d, 'src/core/core-api.json'));
  writeFileSync(join(d, 'src/core/core-guide/A.page'), 'a\n');
  writeFileSync(join(d, 'src/core/core-guide/ste/A.page'), 'a ste\n');
  return d;
}

// A stand-in for a mARScom-contracts checkout (not a git one, so its commit is not compared).
function contracts(api, page = 'a\n') {
  const d = mkdtempSync(join(SCRATCH, 'contracts-'));
  mkdirSync(join(d, 'v1'));
  writeFileSync(join(d, 'v1/core-api.json'), api);
  writeFileSync(join(d, 'v1/guide.sha256'), `${sha(page)}  A.page\n`);
  writeFileSync(join(d, 'v1/guide-ste.sha256'), `${sha('a ste\n')}  A.page\n`);
  return d;
}

describe('contract-pin', () => {
  it("this checkout's core-api.json is the pinned contract's file", () => {
    const { warnings, notes } = check(ROOT, undefined);
    expect(warnings).toEqual([]);
    expect(notes).toHaveLength(1);
  });

  it('warns when the copy here is not the pinned file', () => {
    const d = tree();
    writeFileSync(join(d, 'src/core/core-api.json'), '{}');
    expect(check(d, undefined).warnings).toHaveLength(1);
  });

  it('a checkout with the pinned file and matching guide hashes gives no warning', () => {
    const d = tree();
    const c = contracts(readFileSync(join(d, 'src/core/core-api.json'), 'utf8'));
    const { warnings, notes } = check(d, c);
    expect(warnings).toEqual([]);
    expect(notes.join()).toContain('not a git checkout');
  });

  it('warns when the checkout holds a different contract, and when a guide page differs', () => {
    const d = tree();
    const { warnings } = check(d, contracts('{"other":1}', 'b\n'));
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toContain("not the pinned contract's file");
    expect(warnings[1]).toContain('1 of 1 guide pages in src/core/core-guide differ');
  });

  it('warns when the directory given is not a contracts checkout', () => {
    expect(check(tree(), join(SCRATCH, 'nothing-here')).warnings).toHaveLength(1);
  });
});

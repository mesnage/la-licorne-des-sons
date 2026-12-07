// The fable modules (tools/parcours/fables/, one per fable) and their generic rules: the Python self-test breaks the
// pilot in nineteen ways and expects each rule to catch it; `fables check` passes on every module (written or skeleton).
//   node --test tools/parcours/fables-rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const py = (...args) => execFileSync('python3', args, { cwd: ROOT, encoding: 'utf8' });

test('every generic fable rule catches what it is for (selftest.py)', () => {
  assert.match(py('tools/parcours/fables/selftest.py'), /19 broken copies fail as they should/);
});

test('the ten modules pass the generic rules; the status lists ten fables in the owner\'s order', () => {
  assert.match(py('tools/parcours/fables', 'check'), /0 error\(s\)/);
  const status = py('tools/parcours/fables').trim().split('\n');
  assert.equal(status.length, 10);
  assert.match(status[0], /Le Lièvre et la Tortue .* written/);
  assert.match(status[9], /La Grenouille .* M 91-100/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const bytes = p => readFileSync(new URL('../../audio/' + p, import.meta.url));
const sha = p => createHash('sha256').update(bytes(p)).digest('hex');
test('the targeted voice repairs have accurate file provenance; known Robin audio is not reused elsewhere', () => {
  const main = read('../../audio/manifest.json'), path = read('../../audio/parcours/manifest.json');
  const current = {...main, ...path}, provenance = read('../../audio/voice-provenance.json');
  const plan = read('./voice-repair-plan.json');
  const robin = new Map(plan.entries.filter(x => x.reason === 'Confirmed Robin voice').map(x => [x.previous_sha256, x]));
  for (const [k,p] of Object.entries(current)) {
    const bad = robin.get(sha(p));
    if (bad) {
      // The remaining legacy recordings are explicitly tracked until Guillaume candidates are ready.
      assert.equal(bad.status, 'pending', k);
      assert.equal(k,bad.key, 'legacy voice copied to a new key');
      assert.equal(p,bad.previous_file,k);
    }
  }
  for (const [k,r] of Object.entries(provenance)) {
    assert.equal(current[k],r.file,k);
    assert.equal(sha(r.file),r.sha256,k);
    assert.equal(r.voice_id, plan.voice_id,k);
  }
  for (const x of plan.entries.filter(x=>x.status==='recovered')) {
    assert.notEqual(sha(current[x.key]), x.previous_sha256,x.key);
    assert.ok(provenance[x.key],x.key);
  }
  assert.equal(current['w:lit'],current['SY:li']);
});

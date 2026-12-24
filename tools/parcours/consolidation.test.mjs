import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission, check } from '../../js/parcours/session.js';
import { buildRevision, revisionAudio } from '../../js/parcours/revision.js';
import { buildUnitReview } from '../../js/parcours/unit-review.js';
import { noteReview, reviewKey, reviewStats, listeningBank, variantKey } from '../../js/parcours/consolidation.js';
import { lightenReading, readingLimit } from '../../js/parcours/short-reading.js';
import { rng } from '../../js/parcours/rng.js';
import { sanitize } from '../../js/parcours/store.js';
import { keysIn, sessionNeeds, usableClips } from '../../js/parcours/voicecheck.js';
const read = f => JSON.parse(readFileSync(new URL('../../'+f,import.meta.url)));
const content = read('content/parcours/parcours-v3.json');
const main = read('audio/manifest.json'), parcours = read('audio/parcours/manifest.json');
const {files} = usableClips(content,{main:main.clips || main,parcours:parcours.clips || parcours,texts:read('audio/parcours/texts.json')});
const child = () => ({id:'test',done:Object.fromEntries(Array.from({length:100},(_,i)=>[i+1,{at:i+1}]))});

test('early adventures, reading books and both revisions stay short, including on resume', () => {
  for (let d=1;d<=50;d++) {
    for (const original of [buildMission(content,d),buildRevision(content,d,1),buildRevision(content,d,2)]) {
      const session = lightenReading(content,original);
      assert.deepEqual(lightenReading(content,session),session);
      assert.deepEqual(session.steps.map(s=>s.id),original.steps.map(s=>s.id));
      assert.deepEqual([...sessionNeeds(content,session)].filter(k=>!files.has(k)),[]);
      for (const s of session.steps) {
        for (const line of [s.sentence?.t,s.gap,s.word?.t,...(s.pages||[]).map(p=>p.t)].filter(Boolean))
          assert.ok(line.split(/\s+/).filter(w=>/[\p{L}_]/u.test(w)).length<=readingLimit(d), d+' '+line);
        if (s.options && s.scored) assert.equal(s.options.filter(o=>check(s,o.id)).length,1);
      }
    }
  }
});

test('the expanded bank uses existing recorded contrasts and known spellings', () => {
  for (let d=10;d<=100;d+=10) {
    const allowed = revisionAudio(content,d), bank = listeningBank(content,d,rng(13));
    for (const s of bank) {
      assert.ok(['F1','F5','F7'].includes(s.fmt));
      assert.equal(new Set(s.options.map(o=>o.id)).size,3);
      assert.equal(s.options.filter(o=>check(s,o.id)).length,1);
      for (const k of keysIn(s)) assert.ok(allowed.has(k) && files.has(k), d+' '+k);
      if (d===10) for (const o of s.options) assert.match(o.id,/^[alriom]+$/i);
    }
  }
});

test('a miss is spaced, comes back for practice and clears after two independent successes', () => {
  const p=child(), step=listeningBank(content,10,rng(2)).find(s=>s.answer==='li');
  noteReview(p,1,step,false);
  const key=reviewKey(step);
  assert.ok(reviewStats(p,1).recent.has(key));
  assert.ok(!reviewStats(child(),1).level.has(key));
  assert.ok(!reviewStats(p,2).level.has(key));
  const next=buildUnitReview(content,1,p,33);
  assert.ok(!next.steps.some(s=>reviewKey(s)===key));
  next.steps.forEach(s=>noteReview(p,1,s,true));
  const restored=sanitize(p);
  assert.ok(buildUnitReview(content,1,restored,34).steps.some(s=>reviewKey(s)===key));
  noteReview(restored,1,step,true);
  assert.equal(reviewStats(restored,1).level.get(key),-1);
  noteReview(restored,1,step,true);
  assert.equal(reviewStats(restored,1).level.get(key),0);
});

test('fifty first-unit replays vary the material, without new exercise types', () => {
  const p=child(), seen={}, variants=new Set(), words=new Set();
  for(let seed=42;seed<92;seed++) {
    const {steps}=buildUnitReview(content,1,p,seed,seen);
    assert.equal(new Set(steps.map(reviewKey)).size,20);
    for(const s of steps) {
      assert.ok(['F1','F2','F5','F7'].includes(s.fmt));
      const key=reviewKey(s);
      seen[key]=(seen[key]||0)+1;
      if(key.startsWith('W:')) words.add(key);
      variants.add(variantKey(s));
      noteReview(p,1,s,true);
    }
  }
  assert.ok(words.size>=40);
  assert.ok(variants.size>400);
  assert.equal(p.consolidation[1].length,400);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shortStories } from '../../js/parcours/short-stories.js';
import { applyStories, albumPages, albumKeys } from '../../js/parcours/fables.js';
import { buildMission, oralSteps } from '../../js/parcours/session.js';
import { buildRevision } from '../../js/parcours/revision.js';
import { buildTraining, sessionItems } from '../../js/parcours/training.js';
import { rng } from '../../js/parcours/rng.js';
import { usableClips, firstLocked } from '../../js/parcours/voicecheck.js';

const read = p => JSON.parse(readFileSync(new URL('../../' + p + '.json', import.meta.url)));
const c = read('content/parcours/parcours-v3');
shortStories(c);
const { files } = usableClips(c, { main: read('audio/manifest'), parcours: read('audio/parcours/manifest'), texts: read('audio/parcours/texts') });
const provenance = read('audio/voice-provenance');

test('short edition: all ten albums, questions and recordings match the approved scripts', () => {
  const books = read('tools/parcours/fables/courtes');
  assert.equal(books.length, 10);
  assert.equal(applyStories(c, { usable: k => files.has(k) }).filter(x => x.ready).length, 10);
  assert.equal(firstLocked(c, files), null);
  for (const f of c.fables) {
    const source = books.find(b => b.id === f.id);
    assert.ok(source.cast.length <= 2);
    const pages = albumPages(f).filter(p => p.kind === 'page');
    assert.deepEqual(pages.flatMap(p => p.told.map(x => x.t)), source.episodes.map(e => e.tale));
    for (const p of pages) assert.ok(p.caption.t.split(' ').length <= 3);
    for (const k of albumKeys(f)) assert.ok(files.has(k), k);
    for (const e of source.episodes) {
      const m = c.missions[e.day - 1];
      assert.equal(m.narr.t, e.tale);
      assert.equal(m.q.t, e.question);
      assert.deepEqual(m.options.map(o => o.t), [e.correct, e.other]);
      assert.ok(m.options[0].ok && !m.options[1].ok);
    }
  }
  for (const k of Object.keys(c.captions).filter(k => k.startsWith('PFS:'))) {
    assert.equal(provenance[k].file, files.get(k));
    assert.equal(provenance[k].text, c.captions[k]);
  }
});

test('100 missions and 200 revisions use only short stories and count the spoken words', () => {
  const check = (day, st) => {
    if (st.fmt === 'STORY') {
      assert.equal(st.options.length, 2);
      assert.equal(st.narr.a.length, 1);
      assert.match(st.narr.a[0], /^PFS:/);
      assert.equal(st.options.filter(o => o.id === st.answer).length, 1);
    }
    if (st.kind !== 'phrase') return;
    const n = c.captions[st.item.a].trim().split(/\s+/).length;
    assert.equal(String(n), st.answer);
    assert.ok(st.options.some(o => o.id === st.answer));
    if (day <= 40) assert.ok(n <= 3);
  };
  for (const m of c.missions) {
    const day = m.day;
    const runs = [buildMission(c, day), buildRevision(c, day, 1), buildRevision(c, day, 2)];
    assert.ok(runs[0].steps.some(st => st.fmt === 'STORY'));
    for (const s of runs) s.steps.forEach(st => check(day, st));
    for (const o of [m.oral, m.oral2]) if (o?.kind === 'phrase' && day <= 40) {
      const examples = new Set();
      for (let seed = 1; seed <= 30; seed++) for (const st of oralSteps(o, {}, rng(seed))) {
        check(day, st);
        examples.add(st.item.t);
      }
      assert.ok(examples.size >= 8);
    }
  }
});

test('wheel: length caps, playable words and rotation over repeated rounds at a fixed level', () => {
  const data = read('content/parcours/training');
  const limits = { muettes: 6, 'mots-1': 5, 'mots-2': 6, 'mots-3': 7, cachee: 6 };
  for (const list of data.lists.filter(l => limits[l.id])) {
    for (const it of list.items) {
      assert.ok(it.t.length <= limits[list.id], it.t);
      assert.ok(files.has(it.a), it.a);
    }
    for (const reached of [1, 15, 100]) {
      const seen = {};
      for (let seed = 1; seed <= 6; seed++) {
        const session = buildTraining(data, list.id, { reached, seed, seen, usable: k => files.has(k) });
        const ids = sessionItems(session);
        assert.equal(new Set(ids).size, 20, list.id);
        for (const id of ids) seen[id] = (seen[id] || 0) + 1;
      }
      assert.ok(Object.keys(seen).length >= 30, list.id + ' at ' + reached);
    }
  }
  for (const w of ['numéro', 'puma', 'épi', 'salami']) assert.equal(provenance['RW:' + w].voice_id, 'ohItIVrXTBI80RrUECOD');
});

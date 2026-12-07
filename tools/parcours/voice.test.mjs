// node --test tools/parcours/voice.test.mjs — voice.js with the optional lines (content.voiceOptional): a line not
// recorded yet says its fallback or nothing, and is never counted as a sound failure; a required clip that is missing
// always is (the « pas de son » path). Minimal browser stubs: no Web Audio here, so every clip that voice.js tries to
// play reports « load » — which is how the test sees what it tried to say.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
globalThis.document = { addEventListener() {}, querySelector: () => null };
const parcours = { 'PI:a': 'parcours/a.mp3', 'PI:b': 'parcours/b.mp3' };
const texts = { 'PI:a': 'Bonjour.', 'PI:b': 'Encore.' };
globalThis.fetch = async url => ({ ok: true, json: async () => (/texts\.json/.test(url) ? texts : /parcours\/manifest/.test(url) ? parcours : {}) });

const voice = await import('../../js/parcours/voice.js');
const content = {
  captions: { 'PI:a': 'Bonjour.', 'PI:b': 'Encore.', 'PI:opt': 'Une variante.', 'PI:hint': 'Une aide.' },
  voiceOptional: { 'PI:opt': 'PI:a', 'PI:hint': null },
};
const failures = [];
await voice.initVoice(content, { failure: f => failures.push(`${f.key}:${f.reason}`) });

test('optional lines: the fallback is said instead, a line without fallback is skipped, never a failure', async () => {
  failures.length = 0;
  await voice.speak(['PI:hint']);
  assert.deepEqual(failures, [], 'an optional line without recording or fallback is silent, not a failure');
  await voice.speak(['PI:opt']);
  assert.deepEqual(failures, ['PI:a:load'], 'the fallback (a recorded required line) is what voice.js tries to play');
});

test('a required clip that is missing is a sound failure (the game never goes on silently)', async () => {
  failures.length = 0;
  await voice.speak(['PI:zzz']);
  assert.deepEqual(failures, ['PI:zzz:missing']);
});

test('adults\' test mode: an optional line without fallback is shown as a caption, still not a failure', async () => {
  failures.length = 0;
  const shown = [];
  await voice.initVoice(content, { failure: f => failures.push(f.key), showCaption: t => shown.push(t) });
  voice.setTestMode(true); voice.setFast(false);
  const said = voice.speak(['PI:hint']);
  await new Promise(r => setTimeout(r, 30));
  voice.stop();
  await said;
  voice.setTestMode(false);
  assert.ok(shown.some(t => t.includes('Une aide.')), shown.join(' | '));
  assert.deepEqual(failures, []);
});

test('debug voice fixture (?debug&voiced): planned clips count as recorded and stay silent; unvoiced keys stay missing', async () => {
  failures.length = 0;
  const planned = { ...content, captions: { ...content.captions, 'PT:012': 'Le titre.' } };
  await voice.initVoice(planned, { failure: f => failures.push(`${f.key}:${f.reason}`), pretend: ['PI:b'] });
  voice.setFast(true);
  assert.deepEqual(voice.coverage(['PI:a', 'PI:b', 'PT:012', 'PI:zzz']).missing, ['PI:b', 'PI:zzz'], 'only the kept-missing and the unplanned clips');
  assert.equal(voice.usableFiles().has('PT:012'), true);
  assert.equal(voice.usableFiles().has('PI:b'), false, 'kept missing although it is recorded');
  voice.setFast(false);
  await voice.speak(['PT:012']);
  assert.deepEqual(failures, [], 'a planned clip plays as silence, never a failure');
  assert.deepEqual(voice.clipFiles(['PT:012', 'PI:a']), ['audio/parcours/a.mp3'], 'nothing is fetched for a planned clip');
  // without the fixture, the same content is the real state again
  await voice.initVoice(planned, { failure: f => failures.push(f.key) });
  assert.deepEqual(voice.coverage(['PT:012', 'PI:b']).missing, ['PT:012']);
});

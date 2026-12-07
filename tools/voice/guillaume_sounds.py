#!/usr/bin/env python3
"""36 isolated French sounds in the Guillaume voice, three candidates each, made homogeneous, with a review page.

    python3 tools/voice/guillaume_sounds.py               # offline: prints the plan
    python3 tools/voice/guillaume_sounds.py --generate    # ~108 short requests, processing, review page
    python3 tools/voice/guillaume_sounds.py --install <curation.json>   # after listening: installs the chosen takes

Candidates: vowels/continuants A = sustained spelling (seed 42), B = same (seed 7), C = cut from a carrier word with
character timings; stops (no sustained form) A/B/C = three carrier words. Every take is trimmed, loudness-matched to
Guillaume's recorded words, given the same fades, and vowels/continuants are capped to the same length.
Nothing reaches the game before --install.
"""
import base64, json, re, shutil, statistics, subprocess, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VOICE, MODEL = 'ohItIVrXTBI80RrUECOD', 'eleven_v4'
SETTINGS = {'stability': 0.5, 'similarity_boost': 0.75}
STOPS = {'p', 'b', 't', 'd', 'k', 'g'}
# id, label, example, sustained spelling, carrier (text, first char, end char of the sound inside it)
SOUNDS = [
 ('a', 'a', 'patte', 'aaaaaaa', ('paaate', 1, 4)), ('a-back', 'â', 'pâte', 'âââââââ', ('pâââte', 1, 4)),
 ('e', 'é', 'été', 'ééééééé', ('béééé', 1, 5)), ('e-open', 'è', 'fête', 'èèèèèèè', ('fèèète', 1, 4)),
 ('schwa', 'e', 'le', 'eeeeeee', ('leeeu', 1, 5)), ('i', 'i', 'lit', 'iiiiiii', ('liiii', 1, 5)),
 ('o', 'o', 'pôle', 'ôôôôôôô', ('pôôôle', 1, 4)), ('o-open', 'o', 'porte', 'ooooooo', ('pooorte', 1, 4)),
 ('eu', 'eu', 'feu', 'euuuuuu', ('feuuu', 1, 5)), ('eu-open', 'eu', 'peur', 'œœœœœœœ', ('peuuur', 1, 5)),
 ('ou', 'ou', 'roue', 'ouuuuuuu', ('rouuuu', 1, 6)), ('u', 'u', 'lune', 'uuuuuuuu', ('luuuuune', 1, 6)),
 ('an', 'an', 'maman', 'an', ('maman', 3, 5)), ('in', 'in', 'lapin', 'ain', ('lapin', 3, 5)),
 ('on', 'on', 'bonbon', 'on', ('bonbon', 4, 6)), ('un', 'un', 'brun', 'un', ('brun', 2, 4)),
 ('p', 'p', 'papa', None, ('cap', 2, 3)), ('b', 'b', 'robe', None, ('robe', 2, 4)), ('t', 't', 'patte', None, ('patte', 2, 5)),
 ('d', 'd', 'aide', None, ('aide', 2, 4)), ('k', 'k', 'sac', None, ('sac', 2, 3)), ('g', 'g', 'bague', None, ('bague', 2, 5)),
 ('f', 'f', 'fou', 'ffffffff', ('fffou', 0, 3)), ('v', 'v', 'vie', 'vvvvvvvv', ('vvveu', 0, 3)),
 ('s', 's', 'sac', 'ssssssss', ('sssac', 0, 3)), ('z', 'z', 'zoo', 'zzzzzzzz', ('zzzoo', 0, 3)),
 ('ch', 'ch', 'chat', 'chhhhhhh', ('chhhat', 0, 4)), ('j', 'j', 'joue', 'jjjjjjjj', ('jjjoue', 0, 3)),
 ('m', 'm', 'maman', 'mmmmmmmm', ('mmmeuh', 0, 3)), ('n', 'n', 'nez', 'nnnnnnnn', ('nnnez', 0, 3)),
 ('gn', 'gn', 'montagne', 'gnnnnnnn', ('montagne', 5, 7)), ('l', 'l', 'lit', 'llllllll', ('llleu', 0, 3)),
 ('r', 'r', 'rat', 'rrrrrrrr', ('rrrat', 0, 3)), ('yod', 'ill', 'fille', 'yyyyyyyy', ('fiiille', 4, 7)),
 ('w', 'w', 'oui', 'wwwwwwww', ('ouate', 0, 2)), ('huit', 'u (huit)', 'huit', 'huuuuuuu', ('huit', 0, 2)),
]
# stops have no sustained form: their two other takes come from other carrier words
STOP_ALT = {'p': [('pa', 0, 1), ('nappe', 2, 3)], 'b': [('ba', 0, 1), ('bulle', 0, 1)], 't': [('ta', 0, 1), ('note', 2, 3)],
            'd': [('da', 0, 1), ('mode', 2, 3)], 'k': [('ka', 0, 1), ('bac', 2, 3)], 'g': [('ga', 0, 1), ('vague', 2, 3)]}
KEY = None


def key():
    for line in (ROOT / '.env.local').read_text().splitlines():
        m = re.match(r'\s*(ELEVENLABS_API_KEY|ELEVEN_API_KEY|XI_API_KEY)\s*=\s*(.+)', line)
        if m:
            return m.group(2).strip().strip('"\'')
    sys.exit('no ElevenLabs key in .env.local')


def tts(text, seed, timed):
    path = f'/v1/text-to-speech/{VOICE}' + ('/with-timestamps' if timed else '') + '?output_format=mp3_44100_128'
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'fr', 'voice_settings': SETTINGS, 'seed': seed}).encode()
    for attempt in range(3):
        try:
            req = urllib.request.Request('https://api.elevenlabs.io' + path, body, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
            raw = urllib.request.urlopen(req, timeout=60).read()
            if not timed:
                return raw, None
            r = json.loads(raw)
            return base64.b64decode(r['audio_base64']), r.get('alignment') or r.get('normalized_alignment')
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2)


def ff(args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def dur(p):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                         capture_output=True, text=True).stdout
    return float(out or 0)


def rms_db(p):
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(p), '-af', 'volumedetect', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    m = re.search(r'mean_volume: (-?[\d.]+) dB', out)
    return float(m.group(1)) if m else -30.0


def char_times(al, length):
    s, e = al['character_start_times_seconds'], al['character_end_times_seconds']
    if any(b < a for a, b in zip(s, e)):   # some responses give durations instead of end times
        e = [a + b for a, b in zip(s, e)]
    return s, [min(x, length) for x in e]


def homogenize(src, dst, sid, target_db):
    """Trim silence, same fades, loudness matched to the voice's words, vowels/continuants capped to 0.6 s."""
    tmp = dst.with_suffix('.tmp.wav')
    trim = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.01'
    ff(['-i', str(src), '-af', f'{trim},areverse,{trim},areverse', '-ac', '1', '-ar', '44100', str(tmp)])
    d = dur(tmp)
    cap = d if sid in STOPS else min(d, 0.6)
    fade_out = 0.02 if sid in STOPS else 0.08
    gain = target_db - rms_db(tmp)
    ff(['-i', str(tmp), '-af', f'atrim=end={cap:.3f},volume={gain:.2f}dB,alimiter=limit=0.89,afade=t=in:d=0.01,'
        f'afade=t=out:st={max(0, cap - fade_out):.3f}:d={fade_out},apad=pad_dur=0.12',
        '-ac', '1', '-ar', '44100', '-b:a', '128k', str(dst)])
    tmp.unlink()


def target_level():
    man = json.loads((ROOT / 'audio/parcours/manifest.json').read_text())
    words = [ROOT / 'audio' / f for k, f in man.items() if k[:3] in ('PW:', 'RW:')][:60]
    return statistics.median(rms_db(p) for p in words)


def plans_for(sid, sus, carrier):
    if sid in STOPS:
        return [('A', STOP_ALT[sid][0][0], 42, STOP_ALT[sid][0]), ('B', STOP_ALT[sid][1][0], 42, STOP_ALT[sid][1]),
                ('C', carrier[0], 42, carrier)]
    return [('A', sus, 42, None), ('B', sus, 7, None), ('C', carrier[0], 42, carrier)]


def generate():
    # a run can be resumed: pass --out <folder name> to reuse its takes already downloaded
    name = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'guillaume-sounds-' + time.strftime('%Y%m%dT%H%M%S')
    out = ROOT / 'tools/voice/previews' / name
    (out / 'raw').mkdir(parents=True, exist_ok=True)
    target = target_level()
    rows = []
    for sid, label, ex, sus, carrier in SOUNDS:
        cands = []
        for name, text, seed, cut in plans_for(sid, sus, carrier):
            raw = out / 'raw' / f'{sid}-{name}.mp3'
            try:
                done = raw.with_suffix('.json')
                if raw.exists() and done.exists():
                    al = json.loads(done.read_text())
                else:
                    audio, al = tts(text, seed, bool(cut))
                    raw.write_bytes(audio); done.write_text(json.dumps(al))
                src = raw
                if cut:
                    s, e = char_times(al, dur(raw))
                    a, b = s[cut[1]], e[cut[2] - 1]
                    pad = 0.06 if sid in STOPS else 0.02
                    src = out / 'raw' / f'{sid}-{name}-cut.wav'
                    ff(['-i', str(raw), '-af', f'atrim=start={max(0, a - 0.02):.3f}:end={b + pad:.3f}', str(src)])
                homogenize(src, out / f'{sid}-{name}.mp3', sid, target)
                cands.append({'name': name, 'file': f'{sid}-{name}.mp3', 'text': text, 'seed': seed,
                              'cut': list(cut[1:]) if cut else None})
            except Exception as err:
                cands.append({'name': name, 'error': str(err)[:120], 'text': text})
            print(sid, name, 'ok' if 'file' in cands[-1] else cands[-1]['error'], flush=True)
        robin = ROOT / 'audio/phonemes-robin' / f'{sid}.mp3'
        if robin.exists():   # copied next to the page: browsers block file:// audio outside the page's folder
            (out / 'robin').mkdir(exist_ok=True); shutil.copy2(robin, out / 'robin' / f'{sid}.mp3')
        rows.append({'id': sid, 'label': label, 'example': ex, 'candidates': cands,
                     'robin': f'robin/{sid}.mp3' if robin.exists() else None})
    (out / 'plan.json').write_text(json.dumps({'voice': VOICE, 'model': MODEL, 'settings': SETTINGS,
                                               'target_mean_db': round(target, 1), 'sounds': rows}, ensure_ascii=False, indent=1))
    (out / 'index.html').write_text(page(rows, out.name))
    print('REVIEW PAGE', out / 'index.html')


def install(curation_path):
    """Copies the chosen takes to audio/phonemes-guillaume/<id>.mp3 (the game switches to them in a separate step)."""
    cur = json.loads(Path(curation_path).read_text())
    src = ROOT / 'tools/voice/previews' / cur['batch']
    dst = ROOT / 'audio/phonemes-guillaume'
    dst.mkdir(exist_ok=True)
    done, missing = [], []
    for sid, c in cur['choices'].items():
        pick = c.get('pick')
        if pick and pick != 'aucune':
            shutil.copy2(src / f'{sid}-{pick}.mp3', dst / f'{sid}.mp3')
            done.append(sid)
        else:
            missing.append(sid)
    (dst / 'provenance.json').write_text(json.dumps({'batch': cur['batch'], 'approved_by_listening': done,
                                                     'notes': {k: v.get('note') for k, v in cur['choices'].items() if v.get('note')}},
                                                    ensure_ascii=False, indent=1))
    print('installed', len(done), 'sounds; still to redo:', missing)


def page(rows, batch):
    data = json.dumps(rows, ensure_ascii=False)
    return '''<!doctype html><html lang="fr"><meta charset="utf-8"><title>Sons — Guillaume (BATCH)</title>
<style>body{font:16px system-ui;margin:20px;max-width:1150px}table{border-collapse:collapse;width:100%}
td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:middle}
button.p{font-size:15px;padding:6px 10px;margin:2px;border-radius:8px;border:1px solid #888;background:#fff;cursor:pointer}
button.p.sel{background:#2a7;color:#fff}.ref{color:#666}.big{font-size:22px;font-weight:700}input{width:200px}
#bar{position:sticky;top:0;background:#fff;padding:8px 0;border-bottom:2px solid #333}</style>
<div id="bar"><b>Sons isolés — voix Guillaume</b> · ▶ pour écouter, puis « garder » la meilleure prise (ou « aucune »).
<span id="count"></span> <button id="exp">Télécharger mes choix (JSON)</button>
<button id="playall">▶ Écouter toutes les prises gardées</button></div>
<p class="ref">Toutes les prises sont égalisées : volume calé sur les mots de Guillaume, mêmes fondus, voyelles et sons
continus limités à 0,6 s. « Robin » = le son actuel du jeu, pour comparer. Vos choix restent enregistrés dans ce navigateur.
Survolez une prise pour voir le texte envoyé à la voix.</p>
<table id="t"><tr><th>Son</th><th>Exemple</th><th>Actuel</th><th>Prises Guillaume</th><th>Choix</th><th>Note</th></tr></table>
<script>
const rows = DATA, KEY = 'guillaume-sounds-BATCH';
let st = JSON.parse(localStorage.getItem(KEY) || '{}');
const save = () => { localStorage.setItem(KEY, JSON.stringify(st));
  document.getElementById('count').textContent = Object.values(st).filter(x => x.pick).length + ' / ' + rows.length + ' choisis'; };
let cur = null;
const play = f => new Promise(r => { if (cur) cur.pause(); cur = new Audio(f); cur.onended = r; cur.onerror = r; cur.play(); });
const t = document.getElementById('t');
rows.forEach(r => {
  const tr = t.insertRow(), s = st[r.id] || (st[r.id] = {});
  tr.insertCell().innerHTML = '<span class=big>' + r.label + '</span><br><small>' + r.id + '</small>';
  tr.insertCell().textContent = r.example;
  const c = tr.insertCell();
  if (r.robin) { const b = document.createElement('button'); b.className = 'p'; b.textContent = '▶ Robin'; b.onclick = () => play(r.robin); c.append(b); }
  const g = tr.insertCell(), ch = tr.insertCell();
  r.candidates.forEach(x => { const b = document.createElement('button'); b.className = 'p';
    b.textContent = x.file ? '▶ ' + x.name : x.name + ' ✗'; b.title = x.text + (x.error ? ' — ' + x.error : '');
    if (x.file) b.onclick = () => play(x.file); g.append(b); });
  [...r.candidates.filter(x => x.file).map(x => x.name), 'aucune'].forEach(n => {
    const b = document.createElement('button'); b.className = 'p' + (s.pick === n ? ' sel' : '');
    b.textContent = n === 'aucune' ? 'aucune' : 'garder ' + n;
    b.onclick = () => { s.pick = n; [...ch.children].forEach(y => y.classList.remove('sel')); b.classList.add('sel'); save(); };
    ch.append(b); });
  const i = document.createElement('input'); i.value = s.note || ''; i.placeholder = 'ex. dit le nom de la lettre';
  i.oninput = () => { s.note = i.value; save(); }; tr.insertCell().append(i);
});
document.getElementById('exp').onclick = () => { const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ batch: 'BATCH', choices: st }, null, 1)], { type: 'application/json' }));
  a.download = 'curation-BATCH.json'; a.click(); };
document.getElementById('playall').onclick = async () => { for (const r of rows) { const p = st[r.id]?.pick;
  if (p && p !== 'aucune') await play(r.id + '-' + p + '.mp3'); } };
save();
</script></html>'''.replace('DATA', data).replace('BATCH', batch)


if __name__ == '__main__':
    if '--generate' in sys.argv:
        KEY = key()
        generate()
    elif '--install' in sys.argv:
        install(sys.argv[sys.argv.index('--install') + 1])
    else:
        for s in SOUNDS:
            print(s[0], plans_for(s[0], s[3], s[4]))

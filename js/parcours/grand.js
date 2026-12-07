/* « Avec un grand » (owner, 6 Dec): « l'enfant ne doit pas rester seule avec la machine ». At the end of every mission a
 * grown-up writes five words of the mission on a sheet of paper or a board, and the child reads them aloud. The same
 * card is shown at the end of the mission (steps.js GRAND) and in the parents' area (parent.js « Avec un grand »):
 * the words large enough to copy, a ✓ / « à revoir » per word for the grown-up, a print card (A5).
 * The words are never said to the child (she reads them); a parent's « Écouter » plays a word's own recorded clip
 * from the missions, never device speech. Content: content.missions[d].grand = {kind, items} (build_runtime.py). */

const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/** What the grown-up reads, by kind of card (missions 1-2 have letters only, mission 96 short sentences). */
export const GRAND_TEXT = {
  mots: 'Écrivez ces 5 mots sur une feuille ou un tableau, en lettres bien lisibles. Votre enfant les lit à voix haute ; aidez-le à découper les sons si besoin.',
  // m4 (parent test A): the first cards mix words, syllables and letters (« Ali, li, la, Lili, a »)
  melange: 'Écrivez ces 5 petits morceaux (des mots, des syllabes, une lettre) sur une feuille ou un tableau, en lettres bien lisibles. Votre enfant les lit à voix haute ; pour une lettre seule, elle dit son son.',
  phrases: 'Écrivez ces 5 petites phrases sur une feuille ou un tableau, en lettres bien lisibles. Votre enfant les lit à voix haute ; aidez-le à découper les sons si besoin.',
  lettres: 'Écrivez ces lettres plusieurs fois, dans le désordre, en grand. Votre enfant dit le son de chaque lettre à voix haute.'
};
/** The card's instruction: for letters, the example is made of the card's own letters (M1: only « a », never an « i »
 * she has not met yet). */
export function grandText(card) {
  if (card?.kind !== 'lettres') return GRAND_TEXT[card?.kind] || GRAND_TEXT.mots;
  const ls = (card.items || []).filter(Boolean);
  const ex = ls.length > 1 ? [ls[1], ls[0], ls[1], ls[0], ls[0]] : [ls[0], ls[0].toUpperCase(), ls[0], ls[0]];
  const what = ls.length > 1 ? 'Écrivez ces lettres plusieurs fois, dans le désordre' : `Écrivez la lettre « ${ls[0]} » plusieurs fois, en minuscule et en majuscule`;
  return `${what} (par exemple « ${ex.join(' ')} »), en grand. Votre enfant dit le son de chaque lettre à voix haute.`;
}
export const GRAND_TITLE = 'Avec un grand';

/** The card's items with the grown-up's marks: ok = true (✓), false (à revoir) or null (not marked). */
export function grandItems(card, saved = null) {
  return (card?.items || []).map((t, i) => {
    const s = saved?.items?.[i];
    return { t, ok: s && s.t === t && (s.ok === true || s.ok === false) ? s.ok : null };
  });
}

/** The word's own clip from the missions up to `day` (« Écouter », for the grown-up only), or null. */
export function wordClip(content, day, t) {
  const want = String(t).toLowerCase();
  for (const m of content.missions.slice(0, day).reverse()) {
    const w = (m.words || []).find(x => String(x.t).toLowerCase() === want);
    if (w?.a) return w.a;
  }
  return null;
}

/** The list of words with their marks. `listen(t)` returns a play function or null (no recorded clip: no button). */
export function grandList(items, { listen = () => null, onChange = () => {}, size = '' } = {}) {
  const list = el('ol', 'p-grand-words' + (size ? ' ' + size : ''));
  items.forEach((it, i) => {
    const row = el('li', 'p-grand-row');
    row.dataset.i = String(i);
    row.append(el('span', 'p-grand-word', esc(it.t)));
    const marks = el('span', 'p-grand-marks');
    const ok = el('button', 'p-grand-ok', '✓'), again = el('button', 'p-grand-again', 'à revoir');
    ok.type = again.type = 'button';
    ok.setAttribute('aria-label', `« ${it.t} » : bien lu`); again.setAttribute('aria-label', `« ${it.t} » : à revoir`);
    const paint = () => {
      ok.setAttribute('aria-pressed', String(it.ok === true)); again.setAttribute('aria-pressed', String(it.ok === false));
      row.classList.toggle('ok', it.ok === true); row.classList.toggle('again', it.ok === false);
    };
    ok.addEventListener('click', () => { it.ok = it.ok === true ? null : true; paint(); onChange(items); });
    again.addEventListener('click', () => { it.ok = it.ok === false ? null : false; paint(); onChange(items); });
    paint();
    marks.append(ok, again);
    const play = listen(it.t);
    if (play) {
      const hear = el('button', 'p-grand-hear', SPEAKER); hear.type = 'button';
      hear.setAttribute('aria-label', `Écouter « ${it.t} » (pour l’adulte)`);
      hear.addEventListener('click', play);
      marks.append(hear);
    }
    row.append(marks);
    list.append(row);
  });
  return list;
}

/** Prints an A5 card with the words in large print (only the card: body.printing-grand, css/parcours-grand.css). */
export function printGrand(day, card) {
  document.getElementById('grandPrint')?.remove();
  const sheet = el('section', 'p-grand-print');
  sheet.id = 'grandPrint';
  sheet.innerHTML = `<p class="p-grand-print-head">La Licorne des Sons · mission ${Number(day) || ''} · à lire à voix haute</p>`
    + `<ol>${(card?.items || []).map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
  document.body.append(sheet);
  document.body.classList.add('printing-grand');
  const done = () => { document.body.classList.remove('printing-grand'); sheet.remove(); };
  try { window.print(); } catch (e) { /* no printer on this device */ }
  setTimeout(done, 800);
}

/** Summary for the parents' area: « 4 ✓ · 1 à revoir ». */
export function grandSummary(saved) {
  if (!saved) return 'à faire';
  const ok = (saved.items || []).filter(x => x.ok === true).length, again = (saved.items || []).filter(x => x.ok === false).length;
  const marks = ok || again ? ` · ${ok} ✓${again ? ` · ${again} à revoir` : ''}` : '';
  return (saved.done ? 'fait' : 'à faire (plus tard)') + marks;
}

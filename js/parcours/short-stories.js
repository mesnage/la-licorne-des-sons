/** Activate the short edition before voice coverage, indexing, or restoring a game.
 * Keep the original poem and the separate phonics curriculum available. */
export function shortStories(content) {
  if (!content.shortStories) return;
  const { books, lines, counts } = content.shortStories;
  const line = a => ({ t: content.captions[a], a });
  for (const f of content.fables) {
    const book = books[f.id];
    const title = line(book.title);
    f.title = title.t;
    content.chapters.find(c => c.id === f.id).title = title.t;
    f.later = {};
    f.revision = { open: line(lines.review), close: line(lines.green) };
    for (const [day, e] of Object.entries(book.days)) {
      const m = content.missions[day - 1];
      const tale = line(e.tale);
      const hook = Number(day) === f.days[0] ? title : line(lines.next);
      const episode = {
        title: title.t + ' · ' + (day - f.days[0] + 1), titleAudio: title.a,
        hook: hook.t, hookAudio: hook.a, frame: lines.play,
        narr: { t: tale.t, a: [tale.a] }, q: line(e.question),
        options: [{ ...line(e.correct), ok: true }, { ...line(e.other), ok: false }]
      };
      f.episodes[day] = { ...episode, tale };
      Object.assign(m, episode);
      delete m.moral;
      delete m.ending;
      delete m.picStyle;
      for (const oral of [m.oral, m.oral2]) {
        if (oral?.kind !== 'phrase' || m.day > 60) continue;
        const max = m.day <= 40 ? 3 : m.day <= 50 ? 4 : 5;
        oral.pool = counts.filter(x => x.n <= max).map(x => ({ ...line(x.a), n: x.n, pic: null }));
        oral.items = oral.items.map((_, i) => oral.pool[(m.day + i) % oral.pool.length]);
      }
    }
    const pages = f.album.pages.map(({ art, episodes }, i) => ({ art, episodes, caption: line(book.pages[i]) }));
    f.album = { intro: title, pages, question: line(book.days[f.unlock].question), end: line(lines.end) };
  }
  delete content._index;
}

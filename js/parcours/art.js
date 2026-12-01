/* Drawn rewards of the 100-mission path (UX r5 plan, items 6, 7, 9 and 13): the twenty plushes and twenty costumes
 * of the chests, the four prizes of the family wheel and the clapping hands. Original designs on the 64×64 grid of
 * icons.js, flat fills only (no filter, no gradient, no pattern), so they cost nothing to draw anywhere. The names of
 * PLUSH and COSTUMES (app.js) stay the parents' text; the child sees these pictures. */

const svg = (body, cls = '') => `<svg class="p-ico ${cls}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
const st = (c, w = 2.5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const E = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const C = (cx, cy, r, fill, more = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${more}/>`;
const PATH = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;

/* ---------- plushes: one sitting body, a head and what makes each animal ---------- */
function plush({ body, edge, belly, limb = body, ears = '', back = '', front = '', face = null, eyes = null, nose = '#4a3428', muzzle = belly, cheeks = true, mouth = true }) {
  const o = st(edge);
  return back
    // feet and body
    + E(23, 57, 7, 4.5, limb, o) + E(41, 57, 7, 4.5, limb, o)
    + E(32, 46, 15, 13, body, o) + E(32, 48, 9, 8, belly)
    // arms
    + E(18.5, 45, 5, 8, limb, o + ' transform="rotate(18 18.5 45)"') + E(45.5, 45, 5, 8, limb, o + ' transform="rotate(-18 45.5 45)"')
    + ears + C(32, 25, 15, body, o)
    + (face ?? ((muzzle ? E(32, 31, 6.5, 4.8, muzzle) : '')
      + (eyes ?? (C(26, 24, 2.2, '#3b2f2f') + C(38, 24, 2.2, '#3b2f2f') + C(26.7, 23.3, .7, '#fff') + C(38.7, 23.3, .7, '#fff')))
      + (nose ? E(32, 29.2, 2.3, 1.7, nose) : '')
      + (mouth ? PATH('M29.5 32.5q2.5 2 5 0', 'none', 'stroke="#4a3428" stroke-width="1.4" stroke-linecap="round"') : '')
      + (cheeks ? C(21.5, 29.5, 2.2, '#f59ab8', 'opacity=".55"') + C(42.5, 29.5, 2.2, '#f59ab8', 'opacity=".55"') : '')))
    + front;
}
const tri = (a, b, c, fill, edge) => PATH(`M${a}L${b}L${c}Z`, fill, st(edge));

const PLUSH_ART = [
  // Ourson Caramel
  plush({ body: '#c99168', edge: '#8a5a3a', belly: '#ecc39e', ears: C(20, 13, 6, '#c99168', st('#8a5a3a')) + C(44, 13, 6, '#c99168', st('#8a5a3a')) + C(20, 13, 3, '#ecc39e') + C(44, 13, 3, '#ecc39e') }),
  // Lapin Câlin
  plush({ body: '#f6f2f5', edge: '#c9b8c8', belly: '#fde3ea', nose: '#f08aa6', ears: E(25, 12, 4.5, 10, '#f6f2f5', st('#c9b8c8') + ' transform="rotate(-10 25 12)"') + E(39, 12, 4.5, 10, '#f6f2f5', st('#c9b8c8') + ' transform="rotate(10 39 12)"') + E(25, 12.5, 2, 6.5, '#f6b6c6', 'transform="rotate(-10 25 12)"') + E(39, 12.5, 2, 6.5, '#f6b6c6', 'transform="rotate(10 39 12)"') }),
  // Renard Roux
  plush({ body: '#f08a3c', edge: '#b85d22', belly: '#fff4e6', back: PATH('M44 52c10 2 17-6 15-15-1-5-6-5-7 0-1 6-4 10-10 11Z', '#f08a3c', st('#b85d22')) + PATH('M56 36c3-1 4 3 3 5-2 1-4-1-3-5Z', '#fff4e6'),
    ears: tri('16 18', '20 4', '28 13', '#f08a3c', '#b85d22') + tri('48 18', '44 4', '36 13', '#f08a3c', '#b85d22') + PATH('M19.5 14 21 8l4 4Z', '#3b2f2f') + PATH('M44.5 14 43 8l-4 4Z', '#3b2f2f'),
    front: PATH('M20 28c4 1 8 3 12 8 4-5 8-7 12-8-2 7-6 11-12 11s-10-4-12-11Z', '#fff4e6') + E(32, 31.5, 2.3, 1.7, '#3b2f2f'), nose: null, muzzle: null }),
  // Panda Doux
  plush({ body: '#fff', edge: '#bdb6c2', belly: '#fff', limb: '#3b3540', ears: C(19, 13, 6, '#3b3540') + C(45, 13, 6, '#3b3540'),
    eyes: E(25.5, 24.5, 4.2, 5, '#3b3540', 'transform="rotate(-20 25.5 24.5)"') + E(38.5, 24.5, 4.2, 5, '#3b3540', 'transform="rotate(20 38.5 24.5)"') + C(26, 24, 1.6, '#fff') + C(38, 24, 1.6, '#fff'), nose: '#3b3540', muzzle: '#fff' }),
  // Koala Kiwi
  plush({ body: '#a9adb8', edge: '#6f7482', belly: '#e6e3ea', muzzle: null, ears: C(17, 17, 8.5, '#a9adb8', st('#6f7482')) + C(47, 17, 8.5, '#a9adb8', st('#6f7482')) + C(17, 17, 5, '#f1d6dc') + C(47, 17, 5, '#f1d6dc'),
    front: E(32, 29.5, 3.6, 4.6, '#3e3a46'), nose: null, mouth: false }),
  // Lion Léon
  plush({ body: '#f2c35a', edge: '#c08a2a', belly: '#fff0c8', back: PATH('M44 53c7 3 12 0 13-6', 'none', 'stroke="#c08a2a" stroke-width="3" stroke-linecap="round"') + C(57, 45, 4, '#e08a2f', st('#b5651d', 2)),
    ears: C(32, 25, 20, '#e08a2f', st('#b5651d')) + C(20, 12, 4.5, '#f2c35a', st('#c08a2a')) + C(44, 12, 4.5, '#f2c35a', st('#c08a2a')), nose: '#8a4e22' }),
  // Cochon Rose
  plush({ body: '#f6b3c4', edge: '#d17a93', belly: '#fcd3de', ears: tri('17 17', '18 6', '27 12', '#f6b3c4', '#d17a93') + tri('47 17', '46 6', '37 12', '#f6b3c4', '#d17a93'),
    muzzle: null, nose: null, front: E(32, 30.5, 6.5, 4.6, '#f39ab1', st('#d17a93', 1.8)) + E(29.6, 30.5, 1.2, 1.7, '#b85d78') + E(34.4, 30.5, 1.2, 1.7, '#b85d78'), mouth: false }),
  // Grenouille Gigi
  plush({ body: '#7cc56f', edge: '#4f9545', belly: '#d8f0c8', muzzle: null, nose: null, cheeks: true,
    ears: C(24, 13, 6.5, '#7cc56f', st('#4f9545')) + C(40, 13, 6.5, '#7cc56f', st('#4f9545')),
    eyes: C(24, 13, 4, '#fff') + C(40, 13, 4, '#fff') + C(24.5, 13.5, 2.2, '#2f3b2a') + C(40.5, 13.5, 2.2, '#2f3b2a'),
    front: PATH('M23 29q9 7 18 0', 'none', 'stroke="#2f5b2a" stroke-width="2" stroke-linecap="round"'), mouth: false }),
  // Pingouin Pom
  plush({ body: '#3d4a63', edge: '#252e40', belly: '#fff', limb: '#3d4a63', muzzle: null, nose: null, mouth: false,
    front: PATH('M21 26c0-7 5-10 11-6 6-4 11-1 11 6 0 7-5 11-11 11s-11-4-11-11Z', '#fff') + C(27, 25, 2.2, '#2a2f3a') + C(37, 25, 2.2, '#2a2f3a') + PATH('M28.5 29h7l-3.5 4Z', '#f2a53b', st('#c97a1d', 1.2))
      + E(23, 58, 6, 3.6, '#f2a53b') + E(41, 58, 6, 3.6, '#f2a53b') }),
  // Hibou Hugo
  plush({ body: '#b9875a', edge: '#7d5634', belly: '#f3dcc0', muzzle: null, nose: null, mouth: false, ears: tri('18 16', '17 5', '26 12', '#b9875a', '#7d5634') + tri('46 16', '47 5', '38 12', '#b9875a', '#7d5634'),
    eyes: C(25.5, 24, 5.5, '#fff', st('#7d5634', 1.5)) + C(38.5, 24, 5.5, '#fff', st('#7d5634', 1.5)) + C(26, 24.5, 2.6, '#3b2f2f') + C(38, 24.5, 2.6, '#3b2f2f'),
    front: PATH('M30 29h4l-2 4Z', '#f2a53b') + PATH('M26 46q6 4 12 0M27 51q5 3 10 0', 'none', 'stroke="#d9b48c" stroke-width="2" stroke-linecap="round"') }),
  // Chien Chouquette
  plush({ body: '#f3dfc0', edge: '#b8946a', belly: '#fff6e8', ears: '', front: E(16.5, 27, 4.5, 9, '#a8754a', st('#7d5634', 2) + ' transform="rotate(14 16.5 27)"') + E(47.5, 27, 4.5, 9, '#a8754a', st('#7d5634', 2) + ' transform="rotate(-14 47.5 27)"'),
    eyes: E(38, 23.5, 4.5, 4, '#e2c39a') + C(26, 24, 2.2, '#3b2f2f') + C(38, 24, 2.2, '#3b2f2f'), nose: '#3b2f2f' }),
  // Chat Moustache
  plush({ body: '#b8b8c8', edge: '#7d7d92', belly: '#ececf3', nose: '#f08aa6', ears: tri('17 18', '18 5', '28 12', '#b8b8c8', '#7d7d92') + tri('47 18', '46 5', '36 12', '#b8b8c8', '#7d7d92') + PATH('M20 14 20.5 9l4 3Z', '#f6b6c6') + PATH('M44 14 43.5 9l-4 3Z', '#f6b6c6'),
    front: PATH('M24 30h-7M24 32l-6 2M40 30h7M40 32l6 2', 'none', 'stroke="#7d7d92" stroke-width="1.2" stroke-linecap="round"') }),
  // Licorne Étoile
  plush({ body: '#fff', edge: '#d8c6dc', belly: '#fdf2f7', nose: null, back: PATH('M44 15c8 4 10 12 6 20-2-6-6-9-9-10Z', '#f59ab8') + PATH('M45 20c6 4 7 10 4 15-2-5-4-7-7-8Z', '#8cc0e8'),
    ears: tri('19 16', '19 6', '26 12', '#fff', '#d8c6dc') + tri('45 16', '45 6', '38 12', '#fff', '#d8c6dc'),
    front: PATH('M32 0 28 13h8Z', '#ffd866', st('#d9a43a', 2)) + PATH('M22 13c4-5 12-5 16-2-5 0-9 2-12 6Z', '#f59ab8') }),
  // Tortue Tilda (the shell is her body; head and legs pale green)
  E(23, 57, 7, 4.5, '#a6d98f', st('#5a9a4a')) + E(41, 57, 7, 4.5, '#a6d98f', st('#5a9a4a'))
    + E(17, 45, 5, 7.5, '#a6d98f', st('#5a9a4a') + ' transform="rotate(25 17 45)"') + E(47, 45, 5, 7.5, '#a6d98f', st('#5a9a4a') + ' transform="rotate(-25 47 45)"')
    + PATH('M15 50c0-12 7-18 17-18s17 6 17 18c-5 4-29 4-34 0Z', '#5fa35f', st('#3d7a3d')) + PATH('M25 44l3-6h8l3 6-3 5h-8Z', '#86c276', st('#3d7a3d', 1.6))
    + PATH('M18 46h7M39 46h7M28 49l-3 3M36 49l3 3', 'none', st('#3d7a3d', 1.6))
    + C(32, 23, 13, '#a6d98f', st('#5a9a4a')) + C(27, 22, 2.2, '#2f3b2a') + C(37, 22, 2.2, '#2f3b2a') + C(27.7, 21.3, .7, '#fff') + C(37.7, 21.3, .7, '#fff')
    + PATH('M28 28q4 3 8 0', 'none', 'stroke="#3d6a32" stroke-width="1.5" stroke-linecap="round"') + C(23, 27, 2, '#f59ab8', 'opacity=".5"') + C(41, 27, 2, '#f59ab8', 'opacity=".5"'),
  // Éléphant Elio
  plush({ body: '#a9b7cf', edge: '#6e7f9c', belly: '#d9e1ee', muzzle: null, nose: null, mouth: false,
    ears: E(15, 26, 9, 11.5, '#a9b7cf', st('#6e7f9c')) + E(49, 26, 9, 11.5, '#a9b7cf', st('#6e7f9c')) + E(15.5, 26, 5.5, 8, '#f1d6dc') + E(48.5, 26, 5.5, 8, '#f1d6dc'),
    front: PATH('M28.5 28c0 6 1 11 0 14-1 3 3 4 4 1 1-4 2-9 2-15Z', '#a9b7cf', st('#6e7f9c', 2)) }),
  // Girafe Gaïa
  plush({ body: '#f4cf6a', edge: '#c4932f', belly: '#fff0c8', muzzle: '#f7e2a8', nose: '#9a6a2a',
    ears: PATH('M26 11V3M38 11V3', 'none', 'stroke="#c4932f" stroke-width="3" stroke-linecap="round"') + C(26, 3, 2.6, '#a8754a') + C(38, 3, 2.6, '#a8754a') + E(17, 18, 5, 3, '#f4cf6a', st('#c4932f', 2) + ' transform="rotate(-25 17 18)"') + E(47, 18, 5, 3, '#f4cf6a', st('#c4932f', 2) + ' transform="rotate(25 47 18)"'),
    front: C(22, 44, 2.6, '#c98a3a') + C(42, 42, 3, '#c98a3a') + C(37, 54, 2.4, '#c98a3a') + C(24, 18, 2, '#c98a3a') + C(41, 16, 2.4, '#c98a3a') }),
  // Baleine Bulle (a whale is all round: no sitting body)
  PATH('M8 40c0-14 11-22 25-22 13 0 21 8 21 18 4-3 6-8 6-12 3 2 4 9 0 15-3 5-8 8-13 9-5 5-13 7-20 7C15 55 8 50 8 40Z', '#7fb4e6', st('#4f7fb8'))
    + PATH('M10 43c5 6 13 8 22 8 9 0 15-2 19-6-5 7-12 10-21 10-9 0-17-4-20-12Z', '#e3f0fb')
    + C(22, 36, 2.4, '#2b3a55') + C(22.7, 35.3, .8, '#fff') + PATH('M14 42q4 3 8 1', 'none', 'stroke="#2b3a55" stroke-width="1.5" stroke-linecap="round"') + C(27, 40, 2.4, '#f59ab8', 'opacity=".55"')
    + PATH('M30 18c-1-5-4-7-7-8M30 18c0-5 1-8 4-10M30 18c2-4 5-5 8-5', 'none', 'stroke="#8cc0e8" stroke-width="2.4" stroke-linecap="round"'),
  // Singe Sacha
  plush({ body: '#a8754a', edge: '#6e4a2c', belly: '#f1d2a8', muzzle: null, back: PATH('M46 54c8 2 13-3 11-9-1-4-6-4-6 0', 'none', 'stroke="#a8754a" stroke-width="3.5" stroke-linecap="round"'),
    ears: C(15.5, 25, 5.5, '#a8754a', st('#6e4a2c')) + C(48.5, 25, 5.5, '#a8754a', st('#6e4a2c')) + C(15.5, 25, 3, '#f1d2a8') + C(48.5, 25, 3, '#f1d2a8'),
    face: PATH('M22 27c0-6 4-8 10-5 6-3 10-1 10 5 3 2 3 9-4 11-3 1-9 1-12 0-7-2-7-9-4-11Z', '#f1d2a8') + C(27, 25, 2.2, '#3b2f2f') + C(37, 25, 2.2, '#3b2f2f') + E(30.5, 30.5, .9, 1.2, '#6e4a2c') + E(33.5, 30.5, .9, 1.2, '#6e4a2c') + PATH('M28 34q4 3 8 0', 'none', 'stroke="#6e4a2c" stroke-width="1.4" stroke-linecap="round"') }),
  // Hérisson Hop
  plush({ body: '#e8c9a0', edge: '#a8805a', belly: '#f6e3c6', limb: '#e8c9a0',
    back: PATH('M5.4 31.3L13.7 31.0L6.7 26.5L14.9 27.7L8.9 22.0L16.8 24.7L11.9 17.9L19.1 22.0L15.6 14.5L21.9 19.9L19.9 11.9L25.1 18.3L24.6 10.0L28.5 17.3L29.5 9.1L32.0 17.0L34.5 9.1L35.5 17.3L39.4 10.0L38.9 18.3L44.1 11.9L42.1 19.9L48.4 14.5L44.9 22.0L52.1 17.9L47.2 24.7L55.1 22.0L49.1 27.7L57.3 26.5L50.3 31.0L58.6 31.3L52 50L12 50Z', '#8a6440', st('#6b4a2c', 2)),
    ears: C(21, 13, 3.6, '#e8c9a0', st('#a8805a', 2)) + C(43, 13, 3.6, '#e8c9a0', st('#a8805a', 2)), muzzle: '#f6e3c6', nose: '#3b2f2f' }),
  // Souris Mimi
  plush({ body: '#c4c0c8', edge: '#8a8592', belly: '#ece9ee', nose: '#f08aa6', muzzle: '#ece9ee', back: PATH('M44 55c8 3 14 0 15-6', 'none', 'stroke="#d79aa9" stroke-width="2.2" stroke-linecap="round"'),
    ears: C(17, 14, 8.5, '#c4c0c8', st('#8a8592')) + C(47, 14, 8.5, '#c4c0c8', st('#8a8592')) + C(17, 14, 5, '#f6c3cf') + C(47, 14, 5, '#f6c3cf'),
    front: PATH('M24 30h-7M24 32l-6 2M40 30h7M40 32l6 2', 'none', 'stroke="#8a8592" stroke-width="1.2" stroke-linecap="round"') })
];

/* ---------- costumes for Paillette ---------- */
const star = (cx, cy, r, fill, more = '') => {
  const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push(`${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`); }
  return `<path d="M${p.join('L')}Z" fill="${fill}" ${more}/>`;
};
const flower = (x, y, c) => [0, 72, 144, 216, 288].map(a => C((x + 3.4 * Math.cos(a * Math.PI / 180)).toFixed(1), (y + 3.4 * Math.sin(a * Math.PI / 180)).toFixed(1), 2.8, c)).join('') + C(x, y, 2, '#ffd866');
const COSTUME_ART = [
  // couronne
  PATH('M8 46 6 18l14 12 12-18 12 18 14-12-2 28Z', '#ffd866', st('#d9a43a', 3)) + PATH('M8 46h48v8H8Z', '#f2c14e', st('#d9a43a', 3)) + C(32, 38, 4, '#f59ab8') + C(19, 40, 3, '#8cc0e8') + C(45, 40, 3, '#a6dcb6'),
  // chapeau magique
  PATH('M18 46V16c0-4 3-6 7-6h14c4 0 7 2 7 6v30Z', '#7d55a8', st('#56357a', 3)) + PATH('M6 48c0-3 10-5 26-5s26 2 26 5-10 6-26 6S6 51 6 48Z', '#7d55a8', st('#56357a', 3)) + PATH('M18 36h28v6H18Z', '#f59ab8') + star(32, 24, 7, '#ffd866'),
  // lunettes de star
  star(18, 32, 14, '#f59ab8', st('#d76891', 3)) + star(46, 32, 14, '#f59ab8', st('#d76891', 3)) + C(18, 33, 5, '#fff3f7') + C(46, 33, 5, '#fff3f7') + PATH('M28 30q4-3 8 0', 'none', 'stroke="#d76891" stroke-width="3" stroke-linecap="round"'),
  // écharpe
  PATH('M10 20c10 6 34 6 44 0l2 10c-12 6-36 6-48 0Z', '#e85d6a', st('#b83d4a', 3)) + PATH('M38 30l6 26h-10l-4-24Z', '#e85d6a', st('#b83d4a', 3)) + PATH('M20 22v8M30 24v8M44 22v7M38 40h7M40 48h7', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"'),
  // nœud rose
  PATH('M32 32 8 18c-4 0-5 4-5 14s1 14 5 14Z', '#f59ab8', st('#d76891', 3)) + PATH('M32 32 56 18c4 0 5 4 5 14s-1 14-5 14Z', '#f59ab8', st('#d76891', 3)) + C(32, 32, 7, '#f7b6cb', st('#d76891', 3)),
  // baguette
  PATH('M12 56 40 24', 'none', 'stroke="#7d55a8" stroke-width="5" stroke-linecap="round"') + star(44, 20, 14, '#ffd866', st('#d9a43a', 2.5)) + C(14, 22, 2, '#8cc0e8') + C(52, 44, 2.5, '#f59ab8') + C(22, 10, 1.6, '#ffd866'),
  // couronne de fleurs
  E(32, 36, 26, 12, 'none', 'stroke="#6aa85a" stroke-width="3.5"') + flower(9, 34, '#f59ab8') + flower(20, 26, '#fff') + flower(32, 24, '#c9a2ef') + flower(44, 26, '#ffd866') + flower(55, 34, '#f59ab8') + flower(20, 46, '#c9a2ef') + flower(44, 46, '#fff'),
  // cape
  PATH('M20 8h24l14 48c-8 4-44 4-52 0Z', '#e85d6a', st('#b83d4a', 3)) + PATH('M20 8h24l-4 8H24Z', '#b83d4a') + C(32, 12, 3.4, '#ffd866') + PATH('M30 16c-2 14-6 28-12 38M34 16c2 14 6 28 12 38', 'none', 'stroke="#c94a58" stroke-width="2.5"'),
  // sac à dos
  PATH('M22 14c0-6 20-6 20 0', 'none', 'stroke="#c96b80" stroke-width="4"') + PATH('M12 26c0-8 6-12 20-12s20 4 20 12v24c0 4-3 6-7 6H19c-4 0-7-2-7-6Z', '#f59ab8', st('#c96b80', 3)) + PATH('M18 38h28v12H18Z', '#fde3ea', st('#c96b80', 2.5)) + C(32, 28, 3, '#ffd866'),
  // étoile filante
  PATH('M6 50 26 32M10 58l20-16M4 40l18-12', 'none', 'stroke="#f2c14e" stroke-width="4" stroke-linecap="round" opacity=".7"') + star(42, 22, 18, '#ffd25e', st('#e0a630', 3)),
  // casquette
  PATH('M12 38c0-14 9-22 20-22s20 8 20 22Z', '#5aa0dc', st('#3a74a8', 3)) + PATH('M44 38h16c0 5-4 7-10 7H40Z', '#3a74a8') + PATH('M10 38h36', 'none', st('#3a74a8', 3)) + C(32, 16, 3, '#ffd866') + star(28, 28, 5, '#fff'),
  // arc-en-ciel
  ['#e85d6a', '#f7b27a', '#ffd866', '#a6dcb6', '#8cc0e8', '#c9a2ef'].map((c, i) => PATH(`M${6 + i * 3.5} 48a${26 - i * 3.5} ${26 - i * 3.5} 0 0 1 ${52 - i * 7} 0`, 'none', `stroke="${c}" stroke-width="4"`)).join('') + E(10, 50, 8, 5, '#fff', st('#d9d0e6', 2)) + E(54, 50, 8, 5, '#fff', st('#d9d0e6', 2)),
  // ballon
  E(34, 24, 16, 19, '#f59ab8', st('#d76891', 3)) + PATH('M31 42h6l-3 4Z', '#d76891') + PATH('M34 46c-4 4 4 8 0 14', 'none', 'stroke="#9c8fb0" stroke-width="2" stroke-linecap="round"') + E(28, 16, 4, 6, '#fde3ea', 'transform="rotate(-25 28 16)"'),
  // ailes
  PATH('M31 30C24 10 6 6 6 20s10 14 25 10Z', '#c9a2ef', st('#8a65c2', 2.5)) + PATH('M33 30C40 10 58 6 58 20s-10 14-25 10Z', '#c9a2ef', st('#8a65c2', 2.5)) + PATH('M31 33c-14 0-20 6-18 13 2 6 12 4 18-13Z', '#f59ab8', st('#d76891', 2.5)) + PATH('M33 33c14 0 20 6 18 13-2 6-12 4-18-13Z', '#f59ab8', st('#d76891', 2.5)) + E(32, 34, 2.6, 11, '#5b3f73'),
  // toque de savante
  PATH('M4 24 32 12l28 12-28 12Z', '#3e3a6b', st('#29264d', 3)) + PATH('M16 30v12c0 5 32 5 32 0V30l-16 6Z', '#4f4a85', st('#29264d', 3)) + PATH('M52 26v16', 'none', 'stroke="#ffd866" stroke-width="3"') + C(52, 44, 3.4, '#ffd866'),
  // queue de sirène
  PATH('M26 4c10 0 14 8 12 20-1 8 0 14 4 20-6 0-10-4-12-8-2 4-6 8-12 8 4-6 5-12 4-20-2-12 0-20 4-20Z', '#6cc3b8', st('#3f8f86', 3)) + PATH('M30 40 16 56c8 2 12 0 16-6 4 6 8 8 16 6Z', '#8cd8cc', st('#3f8f86', 3)) + PATH('M24 14q4 3 8 0M24 22q4 3 8 0M25 30q4 3 8 0', 'none', 'stroke="#3f8f86" stroke-width="1.8"'),
  // bandana de pirate
  PATH('M8 34c0-14 11-22 24-22s24 8 24 22Z', '#e85d6a', st('#b83d4a', 3)) + PATH('M54 30l8 10-6 2 4 8-10-6Z', '#e85d6a', st('#b83d4a', 2.5)) + C(22, 24, 2.4, '#fff') + C(32, 20, 2.4, '#fff') + C(42, 24, 2.4, '#fff') + C(28, 30, 2, '#fff') + C(38, 30, 2, '#fff'),
  // fusée
  PATH('M32 4c10 8 12 20 10 34H22C20 24 22 12 32 4Z', '#f3f1f6', st('#9c8fb0', 3)) + C(32, 22, 5, '#8cc0e8', st('#4f88b8', 2.5)) + PATH('M22 30 12 44l10-2ZM42 30l10 14-10-2Z', '#e85d6a', st('#b83d4a', 2.5)) + PATH('M26 40c0 8 2 14 6 18 4-4 6-10 6-18Z', '#ffd866', st('#e0a630', 2.5)),
  // violon
  PATH('M28 4h8v20h-8Z', '#8a5a2f') + PATH('M22 24c-6 2-6 10 0 12-6 2-8 12 0 18 4 3 16 3 20 0 8-6 6-16 0-18 6-2 6-10 0-12Z', '#d9894a', st('#8a5a2f', 3)) + PATH('M29 30c-2 2-2 4 0 6M35 30c2 2 2 4 0 6', 'none', 'stroke="#5a3a1a" stroke-width="2"') + PATH('M30 24v28M34 24v28', 'none', 'stroke="#fff6dc" stroke-width="1.2"') + PATH('M8 14 56 56', 'none', 'stroke="#c9a56c" stroke-width="2.5" stroke-linecap="round"'),
  // lune de nuit
  PATH('M40 7C20 7 9 24 12 39c3 14 16 22 30 19 6-1 10-4 13-8C35 53 22 35 33 18c2-4 5-8 7-11Z', '#ffe08a', st('#d9b04a', 3)) + star(50, 16, 5, '#fff3c4') + star(54, 34, 3.5, '#fff3c4')
];

/* ---------- the family wheel's prizes (PRIZES order in js/reward-store.js: candies, chocolate, tv, coin) ---------- */
const PRIZE_ART = {
  candies: PATH('M18 32 6 22v20Z', '#f59ab8', st('#d76891', 2.5)) + PATH('M46 32l12-10v20Z', '#f59ab8', st('#d76891', 2.5)) + C(32, 32, 14, '#ff8fb5', st('#d76891', 3)) + PATH('M23 27c5-5 13-4 18 2M23 37c5 5 13 4 18-2', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"'),
  chocolate: PATH('M10 16h44v36H10Z', '#8a5230', st('#5a3218', 3)) + PATH('M10 28h44M10 40h44M25 16v36M40 16v36', 'none', 'stroke="#5a3218" stroke-width="2.4"') + PATH('M10 40l16 12H10ZM54 34 34 52h20Z', '#d9d9e6', st('#9c9cb0', 2)) + PATH('M14 20h7M29 20h7M44 20h6', 'none', 'stroke="#b07a52" stroke-width="2.4" stroke-linecap="round"'),
  tv: PATH('M22 6l10 10 10-10', 'none', 'stroke="#7c6f92" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"') + PATH('M6 18h52v34H6Z', '#7c6f92', st('#5b3f73', 3)) + PATH('M11 23h34v24H11Z', '#8cc0e8') + PATH('M11 41c6-6 12-8 18-4s10 0 16-4v14H11Z', '#a6dcb6') + C(20, 30, 3, '#ffd866') + C(51, 28, 3, '#ffd866') + C(51, 38, 3, '#f59ab8') + PATH('M18 52l-4 6M46 52l4 6', 'none', 'stroke="#5b3f73" stroke-width="3" stroke-linecap="round"'),
  coin: C(32, 34, 24, '#f2c14e', st('#c9952b', 3)) + C(32, 34, 17, '#ffd866', st('#e0a630', 2.5)) + star(32, 34, 10, '#fff3c4') + PATH('M18 18q6-6 14-7', 'none', 'stroke="#fff6cf" stroke-width="3" stroke-linecap="round"')
};

export const plushArt = (i, cls = '') => svg(PLUSH_ART[((i % PLUSH_ART.length) + PLUSH_ART.length) % PLUSH_ART.length], 'p-plush-art ' + cls);
export const costumeArt = (i, cls = '') => svg(COSTUME_ART[((i % COSTUME_ART.length) + COSTUME_ART.length) % COSTUME_ART.length], 'p-costume-art ' + cls);
export const prizeArt = (id, cls = '') => svg(PRIZE_ART[id] || PRIZE_ART.coin, 'p-prize-art ' + cls);
export const ART_COUNTS = { plush: PLUSH_ART.length, costume: COSTUME_ART.length };

/** One pair of clapping hands (F2 « combien de syllabes ? »: one pair per clap). */
export const clapArt = (cls = '') => svg(
  '<g transform="translate(23 58) rotate(20)"><rect x="-10.1" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="-5.1" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="-0.10000000000000009" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="4.9" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="12" cy="-12" rx="4" ry="8" transform="rotate(28 12 -12)" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="-11" y="-24" width="22" height="26" rx="9" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/></g><g transform="translate(41 58) rotate(-20)"><rect x="-10.1" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="-5.1" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="-0.10000000000000009" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="4.9" y="-35" width="5.2" height="20" rx="2.6" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="-12" cy="-12" rx="4" ry="8" transform="rotate(-28 -12 -12)" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/><rect x="-11" y="-24" width="22" height="26" rx="9" fill="#ffc9a3" stroke="#c27a4f" stroke-width="2.2" stroke-linejoin="round"/></g>'
  + PATH('M8 16l-4-4M6 27H1M18 7l-1-5M46 7l1-5M56 16l4-4M58 27h5', 'none', 'stroke="#f2a93b" stroke-width="2.8" stroke-linecap="round"'), 'p-clap-art ' + cls);

/** Flat gold rays behind the world's book at the end of a world (UX r5 plan, item 10). */
export const raysArt = (cls = '') => `<svg class="p-ico ${cls}" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">${Array.from({ length: 8 }, (_, i) => `<path d="M-6 -16 0 -49 6 -16Z" fill="${i % 2 ? '#ffe08a' : '#ffd25e'}" transform="rotate(${i * 45})"/>`).join('')}</svg>`;

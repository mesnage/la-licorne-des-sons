// Round 2 (design r2 P1-1, alpha r2 bug 6): « la page du Grand Livre » never covers a door (js/parcours/gl-page.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freeSpot, pageHeight, MIN_W } from '../../js/parcours/gl-page.js';

const hits = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
const R = (l, t, r, b) => ({ left: l, top: t, right: r, bottom: b });

test('a sideways phone (844×390): three doors fill the width, the page goes beside the first one, smaller', () => {
  const doors = [R(193, 118, 390, 368), R(411, 118, 608, 368), R(628, 118, 826, 368), R(136, 2, 708, 66)];
  const s = freeSpot(doors, R(8, 72, 836, 382), R(25, 61, 397, 351));
  assert.ok(s && s.width >= MIN_W && s.right <= 193, JSON.stringify(s));
  assert.ok(!doors.some(d => hits(s, d)));
});

test('a tablet (1024×768): the page sits under the doors, as big as the room allows', () => {
  const doors = [R(147, 125, 377, 478), R(397, 110, 627, 470), R(648, 124, 876, 478)];
  const s = freeSpot(doors, R(8, 76, 1016, 760), R(24, 163, 456, 498));
  assert.ok(s && s.top >= 478 && s.width >= 300, JSON.stringify(s));
  assert.equal(s.bottom - s.top, pageHeight(s.width));
});

test('no room at all: null (the page is hidden rather than laid over an answer)', () => {
  assert.equal(freeSpot([R(0, 0, 400, 300)], R(8, 8, 392, 292), R(50, 50, 300, 250)), null);
});

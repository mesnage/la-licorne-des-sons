/* The light of the valley, shared by the promenade and by the reading game. */
import { clamp, lerp, smooth } from './paint.js';

/* Four hours of one day. Everything between two halts is a blend of two hours. */
export const HOURS = [
  { ambient: [.93, .86, .95], skyMul: [.94, .87, 1.02], skyAdd: [.03, .01, .05], fog: [.88, .78, .88], air: [.36, 1, 0, .12],
    sun: [.80, .30, .22, .40], sunCol: [1, .80, .74], vignette: .46, low: .34, motes: .5, flies: 0, lamp: .10 },
  { ambient: [1.06, 1.01, .91], skyMul: [1.02, 1, .98], skyAdd: [0, 0, 0], fog: [.99, .87, .70], air: [.15, .42, 0, .08],
    sun: [.70, .15, .42, .85], sunCol: [1, .87, .58], vignette: .32, low: .12, motes: 1, flies: 0, lamp: .05 },
  { ambient: [1.12, .85, .71], skyMul: [1.10, .80, .74], skyAdd: [.05, 0, 0], fog: [.99, .63, .48], air: [.30, .62, 0, .38],
    sun: [.30, .41, .62, .72], sunCol: [1, .62, .34], vignette: .50, low: .22, motes: .8, flies: .15, lamp: .28 },
  { ambient: [.37, .43, .70], skyMul: [.21, .25, .47], skyAdd: [.012, .016, .05], fog: [.22, .27, .47], air: [.40, .85, 1, 1],
    sun: [.42, .10, .10, .12], sunCol: [.62, .72, 1], vignette: .64, low: .36, motes: .1, flies: 1, lamp: 1 }
];
export function hourAt(u) {
  const x = clamp(u, 0, 1) * (HOURS.length - 1), i = Math.min(HOURS.length - 2, Math.floor(x)), k = smooth(x - i);
  const a = HOURS[i], b = HOURS[i + 1], out = {};
  for (const key in a) out[key] = Array.isArray(a[key]) ? a[key].map((v, j) => lerp(v, b[key][j], k)) : lerp(a[key], b[key], k);
  return out;
}

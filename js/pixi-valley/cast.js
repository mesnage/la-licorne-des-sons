/* Paillette and Momo, rebuilt as Pixi rigs from the game's own drawings. The
 * silhouettes are the originals; the walk plants each hoof, the tail is a rope
 * that trails and settles, the mane and ears follow through, and every landing
 * squashes a little. */
import { Container, MeshRope, Point } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import { TAU, clamp, ease, between, group, wash, tooth, bloom, stroke, fill, eye, ellipse, spring } from './paint.js';

const INK = { body: '#fbf3e4', bodyShade: '#ecdcc8', pink: '#e59aa4', teal: '#6fbfb8', ochre: '#e0ad4c', lilac: '#c9b2e6',
  duck: '#f7d76e', duckShade: '#e9bd52', bill: '#f0a04a' };
const rad = deg => deg * Math.PI / 180;

// The planted part of the stride cancels the travel; only the swinging hoof lifts.
export function hoofPose(distance, offset, strength, stride = 73) {
  const stance = .62, phase = ((distance / stride + offset) % 1 + 1) % 1;
  const swing = clamp((phase - stance) / (1 - stance), 0, 1);
  const reach = phase < stance ? stride * (stance * .5 - phase) : stride * stance * (swing * swing * (3 - 2 * swing) - .5);
  return { x: reach * strength, lift: Math.sin(Math.PI * swing) ** 1.5 * 13 * strength, swing };
}

/* A chain of joints whose angles chase their rest pose through springs that get
 * softer towards the tip: the root leads, the tip arrives late. */
function chain(rest, length) {
  const joints = rest.map(angle => ({ rest: rad(angle), s: spring(rad(angle)) }));
  const points = Array.from({ length: rest.length + 1 }, () => new Point());
  return { points, joints,
    step(dt, root, drive) {
      let x = root[0], y = root[1], carry = 0;
      points[0].set(x, y);
      for (const [i, joint] of joints.entries()) {
        const k = i / (joints.length - 1);
        const angle = joint.s.step(joint.rest + drive(k, i) + carry * .55, dt, 95 - 60 * k, 8.5 - 3 * k);
        carry = angle - joint.rest;
        x += Math.cos(angle) * length; y += Math.sin(angle) * length;
        points[i + 1].set(x, y);
      }
    } };
}

export function createPaillette(kit) {
  const { body, bodyShade, pink, teal, ochre, lilac } = INK;
  // ---- tail: one painted strand strip carried by a rope ----
  const strip = kit.texture(150, 44, c => {
    c.translate(2, 22);
    const outer = 'M0-8C30-16 60-19 88-17C114-14 134-8 146 0C132 9 108 15 80 16C50 16 24 12 0 8Z';
    wash(c, outer, pink, [0, -19, 146, 16]);
    wash(c, 'M4-5C32-10 62-12 90-10C112-8 128-5 138-2C114-2 88-2 62 0C40 1 20 2 4 2Z', ochre, [4, -12, 138, 2], { edge: .2 });
    wash(c, 'M8 3C34 4 62 3 90 3C108 3 120 4 128 6C108 11 82 12 58 11C36 10 18 8 8 6Z', lilac, [8, 3, 128, 12], { edge: .2 });
    wash(c, 'M92 10C110 9 130 6 145 1C136 9 122 14 104 15C96 15 90 13 92 10Z', teal, [90, 1, 145, 15], { edge: .2 });
    stroke(c, 'M12-7C40-13 70-15 104-12', '#ffd7c3', 1.5, .8);
    tooth(c, outer, [0, -19, 146, 16], .8);
  }, 2);
  const tail = chain([204, 186, 166, 146, 128, 114, 104, 98], 17.5);
  const tailRope = new MeshRope({ texture: strip, points: tail.points });

  const leg = (x, far) => {
    const tint = far ? bodyShade : body;
    const s = kit.part([x - 14, -58, x + 14, 6], [x, -46], c => {
      const limb = `M${x - 9.5} -52Q${x - 9} -28 ${x - 5.6} -9H${x + 5.6}Q${x + 9} -28 ${x + 9.5} -52Z`;
      wash(c, limb, tint, [x - 10, -54, x + 10, -8], { edge: far ? .2 : .32 });
      if (far) fill(c, limb, '#8f7fa8', .16);
      const hoof = `M${x - 6.2} -12H${x + 6.2}Q${x + 9.6} -6 ${x + 8.4} -1.6Q${x} 2.8 ${x - 8.4} -1.6Q${x - 9.6} -6 ${x - 6.2} -12Z`;
      wash(c, hoof, far ? '#d98b93' : pink, [x - 10, -12, x + 10, 3]);
      stroke(c, `M${x - 4} -9Q${x} -11 ${x + 4} -9`, '#ffd9d0', 1.4, .7);
    });
    s.base = s.scale.y;
    return s;
  };
  const farB = leg(-22, true), farF = leg(24, true), nearB = leg(-30, false), nearF = leg(32, false);

  const torso = kit.part([-56, -110, 60, -26], [0, -62], c => {
    const shape = 'M-48-68Q-50-100-18-102Q16-105 38-94Q54-82 50-60Q44-34 6-32Q-42-32-48-68Z';
    wash(c, shape, body, [-50, -105, 54, -30]);
    bloom(c, shape, 0, -30, 58, '#b9a2c4', .55, .5);            // belly in shade
    bloom(c, shape, 16, -100, 46, '#fffdf4', .9, .45);           // sunlit back
    stroke(c, 'M-34-92Q-10-100 14-97', '#ffffff', 5, .55);
    for (const [x, y, r] of [[-30, -70, 2.4], [-23, -78, 1.7], [-22, -66, 1.5]]) fill(c, ellipse(x, y, r, r), '#f0cf8f', .85);
    tooth(c, shape, [-50, -105, 54, -30]);
  });

  // ---- head: every piece keeps its own joint ----
  const neck = kit.part([8, -126, 66, -52], [24, -72], c => {
    const shape = 'M12-74Q16-106 34-122L62-98Q50-80 47-56Q30-58 12-74Z';
    wash(c, shape, body, [10, -124, 64, -54], { edge: .12 });
    bloom(c, shape, 30, -60, 30, '#b9a2c4', .35);
  });
  const maneBack = kit.part([-20, -158, 54, -52], [30, -128], c => {
    wash(c, 'M32-128Q0-130-10-98Q-14-74 4-58Q5-86 18-98Q30-108 40-118Z', teal, [-14, -130, 40, -58]);
    wash(c, 'M40-143Q6-152-4-118Q-8-100 1-86Q9-112 26-121Q40-128 48-134Z', ochre, [-8, -152, 48, -86]);
    wash(c, 'M36-134Q14-132 6-108Q16-118 30-123Z', lilac, [6, -134, 36, -108], { edge: .2 });
    stroke(c, 'M33-141Q9-141 1-119M24-126Q12-121 7-111', '#ffe6ab', 1.5, .8);
  });
  const horn = kit.part([46, -186, 86, -122], [58, -130], c => {
    const shape = 'M51-128Q55-158 66-178Q72-158 68-130Z';
    wash(c, shape, ochre, [50, -178, 72, -128]);
    for (const d of ['M57-146l10 3', 'M55-136l13 4', 'M60-158l6 2']) stroke(c, d, '#fbe8b0', 3);
    stroke(c, 'M56-134Q59-158 65-172', '#fff6d0', 1.4, .8);
    fill(c, 'M76-176l1.8 4.6 4.6 1.8-4.6 1.8-1.8 4.6-1.8-4.6-4.6-1.8 4.6-1.8Z', '#fff6c9');
  });
  const ear = kit.part([24, -170, 58, -126], [42, -134], c => {
    wash(c, 'M33-134Q29-157 44-164Q53-149 48-131Z', body, [29, -164, 53, -131]);
    wash(c, 'M38-138Q36-152 44-157Q48-147 46-137Z', pink, [36, -157, 48, -137], { edge: .15 });
  });
  const face = kit.part([12, -146, 92, -78], [46, -112], c => {
    const skull = ellipse(46, -112, 30, 29.5), muzzle = ellipse(69, -102, 17, 14);
    wash(c, skull, body, [16, -142, 76, -82]);
    bloom(c, skull, 34, -90, 30, '#b9a2c4', .35);
    bloom(c, skull, 56, -132, 26, '#fffdf4', .8);
    fill(c, muzzle, '#fbe9df');
    bloom(c, muzzle, 74, -94, 14, '#e8b9b0', .35);
    bloom(c, null, 45, -101, 9.5, '#ee8f9a', .62);                // cheek
    fill(c, ellipse(77, -106, 1.6, 1.6), '#b98f84');
    tooth(c, skull, [16, -142, 76, -82], .7);
  });
  const forelock = kit.part([12, -164, 72, -112], [50, -140], c => {
    wash(c, 'M54-144Q36-158 24-142Q16-130 20-118Q28-132 40-136Q48-138 56-138Z', pink, [16, -158, 56, -118]);
    wash(c, 'M50-141Q62-142 66-130Q59-135 51-133Z', pink, [50, -142, 66, -130], { edge: .2 });
    stroke(c, 'M50-146Q36-152 27-140', '#ffd7c3', 1.5, .8);
  });
  const eyeOpen = kit.part([44, -128, 68, -104], [54, -116], c => {
    eye(c, 54, -116, 5.8, 7.6);
    stroke(c, 'M58.6-123.4l3.4-3M60.2-120l4-1.6', '#2f2a2a', 1.5);
  });
  const eyeShut = kit.part([44, -124, 68, -108], [54, -115], c => stroke(c, 'M47.5-115Q54-121 61-115', '#2f2a2a', 2.3));
  const mouths = {
    smile: kit.part([60, -102, 84, -86], [72, -95], c => stroke(c, 'M66-97Q72-92 78-97', '#a9736c', 2.4)),
    grin: kit.part([60, -102, 84, -84], [72, -95], c => { fill(c, 'M65-97Q72-87 79-97Q72-94 65-97Z', '#a9736c'); stroke(c, 'M65-97Q72-94 79-97', '#a9736c', 2); }),
    oh: kit.part([64, -102, 82, -86], [72, -95], c => fill(c, ellipse(72.5, -94.5, 3.6, 4.2), '#a9736c'))
  };
  const head = group(24, -72, neck, maneBack, horn, ear, face, forelock, eyeOpen, eyeShut, ...Object.values(mouths));
  const bodyG = group(0, -60, tailRope, farB, farF, torso, nearB, nearF, head);
  const view = new Container();
  view.addChild(bodyG);
  eyeShut.visible = false;

  const squash = spring(1), maneS = spring(0), lockS = spring(0), headS = spring(0), earS = spring(0);
  let blink = between(1.5, 3), flick = between(2, 5), hop = -1, joy = 0, lift = 0, lastLift = 0, gaze = 0, tailLift = 0;
  const actor = {
    view, size: .95, height: 180, hornTip: [66, -178], mood: 'smile',
    hop() { if (hop < 0) { hop = 0; squash.velocity = -1.6; } },
    cheer() { joy = 1.4; actor.hop(); },
    lookUp(amount) { gaze = amount; },
    /* walking: 0-1, distance: ground covered in rig units, wind: gust -1..1 */
    update(dt, { time, walking, distance, wind = 0 }) {
      const w = walking, stride = distance / 73 * TAU;
      // hop with anticipation and a soft landing
      if (hop >= 0) {
        hop += dt / .58;
        if (hop >= 1) { hop = -1; squash.velocity = -2.4; }
      }
      lift = hop >= 0 ? Math.sin(Math.PI * hop) * 50 : 0;
      const fall = (lift - lastLift) / Math.max(dt, .001); lastLift = lift;
      const sy = squash.step(1, dt, 150, 9) + (hop >= 0 ? .07 * Math.sin(TAU * hop) : 0);
      const breath = Math.sin(time * 1.9) * .012 * (1 - w);
      const bob = -Math.abs(Math.sin(stride)) * 2.2 * w;
      bodyG.position.set(0, -60 + bob - lift);
      bodyG.scale.set(1 / Math.sqrt(sy), sy + breath);
      bodyG.rotation = rad(-1.2 * w - (hop >= 0 ? 4 * Math.sin(Math.PI * hop) : 0));
      // legs
      const tuck = hop >= 0 ? 20 * Math.sin(Math.PI * hop) : 0;
      for (const [limb, phase, dir] of [[nearB, 0, 1], [nearF, .24, -1], [farB, .5, 1], [farF, .74, -1]]) {
        const pose = hoofPose(distance, phase, w);
        limb.rotation = -Math.atan2(pose.x, 46 - pose.lift) + rad(tuck * dir);
        limb.scale.y = limb.base * Math.hypot(pose.x, 46 - pose.lift) / 46;
      }
      // head, ears, mane: each a beat behind the body
      const nod = Math.sin(stride * 2) * 2.2 * w + Math.sin(time * 1.1) * 1.6 * (1 - w);
      head.rotation = rad(headS.step(nod - 11 * gaze * (1 - w * .6) - (hop >= 0 ? 7 * Math.sin(Math.PI * hop) : 0) - joy * 3, dt, 70, 10));
      maneBack.rotation = rad(maneS.step(-5 * w + wind * 5 + Math.sin(time * 1.7) * 1.6 + fall * .05, dt, 46, 5));
      forelock.rotation = rad(lockS.step(4 * w - wind * 6 + Math.sin(time * 2.1 + 1) * 2 - fall * .06, dt, 60, 6));
      flick -= dt;
      const twitch = flick < 0 ? Math.sin(Math.min(1, -flick / .32) * Math.PI) * -18 : 0;
      if (flick < -.32) flick = between(3, 7);
      ear.rotation = rad(earS.step(twitch - 9 * gaze + fall * .04, dt, 120, 11));
      // tail: streams back when she trots, swishes when she rests, lifts when she lands
      tailLift = ease(tailLift, -fall * .0035, dt, 9);
      tail.step(dt, [-40, -76], (k, i) => rad(24 * w * k - 10 * w * (1 - k)) + Math.sin(time * 2.1 - i * .55) * rad(3 + 9 * k) * (1 - .4 * w)
        + Math.sin(stride + i * .5) * rad(7 * k) * w + wind * rad(10 * k) + tailLift * k + Math.min(1, joy) * Math.sin(time * 9 - i * .4) * rad(5 * k));
      // face
      blink -= dt;
      const closing = blink < 0 && blink > -.13;
      if (blink < -.13) blink = between(2.2, 4.6);
      const shut = closing || hop >= 0 || joy > .35;
      eyeOpen.visible = !shut; eyeShut.visible = shut;
      joy = Math.max(0, joy - dt);
      const mouth = joy > 0 || hop >= 0 ? 'grin' : actor.mood;
      for (const [name, sprite] of Object.entries(mouths)) sprite.visible = name === mouth;
      actor.lift = lift;
    }
  };
  return actor;
}

export function createMomo(kit) {
  const { duck, duckShade, bill } = INK;
  const foot = (x, far) => kit.part([x - 6, -18, x + 16, 5], [x, -13], c => {
    stroke(c, `M${x} -14V-3`, far ? '#d98838' : '#ec9a45', 4);
    fill(c, `M${x - 2} -4Q${x + 4} -6 ${x + 13} -1Q${x + 13} 2 ${x + 8} 1.6L${x + 5} 0L${x + 2} 2Q${x - 4} 2 ${x - 2} -4Z`, far ? '#dd8f3e' : '#f0a04a');
  });
  const feet = [foot(-5, true), foot(9, false)];
  const tail = kit.part([-42, -52, -8, -18], [-18, -24], c => {
    wash(c, 'M-17-27Q-31-33-38-49Q-25-46-13-36Z', duckShade, [-38, -49, -13, -27]);
    wash(c, 'M-19-24Q-31-26-40-37Q-27-36-15-30Z', duck, [-40, -37, -15, -24]);
  });
  const torso = kit.part([-28, -50, 30, -2], [0, -22], c => {
    const shape = 'M-23-22Q-25-42-6-45Q16-46 23-30Q26-12 8-7Q-14-4-23-22Z';
    wash(c, shape, duck, [-24, -46, 26, -6]);
    bloom(c, shape, 2, -4, 22, '#c9914a', .5, .5);
    bloom(c, shape, 10, -42, 18, '#fffbe0', .8, .5);
    fill(c, 'M-8-14Q4-8 18-14Q14-7 4-7Q-6-8-8-14Z', '#fff3c4', .8);
    tooth(c, shape, [-24, -46, 26, -6], .7);
  });
  const wing = kit.part([-20, -42, 16, -12], [8, -30], c => {
    wash(c, 'M-13-31Q1-38 11-27Q4-16-10-19Q-17-24-13-31Z', duckShade, [-15, -37, 11, -17]);
    stroke(c, 'M-9-27q7-3 13 2M-8-22q6-1 10 2', '#fff3c4', 1.6, .7);
  });
  const skull = kit.part([2, -84, 56, -28], [18, -34], c => {
    fill(c, 'M10-34Q9-46 16-50L28-44Q26-36 24-30Z', duck);
    for (const d of ['M15-64Q9-74 14-80Q19-73 19-64Z', 'M19-65Q20-77 27-79Q27-71 23-64Z']) wash(c, d, duck, [9, -80, 27, -64], { edge: .2 });
    const round = ellipse(21, -51, 16.5, 15.5);
    wash(c, round, duck, [4, -67, 38, -35]);
    bloom(c, round, 14, -38, 15, '#c9914a', .35);
    bloom(c, round, 27, -62, 13, '#fffbe0', .8);
    wash(c, 'M33-56Q48-57 52-49Q44-43 33-45Z', bill, [33, -57, 52, -43]);
    stroke(c, 'M34-49Q43-48 51-49', '#c97a34', 1.4, .7);
    bloom(c, null, 19, -46, 6, '#f08f7e', .6);
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; fill(c, ellipse(8 + Math.cos(a) * 3.6, -61 + Math.sin(a) * 3.6, 2.8, 2.4), '#fffaf0'); }
    fill(c, ellipse(8, -61, 2, 2), '#e59aa4');
    tooth(c, round, [4, -67, 38, -35], .6);
  });
  const eyeOpen = kit.part([20, -64, 34, -46], [27, -55], c => eye(c, 27, -55, 3.6, 4.8));
  const eyeShut = kit.part([20, -60, 34, -50], [27, -55], c => stroke(c, 'M23-54.5Q27-58.5 31-54.5', '#2f2a2a', 1.9));
  const head = group(18, -34, skull, eyeOpen, eyeShut);
  const bodyG = group(0, -6, feet[0], tail, torso, wing, feet[1], head);
  const view = new Container();
  view.addChild(bodyG);
  eyeShut.visible = false;
  const squash = spring(1), headS = spring(0), wingS = spring(0);
  let blink = between(1, 4), hop = -1, joy = 0, gaze = 0, lastLift = 0;
  const actor = {
    view, size: .95, height: 82,
    hop() { if (hop < 0) { hop = 0; squash.velocity = -2; } },
    cheer() { joy = 1.2; actor.hop(); },
    lookUp(amount) { gaze = amount; },
    update(dt, { time, walking, distance }) {
      const w = walking, s = Math.sin(distance / 21);
      if (hop >= 0) { hop += dt / .46; if (hop >= 1) { hop = -1; squash.velocity = -2.6; } }
      const lift = (hop >= 0 ? Math.sin(Math.PI * hop) * 34 : 0) + Math.abs(s) * 3.4 * w;
      const fall = (lift - lastLift) / Math.max(dt, .001); lastLift = lift;
      const sy = squash.step(1, dt, 170, 9);
      bodyG.position.set(0, -6 - lift);
      bodyG.scale.set(1 / Math.sqrt(sy), sy + Math.sin(time * 2.3) * .014 * (1 - w));
      bodyG.rotation = rad(s * 7 * w);                                   // the waddle
      feet[0].rotation = rad(-26 * w * s); feet[1].rotation = rad(26 * w * s);
      tail.rotation = rad(Math.sin(time * 3) * 9 + s * 9 * w + joy * Math.sin(time * 18) * 12);
      wing.rotation = rad(wingS.step((hop >= 0 || joy > 0 ? -38 - 24 * Math.sin(time * 26) : 0) - fall * .05, dt, 120, 9));
      head.rotation = rad(headS.step(Math.sin(time * 1.3 + 1) * 2.5 - 15 * gaze * (1 - w * .45) - s * 4 * w, dt, 80, 9));
      blink -= dt;
      const closing = blink < 0 && blink > -.12;
      if (blink < -.12) blink = between(2, 5);
      const shut = closing || hop >= 0 || joy > .3;
      eyeOpen.visible = !shut; eyeShut.visible = shut;
      joy = Math.max(0, joy - dt);
      actor.lift = lift;
    }
  };
  return actor;
}

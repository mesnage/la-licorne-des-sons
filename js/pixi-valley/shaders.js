/* GLSL for the valley. Every plane is drawn through Pixi's own projection, so the
 * same code runs on screen and inside the light pass. Distances are in "du": the
 * scene is designed 720 du tall, the horizon line is the origin of every plane. */

export const PLANES = {
  // [parallax, zoom response, tilt response]
  sky: [.03, .30, .50], far: [.07, .45, .62], mesa: [.13, .62, .78], haze: [.17, .72, .85], grove: [.21, .82, .92]
};

/* In the reading game the road is thirty halts long: the planes drift more slowly and wrap. */
export const GAME_PLANES = {
  sky: [.010, 0, 0], far: [.030, 0, 0], mesa: [.070, 0, 0], haze: [.090, 0, 0], grove: [.110, 0, 0]
};
export const GAME_SPAN = [.15, .82];

export const quadVertex = `
in vec2 aPosition;
out vec2 vPos;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
    vPos = aPosition;
    mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
    gl_Position = vec4((mvp * vec3(aPosition, 1.)).xy, 0., 1.);
}`;

const common = `
precision highp float;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) { return .55 * noise(p) + .29 * noise(p * 2.07 + 3.1) + .16 * noise(p * 4.3 + 7.7); }
float bell(float x, float w) { return exp(-x * x / w); }
`;

const plane = ([f, g, c]) => `plane(P, ${f.toFixed(3)}, ${g.toFixed(3)}, ${c.toFixed(3)})`;

/* Sky, volcano, mesas and the cycad grove in one pass. Mist, light shafts, the
 * plume and the lake live between the planes they belong to. */
export const backdrop = (planes, span = [0, 1]) => `${common}
in vec2 vPos;
out vec4 finalColor;
uniform sampler2D uSky;
uniform sampler2D uFar;
uniform sampler2D uMesa;
uniform sampler2D uGrove;
uniform vec4 uView;    // width, height, horizon (px), px per du
uniform vec4 uCam;     // offset from mid-journey (du), tilt (du), zoom, du per painting px
uniform vec4 uClock;   // seconds, eruption, shooting star travel, shooting star light
uniform vec3 uAmbient;
uniform vec3 uSkyMul;
uniform vec3 uSkyAdd;
uniform vec3 uFog;
uniform vec4 uAir;     // aerial fog, mist, night sky, lava
uniform vec4 uSun;     // screen position, glow, shafts
uniform vec3 uSunCol;

vec2 plane(vec2 P, float f, float g, float c) {
    vec2 Q = P / (1. + (uCam.z - 1.) * g);
    return vec2(1005. + (Q.x + f * uCam.x) / uCam.w, 440. + (Q.y - uCam.y * c) / uCam.w) / vec2(2010., 670.);
}
vec3 shade(vec3 c, float depth) {
    return mix(c * uAmbient, uFog, clamp(uAir.x * depth, 0., .9));
}
// an endless road folds the canvas back on itself between two clean columns
float mirror(float x) { return ${span[0].toFixed(3)} + ${(span[1] - span[0]).toFixed(3)} * (1. - abs(mod((x - ${span[0].toFixed(3)}) / ${(span[1] - span[0]).toFixed(3)}, 2.) - 1.)); }
vec4 layer(sampler2D art, vec2 uv) {
    vec4 c = texture(art, clamp(vec2(mirror(uv.x), uv.y), vec2(.001), vec2(.999)));
    return vec4(c.rgb / max(c.a, .001), c.a);
}
void main() {
    float t = uClock.x, night = uAir.z;
    vec2 P = (vPos * uView.xy - vec2(.5 * uView.x, uView.z)) / uView.w;
    float aspect = uView.x / uView.y;

    // ---- sky: slow breathing of the painted cumulus, drifting veils, stars ----
    vec2 s = ${plane(planes.sky)};
    float high = 1. - smoothstep(.30, .52, s.y);
    vec2 sw = s + high * vec2(.0036 * sin(t * .11 + s.y * 9.), .0013 * sin(s.x * 23. + t * .2));
    vec3 col = texture(uSky, clamp(vec2(mirror(sw.x), sw.y), vec2(.001, .004), vec2(.999))).rgb;
    if (s.y < .03) {
        // Above the canvas the sky continues as a soft wash of its own top edge.
        vec3 wash = texture(uSky, vec2(clamp(mirror(s.x), .02, .98), .03), 5.5).rgb;
        float up = smoothstep(.03, -.10, s.y);
        col = mix(col, wash * mix(vec3(1.), vec3(.80, .78, .97), smoothstep(-.05, -.6, s.y)), up);
    }
    float veil = fbm(vec2(s.x * 7. - t * .006, s.y * 15. + .3 * sin(t * .03)));
    col = mix(col, col * .55 + uSunCol * .52, smoothstep(.52, .86, veil) * high * .20);
    float painted = dot(col, vec3(.3, .5, .2));
    col = col * uSkyMul + uSkyAdd;
    vec2 toSun = (vPos - uSun.xy) * vec2(aspect, 1.);
    float sunD = length(toSun);
    col += uSunCol * uSun.z * (.55 * exp(-sunD * sunD * 5.) + .5 * exp(-sunD * 16.));
    if (night > .01) {
        vec2 grid = s * vec2(2010., 670.) / 7.;
        vec2 cell = floor(grid);
        float seed = hash(cell);
        vec2 at = fract(grid) - .5 - (vec2(hash(cell + 3.1), hash(cell + 7.7)) - .5) * .6;
        float twinkle = .55 + .45 * sin(t * (1. + 3. * seed) + seed * 40.);
        float star = step(.90, seed) * exp(-dot(at, at) * (60. + 190. * seed)) * twinkle;
        float open = 1. - smoothstep(.50, .74, painted);
        col += night * star * open * vec3(1., .95, .82) * 1.5;
        // a thin moon rises left of the crater
        vec2 m = (s - vec2(.385, .115)) * vec2(3., 1.);
        float disc = 1. - smoothstep(.040, .043, length(m));
        float bite = 1. - smoothstep(.038, .042, length(m - vec2(.018, -.008)));
        col += night * (clamp(disc - bite, 0., 1.) * vec3(1., .96, .82) + .16 * exp(-dot(m, m) * 60.) * vec3(.7, .8, 1.));
        // one shooting star now and then
        vec2 run = vec2((vPos.x - mix(-.2, 1.2, uClock.z)) * aspect, vPos.y - (.05 + .13 * uClock.z));
        vec2 dir = normalize(vec2(1.4 * aspect, .13));
        float along = dot(run, dir), across = dot(run, vec2(-dir.y, dir.x));
        float tail = smoothstep(-.30, -.02, along) * (1. - smoothstep(-.004, .008, along));
        col += uClock.w * (exp(-abs(across) / (.002 + .012 * max(-along, 0.))) * tail * vec3(1., .78, .5) +
                           exp(-dot(run, run) * 9000.) * vec3(1., .96, .8));
    }

    // ---- volcano and lake ----
    vec2 p = ${plane(planes.far)};
    vec4 far = layer(uFar, p);
    vec3 fc = far.rgb;
    float lake = bell(p.y - .507, .0005) * bell(p.x - .652, .0018) * smoothstep(.0, .12, fc.b - fc.r + .05);
    if (lake > .01) {
        vec4 moved = layer(uFar, p + vec2(.0022 * sin(p.y * 900. - t * 1.5 + 3. * sin(p.x * 50.)), 0.));
        fc = mix(fc, moved.rgb, lake * .8);
        float glitter = pow(max(0., sin(p.y * 800. - t * 2. + 3. * sin(p.x * 66. + t * .42))), 6.);
        fc += lake * glitter * (.22 + .5 * uClock.y * uAir.w) * uSunCol;
    }
    col = mix(col, shade(fc, 1.), far.a);
    // the plume, the lava and the embers stay with the crater (far plane coordinates, 3:1 canvas)
    vec2 vent = (p - vec2(.593, .170)) * vec2(3., 1.);
    float burst = uClock.y, lavaLight = .35 + 1.3 * uAir.w;
    float altitude = -vent.y, rise = clamp(altitude, 0., .22);
    float vapour = noise(vec2(vent.x * 33. - t * .32, vent.y * 29. + t * .55));
    float billows = .64 * vapour + .36 * noise(vec2(vent.x * 74., vent.y * 66. + t * .86));
    float lean = rise * (.18 + rise * 2.9) + .008 * sin(41. * rise - t * .8) * smoothstep(0., .06, rise);
    float radius = .008 + rise * (.22 + .24 * burst);
    float plume = (1. - smoothstep(.48, 1.30, abs(vent.x - lean) / (radius + .001) + (.5 - billows) * 1.6))
                * smoothstep(-.003, .009, altitude) * (1. - smoothstep(.17, .24, altitude));
    vec3 smoke = mix(vec3(.29, .24, .34), vec3(.99, .74, .57), smoothstep(.18, .84, billows + .24 * (vent.x - lean) / radius));
    smoke = smoke * mix(vec3(1.), uAmbient * 1.5, .6);
    smoke = mix(smoke, vec3(1., .51, .19), min(1., burst * lavaLight) * exp(-rise * 30.));
    col = mix(col, smoke, plume * (.50 + .38 * burst));
    float down = vent.y;
    float gully = down * (1.12 + down * 4.) + .0032 * sin(126. * down);
    float flow = exp(-abs(vent.x - gully) * 450.) + .55 * exp(-abs(vent.x - down * .44 - .002 * sin(down * 155.)) * 610.);
    float lava = flow * smoothstep(-.002, .005, down) * (1. - smoothstep(.055, .185, down)) *
                 (.35 + .65 * burst) * (.78 + .22 * sin(down * 184. - t * 2.2));
    float heat = exp(-length(vent * vec2(1., 1.4)) * 27.) * (.25 + .75 * burst);
    col += lavaLight * (heat * vec3(.49, .19, .035) + lava * vec3(.93, .34, .045));
    if (abs(vent.x) < .13 && altitude > -.02 && altitude < .17 && burst > .005) {
        for (int i = 0; i < 14; i++) {
            float k = float(i), age = fract(t * (.33 + .016 * k) + k * .618);
            vec2 bomb = vec2(sin(k * 23.75) * (.015 + .086 * burst) * age, -(.11 + .29 * burst) * age * (1. - age) + .012 * age * age);
            vec2 d = vent - bomb;
            col += exp(-dot(d, d) * 150000.) * (1. - age) * burst * lavaLight * vec3(1.6, .69, .16);
        }
    }
    float mistA = fbm(vec2(p.x * 9. + t * .010, p.y * 30.)) * bell(p.y - .50, .004);
    col = mix(col, uFog * 1.08, mistA * uAir.y * .6);

    // ---- mesas ----
    vec2 m2 = ${plane(planes.mesa)};
    vec4 mesa = layer(uMesa, m2);
    vec3 mc = shade(mesa.rgb, .55);
    mc += vec3(.30, .10, .02) * burst * uAir.w * bell(m2.x - .593, .08);
    col = mix(col, mc, mesa.a);

    // ---- light shafts and valley mist, in front of the mesas, behind the grove ----
    float ang = atan(toSun.y, toSun.x);
    float shafts = pow(.5 + .5 * sin(ang * 13. + 2. * sin(ang * 5. + t * .06)), 3.) * smoothstep(.02, .3, sunD) * exp(-sunD * 1.5);
    col += uSunCol * shafts * uSun.w * .34;
    vec2 h = ${plane(planes.haze)};
    float mistB = fbm(vec2(h.x * 11. - t * .016, h.y * 24. + .2 * sin(t * .05))) * bell(h.y - .615, .0035);
    col = mix(col, uFog * 1.05, mistB * uAir.y * .72);

    // ---- cycad grove: fronds lean in the breeze ----
    vec2 g = ${plane(planes.grove)};
    float lift = clamp((.655 - g.y) * 7., 0., 1.);
    g.x += lift * .0015 * (sin(t * 1.2 + g.x * 55. + g.y * 21.) + .5 * sin(t * 2.3 + g.x * 140.));
    vec4 grove = layer(uGrove, g);
    col = mix(col, shade(grove.rgb, .22), grove.a);
    finalColor = vec4(col, 1.);
}`;
export const backdropFragment = backdrop(PLANES);

/* The clearing: a top-down grass tile seen in perspective, with the trail, a
 * pond, moving cloud shadows and gusts. Everything is expressed in world units,
 * so nothing swims under the hooves. */
export const groundFragment = `${common}
in vec2 vPos;
out vec4 finalColor;
uniform sampler2D uGrass;
uniform vec4 uView;    // width, height, horizon (px), px per du
uniform vec4 uCam;     // camera x (world), tilt, zoom, seconds
uniform vec4 uLay;     // far scale p0, depth of the path row (du), ground depth constant, tile size
uniform vec4 uPond;    // centre x, centre z, radius x, radius z
uniform vec3 uSkyTint;
uniform vec3 uSunCol;
uniform vec3 uHaze;
uniform vec4 uRing;    // ripple centre x, centre z, age, strength

float pathScale(float x) { return 1. + .045 * sin(x / 310.) + .02 * sin(x / 127. + 1.); }

void main() {
    vec2 frag = vPos * uView.xy;
    float t = uCam.w;
    float below = (frag.y - uView.z) / (uView.w * uCam.z) - uCam.y;
    float row = below / uLay.y;
    if (row <= 0.) discard;
    float p = uLay.x + (1. - uLay.x) * row;
    float X = uCam.x + (frag.x - .5 * uView.x) / (uView.w * uCam.z * p);
    float Z = uLay.z / p;
    vec2 at = vec2(X, Z);
    vec2 g = at / uLay.w;
    float patchy = fbm(at * .0031);
    vec3 c = mix(texture(uGrass, g).rgb, texture(uGrass, g * .43 + vec2(.31, .17)).rgb, .28 + .22 * patchy);
    c = mix(c, c * c * vec3(1.12, 1.30, .95) + vec3(.0, .05, .0), .34 + .3 * smoothstep(.35, .75, patchy));   // deeper greens in the hollows
    float blades = noise(at * vec2(.9, .22)) * noise(at * vec2(.31, .12) + 4.);
    c *= .93 + .22 * blades;
    // sun-dappled lawn, slow cloud shadows, gusts running through the blades
    float dapple = fbm(at * vec2(.0042, .0026) + vec2(t * .010, 0.));
    c *= mix(.80, 1.13, smoothstep(.30, .72, dapple));
    float gust = sin(X * .021 + Z * .012 - t * 1.25 + 5. * noise(at * .004));
    c += .028 * gust * uSunCol * smoothstep(.2, .8, noise(at * .012 + vec2(-t * .15, 0.)));
    c = mix(c, c * vec3(.86, .93, .80), smoothstep(.55, .9, noise(at * vec2(.05, .02))) * .35);

    // the trail: trodden tuff, soft shoulders, a few pale stones
    float centre = uLay.z / pathScale(X);
    float reach = 86. + 22. * noise(vec2(X * .011, 3.));
    float dz = abs(Z - centre) / reach + .22 * (noise(at * vec2(.034, .022)) - .5);
    float trail = 1. - smoothstep(.70, 1.02, dz);
    vec3 tuff = mix(vec3(.74, .58, .39), vec3(.90, .77, .55), noise(at * vec2(.02, .045)));
    tuff *= .93 + .12 * noise(at * vec2(.12, .2));
    float stone = smoothstep(.80, .9, hash(floor(at * vec2(.055, .02)))) *
                  smoothstep(.45, .1, length(fract(at * vec2(.055, .02)) - .5));
    tuff = mix(tuff, vec3(.95, .88, .72), stone * .7);
    c = mix(c, tuff, trail * .9);
    c *= 1. - .20 * smoothstep(.62, .98, dz) * (1. - smoothstep(.98, 1.22, dz));

    // the pond mirrors the sky; reeds of light run over it
    vec2 q = (at - uPond.xy) / uPond.zw;
    float shore = length(q) + .10 * (noise(at * .011) - .5) + .04 * noise(at * .05);
    float water = 1. - smoothstep(.94, 1.0, shore);
    c *= 1. - .30 * smoothstep(.80, 1.0, shore) * (1. - smoothstep(1.0, 1.22, shore));
    if (water > 0.) {
        float ripple = noise(vec2(X * .020 + t * .12, Z * .055 - t * .22));
        vec3 pool = mix(uSkyTint * vec3(.92, 1., 1.08), vec3(.10, .40, .46), .36 + .22 * smoothstep(.2, .95, shore));
        pool += .10 * uSkyTint * smoothstep(.5, .0, shore) * (.6 + .4 * ripple);
        pool += uSunCol * pow(max(0., sin(Z * .42 - t * 1.5 + 5. * ripple + X * .01)), 12.) * .55;
        float ring = length((at - uRing.xy) * vec2(1., .5));
        pool += uRing.w * .25 * sin(ring * .22 - uRing.z * 9.) * exp(-ring * .012) * exp(-uRing.z * 1.2);
        pool = mix(pool, vec3(.96, .98, .9), smoothstep(.93, .99, shore) * .5);
        c = mix(c, pool, water);
    }
    // meet the painted far lawn softly
    c = mix(c, uHaze, (1. - smoothstep(0., .30, row)) * .5);
    float alpha = smoothstep(0., .085, row + .028 * (noise(vec2(X * .02, 1.)) - .5));
    finalColor = vec4(c * alpha, alpha);
}`;

/* The clearing of the reading game. The road, the lanterns, Paillette and Momo live in the
 * game's own coordinates (the same on every row), so the lawn is flat under and beside the
 * trail and only gains its perspective behind it (towards the grove) and in front of it. */
export const gameGroundFragment = `${common}
in vec2 vPos;
out vec4 finalColor;
uniform sampler2D uGrass;
uniform vec4 uView;    // width, height (px), world units per px, seconds
uniform vec4 uCam;     // scroll (world x of the left edge), top (world y of the top edge), question focus, tile
uniform vec4 uLay;     // horizon, far edge of the flat band, near edge of the flat band, far scale (world y)
uniform vec3 uSunCol;
uniform vec3 uHaze;

float roadCentre(float x) { return 488. + 32. * sin((x - 320.) / 245.) + 10. * sin(x / 470. + 1.3); }
float roadWidth(float x) { return 57. + 9. * sin(x / 212.); }

void main() {
    vec2 frag = vPos * uView.xy;
    float t = uView.w;
    float wx = uCam.x + frag.x * uView.z, wy = uCam.y + frag.y * uView.z;
    if (wy <= uLay.x) discard;
    float behind = (1. - uLay.w) / (uLay.y - uLay.x), ahead = .7 / 158., depthRate = 3.3;
    float p, depth;
    if (wy < uLay.y) { p = uLay.w + (wy - uLay.x) * behind; depth = depthRate * (uLay.z - uLay.y) + depthRate / behind * (1. / p - 1.); }
    else if (wy < uLay.z) { p = 1.; depth = depthRate * (uLay.z - wy); }
    else { p = 1. + (wy - uLay.z) * ahead; depth = -depthRate / ahead * (1. - 1. / p); }
    float centre = uCam.x + .5 * uView.x * uView.z;
    float X = centre + (wx - centre) / p;
    vec2 at = vec2(X, depth);
    vec2 g = at / uCam.w;
    float patchy = fbm(at * .0031);
    vec3 c = mix(texture(uGrass, g).rgb, texture(uGrass, g * .43 + vec2(.31, .17)).rgb, .28 + .22 * patchy);
    c = mix(c, c * c * vec3(1.12, 1.30, .95) + vec3(.0, .05, .0), .34 + .3 * smoothstep(.35, .75, patchy));
    c *= .93 + .22 * noise(at * vec2(.9, .22)) * noise(at * vec2(.31, .12) + 4.);
    float dapple = fbm(at * vec2(.0042, .0026) + vec2(t * .010, 0.));
    c *= mix(.80, 1.13, smoothstep(.30, .72, dapple));
    float gust = sin(X * .021 + depth * .012 - t * 1.25 + 5. * noise(at * .004));
    c += .028 * gust * uSunCol * smoothstep(.2, .8, noise(at * .012 + vec2(-t * .15, 0.)));
    c = mix(c, c * vec3(.86, .93, .80), smoothstep(.55, .9, noise(at * vec2(.05, .02))) * .35);

    // the trail keeps the game's own line and width: every hoof lands on it
    float width = roadWidth(wx) + 4. * sin(wx * .083) + 2. * sin(wx * .269);
    float across = (wy - roadCentre(wx)) / width;                       // -.72 far edge ... +.97 near edge
    vec2 grit = vec2(wx, wy);
    float ragged = .07 * (noise(grit * vec2(.05, .09)) - .5);
    float trail = smoothstep(-.80, -.70, across + ragged) * (1. - smoothstep(.93, 1.03, across + ragged));
    vec3 tuff = mix(vec3(.74, .60, .40), vec3(.88, .76, .55), smoothstep(.35, -.55, across) * .8 + .2 * noise(grit * vec2(.02, .05)));
    tuff *= .93 + .12 * noise(grit * vec2(.13, .21));
    vec2 cell = grit * vec2(.045, .060);
    float seed = hash(floor(cell));
    float stone = step(.74, seed) * smoothstep(.46, .16, length((fract(cell) - .5) * vec2(1., 1.5)));
    tuff = mix(tuff, mix(vec3(.96, .90, .76), vec3(.66, .55, .58), step(.9, seed)), stone * .65);
    tuff *= 1. - .22 * smoothstep(.62, .98, across);                     // the near lip sits in its own shade
    float open = 1. - uCam.z;                                            // the doors of a question stand on plain lawn
    c *= 1. - .22 * open * smoothstep(.93, 1.06, across + ragged) * (1. - smoothstep(1.06, 1.42, across));
    c = mix(c, tuff, trail * .93 * open);

    float row = (wy - uLay.x) / (uLay.y - uLay.x);
    c = mix(c, uHaze, (1. - smoothstep(0., .55, row)) * .5);
    float alpha = smoothstep(0., .16, row + .05 * (noise(vec2(X * .02, 1.)) - .5));
    finalColor = vec4(c * alpha, alpha);
}`;

/* Plants cut from the painting. The vertex stage bends each one from its root. */
export const plantVertex = `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uSway;   // amplitude (px), phase, flutter, seconds
void main() {
    vUV = aUV;
    float up = 1. - aUV.y;
    float lean = up * up * (sin(uSway.w * .9 + uSway.y) + .45 * sin(uSway.w * 2.1 + uSway.y * 1.7 + aUV.x * 5.));
    float flutter = up * uSway.z * sin(uSway.w * 3.1 + aUV.x * 9. + uSway.y);
    vec2 moved = aPosition + vec2(uSway.x * lean, uSway.x * .22 * flutter);
    mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
    gl_Position = vec4((mvp * vec3(moved, 1.)).xy, 0., 1.);
}`;

export const plantFragment = `
precision highp float;
in vec2 vUV;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uTint;   // multiply colour, opacity
uniform vec4 uMist;   // fog colour, amount
void main() {
    vec4 c = texture(uTexture, vUV);
    vec3 rgb = mix(c.rgb * uTint.rgb, uMist.rgb * c.a, uMist.a);
    finalColor = vec4(rgb, c.a) * uTint.a;
}`;

/* Light pass over the clearing and everyone on it: ambient colour of the hour,
 * the glow of Paillette's horn, the lava's bounce, a breath of paper grain. */
export const lightVertex = `
in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vScreen;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
void main() {
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    vScreen = position;
    position.x = position.x * (2. / uOutputTexture.x) - 1.;
    position.y = position.y * (2. * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
    gl_Position = vec4(position, 0., 1.);
    vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`;

export const lightFragment = `
precision highp float;
in vec2 vTextureCoord;
in vec2 vScreen;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec3 uAmbient;
uniform vec4 uLampA;   // x, y, radius (px), strength
uniform vec3 uLampAColor;
uniform vec4 uLampB;
uniform vec3 uLampBColor;
uniform vec4 uLampC;
uniform vec3 uLampCColor;
uniform vec4 uGlow;    // lava bounce colour, seconds
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pool(vec4 lamp) {
    vec2 d = (vScreen - lamp.xy) / max(lamp.z, 1.);
    d.y *= 1.35;
    return lamp.w * exp(-dot(d, d));
}
void main() {
    vec4 c = texture(uTexture, vTextureCoord);
    vec3 light = uAmbient + uGlow.rgb;
    light += uLampAColor * pool(uLampA) + uLampBColor * pool(uLampB) + uLampCColor * pool(uLampC);
    vec3 rgb = c.rgb * light;
    rgb *= 1. + (hash(floor(vScreen * 1.5) + fract(uGlow.w) * 61.) - .5) * .045;
    finalColor = vec4(rgb, c.a);
}`;

/* Last veil over everything: shafts in front of the cast, low mist, vignette. */
export const veilFragment = `${common}
in vec2 vPos;
out vec4 finalColor;
uniform vec4 uView;
uniform vec4 uSun;      // screen position, shafts, seconds
uniform vec3 uSunCol;
uniform vec4 uFog;      // colour, low mist
uniform vec4 uFrame;    // vignette, celebration flash, horizon (0-1), unused
void main() {
    float t = uSun.w, aspect = uView.x / uView.y;
    vec2 d = (vPos - uSun.xy) * vec2(aspect, 1.);
    float dist = length(d), ang = atan(d.y, d.x);
    float shafts = pow(.5 + .5 * sin(ang * 9. + 2.4 * sin(ang * 4. - t * .05)), 4.) * smoothstep(.05, .5, dist) * exp(-dist * 1.25);
    vec3 add = uSunCol * (shafts * uSun.z * .22 + .10 * uSun.z * exp(-dist * 3.2));
    add += uFrame.y * vec3(.10, .075, .03) * (1. - smoothstep(.1, .9, length(vPos - .5)));
    float low = fbm(vec2(vPos.x * 3.2 * aspect - t * .022, vPos.y * 7.)) * smoothstep(uFrame.z - .04, uFrame.z + .10, vPos.y)
              * (1. - smoothstep(uFrame.z + .12, uFrame.z + .46, vPos.y));
    float mist = clamp(low * uFog.a, 0., .55);
    float edge = smoothstep(.42, 1.02, length((vPos - vec2(.5, .47)) * vec2(.94, 1.08))) * uFrame.x;
    vec3 rgb = (add + uFog.rgb * mist) * (1. - edge);
    finalColor = vec4(rgb, mist + edge - mist * edge);
}`;

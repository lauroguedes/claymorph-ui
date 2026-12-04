/**
 * The clay material: every element drawn as real modelling clay, the engine's default since 0.6. The
 * smooth material it replaces stays in the engine, for elements with `smooth` and for `CLAY.texture` 0.
 *
 * What it adds over the smooth one:
 * - a hand-rolled outline: each part's edge wobbles a pixel or so, in its own coordinates, so it moves
 *   with the part and both sides of an attached joint agree;
 * - thickness: raised parts roll over at the shoulder and stand on a short wall, seen a little from the
 *   front; inner diagonals are smoothed, so wide shoulders don't fold into creases at the corners;
 * - a detail map baked once, laid in page space so attached parts share one surface: thumb smears with
 *   lips, fingerprint ridges, grain, pits, specks and mottling;
 * - matte lighting in linear light, with cavities darkened and shade turning toward the clay's hue;
 * - a thumb dent where a part is pressed.
 */
/** The most shapes one view draws. */
const MAX_SHAPES = 16
/** CSS px one tile of the detail map covers at `detailSize` 1. */
const TILE = 256
/** The detail map's size, px. */
const TEXTURE = 1024

const HASH = `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec4 hash42(vec2 p) {
  vec4 p4 = fract(vec4(p.xyxy) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}`

/** Draws the detail map once: R smears (px), G fingerprint ridges (-1..1), B grain and pits (px), A mottling. */
const BAKE = `#version 300 es
precision highp float;
uniform float uRes;
uniform float uTile;
uniform float uRidge;
uniform float uEncode;
out vec4 o;
${HASH}

vec2 grad(vec2 c, float P, float s) {
  float a = 6.2831853 * hash12(mod(c, P) + s);
  return vec2(cos(a), sin(a));
}

// Gradient noise that repeats every P cells, about -0.7 to 0.7.
float gnoise(vec2 x, float P, float s) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(grad(i, P, s), f);
  float b = dot(grad(i + vec2(1.0, 0.0), P, s), f - vec2(1.0, 0.0));
  float c = dot(grad(i + vec2(0.0, 1.0), P, s), f - vec2(0.0, 1.0));
  float d = dot(grad(i + vec2(1.0, 1.0), P, s), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 t, float P, float s, int octaves) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    sum += amp * gnoise(t * P, P, s + float(i) * 7.0);
    P *= 2.0;
    amp *= 0.5;
  }
  return sum;
}

// Thumb smears on a grid of N cells across the tile. Each is a shallow dish, tilted along the way the
// thumb moved, soft where it went in and ending in a crisp lip where the clay piled up. Smears overlap
// in a random order, like scales; the top one may carry a fingerprint.
// Returns height (px), ridges, coverage.
vec3 strokes(vec2 t, float N, float s, float depth) {
  vec2 x = t * N;
  vec2 ci = floor(x);
  float cell = uTile / N;
  float p1 = -1.0;
  float p2 = -1.0;
  float h1 = 0.0;
  float h2 = 0.0;
  float m1 = 0.0;
  float m2 = 0.0;
  float f1 = 0.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 c = ci + vec2(float(i), float(j));
      vec2 id = mod(c, N);
      vec4 r = hash42(id + s);
      vec4 q = hash42(id + s + 41.7);
      vec2 center = c + 0.15 + 0.7 * r.xy;
      // Neighbouring smears go roughly the same way, as a hand works an area.
      float ang = 7.0 * fbm(mod(center, N) / N, 2.0, s + 3.0, 2) + (q.x - 0.5) * 1.2;
      float len = mix(1.1, 2.0, r.z);
      float wid = len * mix(0.45, 0.7, q.y);
      vec2 d = x - center;
      float ca = cos(ang);
      float sa = sin(ang);
      vec2 uv = vec2(ca * d.x + sa * d.y, -sa * d.x + ca * d.y) / (0.5 * vec2(len, wid));
      float rr = length(uv);
      if (rr > 1.25) continue;
      float lead = smoothstep(-0.2, 0.8, uv.x);
      // Mostly soft all round; only some smears end in a crisp edge.
      float crisp = step(0.55, q.z) * lead;
      float soft = mix(0.7, 0.14, crisp);
      float m = 1.0 - smoothstep(1.0 - soft, 1.0 + 0.08 * crisp, rr);
      if (m <= 0.0) continue;
      float k = min(rr, 1.0);
      float dish = -depth * mix(0.5, 1.0, q.z) * 0.6 * pow(1.0 - k * k, 1.5);
      float tilt = depth * 0.3 * uv.x;
      float lip = depth * 0.55 * exp(-pow((rr - 0.95) / 0.13, 2.0)) * lead * mix(0.4, 1.0, crisp);
      float h = dish + tilt + lip;
      float pr = r.w;
      if (pr > p1) {
        p2 = p1; h2 = h1; m2 = m1;
        p1 = pr; h1 = h; m1 = m;
        vec2 pad = (uv - vec2(-0.3 + 0.3 * q.w, 0.1 * (r.x - 0.5))) * 0.5 * vec2(len, wid) * cell;
        float rings = length(pad * vec2(1.0, 1.25)) / uRidge;
        float warp = 2.5 * gnoise(t * 96.0, 96.0, s + 9.0);
        f1 = q.w > 0.35 ? sin(6.2831853 * rings + warp) * smoothstep(1.0, 0.55, rr) : 0.0;
      } else if (pr > p2) {
        p2 = pr; h2 = h; m2 = m;
      }
    }
  }
  return vec3(mix(h2 * m2, h1, m1), f1 * m1, m1);
}

float grain(vec2 t) {
  float g = fbm(t, 64.0, 21.0, 3) * 0.35;
  vec2 x = t * 56.0;
  vec2 c = floor(x);
  vec4 r = hash42(mod(c, 56.0) + 5.0);
  if (r.x < 0.08) {
    vec2 at = c + 0.25 + 0.5 * r.yz;
    float d = length(x - at) / mix(0.1, 0.22, r.w);
    g -= exp(-d * d) * mix(0.25, 0.6, fract(r.w * 7.0));
  }
  return g;
}

float mottle(vec2 t) {
  float m = fbm(t, 3.0, 31.0, 4);
  vec2 x = t * 80.0;
  vec2 c = floor(x);
  vec4 r = hash42(mod(c, 80.0) + 77.0);
  if (r.x < 0.025) {
    float d = length(x - (c + 0.3 + 0.4 * r.yz)) / 0.22;
    m -= exp(-d * d) * 1.2;
  }
  return m;
}

void main() {
  vec2 t = gl_FragCoord.xy / uRes;
  vec3 big = strokes(t, 5.0, 1.0, 0.8);
  vec3 small = strokes(t, 11.0, 50.0, 0.35);
  float h = big.x * (1.0 - small.z * 0.6) + small.x * 0.8;
  float print = mix(big.y, small.y, small.z);
  vec4 v = vec4(h, print, grain(t), mottle(t));
  o = uEncode > 0.5 ? clamp(v * 0.25 + 0.5, 0.0, 1.0) : v;
}`

const TEXTURED = `#version 300 es
precision highp float;
#define MAX ${MAX_SHAPES}
uniform vec2 uSize;
uniform float uDpr;
uniform vec2 uPad;
uniform int uCount;
uniform vec4 uRect[MAX];
uniform float uRadius[MAX];
uniform vec3 uColor[MAX];
uniform float uHeight[MAX];
uniform float uMelt[MAX];
uniform float uLift[MAX];
uniform float uBevel[MAX];
uniform float uShine[MAX];
uniform float uGhost[MAX];
uniform float uBlend[MAX];
uniform float uOpacity[MAX];
uniform float uFlat[MAX];
uniform vec3 uLight;
uniform vec3 uPointer;
uniform float uGlow;
uniform vec4 uMat;
uniform vec4 uGloss;
uniform vec4 uShade;
uniform float uSteep;
// The clay's own.
uniform sampler2D uTex;
uniform vec2 uOrigin;
uniform vec4 uDetail;
uniform vec3 uForm;
uniform float uCavity;
uniform vec4 uDent;
uniform float uTile;
uniform float uLod;
uniform float uDecode;
out vec4 outColor;
${HASH}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}

float smin(float a, float b, float k) {
  if (k <= 0.0) return min(a, b);
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float smax(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}

// A hand-rolled edge, about -1.2 to 1.2, in the part's own coordinates so it moves with the part.
float wob(vec2 q) {
  return 0.55 * sin(q.x * 0.19 + 1.6 * sin(q.y * 0.12 + 0.7))
    + 0.45 * sin(q.y * 0.23 + 1.4 * sin(q.x * 0.15 + 2.3))
    + 0.2 * sin(q.x * 0.47 + q.y * 0.31 + 1.1 * sin(q.y * 0.41));
}

float shape(vec2 p, int i) {
  vec4 r = uRect[i];
  vec2 h = r.zw * 0.5;
  float rr = min(uRadius[i], min(h.x, h.y));
  vec2 q = abs(p - r.xy - h) - h + rr;
  float m = max(q.x, q.y);
  // Inner diagonals smoothed over the shoulder, more the deeper in, so the edge itself stays exact.
  float k = min(h.x, h.y) * uMat.x;
  float inner = m < 0.0 && k > 0.5 ? smax(q.x, q.y, max(k * smoothstep(0.0, k, -m), 1e-3)) : m;
  float d = length(max(q, 0.0)) + min(inner, 0.0) - rr;
  return d + wob(p - r.xy) * uForm.x * clamp(min(r.z, r.w) / 28.0, 0.3, 1.0);
}

float group(vec2 p, int a, int b) {
  float d = shape(p, a);
  for (int i = 1; i < MAX; i++) {
    if (i <= a) continue;
    if (i > b) break;
    if (uFlat[i] > 0.0) continue;
    d = smin(d, shape(p, i), uMelt[i]);
  }
  return d;
}

float solid(vec2 p, int a, int b) {
  float d = 1e5;
  for (int i = 0; i < MAX; i++) {
    if (i < a) continue;
    if (i > b) break;
    if (uGhost[i] > 0.25 || uFlat[i] > 0.0) continue;
    d = d > 9e4 ? shape(p, i) : smin(d, shape(p, i), uMelt[i]);
  }
  return d;
}

vec4 detail(vec2 p) {
  if (dot(uDetail, vec4(1.0)) <= 0.0) return vec4(0.0);
  vec2 q = p + uOrigin;
  vec2 uv = vec2(0.8 * q.x - 0.6 * q.y, 0.6 * q.x + 0.8 * q.y) / uTile;
  vec4 v = textureLod(uTex, uv, uLod);
  return uDecode > 0.5 ? (v - 0.5) * 4.0 : v;
}

// Height above the ground (or below, for a well), px, given the group's distance at p.
float relief(vec2 p, float d, float bevel, float amp, out vec4 tex) {
  float t = clamp(-d / bevel, 0.0, 1.0);
  // Vertical at the edge, and landing on the top with no curvature left, so no ring shows.
  float h = amp * bevel * uSteep * sqrt(1.0 - pow(1.0 - t, 3.0));
  vec2 w = p + uOrigin;
  h += ((vnoise(w / 46.0) - 0.5) * 2.0 + (vnoise(w / 19.0 + 7.0) - 0.5) * 0.8) * uForm.y * smoothstep(0.0, 0.7, t);
  tex = detail(p);
  h += (tex.x * uDetail.x + tex.y * uDetail.y * 0.12 + tex.z * uDetail.z) * mix(0.55, 1.0, t);
  if (uDent.z > 0.0 && amp > 0.0) {
    vec2 dp = p - uDent.xy;
    float r = length(dp) / uDent.w;
    float dent = exp(-r * r * 1.6) - 0.3 * exp(-pow((r - 1.15) / 0.3, 2.0));
    h -= uDent.z * bevel * 0.4 * dent;
    h += uDent.z * 0.07 * sin(length(dp * vec2(1.0, 1.2)) / 1.5 * 6.2831853) * exp(-r * r * 2.0) * uDetail.y;
  }
  return h;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / uDpr - uPad;
  vec3 l = normalize(uLight);
  vec4 acc = vec4(0.0);
  int a = 0;
  for (int g = 0; g < MAX; g++) {
    if (a >= uCount) break;
    int b = a;
    for (int j = 1; j < MAX; j++) {
      if (j <= a) continue;
      if (j >= uCount || uMelt[j] <= 0.0) break;
      b = j;
    }
    float bevel = 0.0;
    for (int j = 0; j < MAX; j++) {
      if (j < a) continue;
      if (j > b) break;
      if (uFlat[j] > 0.0) continue;
      vec2 h = uRect[j].zw * 0.5;
      bevel = max(bevel, uBevel[j] > 0.0 ? uBevel[j] : min(h.x, h.y) * uMat.x);
    }
    bevel = max(bevel, 1.0);
    float lift = 0.0;
    float shine = 0.0;
    vec3 shineColor = vec3(0.0);
    for (int j = 0; j < MAX; j++) {
      if (j < a) continue;
      if (j > b) break;
      lift = max(lift, uLift[j]);
      if (uShine[j] > shine) {
        shine = uShine[j];
        shineColor = uColor[j];
      }
    }
    // Raised parts stand on a short wall; wells and flat parts don't.
    bool raised = uHeight[a] > 0.0 && lift > 0.0;
    float wall = raised ? uForm.z * clamp(bevel / 12.0, 0.35, 1.0) : 0.0;

    if (raised) {
      vec2 away = -l.xy / max(length(l.xy), 1e-3);
      vec2 off = away * uShade.z * lift + vec2(0.0, wall * 0.8);
      float blur = uShade.y * lift;
      float far = 1.0 - smoothstep(-blur * 0.6, blur, solid(p - off, a, b));
      float near = 1.0 - smoothstep(-1.5, 2.0 + lift * 1.5, solid(p - vec2(0.0, wall) - off * 0.18, a, b));
      float s = clamp(far * uShade.x + near * uShade.w * (1.0 - far * uShade.x), 0.0, 0.9) * uOpacity[a];
      vec3 tint = mix(vec3(0.05, 0.08, 0.14), uColor[a] * 0.35, 0.45);
      acc = vec4(tint * s, s) + acc * (1.0 - s);
    }

    float d = group(p, a, b);
    float body = raised ? min(d, group(p - vec2(0.0, wall), a, b)) : d;
    if (shine > 0.0) {
      float halo = shine * 0.6 * exp(-max(body, 0.0) / 7.0) * smoothstep(-1.0, 1.0, body) * uOpacity[a];
      vec3 hc = mix(shineColor, vec3(1.0), 0.25);
      acc = vec4(hc * halo, halo) + acc * (1.0 - halo);
    }
    float aa = max(fwidth(body), 0.5 / uDpr);
    float alpha = clamp(0.5 - body / aa, 0.0, 1.0) * uOpacity[a];
    if (alpha > 0.0) {
      vec3 base = vec3(0.0);
      float height = 0.0;
      float lit = 0.0;
      float total = 0.0;
      float flatness = 0.0;
      for (int j = 0; j < MAX; j++) {
        if (j < a) continue;
        if (j > b) break;
        float w = 1.0 / (1.0 + exp(shape(p, j) / uBlend[j]));
        if (uFlat[j] > 0.0) {
          flatness = max(flatness, uFlat[j] * w);
          continue;
        }
        base += uColor[j] * w;
        height += uHeight[j] * w;
        lit += uShine[j] * w;
        total += w;
      }
      base /= total;
      height = height / total * (1.0 - flatness);
      lit /= total;

      float e = 0.5;
      float dx0 = group(p - vec2(e, 0.0), a, b);
      float dx1 = group(p + vec2(e, 0.0), a, b);
      float dy0 = group(p - vec2(0.0, e), a, b);
      float dy1 = group(p + vec2(0.0, e), a, b);
      vec4 tex;
      vec4 tmp;
      relief(p, d, bevel, height, tex);
      vec2 g = vec2(
        relief(p + vec2(e, 0.0), dx1, bevel, height, tmp) - relief(p - vec2(e, 0.0), dx0, bevel, height, tmp),
        relief(p + vec2(0.0, e), dy1, bevel, height, tmp) - relief(p - vec2(0.0, e), dy0, bevel, height, tmp)
      ) / (2.0 * e);
      vec2 out2 = vec2(dx1 - dx0, dy1 - dy0);
      out2 /= max(length(out2), 1e-4);

      float t = clamp(-d / bevel, 0.0, 1.0);
      float down = clamp(d / max(wall, 0.5), 0.0, 1.0);
      float onWall = raised ? smoothstep(-2.0, 1.5, d) : 0.0;
      vec3 nTop = normalize(vec3(-g, 1.0));
      vec3 nWall = normalize(vec3(out2 - g * 0.8, mix(0.22, 0.08, down)));
      vec3 n = normalize(mix(nTop, nWall, onWall));
      float occl = mix(1.0, 1.0 - 0.35 * down * down, onWall);
      if (height < 0.0) occl *= mix(0.8, 1.0, smoothstep(0.0, 1.0, t));
      float cav = clamp(1.0 + (tex.x * uDetail.x + tex.z * uDetail.z) * uCavity, 0.55, 1.08);

      vec3 col = pow(base, vec3(2.2)) * (1.0 + tex.w * uDetail.w);
      float ndl = dot(n, l);
      // Matte, in linear light, scaled so a flat top shows the clay's own colour.
      float wrap = uMat.y * 0.67;
      float diff = clamp((ndl + wrap) / (1.0 + wrap), 0.0, 1.0);
      float flat0 = (l.z + wrap) / (1.0 + wrap);
      float sky = 0.55 + 0.45 * n.z;
      float light = (0.72 * diff + uMat.w * sky) * occl * cav / (0.72 * flat0 + uMat.w);
      vec3 hue = col / max(max(col.r, max(col.g, col.b)), 1e-3);
      vec3 c = col * light * mix(vec3(1.0), hue, uMat.z * (1.0 - diff));
      vec3 hv = normalize(l + vec3(0.0, 0.0, 1.0));
      c += vec3(1.0, 0.98, 0.95) * pow(max(dot(n, hv), 0.0), uGloss.y * 1.8) * uGloss.x * 0.5 * cav;
      vec3 over = max(c - 0.8, 0.0);
      c = min(c, 0.8) + 0.2 * (1.0 - exp(-over / 0.2));
      c = pow(max(c, 0.0), vec3(1.0 / 2.2));

      c += (base * 0.35 + 0.06) * lit;
      if (uPointer.z > 0.0) {
        float r = bevel * 1.8;
        vec2 dp = p - uPointer.xy;
        c += vec3(1.0) * uPointer.z * exp(-dot(dp, dp) / (r * r)) * n.z * 0.2;
      }
      c = pow(max(c, 0.0), vec3(1.0 / (1.0 + uGlow)));
      acc = vec4(c * alpha, alpha) + acc * (1.0 - alpha);
    }
    a = b + 1;
  }
  // As the smooth material: ghosts cut what's drawn inside them, except over a solid shape before them.
  float cut = 0.0;
  float keep = 0.0;
  for (int j = 0; j < MAX; j++) {
    if (j >= uCount) break;
    if (uFlat[j] > 0.0) continue;
    float d = shape(p, j);
    if (uGhost[j] >= 0.75) cut = max(cut, clamp(0.5 - (d - 0.75) * uDpr, 0.0, 1.0) * (1.0 - keep));
    else keep = max(keep, clamp(0.5 - (d - 1.75) * uDpr, 0.0, 1.0));
  }
  outColor = acc * (1.0 - cut);
}`

const TEXTURED_UNIFORMS = ["uTex", "uOrigin", "uDetail", "uForm", "uCavity", "uDent", "uTile", "uLod", "uDecode"] as const

export { BAKE, MAX_SHAPES, TEXTURE, TEXTURED, TEXTURED_UNIFORMS, TILE }

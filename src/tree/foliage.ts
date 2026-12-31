import { DPR } from "./drawTree";
import { TILT, type Layout } from "./layout";
import { mulberry32 } from "./random";

/**
 * Dönebilen ağaç. Dallar drawTree.ts'deki kurallarla kurulur, ama her iğne gövde çevresindeki
 * açısıyla saklanır. Açıya dönüş eklenince yer, boy ve ışık ekran kartında yeniden hesaplanır.
 */
const RINGS = 11;
const FLOATS = 20;
/** Işık haritasının ekrana göre küçültme oranı. */
export const SPILL_SCALE = 0.25;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function buildNeedles(L: Layout) {
  const rnd = mulberry32(2027);
  const k = Math.max(0.78, Math.min(1.15, L.tiers[0].r / 230));
  const out: number[] = [];
  let order = 0;
  L.tiers.forEach((T, ti) => {
    for (let ring = 0; ring < RINGS; ring++, order++) {
      const t = 1 - ring / RINGS;
      if (ti < 5 && t < 0.3) continue; // üst katın tamamen örttüğü halkalar
      const R = T.r * (0.07 + 0.93 * Math.pow(t, 0.94));
      const yc = T.y0 + (T.y1 - T.y0) * t;
      const count = Math.round(Math.max(9, Math.min(58, (Math.PI * 2 * R) / (23 * k))));
      const phase = rnd() * Math.PI * 2;
      const under = ti === 5 ? 0.35 + 0.65 * smooth(0, 0.4, t) : 0.16 + 0.84 * smooth(0.36, 0.86, t);
      for (let i = 0; i < count; i++) {
        const a = phase + ((i + (rnd() - 0.5) * 0.7) / count) * Math.PI * 2;
        const reach = R * (0.84 + rnd() * 0.25);
        const tone = under * (0.68 + rnd() * 0.56);
        const droop = R * (0.24 + rnd() * 0.06);
        const y = yc + (rnd() - 0.5) * 9 * k;
        const push = (...rest: number[]) => out.push(a, reach, y, droop, ...rest);
        // Dalın odunu: iki parça
        push(0, 0.5, 0, 0, 0, 0, 0, 0, order, tone, 0, 0, ti, 1.5 * k, 1, 0);
        push(0.5, 1, 0, 0, 0, 0, 0, 0, order, tone, 0, 0, ti, 1.5 * k, 1, 0);
        const nl = 7.8 * k;
        const axis = (u0: number, u1: number, ang: number, tl: number, len: number, lumU: number, d: number, step: number) => {
          const n = Math.max(2, Math.round(d / step));
          for (const side of [-1, 1]) {
            const jit = (rnd() - 0.5) * 0.07;
            for (let j = 0; j <= n; j++) {
              const at = (j + rnd() * 0.7) / n;
              push(u0, u1, ang, tl, at, side, len * (0.7 + rnd() * 0.55) * (1 - at * 0.25), 0.62 + rnd() * 0.35, order, tone, lumU, jit, ti, 0.95 * k, 0, 0);
            }
          }
        };
        for (let s = 0; s < 4; s++) {
          const u0 = s / 4;
          const u1 = (s + 1) / 4;
          if (s > 0) {
            const tl = Math.min(26 * k, R * 0.2) * (1.15 - u0 * 0.6);
            for (const sd of [-1, 1]) {
              const l = tl * (0.75 + rnd() * 0.5);
              axis(u0, u1, sd * (0.55 + rnd() * 0.4), l, nl * 0.85, u0 + 0.2, l * 0.95, 3.3 * k);
            }
          }
          axis(u0, u1, 0, 0, nl, u1, reach * 0.185 * 0.88, 3 * k);
        }
      }
    }
  });
  return { data: new Float32Array(out), count: out.length / FLOATS, k };
}

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 i0; // açı, uzunluk, y, sarkma
layout(location=2) in vec4 i1; // u0, u1, sürgün açısı, sürgün boyu
layout(location=3) in vec4 i2; // eksendeki yeri, yan, iğne boyu, açıklık
layout(location=4) in vec4 i3; // halka sırası, ton, ışık u, sapma
layout(location=5) in vec4 i4; // kat, kalınlık, odun mu
uniform vec2 size;
uniform float cx, k, rot, progress;
uniform vec4 tiers[6]; // y0, y1, r
uniform vec4 sun; // başlangıç xy, yön xy
uniform sampler2D spill;
out vec3 col;
const float T = ${TILT};

vec2 at(float u, float ca, float sa) {
  float rad = i0.y * (.26 + .74 * u);
  return vec2(cx + ca * rad, i0.z + sa * rad * T - i0.w * pow(1. - u, 1.25) - 3.5 * k * u * u * u);
}
const float P[6] = float[6](0., .2, .42, .65, .85, 1.);
const vec3 C[6] = vec3[6](vec3(6,13,13), vec3(10,28,23), vec3(24,60,40), vec3(44,92,52), vec3(84,134,68), vec3(142,180,98));
vec3 ramp(float v) {
  v = clamp(v, 0., 1.);
  vec3 c = C[0];
  for (int i = 0; i < 5; i++) c = mix(c, C[i + 1], clamp((v - P[i]) / (P[i + 1] - P[i]), 0., 1.));
  return c / 255.;
}
void main() {
  float a = i0.x - rot, ca = cos(a), sa = sin(a);
  float front = .5 + .5 * sa;
  vec2 q0 = at(i1.x, ca, sa), q1 = at(i1.y, ca, sa), s, e;
  vec3 c;
  if (i4.z > .5) {
    s = q0; e = q1;
    c = front > .5 ? vec3(.13, .086, .06) : vec3(.047, .04, .043);
  } else {
    if (i1.w > 0.) {
      vec2 d = normalize(q1 - q0);
      float cs = cos(i1.z), sn = sin(i1.z);
      q1 = q0 + vec2(d.x * cs - d.y * sn, (d.x * sn + d.y * cs) * .85) * i1.w + vec2(0., 1.5);
    }
    vec2 u = normalize(q1 - q0), n = vec2(-u.y, u.x) * i2.y;
    s = mix(q0, q1, i2.x);
    e = s + (u * .72 + n * i2.w) * i2.z + vec2(0., i2.z * .12);
    float side = 1. - .66 * smoothstep(-.35, .95, ca) + .12 * max(0., -ca);
    float lum = (.07 + 1.02 * pow(i3.z, 1.9) * (.2 + .8 * pow(front, .9))) * i3.y * side;
    float facing = -(n.x * .55 + n.y * .83);
    c = ramp(lum * (1. + facing * .32) + i3.w);
  }
  // Üst katların gölgesi
  for (int j = int(i4.x) + 1; j < 6; j++) {
    vec4 t = tiers[j];
    float d = length((s - vec2(cx + t.z * .08, t.y + t.z * T * .55)) / vec2(1., .34)) / t.z;
    float al = d < .952 ? mix(.82, .5, clamp((d - .55) / .402, 0., 1.)) : mix(.5, 0., clamp((d - .952) / .268, 0., 1.));
    c = mix(c, vec3(.016, .027, .04), al);
  }
  // Sol üstten sıcak ışık, sağda gölge
  float g = dot(s - sun.xy, sun.zw) / dot(sun.zw, sun.zw);
  c = mix(c, vec3(1., .8, .47), .1 * clamp(1. - g / .42, 0., 1.));
  c = mix(c, vec3(.03, .024, .063), .08 * clamp((g - .42) / .18, 0., 1.) + .44 * clamp((g - .6) / .4, 0., 1.));
  // Kabloların ve süslerin dallara vuran ışığı
  float gray = min(.92, .118 + dot(c, vec3(.3, .6, .1)) * 1.55);
  col = c * (1. + .4 * progress) + texture(spill, s / size).rgb * gray;

  vec2 dir = normalize(e - s + vec2(1e-4, 0.));
  vec2 p = mix(s - dir * .3, e, corner.x) + vec2(-dir.y, dir.x) * corner.y * i4.y * .5;
  float z = (i3.x + .5 + .49 * sa) / 67.;
  gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 1. - 2. * z, 1.);
}`;
const FS = `#version 300 es
precision mediump float;
in vec3 col;
out vec4 frag;
void main() { frag = vec4(col, 1.); }`;

export interface Foliage {
  load(L: Layout): void;
  draw(rot: number, progress: number, spill: HTMLCanvasElement): void;
}

/** WebGL2 yoksa null döner, o zaman ağaç drawTree ile sabit çizilir. */
export function createFoliage(cv: HTMLCanvasElement): Foliage | null {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.error(gl.getProgramInfoLog(prog), gl.getAttachedShaders(prog)?.map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(prog);
  const loc = (n: string) => gl.getUniformLocation(prog, n);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const inst = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  for (let i = 0; i < 5; i++) {
    gl.enableVertexAttribArray(i + 1);
    gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FLOATS * 4, i * 16);
    gl.vertexAttribDivisor(i + 1, 1);
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 0);
  const uRot = loc("rot");
  const uProgress = loc("progress");
  let count = 0;

  return {
    load(L) {
      const n = buildNeedles(L);
      count = n.count;
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      gl.bufferData(gl.ARRAY_BUFFER, n.data, gl.STATIC_DRAW);
      cv.width = Math.round(L.w * DPR);
      cv.height = Math.round(L.h * DPR);
      gl.viewport(0, 0, cv.width, cv.height);
      const r1 = L.tiers[0].r;
      gl.uniform2f(loc("size"), L.w, L.h);
      gl.uniform1f(loc("cx"), L.cx);
      gl.uniform1f(loc("k"), n.k);
      gl.uniform4fv(loc("tiers"), L.tiers.flatMap((t) => [t.y0, t.y1, t.r, 0]));
      gl.uniform4f(loc("sun"), L.cx - r1, L.apex, r1 * 2, r1 * 0.7);
    },
    draw(rot, progress, spill) {
      if (gl.isContextLost()) return;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, spill);
      gl.uniform1f(uRot, rot);
      gl.uniform1f(uProgress, progress);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    },
  };
}

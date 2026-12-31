// Small WebGL2 renderer for the 3D maps of France: extruded departments (or
// regions) and city columns, one sun, real cast shadows. No dependency: a 3D
// library would weigh ten times this file for the two shapes drawn here.
//
// World axes: x = east, y = north, z = up. One unit is one degree of latitude.
// Nothing runs while the map is idle: a frame is drawn only when something moves.

import mesh from "@/lib/france-mesh.json";

export interface AreaShape {
  /** Insee codes of the departments that make up the area. */
  codes: string[];
  id: string;
  /** Height between 0 and 1. */
  h: number;
  color: string;
}

export interface ColumnShape {
  id: string;
  lng: number;
  lat: number;
  h: number;
  color: string;
}

export interface SceneData {
  areas: AreaShape[];
  columns: ColumnShape[];
}

export type Pick3D = { id: string } | null;

const MAX_AREA_H = 1.9;
const MAX_COL_H = 1.7;
const BASE_H = 0.1; // every department keeps a little thickness
const SLAB_Z = -0.24; // underside of the plinth
const COL_R = 0.056;
const FOV = (30 * Math.PI) / 180;
const EMPTY = "#4C4A8C";
const CODES = Object.keys(mesh.d);
const N = CODES.length;

type Ring = Array<[number, number]>;
type Mat = Float32Array;

// ─── Geometry ────────────────────────────────────────────────────────────────

const RINGS: Ring[][] = CODES.map((c) =>
  (mesh.d as Record<string, number[][]>)[c].map((flat) => {
    const ring: Ring = [];
    for (let i = 0, x = 0, y = 0; i < flat.length; i += 2) {
      x += flat[i];
      y += flat[i + 1];
      ring.push([x / mesh.q, y / mesh.q]);
    }
    return ring;
  }),
);

export function toWorld(lng: number, lat: number): [number, number] {
  return [(lng - mesh.lng0) * mesh.kx, lat - mesh.lat0];
}

function ringCentre(r: Ring): { x: number; y: number; a: number } {
  let a = 0, x = 0, y = 0;
  for (let i = 0; i < r.length; i++) {
    const [px, py] = r[i], [qx, qy] = r[(i + 1) % r.length];
    const k = px * qy - qx * py;
    a += k; x += (px + qx) * k; y += (py + qy) * k;
  }
  return { x: x / (3 * a), y: y / (3 * a), a: a / 2 };
}
const CENTRES = RINGS.map((rs) => rs.map(ringCentre).sort((p, q) => q.a - p.a)[0]);
const BOXES = RINGS.map((rs) => {
  const xs = rs.flat().map((p) => p[0]), ys = rs.flat().map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
});

/** Ear clipping, for one counter-clockwise ring without holes. */
function triangulate(r: Ring): number[] {
  const idx = r.map((_, i) => i), out: number[] = [];
  const cross = (a: number, b: number, c: number) =>
    (r[b][0] - r[a][0]) * (r[c][1] - r[a][1]) - (r[b][1] - r[a][1]) * (r[c][0] - r[a][0]);
  let guard = r.length * r.length;
  while (idx.length > 3 && guard-- > 0) {
    let cut = -1;
    for (let i = 0; i < idx.length && cut < 0; i++) {
      const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
      if (cross(a, b, c) <= 0) continue;
      if (!idx.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0)) cut = i;
    }
    if (cut < 0) cut = 0; // degenerate sliver left by the integer grid
    out.push(idx[(cut + idx.length - 1) % idx.length], idx[cut], idx[(cut + 1) % idx.length]);
    idx.splice(cut, 1);
  }
  out.push(idx[0], idx[1], idx[2]);
  return out;
}

function inRing(r: Ring, x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function deptAt(x: number, y: number): number {
  for (let i = 0; i < N; i++) {
    const b = BOXES[i];
    if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) continue;
    if (RINGS[i].some((r) => inRing(r, x, y))) return i;
  }
  return -1;
}

// ─── Maths (column-major 4×4) ────────────────────────────────────────────────

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function mul(a: Mat, b: Mat): Mat {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
function lookAt(eye: V3, at: V3, up: V3): Mat {
  const z = norm(sub(eye, at)), x = norm(cross3(up, z)), y = cross3(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}
function perspective(fov: number, aspect: number, n: number, f: number): Mat {
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
}
function ortho(s: number, n: number, f: number): Mat {
  return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
}
const hexRgb = (h: string): V3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as V3;

// ─── Shaders ─────────────────────────────────────────────────────────────────

const HEAD = `#version 300 es
precision highp float; precision highp sampler2DShadow;`;

const LIGHT = `
uniform sampler2DShadow u_shadow; uniform vec3 u_sun; uniform float u_soft;
float lit(vec4 p, float bias) {
  vec3 q = p.xyz / p.w * .5 + .5;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. || q.z > 1.) return 1.;
  float s = 0.;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++)
    s += texture(u_shadow, vec3(q.xy + vec2(i, j) * ${(1.35 / 2048).toFixed(7)}, q.z - bias));
  return mix(s / 25., 1., u_soft);
}
vec3 shade(vec3 col, vec3 n, float s) {
  vec3 base = pow(col, vec3(2.2));
  // Sky plus sun add up to 1 on a flat top: its colour is exactly the legend's.
  vec3 sky = mix(vec3(.17, .14, .34), vec3(.36, .39, .46), n.z * .5 + .5);
  return base * (sky + vec3(.89, .85, .75) * max(dot(n, u_sun), 0.) * s);
}
vec3 out_(vec3 c) { return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }`;

const AREA_VS = `${HEAD}
layout(location=0) in vec2 a_pos; layout(location=1) in vec2 a_n; layout(location=2) in vec2 a_meta;
uniform mat4 u_vp, u_light; uniform vec4 u_d[${N}];
out vec3 v_n; out vec3 v_col; out vec4 v_l; out float v_z; out float v_h;
void main() {
  int id = int(a_meta.y + .5); vec4 d = u_d[id];
  float z = mix(${SLAB_Z.toFixed(2)}, d.a, a_meta.x);
  v_n = dot(a_n, a_n) > .1 ? vec3(a_n, 0.) : vec3(0., 0., 1.);
  v_col = d.rgb; v_z = z; v_h = d.a;
  vec4 w = vec4(a_pos, z, 1.);
  v_l = u_light * vec4(w.xyz + v_n * .02, 1.);
  gl_Position = u_vp * w;
}`;
const AREA_FS = `${HEAD}${LIGHT}
in vec3 v_n; in vec3 v_col; in vec4 v_l; in float v_z; in float v_h;
out vec4 o;
void main() {
  vec3 col = v_col;
  float wall = 1. - step(.5, v_n.z);
  vec3 c;
  if (wall > .5 && v_z < 0.) {
    c = shade(mix(vec3(.16, .13, .40), vec3(.39, .36, .80), smoothstep(${SLAB_Z.toFixed(2)}, 0., v_z)), v_n, lit(v_l, .0012));
  } else {
    c = shade(col, v_n, lit(v_l, .0012));
    if (wall > .5) {
      c *= mix(.52, 1., smoothstep(0., max(v_h, .25), v_z));
      c += pow(col, vec3(2.2)) * .5 * smoothstep(v_h - .035, v_h - .004, v_z);
    }
  }
  o = vec4(out_(c), 1.);
}`;
const DEPTH_FS = `${HEAD}
void main() {}`;

const COL_VS = `${HEAD}
layout(location=0) in vec4 a_v; layout(location=1) in vec2 a_cap;
layout(location=2) in vec4 a_i; layout(location=3) in vec3 a_c;
uniform mat4 u_vp, u_light;
out vec3 v_n; out vec3 v_col; out vec4 v_l; out float v_z; out float v_h;
void main() {
  vec4 w = vec4(a_i.xy + a_v.xy * a_i.w, mix(${BASE_H.toFixed(2)}, a_i.z, a_v.z), 1.);
  v_n = a_cap.x > .5 ? vec3(0., 0., 1.) : vec3(normalize(a_v.xy), 0.);
  v_col = a_c; v_z = w.z; v_h = a_i.z;
  v_l = u_light * vec4(w.xyz + v_n * .02, 1.);
  gl_Position = u_vp * w;
}`;
const COL_FS = `${HEAD}${LIGHT}
in vec3 v_n; in vec3 v_col; in vec4 v_l; in float v_z; in float v_h;
out vec4 o;
void main() {
  vec3 c = shade(v_col, v_n, mix(1., lit(v_l, .002), .75));
  if (v_n.z < .5) c *= mix(.5, 1., smoothstep(${BASE_H.toFixed(2)}, v_h, v_z));
  o = vec4(out_(c), 1.);
}`;

const LINE_VS = `${HEAD}
layout(location=0) in vec2 a_pos; layout(location=1) in float a_d;
uniform mat4 u_vp; uniform vec4 u_d[${N}];
void main() { gl_Position = u_vp * vec4(a_pos, u_d[int(a_d + .5)].a + .004, 1.); gl_Position.z -= .0006 * gl_Position.w; }`;
const LINE_FS = `${HEAD}
uniform vec4 u_c; out vec4 o; void main() { o = vec4(u_c.rgb * u_c.a, u_c.a); }`;

const SEA_VS = `${HEAD}
layout(location=0) in vec2 a_pos; uniform mat4 u_vp, u_light; out vec4 v_l; out vec2 v_p;
void main() { vec4 w = vec4(a_pos * 9., ${SLAB_Z.toFixed(2)}, 1.); v_p = w.xy; v_l = u_light * w; gl_Position = u_vp * w; }`;
const SEA_FS = `${HEAD}${LIGHT}
in vec4 v_l; in vec2 v_p; out vec4 o;
void main() { float a = (1. - lit(v_l, .001)) * .5 * (1. - smoothstep(5., 8.5, length(v_p))); o = vec4(vec3(.02, .01, .10) * a, a); }`;

// ─── Scene ───────────────────────────────────────────────────────────────────

const SUN = norm([-0.62, -0.42, 0.78]);
const LIGHT_M = mul(ortho(7.4, 1, 26), lookAt([SUN[0] * 13, SUN[1] * 13, SUN[2] * 13], [0, 0, 0], [0, 0, 1]));
const SEG = 14;
const ease = (t: number) => 1 - (1 - t) ** 3;

/** yaw and pitch in radians; x and y shift the point looked at, in map units. */
export interface View3D { yaw: number; pitch: number; zoom: number; x: number; y: number }
export const HOME_VIEW: View3D = { yaw: -0.2, pitch: 0.92, zoom: 1, x: 0, y: 0 };
/** Tips of the country, used to frame it whole in any shape of canvas. */
const TIPS = [[-4.8, 48.4], [-1.9, 49.7], [2.4, 51.1], [8.2, 49], [7.6, 47.6], [7.6, 43.8], [9.55, 42.2, 2], [9.4, 41.6, 2], [9.2, 41.4, 2], [3.1, 42.4], [-1.75, 43.3]].map(([a, b, h = 1.1]) => [...toWorld(a, b), h]);

export class FranceScene {
  private gl: WebGL2RenderingContext;
  private progs: Record<"area" | "areaDepth" | "col" | "colDepth" | "line" | "sea", { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }>;
  private vao: Record<"area" | "col" | "sea", WebGLVertexArrayObject>;
  private lineVao: WebGLVertexArrayObject;
  private lineBuf: WebGLBuffer;
  private lineCount = 0;
  private areaCount = 0;
  private colCount = 0;
  private colBuf: WebGLBuffer;
  private shadowTex: WebGLTexture;
  private shadowFbo: WebGLFramebuffer;

  // Per department: r, g, b, height (current, start and end of the tween).
  private cur = new Float32Array(N * 4);
  private from = new Float32Array(N * 4);
  private to = new Float32Array(N * 4);
  private areaOf: Array<string | null> = new Array(N).fill(null);
  private cols: ColumnShape[] = [];
  private colXY: Array<[number, number]> = [];
  private colH0 = new Map<string, number>();
  private inst = new Float32Array(0);
  private hiId: string | null = null;

  private view: View3D = { ...HOME_VIEW };
  private viewFrom: View3D | null = null;
  private viewTo: View3D | null = null;
  private viewT0 = 0;
  private t0 = 0;
  private lag = 420;
  private outline = "";
  private animating = false;
  private raf = 0;
  private dirtyShadow = true;
  private vp: Mat = new Float32Array(16);
  private home = { x: 0, y: 0, d: 18 };
  private eye: V3 = [0, 0, 0];
  private at: V3 = [0, 0, 0];
  private lost = false;
  onFrame: (() => void) | null = null;
  onLost: (() => void) | null = null;

  static create(canvas: HTMLCanvasElement): FranceScene | null {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) return null;
    try {
      return new FranceScene(canvas, gl);
    } catch {
      return null;
    }
  }

  private constructor(private canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.progs = {
      area: this.program(AREA_VS, AREA_FS),
      areaDepth: this.program(AREA_VS, DEPTH_FS),
      col: this.program(COL_VS, COL_FS),
      colDepth: this.program(COL_VS, DEPTH_FS),
      line: this.program(LINE_VS, LINE_FS),
      sea: this.program(SEA_VS, SEA_FS),
    };

    // Departments: tops, then walls.
    const v: number[] = [];
    RINGS.forEach((rings, d) => {
      for (const r of rings) {
        for (const i of triangulate(r)) v.push(r[i][0], r[i][1], 0, 0, 1, d);
        r.forEach((p, i) => {
          const q = r[(i + 1) % r.length];
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          const nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l;
          const a = [p[0], p[1], nx, ny], b = [q[0], q[1], nx, ny];
          v.push(...a, 0, d, ...b, 0, d, ...b, 1, d, ...a, 0, d, ...b, 1, d, ...a, 1, d);
        });
      }
    });
    this.areaCount = v.length / 6;
    const areaVao = this.array(v, [[0, 2], [1, 2], [2, 2]]);

    // One column: a prism with SEG sides and its cap.
    const c: number[] = [];
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * 2 * Math.PI, b = ((i + 1) / SEG) * 2 * Math.PI;
      const A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)];
      const w = (p: number[], z: number, cap: number) => c.push(p[0], p[1], z, 0, cap, 0);
      w(A, 0, 0); w(B, 0, 0); w(B, 1, 0); w(A, 0, 0); w(B, 1, 0); w(A, 1, 0);
      w([0, 0], 1, 1); w(A, 1, 1); w(B, 1, 1);
    }
    this.colCount = c.length / 6;
    const colVao = this.array(c, [[0, 4], [1, 2]]);
    this.colBuf = gl.createBuffer()!;
    gl.bindVertexArray(colVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf);
    [[2, 4, 0], [3, 3, 16]].forEach(([loc, size, off]) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off);
      gl.vertexAttribDivisor(loc, 1);
    });
    this.vao = { area: areaVao, col: colVao, sea: this.array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [[0, 2]]) };

    this.lineVao = gl.createVertexArray()!;
    this.lineBuf = gl.createBuffer()!;
    gl.bindVertexArray(this.lineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8);
    gl.bindVertexArray(null);

    this.shadowTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, val] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    ]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    this.shadowFbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const e = hexRgb(EMPTY);
    for (let i = 0; i < N; i++) this.cur.set([...e, 0.02], i * 4);
    this.to.set(this.cur);
    canvas.addEventListener("webglcontextlost", this.handleLost);
  }

  private handleLost = (e: Event) => { e.preventDefault(); this.lost = true; this.onLost?.(); };

  private program(vs: string, fs: string) {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    const cache = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n: string) => { if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n)); return cache.get(n)!; } };
  }

  private array(data: number[], attrs: Array<[number, number]>): WebGLVertexArrayObject {
    const gl = this.gl, vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const stride = attrs.reduce((n, [, s]) => n + s, 0) * 4;
    let off = 0;
    for (const [loc, size] of attrs) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
      off += size * 4;
    }
    gl.bindVertexArray(null);
    return vao;
  }

  // ── Data ──

  /** `stagger`: the west rises first. Off when the values follow a slider. */
  setData(data: SceneData, animate: boolean, stagger = true) {
    this.lag = stagger ? 420 : 0;
    const now = performance.now();
    this.step(now);
    this.from.set(this.cur);
    const area = new Map<string, AreaShape>();
    for (const a of data.areas) for (const c of a.codes) area.set(c, a);
    const columns = data.columns.length > 0;
    CODES.forEach((code, i) => {
      const a = area.get(code);
      this.areaOf[i] = a && !columns ? a.id : null;
      this.to.set([...hexRgb(a ? a.color : EMPTY), a ? BASE_H + a.h * MAX_AREA_H : BASE_H], i * 4);
    });

    // Outline: every border between two different areas, plus the coast.
    const sig = columns ? "columns" : CODES.map((c) => area.get(c)?.id ?? "").join("|");
    if (sig !== this.outline) { this.outline = sig; this.buildOutline(area, columns); }

    const before = new Map(this.cols.map((c, i) => [c.id, this.inst[i * 7 + 2]]));
    this.cols = data.columns;
    this.colXY = data.columns.map((c) => toWorld(c.lng, c.lat));
    this.colH0 = new Map(data.columns.map((c) => [c.id, before.get(c.id) ?? BASE_H]));
    this.inst = new Float32Array(data.columns.length * 7);
    this.t0 = animate ? now : now - 1e5;
    this.animating = true;
    this.invalidate();
  }

  private buildOutline(area: Map<string, AreaShape>, columns: boolean) {
    const seen = new Map<string, { a: number; p: [number, number]; q: [number, number] }>();
    const lines: number[] = [];
    const push = (e: { a: number; p: [number, number]; q: [number, number] }, d: number) => lines.push(...e.p, d, ...e.q, d);
    RINGS.forEach((rings, d) => {
      for (const r of rings) r.forEach((p, i) => {
        const q = r[(i + 1) % r.length];
        const k = p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]) ? `${p}|${q}` : `${q}|${p}`;
        const other = seen.get(k);
        if (!other) { seen.set(k, { a: d, p, q }); return; }
        seen.delete(k);
        const same = area.get(CODES[other.a])?.id === area.get(CODES[d])?.id && area.has(CODES[d]) && !columns;
        if (!same) { push(other, other.a); push(other, d); }
      });
    });
    for (const e of seen.values()) push(e, e.a);
    this.lineCount = lines.length / 3;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lines), gl.STATIC_DRAW);
  }

  highlight(id: string | null) {
    if (id === this.hiId) return;
    this.hiId = id;
    this.dirtyShadow = true;
    this.invalidate();
  }

  /** Advances the height tween; west rises before east. */
  private step(now: number) {
    const dur = 750, lag = this.lag;
    let done = true;
    const at = (x: number) => {
      const t = (now - this.t0 - ((x + 5) / 10) * lag) / dur;
      if (t < 1) done = false;
      return ease(Math.min(1, Math.max(0, t)));
    };
    if (this.animating) {
      for (let i = 0; i < N; i++) {
        const k = at(CENTRES[i].x);
        for (let j = 0; j < 4; j++) this.cur[i * 4 + j] = this.from[i * 4 + j] + (this.to[i * 4 + j] - this.from[i * 4 + j]) * k;
      }
      this.cols.forEach((c, i) => {
        const [x, y] = this.colXY[i], h0 = this.colH0.get(c.id)!;
        const h = h0 + (BASE_H + 0.05 + c.h * MAX_COL_H - h0) * at(x);
        this.inst.set([x, y, h, COL_R, ...hexRgb(c.color)], i * 7);
      });
      this.dirtyShadow = true;
      if (done) this.animating = false;
    }
    if (this.viewTo && this.viewFrom) {
      const t = Math.min(1, (now - this.viewT0) / 900), k = ease(t);
      const mix = (key: keyof View3D) => this.viewFrom![key] + (this.viewTo![key] - this.viewFrom![key]) * k;
      this.view = { yaw: mix("yaw"), pitch: mix("pitch"), zoom: mix("zoom"), x: mix("x"), y: mix("y") };
      if (t >= 1) this.viewTo = null;
    }
  }

  // ── Camera ──

  getView(): View3D { return this.viewTo ? { ...this.viewTo } : { ...this.view }; }

  setView(v: Partial<View3D>, animate = false) {
    const next = { ...this.getView(), ...v };
    next.pitch = Math.min(1.45, Math.max(0.42, next.pitch));
    next.zoom = Math.min(4.5, Math.max(0.8, next.zoom));
    if (animate) {
      this.viewFrom = { ...this.view };
      this.viewTo = next;
      this.viewT0 = performance.now();
    } else {
      this.view = next;
      this.viewTo = null;
    }
    this.invalidate();
  }

  /** The Paris area, seen from closer. */
  focusParis() {
    this.setView({ yaw: -0.2, pitch: 0.72, zoom: 2.9, x: 0.05 - this.home.x, y: 3 - this.home.y }, true);
  }

  private look(x: number, y: number, d: number, yaw: number, pitch: number) {
    const at: V3 = [x, y, 0.25];
    this.at = at;
    this.eye = [x + d * Math.sin(yaw) * Math.cos(pitch), y - d * Math.cos(yaw) * Math.cos(pitch), 0.25 + d * Math.sin(pitch)];
    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    this.vp = mul(perspective(FOV, aspect, Math.max(0.4, d - 9), d + 14), lookAt(this.eye, at, [0, 0, 1]));
  }

  /** Distance and centre at which the whole country just fits the canvas. */
  private fit() {
    const half = Math.tan(FOV / 2), aspect = this.canvas.width / Math.max(1, this.canvas.height);
    let { x, y, d } = { x: 0, y: 0, d: 18 };
    for (let n = 0; n < 14; n++) {
      this.look(x, y, d, HOME_VIEW.yaw, HOME_VIEW.pitch);
      const p = TIPS.flatMap(([a, b, h]) => [this.toScreen(a, b, SLAB_Z), this.toScreen(a, b, h)]);
      const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      x += (x0 + x1 - 1) * half * aspect * d;
      y -= ((y0 + y1 - 1) * half * d) / Math.sin(HOME_VIEW.pitch);
      d *= Math.max((x1 - x0) / 0.95, (y1 - y0) / 0.9);
    }
    this.home = { x, y, d };
  }

  private camera() {
    const { yaw, pitch, zoom, x, y } = this.view;
    // Seen from the side the country is deeper than it is wide: step back a little.
    const back = 1 + 0.12 * Math.sin(yaw - HOME_VIEW.yaw) ** 2;
    this.look(this.home.x + x, this.home.y + y, (this.home.d * back) / zoom, yaw, pitch);
  }

  resize(cssW: number, cssH: number) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(cssW * dpr), h = Math.round(cssH * dpr);
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.fit();
    this.invalidate();
  }

  /** Position of a point on the canvas, in fractions of its width and height. */
  private toScreen(x: number, y: number, z: number): [number, number] {
    const m = this.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5, 0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5];
  }

  /** Where to hang the label of an area or a column: the top of its volume. */
  anchor(id: string): [number, number] | null {
    const i = this.cols.findIndex((c) => c.id === id);
    if (i >= 0) return this.toScreen(this.colXY[i][0], this.colXY[i][1], this.inst[i * 7 + 2]);
    let x = 0, y = 0, a = 0, h = 0;
    this.areaOf.forEach((o, d) => {
      if (o !== id) return;
      const c = CENTRES[d];
      x += c.x * c.a; y += c.y * c.a; a += c.a; h = this.cur[d * 4 + 3];
    });
    return a ? this.toScreen(x / a, y / a, h) : null;
  }

  /** What lies under the pointer (fractions of the canvas). */
  pick(fx: number, fy: number): Pick3D {
    const aspect = this.canvas.width / Math.max(1, this.canvas.height), half = Math.tan(FOV / 2);
    const f = norm(sub(this.at, this.eye)), r = norm(cross3(f, [0, 0, 1])), u = cross3(r, f);
    const sx = (fx * 2 - 1) * half * aspect, sy = (1 - fy * 2) * half;
    const dir = norm([f[0] + r[0] * sx + u[0] * sy, f[1] + r[1] * sx + u[1] * sy, f[2] + r[2] * sx + u[2] * sy]);
    const e = this.eye;
    if (this.cols.length) {
      const R = COL_R * 1.5, a = dir[0] ** 2 + dir[1] ** 2;
      let bestT = Infinity, best: Pick3D = null;
      this.cols.forEach((c, i) => {
        const ox = e[0] - this.colXY[i][0], oy = e[1] - this.colXY[i][1], h = this.inst[i * 7 + 2];
        const tTop = (h - e[2]) / dir[2];
        let t = Infinity;
        if ((ox + dir[0] * tTop) ** 2 + (oy + dir[1] * tTop) ** 2 <= R * R) t = tTop;
        const b = ox * dir[0] + oy * dir[1], disc = b * b - a * (ox * ox + oy * oy - R * R);
        if (disc >= 0) {
          const ts = (-b - Math.sqrt(disc)) / a, z = e[2] + dir[2] * ts;
          if (z >= BASE_H && z <= h) t = Math.min(t, ts);
        }
        if (t < bestT) { bestT = t; best = { id: c.id }; }
      });
      return best;
    }
    // Walk down the ray and stop at the first department taller than the point.
    const zTop = BASE_H + MAX_AREA_H + 0.02;
    let t = (zTop - e[2]) / dir[2];
    const end = -e[2] / dir[2], dt = (end - t) / 160;
    for (; t <= end; t += dt) {
      const d = deptAt(e[0] + dir[0] * t, e[1] + dir[1] * t);
      if (d >= 0 && e[2] + dir[2] * t <= this.cur[d * 4 + 3]) return this.areaOf[d] ? { id: this.areaOf[d]! } : null;
    }
    return null;
  }

  // ── Drawing ──

  invalidate() {
    if (!this.raf && !this.lost) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (this.lost) return;
    this.step(now);
    this.draw();
    this.onFrame?.();
    if (this.animating || this.viewTo) this.invalidate();
  };

  private draw() {
    const gl = this.gl;
    this.camera();
    // The highlighted area lifts a little and gets lighter.
    const d = new Float32Array(this.cur), inst = new Float32Array(this.inst);
    if (this.hiId) {
      const lighter = (a: Float32Array, o: number) => { for (let j = 0; j < 3; j++) a[o + j] += (1 - a[o + j]) * 0.38; };
      this.areaOf.forEach((o, i) => { if (o === this.hiId) { d[i * 4 + 3] += 0.05; lighter(d, i * 4); } });
      this.cols.forEach((c, i) => { if (c.id === this.hiId) { inst[i * 7 + 3] *= 1.6; lighter(inst, i * 7 + 4); } });
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf);
    gl.bufferData(gl.ARRAY_BUFFER, inst, gl.DYNAMIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.depthFunc(gl.LEQUAL);

    const soft = this.cols.length ? 0.45 : 0; // hundreds of columns: lighter shadows
    const solids = (depth: boolean, vp: Mat) => {
      const A = depth ? this.progs.areaDepth : this.progs.area, C = depth ? this.progs.colDepth : this.progs.col;
      for (const [pr, vao, n, k] of [[A, this.vao.area, this.areaCount, 0], [C, this.vao.col, this.colCount, this.cols.length]] as const) {
        if (pr === C && !k) continue;
        gl.useProgram(pr.p);
        gl.uniformMatrix4fv(pr.u("u_vp"), false, vp);
        gl.uniformMatrix4fv(pr.u("u_light"), false, LIGHT_M);
        if (pr === A) gl.uniform4fv(pr.u("u_d"), d);
        if (!depth) { gl.uniform1i(pr.u("u_shadow"), 0); gl.uniform3fv(pr.u("u_sun"), SUN); gl.uniform1f(pr.u("u_soft"), soft); }
        gl.bindVertexArray(vao);
        if (k) gl.drawArraysInstanced(gl.TRIANGLES, 0, n, k); else gl.drawArrays(gl.TRIANGLES, 0, n);
      }
    };

    gl.activeTexture(gl.TEXTURE0);
    if (this.dirtyShadow) {
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
      gl.viewport(0, 0, 2048, 2048);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      solids(true, LIGHT_M);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.dirtyShadow = false;
    }
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    solids(false, this.vp);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    const S = this.progs.sea;
    gl.useProgram(S.p);
    gl.uniformMatrix4fv(S.u("u_vp"), false, this.vp);
    gl.uniformMatrix4fv(S.u("u_light"), false, LIGHT_M);
    gl.uniform1i(S.u("u_shadow"), 0);
    gl.uniform1f(S.u("u_soft"), soft);
    gl.bindVertexArray(this.vao.sea);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    const P = this.progs.line;
    gl.useProgram(P.p);
    gl.uniformMatrix4fv(P.u("u_vp"), false, this.vp);
    gl.uniform4fv(P.u("u_d"), d);
    gl.uniform4f(P.u("u_c"), 1, 1, 1, this.cols.length ? 0.2 : 0.42);
    gl.bindVertexArray(this.lineVao);
    gl.drawArrays(gl.LINES, 0, this.lineCount);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.lost = true;
    this.canvas.removeEventListener("webglcontextlost", this.handleLost);
  }
}

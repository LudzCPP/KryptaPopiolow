// Zamiennik silnika Unity dla przeglądarki: tylko to, czego używa Krypta Popiołów.
import * as THREE from 'three';

const D2R = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, c01 = v => clamp(v, 0, 1);
export const $eq = (a, b) => { const x = a == null || a.dead === true, y = b == null || b.dead === true; return x || y ? x === y : a === b; };
export const $as = (x, T) => x instanceof T ? x : null;
export const $throw = e => { throw e; };

// ---------- Matematyka ----------
class Vector2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  $c() { return new Vector2(this.x, this.y); }
  get magnitude() { return Math.hypot(this.x, this.y); }
  get normalized() { const m = this.magnitude; return m > 1e-5 ? new Vector2(this.x / m, this.y / m) : new Vector2(); }
  static get zero() { return new Vector2(); } static get one() { return new Vector2(1, 1); }
  static op_Addition(a, b) { return new Vector2(a.x + b.x, a.y + b.y); } static op_Subtraction(a, b) { return new Vector2(a.x - b.x, a.y - b.y); }
  static op_Multiply(a, f) { return new Vector2(a.x * f, a.y * f); } static op_Division(a, f) { return new Vector2(a.x / f, a.y / f); }
  static op_Inequality(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) >= 1e-5; } static op_Equality(a, b) { return !Vector2.op_Inequality(a, b); }
  static ClampMagnitude(v, m) { return v.magnitude > m ? Vector2.op_Multiply(v.normalized, m) : v.$c(); }
  static toVector3(v) { return new Vector3(v.x, v.y, 0); }
}
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  $c() { return new Vector3(this.x, this.y, this.z); }
  get sqrMagnitude() { return this.x * this.x + this.y * this.y + this.z * this.z; }
  get magnitude() { return Math.sqrt(this.sqrMagnitude); }
  get normalized() { const m = this.magnitude; return m > 1e-5 ? new Vector3(this.x / m, this.y / m, this.z / m) : new Vector3(); }
  Normalize() { const n = this.normalized; this.x = n.x; this.y = n.y; this.z = n.z; }
  static get zero() { return new Vector3(); } static get one() { return new Vector3(1, 1, 1); } static get up() { return new Vector3(0, 1, 0); } static get down() { return new Vector3(0, -1, 0); }
  static get forward() { return new Vector3(0, 0, 1); } static get back() { return new Vector3(0, 0, -1); } static get left() { return new Vector3(-1, 0, 0); } static get right() { return new Vector3(1, 0, 0); }
  static op_Addition(a, b) { return new Vector3(a.x + b.x, a.y + b.y, a.z + b.z); } static op_Subtraction(a, b) { return new Vector3(a.x - b.x, a.y - b.y, a.z - b.z); }
  static op_UnaryNegation(a) { return new Vector3(-a.x, -a.y, -a.z); } static op_Multiply(a, f) { return new Vector3(a.x * f, a.y * f, a.z * f); } static op_Division(a, f) { return new Vector3(a.x / f, a.y / f, a.z / f); }
  static op_Equality(a, b) { const x = a.x - b.x, y = a.y - b.y, z = a.z - b.z; return x * x + y * y + z * z < 1e-10; } static op_Inequality(a, b) { return !Vector3.op_Equality(a, b); }
  static toVector2(v) { return new Vector2(v.x, v.y); }
  static Dot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
  static Cross(a, b) { return new Vector3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
  static Lerp(a, b, t) { t = c01(t); return new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t); }
  static Angle(a, b) { const d = Math.sqrt(a.sqrMagnitude * b.sqrMagnitude); return d < 1e-15 ? 0 : Math.acos(clamp(Vector3.Dot(a, b) / d, -1, 1)) / D2R; }
  static RotateTowards(c, t, r) {
    const cm = c.magnitude; if (cm < 1e-6 || t.magnitude < 1e-6) return c.$c();
    const a = c.normalized, b = t.normalized, ang = Math.acos(clamp(Vector3.Dot(a, b), -1, 1)); if (ang < 1e-4) return Vector3.op_Multiply(b, cm);
    if (Math.PI - ang < 0.001) return Quaternion.rot(Quaternion.AngleAxis(r / D2R, Math.abs(a.y) < 0.9 ? Vector3.up : Vector3.right), c);
    const k = Math.min(1, r / ang), s = Math.sin(ang), p = Math.sin((1 - k) * ang) / s * cm, q = Math.sin(k * ang) / s * cm; return new Vector3(a.x * p + b.x * q, a.y * p + b.y * q, a.z * p + b.z * q);
  }
}
class Vector4 { constructor(x = 0, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; } $c() { return this; } static get zero() { return new Vector4(); } }
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; }
  $c() { return new Quaternion(this.x, this.y, this.z, this.w); }
  static get identity() { return new Quaternion(0, 0, 0, 1); }
  static AngleAxis(d, a) { a = a.normalized; const h = d * D2R / 2, s = Math.sin(h); return new Quaternion(a.x * s, a.y * s, a.z * s, Math.cos(h)); }
  static Euler(x, y, z) {
    if (typeof x === 'object') { z = x.z; y = x.y; x = x.x; }
    const h = D2R / 2, cx = Math.cos(x * h), sx = Math.sin(x * h), cy = Math.cos(y * h), sy = Math.sin(y * h), cz = Math.cos(z * h), sz = Math.sin(z * h);
    return Quaternion.op_Multiply(new Quaternion(cy * sx, sy * cx, -sy * sx, cy * cx), new Quaternion(0, 0, sz, cz));
  }
  static op_Multiply(a, b) { return new Quaternion(a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, a.w * b.y + a.y * b.w + a.z * b.x - a.x * b.z, a.w * b.z + a.z * b.w + a.x * b.y - a.y * b.x, a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z); }
  static rot(q, v) { const tx = 2 * (q.y * v.z - q.z * v.y), ty = 2 * (q.z * v.x - q.x * v.z), tz = 2 * (q.x * v.y - q.y * v.x); return new Vector3(v.x + q.w * tx + q.y * tz - q.z * ty, v.y + q.w * ty + q.z * tx - q.x * tz, v.z + q.w * tz + q.x * ty - q.y * tx); }
  inv() { return new Quaternion(-this.x, -this.y, -this.z, this.w); }
  static LookRotation(f) { if (f.sqrMagnitude < 1e-10) return Quaternion.identity; f = f.normalized; return Quaternion.Euler(-Math.asin(clamp(f.y, -1, 1)) / D2R, Math.atan2(f.x, f.z) / D2R, 0); }
  get eulerAngles() { const f = Quaternion.rot(this, Vector3.forward), y = Math.atan2(f.x, f.z) / D2R; return new Vector3(-Math.asin(clamp(f.y, -1, 1)) / D2R, y < 0 ? y + 360 : y, 0); }
}
class Matrix4x4 {
  $c() { return this; } static get identity() { return Matrix4x4.TRS(Vector3.zero, Quaternion.identity, Vector3.one); }
  static TRS(t, q, s) { const m = new Matrix4x4(); m.t = t.$c(); m.q = q.$c(); m.s = s.$c(); return m; }
  MultiplyPoint3x4(p) { const r = Quaternion.rot(this.q, new Vector3(p.x * this.s.x, p.y * this.s.y, p.z * this.s.z)); r.x += this.t.x; r.y += this.t.y; r.z += this.t.z; return r; }
}
const round = f => { const r = Math.round(f); return Math.abs(f % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; };
const Mathf = { Sin: Math.sin, Cos: Math.cos, Sqrt: Math.sqrt, Abs: Math.abs, Exp: Math.exp, Max: (a, b) => a > b ? a : b, Min: (a, b) => a < b ? a : b, Clamp: clamp, Clamp01: c01, Lerp: (a, b, t) => a + (b - a) * c01(t), MoveTowards: (a, b, d) => Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d, FloorToInt: Math.floor, CeilToInt: Math.ceil, RoundToInt: round, Round: round, PingPong: (t, l) => { t %= 2 * l; return l - Math.abs(t - l); }, PerlinNoise: (x, y) => 0.5 + 0.25 * Math.sin(x * 1.7 + y * 2.3) + 0.25 * Math.sin(x * 2.9 - y * 1.3 + 1) };
const Random = {
  get value() { return Math.random(); }, Range: (a, b) => a + (b - a) * Math.random(), RangeInt: (a, b) => b <= a ? a : a + Math.floor(Math.random() * (b - a)),
  get insideUnitSphere() { for (;;) { const v = new Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1); if (v.sqrMagnitude <= 1) return v; } },
  get insideUnitCircle() { for (;;) { const x = Math.random() * 2 - 1, y = Math.random() * 2 - 1; if (x * x + y * y <= 1) return new Vector2(x, y); } }
};
class Color {
  constructor(r = 0, g = 0, b = 0, a = arguments.length ? 1 : 0) { this.r = r; this.g = g; this.b = b; this.a = a; }
  $c() { return new Color(this.r, this.g, this.b, this.a); }
  static get white() { return new Color(1, 1, 1); } static get black() { return new Color(0, 0, 0); } static get magenta() { return new Color(1, 0, 1); }
  static op_Multiply(c, f) { return new Color(c.r * f, c.g * f, c.b * f, c.a * f); }
  static Lerp(a, b, t) { t = c01(t); return new Color(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t, a.a + (b.a - a.a) * t); }
}
const hex2 = f => Math.round(c01(f) * 255).toString(16).padStart(2, '0');
class Rect {
  constructor(x = 0, y = 0, width = 0, height = 0) { this.x = x; this.y = y; this.width = width; this.height = height; }
  $c() { return new Rect(this.x, this.y, this.width, this.height); } get min() { return new Vector2(this.x, this.y); } get max() { return new Vector2(this.x + this.width, this.y + this.height); }
  static op_Equality(a, b) { return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height; }
}
class Bounds { $c() { return this; } }

// ---------- Obiekty ----------
const scene = new THREE.Scene(), stage = new THREE.Group(); stage.scale.z = -1; scene.add(stage); // Unity ma lewoskrętny układ osi
const scripts = [], doomed = [];
class Obj { constructor() { this.name = ''; this.dead = false; } static Destroy(o) { if (o != null) doomed.push(o); } static DontDestroyOnLoad() { } }
class Component extends Obj { get transform() { return this.gameObject.transform; } GetComponent(T) { return this.gameObject.GetComponent(T); } get tag() { return this.gameObject.tag; } set tag(v) { this.gameObject.tag = v; } }
class Behaviour extends Component { constructor() { super(); this.enabled = true; } } class MonoBehaviour extends Behaviour { }
class Transform extends Component {
  constructor(ui) { super(); this.parent = null; this.kids = []; if (!ui) { this.o = new THREE.Object3D(); } }
  get transform() { return this; }
  get localPosition() { const p = this.o.position; return new Vector3(p.x, p.y, p.z); } set localPosition(v) { this.o.position.set(v.x, v.y, v.z); }
  get localRotation() { const q = this.o.quaternion; return new Quaternion(q.x, q.y, q.z, q.w); } set localRotation(q) { this.o.quaternion.set(q.x, q.y, q.z, q.w); }
  get localScale() { const p = this.o.scale; return new Vector3(p.x, p.y, p.z); } set localScale(v) { this.o.scale.set(v.x || 1e-4, v.y || 1e-4, v.z || 1e-4); }
  SetParent(p) { if (this.parent) { const k = this.parent.kids; k.splice(k.indexOf(this), 1); } this.parent = p; if (p) p.kids.push(this); if (this.o) { if (p && p.o) p.o.add(this.o); else this.o.removeFromParent(); } }
  get childCount() { return this.kids.length; } GetChild(i) { return this.kids[i]; }
  TransformPoint(v) { let x = v.x, y = v.y, z = v.z; for (let t = this; t; t = t.parent) { const s = t.o.scale, r = Quaternion.rot(t.o.quaternion, { x: x * s.x, y: y * s.y, z: z * s.z }), p = t.o.position; x = r.x + p.x; y = r.y + p.y; z = r.z + p.z; } return new Vector3(x, y, z); }
  get rotation() { let q = this.localRotation; for (let p = this.parent; p; p = p.parent) q = Quaternion.op_Multiply(p.o.quaternion, q); return q; }
  set rotation(v) { this.localRotation = this.parent ? Quaternion.op_Multiply(this.parent.rotation.inv(), v) : v; }
  get position() { return this.TransformPoint(Vector3.zero); }
  set position(v) { if (!this.parent) { this.localPosition = v; return; } let sx = 1, sy = 1, sz = 1; for (let p = this.parent; p; p = p.parent) { const s = p.o.scale; sx *= s.x; sy *= s.y; sz *= s.z; } const d = Quaternion.rot(this.parent.rotation.inv(), Vector3.op_Subtraction(v, this.parent.position)); this.o.position.set(d.x / sx, d.y / sy, d.z / sz); }
  get right() { return Quaternion.rot(this.rotation, Vector3.right); } get up() { return Quaternion.rot(this.rotation, Vector3.up); } get forward() { return Quaternion.rot(this.rotation, Vector3.forward); }
  InverseTransformDirection(v) { return Quaternion.rot(this.rotation.inv(), v); }
  Rotate(x, y, z, space) { const q = Quaternion.Euler(x, y, z); if (space === 0) this.rotation = Quaternion.op_Multiply(q, this.rotation); else this.localRotation = Quaternion.op_Multiply(this.localRotation, q); }
}
class RectTransform extends Transform {
  constructor() { super(true); this.anchorMin = new Vector2(.5, .5); this.anchorMax = new Vector2(.5, .5); this.pivot = new Vector2(.5, .5); this.anchoredPosition = new Vector2(); this.sizeDelta = new Vector2(100, 100); this.scale = Vector3.one; }
  get localScale() { return this.scale; } set localScale(v) { this.scale = v.$c(); }
  get offsetMin() { return new Vector2(this.anchoredPosition.x - this.sizeDelta.x * this.pivot.x, this.anchoredPosition.y - this.sizeDelta.y * this.pivot.y); }
  set offsetMin(v) { const o = this.offsetMin, x = v.x - o.x, y = v.y - o.y; this.sizeDelta = new Vector2(this.sizeDelta.x - x, this.sizeDelta.y - y); this.anchoredPosition = new Vector2(this.anchoredPosition.x + x * (1 - this.pivot.x), this.anchoredPosition.y + y * (1 - this.pivot.y)); }
  get offsetMax() { return new Vector2(this.anchoredPosition.x + this.sizeDelta.x * (1 - this.pivot.x), this.anchoredPosition.y + this.sizeDelta.y * (1 - this.pivot.y)); }
  set offsetMax(v) { const o = this.offsetMax, x = v.x - o.x, y = v.y - o.y; this.sizeDelta = new Vector2(this.sizeDelta.x + x, this.sizeDelta.y + y); this.anchoredPosition = new Vector2(this.anchoredPosition.x + x * this.pivot.x, this.anchoredPosition.y + y * this.pivot.y); }
  // Prostokąt na płótnie: x, y (dół), szerokość, wysokość, skala.
  place(r) {
    const a = this.anchorMin, b = this.anchorMax, v = this.pivot, p = this.anchoredPosition, s = r.s, aw = r.w * (b.x - a.x), ah = r.h * (b.y - a.y), k = this.scale.x, w = aw + this.sizeDelta.x * s, h = ah + this.sizeDelta.y * s;
    const px = r.x + r.w * a.x + aw * v.x + p.x * s, py = r.y + r.h * a.y + ah * v.y + p.y * s; return { x: px - w * k * v.x, y: py - h * k * v.y, w: w * k, h: h * k, s: s * k };
  }
  world() { return this.parent instanceof RectTransform ? this.place(this.parent.world()) : { x: 0, y: 0, w: Screen.width / Screen.k, h: Screen.height / Screen.k, s: 1 }; }
  get rect() { const r = this.world(), w = r.w / r.s, h = r.h / r.s; return new Rect(-this.pivot.x * w, -this.pivot.y * h, w, h); }
}
class GameObject extends Obj {
  constructor(name = '', T) { super(); this.name = name; this.activeSelf = true; this.comps = []; this.transform = null; this.swap(T?.includes(RectTransform) ? new RectTransform() : new Transform()); }
  swap(t) { const old = this.transform; t.gameObject = this; if (old) { const p = old.parent; old.SetParent(null); this.comps[0] = t; if (p) t.SetParent(p); } else this.comps.push(t); this.transform = t; }
  AddComponent(T) { if ((T === Canvas || T.ui) && !(this.transform instanceof RectTransform)) this.swap(new RectTransform()); const c = new T(); c.gameObject = this; this.comps.push(c); if (c.attach) c.attach(); if (c instanceof MonoBehaviour) { scripts.push(c); c.Awake?.(); } return c; }
  GetComponent(T) { for (const c of this.comps) if (c instanceof T) return c; return null; }
  get active() { for (let t = this.transform; t; t = t.parent) if (!t.gameObject.activeSelf) return false; return true; }
  SetActive(v) { if (this.activeSelf === v) return; this.activeSelf = v; if (this.transform.o) this.transform.o.visible = v; if (!v) off(this.transform); }
}
function off(t) { for (const c of t.gameObject.comps) c.OnDisable?.(); for (const k of t.kids) if (k.gameObject.activeSelf) off(k); }
function kill(o) { if (o.dead) return; if (o instanceof GameObject) { o.SetActive(false); for (const k of [...o.transform.kids]) kill(k.gameObject); o.transform.SetParent(null); for (const c of o.comps) { c.release?.(); c.dead = true; } } else o.release?.(); o.dead = true; }
export function flush() { if (!doomed.length) return; for (const o of doomed.splice(0)) kill(o); for (let i = scripts.length - 1; i >= 0; i--) if (scripts[i].dead) scripts.splice(i, 1); }

// ---------- Grafika 3D ----------
const lin = v => Math.pow(Math.max(0, v), 2.2), setLin = (t, c) => t.setRGB(lin(c.r), lin(c.g), lin(c.b));
let palette = [];
class Shader extends Obj { static PropertyToID(s) { return s; } static Find() { return new Shader(); } }
class Material extends Obj {
  constructor(src) { super(); this.kind = src.kind; this.color = src.color ? src.color.$c() : Color.white; }
  SetTexture(n, t) { if (t == null) this.kind = 'flash'; } SetColor(n, c) { this.color = c.$c(); this.t = null; }
  get three() {
    if (this.t) return this.t; const k = this.kind;
    this.t = k === 'lit' ? new THREE.MeshLambertMaterial({ vertexColors: true }) : k === 'fade' ? new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ vertexColors: k === 'glow', side: THREE.DoubleSide });
    setLin(this.t.color, this.color); return this.t;
  }
}
class MaterialPropertyBlock { SetColor(n, c) { this.c = c; } }
class Texture2D extends Obj { constructor(w = 128, h = 128) { super(); this.width = w; this.height = h; } SetPixels(c) { palette = c.map(q => [lin(q.r), lin(q.g), lin(q.b)]); } Apply() { } }
class Mesh extends Obj {
  constructor() { super(); this.v = []; this.n = null; this.uv = []; this.tris = [[]]; this.dynamic = false; }
  SetVertices(l) { this.v = l; } SetNormals(l) { this.n = l; } SetUVs(c, l) { this.uv = l; } get subMeshCount() { return this.tris.length; } set subMeshCount(n) { while (this.tris.length < n) this.tris.push([]); }
  SetTriangles(l, s) { this.tris[s] = l; if (this.dynamic) this.upload(); } RecalculateBounds() { } MarkDynamic() { this.dynamic = true; } Clear() { if (this.dynamic && this.g) this.g.setDrawRange(0, 0); }
  static fill(m, pos, col) { for (let i = 0, k = 0; i < m.v.length; i++, k += 3) { const v = m.v[i], u = m.uv[i], c = palette[Math.floor(u.y * 8) * 8 + Math.floor(u.x * 8)]; pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z; col[k] = c[0]; col[k + 1] = c[1]; col[k + 2] = c[2]; } }
  // Cząsteczki: stały bufor podmieniany co klatkę.
  upload() { const g = this.geometry, p = g.attributes.position, c = g.attributes.color; Mesh.fill(this, p.array, c.array); p.needsUpdate = c.needsUpdate = true; g.setDrawRange(0, this.tris[0].length); }
  get geometry() {
    if (this.g) return this.g; const g = this.g = new THREE.BufferGeometry();
    if (this.dynamic) { const N = 430, ix = new Uint16Array(N * 6); for (let i = 0; i < N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); g.setIndex(new THREE.BufferAttribute(ix, 1)); for (const a of ['position', 'color']) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(N * 12), 3).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0); return g; }
    const n = this.v.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), nor = new Float32Array(n * 3); Mesh.fill(this, pos, col); this.n?.forEach((q, i) => { nor[i * 3] = q.x; nor[i * 3 + 1] = q.y; nor[i * 3 + 2] = q.z; });
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const all = this.tris.flat(); g.setIndex(all); let at = 0; this.tris.forEach((t, i) => { if (t.length) g.addGroup(at, t.length, i); at += t.length; }); return g;
  }
  release() { this.g?.dispose(); }
}
class MeshFilter extends Component { attach() { } get sharedMesh() { return this.m; } set sharedMesh(m) { this.m = m; const r = this.gameObject.GetComponent(MeshRenderer); if (r) r.mesh.geometry = m.geometry; } }
class Renderer extends Component { }
class MeshRenderer extends Renderer {
  attach() { const f = this.gameObject.GetComponent(MeshFilter); this.mesh = new THREE.Mesh(f.m.geometry, []); this.mesh.receiveShadow = true; if (f.m.dynamic) this.mesh.frustumCulled = false; this.transform.o.add(this.mesh); }
  get sharedMaterials() { return this.mats; } set sharedMaterials(a) { this.mats = a; this.own?.dispose(); this.own = null; this.mesh.material = a.map(m => m.three); this.mesh.receiveShadow = a[0].kind === 'lit'; }
  get sharedMaterial() { return this.mats[0]; } set sharedMaterial(m) { this.sharedMaterials = [m]; }
  set shadowCastingMode(v) { this.mesh.castShadow = v === 1; }
  SetPropertyBlock(b) { if (!this.own) { this.own = this.mats[0].three.clone(); this.mesh.material = [this.own]; } setLin(this.own.color, b.c); this.own.opacity = c01(b.c.a); }
  release() { this.own?.dispose(); }
}
class Camera extends Behaviour {
  static get allCameras() { return []; }
  WorldToScreenPoint(p) { const t = this.transform, d = Quaternion.rot(t.rotation.inv(), Vector3.op_Subtraction(p, t.position)), h = Math.tan(this.fieldOfView * D2R / 2) * d.z; return new Vector3(Screen.width * (.5 + d.x / (2 * h * Screen.width / Screen.height)), Screen.height * (.5 + d.y / (2 * h)), d.z); }
}
class Light extends Behaviour { constructor() { super(); this.range = 10; this.shadowStrength = 1; } }
const RenderSettings = {}, Screen = { width: 1, height: 1, k: 1, safeArea: new Rect(0, 0, 1, 1), sleepTimeout: 0 }, Time = { unscaledDeltaTime: 1 / 60, unscaledTime: 0 };

// ---------- Interfejs ----------
class Canvas extends Behaviour { get scaleFactor() { return Screen.k; } } class CanvasGroup extends Behaviour { constructor() { super(); this.alpha = 1; this.blocksRaycasts = true; } }
class UiPart extends MonoBehaviour { static ui = true; }
class Graphic extends UiPart { constructor() { super(); this.color = Color.white; this.raycastTarget = true; } get rectTransform() { return this.gameObject.transform; } }
class Image extends Graphic { constructor() { super(); this.sprite = null; this.type = 0; this.fillAmount = 1; this.fillMethod = 0; this.preserveAspect = false; } }
class Text extends Graphic { constructor() { super(); this.text = ''; this.fontSize = 14; this.alignment = 0; this.font = null; } }
class Shadow extends UiPart { } class CanvasScaler extends UiPart { } class GraphicRaycaster extends UiPart { }
class ColorBlock { constructor() { this.pressedColor = Color.white; this.disabledColor = Color.white; } $c() { const c = new ColorBlock(); c.pressedColor = this.pressedColor; c.disabledColor = this.disabledColor; return c; } }
class Button extends UiPart { constructor() { super(); const l = []; this.interactable = true; this.colors = new ColorBlock(); this.onClick = { AddListener: f => l.push(f), Invoke: () => l.slice().forEach(f => f()) }; } }
class EventSystem extends MonoBehaviour { } class InputSystemUIInputModule extends MonoBehaviour { AssignDefaultActions() { } }
class Sprite extends Obj { static Create(t) { const s = new Sprite(); s.name = t.name; return s; } } class Font extends Obj { }
const RectTransformUtility = { ScreenPointToLocalPointInRectangle(r, p, cam, out) { const w = r.world(); out.v = new Vector2((p.x / Screen.k - w.x) / w.s - r.pivot.x * w.w / w.s, (p.y / Screen.k - w.y) / w.s - r.pivot.y * w.h / w.s); return true; } };

let ctx, dpr = 1, atlas, atlasMap = {}; const tintCache = new Map(), textCache = new Map(); let hits = [];
export function setAtlas(img, map) { atlas = img; atlasMap = map; }
export function setUi(canvas, ratio) { ctx = canvas.getContext('2d'); dpr = ratio; textCache.clear(); }
const css = c => `rgb(${Math.round(c01(c.r) * 255)},${Math.round(c01(c.g) * 255)},${Math.round(c01(c.b) * 255)})`;
const quant = c => { const q = v => Math.round(c01(v) * 24) / 24; return new Color(q(c.r), q(c.g), q(c.b)); };
const remember = (map, key, make, max) => { let v = map.get(key); if (!v) { if (map.size > max) map.delete(map.keys().next().value); map.set(key, v = make()); } return v; };
function tinted(name, color) {
  const q = quant(color); return remember(tintCache, name + css(q), () => { const m = atlasMap[name], c = document.createElement('canvas'); c.width = m[2]; c.height = m[3]; const x = c.getContext('2d'); x.drawImage(atlas, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]); x.globalCompositeOperation = 'source-in'; x.fillStyle = css(q); x.fillRect(0, 0, m[2], m[3]); return c; }, 260);
}
const chamfer = (x, y, w, h, i, k) => { const a = x + i, b = y + i, c = x + w - i, d = y + h - i; ctx.beginPath(); ctx.moveTo(a + k, b); ctx.lineTo(c - k, b); ctx.lineTo(c, b + k); ctx.lineTo(c, d - k); ctx.lineTo(c - k, d); ctx.lineTo(a + k, d); ctx.lineTo(a, d - k); ctx.lineTo(a, b + k); ctx.closePath(); };
function drawImage(im, r, y, color) {
  const n = im.sprite?.name; ctx.fillStyle = ctx.strokeStyle = css(color); if (!n) { ctx.fillRect(r.x, y, r.w, r.h); return; }
  if (n === 'panel') { chamfer(r.x, y, r.w, r.h, 1.4 * r.s, 13 * r.s); ctx.fill(); return; }
  if (n === 'panel_line') { chamfer(r.x, y, r.w, r.h, 2.4 * r.s, 13 * r.s); ctx.lineWidth = 3 * r.s; ctx.stroke(); const a = ctx.globalAlpha; ctx.globalAlpha = a * .45; chamfer(r.x, y, r.w, r.h, 8 * r.s, 11 * r.s); ctx.lineWidth = 1.4 * r.s; ctx.stroke(); ctx.globalAlpha = a; return; }
  if (im.type === 2 && im.fillMethod === 0) { ctx.fillRect(r.x, y, r.w * c01(im.fillAmount), r.h); return; }
  const cx = r.x + r.w / 2, cy = y + r.h / 2, R = Math.min(r.w, r.h) / 2;
  if (im.type === 2) { if (im.fillAmount <= 0) return; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 - Math.PI * 2 * c01(im.fillAmount), true); ctx.fill(); return; }
  if (n === 'circle') { ctx.beginPath(); ctx.arc(cx, cy, R * .98, 0, 7); ctx.fill(); return; }
  if (n === 'ring') { ctx.beginPath(); ctx.arc(cx, cy, R * .94, 0, 7); ctx.lineWidth = R * .07; ctx.stroke(); return; }
  if (n === 'solid') { ctx.fillRect(r.x, y, r.w, r.h); return; }
  if (!atlasMap[n]) return; const t = tinted(n, color); if (im.preserveAspect) { const k = Math.min(r.w / t.width, r.h / t.height); ctx.drawImage(t, cx - t.width * k / 2, cy - t.height * k / 2, t.width * k, t.height * k); } else ctx.drawImage(t, r.x, y, r.w, r.h);
}
// Napisy zawijamy sami i trzymamy jako gotowe obrazki, bo rysowanie liter co klatkę obciąża telefon.
function textImage(t, w, h, color) {
  const q = quant(color), size = t.fontSize, k = Screen.k * dpr, key = [t.text, size, t.font.name, css(q), Math.round(w), t.alignment].join('|');
  return remember(textCache, key, () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = `700 ${size * k}px ${t.font.name.startsWith('Cinzel') ? 'Cinzel, Georgia, serif' : '"Alegreya Sans", system-ui, sans-serif'}`; x.font = font; const lines = []; let cur = css(q);
    for (const para of t.text.split('\n')) { let line = [], lw = 0; for (const tok of para.split(/(<color=#\w+>|<\/color>|\s+)/)) { if (!tok) continue; if (tok[0] === '<') { cur = tok[1] === '/' ? css(q) : tok.slice(7, -1); continue; } const m = x.measureText(tok).width; if (lw + m > w * k + 1 && line.length && tok.trim()) { lines.push([line, lw]); line = []; lw = 0; } if (!line.length && !tok.trim()) continue; line.push([tok, cur, m]); lw += m; } lines.push([line, lw]); }
    for (const l of lines) { const e = l[0][l[0].length - 1]; if (e && !e[0].trim()) { l[0].pop(); l[1] -= e[2]; } }
    const lh = size * k * 1.13, pad = 6 * k, mw = Math.max(1, ...lines.map(l => l[1])); c.width = Math.ceil(mw + pad * 2); c.height = Math.ceil(lh * lines.length + pad * 2); x.font = font; x.textBaseline = 'middle'; const al = [0, 1, 0, 1, 2][t.alignment];
    for (const sh of [1, 0]) lines.forEach(([line, lw], i) => { let px = pad + (mw - lw) * al / 2; const py = pad + lh * (i + .5); for (const [s, col, m] of line) { x.fillStyle = sh ? 'rgba(5,4,10,.85)' : col; x.fillText(s, px + (sh ? 2 * k : 0), py + (sh ? 3 * k : 0)); px += m; } });
    return { c, w: mw / k, h: lh * lines.length / k, pad: 6, al, top: t.alignment < 2 };
  }, 420);
}
export function drawUi(rootT) {
  const W = Screen.width, H = Screen.height, k = Screen.k, CH = H / k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); hits = [];
  const walk = (t, pr, alpha, ray) => {
    const go = t.gameObject; if (!go.activeSelf) return; const r = pr ? t.place(pr) : t.world(); let im = null, tx = null, bt = null;
    for (const c of go.comps) { if (c instanceof CanvasGroup) { alpha *= c.alpha; ray = ray && c.blocksRaycasts; } else if (c instanceof Image) im = c; else if (c instanceof Text) tx = c; else if (c instanceof Button) bt = c; }
    if (im) { if (im.raycastTarget && ray) hits.push([r.x, r.y, r.w, r.h, go]); let c = im.color; if (bt) { const m = !bt.interactable ? bt.colors.disabledColor : pressed.has(go) ? bt.colors.pressedColor : null; if (m) c = new Color(c.r * m.r, c.g * m.g, c.b * m.b, c.a * m.a); } const a = alpha * c.a; if (a > .01) { ctx.globalAlpha = Math.min(1, a); drawImage(im, r, CH - r.y - r.h, c); } }
    if (tx && tx.text && alpha * tx.color.a > .01) { const i = textImage(tx, r.w / r.s, r.h / r.s, tx.color), s = r.s, y = CH - r.y - r.h; ctx.globalAlpha = Math.min(1, alpha * tx.color.a); const x0 = r.x + (r.w - i.w * s) * i.al / 2, y0 = i.top ? y : y + (r.h - i.h * s) / 2; ctx.drawImage(i.c, x0 - i.pad * s, y0 - i.pad * s, i.c.width / (k * dpr) * s, i.c.height / (k * dpr) * s); }
    for (const c of t.kids) walk(c, r, alpha, ray);
  }; walk(rootT, null, 1, true); ctx.globalAlpha = 1;
}
// ---------- Dotyk ----------
const pointers = new Map(), pressed = new Set();
const find = (go, test) => { for (let t = go.transform; t; t = t.parent) for (const c of t.gameObject.comps) if (test(c)) return c; return null; };
function hitAt(x, y) { x /= Screen.k; y /= Screen.k; for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h[0] && x <= h[0] + h[2] && y >= h[1] && y <= h[1] + h[3] && !h[4].dead) return h[4]; } return null; }
export const pointer = {
  down(id, x, y) { const go = hitAt(x, y); if (!go) return; const e = { position: new Vector2(x, y), pointerId: id, pressEventCamera: null }, h = find(go, c => c.OnPointerDown || c instanceof Button); const p = { h, e }; pointers.set(id, p); if (!h) return; pressed.add(h.gameObject); h.OnPointerDown?.(e); },
  move(id, x, y) { const p = pointers.get(id); if (!p?.h || p.h.dead) return; p.e.position = new Vector2(x, y); p.h.OnDrag?.(p.e); },
  up(id, x, y, cancel) { const p = pointers.get(id); if (!p) return; pointers.delete(id); const h = p.h; if (!h) return; pressed.delete(h.gameObject); if (h.dead) return; h.OnPointerUp?.(p.e); if (h instanceof Button && h.interactable && !cancel && h.gameObject.active) { const go = hitAt(x, y); if (go && find(go, c => c === h)) h.onClick.Invoke(); } }
};
const keys = {}, KEYMAP = { KeyW: 'wKey', KeyA: 'aKey', KeyS: 'sKey', KeyD: 'dKey', ArrowUp: 'upArrowKey', ArrowDown: 'downArrowKey', ArrowLeft: 'leftArrowKey', ArrowRight: 'rightArrowKey', KeyJ: 'jKey', KeyK: 'kKey', KeyL: 'lKey', KeyI: 'iKey', KeyQ: 'qKey', KeyE: 'eKey', Space: 'spaceKey', Escape: 'escapeKey' };
for (const n of Object.values(KEYMAP)) keys[n] = { isPressed: false, wasPressedThisFrame: false };
export const keyboard = { set(code, on, repeat) { const k = keys[KEYMAP[code]]; if (!k) return false; if (on && !repeat && !k.isPressed) k.wasPressedThisFrame = true; k.isPressed = on; return true; }, frame() { for (const k of Object.values(keys)) k.wasPressedThisFrame = false; }, clear() { for (const k of Object.values(keys)) k.isPressed = false; } };

// ---------- Dźwięk ----------
let ac = null; const buffers = new Map();
export const audio = {
  start() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); for (const n of audio.names) if (!n.startsWith('music')) load(n); for (const s of sources) if (s.isPlaying) s.sync(); } if (ac.state === 'suspended') ac.resume().catch(() => { }); },
  pause(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => { }); }, names: []
};
const sources = [];
function load(n) { if (!buffers.has(n)) buffers.set(n, fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => { buffers.set(n, b); return b; }).catch(() => null)); return buffers.get(n); }
class AudioClip extends Obj { }
class AudioSource extends Behaviour {
  constructor() { super(); this.pitch = 1; this.v = 1; this.isPlaying = false; this.clip = null; sources.push(this); }
  get volume() { return this.v; } set volume(x) { this.v = x; if (this.g) this.g.gain.value = x; }
  PlayOneShot(c, vol) { if (!ac || ac.state !== 'running') return; const b = load(c.name); if (!(b instanceof AudioBuffer)) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = this.pitch; g.gain.value = Math.min(1, vol) * .7; s.connect(g).connect(ac.destination); s.start(); }
  Play() { this.Stop(); this.isPlaying = true; this.sync(); }
  async sync() { if (!ac || this.s || !this.clip) return; const c = this.clip, b = await load(c.name); if (!b || !this.isPlaying || this.clip !== c || this.s) return; this.g = ac.createGain(); this.g.gain.value = this.v; this.s = ac.createBufferSource(); this.s.buffer = b; this.s.loop = this.loop; this.s.connect(this.g).connect(ac.destination); this.s.start(); }
  Stop() { this.isPlaying = false; if (this.s) { this.s.stop(); this.s.disconnect(); this.s = null; } }
}
class AudioListener extends Behaviour { }

// ---------- Pozostałe klasy ----------
class ScriptableObject extends Obj { static CreateInstance(T) { return new T(); } }
class VolumeParameter { Override(v) { this.value = v?.$c ? v.$c() : v; } } const comp = (...n) => class { constructor() { for (const k of n) this[k] = new VolumeParameter(); } };
class VolumeProfile extends ScriptableObject { Add(T) { return new T(); } } class Volume extends MonoBehaviour { }
class UniversalAdditionalCameraData extends MonoBehaviour { } class UniversalRenderPipelineAsset { constructor() { this.renderScale = 1; } }
class SysRandom { constructor(seed = Date.now()) { this.s = (seed ^ 0x9E3779B9) >>> 0; for (let i = 0; i < 4; i++) this.d(); } d() { this.s = (this.s + 0x6D2B79F5) >>> 0; let t = this.s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; } }
const pipeline = new UniversalRenderPipelineAsset();
export const U = {
  Vector2, Vector3, Vector4, Quaternion, Matrix4x4, Mathf, Random, Color, Rect, Bounds, Object: Obj, Component, Behaviour, MonoBehaviour, Transform, RectTransform, GameObject, Shader, Material, MaterialPropertyBlock, Texture2D, Mesh, MeshFilter, Renderer, MeshRenderer, Camera, Light, RenderSettings, Screen, Time, Canvas, CanvasGroup, CanvasScaler, GraphicRaycaster, Graphic, Image, Text, Shadow, Button, ColorBlock, EventSystem, InputSystemUIInputModule, Sprite, Font, RectTransformUtility, AudioClip, AudioSource, AudioListener, ScriptableObject, VolumeProfile, Volume, UniversalAdditionalCameraData, UniversalRenderPipelineAsset, SysRandom,
  Bloom: comp('threshold', 'intensity', 'scatter'), Vignette: comp('intensity', 'smoothness', 'color'), ColorAdjustments: comp('postExposure', 'contrast', 'saturation'), Tonemapping: comp('mode'),
  Application: { persistentDataPath: 'krypta', targetFrameRate: 60, isMobilePlatform: matchMedia('(pointer: coarse)').matches, systemLanguage: (navigator.language || '').toLowerCase().startsWith('pl') ? 27 : 10 }, Debug: { LogWarning: m => console.warn(m) }, Keyboard: { current: keys }, GraphicsSettings: { currentRenderPipeline: pipeline },
  ColorUtility: { ToHtmlStringRGB: c => hex2(c.r) + hex2(c.g) + hex2(c.b) }, CameraExtensions: { GetUniversalAdditionalCameraData: c => c.gameObject.AddComponent(UniversalAdditionalCameraData) },
  JsonUtility: { ToJson: o => JSON.stringify(o), FromJson: (T, s) => Object.assign(new T(), JSON.parse(s)) },
  Resources: { GetBuiltinResource: T => new T(), Load(T, p) { const n = p.split('/').pop(); if (T === Material) return new Material({ kind: n.slice(6).toLowerCase() }); if (T === Texture2D && !atlasMap[n] || T === AudioClip && !audio.names.includes(n)) return null; const o = new T(); o.name = n; return o; } }
};
const memory = {}, store = { get(k) { try { return localStorage.getItem(k) ?? memory[k] ?? null; } catch { return memory[k] ?? null; } }, set(k, v) { memory[k] = v; try { localStorage.setItem(k, v); } catch { } }, del(k) { delete memory[k]; try { localStorage.removeItem(k); } catch { } } };
export const $b = {
  get: (m, k) => m.get(k), set: (m, k, v) => { m.set(k, v); return v; }, Array_Clear: (a, i, n) => a.fill(0, i, i + n), Array_FindAll: (a, f) => a.filter(f), Array_Resize: (r, n, d) => { const a = r.v ? r.v.slice(0, n) : []; while (a.length < n) a.push(d()); r.v = a; },
  Convert_ToInt32: (s, b) => parseInt(s, b), Dictionary_Clear: m => m.clear(), Dictionary_TryGetValue: (m, k, o) => { const h = m.has(k); o.v = h ? m.get(k) : null; return h; }, Environment_TickCount: () => Date.now() & 0x7fffffff, Exception_Message: e => String(e),
  File_Delete: p => store.del(p), File_Exists: p => store.get(p) != null, File_Move: (a, b) => { store.set(b, store.get(a)); store.del(a); }, File_ReadAllText: p => store.get(p), File_WriteAllText: (p, t) => store.set(p, t), Path_Combine: (a, b) => a + '/' + b,
  HashSet_Add: (s, x) => { const h = s.has(x); s.add(x); return !h; }, HashSet_Clear: s => s.clear(), Int32_ToString: (n, f) => f ? String(n).padStart(f.length, '0') : String(n), Single_ToString: (n, f) => String(Math.round(n * 10) / 10),
  List_Add: (l, x) => { l.push(x); }, List_AddRange: (l, x) => { l.push(...x); }, List_Clear: l => { l.length = 0; }, List_Contains: (l, x) => l.includes(x), List_Exists: (l, f) => l.some(f), List_Find: (l, f) => l.find(f) ?? null, List_FindAll: (l, f) => l.filter(f), List_IndexOf: (l, x) => l.indexOf(x),
  List_Remove: (l, x) => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); return i >= 0; }, List_RemoveAll: (l, f) => { for (let i = l.length - 1; i >= 0; i--) if (f(l[i])) l.splice(i, 1); }, List_RemoveAt: (l, i) => { l.splice(i, 1); },
  Queue_Clear: q => { q.length = 0; }, Queue_Dequeue: q => q.shift(), Queue_Enqueue: (q, x) => { q.push(x); }, Stack_Pop: s => s.pop(), Stack_Push: (s, x) => { s.push(x); },
  Random_Next: (r, a, b) => b === undefined ? Math.floor(r.d() * a) : a + Math.floor(r.d() * (b - a)), Random_NextDouble: r => r.d(), String_IsNullOrEmpty: s => !s, String_Join: (s, l) => l.join(s), String_IndexOf: (s, x) => s.indexOf(x), String_Substring: (s, i, n) => n === undefined ? s.slice(i) : s.slice(i, i + n), String_Replace: (s, a, b) => s.split(a).join(b), String_StartsWith: (s, a) => s.startsWith(a), String_ToLower: s => s.toLowerCase()
};

// ---------- Rysowanie sceny ----------
let renderer, cam3, sun3, torch3, burst3, sky3, amb3;
export function initRender(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  cam3 = new THREE.PerspectiveCamera(32, 2, 3, 70); scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0, 27, 52);
  sun3 = new THREE.DirectionalLight(0xffffff, 3); sun3.castShadow = true; sun3.shadow.mapSize.set(1024, 1024); Object.assign(sun3.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 55 }); sun3.shadow.bias = -.0015; sun3.shadow.normalBias = .04; sun3.shadow.intensity = .75;
  torch3 = new THREE.PointLight(0xffffff, 1, 8.5, 2); burst3 = new THREE.PointLight(0xffffff, 0, 7, 2); sky3 = new THREE.HemisphereLight(0, 0, Math.PI * .8); amb3 = new THREE.AmbientLight(0, Math.PI * .3); scene.add(sun3, sun3.target, torch3, burst3, sky3, amb3);
}
const flip = (o, v) => o.position.set(v.x, v.y, -v.z);
export function render(game, w, h) {
  const root = game.gameObject.transform.o; if (root.parent !== stage) stage.add(root);
  const rig = game.Cam, c = rig.Cam, t = c.transform, p = t.position, f = t.forward, u = t.up, R = RenderSettings;
  const want = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][game_quality()]); if (renderer.getPixelRatio() !== want || renderer.sizeKey !== w + 'x' + h) { renderer.sizeKey = w + 'x' + h; renderer.setPixelRatio(want); renderer.setSize(w, h, false); }
  cam3.aspect = w / h; cam3.fov = c.fieldOfView; cam3.near = c.nearClipPlane; cam3.updateProjectionMatrix(); flip(cam3, p); cam3.up.set(u.x, u.y, -u.z); cam3.lookAt(p.x + f.x, p.y + f.y, -(p.z + f.z));
  const light = (l, s) => { setLin(l.color, s.color); l.intensity = s.intensity * Math.PI; }; const sd = rig.Sun.transform.forward, tp = rig.Torch.transform.position;
  // Cień przesuwa się skokami o cały teksel, więc krawędzie nie migoczą przy ruchu.
  const g = 26 / 1024 * 8, sx = Math.round(tp.x / g) * g, sz = Math.round(-tp.z / g) * g; light(sun3, rig.Sun); sun3.target.position.set(sx, 0, sz); sun3.position.set(sx - sd.x * 26, -sd.y * 26, sz + sd.z * 26); sun3.castShadow = rig.Sun.shadows !== 0;
  light(torch3, rig.Torch); flip(torch3, tp); light(burst3, rig.Burst); flip(burst3, rig.Burst.transform.position);
  setLin(sky3.color, R.ambientSkyColor); setLin(sky3.groundColor, R.ambientGroundColor); setLin(amb3.color, R.ambientEquatorColor); setLin(scene.background, R.fogColor); setLin(scene.fog.color, R.fogColor);
  renderer.render(scene, cam3);
}
let game_quality = () => 1; export const setQuality = f => { game_quality = f; }; export const info = () => renderer.info.render;
export function update() { for (const s of scripts.slice()) if (!s.dead && s.Update && s.gameObject.active) s.Update(); flush(); }

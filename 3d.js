/* HG3D — Her Gün 1 Proje sitelerinin ortak, küçük 3D motoru ve sahneleri.
   Kullanım: <div data-3d="lokma" style="height:180px"></div> + <script src="/hergun1proje/3d.js" defer></script>
   Kütüphane yok. Yalnızca ekranda görünürken çizer, telefon zorlanırsa çözünürlüğü kendisi düşürür. */
(() => {
'use strict';
if (window.HG3D) return;
const { sin, cos, PI, min, max, abs, hypot, floor, sqrt } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, back = t => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- matris ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const trs = (p, r, s) => {   // dönüş sırası: Y · X · Z
  const [sx, sy, sz] = s.length ? s : [s, s, s], a = cos(r[0]), b = sin(r[0]), c = cos(r[1]), d = sin(r[1]), e = cos(r[2]), f = sin(r[2]);
  return new Float32Array([(c * e + d * b * f) * sx, a * f * sx, (-d * e + c * b * f) * sx, 0, (-c * f + d * b * e) * sy, a * e * sy, (d * f + c * b * e) * sy, 0, d * a * sz, -b * sz, c * a * sz, 0, p[0], p[1], p[2], 1]);
};
const norm = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const look = (e, t, u = [0, 1, 0]) => { const z = norm(sub(e, t)), x = norm(cross(u, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
const ortho = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

/* ---------- geometri ---------- */
const G = () => ({ p: [], n: [], u: [], i: [] });
const vert = (g, p, n, u) => { g.p.push(...p); g.n.push(...n); g.u.push(...(u || [-1, -1])); return g.p.length / 3 - 1; };
function rbox(w, h, d, r = .1, s = 4, all) {   // yuvarlak köşeli kutu; doku ön yüzde (all: dört yan yüzde)
  const g = G(), H = [w / 2, h / 2, d / 2]; r = min(r, ...H) * .999;
  const ax = k => { const a = []; for (let i = 0; i <= s; i++) a.push(-H[k] + r * (1 - cos(i / s * PI / 2)) * 1); for (let i = s; i >= 0; i--) a.push(H[k] - r * (1 - cos(i / s * PI / 2))); return a; };
  for (const [a, b, c, q] of [[0, 1, 2, 1], [1, 0, 2, -1], [1, 2, 0, 1], [2, 1, 0, -1], [2, 0, 1, 1], [0, 2, 1, -1]]) {
    const A = ax(a), B = ax(b), o = g.p.length / 3, n = A.length;
    for (const y of B) for (const x of A) {
      const v = [0, 0, 0]; v[a] = x; v[b] = y; v[c] = H[c] * q; const I = v.map((t, k) => clamp(t, r - H[k], H[k] - r)), N = norm(sub(v, I));
      vert(g, I.map((t, k) => t + N[k] * r), N, c === 2 && (q > 0 || all) ? [q * v[0] / w + .5, .5 - v[1] / h] : c === 0 && all ? [-q * v[2] / d + .5, .5 - v[1] / h] : null);
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = o + j * n + i; g.i.push(k, k + 1, k + n + 1, k, k + n + 1, k + n); }
  }
  return g;
}
function lathe(pr, seg = 40, top) {   // profil [[yarıçap, y], …] y ekseni çevresinde; top: üst yüzey dokusu
  const g = G(), R = max(...pr.map(p => p[0])), fl = []; for (let j = 0; j < pr.length - 1; j++) { const a = pr[j], b = pr[j + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; fl.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); }
  const nm = (j, k) => { const a = fl[j], b = fl[k]; if (!b || a[0] * b[0] + a[1] * b[1] < .72) return a; const l = hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
  for (let j = 0; j < fl.length; j++) {
    const o = g.p.length / 3; for (const [q, k] of [[j, j - 1], [j + 1, j + 1]]) { const n = nm(j, k); for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = cos(t), s = sin(t); vert(g, [pr[q][0] * c, pr[q][1], pr[q][0] * s], [n[0] * c, n[1], n[0] * s], top && abs(fl[j][1]) > .95 ? [pr[q][0] * c / R / 2 + .5, pr[q][0] * s / R / 2 + .5] : null); } }
    for (let i = 0; i < seg; i++) { const a = o + i, b = a + seg + 1; g.i.push(a, b, b + 1, a, b + 1, a + 1); }
  }
  return g;
}
const arc = (r, a, b, n = 12, x = 0, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [max(0, x + cos(t) * r), y + sin(t) * r]; });
const sphere = (r, n = 18) => lathe(arc(r, -PI / 2, PI / 2, n), n * 2);
const cyl = (r, h, b = .03, seg = 40, top) => { b = min(b, r, h / 2); return lathe([[0, -h / 2], ...arc(b, -PI / 2, 0, 4, r - b, b - h / 2), ...arc(b, 0, PI / 2, 4, r - b, h / 2 - b), [0, h / 2]], seg, top); };
function tube(P, r, closed, m = 10) {   // eğri boyunca boru
  const g = G(), n = P.length; let N = null; const D = i => norm(sub(P[closed ? (i + 1) % n : min(n - 1, i + 1)], P[closed ? (i + n - 1) % n : max(0, i - 1)]));
  for (let i = 0; i < n + (closed ? 1 : 0); i++) {
    const k = i % n, t = D(k); if (!N) N = norm(cross(t, abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); else { const q = dot(N, t); N = norm(sub(N, t.map(v => v * q))); } const B = cross(t, N), R = typeof r === 'function' ? r(i / (n - 1)) : r;
    for (let j = 0; j <= m; j++) { const a = j / m * TAU, v = N.map((x, z) => x * cos(a) + B[z] * sin(a)); vert(g, P[k].map((x, z) => x + v[z] * R), v); }
  }
  const L = n - (closed ? 0 : 1); for (let i = 0; i < L; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; g.i.push(a, a + 1, b + 1, a, b + 1, b); }
  return g;
}
const ringPts = (R, n = 56) => Array.from({ length: n }, (_, i) => [cos(i / n * TAU) * R, sin(i / n * TAU) * R, 0]);
function ears(P) {   // basit çokgeni üçgenlere böler
  const I = P.map((_, i) => i), T = [], A = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 4000;
  while (I.length > 3 && guard--) { let hit = 0; for (let k = 0; k < I.length; k++) { const a = I[(k + I.length - 1) % I.length], b = I[k], c = I[(k + 1) % I.length]; if (A(P[a], P[b], P[c]) <= 1e-9) continue; if (I.some(q => q !== a && q !== b && q !== c && A(P[a], P[b], P[q]) >= 0 && A(P[b], P[c], P[q]) >= 0 && A(P[c], P[a], P[q]) >= 0)) continue; T.push(a, b, c); I.splice(k, 1); hit = 1; break; } if (!hit) I.splice(0, 1); }
  if (I.length === 3) T.push(...I); return T;
}
function extrude(P, d = .2, b = .04) {   // düz şekle kalınlık ve yumuşak kenar verir
  let ar = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (ar < 0) P = [...P].reverse();
  const g = G(), n = P.length, E = P.map((p, i) => { const q = P[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; });
  const mv = P.map((_, i) => { const a = E[(i + n - 1) % n], c = E[i], k = max(.35, 1 + a[0] * c[0] + a[1] * c[1]); return [(a[0] + c[0]) / k, (a[1] + c[1]) / k]; });
  const st = []; for (let k = 0; k <= 4; k++) { const a = -PI / 2 + k / 4 * PI / 2; st.push([b * (cos(a) - 1), -d / 2 + b + b * sin(a), cos(a), sin(a)]); } for (let k = 0; k <= 4; k++) { const a = k / 4 * PI / 2; st.push([b * (cos(a) - 1), d / 2 - b + b * sin(a), cos(a), sin(a)]); }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, sm = (a, c) => a[0] * c[0] + a[1] * c[1] > .75 ? norm([a[0] + c[0], a[1] + c[1], 0]) : [a[0], a[1], 0], n0 = sm(E[i], E[(i + n - 1) % n]), n1 = sm(E[i], E[j]), o = g.p.length / 3;
    for (const [q, z, c, s] of st) { vert(g, [P[i][0] + mv[i][0] * q, P[i][1] + mv[i][1] * q, z], [n0[0] * c, n0[1] * c, s]); vert(g, [P[j][0] + mv[j][0] * q, P[j][1] + mv[j][1] * q, z], [n1[0] * c, n1[1] * c, s]); }
    for (let k = 0; k < st.length - 1; k++) { const a = o + k * 2; g.i.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  const C = P.map((p, i) => [p[0] - mv[i][0] * b, p[1] - mv[i][1] * b]), T = ears(C);
  for (const s of [1, -1]) { const o = g.p.length / 3; C.forEach(p => vert(g, [p[0], p[1], s * d / 2], [0, 0, s])); for (let k = 0; k < T.length; k += 3) g.i.push(o + T[k], o + T[k + (s > 0 ? 1 : 2)], o + T[k + (s > 0 ? 2 : 1)]); }
  return g;
}
const bez = (P, n = 10) => { const o = []; for (let k = 0; k + 3 < P.length; k += 3) for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t; o.push([0, 1].map(z => u * u * u * P[k][z] + 3 * u * u * t * P[k + 1][z] + 3 * u * t * t * P[k + 2][z] + t * t * t * P[k + 3][z])); } return o; };
const HEART = bez([[0, -.9], [-.35, -.55], [-1, -.2], [-1, .28], [-1, .78], [-.35, .95], [0, .5], [.35, .95], [1, .78], [1, .28], [1, -.2], [.35, -.55], [0, -.9]]);
const LEAF = bez([[0, 0], [.42, .22], [.42, .8], [0, 1.2], [-.42, .8], [-.42, .22], [0, 0]]);
const CHECK = [[-.62, .06], [-.4, .28], [-.14, .02], [.44, .6], [.66, .38], [-.14, -.42]];

/* ---------- sahne ağacı ---------- */
const lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => (v / 255) ** 2.2); };
/* malzeme: c renk, m metal, r pürüz, e ışıma, o saydamlık, t doku */
const node = (g, c, o = {}) => { const { p = [0, 0, 0], r = [0, 0, 0], s = 1, k = [], ...m } = o; return { g, c: c && lin(c), p, r, s, k, on: true, m: 0, q: .42, e: 0, o: 1, t: null, ...m }; };
const grp = (k, o) => node(null, null, { ...o, k });
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = { c, dirty: true, redraw(f) { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); (f || draw)(x, w, h); t.dirty = true; } }; t.redraw(); return t; }
const letter = (ch, fg, font = '800 170px "Baloo 2","Fredoka",system-ui,sans-serif', dy = 10) => tex(256, 256, x => { x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 128, 128 + dy); });
const icon = src => { const t = tex(128, 128, () => { }), i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { t.redraw(x => x.drawImage(i, 0, 0, 128, 128)); t.ok = 1; }; i.src = src; return t; };

/* ---------- çizici ---------- */
const VS = `#version 300 es
in vec3 aP,aN;in vec2 aU;uniform mat4 uM,uV,uS;uniform mat3 uN;out vec3 vW,vN;out vec2 vU;out vec3 vS;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=uN*aN;vU=aU;vec4 s=uS*w;vS=s.xyz*.5+.5;gl_Position=uV*w;}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vW,vN;in vec2 vU;in vec3 vS;uniform vec3 uC,uCam,uL,uKey,uSky,uGnd,uRim;uniform vec4 uP;uniform float uT,uFl,uSh;uniform sampler2D uTx;uniform sampler2DShadow uSm;out vec4 O;
float shade(float w){if(uSh<.5)return 1.;vec3 s=vS;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;float a=0.;for(int i=0;i<8;i++){float t=float(i)*2.4,r=sqrt((float(i)+.5)/8.)*w;a+=texture(uSm,vec3(s.xy+vec2(cos(t),sin(t))*r,s.z-.0022));}return a/8.;}
vec3 studio(vec3 R,float q){float w=.05+q*.6,k=1.-q*.75;vec3 c=mix(uGnd*.7,uSky*1.15,smoothstep(-.5-w,.7+w,R.y));
c+=1.9*k*smoothstep(.72-w*.6,.72+w*.6,R.y);c+=1.3*k*smoothstep(.16+w,0.,abs(R.x-.66))*smoothstep(-.55,.1,R.y);c+=uRim*1.3*k*smoothstep(.22+w,0.,abs(R.x+.74))*smoothstep(-.7,.2,R.y);return c;}
void main(){
 if(uFl>.5){float d=length(vU-.5)*2.,f=smoothstep(1.,.25,d);O=vec4(uC*uP.w,1.)*(1.-shade(.02))*f*uP.w;O=vec4(uC,1.)*O.a;return;}
 vec3 N=normalize(vN),V=normalize(uCam-vW),b=uC;if(dot(N,V)<0.&&!gl_FrontFacing)N=-N;
 if(uT>.5&&vU.x>=0.){vec4 t=texture(uTx,vU);b=mix(b,pow(t.rgb/max(t.a,.001),vec3(2.2)),t.a);}
 float m=uP.x,q=uP.y,nl=max(dot(N,uL),0.),nv=max(dot(N,V),0.),sh=shade(.008);vec3 F0=mix(vec3(.045),b,m),F=F0+(max(vec3(1.-q),F0)-F0)*pow(1.-nv,5.);
 vec3 H=normalize(uL+V);float a=q*q,a2=a*a+.0008,nh=max(dot(N,H),0.),d=nh*nh*(a2-1.)+1.,sp=min(a2/(3.14*d*d)*.25,9.);
 vec3 c=b*(1.-m)*(mix(uGnd,uSky,N.y*.5+.5)*.8+uKey*nl*sh)+studio(reflect(-V,N),q)*F+sp*F*uKey*nl*sh*2.2;
 c+=uRim*pow(1.-nv,3.)*.45*(.35+.65*max(N.y,0.))+b*uP.z;
 c*=.78;float lu=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(lu),c,1.12),0.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float al=uP.w;if(al<1.)al=clamp(al+pow(1.-nv,3.)*.6+sp*.2,0.,1.);
 O=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*al,al);
}`;
const DVS = `#version 300 es
in vec3 aP;uniform mat4 uM,uS;void main(){gl_Position=uS*uM*vec4(aP,1.);}`, DFS = `#version 300 es
precision mediump float;void main(){}`;

class Stage {
  constructor(key) {
    this.key = key; const cv = this.cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;opacity:0;transition:opacity .6s;cursor:grab';
    const gl = this.gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'default' }); if (!gl) throw 0;
    this.pr = this.prog(VS, FS); this.dp = this.prog(DVS, DFS); this.geo = new Map(); this.fresh = true; this.dpr = min(devicePixelRatio || 1, matchMedia("(pointer:coarse)").matches ? 1.6 : 2); this.sh = 1; this.t = 0; this.spin = 0; this.vs = 0; this.tilt = 0; this.px = this.py = 0; this.hop = 9; this.n = this.sum = 0; this.vis = false;
    const S = this.sm = 1024; this.st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.st); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.st, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.quad = { p: [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 0, 1, 0, 1, 1, 0, 1], i: [0, 2, 1, 0, 3, 2] };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; cv.style.opacity = 0; });
    let d = null; cv.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, m: 0 }; this.held = true; cv.style.cursor = 'grabbing'; });
    addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); this.px = clamp((e.clientX - r.left - r.width / 2) / innerWidth * 2, -1, 1); this.py = clamp((e.clientY - r.top - r.height / 2) / innerHeight * 2, -1, 1); this.mx = e.clientX - r.left; this.my = e.clientY - r.top; this.over = e.pointerType === 'mouse' && this.mx >= 0 && this.my >= 0 && this.mx <= r.width && this.my <= r.height; if (!d) return; const dx = e.clientX - d.x; d.x = e.clientX; d.m += abs(dx) + abs(e.clientY - d.y); d.y = e.clientY; this.vs = dx * .012 / .016; this.spin += dx * .012; }, { passive: true });
    const up = e => { if (!d) return; const tap = d.m < 8 && e.type === 'pointerup'; d = null; this.held = false; cv.style.cursor = 'grab'; if (tap) { const r = cv.getBoundingClientRect(); if (!this.sc.tap?.(e.clientX - r.left, e.clientY - r.top)) this.hop = 0; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    this.sc = SCENES[key](this); this.sc.root.k = this.sc.root.k.filter(Boolean);
    new IntersectionObserver(r => { this.vis = r[r.length - 1].isIntersecting; if (this.vis) wake(); }, { rootMargin: '40px' }).observe(cv); new ResizeObserver(() => { this.fresh = true; if (STILL) this.draw(0); }).observe(cv);
  }
  prog(v, f) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('HG3D', gl.getShaderInfoLog(o)); } gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aN'); gl.bindAttribLocation(p, 2, 'aU'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; }
  buf(g) { let b = this.geo.get(g); if (b) return b; const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); [[g.p, 3], [g.n, 3], [g.u, 2]].forEach(([a, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.STATIC_DRAW); this.geo.set(g, b = { v, n: g.i.length }); return b; }
  bindTex(t) { const gl = this.gl; if (!t.h) { t.h = gl.createTexture(); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.h); if (t.dirty) { t.dirty = false; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } }
  project(p) { const v = this.V, w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]; return [((v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12]) / w + 1) / 2 * this.w, (1 - (v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13]) / w) / 2 * this.h, w]; }
  draw(dt) {
    const gl = this.gl, s = this.sc, cv = this.cv; if (this.lost) return;
    if (this.fresh) { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; this.fresh = false; this.w = w; this.h = h; cv.width = Math.round(w * this.dpr); cv.height = Math.round(h * this.dpr); }
    this.t += dt; this.hop += dt; if (!this.held) { this.spin += this.vs * dt; this.vs *= Math.exp(-2.6 * dt); if (!s.free) this.spin += (Math.round(this.spin / TAU) * TAU - this.spin) * (1 - Math.exp(-1.1 * dt)); }
    s.tick?.(this.t, dt);
    const fov = s.fov || .5, asp = this.w / this.h, tall = s.size || 2.6, wide = s.wide || tall, D = max(tall / 2 / Math.tan(fov / 2), wide / 2 / Math.tan(fov / 2) / asp), el = (s.el ?? .22) + this.py * .06, az = this.px * .14, T = s.at || [0, 0, 0], E = [T[0] + sin(az) * cos(el) * D, T[1] + sin(el) * D, T[2] + cos(az) * cos(el) * D];
    this.V = mul(persp(fov, asp, D * .2, D * 3), look(E, T)); const L = norm(s.light || [-.45, .9, .6]), R = s.shr || max(tall, wide) * .62, SV = mul(ortho(R, .1, R * 5), look([T[0] + L[0] * R * 2.5, T[1] + L[1] * R * 2.5, T[2] + L[2] * R * 2.5], T));
    const op = [], al = [], walk = (n, m) => { if (!n.on) return; const w = m ? mul(m, trs(n.p, n.r, n.s)) : trs(n.p, n.r, n.s); n.w = w; if (n.g) (n.o < 1 ? al : op).push(n); for (const k of n.k) walk(k, w); }; walk(s.root, null);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
    if (this.sh) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.sm, this.sm); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.dp.p); gl.uniformMatrix4fv(this.dp.u.uS, false, SV); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); for (const n of op) if (!n.ns) { const b = this.buf(n.g); gl.bindVertexArray(b.v); gl.uniformMatrix4fv(this.dp.u.uM, false, n.w); gl.drawElements(gl.TRIANGLES, n.cut ? floor(b.n * n.cut / 3) * 3 : b.n, gl.UNSIGNED_INT, 0); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const { p, u } = this.pr; gl.useProgram(p); gl.uniformMatrix4fv(u.uV, false, this.V); gl.uniformMatrix4fv(u.uS, false, SV); gl.uniform3fv(u.uCam, E); gl.uniform3fv(u.uL, L);
    const k = s.key ?? 1.9; gl.uniform3f(u.uKey, k, k * .95, k * .87); gl.uniform3fv(u.uSky, lin(s.sky || '#dfe6ff')); gl.uniform3fv(u.uGnd, lin(s.gnd || '#8d7f96')); gl.uniform3fv(u.uRim, lin(s.rim || '#ffffff')); gl.uniform1f(u.uSh, this.sh); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.st); gl.uniform1i(u.uSm, 1); gl.uniform1i(u.uTx, 0); this.bindTex(this.none ||= tex(2, 2, () => { })); gl.uniform1f(u.uFl, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const one = n => { const b = this.buf(n.g), m = n.w; gl.bindVertexArray(b.v); gl.uniformMatrix4fv(u.uM, false, m); const X = [m[0], m[1], m[2]], Y = [m[4], m[5], m[6]], Z = [m[8], m[9], m[10]]; gl.uniformMatrix3fv(u.uN, false, new Float32Array([...cross(Y, Z), ...cross(Z, X), ...cross(X, Y)])); gl.uniform3fv(u.uC, n.c); gl.uniform4f(u.uP, n.m, n.q, n.e, n.o); gl.uniform1f(u.uT, n.t ? 1 : 0); if (n.t) this.bindTex(n.t); gl.drawElements(gl.TRIANGLES, n.cut ? floor(b.n * n.cut / 3) * 3 : b.n, gl.UNSIGNED_INT, 0); };
    op.forEach(one);
    if (s.floor !== undefined && this.sh) { gl.depthMask(false); const f = { g: this.quad, c: lin(s.shc || '#000000'), m: 0, q: 1, e: 0, o: s.sho ?? .38, t: null, w: trs([T[0], s.floor, T[2]], [0, 0, 0], R * .98) }; gl.uniform1f(u.uFl, 1); one(f); gl.uniform1f(u.uFl, 0); gl.depthMask(true); }
    gl.depthMask(false); gl.enable(gl.CULL_FACE); for (const n of al) { gl.cullFace(gl.FRONT); one(n); gl.cullFace(gl.BACK); one(n); } gl.disable(gl.CULL_FACE); gl.depthMask(true); s.after?.();
    if (!this.shown) { this.shown = true; cv.style.opacity = 1; }
    cv.parentNode?.classList.add('hazir3d');
  }
  gov(dt) { if (dt > .2 || this.end) return; this.sum += dt; if (++this.n < 45) return; const f = this.n / this.sum; this.n = this.sum = 0; if (this.prev && f < this.prev * 1.06) { this.end = 1; return; } this.prev = 0; if (f < 42) { this.prev = f; if (this.dpr > 1) this.dpr = max(1, this.dpr - .5); else if (this.sh) this.sh = 0; else this.end = 1; this.fresh = true; } }
}

/* ---------- döngü ve yerleştirme ---------- */
const stages = new Map(); let raf = 0, last = 0;
function wake() { if (!raf && !STILL) { last = 0; raf = requestAnimationFrame(loop); } }
function loop(t) {
  raf = 0; if (document.hidden) return; const ms = t - last; if (last && ms < 11) { raf = requestAnimationFrame(loop); return; }   // 120 Hz ekranda da ~60 kare yeter
  const dt = last ? ms / 1000 : .016; last = t; let any = 0; for (const s of stages.values()) if (s.vis && s.cv.isConnected) { any = 1; s.draw(min(.05, dt)); s.gov(dt); } if (any) raf = requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
let bad = false;
function mount() {
  if (bad) return; const by = new Map(); document.querySelectorAll('[data-3d]').forEach(e => { if (SCENES[e.dataset['3d']] && (e.offsetWidth || !by.has(e.dataset['3d']))) by.set(e.dataset['3d'], e); });
  for (const [k, e] of by) { let s = stages.get(k); if (!s) { if (!e.offsetWidth) continue; try { s = new Stage(k); } catch (x) { if (x) console.warn('HG3D', x); bad = true; document.querySelectorAll('[data-3d]').forEach(q => { if (!q.children.length) q.style.display = 'none'; }); return; } stages.set(k, s); } if (s.cv.parentNode !== e) { e.appendChild(s.cv); s.fresh = true; } if (STILL) setTimeout(() => { s.t = 2; s.draw(0); }, 300); }
  wake();
}
let mt = 0; const later = () => { clearTimeout(mt); mt = setTimeout(mount, 50); };

/* ---------- SAHNELER ---------- */
const bob = (S, a = .05, v = 1.6) => sin(S.t * v) * a, jump = (S, h = .5) => S.hop < .7 ? sin(S.hop / .7 * PI) * h : 0, twirl = S => S.hop < .9 ? ease(S.hop / .9) * TAU : 0;
const SCENES = {
  /* Ana site: ortada altın madalyon, çevresinde dönen proje kutuları */
  hub(S) {
    const P = (window.PROJECTS || []).filter(p => !p.self).sort((a, b) => b.day - a.day), tg = rbox(.52, .52, .16, .13, 5), n = P.length, a = Math.ceil(n * .3), b = n - a * 2, R = [[a, 1.12, 1.3, .16], [b, .02, 1.95, -.12], [a, -1.08, 1.3, .16]], T = []; let i = 0;
    for (const [c, y, r, v] of R) for (let k = 0; k < c && i < n; k++, i++) T.push({ pr: P[i], y, r, v, a: k / c * TAU, z: 1, n: node(tg, P[i].color, { t: icon(P[i].icon), q: .3 }) });
    const face = tex(512, 512, () => { }), im = new Image(); im.onload = () => face.redraw(x => { x.beginPath(); x.arc(256, 256, 256, 0, TAU); x.clip(); x.drawImage(im, -8, -8, 528, 528); }); im.src = 'logo.webp';
    const coin = grp([node(lathe([[0, -.09], [.8, -.09], ...arc(.13, -PI / 2, PI / 2, 8, .86, 0), [.8, .09], [0, .09]], 64), '#ffb92e', { m: 1, q: .22 }), node(cyl(.79, .02, .005, 64, true), '#1a1238', { p: [0, .095, 0], t: face, q: .35 }), node(cyl(.79, .02, .005, 64, true), '#1a1238', { p: [0, -.095, 0], r: [PI, 0, 0], t: face, q: .35 })], { r: [PI / 2, 0, 0], s: 1.02 }), hold = grp([coin]);
    const rk = grp([node(lathe([[0, -.5], [.2, -.5], [.27, -.1], [.2, .3], [0, .62]].flatMap((p, i, q) => i ? [p] : [p]), 24), '#f6f1e7', { q: .3 }), node(sphere(.09, 10), '#7b5cff', { p: [0, .08, .2], q: .1 }), ...[0, 1, 2].map(k => node(extrude([[0, 0], [.26, -.22], [.26, -.4], [0, -.26]], .05, .015), '#ff5a36', { p: [cos(k / 3 * TAU) * .16, -.18, -sin(k / 3 * TAU) * .16], r: [0, k / 3 * TAU, 0] }))], { s: .55 }), fl = node(lathe([[0, -.55], [.12, -.1], [.1, 0], [0, .04]], 14), '#ffb020', { e: 2.2, p: [0, -.5, 0], ns: 1 }); rk.k.push(fl);
    const st = node(sphere(.018, 5), '#ffe08a', { e: 3, ns: 1 }), stars = Array.from({ length: 34 }, (_, i) => { const t = i * 2.4, z = -1.6 - (i % 5) * .5, r = 1.2 + (i * 37 % 100) / 38; return { ...st, k: [], p: [cos(t) * r, sin(t * 1.7) * 1.8, z], s: .5 + (i % 4) * .45, w0: i }; });
    let hot = null; const lab = document.createElement('div'); lab.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;background:#FFC53D;color:#1A1430;font:700 13px/1 "Space Grotesk",system-ui,sans-serif;padding:7px 10px;border-radius:9px;opacity:0;transition:opacity .15s;white-space:nowrap;z-index:2';
    const hit = (x, y, r) => { let q = null; for (const t of T) if (t.sx && t.pz > -.75) { const d = hypot(t.sx - x, t.sy - y); if (d < t.sr * r && (!q || t.pz > q.pz)) q = t; } return q; };
    return { root: grp([hold, rk, ...stars, ...T.map(t => t.n)]), size: 3.95, wide: 4.55, el: .2, free: 1, sky: '#b9aefc', gnd: '#3a2a72', rim: '#8f6bff', key: 2.5, shr: 2.6, light: [-.35, .7, .9],
      tap(x, y) { const t = hit(x, y, 1.15); if (!t) return false; t.pop = 0; dispatchEvent(new CustomEvent('hg3d:proje', { detail: t.pr.url })); return true; },
      tick(t, dt) {
        coin.r[2] = 0; hold.r = [0, sin(t * .5) * .42 + twirl(S), 0]; hold.p[1] = bob(S, .04, 1.1); hot = S.over && !S.held ? hit(S.mx, S.my, 1) : null; S.cv.style.cursor = hot ? 'pointer' : S.held ? 'grabbing' : 'grab';
        T.forEach((q, i) => { const g = back((t - .15 - i * .045) / .7), A = q.a + t * q.v + S.spin * (q.v > 0 ? 1 : -1) * (q.v > 0 ? .8 : -1), r = q.r * mix(.2, 1, g); q.z += ((q === hot ? 1.3 : 1) - q.z) * min(1, dt * 12); q.n.p = [sin(A) * r, q.y + sin(t * 1.3 + i) * .04, cos(A) * r]; q.n.s = max(.001, g * q.z); q.n.r = [-.06 + (q === hot ? 0 : .08 * sin(t + i)), sin(A) * .5, .05 * sin(t * .9 + i * 2)]; q.pz = cos(A); });
        const A = t * .62, y = sin(t * .9) * .55; rk.p = [sin(A) * 2.02, y + .55, cos(A) * 1.7]; rk.r = [0, A + PI / 2, 0]; rk.r = [0, A, -PI / 2 - cos(t * .9) * .25]; fl.s = [1, .7 + .3 * sin(t * 31) + .2 * sin(t * 47), 1];
        for (const s of stars) s.e = 1.2 + 2 * abs(sin(t * .8 + s.w0));
      },
      after() { const k = S.h / 3.95; for (const t of T) { const p = S.project(t.n.p); t.sx = p[0]; t.sy = p[1]; t.sr = min(k, S.w / 4.55) * .36; } if (lab.parentNode !== S.cv.parentNode && S.cv.parentNode) S.cv.parentNode.appendChild(lab); if (hot) { lab.textContent = hot.pr.name; lab.style.transform = `translate(${clamp(hot.sx - lab.offsetWidth / 2, 4, S.w - lab.offsetWidth - 4)}px,${max(2, hot.sy - hot.sr * 1.3 - 34)}px)`; } lab.style.opacity = hot ? 1 : 0; } };
  },
  /* Ana site: en çok ziyaret edilenler kürsüsü */
  podyum(S) {
    const D = JSON.parse(document.querySelector('[data-3d=podyum]').dataset.p || '[]'), h = [1, .7, .5], x = [0, -1.12, 1.12], c = ['#ffc53d', '#c9cfe4', '#d98a52'];
    const bl = D.map((d, i) => node(rbox(1.04, h[i], .95, .09), c[i], { p: [x[i], h[i] / 2, 0], m: .55, q: .34, t: tex(256, floor(256 * h[i] / 1.04), (g, w, H) => { g.fillStyle = '#1A1430'; g.font = `800 ${min(130, H * .8)}px "Bricolage Grotesque",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, w / 2, H / 2 + 6); }) })), tl = D.map((d, i) => node(rbox(.72, .72, .2, .18, 5), d.c, { t: icon(d.i), q: .28 }));
    return { root: grp([...bl, ...tl]), size: 2.35, wide: 3.7, at: [0, .85, 0], el: .2, floor: 0, sho: .5, sky: '#b9aefc', gnd: '#43327a', rim: '#8f6bff', tap(px, py) { let b = -1, m = 60; tl.forEach((n, i) => { const p = S.project(n.p), d = hypot(p[0] - px, p[1] - py); if (d < m) { m = d; b = i; } }); if (b < 0) return false; dispatchEvent(new CustomEvent('hg3d:proje', { detail: D[b].u })); return true; },
      tick(t) { bl.forEach((n, i) => { const g = back((t - .1 - (2 - i) * .16) / .6); n.s = [1, max(.01, g), 1]; n.p[1] = h[i] / 2 * g; tl[i].p = [x[i], h[i] * g + .46 + abs(sin(t * 1.7 + i * 1.3)) * .1, 0]; tl[i].s = max(.01, back((t - .4 - (2 - i) * .16) / .6)); tl[i].r = [0, sin(t * .9 + i * 2) * .4 + S.spin, 0]; }); } };
  },
  /* Gün 1: telefon toprağa dönüşür, içinden filiz çıkar */
  detoks(S) {
    const scr = tex(256, 512, x => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0f3d2c'); g.addColorStop(1, '#0a2219'); x.fillStyle = g; x.beginPath(); x.roundRect(16, 16, 224, 480, 30); x.fill(); x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(128, 190, 46, 0, TAU); x.fill(); x.fillStyle = '#0f3a2a'; x.beginPath(); x.arc(150, 176, 42, 0, TAU); x.fill(); x.fillStyle = '#bfe9d2'; x.font = '700 40px system-ui'; x.textAlign = 'center'; x.fillText('Zzz', 128, 330); });
    const lf = extrude(LEAF, .07, .03), L = [[.02, 1, -.75, '#2fae6b'], [.02, .95, .75, '#3cc47c'], [.2, .8, -.3, '#59d892'], [.24, .7, .35, '#1f9258']].map(([y, s, r, c]) => node(lf, c, { p: [0, .62 + y, 0], s: s * .62, r: [0, 0, r], q: .35, a: r })), ph = grp([node(rbox(.95, 1.75, .2, .15, 5), '#17352a', { t: scr, q: .16, p: [0, -.28, 0] }), node(tube([[0, .5, 0], [.02, .7, 0], [0, .9, 0]], .045), '#2a9a5e'), ...L]);
    return { root: ph, size: 2.75, at: [0, .12, 0], el: .1, floor: -1.18, rim: '#8dffc4', sho: .28, tick(t) { ph.r = [0, -.45 + sin(t * .6) * .22 + S.spin + twirl(S), 0]; ph.p[1] = jump(S, .25); L.forEach((l, i) => { const g = back((t - .3 - i * .18) / .8); l.s = max(.01, g * [.72, .68, .55, .48][i]); l.r[2] = l.a + sin(t * 1.4 + i) * .08; }); } };
  },
  /* Gün 2: basamakları zıplayarak çıkan küçük kahraman */
  cesaret(S) {
    const C = ['#f6c9a4', '#f0a878', '#e5854f', '#d9652f'], b = C.map((c, i) => node(rbox(.62, .3 + i * .3, .8, .08), c, { p: [-1.05 + i * .7, (.3 + i * .3) / 2 - .85, 0], q: .5 })), eye = sphere(.045, 8), B = grp([node(sphere(.27, 20), '#ffce54', { q: .28 }), node(eye, '#2b1a10', { p: [-.09, .05, .245], q: .1 }), node(eye, '#2b1a10', { p: [.09, .05, .245], q: .1 }), node(tube([[-.07, -.07, .255], [0, -.105, .262], [.07, -.07, .255]], .016, false, 6), '#2b1a10')]), R = grp([...b, B]), fl = grp([node(cyl(.022, .8, .01, 10), '#5b3a26', { p: [0, .4, 0] }), node(extrude([[0, .78], [.42, .64], [0, .5]], .04, .012), '#e8453c')], { p: [1.2, .33, -.2] }); R.k.push(fl);
    return { root: R, size: 2.8, wide: 3.5, at: [.06, .06, 0], el: .24, floor: -.86, rim: '#ffd9b0', sho: .26, tick(t) { R.r[1] = -.32 + sin(t * .5) * .12 + S.spin; const c = (t * .85) % 6, i = min(3, floor(c)), f = c - floor(c), n = c < 3 ? i + 1 : i, X = k => -1.05 + k * .7, Y = k => -.85 + .3 + k * .3 + .26, q = c < 3 ? ease(clamp((f - .25) / .6)) : 0, end = c > 5 ? ease(c - 5) : 0; let x = mix(X(i), X(n), q), y = mix(Y(i), Y(n), q) + sin(q * PI) * .42; if (c >= 3 && c < 5) y += abs(sin(c * 5)) * .22; if (end) { x = mix(X(3), X(0), end); y = mix(Y(3), Y(0), end) + sin(end * PI) * .6; } const sq = c < 3 && f < .25 ? sin(f * 4 * PI) * .14 : 0; B.p = [x, y - sq * .2, .05]; B.s = [1 + sq * .6, 1 - sq, 1 + sq * .6]; B.r = [0, .3, end ? end * TAU : -q * .3]; fl.r[1] = sin(t * 3) * .2; } };
  },
  /* Gün 3: harf küpleri */
  lokma(S) {
    const g = rbox(.86, .86, .86, .17, 5, true), f = '800 170px Sora,"Baloo 2",system-ui,sans-serif', mk = (c, h, fg) => grp([node(g, c, { q: .3, t: letter(h, fg, f) })]), A = mk('#5b3df5', 'A', '#ffffff'), B = mk('#ffc83a', 'b', '#2a1a78'), C = mk('#ffffff', '?', '#5b3df5'), R = grp([A, B, C]);
    return { root: R, size: 2.5, at: [0, .02, 0], el: .26, floor: -.93, rim: '#cdbfff', sho: .25, tick(t) { R.r[1] = sin(t * .45) * .25 + S.spin; const I = (i, d) => { const k = clamp((t - d) / .6); return 1.9 * (1 - ease(k)) + (k >= 1 ? 0 : 0); }; A.p = [-.5, -.5 + I(0, .1), 0]; A.r[1] = .28; B.p = [.48, -.5 + I(1, .3), .1]; B.r[1] = -.24; const j = jump(S, .5), l = (t % 5), h = l > 4 ? sin((l - 4) * PI) * .35 : 0; C.p = [0, .37 + I(2, .5) + j + h, .04]; C.r = [0, .12 + (l > 4 ? ease(l - 4) * PI / 2 : 0) + twirl(S), 0]; } };
  },
  /* Gün 4: dambıl */
  formda(S) {
    const w = (r, h, c, y) => node(cyl(r, h, .07, 44), c, { p: [0, y, 0], q: .32 }), D = grp([node(cyl(.1, 2.1, .03, 24), '#dfe5f2', { m: 1, q: .22 }), node(cyl(.125, .7, .05, 24), '#1b2a52', { q: .7 }), ...[1, -1].flatMap(s => [w(.62, .26, '#2563ff', s * .62), w(.5, .2, '#ff6b4a', s * .87), w(.17, .12, '#ffd34d', s * 1.04)])]), H = grp([D]);
    return { root: H, size: 2.1, wide: 2.7, el: .2, floor: -.86, rim: '#9fc0ff', sho: .28, tick(t) { const c = (t % 4) / 4, l = sin(c * TAU) * .16; H.p[1] = l + jump(S, .4); H.r = [0, .55 + sin(t * .5) * .3 + S.spin, 0]; D.r = [t * .9, 0, PI / 2 - .3 + sin(c * TAU + 1) * .13 + twirl(S)]; } };
  },
  /* Gün 6: kronometre */
  zaman(S) {
    const f = tex(512, 512, x => { x.fillStyle = '#fff4f6'; x.beginPath(); x.arc(256, 256, 256, 0, TAU); x.fill(); x.translate(256, 256); for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * TAU / 60); x.fillStyle = i % 5 ? '#c9a9b0' : '#2a0d15'; x.fillRect(-(i % 5 ? 2 : 5), -236, i % 5 ? 4 : 10, i % 5 ? 20 : 38); x.restore(); } x.fillStyle = '#2a0d15'; x.font = '800 62px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; [['60', 0, -160], ['15', 160, 4], ['30', 0, 166], ['45', -160, 4]].forEach(a => x.fillText(...a)); });
    const hand = grp([node(rbox(.045, .78, .04, .018), '#ff2d5f', { p: [0, .26, 0], q: .25, e: .25 }), node(cyl(.075, .06, .02, 20), '#2a0d15', { r: [PI / 2, 0, 0] })], { p: [0, 0, .24] }), W = grp([node(lathe([[0, -.2], [.86, -.2], ...arc(.2, -PI / 2, PI / 2, 10, .86, 0), [.86, .2], [.84, .14], [0, .14]], 64), '#ff2d5f', { r: [PI / 2, 0, 0], q: .2, m: .25 }), node(cyl(.86, .02, .004, 64, true), '#fff4f6', { r: [PI / 2, 0, 0], p: [0, 0, .16], t: f, q: .5 }), hand, node(cyl(.12, .2, .03, 20), '#ffd0da', { p: [0, 1.12, 0], m: 1, q: .2 }), node(cyl(.2, .13, .04, 28), '#ff2d5f', { p: [0, 1.27, 0], q: .22 }), node(cyl(.1, .14, .03, 18), '#ffd0da', { p: [.76, .82, 0], r: [0, 0, -.76], m: 1, q: .2 })]); W.k[1].r = [PI / 2, 0, 0];
    return { root: W, size: 2.75, at: [0, .13, 0], el: .06, rim: '#ff7a9c', gnd: '#5a2a3a', tick(t) { W.r = [bob(S, .05, .9), sin(t * .6) * .38 + S.spin + twirl(S), 0]; W.p[1] = bob(S, .04); hand.r[2] = -t * TAU / 8; } };
  },
  /* Gün 7: hurufat; her turda tek harf değişir */
  zincir(S) {
    const W = ['KASA', 'MASA', 'MAYA', 'KAYA'], T = {}, tx = c => T[c] ||= letter(c, '#1b1712', '900 178px Fraunces,Georgia,serif', 8), g = rbox(.74, .92, .5, .07), g2 = rbox(.6, .1, .4, .03), B = [0, 1, 2, 3].map(i => grp([node(g, '#f4e8cf', { q: .55, t: tx(W[0][i]) }), node(g2, '#8a7f6c', { p: [0, -.5, 0], m: 1, q: .4 })], { p: [-1.23 + i * .82, 0, 0] })), R = grp(B); let cur = 0;
    return { root: R, size: 1.75, wide: 3.7, el: .24, floor: -.56, rim: '#fff0d0', gnd: '#a08a6a', sho: .3, tick(t) { const k = floor(t / 2.2) % 4, f = (t % 2.2) / 2.2, a = W[k], n = W[(k + 1) % 4]; R.r[1] = -.18 + sin(t * .5) * .16 + S.spin; B.forEach((b, i) => { const d = a[i] !== n[i], q = d ? ease((f - .55) / .4) : 0, c = q > .5 ? n[i] : a[i]; b.k[0].t = tx(c); b.k[0].c = lin(d && f > .4 ? '#e2492f' : '#f4e8cf'); b.r[0] = q * TAU; b.p[1] = sin(q * PI) * .35 + (S.hop < 1 ? max(0, sin((S.hop - i * .1) / .5 * PI)) * .3 * (S.hop > i * .1 && S.hop < i * .1 + .5) : 0); }); } };
  },
  /* Gün 8: kalem tek çizgiyle balık çizer */
  cizgi(S) {
    const N = 160, P = Array.from({ length: N }, (_, i) => { const a = PI / 2 * 0 + i / N * TAU + .8; return [(cos(a) - sin(a) ** 2 / 1.414) * 1.05 + .3, cos(a) * sin(a) * 1.15, .05 * sin(a * 3)]; }); P.push(P[0]);
    const ln = node(tube(P, .05, false, 10), '#10b896', { q: .3 }), pn = grp([node(cyl(.1, 1.1, .02, 6), '#ffc53d', { p: [0, .95, 0], q: .35 }), node(lathe([[0, 0], [.02, .03], [.1, .4], [0, .41]], 6), '#f3d9b1', { q: .7 }), node(lathe([[0, -.01], [.032, .125], [0, .13]], 8), '#12201c'), node(cyl(.103, .14, .02, 18), '#d8dde2', { p: [0, 1.52, 0], m: 1, q: .3 }), node(cyl(.1, .18, .05, 18), '#ff7a86', { p: [0, 1.66, 0], q: .6 })]), ey = node(sphere(.07, 10), '#0d2b24', { p: [.86, .18, .02], q: .2 }), R = grp([ln, pn, ey]);
    return { root: R, size: 2.9, wide: 3.3, at: [0, .42, 0], el: .12, floor: -.85, rim: '#aef5e2', sho: .2, tick(t) { R.r[1] = sin(t * .5) * .3 + S.spin; const c = t % 7, k = clamp(ease(c / 4.6), .012, 1), q = c > 6.4 ? ease((c - 6.4) / .6) : 0; ln.cut = max(.01, k * (1 - q)); const a = P[floor(k * (N - 1))]; pn.p = c > 4.6 ? [a[0], a[1] + ease((c - 4.6) / .5) * .25 * (1 - q), a[2] + .02] : [a[0], a[1], a[2] + .02]; pn.r = [.25, 0, -.5 + sin(t * 9) * .03 * (c < 4.6)]; ey.s = max(.01, back((c - 4.4) / .5) * (1 - q)); } };
  },
  /* Gün 12: kum saati */
  an(S) {
    const pr = []; for (let i = 0; i <= 26; i++) { const y = -1 + i / 13, a = abs(y); pr.push([.075 + .6 * sin(clamp((a - .03) / .97) ** .8 * PI * .56) ** 1.3, y * .82]); } const gl = lathe(pr, 40), cap = cyl(.78, .15, .06, 44), pil = cyl(.05, 1.72, .02, 14), up = node(lathe([[0, .02], [.05, .05], [.3, .26], [.5, .5], [0, .5]], 32), '#f2b84b', { q: .8, e: .12 }), dn = node(lathe([[0, 0], [.58, 0], [.46, .12], [0, .5]], 32), '#f2b84b', { q: .8, e: .12, p: [0, -.8, 0] }), st = node(cyl(.014, .8, .005, 8), '#ffd27a', { p: [0, -.38, 0], e: .5, ns: 1 });
    const H = grp([node(cap, '#c98a3a', { p: [0, .92, 0], m: .85, q: .28 }), node(cap, '#c98a3a', { p: [0, -.92, 0], m: .85, q: .28 }), ...[0, 1, 2].map(i => node(pil, '#e2ab5c', { p: [sin(i / 3 * TAU + .5) * .68, 0, cos(i / 3 * TAU + .5) * .68], m: .9, q: .25 })), up, dn, st, node(gl, '#dfe9ff', { o: .13, q: .05 })]);
    return { root: H, size: 2.55, el: .12, sky: '#ffe4c0', gnd: '#4a3560', rim: '#ffcf8a', key: 2.1, tick(t) { const L = 14, c = t % L, f = clamp(c / (L - 1.4)), tr = c > L - 1.4 ? ease((c - L + 1.4) / 1.2) : 0; up.s = [max(.02, (1 - f) ** .6), max(.02, 1 - f), max(.02, (1 - f) ** .6)]; dn.s = [mix(.35, 1, f ** .5), max(.03, f), mix(.35, 1, f ** .5)]; st.on = f < .98 && f > .005; H.r = [0, t * .25 + S.spin, tr * PI]; if (tr >= .5) { up.s = [.02, .02, .02]; } H.p[1] = bob(S, .03) + jump(S, .2); } };
  },
  /* Gün 13: kaset; makaralar ters döner */
  kaset(S) {
    const lb = tex(1024, 640, (x, w, h) => { x.fillStyle = '#f4ead2'; x.beginPath(); x.roundRect(60, 46, w - 120, 420, 34); x.fill(); [['#e8564a', 128], ['#f2a33a', 152], ['#f6cf55', 176]].forEach(([c, y]) => { x.fillStyle = c; x.fillRect(60, y, w - 120, 22); }); x.fillStyle = '#2a1a22'; x.font = '700 52px "JetBrains Mono",ui-monospace,monospace'; x.textBaseline = 'middle'; x.fillText('TERSTEN·SÖYLE', 104, 90); x.textAlign = 'right'; x.fillText('◀◀', w - 104, 90); x.fillStyle = '#1c1219'; x.beginPath(); x.roundRect(230, 232, w - 460, 184, 92); x.fill(); });
    const hub = () => grp([node(lathe([[.1, -.05], [.19, -.05], [.19, .05], [.1, .05]], 30), '#fff6e6', { r: [PI / 2, 0, 0], q: .3 }), ...[0, 1, 2, 3, 4, 5].map(i => node(rbox(.045, .09, .08, .012, 1), '#fff6e6', { p: [sin(i * PI / 3) * .085, cos(i * PI / 3) * .085, 0], r: [0, 0, -i * PI / 3] }))]), A = grp([hub()], { p: [-.44, .085, .2] }), B = grp([hub()], { p: [.44, .085, .2] }), wd = (p, r) => node(cyl(r, .03, .01, 40), '#5a3526', { r: [PI / 2, 0, 0], p, q: .4 }), w1 = wd([-.44, .085, .172], .3), w2 = wd([.44, .085, .172], .3), scw = cyl(.05, .03, .012, 14), K = grp([node(rbox(2.4, 1.5, .32, .12, 5), '#3a2430', { t: lb, q: .34 }), node(extrude([[-.85, -.75], [-.72, -.46], [.72, -.46], [.85, -.75]], .42, .03), '#2b1a24', { q: .4 }), w1, w2, A, B, ...[[-1.08, .63], [1.08, .63], [-1.08, -.63], [1.08, -.63]].map(p => node(scw, '#cbb9a8', { p: [...p, .16], r: [PI / 2, 0, 0], m: 1, q: .3 }))]);
    return { root: K, size: 1.95, wide: 2.75, el: .1, rim: '#ff8f7a', gnd: '#4a2a3a', tick(t, dt) { const on = document.querySelector('#cas')?.className || '', v = /rev/.test(on) ? -7 : /fwd/.test(on) ? 3 : /recg/.test(on) ? 2.4 : .35; this.a = (this.a || 0) + dt * v; A.r[2] = B.r[2] = this.a; const q = .5 + .5 * sin(this.a * .06 + 1.6); w1.s = [mix(.72, 1, q), 1, mix(.72, 1, q)]; w2.s = [mix(1, .72, q), 1, mix(1, .72, q)]; K.r = [-.08 + bob(S, .04, .8), sin(t * .55) * .32 + S.spin + twirl(S), bob(S, .02, .7)]; K.p[1] = bob(S, .03); } };
  },
  /* Gün 15: göz ve dönen halkalar */
  goz(S) {
    const ir = tex(256, 256, x => { const g = x.createRadialGradient(128, 128, 30, 128, 128, 124); g.addColorStop(0, '#04121a'); g.addColorStop(.32, '#04121a'); g.addColorStop(.36, '#7dfff0'); g.addColorStop(.7, '#1ba9b8'); g.addColorStop(1, '#0a3d52'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.strokeStyle = 'rgba(220,255,250,.35)'; for (let i = 0; i < 60; i++) { const a = i * TAU / 60; x.beginPath(); x.moveTo(128 + cos(a) * 50, 128 + sin(a) * 50); x.lineTo(128 + cos(a) * (96 + i % 3 * 9), 128 + sin(a) * (96 + i % 3 * 9)); x.stroke(); } });
    const cp = lathe([...arc(.6, PI / 2 - .74, PI / 2, 10)], 40, false); for (let i = 0; i < cp.p.length / 3; i++) { cp.u[i * 2] = cp.p[i * 3] / .82 + .5; cp.u[i * 2 + 1] = .5 + cp.p[i * 3 + 2] / .82; }
    const ey = grp([node(sphere(.59, 26), '#eefcff', { q: .18 }), node(cp, '#1ba9b8', { r: [PI / 2, 0, 0], t: ir, q: .06, p: [0, 0, .012] })]), rg = [[.92, '#2fd3c3'], [1.14, '#7c8cff'], [1.36, '#c9f7ff']].map(([r, c], i) => node(tube(ringPts(r, 72), .028 - i * .005, true, 8), c, { m: .5, q: .2, e: .7 })), bl = [0, 1, 2].map(i => node(sphere(.06, 10), '#ffffff', { e: 1.4, p: [[.92, 0, 0], [0, 1.14, 0], [-1.36, 0, 0]][i], ns: 1 })); rg.forEach((r, i) => r.k.push(bl[i]));
    return { root: grp([ey, ...rg]), size: 3, el: .06, sky: '#bfefff', gnd: '#1c2c55', rim: '#6af0ff', tick(t) { const lx = S.px || sin(t * .7) * .5, ly = S.py || sin(t * .43) * .3; ey.r = [ly * .7, lx * .9 + S.spin, 0]; rg[0].r = [1.2, t * .7, t * .8]; rg[1].r = [.5 + t * .35, .8, -t * .5]; rg[2].r = [1.45, -.35 + sin(t * .3) * .2, t * .4]; } };
  },
  /* Gün 16: manken ve kafaya kilitlenen nişangâh */
  hedef(S) {
    const M = grp([node(sphere(.42, 24), '#dfe7ea', { p: [0, .62, 0], s: [.9, 1.08, .95], q: .35 }), node(cyl(.15, .34, .05, 24), '#aebac0', { p: [0, .16, 0] }), node(lathe([[0, -.95], [.62, -.95], [.72, -.4], [.62, -.08], [.34, .06], [.14, .1], [0, .1]], 36), '#39464d', { s: [1, 1, .6], q: .5 }), node(rbox(.5, .15, .1, .05), '#11181c', { p: [0, .68, .36], q: .1, m: .4 }), node(rbox(.42, .035, .03, .01), '#a4f02a', { p: [0, .68, .42], e: 1.8, ns: 1 })]), bar = rbox(.055, .26, .055, .02), X = grp([...[0, 1, 2, 3].map(i => node(bar, '#a4f02a', { e: 1.3, p: [sin(i * PI / 2) * .27, cos(i * PI / 2) * .27, 0], r: [0, 0, -i * PI / 2], ns: 1 })), node(sphere(.035, 8), '#ff4a5c', { e: 1.6, ns: 1 })]), ring = node(tube(ringPts(.62, 60), .016, true, 8), '#a4f02a', { e: .9, ns: 1 }); X.k.push(ring);
    return { root: grp([M, X]), size: 2.95, wide: 2.8, at: [0, .22, 0], el: .06, floor: -.93, sho: .5, sky: '#cfe3e8', gnd: '#26343a', rim: '#b6ff3d', tick(t) { M.r[1] = sin(t * .8) * .5 + S.spin; M.p[0] = sin(t * .8 + .6) * .28; const c = t % 3, k = ease(clamp((c - .5) / .28)), s = floor(t / 3), fx = [1, -.95, .8, -1.05][s % 4], fy = [-.35, .75, .95, -.1][s % 4]; X.p = [mix(fx, M.p[0], k), mix(fy, .68, k) , .75]; const hit = c > .85 && c < 1.15 ? 1 - (c - .85) / .3 : 0; X.s = 1 + hit * .25; M.r[0] = -hit * .16; ring.r[2] = t; ring.s = mix(1.25, .9, k); ring.e = .6 + hit * 2; } };
  },
  /* Gün 21: para kuleleri */
  para(S) {
    const f = tex(256, 256, x => { x.strokeStyle = 'rgba(120,70,0,.65)'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 98, 0, TAU); x.stroke(); x.fillStyle = 'rgba(110,62,0,.85)'; x.font = '800 128px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('₺', 128, 136); }), g = cyl(.42, .13, .035, 44, true), C = []; [[-.72, 3, .05], [.1, 6, -.2], [.85, 9, .05]].forEach(([x, n, z], c) => { for (let i = 0; i < n; i++) C.push(node(g, '#ffae2b', { m: .9, q: .26, t: f, p: [x + sin(i * 5 + c) * .025, 0, z + cos(i * 7) * .025], r: [0, sin(i * 4 + c) * .3, 0], y: i * .135, d: c * .35 + i * .07 })); }); const lf = extrude(LEAF, .06, .025), sp = grp([node(tube([[0, 0, 0], [.02, .2, 0], [0, .36, 0]], .03), '#2a9a5e'), node(lf, '#34b777', { p: [0, .3, 0], r: [0, 0, -.8], s: .34 }), node(lf, '#4fd08f', { p: [0, .3, 0], r: [0, 0, .8], s: .3 })], { p: [.85, .55, .05] }), R = grp([...C, sp]);
    return { root: R, size: 2.35, wide: 2.9, at: [0, .12, 0], el: .34, floor: -.72, rim: '#fff2c4', sho: .28, tick(t) { R.r[1] = -.25 + sin(t * .45) * .2 + S.spin; C.forEach(c => { const k = clamp((t - .2 - c.d) / .45); c.p[1] = -.65 + c.y + (1 - ease(k)) * 1.8; c.on = k > 0; if (S.hop < 1.1) c.p[1] += max(0, sin((S.hop - c.y * .4) / .5 * PI)) * .22 * (S.hop > c.y * .4 && S.hop < c.y * .4 + .5); }); sp.s = max(.01, back((t - 1.9) / .8)); sp.r[2] = sin(t * 1.6) * .06; } };
  },
  /* Gün 22: makas film şeridini keser */
  makas(S) {
    const bl = extrude(bez([[-.07, -.1], [-.12, .4], [-.06, 1], [.03, 1.35], [.09, 1], [.12, .4], [.1, -.1], [.05, -.16], [0, -.16], [-.07, -.1]]), .07, .022), hd = tube(ringPts(1, 40).map(p => [p[0] * .25, p[1] * .33, 0]), .075, true, 12), arm = tube([[0, -.1, 0], [.08, -.32, 0], [.2, -.5, 0]], .07, false, 12), H = s => grp([node(bl, '#e6ebf2', { m: 1, q: .2, s: [s, 1, 1] }), node(arm, '#ff4b3a', { q: .25, s: [s, 1, 1] }), node(hd, '#ff4b3a', { q: .25, p: [s * .33, -.76, 0], r: [0, 0, s * .35] })]), A = H(1), B = H(-1), X = grp([A, B, node(cyl(.075, .24, .025, 20), '#ffd34d', { r: [PI / 2, 0, 0], m: 1, q: .25 })], { r: [0, 0, -PI / 2] }); A.p[2] = .045; B.p[2] = -.045;
    const fr = i => tex(256, 256, x => { x.fillStyle = '#17181d'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#f5f5f7'; for (let k = 0; k < 5; k++) { x.beginPath(); x.roundRect(14 + k * 50, 14, 28, 24, 6); x.roundRect(14 + k * 50, 218, 28, 24, 6); x.fill(); } const g = x.createLinearGradient(0, 50, 256, 206); g.addColorStop(0, ['#ff7a59', '#ffd34d', '#5bd1ff', '#9b7bff'][i]); g.addColorStop(1, ['#c22f55', '#ff8a3c', '#3457e8', '#e255b8'][i]); x.fillStyle = g; x.beginPath(); x.roundRect(12, 50, 232, 156, 14); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(108, 98); x.lineTo(160, 128); x.lineTo(108, 158); x.fill(); }), F = [0, 1, 2, 3].map(i => node(rbox(.74, .74, .05, .03, 2), '#17181d', { t: fr(i), q: .3 })), R = grp([X, ...F]);
    return { root: R, size: 2.2, wide: 4.1, at: [-.16, 0, 0], el: .14, rim: '#ff8d7f', gnd: '#3a3f55', tick(t) { const c = t % 2.4, o = .16 + .3 * (.5 + .5 * cos(clamp(c / 1.1) * TAU)), cut = ease((c - .5) / .35) * (1 - ease((c - 1.9) / .45)); A.r[2] = o * .8; B.r[2] = -o * .8; X.p = [-.92 + sin(clamp(c / 1.1) * PI) * .22, 0, .1]; R.r = [0, .28 + sin(t * .5) * .16 + S.spin, 0]; F.forEach((f, i) => { f.p = [.45 + i * .77 - .42 + (i ? .12 : 0) * cut, i ? .1 * cut : -.12 * cut, -.02]; f.r[2] = (i ? .05 : -.16) * cut; f.on = i < 3; }); } };
  },
  /* Gün 23: tik kutusu */
  tik(S) {
    const b = node(rbox(1.5, 1.5, .42, .36, 6), '#2f4bd8', { q: .24 }), i = node(rbox(1.22, 1.22, .1, .26, 5), '#ffffff', { p: [0, 0, .19], q: .5 }), c = node(extrude(CHECK, .2, .06), '#2f4bd8', { p: [0, -.06, .36], q: .22, s: .88 }), R = grp([b, i, c]);
    return { root: R, size: 2.3, el: .14, floor: -.95, rim: '#c4d0ff', sho: .24, tick(t) { const k = t % 4.5, g = k < .3 && t > 4 ? 1 - ease(k / .3) : back((k - .7) / .45); c.s = [max(.01, g * .88), max(.01, g * .88), .88]; c.on = g > .02; const h = k > .7 && k < 1.1 ? sin((k - .7) / .4 * PI) : 0; R.p[1] = h * .1 + jump(S, .4); R.r = [-.05, -.42 + sin(t * .6) * .25 + S.spin + twirl(S), -.05 + h * .06]; } };
  },
  /* Gün 24: kitap; satırlar sırayla gizlenir */
  kitap(S) {
    const pg = c => { const g = rbox(1.08, 1.42, .09, .03, 3); return node(g, c, { q: .8 }); }, L = pg('#fbf4e4'), Rr = pg('#fbf4e4'), cv = rbox(1.17, 1.52, .06, .04, 3), wl = [], lg = [.78, .6, .84, .5, .74, .66]; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = lg[(i + (s > 0 ? 2 : 0)) % 6]; const n = node(rbox(w, .1, .035, .03, 2), '#c9bda4', { p: [-.42 + w / 2, .5 - i * .2, .055], q: .6 }); wl.push(n); (s < 0 ? L : Rr).k.push(n); }
    const A = grp([node(cv, '#1f7a5a', { p: [-.58, 0, -.07], q: .4 }), grp([L], { p: [-.55, 0, 0] })], { r: [0, .32, 0] }), B = grp([node(cv, '#1f7a5a', { p: [.58, 0, -.07], q: .4 }), grp([Rr], { p: [.55, 0, 0] })], { r: [0, -.32, 0] }), T = grp([A, B, node(cyl(.07, 1.52, .02, 16), '#16593f', { p: [0, 0, -.1] })]);
    const c0 = lin('#c9bda4'), c1 = lin('#2fbf8c'); return { root: T, size: 2.05, wide: 2.75, el: .2, rim: '#9cf5cf', gnd: '#3c4a40', tick(t) { T.r = [-.42, sin(t * .5) * .22 + S.spin + twirl(S), 0]; T.p[1] = bob(S, .04); const c = t % 9; wl.forEach((n, i) => { const k = ease((c - .8 - i * .38) / .35) * (1 - ease((c - 7.6 - i * .05) / .4)); n.c = c0.map((v, z) => mix(v, c1[z], k)); n.e = k * .25; n.p[2] = .055 + sin(k * PI) * .16 + k * .03; }); } };
  },
  /* Gün 25: hediye kutusu */
  hediye(S) {
    const bx = node(rbox(1.2, .95, 1.2, .08), '#e8475f', { p: [0, -.42, 0], q: .35 }), rb = '#ffd9a0', b1 = node(rbox(.24, .97, 1.22, .04), rb, { p: [0, -.42, 0], q: .3 }), b2 = node(rbox(1.22, .97, .24, .04), rb, { p: [0, -.42, 0], q: .3 }), lp = tube(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU; return [.24 + .24 * cos(a), .2 * sin(a) + .12, .07 * sin(a * 2)]; }), .055, true, 10), lid = grp([node(rbox(1.34, .28, 1.34, .08), '#f2607a', { q: .35 }), node(rbox(.26, .3, 1.36, .04), rb, { q: .3 }), node(rbox(1.36, .3, .26, .04), rb, { q: .3 }), node(lp, rb, { p: [0, .12, 0], q: .3 }), node(lp, rb, { p: [0, .12, 0], r: [0, PI, 0], q: .3 })]), ht = extrude(HEART, .5, .16), H = ['#ff5a76', '#ffb3c1', '#ffd24d', '#ff7a5c', '#ff5a76'].map((c, i) => node(ht, c, { q: .24, s: .01, i })), R = grp([bx, b1, b2, lid, ...H]);
    return { root: R, size: 3, wide: 2.8, at: [0, .22, 0], el: .28, floor: -.9, rim: '#ffd6de', sho: .22, tick(t) { const c = (t % 6), o = ease((c - .5) / .5) * (1 - ease((c - 4.6) / .5)); R.r[1] = -.5 + sin(t * .5) * .18 + S.spin + twirl(S); const sh = c < .5 ? sin(c * 50) * .03 * c * 2 : 0; bx.r[2] = b1.r[2] = b2.r[2] = sh; lid.p = [o * .3, .12 + o * .62, -o * .25]; lid.r = [-.5 * o, 0, -.45 * o + sh]; H.forEach((h, i) => { const k = clamp((c - .75 - i * .28) / 2.7), a = i * 1.35; h.on = k > 0 && k < 1; h.p = [sin(a) * .75 * k + sin(t * 2 + i) * .05, .05 + k * 1.75, cos(a) * .4 * k + .25]; h.s = max(.01, .2 * sin(k * PI) ** .5); h.r = [0, t * 1.4 + i, .15 * sin(t + i)]; }); } };
  },
  /* Gün 26: fiş basan yazarkasa */
  fis(S) {
    const pt = tex(512, 1024, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2320'; x.textAlign = 'center'; x.font = '800 74px ui-monospace,monospace'; x.fillText('2026 FİŞİM', w / 2, 104); x.font = '600 34px ui-monospace,monospace'; x.fillText('* * * * * * * * * *', w / 2, 160); [['Çay', '1.095 bardak'], ['Pazartesi', '52 kez'], ['Reels', '214 km'], ['Kahkaha', 'bol bol'], ['Hayal', '365 adet']].forEach(([a, b], i) => { x.textAlign = 'left'; x.fillText(a, 44, 240 + i * 62); x.textAlign = 'right'; x.fillText(b, w - 44, 240 + i * 62); }); for (let i = 0; i < 46; i++) x.fillRect(60 + i * 8.6, 580, 2 + (i * 7 % 5), 110); }), pp = node(rbox(.92, 1.84, .02, .005, 1), '#fffaf0', { t: pt, q: .9 }), scr = tex(256, 128, x => { x.fillStyle = '#12251b'; x.beginPath(); x.roundRect(4, 4, 248, 120, 18); x.fill(); x.fillStyle = '#7dffb0'; x.font = '800 66px ui-monospace,monospace'; x.textAlign = 'center'; x.fillText('2026', 128, 86); }), key = rbox(.17, .12, .1, .035, 2), K = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) K.push(node(key, c === 4 ? '#ffd34d' : '#fff3ea', { p: [-.44 + c * .22, -.02 - r * .17, .06], q: .4 })); const body = node(extrude([[-.62, -.5], [.72, -.5], [.72, -.28], [.05, .42], [-.62, .42]], 1.5, .07), '#ff5a36', { r: [0, -PI / 2, 0], q: .32 }), kp = grp(K, { p: [0, .02, .4], r: [-.81, 0, 0] }), R = grp([body, kp, node(rbox(.72, .34, .1, .06), '#2a1a18', { p: [.3, .62, -.2], t: scr, q: .2, r: [-.2, 0, 0] }), node(rbox(1.1, .06, .16, .03), '#7a2412', { p: [-.05, .43, -.38] }), pp]);
    return { root: R, size: 2.75, wide: 2.7, at: [0, .32, 0], el: .2, floor: -.52, rim: '#ffb59f', sho: .45, tick(t) { const c = t % 8, k = c < 4.5 ? floor(ease(c / 4.5) * 14) / 14 : 1, o = ease((c - 7) / .8); R.r[1] = -.42 + sin(t * .45) * .2 + S.spin; pp.p = [-.05, -.52 + k * 1.05 + o * 1.4, -.38]; pp.r = [-.08, 0, o * .3 + (c < 4.5 ? sin(t * 60) * .004 : 0)]; pp.o = 1; pp.s = [1, 1, 1]; pp.on = o < .98; K.forEach((n, i) => n.p[2] = .06 - (floor(t * 7) * 7 % 15 === i && c < 4.5 ? .035 : 0)); } };
  }
};
window.HG3D = { scenes: SCENES, stages, mount };
const go = () => { mount(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'data-p'] }); };
const css = document.createElement('style'); css.textContent = '[data-3d]{position:relative}[data-3d]>canvas{position:absolute!important;inset:0;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important}.eski3d{transition:opacity .5s}.hazir3d>.eski3d{opacity:0!important;animation:none!important}'; document.head.prepend(css);
const start = () => 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 200);
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();

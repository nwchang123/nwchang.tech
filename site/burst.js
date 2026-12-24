/* The opening: one drop of ink on white paper, a held breath, and it bursts at the lens. A quarter of a million grains ride rings of rolling water; time slows,
   the camera swings half way round, drives into the ink, and comes to rest as the grains close into the name. Afterwards they sleep in the letters until a hand stirs them. */
const BURST = (() => {
  const SHUT = .015, PL = 6, HOLD = .55, BLAST = 2.35, TAU = .13, T2 = 1.45, T3 = 2.85, A0 = -2.75, H = '#version 300 es\nprecision highp float;precision highp sampler3D;precision highp sampler2D;\n', mix = (a, b, x) => a + (b - a) * x, sm = smooth;
  /* where a grain goes next: the rings at the head of every jet, eddies inside eddies, the hand that stirs, the blow of a click, and at the end the way home */
  const STEP = H + `uniform sampler2D P,G;uniform sampler3D C;uniform float dt,t,home,rough,puff,slow,thin;uniform vec4 ring[${PL}],ax[${PL}],hand,sweep,blow;out vec4 o;
vec3 curl(vec3 p){return textureLod(C,p,0.).xyz*2.;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec4 s=texelFetch(P,i,0),g=texelFetch(G,i,0);vec3 x=s.xyz,u=x*puff;
  if(home<1.)for(int k=0;k<${PL};k++){vec3 r=x-ring[k].xyz,d=ax[k].xyz;float R=ring[k].w,h=dot(r,d);vec3 e=r-h*d;float q=length(e)+1e-5;e/=q;float a=R*R*.10,m=1./((q-R)*(q-R)+h*h+a),n=1./((q+R)*(q+R)+h*h+a);u+=ax[k].w*R*(e*h*(m-n)+d*(-(q-R)*m+(q+R)*n));}
  float v=min(length(u),3.);u+=(curl(x*.55+vec3(0.,0.,t*.05))*.55+curl(x*1.5+vec3(t*.04,.3,0.))*.34+curl(x*4.1+vec3(.7,0.,t*.06))*.17)*(rough+v*.42);
  float hm=smoothstep(g.w,g.w+.42,home);vec3 w=g.xyz*vec3(1.,1.,thin)-x;float far=length(w);vec3 sw=(curl(x*.8+.31)*1.35+curl(x*2.3)*.9)*far*mix((1.-hm)*(1.-hm),.22,1.-smoothstep(.30,.99,slow));float pull=mix(1.6,11.,hm*hm)*slow;u=mix(u,u*.10+(w+sw)*pull,smoothstep(0.,.35,hm));
  vec2 q2=x.xy-hand.xy;float sp=length(sweep.xy),near=exp(-dot(q2,q2)/hand.z)*min(1.,sp*20.);vec3 push=(vec3(sweep.xy,0.)*.70+curl(x*7.+t*.2+g.w*3.)*sp*1.9+vec3(q2*6.*sp,0.))*near;u=u*(1.-near*min(1.,sp*1.5))+push;
  if(blow.w>0.){vec3 b=x-vec3(blow.xy,-.05);float l=length(b)+1e-4,k=exp(-l*l/.055)*blow.w;u=u*(1.-min(1.,k*.5))+(b/l*3.4+curl(x*6.+blow.z+g.w*2.)*3.4)*k;}
  o=vec4(x+u*dt,s.w);}`;
  const DV = H + `#define SOFT 1.6
uniform sampler2D P,G,P0;uniform mat3 R,R0;uniform vec3 eye,eye0;uniform float F0,F,asp,px,zf,grow,sleep,thin,fat;uniform int side;out vec3 dye;flat out vec3 run;void main(){ivec2 i=ivec2(gl_VertexID%side,gl_VertexID/side);vec4 s=texelFetch(P,i,0);gl_Position=vec4(9.,9.,0.,1.);gl_PointSize=1.;dye=vec3(0.);run=vec3(0.,0.,1.);
  /* a grain that is home is part of the letter, which is liquid ink by then */
  float here=1.;if(sleep>0.){here=mix(1.,smoothstep(.004,.030,length(texelFetch(G,i,0).xyz*vec3(1.,1.,thin)-s.xyz)),sleep);if(here<.02)return;}
  vec3 w0=grow<1.?normalize(s.xyz+1e-6)*min(length(s.xyz),.046)*grow*1.5:s.xyz,c=R*(w0-eye);float z=-c.z;if(z<.05)return;
  float b=abs(1./z-1./zf)*.010*F,m=.0026*fat*F/z*px,r=clamp(m+b*px,SOFT,8.);
  /* while the shutter is open the grain travels: it leaves a stroke, not a row of dots */
  vec3 c0=R0*((grow<1.?w0:texelFetch(P0,i,0).xyz)-eye0);vec2 at=c.xy*F/z,mv=c0.z<-.05?(at+c0.xy*F0/c0.z)*px*.62:vec2(0.);float L=length(mv);mv*=min(1.,11./(L+1e-4));L=min(L,11.);at-=mv*.5/px;
  float R2=r+L*.5;gl_Position=vec4(at.x/asp,at.y,0.,1.);gl_PointSize=R2*2.;run=vec3(mv*.5,r)/R2;
  int a=int(s.w);dye=(a==0?vec3(1.,0.,0.):a==1?vec3(.15,1.,0.):vec3(0.,0.,1.))*m*m/(r*r+1.02*r*L)*here;}`;
  const DF = H + `in vec3 dye;flat in vec3 run;out vec4 o;void main(){vec2 p=(gl_PointCoord*2.-1.)*vec2(1.,-1.);p=(p-run.xy*clamp(dot(p,run.xy)/(dot(run.xy,run.xy)+1e-6),-1.,1.))/run.z;float d=dot(p,p);if(d>1.)discard;o=vec4(dye*(1.-d)*(1.-d),0.);}`;
  /* a shutter that stays open: every picture keeps part of the one before, so grains leave a trace instead of sparkling */
  const HOLDS = H + `uniform sampler2D C,L;uniform float k;out vec4 o;void main(){ivec2 i=ivec2(gl_FragCoord.xy);o=mix(texelFetch(L,i,0),texelFetch(C,i,0),k);}`;
  /* how the grains look on the page: density, not dots. Light goes through where they are thin and slides over them where they are thick */
  const LOOK = `#define LA 1.3
#define LB 2.4
uniform sampler2D D;uniform float gain,rest;
float dn(vec2 s,float z){vec3 d=textureLod(D,s,z).rgb;return log(1.+(d.r+d.g+d.b)*gain*2.2);}
vec3 grains(vec3 paper,vec2 s){vec3 d=textureLod(D,s,0.).rgb*gain;float a=d.r+d.g+d.b+1e-6;if(a<.0004)return paper;vec2 e=.9*E(D);
  vec2 h=e*2.6,q=e*7.,g=vec2(dn(s+vec2(h.x,0.),LA)-dn(s-vec2(h.x,0.),LA),dn(s+vec2(0.,h.y),LA)-dn(s-vec2(0.,h.y),LA)),g2=vec2(dn(s+vec2(q.x,0.),LB)-dn(s-vec2(q.x,0.),LB),dn(s+vec2(0.,q.y),LB)-dn(s-vec2(0.,q.y),LB));
  vec3 n=normalize(vec3(-(g*1.15+g2*.85),.62)),l=normalize(vec3(-.45,.75,.55));float li=max(dot(n,l),0.),rim=(1.-n.z)*(1.-n.z);
  vec3 T=exp(-(d.r*vec3(1.55,1.15,.62)+d.g*vec3(1.9,.95,.16)+d.b*vec3(.12,.85,2.1)));float own=smoothstep(.30,.75,d.b/a);
  vec3 body=((d.r+d.b*(1.-own))*mix(vec3(.002,.003,.008),vec3(.055,.10,.27)*(1.-.62*rest),li*li)+d.g*mix(vec3(.01,.03,.16),vec3(.07,.27,.95)*(1.-.45*rest),li)+d.b*own*mix(vec3(.30,.03,.01),vec3(1.,.46,.10),li))/a;
  return paper*T+body*(1.-exp(-a*.9))*1.05+vec3(.55,.68,1.)*rim*.10*(1.-T.g);}
`;
  function make(gl) {
    const fine = !!gl.getExtension('EXT_color_buffer_float'), SIDE = Math.min(innerWidth, innerHeight) < 600 ? 384 : 496, N = SIDE * SIDE, S = kit.prog(gl, QUAD, STEP, true), D = kit.prog(gl, DV, DF, true), M = kit.prog(gl, QUAD, HOLDS, true);
    let A = null, B = null, goal = null, now = null, acc = null, old = null, fresh = true, seen = null, eddies = null, first = null, wide = null, asp = 1, ink = 0, wall = -HOLD, live = 1, less = 1, awake = 0, kick = null, seed = 11, full = false; const jets = [];
    const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, gau = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
    const cells = data => { const t = kit.tex(gl, SIDE, SIDE, fine ? gl.RGBA32F : gl.RGBA16F, gl.RGBA, gl.FLOAT, data, gl.NEAREST), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w: SIDE, h: SIDE, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } }; };
    const put = (T, d) => { gl.bindTexture(gl.TEXTURE_2D, T.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SIDE, SIDE, gl.RGBA, gl.FLOAT, d); };
    /* a small cube of swirl without source or drain, that repeats */
    function* swirl() {
      const n = 32, field = () => { const m = 8, g = new Float32Array(m * m * m).map(() => rnd() * 2 - 1), w = x => x * x * x * (x * (x * 6 - 15) + 10), at = (i, j, k) => g[((k % m + m) % m) * m * m + ((j % m + m) % m) * m + (i % m + m) % m]; return (x, y, z) => { x *= m / n; y *= m / n; z *= m / n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = w(x - i), b = w(y - j), c = w(z - k); return mix(mix(mix(at(i, j, k), at(i + 1, j, k), a), mix(at(i, j + 1, k), at(i + 1, j + 1, k), a), b), mix(mix(at(i, j, k + 1), at(i + 1, j, k + 1), a), mix(at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1), a), b), c); }; }, F = [field(), field(), field()], V = [], o = new Float32Array(n * n * n * 4);
      for (const f of F) { const v = new Float32Array(n * n * n); for (let k = 0; k < n; k++) { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) v[k * n * n + j * n + i] = f(i, j, k); if (k % 8 === 7) yield; } V.push(v); }
      const q = (a, i, j, k) => V[a][((k + n) % n) * n * n + ((j + n) % n) * n + (i + n) % n];
      for (let k = 0; k < n; k++) { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const e = (k * n * n + j * n + i) * 4, d = (a, x, y, z) => q(a, i + x, j + y, k + z) - q(a, i - x, j - y, k - z); o[e] = d(2, 0, 1, 0) - d(1, 0, 0, 1); o[e + 1] = d(0, 0, 0, 1) - d(2, 1, 0, 0); o[e + 2] = d(1, 1, 0, 0) - d(0, 0, 1, 0); } if (k % 8 === 7) yield; }
      eddies = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, eddies); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, n, n, n, 0, gl.RGBA, gl.FLOAT, o); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR); gl.activeTexture(gl.TEXTURE0);
    }
    /* six jets, one of them straight at whoever is looking */
    function* sow() {
      seed = 77; jets.length = 0; [[-.80, .26, .55], [.88, .34, .42], [-.30, -.75, .55], [.42, -.62, .72], [.05, .72, .62], [-.30, -.05, .98]].forEach((d0, i) => { const c = Math.cos(A0), s = Math.sin(A0), d = [d0[0] * c + d0[2] * s, d0[1], d0[2] * c - d0[0] * s], l = Math.hypot(...d); jets.push({ d: d.map(v => v / l), L: [1.05, 1.08, .82, .80, .76, .80][i] * (wide ? 1 : .62), late: .03 * rnd(), R: .15 + .10 * rnd() }); });
      const p = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const j = Math.floor(rnd() * PL), d = jets[j].d, r = .052 * Math.cbrt(rnd()); let x = gau(), y = gau(), z = gau(); const l = r / Math.hypot(x, y, z), s = rnd() < .80 ? .075 * rnd() : 0, k = l * (s ? .55 : 1); x = x * k + d[0] * s; y = y * k + d[1] * s; z = z * k + d[2] * s; const an = Math.atan2(y, x) * 2 + z * 60 + j * 1.7, c = Math.sin(an) + .35 * Math.sin(an * 3.1); p[i * 4] = x; p[i * 4 + 1] = y; p[i * 4 + 2] = z; p[i * 4 + 3] = c > .80 ? 2 : c < -.45 ? 1 : 0; if (i % (SIDE * 12) === 0) yield; }
      first = p;
    }
    /* every grain gets its place in the name; neighbours stay neighbours */
    function* aim(img) {
      const h = 640, w = Math.round(h * asp), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); yield; const px = x.getImageData(0, 0, w, h).data, rows = [], from = new Uint32Array(w + 1); for (let i = 0; i < w; i++) { from[i] = rows.length; for (let j = 0; j < h; j++) if (px[(j * w + i) * 4 + 3] > 120) rows.push(j); } from[w] = rows.length; if (!rows.length) return; yield;
      const id = new Uint32Array(N), Z = 4096, n = new Uint32Array(Z + 1), slot = i => Math.max(0, Math.min(Z - 1, Math.floor((first[i * 4] + .14) / .28 * Z))); for (let i = 0; i < N; i++) n[slot(i) + 1]++; for (let i = 0; i < Z; i++) n[i + 1] += n[i]; for (let i = 0; i < N; i++) id[n[slot(i)]++] = i; yield;
      const g = new Float32Array(N * 4), a = new Float64Array(SIDE), b = new Float64Array(SIDE), X = new Float32Array(SIDE); seed = 5; let col = 0;
      for (let i = 0; i < SIDE; i++) {
        for (let j = 0; j < SIDE; j++) { const k = i * SIDE + j; while (from[col + 1] <= (k + .5) / N * rows.length) col++; const y = rows[from[col] + Math.floor(rnd() * (from[col + 1] - from[col]))]; X[j] = (col + rnd() - w / 2) / h; a[j] = Math.floor((h - y - rnd()) * 1024) * 1024 + j; b[j] = Math.floor((first[id[k] * 4 + 1] + 1) * 1e6) * 1024 + j; }
        a.sort(); b.sort(); for (let j = 0; j < SIDE; j++) { const s = a[j] % 1024, k = id[i * SIDE + b[j] % 1024] * 4, y = (Math.floor(a[j] / 1024) / 1024 - h / 2) / h; g[k] = X[s]; g[k + 1] = y; g[k + 2] = (rnd() - .5) * .055; g[k + 3] = Math.min(.58, Math.abs(X[s]) / (asp * .5) * .42 + .16 * rnd() * rnd() + .05 * Math.sin(y * 30)); }
        if (i % 12 === 11) yield;
      }
      if (!goal) goal = cells(g); else put(goal, g); yield; if (wall > T3) { put(A, g); awake = 0; }
    }
    /* the one camera: it creeps in on the drop, is thrown back by the blow, swings round the ink while it hangs, drives in, and rests as the name closes */
    function cam(t) {
      const back = t < 0 ? 0 : 1 - Math.exp(-t / .16), land = t > T3 ? Math.exp(-(t - T3) * 5) * Math.sin((t - T3) * 9) * .03 : 0, u = clamp01(t / (T3 + .10)), turn = t < 0 ? 0 : 1 - Math.pow(1 - Math.pow(u, 1.15), 2.6), a = A0 * (1 - turn), p = sm(.30, T2 + .55, t), q = sm(T2 + .45, T3 + .05, t);
      const D = mix(t < 0 ? mix(.86, .50, sm(-HOLD, 0, t)) : mix(mix(.50, 1.06, back), .60, Math.pow(p, 1.5)), 1.10, q), mag = mix(mix(mix(2, 1.42, back), 2.95, Math.pow(p, 1.7)), 2, q) * (1 + land);
      const e = (t < 0 ? .10 : mix(.10, -.30, sm(0, .55, t)) + .62 * sm(.5, T2 + .45, t)) * (1 - sm(T2 + .25, T3 + .05, t)), roll = (t < 0 ? 0 : -.20 * Math.exp(-t / .5) * sm(0, .05, t) + .13 * Math.sin(clamp01(t / T3) * Math.PI)) * (1 - sm(T2 - .15, T3 + .05, t)), sh = t > 0 ? Math.exp(-t / .15) * .034 : 0;
      const eye = [Math.sin(a) * Math.cos(e) * D + sh * Math.sin(t * 95), Math.sin(e) * D + sh * Math.cos(t * 121), Math.cos(a) * Math.cos(e) * D], l0 = Math.hypot(...eye), f = eye.map(v => -v / l0), l = Math.hypot(f[2], f[0]), r = [-f[2] / l, 0, f[0] / l], v = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], c = Math.cos(roll), s = Math.sin(roll), R = r.map((x, i) => x * c + v[i] * s), U = v.map((x, i) => x * c - r[i] * s);
      return { eye, F: mag * D, D, R: [R[0], U[0], -f[0], R[1], U[1], -f[1], R[2], U[2], -f[2]] };
    }
    const pace = t => t < .36 ? 1 : mix(mix(1, .16, sm(.36, .70, t)), 1, sm(T2 - .1, T2 + .2, t)), thin = () => mix(1, .10, sm(T3 - .55, T3 + .25, wall)), fat = () => Math.pow(rowsLive() * SIDE / 409600, -.32), rowsLive = () => Math.max(1, Math.round(SIDE * live));
    return {
      S, D, M, T2, T3, ready: () => S.ready() && D.ready() && M.ready(), get full() { return full; }, get wall() { return wall; }, get acc() { return acc; }, get live() { return less; }, /* never more than before: grains left out have stood still; and never many at once */ set live(v) { less = Math.min(less, v); }, get awake() { return wall < T3 + .9 || awake > 0; },
      /* the clock runs on whether or not the grains are being moved */
      tick(dt, hold) { wall = hold && wall <= -.25 ? Math.min(wall + dt, -.25) : wall + dt; if (awake > 0) awake -= dt; },
      gain: () => .62 * 409600 / (rowsLive() * SIDE) / fat() / fat() * (1 + 1.1 * sm(T2 + .5, T3 + .2, wall)) * (1 - .72 * sm(T3 + .1, T3 + .8, wall)), tone: () => sm(T3 - .3, T3 + .3, wall) * (1 - sm(T3 + .5, T3 + .9, wall)), step,
      *fill(a, img) { asp = a; full = false; if (!eddies) yield* swirl(); if (wide !== a > 1) { wide = a > 1; yield* sow(); if (A) put(A, first); else A = cells(first); yield; if (!B) B = cells(null); } yield* aim(img); full = true; },
      size(W, H) { const h = Math.round(Math.min(H * .5, 600)); for (const t of [now, acc, old]) t?.free(); [now, acc, old] = [0, 1, 2].map(() => kit.target(gl, Math.round(h * W / H), h)); for (const t of [acc, old]) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); } fresh = true; },
      open(settled) { wall = settled ? 99 : -HOLD; ink = 0; awake = 0; kick = null; fresh = true; if (A && first) put(A, first); },
      /* a click on the name blows it open again */
      kick(x, y) { if (wall > T3) { kick = { x, y, t: 0, s: Math.random() }; awake = 3.2; } },
      stir(x, y, sp) { if (wall > T3 && sp > .05 && Math.abs(y) < .36) awake = Math.max(awake, 2.6); },
      rest() { fresh = true; },
      draw(dt) {
        live = wall < 0 || wall > T3 + 1 ? less : Math.max(less, live - dt * 1.2);
        const c = cam(wall), n = rowsLive() * SIDE; c0 = fresh || !seen ? c : seen; seen = c; kit.into(gl, now); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        D.set({ P0: { t: (fresh ? A : B).t, i: 2 }, R0: c0.R, eye0: c0.eye, F0: c0.F, P: { t: A.t, i: 0 }, G: { t: goal.t, i: 1 }, R: c.R, eye: c.eye, F: c.F, asp: acc.w / acc.h, px: acc.h / 2, zf: c.D, fat: fat(), thin: thin(), sleep: sm(T3 + .05, T3 + .65, wall), grow: wall < 0 ? mix(.10, .30, sm(-HOLD, 0, wall)) * (1 + .05 * Math.sin(performance.now() * .07) * sm(-.45, 0, wall)) : 1 }); gl.uniform1i(D.side = D.side || gl.getUniformLocation(D.p, 'side'), SIDE); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND);
        [acc, old] = [old, acc]; kit.into(gl, acc); M.set({ C: { t: now.t, i: 0 }, L: { t: old.t, i: 1 }, k: fresh ? 1 : 1 - Math.exp(-Math.max(dt, .004) / SHUT) }); kit.tri(gl); fresh = false; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, acc.t); gl.generateMipmap(gl.TEXTURE_2D);
      }
    };
    function step(dt, hx, hy, vx, vy) {
      if (wall < 0) return; const p = pace(wall), d = dt * p; ink += d;
      const ring = new Float32Array(PL * 4), ax = new Float32Array(PL * 4); jets.forEach((J, i) => { const s = Math.max(0, ink - J.late), q = Math.exp(-s / .17), L = J.L * .78 * (1 - q) + .02, sp = J.L * .78 * q / .17 + .05 * Math.exp(-s * .5), R = .03 + J.R * 1.25 * (1 - Math.exp(-s / .17)); ring.set([J.d[0] * L, J.d[1] * L, J.d[2] * L, R], i * 4); ax.set([...J.d, sp * .62], i * 4); });
      let blow = [0, 0, 0, 0]; if (kick) { kick.t += dt; if (kick.t > .5) kick = null; else blow = [kick.x, kick.y, kick.s, Math.exp(-kick.t / .10)]; }
      const home = sm(T2, T3, wall); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); gl.viewport(0, 0, SIDE, rowsLive());
      S.set({ P: { t: A.t, i: 0 }, G: { t: goal.t, i: 1 }, dt: d, t: ink, home, thin: thin(), slow: mix(1, .30, sm(T3 + .35, T3 + .9, wall)), rough: .13 * (1 - home * .95) + 2.6 * Math.exp(-ink / .17) * sm(0, .05, ink), puff: BLAST / TAU * Math.exp(-ink / TAU), ring: { v4: ring }, ax: { v4: ax }, hand: [hx, hy, wall > T3 ? .0048 : .012, 0], sweep: [vx, vy, 0, 0], blow });
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, eddies); gl.uniform1i(S.eddies = S.eddies || gl.getUniformLocation(S.p, 'C'), 6); kit.tri(gl); [A, B] = [B, A];
    }
  }
  return { make, LOOK };
})();

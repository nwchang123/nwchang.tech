/* One burst of ink becomes a name (burst.js); the name lies on wet paper, and what it is made of is a live fluid:
   a deep blue, a crimson and an amber that together are black, each travelling at its own speed. */
const PIG = [[5.6, 2.35, .22], [.22, 3.5, 1.15], [.05, .42, 4.4]], NJET = 12, NRIP = 8;const HEAD = `#version 300 es
precision highp float;in vec2 tc;out vec4 o;uniform float dt,asp,time;
#define E(T) (1./vec2(textureSize(T,0)))
`;
/* The surface: paper-white water seen from anywhere above it. Shared by the shot and by the page after it. */
const SURFACE = `
uniform sampler2D T;uniform float side,spill;uniform vec3 k0,k1,k2;uniform vec4 rip[${NRIP}];
/* how the rings tilt the water */
vec2 waves(vec2 P){vec2 sl=vec2(0.);for(int i=0;i<${NRIP};i++){float a=rip[i].w,t=rip[i].z;if(a<=0.)continue;vec2 q=P-rip[i].xy;float r=length(q)+1e-4,x=r-t*.62,k=mix(95.,46.,smoothstep(.0,.9,t)),en=exp(-x*x*mix(260.,34.,smoothstep(0.,1.1,t)))*a*exp(-t*1.5)/(1.+2.4*r);sl+=q/r*cos(x*k)*en;}return sl;}
vec3 surface(vec2 P,float wet){
  vec2 sl=vec2(0.);float cau=0.;
  for(int i=0;i<${NRIP};i++){float a=rip[i].w,t=rip[i].z;if(a<=0.)continue;vec2 q=P-rip[i].xy;float r=length(q)+1e-4,x=r-t*.62,k=mix(95.,46.,smoothstep(.0,.9,t)),en=exp(-x*x*mix(260.,34.,smoothstep(0.,1.1,t)))*a*exp(-t*1.5)/(1.+2.4*r);sl+=q/r*cos(x*k)*en;cau+=sin(x*k)*en;}
  vec2 u=vec2(P.x/asp+.5,.5-P.y)+sl*vec2(.020/asp,-.020);vec2 b=step(vec2(0.),u)*step(u,vec2(1.));float in1=b.x*b.y*smoothstep(spill,spill*.90,length(P));if(side>0.)in1*=mix(1.,smoothstep(0.,.09,u.y)*smoothstep(1.,.91,u.y)*smoothstep(0.,.09/asp,u.x)*smoothstep(1.,1.-.09/asp,u.x),side);
  vec2 e=1.4*E(T);vec3 d=textureLod(T,u,0.).rgb*in1;
  vec3 gx=(textureLod(T,u+vec2(e.x,0),0.).rgb-textureLod(T,u-vec2(e.x,0),0.).rgb)*in1,gy=(textureLod(T,u+vec2(0,e.y),0.).rgb-textureLod(T,u-vec2(0,e.y),0.).rgb)*in1;
  d+=sqrt(gx*gx+gy*gy)*.30*smoothstep(.02,.3,d);d*=smoothstep(.028,.28,dot(d,vec3(.333)))*1.25;
  vec2 p=u*vec2(asp,1.);float f=vn(p*vec2(420.,120.))*.5+vn(p*vec2(130.,460.)+9.)*.5;d*=.95+.1*f;
  vec3 c=exp(-(k0*d.r+k1*d.g+k2*d.b))*(1.-.016*f);
  /* wet ink stands a little proud of the page and catches the light */
  float s=dot(d,vec3(.333));vec3 n=normalize(vec3(-vec2(dot(gx,vec3(1.)),-dot(gy,vec3(1.)))*.75-sl*1.1,1.));
  c+=(pow(max(dot(n,normalize(vec3(-.42,-.52,.74))),0.),42.)*.34+pow(max(dot(n,normalize(vec3(.5,.35,.8))),0.),30.)*.10*vec3(.6,.75,1.))*smoothstep(.25,1.1,s)*wet;
  c*=1.+cau*.62+dot(sl,vec2(-.5,-.7))*.42;return c;}
`;
/* The room both halves of the shot stand in: a window far out of focus, one warm lamp, and the sheet of paper below */
function makeInk(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  const quad = f => kit.prog(gl, QUAD, HEAD + f, true);
  const FLOW = quad(`uniform sampler2D V,C,A;uniform vec4 pen,penv,jet[${NJET}],jetv[${NJET}];uniform float stir,hold,drag;
${NOISE}
void main(){
  vec2 v=texture(V,tc).xy;v=texture(V,tc-dt*v*vec2(1./asp,1.)).xy;
  vec2 e=E(V),p=vec2(tc.x*asp,tc.y);
  float l=texture(C,tc-vec2(e.x,0)).r,r=texture(C,tc+vec2(e.x,0)).r,b=texture(C,tc-vec2(0,e.y)).r,t=texture(C,tc+vec2(0,e.y)).r,c=texture(C,tc).r;
  vec2 g=vec2(abs(t)-abs(b),abs(l)-abs(r));g/=length(g)+1e-4;v+=g*c*dt*.075;
  float a=(vn(p*2.6+vec2(time*.10,3.))+vn(p*6.+vec2(5.,-time*.16))*.5)*13.;
  v+=dt*stir*vec2(cos(a),sin(a));
  v*=1.-hold*textureLod(A,tc,2.8).a;
  for(int i=0;i<${NJET};i++){if(jet[i].z<=0.)continue;vec2 d=p-jet[i].xy;v+=jetv[i].xy*exp(-dot(d,d)/(jet[i].z*jet[i].z));}
  vec2 d=p-pen.xy,s=pen.zw-pen.xy;float h=clamp(dot(d,s)/(dot(s,s)+1e-6),0.,1.);d-=s*h;
  v=mix(v,penv.xy,exp(-dot(d,d)/(penv.z*penv.z))*penv.w);
  v*=exp(-dt*drag);
  vec2 m=min(tc,1.-tc)*vec2(asp,1.);v*=smoothstep(0.,.02,min(m.x,m.y));
  o=vec4(v,0.,1.);}`);
  const CURL = quad(`uniform sampler2D V;
void main(){vec2 e=E(V);o=vec4((texture(V,tc+vec2(e.x,0)).y-texture(V,tc-vec2(e.x,0)).y-texture(V,tc+vec2(0,e.y)).x+texture(V,tc-vec2(0,e.y)).x)*40.,0,0,1);}`);
  const DIV = quad(`uniform sampler2D V;uniform vec4 well;
void main(){vec2 e=E(V),q=vec2(tc.x*asp,tc.y)-well.xy;
o=vec4(.5*(texture(V,tc+vec2(e.x,0)).x-texture(V,tc-vec2(e.x,0)).x+texture(V,tc+vec2(0,e.y)).y-texture(V,tc-vec2(0,e.y)).y)-well.w*exp(-dot(q,q)/(well.z*well.z)),0,0,1);}`);
  const PRES = quad(`uniform sampler2D P,Q;
void main(){vec2 e=E(P);o=vec4((texture(P,tc+vec2(e.x,0)).r+texture(P,tc-vec2(e.x,0)).r+texture(P,tc+vec2(0,e.y)).r+texture(P,tc-vec2(0,e.y)).r-texture(Q,tc).r)*.25,0,0,1);}`);
  const GRAD = quad(`uniform sampler2D V,P;
void main(){vec2 e=E(P);o=vec4(texture(V,tc).xy-.5*vec2(texture(P,tc+vec2(e.x,0)).r-texture(P,tc-vec2(e.x,0)).r,texture(P,tc+vec2(0,e.y)).r-texture(P,tc-vec2(0,e.y)).r),0,1);}`);
  const DYE = quad(`uniform sampler2D T,V,A,FA,AR;uniform float run,grow,heal,fade,apart,clean;uniform vec4 pen,tint,drop,dtint,shed[3];
${NOISE}
vec3 cr(vec2 u){
  vec2 z=vec2(textureSize(T,0)),p=u*z,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,q=(c+w2/w)/z,a=(c-1.)/z,b=(c+2.)/z;
  vec3 s=texture(T,vec2(q.x,a.y)).rgb*w.x*w0.y+texture(T,vec2(a.x,q.y)).rgb*w0.x*w.y+texture(T,q).rgb*w.x*w.y+texture(T,vec2(b.x,q.y)).rgb*w3.x*w.y+texture(T,vec2(q.x,b.y)).rgb*w.x*w3.y;
  return max(s/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.);}
void main(){
  vec2 e=vec2(.012/asp,.012),v=texture(V,tc).xy;vec4 t=textureLod(A,tc,0.);
  v*=vec2(1./asp,1.)*dt;
  vec3 d=vec3(cr(tc-v*(.95+.30*apart)).r,cr(tc-v*(.95-.02*apart)).g,cr(tc-v*(.95-.33*apart)).b);
  d*=exp(-dt*fade*(1.-t.a)*vec3(.80,.95,1.15));d=max(d-dt*fade*(1.-t.a)*.045,0.);
  /* the paper gives the letters back all at once, under the grains that carry them; the leaves open from their hearts */
  float ar=texture(AR,tc).r;vec2 pp=vec2(tc.x*asp,tc.y);float wob=(vn(pp*13.)-.5)*.10+(vn(pp*47.+9.)-.5)*.05,got=mix(smoothstep(0.,.30,grow-ar+wob),run,step(.625,t.a));
  d=mix(d,t.rgb,t.a*(1.-exp(-dt*heal*got)));
  /* the water close to the letters clears first, so the name can always be read */
  if(clean>0.)d*=exp(-dt*clean*smoothstep(.02,.30,texture(FA,tc).g)*(1.-t.a));
  vec2 p=vec2(tc.x*asp,tc.y),q=p-pen.xy,s=pen.zw-pen.xy;float h=clamp(dot(q,s)/(dot(s,s)+1e-6),0.,1.);q-=s*h;
  d+=tint.rgb*tint.a*exp(-dot(q,q)/.0011);for(int i=0;i<3;i++){q=p-shed[i].xy;d+=shed[i].z*exp(-dot(q,q)/.00022)*(shed[i].w>.5?vec3(.0,.40,1.15):vec3(1.25,.30,.02));}
  if(drop.w>0.){q=p-drop.xy;float w=length(q)+1e-4;vec2 a=q/w;float n=1.+(vn(a*2.7+20.)-.5)*.5+(vn(a*8.+40.)-.5)*.34;d=mix(d,dtint.rgb,drop.w*smoothstep(drop.z*n,drop.z*n*.82,w));}
  o=vec4(min(d,vec3(3.)),1.);}`);
  const FIELD = quad(`uniform sampler2D T;
void main(){vec2 c=vec2(0),w=vec2(0);
for(int y=-8;y<=8;y++)for(int x=-8;x<=8;x++){vec2 k=vec2(x,y);float d=dot(k,k),a=exp(-d/18.);
c.r+=textureLod(T,tc+k*vec2(.009/asp,.009),2.6).a*a;c.g+=textureLod(T,tc+k*vec2(.032/asp,.032),4.4).a*a;w+=a;}
o=vec4(c/w,0,1);}`);
  /* the foot of the picture fades to white, which is nothing at all over the paper below it */
  const SHEET = (grains, dry) => quad(NOISE + SURFACE + (grains ? BURST.LOOK : '') + `uniform float foot;uniform vec3 lens,room;void main(){vec2 at=lens.xy+vec2(tc.x*asp,tc.y)*lens.z;vec3 c=${dry ? 'vec3(1.-.008*(vn(at*vec2(420.,120.))+vn(at*vec2(130.,460.)+9.)))' : 'clamp(surface(vec2(at.x-.5*asp,.5-at.y),1.),0.,1.)'};${grains ? 'c=grains(c,tc+waves(vec2(at.x-.5*asp,.5-at.y))*vec2(.02/asp,-.02));' : ''}if(room.z>0.){float q=length(at-room.xy)+(vn(at*7.)-.5)*.05+(vn(at*19.)-.5)*.02;float m=smoothstep(room.z,room.z*.45,q)*smoothstep(0.,.10,room.z);c=pow(max(c,vec3(.004)),(1.-m)*mix(vec3(1.),vec3(1.5,1.,.42),smoothstep(0.,.45,m)))*(1.-.015*m);}o=vec4(mix(c,vec3(1.),foot*(1.-clamp(tc.y/.12,0.,1.))),1.);}`);
  /* the page alone, the page with the grains over it, and grains over paper that has no ink on it yet */
  const PAGE = SHEET(false), DUST = SHEET(true), BARE = SHEET(true, true);

  const N = kit.noise(gl), WORD = kit.tex(gl, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE), rnd = (a, b) => a + Math.random() * (b - a), burst = BURST.make(gl);
  let vel, pre, dye, div, curl, goal, field, asp = 0, W, H, px, py, was = false, jets = [], rips = [], well = null, drop = null, clock = 0, wall = 0, hue = 0, drawn = null, pour = 0, armed = false, warm = 0, asked = null, held = 0, shown = false, even = 0, before = 0;
  const ROUTE = gl.createTexture();
  /* how far every point of a leaf is from its heart */
  function* route() {
    const h = 200, w = Math.max(2, Math.round(h * asp)), A = koi.leaves(asp), o = new Float32Array(w * h); for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) { let g = 2; const X = (i + .5) / h, Y = (j + .5) / h; for (let n = 0; n < 4; n++) if (A[n * 4 + 2] > 0) g = Math.min(g, Math.hypot(X - A[n * 4], Y - A[n * 4 + 1]) / A[n * 4 + 2] * .8 + n * .12); o[j * w + i] = g; } if (j % 60 === 59) yield; }
    gl.bindTexture(gl.TEXTURE_2D, ROUTE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, o); for (const [k, z] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, z);
  }
  const run = (P, to, o) => { kit.into(gl, to, W, H); P.set(o); kit.tri(gl); };
  const koi = makeKoi(gl, quad, NOISE), { POND, FISH } = koi;
  const all = { FLOW, CURL, DIV, PRES, GRAD, DYE, FIELD, POND, PAGE, DUST, BARE, FISH, S: burst.S, D: burst.D, M: burst.M };
  /* the page keeps its own time: it starts as the grains begin to close into the name */
  const LATE = 1.2, NAME = 1.52; let hatched = false, told = false;
  function grids(a) {
    [vel, pre, dye, div, curl, goal, field].forEach(g => g?.free());
    const phone = Math.min(innerWidth, innerHeight) < 600, s = phone ? 176 : 224, d = phone ? 760 : 1040, w = k => a > 1 ? Math.round(k * a) : k, h = k => a > 1 ? k : Math.round(k / a);
    vel = kit.pair(gl, w(s), h(s), gl.RG16F, gl.RG); pre = kit.pair(gl, w(s), h(s), gl.R16F, gl.RED); div = kit.target(gl, w(s), h(s), gl.R16F, gl.RED); curl = kit.target(gl, w(s), h(s), gl.R16F, gl.RED);
    dye = kit.pair(gl, w(d), h(d)); goal = kit.target(gl, w(d), h(d)); field = kit.target(gl, w(200), h(200)); asp = a;
    gl.bindTexture(gl.TEXTURE_2D, goal.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
  }
  let owed = false, task = null;
  function* letters() {
    const img = drawn(asp); yield; yield* burst.fill(asp, img); yield; kit.upload(gl, WORD, img); gl.bindTexture(gl.TEXTURE_2D, WORD); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); yield; yield* route(); while (!POND.ready() || !FIELD.ready()) yield 1; run(POND, goal, { asp, N: { t: N, i: 7 }, T: { t: WORD, i: 0 }, leaf: { v4: koi.leaves(asp) } }); gl.bindTexture(gl.TEXTURE_2D, goal.t); gl.generateMipmap(gl.TEXTURE_2D); run(FIELD, field, { asp, T: { t: goal.t, i: 0 } });
  }
  const word = () => { if (drawn) { owed = true; task = null; if (wall > 0) spell(); } };
  /* in small bites while the drop is waited for; at once if the window changes later on */
  function spell() {
    task = task || letters();
    const from = performance.now(); let n, d; do { n = task.next(); d = n.done; } while (!d && !n.value && (wall > 0 || performance.now() - from < (shown ? 5 : 26))); if (d) { task = null; owed = false; }
  }
  const ripple = (x, y, a) => { rips.unshift({ x, y, t: 0, a }); rips.length = Math.min(rips.length, NRIP); };
  const POUR = [[1.3, .25, 0], [0, 0, 0], [1.2, 1.2, 1.2], [1.1, 0, 0], [.95, .9, 0], [0, 0, 0], [1.2, 1.2, 1.2], [.1, 1.0, .9], [0, 0, 0], [1.3, .4, 0], [1.2, 1.2, 1.2], [1.2, 1.2, 1.2]];
  const X = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  return {
    gl, burst, get film() { return wall - .22; },
    ready: () => { if (owed) spell(); return PAGE.ready(); }, waiting: () => Object.keys(all).filter(k => !all[k].ready()), get want() { return wall > 3.6 && burst.live < .5 ? .8 : 1; },
    size(w, h) { W = w; H = h; burst.size(w, h); if (Math.abs(w / h - asp) > .006) { grids(w / h); word(); } },
    name(f) { drawn = f; word(); },
    open(settled) {
      for (const t of [dye.a, dye.b, vel.a, vel.b, pre.a, pre.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      jets = []; rips = []; well = drop = null; wall = settled ? 30 : -1; held = 0; told = false; burst.open(settled); koi.hatch(asp, settled); hatched = !!settled;
    },
    splash(X, Y) {
      const x = X * asp, y = Y, r = .032; pour = Math.floor(Math.random() * 12); drop = { x, y, r, life: .16 }; well = { x, y, r: .044, life: .26, max: .26, k: .62 }; ripple(x - asp / 2, .5 - y, .45); koi.scare(x, y); burst.kick(x - asp / 2, y - .5);
      const a0 = Math.random() * 6.28; for (let i = 0; i < 7; i++) { const a = a0 + i / 7 * 6.28 + rnd(-.2, .2), s = rnd(.25, .65); jets.push({ x: x + Math.cos(a) * r * .7, y: y + Math.sin(a) * r * .7, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(.022, .05), life: rnd(.12, .34), wait: 0 }); }
    },
    frame(s) {
      if (owed) spell();
      const rd = Math.min(s.dt, .034), dt = rd; clock += dt;
      const page = { dt, asp, time: clock, N: { t: N, i: 7 }, T: { t: dye.a.t, i: 0 }, k0: PIG[0], k1: PIG[1], k2: PIG[2] };
      /* the drop trembles on the paper until everything it is about to set off is built and has run once out of sight, and pictures come evenly */
      if (wall <= 0) {
        if (!burst.full || !burst.ready() || !BARE.ready()) { run(PAGE, null, { ...page, side: 0, spill: 9, foot: 0, lens: [0, 0, 1], room: [0, 0, 0], rip: { v4: new Float32Array(NRIP * 4) } }); return; }
        shown = true; if (!armed && !owed && Object.values(all).every(p => p.ready())) {
          const once = [[CURL, curl], [FLOW, vel.b], [DIV, div], [PRES, pre.b], [GRAD, vel.b], [DYE, dye.b], [PAGE, null], [DUST, null], [FISH, null]]; for (let k = 0; k < 8; k++) if (k !== 6) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, N); }
          for (const [P, to] of once.slice(warm, warm + 2)) { kit.into(gl, to, W, H); P.set({ dt: 0 }); kit.tri(gl); } warm += 2; armed = warm >= once.length;
        }
        held += rd;
      }
      even = s.dt < .030 ? even + 1 : 0; burst.tick(dt, !(armed && !owed && (even > 4 || held > 1.6)) && held < 6); wall = burst.wall;
      const t = wall - LATE;
      /* pointer, or a slow hand of its own until someone takes over */
      let gx = (s.mx * .5 + .5) * asp, gy = s.my * .5 + .5, power = t > .5 && !(s.dive > .06) ? 1 : 0;
      if (!s.seen) { const c = clock % 9.4, u = smooth(.7, 3.4, c), row = Math.floor(clock / 9.4) % 2; gx = asp * (row ? .95 - u * .9 : .05 + u * .9); gy = .5 + Math.sin(u * 7 + row * 2) * .26; power = calm || t < 4.2 || c < .7 || c > 3.4 ? 0 : asp < 1 ? .09 : .22; }
      if (px === undefined || s.seen !== was) { px = gx; py = gy; was = s.seen; }
      let vx = (gx - px) / rd, vy = (gy - py) / rd; const sp = Math.hypot(vx, vy), lim = Math.min(1, 2.6 / (sp + 1e-5)); vx *= lim; vy *= lim; const pen = [px, py, gx, gy]; px = gx; py = gy;
      const dived = (s.dive || 0) > .5, over = [gx - asp / 2, gy - .5], mine = s.seen && power; if (s.lean) burst.live = Math.min(burst.live, .5); if (mine) burst.stir(...over, sp);
      const grains = burst.awake && !dived && !calm; if (asked && (++asked.n > 60 || gl.getQueryParameter(asked.q, gl.QUERY_RESULT_AVAILABLE))) { const ms = asked.n > 60 || gl.getParameter(X.GPU_DISJOINT_EXT) ? 0 : gl.getQueryParameter(asked.q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(asked.q); asked = null; const both = Math.min(ms, before); before = ms; if (both > 12) { burst.live = Math.max(.4, burst.live * Math.max(.6, 10 / both)); before = 0; } }
      if (grains) {
        /* a card that cannot keep up gets fewer, darker grains, and nobody can tell */
        let q = null; if (X && !asked && wall > .02 && wall < burst.T3) { q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); }
        burst.step(dt, ...over, mine ? vx : 0, mine ? vy : 0); burst.draw(dt); if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); asked = { q, n: 0 }; }
      } else burst.rest();
      rips.forEach(r => r.t += dt); rips = rips.filter(r => r.t < 3);
      const wet = calm || t > 1.2;
      /* the letters fall into place: a ring runs out over the water, and a little ink is squeezed out between them */
      if (t > NAME && !told && !calm) { told = true; if (t < NAME + .5) { ripple(0, 0, .5); const soft = Math.min(1, asp * asp * .4); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(-.3, .3); jets.push({ x: asp / 2 + (i / 8 - .5) * asp * .72, y: .5 + Math.sin(a) * .09, vx: Math.cos(a) * rnd(.06, .16) * soft, vy: Math.sin(a) * rnd(.10, .22) * soft, r: rnd(.04, .07) * Math.sqrt(soft), life: rnd(.3, .6), wait: rnd(0, .2) }); } } }
      if (wet) {
        const live = []; for (const j of jets) { j.wait -= dt; if (j.wait <= 0 && (j.life -= dt) > 0 && live.length < NJET) live.push(j); } jets = jets.filter(j => j.life > 0);
        const jp = new Float32Array(NJET * 4), jv = new Float32Array(NJET * 4); live.forEach((j, n) => { j.x += j.vx * dt * .5; j.y += j.vy * dt * .5; jp.set([j.x, j.y, j.r, 0], n * 4); jv.set([j.vx * dt * 26, j.vy * dt * 26, 0, 0], n * 4); });
        let wl = [0, 0, 1, 0]; if (well && (well.life -= dt) > 0) wl = [well.x, well.y, well.r, .0105 * well.k * well.life / well.max * Math.min(1, dt / .012)];
        let dr = [0, 0, 1, 0], ink = [1.5, 1.5, 1.5, 1]; if (drop && (drop.life -= dt) > 0) { dr = [drop.x, drop.y, drop.r, .85]; pour += dt * 19; ink = [...POUR[Math.floor(pour) % 12], 1]; }
        hue += dt * .35 + sp * dt * .25; const tint = [0, 1, 2].map(n => (n ? 0 : .45) + Math.pow(.5 + .5 * Math.cos(hue * 2 + n * 2.094), 1.8)), calmIn = calm || t > 20 ? 1 : smooth(1.55, 2.9, t), base = { dt, asp, time: clock, N: { t: N, i: 7 } }, A = { t: goal.t, i: 2 };
        /* the carp: born from the splash once the camera is overhead */
        const shed = new Float32Array(12); if (calm || t > 1.6) { if (!hatched) { koi.hatch(asp); hatched = true; } koi.step(calm ? 0 : dt * (1 - .85 * smooth(0, .5, s.dive || 0)), { x: gx, y: gy, seen: s.seen }); if (!calm) koi.wake(dt).forEach((w, n) => { const k = live.length + n; if (k < NJET) { jp.set([w.x, w.y, w.r, 0], k * 4); jv.set([w.vx, w.vy, 0, 0], k * 4); } shed.set([w.tx, w.ty, w.ink * dt * 5.5, w.warm], n * 4); }); }
        if (calm || t < 5 || !dived) {
        run(CURL, curl, { ...base, V: { t: vel.a.t, i: 0 } });
        run(FLOW, vel.b, { ...base, V: { t: vel.a.t, i: 0 }, C: { t: curl.t, i: 1 }, A, pen, penv: [vx, vy, asp < 1 ? .04 : .046, Math.min(.92, sp * 1.6) * power], jet: { v4: jp }, jetv: { v4: jv }, stir: (calm ? .03 : .1) + (calm ? 0 : (1 - smooth(2.2, 3.6, t)) * .10), hold: Math.max(calmIn * .32, .20), drag: .7 + calmIn * .45 }); vel.swap();
        run(DIV, div, { ...base, V: { t: vel.a.t, i: 0 }, well: wl });
        for (let n = 0; n < (s.lean || t < 2.4 ? 14 : 24); n++) { run(PRES, pre.b, { ...base, P: { t: pre.a.t, i: 0 }, Q: { t: div.t, i: 1 } }); pre.swap(); }
        run(GRAD, vel.b, { ...base, V: { t: vel.a.t, i: 0 }, P: { t: pre.a.t, i: 1 } }); vel.swap();
        run(DYE, dye.b, { ...base, FA: { t: field.t, i: 4 }, AR: { t: ROUTE, i: 5 }, run: calm ? 1 : smooth(NAME + .10, NAME + .30, t), grow: calm || t > 5 ? 9 : 1.5 * smooth(.85, 2.9, t), dtint: ink, T: { t: dye.a.t, i: 0 }, V: { t: vel.a.t, i: 1 }, A, heal: calm || t > 3 ? 5 : 10, apart: calm ? 1 : .16 + .84 * smooth(1.5, 3.4, t), fade: .04 + 2.3 * smooth(.6, 1.4, t) - 2.06 * smooth(2.4, 4.0, t), clean: calm ? 0 : 5.5 * smooth(.45, 1.35, t) - 4.6 * smooth(3.0, 5.0, t), pen, tint: [...tint, Math.min(.5, sp * .16) * (s.seen && power ? 1 : 0) * dt * 14], drop: dr, shed: { v4: shed } }); dye.swap();
        }
      }
      const rp = new Float32Array(NRIP * 4); rips.forEach((r, n) => rp.set([r.x, r.y, r.t, r.a], n * 4));
      const top = { dt, asp, time: clock, N: { t: N, i: 7 }, T: { t: dye.a.t, i: 0 }, k0: PIG[0], k1: PIG[1], k2: PIG[2], rip: { v4: rp } };
      const foot = calm ? 1 : smooth(2.9, 3.6, wall - .22); /* scrolling goes in on the red crown of the one carp, until there is nothing but red */
        const spot = koi.crown(), u = spot && !calm && t > 2 ? clamp01(s.dive || 0) * smooth(2, 3.3, t) : 0, k = u > 0 ? Math.pow(.036 * spot.L / Math.hypot(asp / 2, .5), Math.pow(u, 1.3)) : 1, c = u > 0 ? smooth(0, .55, u) : 0, lens = u > 0 ? [spot.x - (spot.x + (asp / 2 - spot.x) * c) * k, spot.y - (spot.y + (.5 - spot.y) * c) * k, k] : [0, 0, 1];
        run(grains ? wet ? DUST : BARE : PAGE, null, { ...top, ...(grains ? { D: { t: burst.acc.t, i: 4 }, gain: burst.gain(), rest: burst.tone() } : {}), side: 0, spill: 9, foot: foot * (1 - smooth(0, .2, u)), lens, room: u > 0 ? [spot.x, spot.y, .62 * smooth(.02, .50, u)] : [0, 0, 0] }); if (calm || t > 1.75) koi.draw(W, H, clock, calm ? 1 : smooth(1.8, 3.1, t), foot * (1 - smooth(0, .2, u)), N, lens, 1 - smooth(.15, .42, u));
    }
  };
}

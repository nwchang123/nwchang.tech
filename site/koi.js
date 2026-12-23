/* What lives around the name: lotus leaves washed in at the corners, and carp made of the same ink.
   A carp is a head that steers and a spine that follows it; everything else is painted in the spine's own coordinates. */
const makeKoi = (gl, quad, noise) => {
  const M = 18;
  const POND = quad(noise + `uniform sampler2D T;uniform vec4 leaf[4];
vec2 pad(vec2 p,vec4 L){vec2 q=(p-L.xy)/L.z;float r=length(q);if(r>1.4||L.z<=0.)return vec2(0.);vec2 u=q/(r+1e-4);float th=atan(u.y,u.x),k=L.w;
  float edge=1.+.05*sin(th*3.+k)+.035*sin(th*5.+k*2.3)+.16*(vn(u*2.6+k)-.5)+.035*(vn(q*26.+k)-.5),m=smoothstep(edge+.010,edge-.010,r);
  float str=vn(u*7.+r*.9+k)*.6+vn(u*19.-r*1.4+k)*.4,wash=vn(q*1.9+k*3.)*.62+vn(q*5.3+9.+k)*.38,g=smoothstep(.26,.80,wash*.66+str*.44),D=mix(.12,.56,g*g);
  D*=mix(1.35,.62,smoothstep(.10,1.,r));
  float a=th/6.2831853*15.+.30*(vn(u*3.+r*1.7+k)-.5),d=(.5-abs(fract(a)-.5))*6.2831853*r/15.,f=max(r-.52,0.)*.20;
  D*=1.-.72*smoothstep(.012,.003,abs(d-f))*smoothstep(.07,.16,r)*smoothstep(1.02,.8,r);D*=1.-.8*smoothstep(.075,.055,r);
  D+=.20*exp(-pow((edge-.018-r)/.013,2.))*(.25+1.1*vn(u*9.+k*5.));return vec2(D,m);}
void main(){float w=texture(T,tc).a;vec2 p=vec2(tc.x*asp,tc.y);vec3 d=vec3(0.);float a=0.;
  for(int i=0;i<4;i++){vec2 l=pad(p,leaf[i]);d=mix(d,l.x*mix(vec3(1.55,.50,.16),vec3(1.05,.95,.90),smoothstep(.20,.62,l.x)),l.y);a=max(a,l.y*.62);}
  o=vec4(mix(d,vec3(1.2),w),max(a*(1.-w),w));}`);
  const FISH = quad(noise + `#define M ${M}
uniform vec4 sp[M],kind,look;uniform float foot;uniform vec3 lens;uniform vec2 seg;const mat3 K=mat3(5.6,2.35,.22, .22,3.5,1.15, .05,.42,4.4);
/* how far along the fish, how far to its side, and which way it runs there */
vec2 along(vec2 p){float b=1e3;vec2 r=vec2(0.,1.);for(int i=int(seg.x);i<int(seg.y);i++){vec4 a=sp[i],e=sp[i+1];float d0=dot(p-a.xy,a.zw),d1=dot(p-e.xy,e.zw);if((d0<0.&&i>0)||(d1>=0.&&i<M-2))continue;float t=clamp(d0/(d0-d1+1e-9),0.,1.);vec2 m=p-mix(a.xy,e.xy,t);float l=dot(m,m);if(l<b){b=l;vec2 n=mix(a.zw,e.zw,t);r=vec2((float(i)+t)/float(M-1),sign(n.x*m.y-n.y*m.x)*sqrt(l));}}return r;}
/* the grain of the pigment: finer and finer as the lens goes in */
float grain(vec2 p){float n=0.,f=60.;for(int i=0;i<6;i++){float k=smoothstep(700.,240.,f*lens.z);if(k<=0.)break;n+=(vn(p*f+float(i)*7.)*.5+vn(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*f*1.31+float(i)*13.)*.5-.5)*k;p=vec2(p.x*.766-p.y*.643,p.x*.643+p.y*.766);f*=2.3;}return n;}
float girth(float x){float h=min(x/.34,1.);return pow(max(1.-(1.-h)*(1.-h),0.),.62)*mix(1.,.15,smoothstep(.28,1.02,x));}
/* a fan of soft rays: pectoral and belly fins */
float fan(vec2 p,int i,float side,float at,float len,float open){vec2 t=sp[i].zw,n=vec2(-t.y,t.x)*side,c=sp[i].xy+n*at,d=n*cos(open)+t*sin(open),q=p-c;float r=length(q)/len,a=atan(d.x*q.y-d.y*q.x,dot(q,d))*side;
  if(r>1.2||abs(a)>.8)return 0.;float e=1.-.50*smoothstep(-.25,.60,a)-.16*vn(vec2(a*15.,kind.x)),y=vn(vec2(a*20.+kind.x,r*.7));return smoothstep(e,e-.30,r)*smoothstep(.50,.30,abs(a))*(.25+.95*y*y)*mix(1.15,.34,r);}
void main(){vec2 p=lens.xy+vec2(tc.x*asp,tc.y)*lens.z;p+=(vec2(vn(p*46.+kind.x),vn(p*46.+kind.x+17.))-.5)*.0030;float L=kind.y,G=look.x,B=.64;
  vec2 c=along(p);float x=c.x/B,w=max(girth(min(x,1.)),.001)*G,v=c.y/w,ink=0.,red=0.;
  /* fins lie under the body: they are drawn only where it does not cover them */
  float beat=look.y,body=smoothstep(1.,1.-.0035/w,abs(v))*step(c.x,B+.01)*step(.0005,c.x),shade=.075*smoothstep(.0,.05,c.x)*smoothstep(.80,.45,c.x);
  if(body<1.){for(int k=0;k<2;k++){float s=k==0?1.:-1.;ink=max(ink,.80*fan(p,3,s,G*.30,G*3.7,.80+.26*sin(beat*.5+float(k)*1.3)));ink=max(ink,.60*fan(p,7,s,G*.12,G*2.2,1.02+.14*sin(beat*.5+1.+float(k))));}
  float tt=clamp((c.x-B+.03)/(1.-B+.03),0.,1.);if(tt>0.){float wt=G*(.17+2.05*pow(tt,1.35)),q=c.y/wt,end=.72+.27*pow(abs(q),1.3)-.10*vn(vec2(q*6.,kind.x));
    ink=max(ink,smoothstep(1.,.72,abs(q))*smoothstep(end,end-.30,tt)*mix(1.30,.22,pow(tt,.6))*(.18+1.15*pow(vn(vec2(q*9.+kind.x,tt*1.1)),1.6))*(.75+.5*vn(vec2(q*21.,tt*2.))));}
  vec2 sh=along(p+vec2(-.016,.026));float sw=girth(min(sh.x/B,1.))*G+smoothstep(B,1.,sh.x)*G*.9;shade=.075*smoothstep(.020,-.016,abs(sh.y)-sw*.9)*smoothstep(.0,.05,sh.x)*smoothstep(.80,.45,sh.x);}
  if(body>0.){float z=1.-v*v,g=vn(vec2(x*3.6+kind.x,v*.85+kind.x*3.))*.64+vn(vec2(x*9.+kind.x,v*2.+9.))*.36,blk=smoothstep(.55-kind.z*.20,.68-kind.z*.20,g+(vn(p*90.)-.5)*.10)*smoothstep(-.02,.10,x);
    float cr=length(vec2((x-.135)*B*L,c.y))/(.0445*L),gn=grain(p),wv=(vn(p*70.)-.5)*.10+(vn(p*230.)-.5)*.05,rd=kind.w*smoothstep(1.05,.93,cr+wv),halo=kind.w*exp(-pow((cr+wv-.95)/.055,2.));blk*=1.-kind.w*smoothstep(.36,.27,x);
    vec2 h=vec2(x*30.,v*4.6);h.y+=.5*mod(floor(h.x),2.);vec2 f=fract(h)-.5;float net=smoothstep(.16,.02,abs(length(vec2(f.x+.35,f.y))-.62))*smoothstep(.20,.32,x)*smoothstep(1.,.8,x)*z;
    float b=.022+.12*(1.-z)*(1.-z)+blk*(1.25+1.*vn(p*60.))*(.60+.40*z)+.11*net*(1.-.7*blk)*(.4+.9*vn(vec2(x*5.,v)+kind.x));
    b+=.42*smoothstep(.82,.98,abs(v))*(.35+.9*vn(vec2(x*8.,sign(v)*3.+kind.x)));
    b+=1.0*smoothstep(.17,.03,abs(v-.10*sin(beat*.5)))*smoothstep(.30,.40,x)*smoothstep(.74,.60,x)*(.5+.6*vn(vec2(x*40.,2.)));
    b+=.40*(1.-.45*kind.w)*smoothstep(.022,.006,abs(x-.215+.05*v*v))*smoothstep(1.,.75,abs(v));
    b+=2.2*smoothstep(L*.0100,L*.0055,length(vec2((x-.088)*B*L,(abs(v)-.74)*w)));
    b*=1.-.85*rd;b+=b*gn*.5;ink=mix(ink,b,body);red=(rd*(.80+.22*vn(p*38.)+gn*.40)+halo*.22)*body;}
  float gr=.86+.28*vn(p*vec2(420.,130.));ink*=gr*look.z;red*=gr*look.z;float fade=1.-foot*(1.-clamp(tc.y/.12,0.,1.));
  o=vec4(exp(-(K*(mix(vec3(1.45,.72,.34),vec3(1.),smoothstep(.10,.95,ink))*ink*.74*fade))-vec3(.30,2.15,2.55)*red*fade-shade*look.z*fade*vec3(1.05,1.,.92)),1.);}`);
  let fish = [], asp = 1, seen = 0, lx = 0, ly = 0, t = 0;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
  /* they come out of the arms of the splash, clear of the letters, heads outward */
  function hatch(a, still) {
    asp = a; t = 0; seen = 0; const tall = a < 1, S = tall ? .62 : 1, spec = tall ? [[.27, 3.1, .30, 1], [.23, 8.4, .95, 0]] : [[.40, 3.1, .30, 1], [.35, 8.4, .95, 0], [.26, 14.7, .55, .0]];
    const home = tall ? [[.62, .84, 2.6], [.30, .17, -.35]] : [[.74, .20, .20], [.27, .83, 3.0], [.55, .90, -.2]], a0 = Math.random() * 6.28;
    fish = spec.map(([L, seed, black, red], i) => { const h = still ? home[i][2] : a0 + i / spec.length * 6.28, x = still ? home[i][0] * a : a / 2 + Math.cos(h) * .16, y = still ? home[i][1] : .5 + (Math.sin(h) < 0 ? -1 : 1) * .24 + Math.sin(h) * .04; return { L: L * (tall ? .92 : 1), seed, black, red, x, y, a: h, v: still ? 0 : .62 * S, ph: i * 2, way: i / spec.length * 6.28 + a0, dir: i % 2 ? -1 : 1, n: Array.from({ length: M }, (_, k) => ({ x: x - Math.cos(h + (still ? k * .05 * (i % 2 ? 1 : -1) : 0)) * L * k / (M - 1) * (still ? 1 : .35), y: y - Math.sin(h + (still ? k * .05 * (i % 2 ? 1 : -1) : 0)) * L * k / (M - 1) * (still ? 1 : .35) })) }; });
  }
  return {
    POND, FISH, hatch, get count() { return fish.length; },
    /* the corners the leaves grow in from */
    leaves(a) { const s = a < 1; return new Float32Array(s ? [.02, .06, .20, 2.2, a - .02, .955, .175, 5.1, a - .19, 1.0, .075, 8.3, 0, 0, 0, 0] : [.13, -.03, .37, 2.2, a - .10, 1.03, .33, 5.1, a - .47, .985, .125, 8.3, .47, .015, .085, 11.7]); },
    /* a tap sends them off, a resting hand brings them over */
    scare(x, y) { for (const f of fish) { const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy); if (d < .5) { f.v = Math.max(f.v, .75 * (1 - d)); f.flee = 1.1; f.fa = Math.atan2(dy, dx); } } },
    step(dt, m) {
      t += dt; if (m.seen && Math.hypot(m.x - lx, m.y - ly) > .002) seen = 4; seen -= dt; lx = m.x; ly = m.y;
      let near = -1, best = .75; if (seen > 0) fish.forEach((f, i) => { const d = Math.hypot(f.x - m.x, f.y - m.y); if (d < best) { best = d; near = i; } });
      fish.forEach((f, i) => {
        f.way += dt * f.dir * (.16 + i * .03); let gx = asp / 2 + Math.cos(f.way) * (asp / 2 - (asp < 1 ? .10 : .22)), gy = .5 + Math.sin(f.way) * (asp < 1 ? .27 : .36), cruise = asp < 1 ? .07 : .10;
        if (i === near) { const w = f.way * 5; gx = m.x + Math.cos(w) * .09; gy = m.y + Math.sin(w) * .09; cruise = .10 + Math.min(.16, best * .4); }
        f.flee = Math.max(0, (f.flee || 0) - dt); const want = f.flee > 0 ? f.fa : Math.atan2(gy - f.y, gx - f.x), keep = t < .7 && !f.flee ? 0 : 1;
        const turn = wrap(want - f.a), most = (.22 + f.v * 4.4) * dt; f.a += Math.max(-most, Math.min(most, turn * dt * 2.4)) * keep; f.v += (cruise - f.v) * (1 - Math.exp(-dt * 1.5)); f.ph += dt * (3.2 + f.v * 26);
        const mx = .05, a = f.a + Math.sin(f.ph) * .10; f.x = Math.max(mx, Math.min(asp - mx, f.x + Math.cos(a) * f.v * dt)); f.y = Math.max(mx, Math.min(1 - mx, f.y + Math.sin(a) * f.v * dt));
        const n = f.n, s = f.L / (M - 1); n[0].x = f.x; n[0].y = f.y; let dir = f.a + Math.PI; for (let k = 1; k < M; k++) { const lim = k < 9 ? .11 : .17; dir += Math.max(-lim, Math.min(lim, wrap(Math.atan2(n[k].y - n[k - 1].y, n[k].x - n[k - 1].x) - dir))); n[k].x = n[k - 1].x + Math.cos(dir) * s; n[k].y = n[k - 1].y + Math.sin(dir) * s; }
        /* the beat runs down the body and opens out in the tail */
        const P = f.pose = f.pose || new Float32Array(M * 4), q = n.map((c, k) => { const u = k / (M - 1), b = n[Math.max(0, k - 1)], e = n[Math.min(M - 1, k + 1)], dx = e.x - b.x, dy = e.y - b.y, l = Math.hypot(dx, dy) || 1, A = f.L * (.006 + .062 * u * u) * Math.min(1.5, .55 + f.v * 3.5) * Math.sin(f.ph - u * 5.2); return [c.x - dy / l * A, c.y + dx / l * A]; });
        q.forEach((c, k) => { const b = q[Math.max(0, k - 1)], e = q[Math.min(M - 1, k + 1)], dx = e[0] - b[0], dy = e[1] - b[1], l = Math.hypot(dx, dy) || 1; P.set([c[0], c[1], dx / l, dy / l], k * 4); });
      });
    },
    /* what each tail does to the water: a push, and a breath of ink */
    wake: dt => fish.map(f => { const p = f.pose, k = 13 * 4, w = Math.cos(f.ph - 3.9); return p ? { x: p[k], y: p[k + 1], vx: (Math.cos(f.a) * -.25 + -p[k + 3] * w * .9) * f.v * dt * 9, vy: (Math.sin(f.a) * -.25 + p[k + 2] * w * .9) * f.v * dt * 9, r: f.L * .075, tx: p[M * 4 - 8], ty: p[M * 4 - 7], ink: Math.min(1, f.v * 5) * (.35 + .65 * Math.pow(.5 + .5 * Math.sin(f.ph * .31), 2)), warm: f.red } : null; }).filter(Boolean),
    /* the red crown on the one that wears it */
    crown() { const f = fish.find(f => f.red && f.pose); if (!f) return null; const p = f.pose, a = 4, b = 8, t = .47, m = i => p[a + i] * (1 - t) + p[b + i] * t; return { x: m(0), y: m(1), L: f.L }; },
    draw(W, H, now, show, foot, N, lens = [0, 0, 1], others = 1) {
      gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      for (const f of fish) { if (!f.pose || show <= 0) continue; let a = 9, b = 9, c = -9, d = -9; for (let k = 0; k < M; k++) { a = Math.min(a, f.pose[k * 4]); c = Math.max(c, f.pose[k * 4]); b = Math.min(b, f.pose[k * 4 + 1]); d = Math.max(d, f.pose[k * 4 + 1]); } const m = f.L * .24 + .03, at = (v, i) => (v - lens[i]) / lens[2] * H, X = Math.max(0, Math.floor(at(a - m, 0))), Y = Math.max(0, Math.floor(at(b - m, 1))), X2 = Math.min(W, Math.ceil(at(c + m, 0))), Y2 = Math.min(H, Math.ceil(at(d + m, 1))); if (X2 <= X || Y2 <= Y) continue;
        let from = M, to = 0; for (let k = 0; k < M - 1; k++) { const q = k * 4, e = f.L * .17 + .05, P = f.pose, x0 = Math.min(P[q], P[q + 4]) - e, x1 = Math.max(P[q], P[q + 4]) + e, y0 = Math.min(P[q + 1], P[q + 5]) - e, y1 = Math.max(P[q + 1], P[q + 5]) + e; if (x1 > lens[0] && x0 < lens[0] + asp * lens[2] && y1 > lens[1] && y0 < lens[1] + lens[2]) { from = Math.min(from, k); to = k + 1; } } if (to <= from) { from = 0; to = M - 1; } gl.scissor(X, Y, X2 - X, Y2 - Y);
        FISH.set({ asp, N: { t: N, i: 7 }, sp: { v4: f.pose }, kind: [f.seed, f.L, f.black, f.red], look: [f.L * .088, f.ph, show * (f.red ? 1 : others), 0], foot, lens, seg: [from, to] }); kit.tri(gl); }
      gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
    }
  };
};

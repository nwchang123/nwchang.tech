/* Everything below the opening is one sheet of water. On its light side there is paper, on its dark side there is ink,
   and a front of ink runs back and forth between the two. */
function makeDeep(gl) {
  const spare = kit.tex(gl, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE), all = [];
  const prog = (vs, fs) => { const o = { ready: () => false, go() { const p = kit.prog(gl, vs, fs, true); o.set = p.set; o.ready = p.ready; } }; all.push(o); return o; };
  const SMALL = `#version 300 es
precision highp float;in vec2 tc;out vec4 o;uniform sampler2D V,A;uniform float dt,asp;
`;
  const HEAD = `#version 300 es
precision highp float;in vec2 tc;out vec4 o;uniform float dt,asp,tm,H1;
${NOISE}
const mat3 K=mat3(5.6,2.35,.22, .22,3.5,1.15, .05,.42,4.4);
/* the same three inks, seen glowing in the dark instead of staining the light */
const mat3 G=mat3(.03,.16,.95, .85,.05,.22, 1.,.50,.06);
float grit(vec2 f){return fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453)-.5;}
`;
  /* ---- water: rings that travel */
  const RIPPLE = prog(QUAD, SMALL + `uniform vec4 pen,hit[3];uniform float penw;void main(){vec2 e=1./vec2(textureSize(V,0));vec2 c=texture(V,tc).rg;float s=texture(V,tc+vec2(e.x,0)).r+texture(V,tc-vec2(e.x,0)).r+texture(V,tc+vec2(0,e.y)).r+texture(V,tc-vec2(0,e.y)).r;
float h=(2.*c.r-c.g+.42*(s-4.*c.r));h=mix(h,s*.25,.012)*.9935;vec2 p=vec2(tc.x*asp,tc.y),d=p-pen.xy,z=pen.zw-pen.xy;d-=z*clamp(dot(d,z)/(dot(z,z)+1e-6),0.,1.);h-=penw*exp(-dot(d,d)/.00042);
for(int i=0;i<3;i++){vec2 q=p-hit[i].xy;float r=length(q)/hit[i].z;h-=hit[i].w*(1.-r*r*.5)*exp(-r*r);}o=vec4(clamp(h,-1.,1.),c.r,0,1);}`);
  /* ---- the ink that can be stirred */
  const CURL = prog(QUAD, SMALL + `void main(){vec2 e=1./vec2(textureSize(V,0));o=vec4((texture(V,tc+vec2(e.x,0)).y-texture(V,tc-vec2(e.x,0)).y-texture(V,tc+vec2(0,e.y)).x+texture(V,tc-vec2(0,e.y)).x)*40.,0,0,1);}`);
  const DIV = prog(QUAD, SMALL + `void main(){vec2 e=1./vec2(textureSize(V,0));o=vec4(.5*(texture(V,tc+vec2(e.x,0)).x-texture(V,tc-vec2(e.x,0)).x+texture(V,tc+vec2(0,e.y)).y-texture(V,tc-vec2(0,e.y)).y),0,0,1);}`);
  const PRES = prog(QUAD, SMALL + `void main(){vec2 e=1./vec2(textureSize(V,0));o=vec4((texture(V,tc+vec2(e.x,0)).r+texture(V,tc-vec2(e.x,0)).r+texture(V,tc+vec2(0,e.y)).r+texture(V,tc-vec2(0,e.y)).r-texture(A,tc).r)*.25,0,0,1);}`);
  const GRAD = prog(QUAD, SMALL + `void main(){vec2 e=1./vec2(textureSize(A,0));o=vec4(texture(V,tc).xy-.5*vec2(texture(A,tc+vec2(e.x,0)).r-texture(A,tc-vec2(e.x,0)).r,texture(A,tc+vec2(0,e.y)).r-texture(A,tc-vec2(0,e.y)).r),0,1);}`);
  const FLOW = prog(QUAD, SMALL + `uniform sampler2D C,T;uniform vec4 pen,penv,hit[3];uniform float shift,sink;void main(){vec2 at=tc+vec2(0.,shift),v=texture(V,at).xy;v=texture(V,at-dt*v*vec2(1./asp,1.)).xy;vec2 e=1./vec2(textureSize(V,0)),p=vec2(tc.x*asp,tc.y);
float l=texture(C,at-vec2(e.x,0)).r,r=texture(C,at+vec2(e.x,0)).r,b=texture(C,at-vec2(0,e.y)).r,t=texture(C,at+vec2(0,e.y)).r,c=texture(C,at).r;vec2 g=vec2(abs(t)-abs(b),abs(l)-abs(r));g/=length(g)+1e-4;v+=g*c*dt*.055;
vec3 k=texture(T,at).rgb;v.y-=dot(k,vec3(1.))*dt*sink;
vec2 d=p-pen.xy,s=pen.zw-pen.xy;d-=s*clamp(dot(d,s)/(dot(s,s)+1e-6),0.,1.);v=mix(v,penv.xy,exp(-dot(d,d)/(penv.z*penv.z))*penv.w);
for(int i=0;i<3;i++){vec2 q=p-hit[i].xy;float w=length(q);v+=q/(w+1e-3)*hit[i].w*1.0*exp(-pow((w-hit[i].z*1.4)/(hit[i].z*1.3),2.));}
v*=exp(-dt*.9);vec2 m=min(tc,1.-tc)*vec2(asp,1.);v*=smoothstep(0.,.03,min(m.x,m.y));o=vec4(v,0.,1.);}`);
  const DYE = prog(QUAD, SMALL + `uniform vec4 src[4],hue[4];uniform float shift,keep;void main(){vec2 at=tc+vec2(0.,shift),v=texture(A,tc).xy*vec2(1./asp,1.)*dt,p=vec2(tc.x*asp,tc.y),e=1./vec2(textureSize(V,0));vec3 d=vec3(texture(V,at-v*1.3).r,texture(V,at-v).g,texture(V,at-v*.75).b);
vec3 n=(texture(V,at+vec2(e.x,0)).rgb+texture(V,at-vec2(e.x,0)).rgb+texture(V,at+vec2(0,e.y)).rgb+texture(V,at-vec2(0,e.y)).rgb)*.25;d=mix(d,n,.03);d*=exp(-dt*keep*vec3(.55,.7,.85));
for(int i=0;i<4;i++){vec2 q=p-src[i].xy;d+=hue[i].rgb*src[i].w*exp(-dot(q,q)/(src[i].z*src[i].z));}o=vec4(min(d,vec3(1.7)),1.);}`);
  /* ---- Mars, from the maps the project itself uses */
  const MARS = prog(QUAD, HEAD + `uniform sampler2D C,R,T;uniform mat3 rot;uniform vec4 ball,spark,stop[9],word;uniform vec3 sun;uniform float gloss;
void main(){vec2 p=vec2(tc.x*asp,tc.y),q=(p-ball.xy)/ball.z;float d=length(q),px=1.5/(ball.z*H1);
  /* smoke of ink in the dark around it */
  vec2 w=p*1.25+vec2(tm*.012,-tm*.008);float a=fbm(w+fbm(w*1.7+3.)*1.3),b=fbm(w*1.4+9.+a*1.6),near=exp(-max(d-1.,0.)*ball.z*2.6);
  vec3 c=vec3(.0035,.0045,.0085)+G*vec3(pow(a,2.6)*.62,pow(b,3.6)*.52,pow(1.-abs(a-b)*1.6,9.)*.05)*(.20+.75*near);
  vec3 L=sun;
  float lit=smoothstep(-.35,.75,dot(normalize(vec3(q,.0)+1e-4),normalize(vec3(L.xy,.0))));
  c+=mix(vec3(.10,.22,.70),vec3(1.,.42,.14),lit)*exp(-max(d-1.,0.)*ball.z*34.)*.20*lit*(1.-gloss)*step(1.,d);
  if(d<1.+px*2.){vec2 qq=q*min(1.,.9995/max(d,1e-4));vec3 v=vec3(qq,sqrt(max(1.-dot(qq,qq),0.))),s=rot*v;
    float lon=atan(-s.z,s.x)/6.2831853+.5,lat=asin(clamp(s.y,-1.,1.))/3.1415927+.5,lo2=fract(lon+.5)-.5;vec2 ga=dFdx(vec2(lon,lat)),gb=dFdy(vec2(lon,lat)),ha=dFdx(vec2(lo2,lat)),hb=dFdy(vec2(lo2,lat));bool k=abs(ga.x)+abs(gb.x)<=abs(ha.x)+abs(hb.x);
    vec2 u=vec2(k?lon:lo2,lat),dx=k?ga:ha,dy=k?gb:hb;vec3 al=pow(textureGrad(C,u,dx,dy).rgb,vec3(2.2));
    vec2 e=vec2(1.4/2048.,1.4/1024.);float hx=textureGrad(R,u+vec2(e.x,0),dx,dy).r-textureGrad(R,u-vec2(e.x,0),dx,dy).r,hy=textureGrad(R,u+vec2(0,e.y),dx,dy).r-textureGrad(R,u-vec2(0,e.y),dx,dy).r;
    vec3 E=normalize(vec3(s.z,0.,-s.x)+1e-5),N3=cross(s,E),nb=normalize(s-(hx*E+hy*N3)*7.),Lb=rot*L;float g=dot(s,Lb),nl=dot(nb,Lb),df=smoothstep(-.04,1.,nl)*smoothstep(-.10,.16,g);
    vec3 m=pow(al,vec3(1.22))*vec3(1.34,.92,.66)*df*2.35+vec3(.0002,.0004,.0012);
    m+=vec3(.010,.040,.22)*exp(-pow((g-.02)/.10,2.))*.16;m+=vec3(1.,.40,.14)*pow(1.-v.z,3.2)*smoothstep(-.1,.7,g)*.34;m=pow(1.-exp(-m*1.55),vec3(.4545));
    vec2 z=v.xy-vec2(-.36,.40);float win=smoothstep(.34,.25,abs(dot(z,vec2(.7071))))*smoothstep(.15,.09,abs(dot(z,vec2(-.7071,.7071))));vec3 bead=vec3(.006,.008,.014)+vec3(.9,.95,1.)*win*.9+vec3(.12,.18,.42)*smoothstep(.72,1.,d)*smoothstep(-.2,1.,dot(v.xy,vec2(.6,-.8)));
    c=mix(c,mix(m,bead,gloss),smoothstep(1.+px,1.-px,d));}
  for(int i=0;i<9;i++){float r=length(p-stop[i].xy),on=stop[i].z;if(on>0.){c=mix(c,vec3(1.,.93,.82),on*smoothstep(.0042,.0030,r)*.95);c+=vec3(1.,.62,.25)*on*(exp(-r*r/.00006)*.22+stop[i].w*smoothstep(.0014,.0004,abs(r-.019))*.8);}}
  if(spark.w>0.){float r=length(p-spark.xy);c+=spark.w*(vec3(1.,.55,.16)*(exp(-r*r/.0011)*.42+exp(-r*110.)*.9)+vec3(1.,.95,.85)*smoothstep(.0075,.0045,r));}
  if(word.y>0.){vec2 u=vec2(tc.x,tc.y-word.x);if(u.y>0.&&u.y<1.){float t=textureLod(T,u,0.).r,n=fbm(p*vec2(5.,8.))*.6+fbm(p*31.)*.4,on=smoothstep(n-.05,n+.10,word.y*1.2);c=mix(c,vec3(.985),t*on);c+=G*vec3(1.2,.3,.6)*textureLod(T,u,3.).r*on*(1.-word.y)*.6;}}
  o=vec4(c,1.);}`);
  const ARC = prog(`#version 300 es
precision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec2 s;uniform mat3 rot;uniform vec4 ball;uniform float asp,wide;out vec4 v;
vec3 at(vec4 q){vec3 w=q.xyz*(1.+q.w);return vec3(dot(rot[0],w),dot(rot[1],w),dot(rot[2],w));}
void main(){vec3 p=at(a),q=at(b);vec2 d=q.xy-p.xy;d=vec2(-d.y,d.x)/(length(d)+1e-6);vec2 z=ball.xy+ball.z*p.xy+d*s.x*wide;v=vec4(p.z,length(p.xy),s.y,s.x);gl_Position=vec4(z.x/asp*2.-1.,z.y*2.-1.,0.,1.);}`,
  `#version 300 es
precision highp float;in vec4 v;out vec4 o;uniform float prog,show;void main(){if(v.x<0.&&v.y<1.)discard;float edge=smoothstep(1.,.35,abs(v.w)),gone=smoothstep(prog+.004,prog-.004,v.z),dash=smoothstep(.42,.50,abs(fract(v.z*22.)-.5)*2.),dim=mix(1.,.35,smoothstep(0.,-.4,v.x)),a=edge*show*dim*mix(.34*dash,1.,gone),hot=exp(-max(prog-v.z,0.)*3.5)*gone;o=vec4(mix(vec3(.95,.62,.30),vec3(1.,.90,.74),hot)*a,a*.6);}`);
  /* ---- paper: a prescription pressed into it, and the cabinet its medicines come from, printed in ink */
  const PAPER = prog(QUAD, HEAD + `uniform sampler2D T,G2;uniform vec4 word,L[4],cab,cell,O[5];
float box(vec2 q,vec2 h,float r){q=abs(q)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
/* one drawer front: how much of each ink lies here, and in w how far it covers the paper */
vec4 face(vec2 f,vec2 id,vec2 p,float px){vec2 q=(f-.5)*cell.xy;float d=box(q,cell.xy*.5-cell.y*.030,cell.y*.03)+(vn(p*150.)-.5)*.0030+(vn(p*41.)-.5)*.0026,on=smoothstep(px,-px,d);if(on<=0.)return vec4(0.);
  float s=dot(id,vec2(7.1,3.3)),a=fbm(p*vec2(5.,9.)+s),b=vn(vec2(p.x*7.+s,p.y*330.)),n=.62+1.15*(a-.35)+.45*exp(d*95.)-.55*smoothstep(.62,.95,b)*smoothstep(.35,.95,vn(p*vec2(6.,14.)+s*1.7));
  vec2 u=(f-vec2(.29,.075))/vec2(.42,.60);float w=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)w=texture(G2,vec2((id.x+u.x)/6.,1.-(id.y+u.y)/5.)).r;n*=1.-.95*w;
  float r=length((f-vec2(.5,.815))*cell.xy)/cell.y,g=smoothstep(.013,.004,abs(r-.062));vec3 k=vec3(1.06,.90,.82)+vec3(.35,-.05,-.12)*(a-.5)*3.;return vec4(mix(k*max(n,0.)*.86,vec3(.0,.16,.50),g),on);}
void main(){vec2 p=vec2(tc.x*asp,tc.y);float f=vn(p*vec2(420.,120.))*.5+vn(p*vec2(130.,460.)+9.)*.5,px=1.2/H1;vec3 c=vec3(1.-.016*f);vec2 u=vec2(tc.x,tc.y-word.x);
  if(cab.w>0.){vec2 g=vec2(p.x-cab.x,cab.y+word.x-p.y)/cell.xy,id=floor(g);
    if(id.x>=0.&&id.x<cell.z&&id.y>=0.&&id.y<cell.w){float open=0.;for(int i=0;i<5;i++)if(O[i].z>.004&&O[i].x==id.x&&O[i].y==id.y)open=1.;if(open<.5){vec4 k=face(g-id,id,p,px);c*=exp(-(K*k.rgb)*k.w);}}
    for(int i=0;i<5;i++)if(O[i].z>.004){float o=O[i].z;vec2 h=(g-O[i].xy-.5)*cell.xy;if(abs(h.x)>cell.x*.8||h.y<-cell.y*.6||h.y>cell.y*1.5)continue;
      float s=1.+.13*o,dy=.64*o*cell.y,hole=box(h,cell.xy*.5-cell.y*.030,cell.y*.03);c=mix(c,vec3(.020,.018,.030),smoothstep(px,-px,hole));
      vec2 q=vec2(h.x,h.y-dy)/s;float sh=box(q-vec2(0.,cell.y*.075),cell.xy*.47,cell.y*.05);c*=1.-.42*o*smoothstep(cell.y*.16,-cell.y*.10,sh);
      /* the tray, seen from a little above, and what lies in it */
      float y0=-cell.y*.36,y1=dy-cell.y*.44*s,t=(h.y-y0)/max(y1-y0,1e-4);if(t>0.&&t<1.&&o>.05){float hw=mix(cell.x*.40,cell.x*.47*s,t),e=abs(h.x)-hw;vec2 z=vec2(h.x/hw,t);vec2 y2=vec2(h.x,(h.y-y0)*2.2)/cell.y*30.+O[i].xy*5.;float m=vn(y2+vn(y2*.7)*1.6)*.55+vn(y2*2.3+4.)*.45,lip=smoothstep(-.006,-.010,e)*smoothstep(0.,.16,t);
        vec3 hue=O[i].w<.5?vec3(.10,1.25,.55):O[i].w<1.5?vec3(.05,.35,1.15):O[i].w<2.5?vec3(.9,.25,.08):O[i].w<3.5?vec3(.55,.95,.95):vec3(.12,.55,.95);vec3 heap=exp(-(K*hue)*(.22+1.15*smoothstep(.72,.25,m)))*mix(.55,1.08,smoothstep(.0,.8,t));c=mix(c,mix(vec3(.05,.045,.065),heap,lip),smoothstep(px,-px,e));}
      vec4 k=face(q/cell.xy+.5,O[i].xy,p-vec2(0.,-dy),px);c=mix(c,vec3(.985),o*smoothstep(.0065+px,.0065-px,box(q,cell.xy*.5-cell.y*.030,cell.y*.03)));c=mix(c,vec3(.985)*exp(-(K*k.rgb)),k.w);}}
  if(word.y>0.&&u.y>0.&&u.y<1.){vec2 e=vec2(1.3/(H1*asp),1.3/H1);float m=textureLod(T,u,0.).r,hi=textureLod(T,u+e*vec2(1.,-1.),1.).r,lo=textureLod(T,u-e*vec2(1.,-1.),1.).r;
    c*=1.-.085*m;c-=(hi-lo)*vec3(.19,.185,.17);
    float a=0.,k=0.,sc=1.;for(int i=0;i<4;i++)if(abs(u.y-L[i].x)<L[i].y&&L[i].w>0.){vec2 q=vec2(p.x-L[i].z,(u.y-L[i].x)*1.5);a=smoothstep(L[i].w+.035,L[i].w-.05,length(q)+(fbm(p*vec2(9.,16.))-.5)*.30);k=float(i);sc=L[i].y/.046;}
    if(a>0.){vec2 w=(vec2(vn(p*70./sc),vn(p*70./sc+9.))-.5)*vec2(.0026/asp,.0026)*sc;vec2 w2=(vec2(fbm(p*38./sc+5.),fbm(p*38./sc+50.))-.47)*vec2(.015/asp,.015)*sc;float b=smoothstep(.30,.62,textureLod(T,u+w,.4).r),h=max(smoothstep(.22,.60,textureLod(T,u+w2,1.6+log2(sc)).r)-b,0.),z=smoothstep(.10,.75,textureLod(T,u+w2*2.2+vec2(0.,.0045*sc),3.2+log2(sc)).r)*(1.-b);vec3 hue=k==3.?vec3(1.5,.16,.02):mod(k,3.)<.5?vec3(1.,.25,.05):mod(k,3.)<1.5?vec3(.45,.95,.10):vec3(.30,.35,1.);
      float g=.86+.3*vn(p*46.);c*=exp(-(K*((k==3.?vec3(1.5,.50,.06):vec3(1.25,1.15,1.05))*b*g+hue*(h*.40+z*.13*(.3+1.4*fbm(p*17.))))*a));}}
  o=vec4(c,1.);}`);
  /* ---- a sheet in the green of WAYDAZ: the time in ink, and RAWRK printed over it, line first, colour after */
  const POSTER = prog(QUAD, HEAD + `uniform sampler2D T,A,B;uniform vec4 word,glyph[5],size,boxA,boxB,wash;
vec4 pic(sampler2D S,vec4 b,vec2 p){vec2 u=(p-b.xy)/b.zw+.5,v=abs(u-.5);vec4 t=texture(S,clamp(u,0.,1.));return b.w>0.&&max(v.x,v.y)<.5?t:vec4(0.);}
void main(){vec2 p=vec2(tc.x*asp,tc.y),w=vec2(p.x,p.y-word.x);float f=vn(p*vec2(420.,120.))*.5+vn(p*vec2(130.,460.)+9.)*.5;vec3 c=vec3(.838,.972,.292)*(1.-.030*f);c*=1.-.10*smoothstep(.25,1.25,length((tc-vec2(.5,.55))*vec2(1.,1.1)));
  float m=0.;for(int i=0;i<5;i++)if(glyph[i].z>-.5){vec2 u=(w-glyph[i].xy)/size.xy;u+=(vec2(vn(p*60.),vn(p*60.+9.))-.5)*.0045;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)m=max(m,textureLod(T,vec2((glyph[i].z+u.x)/11.,u.y),0.).r);}
  c*=exp(-(K*vec3(1.05,1.02,.80))*m*(.80+.42*fbm(p*5.)+.10*vn(p*90.)));
  float n=fbm(p*5.+wash.w)-.47,R=wash.z-length(w-wash.xy)-n*.30-(vn(p*38.)-.5)*.018,on=smoothstep(0.,.006,R),col=smoothstep(.10,.24,R+(fbm(p*13.)-.5)*.10);vec4 a=pic(A,boxA,w),b=pic(B,boxB,w);
  c=mix(c,c*(1.-a.a)+a.rgb,1.-on);
  float lum=dot(b.rgb,vec3(.30,.59,.11))/max(b.a,.01),line=b.a*smoothstep(.40,.10,lum);c=mix(c,vec3(.035,.045,.050),line*on);c=mix(c,c*(1.-b.a)+b.rgb,on*col);
  /* the wet edge that runs ahead of the colour */
  float live=step(.001,wash.z)*smoothstep(size.w,size.w*.55,wash.z);c*=exp(-(K*vec3(1.1,1.,.85))*exp(-pow((R-.010)/.012,2.))*(.35+1.5*pow(fbm(p*9.+3.),2.))*live);
  o=vec4(c,1.);}`);
  /* ---- fifteen streams of light in the dark, and the frame the last one fills */
  const BACK = prog(QUAD, HEAD + `uniform sampler2D T;uniform vec4 word,goal,mood;
void main(){vec2 p=vec2(tc.x*asp,tc.y),w=vec2(p.x,p.y-word.x);float a=fbm(p*1.5+vec2(tm*.02,-tm*.014)),b=fbm(p*2.1+5.+a);vec3 c=vec3(.0065,.0050,.0072)+vec3(.62,.13,.06)*pow(a*b*2.1,3.)*.22;
  vec2 q=abs(w-goal.xy)-goal.zw*mood.z+.10*goal.w*mood.z;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.10*goal.w*mood.z,on=mood.x*step(.02,mood.z);c+=vec3(1.,.36,.22)*on*(smoothstep(.0016,.0006,abs(d))*.75+exp(-abs(d)*46.)*.10*(.4+mood.y)+smoothstep(0.,-.02,d)*.030*(.3+mood.y)+exp(-max(d,0.)*7.)*.07*mood.y);
  if(word.y>0.){vec2 u=vec2(tc.x,w.y);if(u.y>0.&&u.y<1.){float t=textureLod(T,u,0.).r,n=fbm(p*vec2(5.,8.))*.6+fbm(p*31.)*.4,s=smoothstep(n-.05,n+.10,word.y*1.2);c=mix(c,vec3(.985),t*s);}}
  o=vec4(c,1.);}`);
  const MOTE = prog(`#version 300 es
precision highp float;uniform float asp,tm,H1,many,power;uniform vec4 word,from,turn,goal,mood,hand,lane[15];out vec4 v;out vec3 tint;
uint mixu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float rnd(inout uint s){s=mixu(s+0x9e3779b9u);return float(s>>8)/16777216.;}
vec2 bez(vec2 a,vec2 b,vec2 c,vec2 d,float t){float s=1.-t;return s*s*s*a+3.*s*s*t*b+3.*s*t*t*c+t*t*t*d;}
vec2 way(int i,float f,float j){float k=(7.-float(i))/7.;vec2 a=vec2(from.x,lane[i].x),n=from.w>0.?vec2(k*goal.z*.8,from.w):vec2(-turn.w,k*goal.w*.55),d=goal.xy+n*(from.w>0.?vec2(1.-power*.8,1.):vec2(1.,1.-power*.8)),b=vec2(from.x+from.y,lane[i].x),c=vec2(turn.x,turn.y+k*turn.z),o=bez(a,b,c,d,f),e=bez(a,b,c,d,f+.01)-o;e=vec2(-e.y,e.x)/(length(e)+1e-5);float w=smoothstep(0.,.12,f)*lane[i].w;o+=e*j*(.0045+.0085*w)+e*sin(f*8.+float(i)*2.1+tm*.6)*.007*w;return o;}
void main(){int id=gl_VertexID/6,c=gl_VertexID%6;vec2 q=vec2(c==0||c==3||c==5?-1.:1.,c<2||c==3?-1.:1.);uint s=uint(id)*747796405u+2891336453u;float h1=rnd(s),h2=rnd(s),h3=rnd(s),h4=rnd(s);vec2 p,e=vec2(1.,0.);float al=1.,hot=0.,big=(.55+.9*h3*h3);tint=vec3(1.,.30,.17);
  if(float(id)<many){int i=id%15;float join=1.;if(lane[i].y>2.4){join=smoothstep(2.4,4.4,lane[i].y);i=7;}al=join;float sp=.13*(.7+.6*h2),f=fract(h1+tm*sp),dead=lane[i].y,cut=lane[i].z,j=(h3+h4-1.)*1.35;p=way(i,f,j);vec2 p2=way(i,min(f+.012,1.),j);e=p2-p;al*=smoothstep(0.,.05,f)*.62*(.45+.9*h4);hot=i==7?lane[i].w*power*h4:0.;
    if(dead>0.){float age=(f-cut)/sp;if(f/sp<dead)al=0.;else if(age>0.&&age<dead){vec2 a=way(i,cut,j),b=way(i,cut+.01,j)-a;b=normalize(b);float g=age*1.0;vec2 vv=b*(.10+.12*h2)+vec2((h4-.5)*.07,0.);p=a+vv*g-vec2(0.,.34*g*g);e=vv-vec2(0.,.68*g);tint=mix(tint,vec3(.30,.33,.46),smoothstep(0.,.45,g));al*=exp(-g*1.15);}}
    al*=min(1.,lane[i].w*1.3)*smoothstep(.60,.96,mood.z);}
  else{float k=float(id)-many;vec2 r=vec2(h1,h2)*2.-1.;r+=vec2(sin(tm*(.5+h3)+h4*6.),cos(tm*(.4+h4)+h3*6.))*.04;p=goal.xy+r*goal.zw*.93;float lev=r.y*.5+.5;al=smoothstep(mood.y+.02,mood.y-.03,lev)*(.30+.7*h4)*.8;
    vec2 t=vec2(h1,h2);if(t.x+t.y>1.)t=1.-t;vec2 tr=vec2(-.36,.44)*t.x+vec2(-.36,-.44)*t.y+vec2(.52,0.)*(1.-t.x-t.y);float m=smoothstep(0.,1.,clamp(mood.w*1.5-h3*.5,0.,1.));p=mix(p,goal.xy+tr*goal.z*1.45+(vec2(h3,h4)-.5)*.004,m);hot=m*.55*h4+.15*h4;big*=mix(1.1,1.35,m);e=vec2(0.,1.);al*=mix(1.,1.15,m);p=mix(goal.xy,p,mood.z);al*=smoothstep(0.,.25,mood.z);}
  vec2 y=p+vec2(0.,word.x),z=y-hand.xy;float l=length(z);y+=(z/(l+.02)*.055+vec2(-z.y,z.x)/(l+.02)*.05)*hand.w*exp(-l*l/(hand.z*hand.z));p=y;
  float px=1./H1,len=length(e);e=len>1e-6?e/len:vec2(1.,0.);float L=max(big*.0016,px*.9)*(float(id)<many?3.4:1.),W=max(big*.0016,px*.9);vec2 o=p+e*q.x*L+vec2(-e.y,e.x)*q.y*W;v=vec4(q,al,hot);gl_Position=al<.004?vec4(2.,2.,0.,1.):vec4(o.x/asp*2.-1.,o.y*2.-1.,0.,1.);}`,
  `#version 300 es
precision highp float;in vec4 v;in vec3 tint;out vec4 o;void main(){float d=dot(v.xy,v.xy);if(d>1.)discard;float a=(1.-d)*(1.-d)*v.z;o=vec4(mix(tint,vec3(1.,.80,.62),clamp(v.w,0.,1.))*a*1.25,0.);}`);
  /* ---- the pool at the end: black and still, a window in it, and rings */
  const POOL = prog(QUAD, HEAD + `uniform sampler2D T,V,A,B;uniform vec4 word,note,mend;
/* three lamps stand round the pool, one for each ink: a slope shows the colour of the lamp it leans to */
vec3 lamps(vec2 g,float k){vec3 c=vec3(0.);c+=vec3(.42,.62,1.)*pow(max(dot(g,vec2(.62,.78)),0.)*k,1.4);c+=vec3(1.,.50,.12)*pow(max(dot(g,vec2(-.86,-.50)),0.)*k,1.4);return c+vec3(.95,.10,.26)*pow(max(dot(g,vec2(-.50,.86)),0.)*k,1.6)*.8;}
void main(){vec2 p=vec2(tc.x*asp,tc.y),e=1./vec2(textureSize(V,0));vec2 g=vec2(texture(V,tc+vec2(e.x,0)).r-texture(V,tc-vec2(e.x,0)).r,texture(V,tc+vec2(0,e.y)).r-texture(V,tc-vec2(0,e.y)).r);float t=tm*.10;
  /* the slow heave of the whole surface */
  vec2 q=p*vec2(1.15,1.9);q+=(vec2(fbm(q*.9+t),fbm(q*.9+7.-t))-.5)*1.7;float a=fbm(q+vec2(t,0.)),ax=fbm(q+vec2(t+.05,0.)),ay=fbm(q+vec2(t,.05));vec2 w=vec2(ax-a,ay-a)*vec2(1.15,1.9);
  vec2 m=(p-vec2(asp*.5,.5))/vec2(asp,1.);vec3 c=vec3(.0030,.0040,.0085)+vec3(.012,.030,.105)*smoothstep(-.35,.75,m.y+m.x*.5);
  c+=lamps(w,6.2)*vec3(.20,.20,.24)*(.35+.9*smoothstep(.10,.62,length(m)));
  vec3 r=lamps(g,15.);c+=min(r,vec3(1.6))*.62+vec3(.9,.95,1.)*pow(clamp(dot(normalize(vec3(-g*9.,1.)),normalize(vec3(-.42,-.55,.72))),0.,1.),70.)*smoothstep(.006,.05,length(g))*.5;c=1.-exp(-c*1.25);
  if(word.y>0.){vec2 u=vec2(tc.x,tc.y-word.x)+(w*.065+g*.13)*vec2(1./asp,1.);if(u.y>0.&&u.y<1.){float m=textureLod(T,u,0.).r,k=fbm(p*vec2(4.,7.))*.6+fbm(p*27.)*.4,on=smoothstep(k-.05,k+.10,word.y*1.2);c*=1.-.72*textureLod(T,u,4.).r*on;c=mix(c,vec3(.985),m*on);}}
  /* a second page of words; a ring that leaves the wrong number puts the right one behind it */
  if(note.y>0.){vec2 u=vec2(tc.x,tc.y-note.x)+(w*.030+g*.10)*vec2(1./asp,1.);if(u.y>0.&&u.y<1.){vec2 q=vec2(u.x*asp,u.y)-mend.xy;float R=length(q)+(fbm(p*11.)-.5)*.07,s=mend.z>0.?smoothstep(mend.z+.012,mend.z-.03,R):0.;
    vec2 m=mix(textureLod(A,u,0.).rg,textureLod(B,u,0.).rg,s);float k=fbm(p*vec2(5.,8.))*.6+fbm(p*31.)*.4,on=smoothstep(k-.05,k+.10,note.y*1.2),h=mix(textureLod(A,u,3.5).r,textureLod(B,u,3.5).r,s);c*=1.-.72*h*on;c=mix(c,mix(vec3(1.,.36,.08),vec3(.985),clamp(m.g/max(m.r,.01),0.,1.)),m.r*on);}}
  o=vec4(c,1.);}`);
  /* ---- the front of ink between the two sides, the drops, and the water over all of it */
  const LAST = prog(QUAD, HEAD + `uniform sampler2D P,D,I,V;uniform vec4 front,bead[3],lead[3];uniform float calm;
float runs(vec2 q,float L,float f){float a=length(q*vec2(1.+.11*q.y,.95))-1.+.022*sin(atan(q.y,q.x)*3.+1.1);if(f<.02)return a;float h=clamp(q.y/L,0.,1.),b=length(q-vec2(0.,h*L))-mix(.74,.24,smoothstep(0.,.8,h))*min(f*1.6,1.),m=1.1*f,k=max(m-abs(a-b),0.)/m;return min(a,b)-k*k*m*.25;}
float wave(vec2 p){vec2 q=p-front.xy;float l=length(q),R=l/length(vec2(asp,1.)),z=smoothstep(.0,.42,l),t=smoothstep(.02,.16,l);vec2 u=q/(l+1e-4);return R*1.05+((fbm(p*2.6+4.)-.5)*.46+(fbm(p*9.+1.)-.5)*.16)*z+((fbm(p*30.)-.5)*.045+(vn(u*3.2+2.)-.5)*.10-pow(vn(u*9.+7.),4.)*.16)*t;}
void main(){vec2 p=vec2(tc.x*asp,tc.y),e=1./vec2(textureSize(V,0));vec2 g=vec2(texture(V,tc+vec2(e.x,0)).r-texture(V,tc-vec2(e.x,0)).r,texture(V,tc+vec2(0,e.y)).r-texture(V,tc-vec2(0,e.y)).r);float gl=length(g);g*=min(1.,.16/(gl+1e-5));vec2 u=tc+g*vec2(1./asp,1.)*.034,u2=tc+g*vec2(1./asp,1.)*.16;vec3 k=max(texture(I,tc+g*.05).rgb,0.);
  float W=calm>.5?0.:wave(p),z=front.z,th=calm>.5?clamp((z+.45)/2.,0.,1.):front.w>0.?front.w-1.:smoothstep(z+.012,z-.03,W);vec3 c=vec3(0.);
  if(th<1.){c=texture(P,u).rgb;float s=dot(g,vec2(-.62,.78));c*=1.-clamp(-s*1.5,0.,.30);c-=clamp(s,0.,1.)*vec3(.55,.38,.18)*.35;vec2 q=1.5/vec2(textureSize(I,0));vec3 gx=texture(I,tc+vec2(q.x,0)).rgb-texture(I,tc-vec2(q.x,0)).rgb,gy=texture(I,tc+vec2(0,q.y)).rgb-texture(I,tc-vec2(0,q.y)).rgb;vec3 d=k+sqrt(gx*gx+gy*gy)*.22*smoothstep(.02,.3,k);
    if(z>-.55&&calm<.5&&front.w<=0.){float o1=max(W-z,0.);d+=(vec3(1.2,.30,.06)*exp(-o1*58.)*(.25+1.5*pow(fbm(p*7.+2.)*1.5,3.))*.7+vec3(0.,.8,.0)*exp(-o1*85.)*pow(vn(p*5.+7.),2.)+vec3(0.,0.,1.1)*exp(-o1*70.)*pow(vn(p*4.+31.),3.))*smoothstep(-.08,.02,z);}
    c*=exp(-(K*d));}
  if(th>0.){vec3 b=texture(D,u2).rgb;b+=1.-exp(-(G*(k*k*(1.6-.5*k)))*.62);b+=vec3(.70,.82,1.)*pow(clamp(dot(normalize(vec3(-g*8.,1.)),normalize(vec3(-.42,.55,.72))),0.,1.),70.)*smoothstep(.006,.06,length(g))*.55;
    float see=calm>.5||front.w>0.?1.:smoothstep(z-.015,z-.17,W+(fbm(p*5.+8.)-.5)*.16);vec3 wet=vec3(.006,.007,.012)+vec3(.02,.05,.24)*exp(-pow((W-z+.03)/.035,2.))*.8;c=mix(c,mix(wet,b,see),th);}
  for(int i=0;i<3;i++)if(bead[i].z>0.){vec2 v=(p-bead[i].xy)/bead[i].z,q=vec2(dot(v,vec2(-lead[i].y,lead[i].x)),-dot(v,lead[i].xy));float f=clamp((bead[i].w-.30)/.55,0.,1.),L=1.+f*2.4;if(dot(q,q)<(L+2.)*(L+2.)){float w=max(fwidth(v.y),1e-4)*.9,d=runs(q,L,f),in1=smoothstep(w,-w,d),bulk=clamp(-d,0.,1.);
    vec3 b=vec3(.007,.008,.014)+vec3(.045,.075,.34)*exp(-bulk*9.)*.7*dot(c,vec3(.333));vec2 s1=v-vec2(-.40,.42);float ta=dot(s1,vec2(.7071)),ra=dot(s1,vec2(-.7071,.7071))+ta*ta*.75,win=smoothstep(.36,.27,abs(ta))*smoothstep(.135,.075,abs(ra))*(1.-.75*smoothstep(.05,.015,abs(ta+.02)));
    b+=vec3(.93,.96,1.)*win*.92+vec3(.30,.36,.50)*smoothstep(.60,.93,length(v))*smoothstep(.25,.95,dot(v,vec2(.62,-.78)))*.38*step(length(v),1.);c*=1.-.24*exp(-max(length(v-vec2(.16,-.22))-.92,0.)*3.4)*(1.-in1);c=mix(c,b,in1);}}
  o=vec4(c+grit(gl_FragCoord.xy)*.010,1.);}`);

  /* ---- the way round Mars: ten points, nine great circles */
  const RAD = Math.PI / 180, dirOf = (la, lo) => { const a = la * RAD, b = lo * RAD; return [Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const stops = [[18.4, 77.4], [22.27, -47.95], [47.64, 134.29], [19.13, -33.22], [-14.6, 175.5], [-2.3, -5.4], [68.22, -125.75], [4.5, 135.9], [18.44, 77.45], [18.4, 77.4]].map(q => dirOf(...q));
  const between = (a, b, t) => { const w = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))); if (w < 1e-3) return a; const s = Math.sin(w); return unit(a.map((v, i) => (v * Math.sin((1 - t) * w) + b[i] * Math.sin(t * w)) / s)); }, high = i => .11 * Math.min(1, Math.acos(Math.max(-1, Math.min(1, dot(stops[i], stops[i + 1])))) / 1.2);
  const place = t => { const i = Math.min(8, Math.floor(t)), f = t - i; return { d: between(stops[i], stops[i + 1], f), h: high(i) * 4 * f * (1 - f) }; };
  /* the globe turns to keep the flight in front, and lets north drift back up */
  const PER = 60, frames = []; for (let i = 0; i < 9; i++) {
    /* carry the globe along the leg without twisting it, then share out the twist that puts north back on top at the next stop */
    const north = S => unit(add([0, 1, 0], S, -S[1])); let u = north(stops[i]); const leg = [u]; for (let k = 1; k <= PER; k++) { const S = place(Math.min(8.99999, i + k / PER)).d; u = unit(add(u, S, -dot(u, S))); leg.push(u); }
    const Z = stops[i + 1], nn = north(Z), rr = cross(u, Z), turn = Math.atan2(dot(nn, rr), dot(nn, u)); for (let k = i ? 1 : 0; k <= PER; k++) { const S = k === PER ? Z : place(i + k / PER).d, w = turn * smooth(0, 1, k / PER), v = leg[k], r = cross(v, S), y = unit(v.map((n, q) => n * Math.cos(w) + r[q] * Math.sin(w))); frames.push([cross(y, S), y, S]); }
  }
  const pose = (t, yaw, pitch) => { const x = Math.min(9 * PER - 1e-3, Math.max(0, t * PER)), i = Math.floor(x), f = x - i, A = frames[i], B = frames[i + 1], mix = k => add(A[k].map(v => v * (1 - f)), B[k], f); const S = unit(mix(2)), u = unit(add(mix(1), S, -dot(mix(1), S))), r = cross(u, S), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    /* turned a little aside, so that the flight is not dead centre */
    const col = v => r.map((_, k) => r[k] * v[0] + u[k] * v[1] + S[k] * v[2]); return [...col([cy, sp * sy, -cp * sy]), ...col([0, cp, sp]), ...col([sy, -sp * cy, cp * cy])]; };
  const see = (m, d, h = 0) => [0, 3, 6].map(k => (m[k] * d[0] + m[k + 1] * d[1] + m[k + 2] * d[2]) * (1 + h));
  const NSEG = 64, line = []; for (let i = 0; i < 9; i++) for (let k = 0; k < NSEG; k++) { const at = f => { const q = between(stops[i], stops[i + 1], f), h = high(i) * 4 * f * (1 - f) + .004; return [...q, h]; }, a = at(k / NSEG), b = at((k + 1) / NSEG), c = at(Math.min(1.02, (k + 2) / NSEG)), t0 = i + k / NSEG, t1 = i + (k + 1) / NSEG; for (const [p, q, s, t] of [[a, b, -1, t0], [a, b, 1, t0], [b, c, -1, t1], [b, c, -1, t1], [a, b, 1, t0], [b, c, 1, t1]]) line.push(...p, ...q, s, t); }
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(line), gl.STATIC_DRAW); [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at); }); gl.bindVertexArray(null);

  const N = kit.noise(gl), maps = {}, words = {}, art = []; let part = null; const MANY = 9000, FILL = 3600; let rip, vel, pre, dye, div, curl, paper, dark, W = 0, H = 0, tick = 0;
  const run = (Pg, to, o) => { kit.into(gl, to, W, H); Pg.set({ asp: W / H, H1: H, N: { t: N, i: 7 }, ...o }); kit.tri(gl); };
  const wetTex = canvas => { const t = kit.tex(gl, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE); kit.upload(gl, t, canvas); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; };
  const api = {
    steps: all.length, begin(k) { all[k].go(); }, made: k => all[k].ready(), ready: () => all.every(p => p.ready()) && maps.C && maps.R,
    /* the two maps of Mars, sharp to the edge of the globe */
    map(k, img, i, n) {
      const one = k === 'R', w = img.width, h = img.height, y0 = Math.round(h * i / n), y1 = Math.min(h, Math.round(h * (i + 1) / n));
      if (!i) { maps['_' + k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, maps['_' + k]); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(w)) + 1, one ? gl.R8 : gl.RGBA8, w, h); }
      const t = maps['_' + k]; gl.bindTexture(gl.TEXTURE_2D, t);
      if (i < n) { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, w, y1 - y0, one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); return; }
      gl.generateMipmap(gl.TEXTURE_2D); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); maps[k] = t;
    },
    art(i, b) { const t = kit.tex(gl, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); art[i] = t; },
    word(k, canvas, i, n) {
      if (!n) { if (words[k]) gl.deleteTexture(words[k]); words[k] = wetTex(canvas); return; }
      const w = canvas.width, h = canvas.height, y0 = Math.round(h * i / n), y1 = Math.round(h * (i + 1) / n);
      if (!i) { part = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, part); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); }
      gl.bindTexture(gl.TEXTURE_2D, part);
      if (i < n) { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y1, w, y1 - y0, gl.RGBA, gl.UNSIGNED_BYTE, canvas.getContext('2d').getImageData(0, y0, w, y1 - y0)); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); return; }
      gl.generateMipmap(gl.TEXTURE_2D); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      if (words[k]) gl.deleteTexture(words[k]); words[k] = part; part = null;
    },
    place, pose, see, stops,
    size(w, h) {
      W = w; H = h; const a = w / h; for (const g of [rip, vel, pre, dye, div, curl, paper, dark]) g?.free(); const sz = k => a > 1 ? [Math.round(k * a), k] : [k, Math.round(k / a)];
      rip = kit.pair(gl, ...sz(a > 1 ? 216 : 150), gl.RG16F, gl.RG); vel = kit.pair(gl, ...sz(150), gl.RG16F, gl.RG); pre = kit.pair(gl, ...sz(150), gl.R16F, gl.RED); div = kit.target(gl, ...sz(150), gl.R16F, gl.RED); curl = kit.target(gl, ...sz(150), gl.R16F, gl.RED); dye = kit.pair(gl, ...sz(620), gl.RGBA16F, gl.RGBA); paper = kit.target(gl, w, h); dark = kit.target(gl, w, h);
    },
    /* let the graphics card meet every step once before anyone sees it, so nothing stutters on the way down */
    warm(k) { for (let u = 0; u < 8; u++) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, spare); } const p = all[k], to = p === RIPPLE ? rip.b : p === CURL ? curl : p === DIV ? div : p === PRES ? pre.b : p === GRAD || p === FLOW ? vel.b : p === DYE ? dye.b : p === LAST ? null : p === PAPER || p === POSTER ? paper : dark; kit.into(gl, to, W, H); p.set({ dt: 0, asp: W / H }); if (p === ARC) { gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindVertexArray(null); } else if (p === MOTE) gl.drawArrays(gl.TRIANGLES, 0, 6); else kit.tri(gl); },
    wipe() { for (const g of [rip, vel, pre, dye]) for (const t of [g.a, g.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } },
    /* what lies in the light: paper, or the green sheet */
    light(s) {
      if (s.poster) { const o = s.poster; run(POSTER, paper, { tm: s.tm, T: { t: words.digits || spare, i: 0 }, A: { t: art[o.a] || spare, i: 1 }, B: { t: art[o.b] || spare, i: 2 }, word: [o.y, 1, 0, 0], glyph: { v4: o.glyph }, size: o.size, boxA: art[o.a] ? o.boxA : [0, 0, 1, 0], boxB: art[o.b] ? o.boxB : [0, 0, 1, 0], wash: o.wash }); }
      else { const o = s.sheet; run(PAPER, paper, { tm: s.tm, T: { t: words.rx || spare, i: 0 }, G2: { t: words.herbs || spare, i: 1 }, word: [o.y, words.rx && Math.abs(o.y) < 1 ? 1 : 0, 0, 0], L: { v4: o.L }, cab: [o.cab[0], o.cab[1], 0, Math.abs(o.y) < 1.4 ? 1 : 0], cell: o.cell, O: { v4: o.O } }); }
    },
    /* what lies in the dark: the planet, the streams, or the pool */
    scene(s) {
      if (s.pool) run(POOL, dark, { tm: s.tm, T: { t: words[s.page || 'talk'] || spare, i: 0 }, V: { t: rip.a.t, i: 1 }, A: { t: words.about || spare, i: 2 }, B: { t: words.mended || spare, i: 3 }, word: [s.talkY, words.talk ? s.talk : 0, 0, 0], note: [s.noteY || 0, words.about && Math.abs(s.noteY || 0) < 1 ? s.talk : 0, 0, 0], mend: s.mend || [0, 0, 0, 0] });
      else if (s.reel) {
        const o = s.reel; run(BACK, dark, { tm: s.tm, T: { t: words.reel || spare, i: 0 }, word: [o.y, words.reel ? o.on : 0, 0, 0], goal: o.goal, mood: o.mood });
        kit.into(gl, dark, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); MOTE.set({ asp: W / H, H1: H, tm: s.tm, many: MANY, power: o.power, word: [o.y, 0, 0, 0], from: o.from, turn: o.turn, goal: o.goal, mood: o.mood, hand: o.hand, lane: { v4: o.lane } }); gl.drawArrays(gl.TRIANGLES, 0, (MANY + FILL) * 6); gl.disable(gl.BLEND);
      }
      else {
        run(MARS, dark, { tm: s.tm, C: { t: maps.C, i: 0 }, R: { t: maps.R, i: 1 }, T: { t: words.title || spare, i: 2 }, rot: s.rot, ball: s.ball, sun: s.sun, spark: s.spark, stop: { v4: s.stop }, gloss: s.gloss, word: [s.titleY, words.title ? s.title : 0, 0, 0] });
        if (s.route > 0) { kit.into(gl, dark, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); ARC.set({ rot: s.rot, ball: s.ball, asp: W / H, wide: s.wide, prog: s.t, show: s.route }); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, line.length / 10); gl.bindVertexArray(null); gl.disable(gl.BLEND); }
      }
    },
    frame(s) {
      const hit = { v4: s.hit }, n = s.calm ? 0 : Math.max(1, Math.min(4, Math.round(s.dt * 120)));
      for (let i = 0; i < n; i++) { run(RIPPLE, rip.b, { V: { t: rip.a.t, i: 0 }, pen: s.pen, penw: s.penw / n, hit: i ? { v4: new Float32Array(12).fill(1) .map((v, k) => k % 4 === 3 ? 0 : 1) } : hit }); rip.swap(); }
      if (!s.calm) {
        run(CURL, curl, { V: { t: vel.a.t, i: 0 } }); run(FLOW, vel.b, { dt: s.dt, V: { t: vel.a.t, i: 0 }, C: { t: curl.t, i: 1 }, T: { t: dye.a.t, i: 2 }, pen: s.pen, penv: s.penv, hit, shift: s.shift, sink: s.sink }); vel.swap(); run(DIV, div, { V: { t: vel.a.t, i: 0 } });
        for (let i = 0; i < 14; i++) { run(PRES, pre.b, { V: { t: pre.a.t, i: 0 }, A: { t: div.t, i: 1 } }); pre.swap(); } run(GRAD, vel.b, { V: { t: vel.a.t, i: 0 }, A: { t: pre.a.t, i: 1 } }); vel.swap();
        run(DYE, dye.b, { dt: s.dt, V: { t: dye.a.t, i: 0 }, A: { t: vel.a.t, i: 1 }, src: { v4: s.src }, hue: { v4: s.hue }, shift: s.shift, keep: s.keep }); dye.swap();
      }
      const z = s.front[2]; if (z < 1.7) api.light(s);
      if (z > -.6) {
        api.scene(s);
      }
      run(LAST, null, { tm: s.tm, P: { t: paper.t, i: 0 }, D: { t: dark.t, i: 1 }, I: { t: dye.a.t, i: 2 }, V: { t: rip.a.t, i: 3 }, front: s.front, bead: { v4: s.bead }, lead: { v4: s.lead }, calm: s.calm ? 1 : 0 });
    }
  };
  api.steps = all.length; return api;
}

/* One shot, never cut. A name is written on paper in clear water; an eclipse turns out to be a drop of ink, which falls, lands, and runs wherever the paper is wet.
   The ink it leaves is a live fluid: a deep blue, a crimson and an amber that together are black, each travelling at its own speed. */
const PIG = [[5.6, 2.35, .22], [.22, 3.5, 1.15], [.05, .42, 4.4]], NJET = 12, NBIT = 30, NRIP = 8;
const HEAD = `#version 300 es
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
const WORLD = `
uniform vec4 pov;const float drift=0.,rush=0.;uniform float glow,now;
const float LENSD=1.55;vec2 tilt=vec2(0.);
vec3 rayOf(vec2 s){return normalize(vec3(s.x,pov.z*s.y-pov.w*LENSD,-pov.w*s.y-pov.z*LENSD));}
/* a tall window, its bars soft */
vec3 farr(vec3 r){vec2 s=vec2(r.x,r.y)/max(-r.z,.12)*LENSD;vec2 w=s-vec2(.05,.20);w=vec2(w.x+w.y*.05,w.y-w.x*.05);float u=vn(s*2.1+vec2(3.,.3))-.5,box=smoothstep(.56,.03,abs(w.x)/min(1.,.22+asp*.62))*smoothstep(-.62,-.05,w.y)*smoothstep(2.6,1.2,w.y);
box*=1.-.30*exp(-pow((w.x-.02)/.060,2.))-.24*exp(-pow((fract((w.y-drift)/.62+.5)-.5)*.62/(.055+rush*.10),2.))*(1.-rush*.45);
vec3 c=mix(vec3(.030,.130,.95),vec3(.60,.79,1.),smoothstep(.25,1.,box))*box*(.25+.27*smoothstep(-.45,.45,w.y))+vec3(1.,.20,.09)*.055*exp(-dot(s-vec2(-.66,-.05),s-vec2(-.66,-.05))*24.)+vec3(.030,.090,.42)*.11*exp(-dot(s,s)*1.3)+vec3(.0008,.0014,.005);return c*(1.+u*.4)*glow*mix(vec3(.28,.52,1.2),vec3(1.),glow)*smoothstep(-.02,-.22,r.z);}
/* white paper under a finger of still water, by the light of that window. The water gives the window back, and every ring that runs over it bends the picture */
vec3 lit(vec3 P){float a=P.x*P.x*.62+(P.z+.18)*(P.z+.18)*1.5,l=P.x+1.25;return vec3(.34,.54,1.)*(.007+.096*exp(-a))+vec3(1.,.30,.20)*.012*exp(-(l*l+P.z*P.z)*1.3);}
vec2 sway(vec2 p){float a=sin(p.x*3.1+now*.31)+sin(p.y*2.3-now*.23);return vec2(.0050*sin(p.x*15.+2.*a+now*.7)+.0030*sin(p.x*31.-p.y*9.-now*1.1),.0105*sin(p.y*21.+1.9*a+now*.8)+.0060*sin(p.y*39.+p.x*5.-1.3*a-now*1.2));}
vec3 sheet(vec3 P,vec3 r,vec3 al,float m,float t){vec3 L=lit(P);vec2 g=sway(P.xz)+tilt;vec3 n=normalize(vec3(-g.x,1.,-g.y)),k=reflect(r,n);k.y=abs(k.y);
float f=pow(1.-clamp(dot(n,-r),0.,1.),5.);vec3 c=al*L*.85*glow+farr(vec3(k.x,k.y*.62,k.z))*(.16+2.3*f)*m;c*=clamp(1.+dot(tilt,vec2(1.2,-3.6)),.35,2.4);
return mix(c,farr(vec3(r.x,abs(r.y)*.4,r.z)),smoothstep(1.9,5.5,t));}
`;
function makeInk(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  const quad = f => kit.prog(gl, QUAD, HEAD + f, true);
  /* Before the drop lands. First an eclipse, seen from so near that its edge is a horizon; the lens is thrown back until the whole of it hangs there; then the light
     turns out to be a window, and the disc a drop of ink. It lets go, the lens falls with it and goes in through what it mirrors, down to the water. */
  const SKY = `uniform vec4 ball,halo,sun;uniform float lum;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* light is laid down as film takes it before edges are mixed, so an edge against the sun stays clean */
float VG=1.;
vec3 T(vec3 c){return 1.-exp(-max(c,0.)*1.7*VG);}
vec2 turn(vec2 q){return mat2(cos(sun.z),sin(sun.z),-sin(sun.z),cos(sun.z))*q;}
vec4 film(vec3 c){return vec4(pow(c,vec3(1./2.2))+(hh(gl_FragCoord.xy+fract(now)*61.)-.5)*mix(.010,.026,lum),1.);}
/* the last bead of light on the edge: it ends up as the window that shines in the drop */
vec3 last(vec2 q){if(halo.y<=.001)return vec3(0.);vec2 b=q-vec2(-.912,.410)*halo.w;float d=dot(b,b),a=atan(b.y,b.x),in_=smoothstep(.985,1.02,length(q));
  return vec3(1.,.975,.94)*halo.y*(exp(-d*700.)*14.+(.013/(d+.002)*exp(-d*2.6)*mix(vec3(.45,.62,1.2),vec3(1.),exp(-d*9.))*(.72+.5*vn(vec2(a*7.,now*.4)))+.42*exp(-abs(b.y)*80.)*exp(-abs(b.x)*1.1)*vec3(.35,.60,1.35))*mix(.03,1.,in_));}
`;
  const DISC = quad(NOISE + 'uniform float now;' + SKY + `vec2 cm(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
/* The corona is drawn along the lines of a magnetic field: a round sun with a few extra poles in it, solved exactly. u runs along a line, v from line to line,
   so a noise that is long in u and short in v combs itself into threads: arches low down, streamers further out */
vec3 field(vec2 z){float r2=dot(z,z),a=now*.06;vec2 i=vec2(z.x,-z.y)/r2,i2=cm(i,i),i3=cm(i2,i),i6=cm(i3,i3),i13=cm(cm(i6,i6),i),p=cm(.30*vec2(cos(1.1+a),sin(1.1+a)),i2),q=cm(.26*vec2(cos(4.0-a*1.3),sin(4.0-a*1.3)),i3),s=cm(.085*vec2(cos(.6+a*2.),sin(.6+a*2.)),i6),t=cm(.050*vec2(cos(2.+a*3.),sin(2.+a*3.)),i13);
  return vec3(vec2(.5*log(r2),atan(z.y,z.x))+p+q+s+t,length(vec2(1.,0.)-2.*p-3.*q-6.*s-13.*t));}
vec3 heaven(vec2 p,float px){
  if(halo.x<=.001)return vec3(0.);float r=max(length(p),1.),x=r-1.,k=40.7437;vec2 d=p/max(length(p),1e-3);vec3 w=field(d*r);vec2 c=vec2(cos(w.y),sin(w.y));
  /* threads: four sizes, the finest only where the picture can hold them */
  float cell=px*163./r*w.z,f3=smoothstep(1.4,.45,cell),f4=smoothstep(.7,.22,cell),n=vn(vec2(w.y*k,w.x*2.4-now*.75))*.38+vn(vec2(w.y*k*2.+31.,w.x*4.-now*1.2))*.30+mix(.105,vn(vec2(w.y*k*4.+77.,w.x*6.5-now*1.8))*.21,f3)+mix(.055,vn(vec2(w.y*k*8.+13.,w.x*10.-now*2.6))*.11,f4);
  float T=smoothstep(.28,.74,n),big=vn(c*1.25+vec2(3.7,8.2+now*.05))*.70+vn(c*3.7+vec2(9.1,now*.08))*.30,S=smoothstep(.34,.70,big);
  float r1=1./r,r8=pow(r1,8.),thread=T*T*1.35+pow(T,7.)*2.6;
  float I=3.2*pow(r1,150.)+(1.05*r8*(.16+1.1*S)+.72*S*S*pow(r1,mix(4.4,1.7,S))+.030*r1*r1)*mix(1.,thread,smoothstep(0.,.010,x)*.96);
  /* the colours of the ink: deep blue where it is thin, white where it burns, here and there a line of crimson or amber */
  float h=vn(vec2(w.y*k*.5+5.,w.x*1.2)),hot=smoothstep(.06,.85,I);vec3 tint=mix(vec3(.022,.115,1.),vec3(1.,.965,.92),hot);tint=mix(tint,vec3(1.,.07,.12),smoothstep(.74,.90,h)*.80);tint=mix(tint,vec3(1.,.55,.15),smoothstep(.26,.10,h)*hot*.85);
  /* red gas that hangs in the arches near the edge */
  float site=smoothstep(.47,.66,vn(d*2.3+vec2(5.3,1.7))*.7+vn(d*6.+2.)*.3),gas=site*smoothstep(.22+.10*T,.02,x),glow=gas*(.10+1.9*T*T);vec3 fire=mix(vec3(1.,.018,.050),vec3(1.,.40,.08),smoothstep(.35,1.,T)*smoothstep(.16,.0,x));
  vec3 col=mix(I*tint,I*tint*.45+fire*glow*2.2,gas)+vec3(1.,.10,.16)*exp(-x*60.)*.8;
  /* specks carried out along the same lines */
  float g=19.0986;vec2 q=vec2(w.y,w.x)*g;q.y-=now*2.2;vec2 id=floor(q),fr=q-id;id.x=mod(id.x,120.);float a=hh(id+17.),b=hh(id+41.);if(a>.88){vec2 o=(fr-(.25+.5*vec2(b,hh(id+7.))))*r/(g*w.z);float z=max(px*.62,.0009*(.4+b));o.y*=.05+.12*b;col+=mix(vec3(.55,.74,1.),vec3(1.,.58,.26),step(.975,a))*exp(-dot(o,o)/(z*z))*(.4+2.6*b*b)*smoothstep(.0,.10,x)*pow(r1,1.6)*2.;}
  return col*halo.x*sun.y*smoothstep(sun.x,sun.x-.9,x+.42*(1.-dot(d,vec2(-.912,.410))));}
uniform float raw;void main(){vec2 s=vec2((tc.x-.5)*asp,tc.y-.5),q=turn((s-ball.xy)/ball.z);float w=fwidth(s.y)/ball.z,e=clamp(.5+(1.-length(q))/w/1.4,0.,1.);VG=1.-dot(s,s)*.45;
  vec3 c=heaven(q,w);if(raw>.5){o=vec4(T(c),1.);return;}c=T(vec3(.0006,.0009,.0026)+c)*(1.-e);o=film(1.-(1.-c)*(1.-T(last(q))));}
`);
  const LAY = quad(`uniform sampler2D T;float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 e=E(T);vec3 m=texture(T,tc).rgb;float a=lu(texture(T,tc+vec2(-.75,-.75)*e).rgb),b=lu(texture(T,tc+vec2(.75,-.75)*e).rgb),c=lu(texture(T,tc+vec2(-.75,.75)*e).rgb),d=lu(texture(T,tc+vec2(.75,.75)*e).rgb),l=lu(m),lo=min(l,min(min(a,b),min(c,d))),hi=max(l,max(max(a,b),max(c,d)));
vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g*=1./(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078));g=clamp(g,-6.,6.)*e;
vec3 p=.5*(texture(T,tc-g/6.).rgb+texture(T,tc+g/6.).rgb),q=p*.5+.25*(texture(T,tc-g*.5).rgb+texture(T,tc+g*.5).rgb);float k=lu(q);q=k<lo||k>hi?p:q;o=vec4(mix(m,q,smoothstep(.03,.10,hi-lo)),1.);}`);
  const HANG = quad(NOISE + WORLD.replace('uniform vec4 pov;const float drift=0.,rush=0.;', 'vec4 pov;float drift=0.,rush=0.;') + SKY + `
uniform vec4 was,mir,ballB,wasB,mirB,door,povA,povB;uniform float taps;uniform vec2 squash,fall;uniform sampler2D SUN;vec4 MIR;float SQ;const float RU=2.226;const vec3 SIG=vec3(8.4,6.6,2.9);
vec3 dim(vec2 s){vec3 r=rayOf(s),l=vec3(0.);float k=1.;if(r.y<=-1e-4){float t=-pov.x/r.y;l=.95*lit(vec3(0.,pov.x,pov.y)+r*t)*glow;k=smoothstep(1.9,5.5,t);r.y*=-.4;}return mix(l,farr(r),k);}
vec3 back(vec2 s){vec3 r=rayOf(s);if(r.y>-1e-4)return farr(r);float t=-pov.x/r.y;vec3 P=vec3(0.,pov.x,pov.y)+r*t;
/* the drop darkens the water it is about to touch */
float h=MIR.z,q=length(P.xz/vec2(1.,1.25)-vec2(-.04,.10)*h);return sheet(P,r,vec3(.955,.96,.965)*(1.-.70*exp(-q*q/(.0032+h*h*.20))*(1.-.75*smoothstep(0.,.42,h))),1.,t);}
/* what the ink mirrors: that window from behind, another one round to the left, a lamp */
vec3 room(vec3 r,vec2 s){vec3 c=(vec3(.005,.006,.010)+vec3(.050,.055,.068)*smoothstep(-.05,-.80,r.y)*smoothstep(-.6,.6,r.z)+vec3(1.,.58,.30)*.9*exp(-(1.-dot(r,normalize(vec3(.62,-.50,.30))))*26.))*lum;c+=dim(s+r.xy*.55)*2.6*exp(-(1.+r.z)*4.2);
vec3 L=normalize(vec3(-.80,.36,.38)),U=normalize(cross(vec3(0.,1.,0.),L)),V=cross(L,U);float k=dot(r,L);if(k>0.){vec2 q=vec2(dot(r,U),dot(r,V))/k;q.x+=q.y*.05;float b=smoothstep(.225,.185,abs(q.x))*smoothstep(-.46,-.36,q.y)*smoothstep(.44,.40,q.y)*(1.-.96*exp(-pow((q.y-.02)/.020,2.)))*(1.-.90*exp(-pow((q.x+.01)/.014,2.)));
c+=vec3(1.,.985,.955)*(b*mix(16.,44.,smoothstep(-.40,.36,q.y))+.9*exp(-dot(q*vec2(1.5,1.),q*vec2(1.5,1.))*5.))*lum;}return c;}
/* the drop: a round body, a little long or a little flat as it wobbles */
vec4 ink(vec2 s,vec3 b,float px){vec2 p=(s-b.xy)/b.z*vec2(RU,-RU);float w=px/b.z*RU,a=RU*(1.-SQ*.5),h=RU*(1.+SQ),A=a*a*(1.-p.y*p.y/(h*h)),D=-2.*a*a*p.y/(h*h),x=abs(p.x);if(A<=1e-5||x*x>A+w*4.)return vec4(0.);
float R=sqrt(A),e=clamp(.5+(R-x)*2.*R/sqrt(4.*A+D*D+1e-6)/w,0.,1.)*min(1.,R*1.6/w),z=sqrt(max(A-x*x,0.));vec3 n=normalize(vec3(p.x,D*.5,z)+vec3(vn(p*2.3+now*.6)-.5,vn(p*2.3+vec2(7.,-now*.5))-.5,0.)*.022*R*lum);
float f=.024+.60*pow(1.-n.z,5.);return vec4(room(vec3(2.*n.z*n.xy,2.*n.z*n.z-1.),s)*f+dim(s-n.xy*.72)*exp(-SIG*2.*z)*(1.-f),e);}
/* motes that hang in the air: once the lens falls with the drop they rush up past it */
vec3 motes(vec2 s,float px){vec3 c=vec3(0.);if(rush<.01)return c;for(int k=0;k<3;k++){float K=k==0?3.5:k==1?8.:17.,id=floor(s.x*K),h=hh(vec2(id,float(k)*7.+3.)),L=(k==0?1.7:k==1?1.4:1.1)*(.7+.6*h),y=(s.y-drift*(k==0?2.3:k==1?1.5:1.))/L+h*17.,jd=floor(y),l=fract(y),h2=hh(vec2(id+.5,jd)),h3=hh(vec2(jd,id+9.));if(h2<.70)continue;
  float x=(fract(s.x*K)-.5-(h3-.5)*.8)/K,w=k==0?.0110:k==1?.0034:.0014,g=max(w,px*.6),t=smoothstep(0.,.75,l)*smoothstep(1.,.86,l);c+=mix(vec3(.40,.60,1.),h3>.8?vec3(1.,.30,.22):vec3(1.),h3*.8)*exp(-x*x/(g*g))*t*(h2-.5)*(w/g)*(k==0?.20:k==1?.90:1.10);}return c*rush*glow;}
void main(){vec2 s0=vec2((tc.x-.5)*asp,tc.y-.5),q0=(s0-ball.xy)/ball.z;float p0=fwidth(s0.y)*1.7,r=hh(gl_FragCoord.xy+fract(now)*43.);VG=1.-dot(s0,s0)*.45;
  /* once the drop is close, what it mirrors is a way through: inside it lies the place where it will land */
  bool gate=door.x>.001;vec2 qg=q0/vec2(1.-squash.x*.5,1.+squash.x);float rg=length(qg),e=gate?clamp(.5+(1.-rg)*ball.z/p0*1.2,0.,1.):0.;vec3 sum=vec3(0.);
  for(int n=0;n<2;n++){bool in_=n==1;float wt=in_?e:1.-e;if(wt<=0.)continue;
    vec2 s=s0;float px=p0;vec4 B=ball,W=was;MIR=mir;pov=povA;drift=fall.x;rush=fall.y;SQ=squash.x;
    if(in_){float f=1.+door.z*dot(q0,q0);s=(s0-ball.xy)/door.y*f;px=p0/door.y*f;B=ballB;W=wasB;MIR=mirB;pov=povB;drift=0.;rush=0.;SQ=squash.y;}
    vec3 still=vec3(.0006,.0009,.0026)*(1.-lum);if(glow>.001)still+=back(s);
    vec3 rr=rayOf(s);float shine=glow>.001&&rr.y<-1e-4?clamp(.34+2.6*pow(1.+rr.y,5.),0.,1.)*smoothstep(.36,.10,MIR.z):0.;vec2 m=s;if(shine>0.){vec3 P=vec3(0.,pov.x,pov.y)-rr*pov.x/rr.y;vec2 w=sway(P.xz);m+=vec2(w.y*.40+.0014*sin(P.z*95.+now*3.),w.y*.30);}
    vec2 q=turn(q0);if(!in_)still+=motes(s,px);
    /* the sun is a picture of its own by now, laid in as light is added to light */
    vec3 base=T(still);if(!in_&&halo.x>.001)base=1.-(1.-base)*(1.-textureLod(SUN,tc,0.).rgb);vec3 u=base,c=vec3(0.);float cnt=gate&&!in_?0.:taps;
    for(int i=0;i<21;i++){bool skin=in_&&float(i)==cnt*2.;if(float(i)>=cnt*2.&&!skin)break;bool own=(i&1)==1;if(!skin&&!own){u=base;if(shine<=0.)continue;}
      if(skin){pov=povA;drift=fall.x;rush=fall.y;SQ=squash.x;}
      float j=taps>1.?(float(i/2)+r)/taps:0.;vec3 b=mix(B.xyz,W.xyz,j);vec4 k=ink(skin?s0:own?s:vec2(m.x,-m.y),skin?ball.xyz:own?b:vec3(b.x,-MIR.x+b.y-B.y,MIR.y),skin?p0:px);k.rgb=T(k.rgb);
      if(skin){float z=sqrt(max(1.-rg*rg,0.));c=c/cnt*exp(-vec3(2.9,1.55,.16)*(1.-door.w)*(.55+1.3*pow(rg,4.)));c=mix(k.rgb,c,door.x*smoothstep(0.,mix(.62,.16,door.x),z))+k.rgb*.55*(1.-door.w)*(1.-door.w)*door.x;}else{u=mix(u,k.rgb,own?k.a:k.a*shine);if(own)c+=u;}}
    if(!in_){c=cnt>0.?c/cnt:base;c=1.-(1.-c)*(1.-T(last(q)));}
    sum+=c*wt;}
  o=film(sum);}`);

  const FLOW = quad(`uniform sampler2D V,C,A,AR;uniform float run;uniform vec4 pen,penv,jet[${NJET}],jetv[${NJET}],blast;uniform float stir,hold,drag,seed;
${NOISE}
void main(){
  vec2 v=texture(V,tc).xy;v=texture(V,tc-dt*v*vec2(1./asp,1.)).xy;
  vec2 e=E(V),p=vec2(tc.x*asp,tc.y);
  float l=texture(C,tc-vec2(e.x,0)).r,r=texture(C,tc+vec2(e.x,0)).r,b=texture(C,tc-vec2(0,e.y)).r,t=texture(C,tc+vec2(0,e.y)).r,c=texture(C,tc).r;
  vec2 g=vec2(abs(t)-abs(b),abs(l)-abs(r));g/=length(g)+1e-4;v+=g*c*dt*.075;
  float a=(vn(p*2.6+vec2(time*.10,3.))+vn(p*6.+vec2(5.,-time*.16))*.5)*13.;
  v+=dt*stir*vec2(cos(a),sin(a));
  /* the ink front pushes on along the strokes, away from where the drop fell */
  if(run<1.4){vec2 z=3.*E(AR);vec2 q=vec2(texture(AR,tc+vec2(z.x,0)).b-texture(AR,tc-vec2(z.x,0)).b,texture(AR,tc+vec2(0,z.y)).b-texture(AR,tc-vec2(0,z.y)).b);float x=(run-.03-texture(AR,tc).b)/.07;v+=q/(length(q)+1e-3)*exp(-x*x)*(.10+textureLod(A,tc,2.).a)*dt*1.5;}
  v*=1.-hold*textureLod(A,tc,2.8).a;
  if(blast.w>0.){vec2 q=p-blast.xy;float w=length(q)+1e-4;vec2 n=q/w;float f=vn(n*2.6+20.+seed)*.55+vn(n*6.3+40.+seed)*.85+vn(n*14.+60.+seed)*.75-.66,x=(w-blast.z)/(.03+blast.z*.32);v+=n*max(.10,f*1.9)*blast.w*exp(-x*x);}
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
  const DYE = quad(`uniform sampler2D T,V,A,FA,AR;uniform float run,grow,tight,heal,fade,pull,apart,clean;uniform vec4 pen,tint,drop,dtint,dot4[4],shed[3];
${NOISE}
vec3 cr(vec2 u){
  vec2 z=vec2(textureSize(T,0)),p=u*z,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,q=(c+w2/w)/z,a=(c-1.)/z,b=(c+2.)/z;
  vec3 s=texture(T,vec2(q.x,a.y)).rgb*w.x*w0.y+texture(T,vec2(a.x,q.y)).rgb*w0.x*w.y+texture(T,q).rgb*w.x*w.y+texture(T,vec2(b.x,q.y)).rgb*w3.x*w.y+texture(T,vec2(q.x,b.y)).rgb*w.x*w3.y;
  return max(s/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.);}
void main(){
  vec2 e=vec2(.012/asp,.012),v=texture(V,tc).xy;vec4 t=textureLod(A,tc,0.);
  if(pull>0.){vec2 l=texture(FA,tc-vec2(e.x,0)).rg,r=texture(FA,tc+vec2(e.x,0)).rg,b=texture(FA,tc-vec2(0,e.y)).rg,u=texture(FA,tc+vec2(0,e.y)).rg,g=vec2(r.r-l.r,u.r-b.r)*1.3+vec2(r.g-l.g,u.g-b.g)*2.6;v+=g/(length(g)+.22)*pull*(1.-smoothstep(.35,.8,texture(FA,tc).r));}
  /* close to the strokes ink creeps: a step longer than a hairline is wide would leave ghosts of it */
  if(tight>0.){float n=smoothstep(.02,.34,texture(FA,tc).g)*tight,w=length(v)*dt+1e-6;v*=mix(.012,.0019,n)/(mix(.012,.0019,n)+w*n)*1.;}
  v*=vec2(1./asp,1.)*dt;
  vec3 d=vec3(cr(tc-v*(.95+.30*apart)).r,cr(tc-v*(.95-.02*apart)).g,cr(tc-v*(.95-.33*apart)).b);
  d*=exp(-dt*fade*(1.-t.a)*vec3(.80,.95,1.15));d=max(d-dt*fade*(1.-t.a)*.045,0.);
  /* wet paper takes the ink as it arrives, the blue a step ahead of the crimson, the crimson ahead of the amber; the leaves open from their hearts */
  vec2 ar=texture(AR,tc).rg,pp=vec2(tc.x*asp,tc.y);float wob=(vn(pp*13.)-.5)*.10+(vn(pp*47.+9.)-.5)*.05;
  vec3 got=mix(vec3(smoothstep(0.,.30,grow-ar.g+wob)),smoothstep(vec3(0.),vec3(.11),run-ar.r-wob-vec3(0.,.035,.075)),step(.625,t.a));
  vec4 laid=t;if(run<1.4){for(int i=1;i<6;i++)laid+=textureLod(A,tc-v*float(i)/6.,0.);laid/=6.;laid.rgb/=max(laid.a,1e-3);laid.rgb*=step(1e-3,laid.a);laid.rgb=min(laid.rgb,vec3(1.3));}
  d=mix(d,laid.rgb,laid.a*(1.-exp(-dt*heal*got)));
  /* the water close to the letters clears first, so the name can always be read */
  if(clean>0.)d*=exp(-dt*clean*smoothstep(.02,.30,texture(FA,tc).g)*(1.-t.a));
  vec2 p=vec2(tc.x*asp,tc.y),q=p-pen.xy,s=pen.zw-pen.xy;float h=clamp(dot(q,s)/(dot(s,s)+1e-6),0.,1.);q-=s*h;
  d+=tint.rgb*tint.a*exp(-dot(q,q)/.0011);for(int i=0;i<3;i++){q=p-shed[i].xy;d+=shed[i].z*exp(-dot(q,q)/.00022)*(shed[i].w>.5?vec3(.0,.40,1.15):vec3(1.25,.30,.02));}
  if(drop.w>0.){q=p-drop.xy;float w=length(q)+1e-4;vec2 a=q/w;float n=1.+(vn(a*2.7+20.)-.5)*.5+(vn(a*8.+40.)-.5)*.34;d=mix(d,dtint.rgb,drop.w*smoothstep(drop.z*n,drop.z*n*.82,w));}
  for(int i=0;i<4;i++){if(dot4[i].z<=0.)continue;q=p-dot4[i].xy;float n=1.+(vn(p*60.)-.5)*.5;d=mix(d,vec3(1.35),dot4[i].w*smoothstep(dot4[i].z*n,dot4[i].z*n*.7,length(q)));}
  o=vec4(min(d,vec3(3.)),1.);}`);
  const FIELD = quad(`uniform sampler2D T;
void main(){vec2 c=vec2(0),w=vec2(0);
for(int y=-8;y<=8;y++)for(int x=-8;x<=8;x++){vec2 k=vec2(x,y);float d=dot(k,k),a=exp(-d/18.);
c.r+=textureLod(T,tc+k*vec2(.009/asp,.009),2.6).a*a;c.g+=textureLod(T,tc+k*vec2(.032/asp,.032),4.4).a*a;w+=a;}
o=vec4(c/w,0,1);}`);
  /* the foot of the picture fades to white, which is nothing at all over the paper below it */
  const PAGE = quad(NOISE + SURFACE + `uniform float foot;uniform vec3 lens,room;void main(){vec2 at=lens.xy+vec2(tc.x*asp,tc.y)*lens.z;vec3 c=clamp(surface(vec2(at.x-.5*asp,.5-at.y),1.),0.,1.);if(room.z>0.){float q=length(at-room.xy)+(vn(at*7.)-.5)*.05+(vn(at*19.)-.5)*.02;float m=smoothstep(room.z,room.z*.45,q)*smoothstep(0.,.10,room.z);c=pow(max(c,vec3(.004)),(1.-m)*mix(vec3(1.),vec3(1.5,1.,.42),smoothstep(0.,.45,m)))*(1.-.015*m);}o=vec4(mix(c,vec3(1.),foot*(1.-clamp(tc.y/.12,0.,1.))),1.);}`);

  /* The shot itself */
  const LENS = NOISE + SURFACE + WORLD + `
#define FIN 19.
uniform sampler2D RIM,TIP,SP;uniform vec3 eye,cx,cy,cz;uniform float front,flash,day,arc,wetness;float lamp,far;uniform vec4 fr,ring;uniform vec3 span;uniform vec4 bit[${NBIT}],bitv[${NBIT}];
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bar(float x,float c,float w,float s){return smoothstep(w+s,w-s,abs(x-c));}
/* studio: two tall strips and a low glow in the dark; one white room with dark flags once the light is on */
vec3 studio(vec3 r){
  float az=atan(r.x,-r.z);
  vec3 n=vec3(.002,.0025,.004)+vec3(.05,.065,.10)*exp(-abs(r.y)*9.)*smoothstep(2.2,.0,abs(az));
  float si=mix(1.22,1.95,lamp);vec3 st=vec3(3.0,3.2,3.6)*bar(az,-si,.26,.20)*bar(r.y,.16,.55,.34)+vec3(1.5,1.7,2.2)*bar(az,si+.08,.14,.16)*bar(r.y,.10,.50,.34)+vec3(1.0,1.1,1.35)*bar(r.y,.95,.04,.03)*lamp;
  vec3 d=vec3(.90,.92,.96)*mix(.75,1.15,smoothstep(-.2,.9,r.y));d*=1.-.93*bar(az,-.95,.30,.10)*bar(r.y,.2,.75,.1);d*=1.-.93*bar(az,1.05,.42,.10)*bar(r.y,.2,.75,.1);d*=1.-.8*bar(r.y,.62,.10,.05);
  return mix(n+st,d*1.25+st*4.5,lamp);}
vec3 wall(vec3 r){return lamp>=1.?vec3(.955,.96,.965):mix(farr(r),vec3(.955,.96,.965),lamp);}
/* the solved splash, in drop radii: distance to the water's surface, and how much ink the water holds there. fr: two moments, how far between them, how much taller   span: how wide each moment is, and the time */
const vec4 TL=vec4(${SPLASH.w}.,${SPLASH.h}.,${SPLASH.cols}.,${SPLASH.n / SPLASH.cols}.);const float RW=.057,ZA=float(${SPLASH.z0}),ZB=float(${SPLASH.z1}),CL=float(${SPLASH.clip});
vec2 tile(float n,vec2 q){vec2 e=.5/TL.xy;return textureLod(SP,(vec2(mod(n,TL.z),floor(n/TL.z+.001))+clamp(q,e,1.-e))/TL.zw,0.).rg;}
vec2 pool(vec2 q){float z=(q.y-ZA)/(ZB-ZA),a=q.x/span.x,b=q.x/span.y;vec2 v=mix(tile(fr.x,vec2(a,z)),tile(fr.y,vec2(b,z)),fr.z);v.x=mix((v.x-.5)*2.*CL,min(q.y,CL),smoothstep(.90,.99,mix(a,b,fr.z)))+max(q.y-ZB,0.);return v;}
/* the same all the way round, until the wall is up: then it stands higher here and lower there, and throws out fingers */
vec2 liquid(vec3 p){vec3 u=p/RW;float ro=length(u.xz),a=atan(u.z,u.x)/6.2831853;vec4 e=textureLod(RIM,vec2(a,.5),0.);
  float k=smoothstep(.50,.82,ro/ring.x)*smoothstep(.8,2.6,span.z),hs=mix(1.,e.x*fr.w,k),rs=1.+k*(e.y+e.z*smoothstep(-.1,1.1,u.y));vec2 v=pool(vec2(ro/rs,u.y/hs));float d=(v.x+.020)*min(hs,1.)*.92;
  if(ring.w>.02&&u.y>ring.y*.45&&ro>ring.x*.65){float c=a*FIN,i0=floor(c+.5);
    int two=ring.w>.02?2:0;for(int j=0;j<two;j++){int i=int(mod(i0+(j==0?0.:(c>i0?1.:-1.))+FIN,FIN));vec4 g=texelFetch(TIP,ivec2(i,0),0),m=texelFetch(TIP,ivec2(i,1),0);
      float L=m.x*ring.w;vec3 q=vec3(dot(u.xz,g.xy)-ring.x*g.w,u.y-ring.y*g.z*fr.w,dot(u.xz,vec2(-g.y,g.x)));vec2 w=normalize(vec2(ring.z*m.y,1.))*L;float x=clamp(dot(q.xy,w)/dot(w,w),0.,1.);vec2 o=w*x+vec2(.24,-.10)*L*x*(x-1.);
      float f=(length(vec3(q.xy-o,q.z))-.085*mix(1.7,.60,smoothstep(0.,.7,x))*m.z)*.85;f=smin(f,length(vec3(q.xy-w,q.z))-.085*m.w*smoothstep(0.,.55,ring.w),.10);v.y=mix(v.y,.62,smoothstep(.10,-.05,f-d));d=smin(d,f,.16);}}
  return vec2(d*RW,v.y);}
/* one walk along the ray does it all: to the surface (0), round the spot to learn how it leans (1 to 4), then on through the water, counting the ink (5 and up). The shape is asked for in one place only, and the length of the walk is not known beforehand: a card builds that in a third of the time */
float walk(vec3 a,vec3 r,int most,float go,out vec3 n,out float od){n=vec3(0.);od=0.;
  float top=RW*max(span.z<2.4?2.12-span.z*.45:0.,ring.y*1.42*fr.w+ring.w*1.75+.30),rad=RW*max(max(span.x,span.y)*.97,ring.x*1.06+ring.w*1.5+.3);
  vec2 q=a.xz,z=r.xz;float A=dot(z,z),B=dot(q,z),C=dot(q,q)-rad*rad,D=B*B-A*C;if(D<0.)return -1.;D=sqrt(D);float t=max((-B-D)/A,0.),t1=(-B+D)/A;if(r.y<-1e-4){t=max(t,(top-a.y)/r.y);t1=min(t1,-a.y/r.y);}else if(r.y>1e-4)t1=min(t1,(top-a.y)/r.y);if(t>=t1)return -1.;
  int k=0;vec3 p=a+r*t,e=vec3(0.);
  for(int i=0;i<most;i++){vec2 l=liquid(p+e);
    if(k==0){if(l.x<.0005*t||(i>78&&l.x<.003*t))k=1;else{t+=max(l.x,.0006*t);if(t>t1||i>78)return -1.;p=a+r*t;}}
    else if(k<5){n+=e*l.x;k++;}
    else{od+=l.y*.0040*clamp(.5-l.x/.0030,0.,1.);k++;if(k>14)break;}
    if(k>0)e=k<5?.0019*.5773*(2.*vec3(float(((k+2)>>1)&1),float(((k-1)>>1)&1),float((k-1)&1))-1.):r*(.0040*(float(k-5)+go));}
  n=normalize(n);return t;}
/* black ink: where it runs thin, light comes through it deep blue */
vec3 inked(float thick){return exp(-vec3(5.6,4.5,2.0)*thick*330.);}
vec3 glossy(vec3 r,vec3 n,vec3 back,float thick){float f=.035+.50*pow(1.-max(dot(n,-r),0.),5.);return studio(reflect(r,n))*f*mix(1.15,.80,lamp)+back*inked(thick)*(1.-f);}
vec3 room(vec3 a,vec3 r,bool deep){
  /* what the ray would see with nothing in the way */
  vec3 c=wall(r),c0=c;
  if(r.y<-1e-4){float t=-a.y/r.y;vec3 p=a+r*t,w=vec3(.96);float m=1.;tilt=waves(p.xz)*.42;
#ifdef FULL
    w=surface(p.xz,wetness)*mix(1.,.972,arc);{float o=length(p.xz)/RW-ring.x;w*=1.-(1.-vec3(.30,.38,.62))*exp(-max(o,0.)*3.2)*smoothstep(-.25,.05,o)*smoothstep(0.,.9,ring.y)*step(0.,fr.x)*(1.-.6*lamp);}
#endif
    m*=mix(.55,1.,smoothstep(.2,.92,w.g));float f=.03+.97*pow(1.-max(-r.y,0.),5.),g=length(p.xz)-front;
    /* the shock runs out over the wet name and lights it for a moment */
    vec3 night=lamp>=1.?w:sheet(p,r,w,m,t)+w*vec3(1.,.97,.92)*exp(-g*g*60.)*(.03+.16*exp(-far*far*5.))*flash*(1.-lamp);
    vec3 day=w+vec3(.955,.96,.965)*f*arc*.6;c=mix(mix(night,day,lamp),c0,smoothstep(2.2,7.,t)*lamp);}
  return c;}
void main(){
  vec2 s=vec2((tc.x-.5)*asp,tc.y-.5);vec3 r=normalize(cx*s.x+cy*s.y+cz);
  /* the light of the blow spreads out from where the drop fell, and stays on as daylight */
  far=3.;if(r.y<-1e-4){vec3 g=eye+r*(-eye.y/r.y);far=length(g.xz*vec2(1.,1.25));}lamp=smoothstep(0.,1.,day*2.-smoothstep(.02,1.25,far));vec3 c=vec3(0.),back=c,through=c;float tf=1e3;bool hit=false;vec3 ea=eye,eb=r;int looks=lamp>-1.?2:0;
  /* first the bare room, and the liquid in it or its mirror image in the wet paper; then the room again, as it looks through the liquid */
#ifdef FULL
  int most=fr.x<0.?0:100,turns=fr.x<0.?0:2;float go=.38+.24*hh(gl_FragCoord.xy),od=0.,t=-1.;vec3 q=r,p=eye,n=vec3(0.);int k=0;
#endif
  for(int look=0;look<looks;look++){vec3 g=room(ea,eb,true);if(look==1){through=g;break;}c=back=g;if(r.y<-1e-4)tf=-eye.y/r.y;
#ifdef FULL
  for(int i=0;i<turns;i++){k=i;
    if(i==1){if(tf>8.||arc<=.05||lamp>.7)break;p=eye+r*tf;vec2 sl=sway(p.xz)*1.2+tilt*.3;q=normalize(vec3(r.x+sl.x,-r.y,r.z+sl.y));p+=vec3(0.,.0008,0.);}
    t=walk(p,q,most,go,n,od);if(t>0.)break;}
    if(t<=0.)break;p+=q*t;if(k==1)break;ea=p+n*.001;eb=normalize(q-n*.20*(1.-max(dot(n,-q),0.)*.35));
#else
    break;
#endif
  }
#ifdef FULL
  if(t>0.){float nr=max(dot(n,-q),0.);od*=1.-smoothstep(5.4,8.4,span.z);
    vec3 g=glossy(q,n,k==0?mix(through,back,.25):c,od);
    if(k==0){tf=t;hit=true;c=g;
      /* clear water has no edge where it lies flat */
      c=mix(back,c,max(smoothstep(.0,.10,p.y/RW),smoothstep(.0002,.0012,od))*(1.-smoothstep(8.4,10.4,span.z)));
      /* for its last instant the drop still mirrors the window it mirrored on the way down */
      float solid=smoothstep(.018,.034,od)*smoothstep(1.7,.5,span.z);if(solid>0.){vec3 L=normalize(vec3(-.80,.36,.38)),U=normalize(cross(vec3(0.,1.,0.),L)),V=cross(L,U),m=reflect(r,n);float h=dot(m,L);vec2 g=vec2(dot(m,U),dot(m,V))/max(h,.05);c=mix(c,vec3(.0003,.0004,.0007)+back*.30*pow(1.-nr,5.)+vec3(1.,.985,.955)*step(0.,h)*smoothstep(.225,.185,abs(g.x))*smoothstep(-.46,-.36,g.y)*smoothstep(.44,.40,g.y)*mix(.4,1.1,smoothstep(-.4,.36,g.y))+vec3(1.,.58,.30)*.10*exp(-(1.-dot(m,normalize(vec3(.62,-.50,.30))))*26.),solid);}}
    else{float f=.03+.97*pow(1.-max(-r.y,0.),5.);c=mix(c,g,clamp(f*mix(2.6,.75,lamp)+.34*(1.-lamp),0.,1.)*arc*smoothstep(.7,.35,lamp));}
  }
#endif
#ifdef FULL
  /* loose drops */
  int many=day>-1.?${NBIT}:0;for(int i=0;i<many;i++){float R=bit[i].w;if(R<=0.)continue;vec3 v=bitv[i].xyz,a=eye-bit[i].xyz;float br=dot(a,r);if(dot(a,a)-br*br>R*R*2.)continue;float st=bitv[i].w;float av=dot(a,v),rv=dot(r,v);vec3 a1=a+v*av*(1./st-1.),r1=r+v*rv*(1./st-1.);float A=dot(r1,r1),B=dot(a1,r1),C=dot(a1,a1)-R*R,D=B*B-A*C;
    if(D>0.){float t1=(-B-sqrt(D))/A;if(t1>0.&&t1<tf){hit=true;vec3 h=a1+r1*t1;vec3 n=normalize(h+v*dot(h,v)*(1./st-1.));float ed=smoothstep(0.,.22,sqrt(D)/(R*sqrt(A)));c=mix(c,glossy(r,n,c,R*2.4*max(dot(n,-r),0.)),ed);tf=t1;}}}
#endif
  c=mix(c,c*(1.-dot(s,s)*.45),1.-lamp);vec3 dk=pow(1.-exp(-max(c,0.)*1.7),vec3(1./2.2));
  o=vec4(mix(dk,min(c,1.),lamp)+(hh(gl_FragCoord.xy+fract(now)*61.)-.5)*.022*(1.-lamp*.9),1.);}`, SHOT = quad('#define FULL\n' + LENS);
  /* the packed moments come in steps of 1/255: smoothed once, inside their own frames */
  const SOFTEN = quad(`uniform sampler2D T;void main(){vec2 z=vec2(${SPLASH.w}.,${SPLASH.h}.),n=vec2(textureSize(T,0)),q=tc*n,c=floor(q/z)*z;vec2 v=vec2(0.);float w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float k=exp(-float(x*x+y*y)*.55);v+=k*texelFetch(T,ivec2(c+clamp(q-c+vec2(x,y),vec2(.5),z-.5)),0).rg;w+=k;}o=vec4(v/w,0.,1.);}`);
  let MOMENTS = null, raw = null; { const b = atob(SPLASH.img), d = new Uint8Array(b.length); for (let i = 0; i < d.length; i++) d[i] = b.charCodeAt(i); createImageBitmap(new Blob([d], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }).then(m => raw = m, () => raw = 'none'); }

  const N = kit.noise(gl), WORD = kit.tex(gl, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE), rnd = (a, b) => a + Math.random() * (b - a);
  let vel, pre, dye, div, curl, goal, field, asp = 0, W, H, px, py, was = false, jets = [], bits = [], rips = [], stamps = [], well = null, drop = null, clock = 0, film = 0, real = 0, hue = 0, landed = false, drawn = null, pour = 0, seed = 0, armed = false, warm = 0, fine = 1, small = null, disc = null, asked = null, want = 1, tests = 0, best = 0; const judge = full => { want = Math.max(.7, Math.min(1, Math.sqrt(14 / full))); if (want > .9) want = 1; fine = Math.max(.6, Math.min(1, Math.sqrt(BUDGET / (full * want * want)))); if (fine > .92) fine = 1; };
  const ROUTE = gl.createTexture();
  /* how long ink from the drop needs to every point: quick through water, slow across dry paper */
  function* route(img) {
    const h = 200, w = Math.max(2, Math.round(h * asp)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); yield;
    const px = x.getImageData(0, 0, w, h).data, T = new Float32Array(w * h).fill(1e6), C = new Float32Array(w * h), q = Math.SQRT2, cx = w / 2, cy = h / 2;
    for (let i = 0; i < w * h; i++) C[i] = px[i * 4 + 3] > 90 ? 1 : 1.9;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cy); if (d < h * .06) T[j * w + i] = 0; } yield;
    for (let n = 0; n < 6; n++) { const f = n % 2 === 0; for (let a = 1; a < h - 1; a++) { const j = f ? a : h - 1 - a, o = f ? -w : w; for (const g of [1, -1]) for (let b = 1; b < w - 1; b++) { const i = j * w + (g > 0 ? b : w - 1 - b), m = C[i]; let v = T[i]; const p = T[i - g] + m, u = T[i + o] + m, l = T[i + o - 1] + q * m, r = T[i + o + 1] + q * m; if (p < v) v = p; if (u < v) v = u; if (l < v) v = l; if (r < v) v = r; T[i] = v; } if (a % 40 === 0) yield; } }
    let far = 1; for (let i = 0; i < w * h; i++) if (C[i] === 1 && T[i] < 1e5 && T[i] > far) far = T[i];
    const soft = function* (A, n) { let a = A, b = new Float32Array(w * h); for (let k = 0; k < n; k++) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let t = 0, m = 0; for (let g = -2; g <= 2; g++) { const u = j * w + Math.min(w - 1, Math.max(0, i + (k % 2 ? 0 : g))), z = k % 2 ? Math.min(h - 1, Math.max(0, j + g)) * w + i : u, e = a[z]; if (e < 1e5) { t += e; m++; } } b[j * w + i] = m ? t / m : 1e6; } a = b; b = new Float32Array(w * h); yield; } return a; }, T1 = yield* soft(T, 2), T2 = yield* soft(T, 10);
    const L = koi.leaves(asp), o = new Float32Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = Math.min(h - 2, Math.max(1, j)) * w + Math.min(w - 2, Math.max(1, i)), X = (i + .5) / h, Y = 1 - (j + .5) / h; let g = 2; for (let n = 0; n < 4; n++) if (L[n * 4 + 2] > 0) g = Math.min(g, Math.hypot(X - L[n * 4], Y - L[n * 4 + 1]) / L[n * 4 + 2] * .8 + n * .12); const e = ((h - 1 - j) * w + i) * 4; o[e] = T1[k] / far; o[e + 1] = g; o[e + 2] = T2[k] / far; if (i === w - 1 && j % 40 === 0) yield; }
    gl.bindTexture(gl.TEXTURE_2D, ROUTE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, o); for (const [k, z] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, z);
  }
  const FALL = .98, run = (P, to, o) => { kit.into(gl, to, W, H); P.set(o); kit.tri(gl); };
  const koi = makeKoi(gl, quad, NOISE), { POND, FISH } = koi;
  const all = { SOFTEN, FLOW, CURL, DIV, PRES, GRAD, DYE, FIELD, POND, PAGE, SHOT, LAY, DISC, HANG, FISH };
  /* The fall. World units: the page is one high. The drop hangs in stopped time while the eclipse is watched; then time comes back and gravity does the rest */
  const RW = .057, PULL = 1.29, SPEED = 1.06, FASTER = SPEED / RW, HIGH = .457, PUSH = Math.sqrt(SPEED * SPEED - 2 * PULL * (HIGH - RW)), BUDGET = 9, HOLD = 1.35, GO = 1.17;
  const at = (k, h) => { const T = SPLASH.t, n = T.length; let i = 0; while (i < n - 2 && h > T[i + 1]) i++; const x = clamp01((h - T[i]) / (T[i + 1] - T[i])); return SPLASH[k][i] * (1 - x) + SPLASH[k][i + 1] * x; };
  let age = 0, go = 0, even = 0, slide = 0, cue = 0, tau = 0, before = null, hatched = false; const height = () => HIGH - PUSH * tau - .5 * PULL * tau * tau;
  function grids(a) {
    [vel, pre, dye, div, curl, goal, field].forEach(g => g?.free());
    const phone = Math.min(innerWidth, innerHeight) < 600, s = phone ? 176 : 224, d = phone ? 760 : 1040, w = k => a > 1 ? Math.round(k * a) : k, h = k => a > 1 ? k : Math.round(k / a);
    vel = kit.pair(gl, w(s), h(s), gl.RG16F, gl.RG); pre = kit.pair(gl, w(s), h(s), gl.R16F, gl.RED); div = kit.target(gl, w(s), h(s), gl.R16F, gl.RED); curl = kit.target(gl, w(s), h(s), gl.R16F, gl.RED);
    dye = kit.pair(gl, w(d), h(d)); goal = kit.target(gl, w(d), h(d)); field = kit.target(gl, w(200), h(200)); asp = a;
    gl.bindTexture(gl.TEXTURE_2D, goal.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
  }
  let owed = false, task = null;
  function* letters() {
    const img = drawn(asp); yield; kit.upload(gl, WORD, img); gl.bindTexture(gl.TEXTURE_2D, WORD); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); yield; yield* route(img); yield; run(POND, goal, { asp, N: { t: N, i: 7 }, T: { t: WORD, i: 0 }, leaf: { v4: koi.leaves(asp) } }); gl.bindTexture(gl.TEXTURE_2D, goal.t); gl.generateMipmap(gl.TEXTURE_2D); run(FIELD, field, { asp, T: { t: goal.t, i: 0 } });
  }
  const word = () => { if (drawn) { owed = true; task = null; if (landed) spell(); } };
  function spell() {
    if (!task) { if (!POND.ready() || !FIELD.ready()) return; task = letters(); }
    const from = performance.now(); let d; do d = task.next().done; while (!d && (landed || performance.now() - from < 4)); if (d) { task = null; owed = false; }
  }
  const scale = (least = .56) => Math.max(least, Math.min(1, asp / 1.15));
  const ripple = (x, y, a) => { rips.unshift({ x, y, t: 0, a }); rips.length = Math.min(rips.length, NRIP); };
  const POUR = [[1.3, .25, 0], [0, 0, 0], [1.2, 1.2, 1.2], [1.1, 0, 0], [.95, .9, 0], [0, 0, 0], [1.2, 1.2, 1.2], [.1, 1.0, .9], [0, 0, 0], [1.3, .4, 0], [1.2, 1.2, 1.2], [1.2, 1.2, 1.2]];
  const K = 1.25, FIRST = [[K, K, K, 1], [K, K, K, 1], [K, K, K, 1], [K, K, K, 1], [.25, 1.0, 1.25, 1], [K, K, K, 1], [K, K, K, 1], [K, K, K, 1], [1.3, .35, .2, 1], [K, K, K, 1], [K, K, K, 1], [.15, .7, 1.3, 1], [K, K, K, 1]];
  /* the splash is different every time: its rim and its fingers are drawn up once, as the drop lands */
  const RIM = gl.createTexture(), TIP = gl.createTexture(), tips = [];
  function rim() {
    const loop = n => { const v = Array.from({ length: n }, Math.random); return u => { const x = ((u % 1 + 1) % 1) * n, i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return v[i % n] * (1 - k) + v[(i + 1) % n] * k; }; };
    const a = loop(7), b = loop(16), c = loop(8), d = loop(27), e = loop(53), g = loop(19), tide = loop(3), h = u => .60 + .46 * Math.pow(a(u), 1.3) + .30 * b(u) + .26 * tide(u), w = u => .10 * (c(u) - .5), W = 1024, r = new Float32Array(W * 4), t = new Float32Array(19 * 8);
    for (let i = 0; i < W; i++) { const u = (i + .5) / W; r.set([h(u), w(u), .075 * (d(u) - .5) + .034 * (e(u) - .5), .014 * (g(u) - .5)], i * 4); }
    tips.length = 0; for (let i = 0; i < 19; i++) { const u = (i + (Math.random() - .5) * .80) / 19, A = u * 6.2831853, q = Math.random(), len = .10 + 1.55 * Math.pow(q, 2.2); t.set([Math.cos(A), Math.sin(A), h(u), 1 + w(u)], i * 4); t.set([len, .6 + .5 * Math.random(), .62 + .5 * Math.random(), .50 + 1.05 * q * (.5 + .5 * Math.random())], (19 + i) * 4); tips.push({ c: Math.cos(A), s: Math.sin(A), h: h(u), w: 1 + w(u), len }); }
    for (const [x, f, n, m, v, l] of [[RIM, gl.RGBA16F, W, 1, r, gl.LINEAR], [TIP, gl.RGBA32F, 19, 2, t, gl.NEAREST]]) { gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, f, n, m, 0, gl.RGBA, gl.FLOAT, v); for (const [k, z] of [[gl.TEXTURE_MIN_FILTER, l], [gl.TEXTURE_MAG_FILTER, l], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, z); }
  }
  rim();
  /* the instant of contact */
  function land() {
    landed = true; seed = Math.random() * 60; rim(); ripple(0, 0, 1);
    const a0 = Math.random() * 6.28, early = 13; for (let i = 0; i < early; i++) { const a = a0 + (i + rnd(-.45, .45)) / early * 6.28, out = rnd(.9, 1.9) * SPEED, up = rnd(.35, 1.15) * SPEED; bits.push({ x: Math.cos(a) * RW * 1.05, y: RW * .16, z: Math.sin(a) * RW * 1.05, vx: Math.cos(a) * out, vy: up, vz: Math.sin(a) * out, r: .0011 + .0030 * Math.pow(Math.random(), 2.2), wait: rnd(.018, .05) }); }
    tips.map(q => q).sort((p, q) => q.len - p.len).slice(0, NBIT - early).forEach((q, i) => { const out = rnd(.34, .62) * SPEED, up = rnd(.42, .74) * SPEED; bits.push({ x: 0, y: 1, z: 0, vx: q.c * out, vy: up, vz: q.s * out, r: rnd(.0034, .0060) + (i % 5 === 0 ? .0035 : 0), wait: rnd(.10, .27), tip: q }); });
    for (let i = 0; i < 16; i++) { const a = a0 + i / 16 * 6.28 + rnd(-.2, .2), I = scale(.4), s = rnd(.3, .72) * I; jets.push({ x: asp / 2 + Math.cos(a) * .10 * I, y: .5 + Math.sin(a) * .10 * I, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(.022, .05), life: rnd(.16, .40), wait: rnd(.04, .5) }); }
    well = { x: asp / 2, y: .5, r: .075 * scale(.4), life: .62, max: .62, k: .95 };
  }
  return {
    gl, get landed() { return landed; }, get film() { return film; },
    ready: () => DISC.ready(), waiting: () => Object.keys(all).filter(k => !all[k].ready()),
    size(w, h) { W = w; H = h; small?.free(); disc?.free(); small = disc = null; if (Math.abs(w / h - asp) > .006) { grids(w / h); word(); } },
    name(f) { drawn = f; word(); },
    get cue() { return cue; },
    open(settled) {
      for (const t of [dye.a, dye.b, vel.a, vel.b, pre.a, pre.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      jets = []; bits = []; rips = []; stamps = []; well = drop = null; film = settled ? 30 : 0; real = film; age = go = even = slide = cue = tau = 0; before = null; landed = !!settled; koi.hatch(asp, settled); hatched = !!settled;
    },
    splash(X, Y) {
      const x = X * asp, y = Y, r = .032; pour = Math.floor(Math.random() * 12); drop = { x, y, r, life: .16 }; well = { x, y, r: .044, life: .26, max: .26, k: .62 }; ripple(x - asp / 2, .5 - y, .45); koi.scare(x, y);
      const a0 = Math.random() * 6.28; for (let i = 0; i < 7; i++) { const a = a0 + i / 7 * 6.28 + rnd(-.2, .2), s = rnd(.25, .65); jets.push({ x: x + Math.cos(a) * r * .7, y: y + Math.sin(a) * r * .7, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(.022, .05), life: rnd(.12, .34), wait: 0 }); }
    },
    frame(s) {
      /* film runs at full speed, slows as the drop lands, and picks up again */
      if (owed) spell();
      const rd = Math.min(s.dt, .034); let past = -1, dt = rd;
      if (!landed) {
        age += rd; even = s.dt < .026 ? even + 1 : 0;
        /* the lens is thrown back once the pictures come evenly, and lets go of the sun when all that follows is built */
        if (go > 0 || age > .40 && even > 5 || age > 1.3) go += rd; if (armed && go > HOLD) { cue += rd; slide += rd * 2.6 * smooth(.48, 1.0, cue); tau += rd * smooth(GO, GO + .34, cue); }
        /* the eclipse lasts until everything the drop is about to set off is built */
        if (asked) { if (++asked.n > 40 || gl.getQueryParameter(asked.q, gl.QUERY_RESULT_AVAILABLE)) { const v = asked.n <= 40 && !gl.getParameter(asked.x.GPU_DISJOINT_EXT) ? gl.getQueryParameter(asked.q, gl.QUERY_RESULT) / 1e6 * 4 : 0; best = v && best ? Math.min(v, best) : v || best; gl.deleteQuery(asked.q); asked.o.free(); asked = null; if (++tests < 2) this.time(); else { if (best) judge(best); armed = true; } } }
        else if (!armed && age > .10 && raw && !owed && Object.values(all).every(p => p.ready())) {
          if (!MOMENTS) { MOMENTS = kit.target(gl, SPLASH.w * SPLASH.cols, SPLASH.h * SPLASH.n / SPLASH.cols); if (raw !== 'none') { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, raw); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); run(SOFTEN, MOMENTS, { T: { t, i: 0 } }); gl.deleteTexture(t); raw.close?.(); } }
          /* everything the splash needs runs once out of sight, two steps a picture, so nothing trips as the drop lands */
          const once = [[HANG, null], [SHOT, div], [CURL, curl], [FLOW, vel.b], [DIV, div], [PRES, pre.b], [GRAD, vel.b], [DYE, dye.b], [PAGE, null], [FISH, null], [LAY, null]];
          for (let k = 0; k < 8; k++) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, N); }
          for (const [P, to] of once.slice(warm, warm + 2)) { kit.into(gl, to, W, H); P.set({ dt: 0 }); kit.tri(gl); }
          warm += 2; if (warm >= once.length) { if (raw !== 'none') this.time(); else armed = true; }
        }
        film = real = FALL - .001; if (height() <= RW) { film = real = FALL; past = 0; land(); disc?.free(); disc = null; }
      } else {
        real += rd; past = real - FALL; dt = film < 6 && !calm ? rd * (1 - .42 * smooth(0, .09, past) * (1 - smooth(.42, .95, past))) : rd; film += dt;
      }
      clock += dt;
      const t = film - FALL, wet = landed ? t : -1;
      /* pointer, or a slow hand of its own until someone takes over */
      let gx = (s.mx * .5 + .5) * asp, gy = s.my * .5 + .5, power = t > .5 && !(s.dive > .06) ? 1 : 0;
      if (!s.seen) { const c = clock % 9.4, u = smooth(.7, 3.4, c), row = Math.floor(clock / 9.4) % 2; gx = asp * (row ? .95 - u * .9 : .05 + u * .9); gy = .5 + Math.sin(u * 7 + row * 2) * .26; power = calm || t < 4.2 || c < .7 || c > 3.4 ? 0 : asp < 1 ? .09 : .22; }
      if (px === undefined || s.seen !== was) { px = gx; py = gy; was = s.seen; }
      let vx = (gx - px) / rd, vy = (gy - py) / rd; const sp = Math.hypot(vx, vy), lim = Math.min(1, 2.6 / (sp + 1e-5)); vx *= lim; vy *= lim; const pen = [px, py, gx, gy]; px = gx; py = gy;
      const g = PULL; stamps = [];
      if (landed && t < 4) for (const b of bits) { if (b.r <= 0 || (b.wait -= dt) > 0) continue; if (b.tip) { const h = t * FASTER, q = b.tip, r = at('rr', h) * q.w * RW + q.len * this.reach(h) * .55 * RW; b.x = q.c * r; b.z = q.s * r; b.y = at('rz', h) * q.h * this.taller(h) * RW + q.len * this.reach(h) * .80 * RW; b.tip = null; } b.vy -= g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < b.r * .5) { if (stamps.length < 4 && Math.abs(b.x) < asp / 2 - .03 && Math.abs(b.z) < .47) { stamps.push([b.x + asp / 2, .5 - b.z, b.r * 1.5, 1]); if (b.r > .006) { ripple(b.x, b.z, b.r * 16); jets.push({ x: b.x + asp / 2, y: .5 - b.z, vx: b.vx * .35, vy: -b.vz * .35, r: b.r * 2.2, life: .12, wait: 0 }); } b.r = 0; } } }
      rips.forEach(r => r.t += landed && t < 3 ? dt * 1.0 : dt); rips = rips.filter(r => r.t < 3);
      if (landed) {
        const live = []; for (const j of jets) { j.wait -= dt; if (j.wait <= 0 && (j.life -= dt) > 0 && live.length < NJET) live.push(j); } jets = jets.filter(j => j.life > 0);
        const jp = new Float32Array(NJET * 4), jv = new Float32Array(NJET * 4), st = new Float32Array(16); live.forEach((j, n) => { j.x += j.vx * dt * .5; j.y += j.vy * dt * .5; jp.set([j.x, j.y, j.r, 0], n * 4); jv.set([j.vx * dt * 26, j.vy * dt * 26, 0, 0], n * 4); }); stamps.forEach((v, n) => st.set(v, n * 4));
        let wl = [0, 0, 1, 0]; if (well && (well.life -= dt) > 0) wl = [well.x, well.y, well.r, .0105 * well.k * well.life / well.max * Math.min(1, dt / .012)];
        const Z = scale(.4), Rc = this.foot(t); let dr = [0, 0, 1, 0], ink = [1.5, 1.5, 1.5, 1]; if (t < .48) { dr = [asp / 2, .5, Math.min(Rc * .97, (.165 - .115 * smooth(.30, .50, t)) * (.25 + .75 * Z)), .95 * (1 - smooth(.30, .48, t))]; ink = FIRST[Math.min(FIRST.length - 1, Math.floor(t / .46 * FIRST.length))]; } else if (drop && (drop.life -= dt) > 0) { dr = [drop.x, drop.y, drop.r, .85]; pour += dt * 19; ink = [...POUR[Math.floor(pour) % 12], 1]; }
        const blast = t < .55 ? [asp / 2, .5, .05 + Rc * .92, 5.5 * Z * dt * (1 - smooth(.16, .5, t))] : [0, 0, 1, 0];
        hue += dt * .35 + sp * dt * .25; const tint = [0, 1, 2].map(n => (n ? 0 : .45) + Math.pow(.5 + .5 * Math.cos(hue * 2 + n * 2.094), 1.8)), calmIn = calm || t > 20 ? 1 : smooth(1.55, 2.9, t), base = { dt, asp, time: clock, N: { t: N, i: 7 } }, A = { t: goal.t, i: 2 };
        /* the carp: born from the splash once the camera is overhead */
        const shed = new Float32Array(12); if (calm || t > 1.6) { if (!hatched) { koi.hatch(asp); hatched = true; } koi.step(calm ? 0 : dt * (1 - .85 * smooth(0, .5, s.dive || 0)), { x: gx, y: gy, seen: s.seen }); if (!calm) koi.wake(dt).forEach((w, n) => { const k = live.length + n; if (k < NJET) { jp.set([w.x, w.y, w.r, 0], k * 4); jv.set([w.vx, w.vy, 0, 0], k * 4); } shed.set([w.tx, w.ty, w.ink * dt * 5.5, w.warm], n * 4); }); }
        const go = calm || t > 3 ? 9 : 1.18 * Math.pow(smooth(-.10, 1.55, t), .9), AR = { t: ROUTE, i: 5 };
        if (calm || t < 5 || (s.dive || 0) < .56) {
        run(CURL, curl, { ...base, V: { t: vel.a.t, i: 0 } });
        run(FLOW, vel.b, { ...base, V: { t: vel.a.t, i: 0 }, C: { t: curl.t, i: 1 }, A, AR, run: go, pen, penv: [vx, vy, asp < 1 ? .04 : .046, Math.min(.92, sp * 1.6) * power], jet: { v4: jp }, jetv: { v4: jv }, blast, seed, stir: (calm ? .03 : .1) + (calm ? 0 : smooth(.7, 1.3, t) * (1 - smooth(2.2, 3.6, t)) * .10), hold: Math.max(calmIn * .32, smooth(.25, .9, t) * .20), drag: .7 + calmIn * .45 }); vel.swap();
        run(DIV, div, { ...base, V: { t: vel.a.t, i: 0 }, well: wl });
        for (let n = 0; n < (s.lean ? 16 : 24); n++) { run(PRES, pre.b, { ...base, P: { t: pre.a.t, i: 0 }, Q: { t: div.t, i: 1 } }); pre.swap(); }
        run(GRAD, vel.b, { ...base, V: { t: vel.a.t, i: 0 }, P: { t: pre.a.t, i: 1 } }); vel.swap();
        run(DYE, dye.b, { ...base, FA: { t: field.t, i: 4 }, AR, run: go, grow: calm || t > 5 ? 9 : 1.5 * smooth(.85, 2.9, t), dtint: ink, T: { t: dye.a.t, i: 0 }, V: { t: vel.a.t, i: 1 }, A, tight: calm ? 0 : smooth(.03, .22, t) * (1 - smooth(1.9, 2.8, t)), heal: calm || t > 3 ? 5 : 10, apart: calm ? 1 : .16 + .84 * smooth(1.5, 3.4, t), fade: .04 + 2.3 * smooth(.6, 1.4, t) - 2.06 * smooth(2.4, 4.0, t), clean: calm ? 0 : 5.5 * smooth(.45, 1.35, t) - 4.6 * smooth(3.0, 5.0, t), pull: smooth(.12, .4, t) * (1 - smooth(1.7, 3.2, t)) * .12, pen, tint: [...tint, Math.min(.5, sp * .16) * (s.seen && power ? 1 : 0) * dt * 14], drop: dr, dot4: { v4: st }, shed: { v4: shed } }); dye.swap();
        }
      }
      const rp = new Float32Array(NRIP * 4); rips.forEach((r, n) => rp.set([r.x, r.y, r.t, r.a], n * 4));
      const top = { dt, asp, time: clock, N: { t: N, i: 7 }, T: { t: dye.a.t, i: 0 }, k0: PIG[0], k1: PIG[1], k2: PIG[2], rip: { v4: rp } };
      if (calm || t > 1.75) { const foot = calm ? 1 : smooth(2.9, 3.6, film); /* scrolling goes in on the red crown of the one carp, until there is nothing but red */
        const spot = koi.crown(), u = spot && !calm && t > 2 ? clamp01(s.dive || 0) * smooth(2, 3.3, t) : 0, k = u > 0 ? Math.pow(.036 * spot.L / Math.hypot(asp / 2, .5), Math.pow(u, 1.3)) : 1, c = u > 0 ? smooth(0, .55, u) : 0, lens = u > 0 ? [spot.x - (spot.x + (asp / 2 - spot.x) * c) * k, spot.y - (spot.y + (.5 - spot.y) * c) * k, k] : [0, 0, 1];
        run(PAGE, null, { ...top, side: 0, spill: 9, foot: foot * (1 - smooth(0, .2, u)), lens, room: u > 0 ? [spot.x, spot.y, .62 * smooth(.02, .50, u)] : [0, 0, 0] }); koi.draw(W, H, clock, calm ? 1 : smooth(1.8, 3.1, t), foot * (1 - smooth(0, .2, u)), N, lens, 1 - smooth(.15, .42, u)); return; }
      this.shot(top, t, past);
    },
    time() {
      const o = kit.target(gl, Math.round(W / 2), Math.round(H / 2)), px = new Float32Array(4), wait = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); return performance.now(); };
      const top = { dt: 0, asp, time: clock, N: { t: N, i: 7 }, T: { t: dye.a.t, i: 0 }, k0: PIG[0], k1: PIG[1], k2: PIG[2], rip: { v4: new Float32Array(NRIP * 4) } };
      const x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.shot(top, .30, .30, o); if (x) { const q = gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT, q); this.shot(top, .30, .30, o); gl.endQuery(x.TIME_ELAPSED_EXT); asked = { q, x, o, n: 0 }; return; }
      const a = wait(); this.shot(top, .30, .30, o); const full = (wait() - a) * 4; o.free(); judge(full); armed = true;
    },
    get fine() { return fine; }, get want() { return want; },
    /* the one camera, from the eclipse to the page: how far it looks down, how much it sees, how high it aims */
    view(t) {
      const tall = Math.min(1, asp / 1.2), base = Math.min(.95, .72 / Math.pow(tall, .32)), mix = (a, b, x) => a + (b - a) * x, up = smooth(.15, 1.05, t), rise = 1 - Math.pow(1 - up, 1.6), ph0 = .30;
      return { ph: mix(ph0, Math.PI / 2, rise), win: mix(base, 1, rise), ty: mix(.100, 0, rise), rise };
    },
    hang() {
      const y = height(), C = this.view(-1), sp = Math.sin(C.ph), cp = Math.cos(C.ph), S = 1.55 * C.win, on = h => { const a = h - C.ty, w = C.win - a * sp / 1.55; return [a * cp / w, RW / w]; };
      /* where a thing at that height stands on the screen, and how large; the water shows it as far below as it is above */
      const [Y, r] = on(y), [M, Q] = on(-y), B = [0, Y, r, 0], mirB = [M, Q, Math.max(0, y - RW), 0], povB = [C.ty + sp * S, cp * S, cp, sp], mix = (a, b, x) => a + (b - a) * x, ln = (a, b, x) => a * Math.pow(b / a, x);
      /* the sun: from right at its edge to the whole of it */
      const p = 1 - Math.pow(1 - clamp01(go / 1.05), 3.4), full = Math.min(.325, .43 * asp) * (1 + .05 * Math.exp(-go * .7)), near = ln(full * 5.4, full, p) * (1 - .05 * smooth(0, 1.2, age) * (1 - p)), rim = mix(-.06, full, p), roll = mix(.98 - .10 * age, 0, p);
      /* the drop: it hangs, lets go ahead of the lens, is caught up with, and fills the picture */
      const hung = Math.min(.150, .26 * asp), wide = Math.hypot(asp / 2, .5) * 1.10, back = smooth(0, .56, cue), inn = Math.pow(smooth(.78, 1.54, cue), 1.25), R = ln(ln(near, hung, back), wide, inn), through = inn >= 1;
      const slip = smooth(.48, .80, cue) * (1 - smooth(.80, 1.14, cue)), A = [0, (rim - near) * (1 - back) - .17 * slip, R, 0], last = before || [A, B], away = Math.hypot(A[1] - last[0][1], R - last[0][2]) + Math.abs(Y - last[1][1]); before = [A, B];
      const half = (a, b) => a.map((v, i) => v + (b[i] - v) * .5), light = smooth(.04, .58, cue), high = 3.2 - slide * .55, pA = .10, povA = [high + Math.sin(pA) * 1.4, Math.cos(pA) * 1.4, Math.cos(pA), Math.sin(pA)];
      const ring = .75 * smooth(.55, 1.05, go) * (1 - smooth(.08, .34, cue)) + 1.3 * smooth(0, .10, cue) * (1 - smooth(.10, .36, cue)), loose = Math.max(0, cue - .46), wob = [.20 * smooth(0, .10, loose) * Math.exp(-loose * 3.2) * Math.cos(loose * 21), .05 * Math.exp(-tau * 3) * Math.sin(tau * 24)];
      const one = through ? { ball: B, was: half(B, last[1]), mir: mirB, povA: povB, door: [0, 1, 0, 0], squash: [wob[1], 0], fall: [0, 0] } : { ball: A, was: half(A, last[0]), mir: [9, .1, 9, 0], povA, door: [smooth(.86, 1.24, cue), ln(hung * 1.02, 1, inn), 1.1 * (1 - inn), smooth(.35, 1, inn)], squash: wob, fall: [slide, smooth(.52, .90, cue)] };
      const all = { asp, N: { t: N, i: 7 }, now: clock, glow: Math.pow(light, 1.35), lum: light * light, taps: away > .004 ? 10 : 1, ...one, ballB: B, wasB: half(B, last[1]), mirB, povB, halo: [1 - smooth(.06, .50, cue), ring, 0, 1 - .45 * smooth(.02, .42, cue)], sun: [mix(1.15 + age * .5, 12, p), 1 + 2.2 * Math.exp(-age * 5) + .9 * Math.exp(-Math.pow((go - .16) / .13, 2)), roll, 0] };
      if (cue <= 0) { run(DISC, null, { ...all, raw: 0 }); return; }
      if (all.halo[0] > .001) { disc = disc || kit.target(gl, W, H); run(DISC, disc, { ...all, raw: 1 }); }
      run(HANG, null, { ...all, SUN: { t: disc ? disc.t : N, i: 1 } });
    },
    /* what the solved splash is doing: its foot on the paper, how much taller it is drawn, how far its fingers reach */
    foot: t => at('base', Math.max(0, t * FASTER)) * RW, taller: h => 1 + .45 * smooth(.9, 2.6, h), reach: h => smooth(1.0, 3.6, h) * (1 - .55 * smooth(4.6, 7.4, h)),
    shot(top, t, past, to = null) {
      if (t < 0) { this.hang(); return; }
      const h = t * FASTER, T = SPLASH.t, n = T.length; let i = 0; while (i < n - 2 && h > T[i + 1]) i++; const x = clamp01((h - T[i]) / (T[i + 1] - T[i])), over = h >= T[n - 1] || raw === 'none', sink = 1 - smooth(8.2, T[n - 1], h);
      const { ph, win, ty, rise } = this.view(t), D = 1.55, S = D * win, sp = Math.sin(ph), cp = Math.cos(ph);
      const e = [0, ty + sp * S, cp * S], shake = past > 0 ? Math.exp(-past * 7) * .005 : 0, cx = [1, 0, 0], cy = [0, cp, -sp], cz = [0, -sp, -cp]; e[0] += Math.sin(past * 90) * shake; e[1] += Math.cos(past * 73) * shake;
      const bi = new Float32Array(NBIT * 4), bv = new Float32Array(NBIT * 4); bits.slice(0, NBIT).forEach((b, n) => { if (b.r <= 0 || b.wait > 0) return; const m = Math.hypot(b.vx, b.vy, b.vz) || 1; bi.set([b.x, b.y, b.z, b.r], n * 4); bv.set([b.vx / m, b.vy / m, b.vz / m, 1 + Math.min(.30, m * .13)], n * 4); });
      const front = 1.5 * Math.pow(Math.max(past, 0), .8), day = Math.pow(smooth(.06, .92, t), .80), flash = past < 0 ? 0 : 1.1 * Math.exp(-past * 4.2) * smooth(-.02, .02, past);
      if (!to && fine < 1) to = small = small || kit.target(gl, Math.round(W * fine), Math.round(H * fine));
      run(SHOT, to, { ...top, RIM: { t: RIM || N, i: 5 }, TIP: { t: TIP || N, i: 6 }, eye: e, cx, cy, cz: cz.map(v => v * D), now: clock, glow: 1, front, flash, day, arc: 1 - rise, side: Math.min(1, (1 - rise) * 5), spill: this.foot(t) * 1.03 + 2.2 * Math.pow(smooth(.36, .74, t), 1.6), wetness: 1, SP: { t: MOMENTS ? MOMENTS.t : N, i: 3 }, fr: over ? [-1, 0, 0, 1] : [i, i + 1, x, this.taller(h) * Math.max(.05, sink)], span: [SPLASH.wide[i], SPLASH.wide[i + 1], h], ring: [at('rr', h), at('rz', h), .85 - .25 * smooth(1, 4, h) + .5 * smooth(5, 8, h), this.reach(h) * sink], bit: { v4: bi }, bitv: { v4: bv } });
      if (to && to === small) run(LAY, null, { T: { t: small.t, i: 0 } });
    }
  };
}

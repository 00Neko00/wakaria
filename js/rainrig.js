// The living cat: bones, walking, running, jumping, sitting, tail, ears, eyes and face.
BG.rainRig = T => {
const D = BG.rainCat, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), { clamp, lerp } = BG, PI = Math.PI, TAU = PI * 2;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, fr = x => x - Math.floor(x), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const bones = D.bones.map(([n, p, a, b]) => ({ n, p, a: V(...a), b: V(...b) })), id = Object.fromEntries(bones.map((b, i) => [b.n, i]));
const NB = bones.length, HC = V(...D.HC);
// ---- one shape shared by all cats ----
let geo, sheet;
const shape = () => {
  if (geo) return geo;
  const p = new Uint16Array(raw(D.p)), P = new Float32Array(p.length), g = new T.BufferGeometry(), F = D.face, n = F.p.length / 3;
  for (let i = 0; i < p.length; i++) P[i] = D.lo[i % 3] + (D.hi[i % 3] - D.lo[i % 3]) * p[i] / 65535;
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(raw(D.n)), 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(raw(D.uv)), 2, true));
  g.setAttribute('bi', new T.BufferAttribute(new Uint8Array(raw(D.j)), 4)); g.setAttribute('bw', new T.BufferAttribute(new Uint8Array(raw(D.w)), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(raw(D.t)), 1));
  sheet = new T.BufferGeometry(); sheet.setAttribute('position', new T.Float32BufferAttribute(F.p, 3)); sheet.setAttribute('normal', new T.Float32BufferAttribute(F.n, 3)); sheet.setAttribute('uv', new T.Float32BufferAttribute(F.u, 2)); sheet.setAttribute('bi', new T.BufferAttribute(new Uint8Array(n * 4).fill(4), 4)); sheet.setAttribute('bw', new T.Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : 1), 4)); sheet.setIndex(F.t);
  return geo = g;
};
const tex = src => { const t = new T.Texture(), im = new Image(); im.onload = () => { t.needsUpdate = true; }; im.src = src; t.image = im; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; return t; };
// light around the cat, filled in by the street
const LIT = `uniform vec3 aU,aD,L0,L1,L2,C0,C1,C2,fogC; uniform float fogK;
vec3 tone(vec3 c){ c=max(c,0.); c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }`;
const lightU = () => ({ aU: { value: V(.55, .62, .75) }, aD: { value: V(.22, .2, .2) }, L0: { value: V(.4, .7, .5).normalize() }, L1: { value: V(-.6, .5, -.3).normalize() }, L2: { value: V(0, .4, -1).normalize() }, C0: { value: V(1.1, .95, .8) }, C1: { value: V(.2, .3, .45) }, C2: { value: V(.3, .3, .35) }, fogC: { value: V(.1, .14, .2) }, fogK: { value: 0 } });
const SK = `attribute vec4 bi,bw; uniform vec4 B[${NB * 3}];
void skin(inout vec3 p,out mat3 m){ vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.); for(int i=0;i<4;i++){ int k=int(bi[i]+.5)*3; a+=B[k]*bw[i]; b+=B[k+1]*bw[i]; c+=B[k+2]*bw[i]; } vec4 q=vec4(p,1.); p=vec3(dot(a,q),dot(b,q),dot(c,q)); m=transpose(mat3(a.xyz,b.xyz,c.xyz)); }`;
const FV = `${SK} uniform float ink,zoom,shp; uniform vec4 fa,fb; const vec3 hc=vec3(${D.HC.map(v => v.toFixed(5)).join()}); uniform vec4 sq; varying vec2 u; varying vec3 bz; varying vec3 w,nn,rp,rn;
void main(){ u=uv; vec3 p=position,N0=normal; rp=p; rn=normal; if(shp>0.){ vec3 q=p/1.15,h=(p-hc)/1.15; float ax=abs(h.x),sg=sign(h.x),hw=0.; for(int i=0;i<4;i++) if(bi[i]>2.5&&bi[i]<6.5) hw+=bw[i]; float hd=smoothstep(.35,.75,hw),tl=smoothstep(-.112,-.150,q.z)*smoothstep(.10,.12,q.y);
 // tufts: soft points that hang down and back
 float an=atan(q.x,q.y-mix(.115,.1585,tl)),tf=abs(fract(an*1.43+q.z*(13.+9.*tl))*2.-1.),t2=abs(fract(an*2.07-q.z*17.+.3)*2.-1.),tu=(tf*.65+t2*.35);
 float L=clamp((-.112-q.z)/.239,0.,1.);
 float body=(1.-hd)*(1.-tl)*smoothstep(.055,.10,q.y); p+=normal*fa.x*body*1.15;
 float mn=(1.-hd)*(1.-tl)*smoothstep(-.025,.045,q.z)*smoothstep(.084+ax*.55,.128+ax*.55,q.y)*mix(.28,1.,smoothstep(.046,.012,ax)); p+=(normal*(.66+.20*tu)+vec3(0.,-.42*tu,.12))*fa.y*mn;
 p+=(normal*(.75+.40*tu)+vec3(0.,0.,-.35*tu))*fa.z*tl*pow(sin(3.14159*min(1.,.10+L*.86)),.7);
 float ck=hd*smoothstep(.040,.072,ax)*smoothstep(.030,-.015,h.y)*smoothstep(-.075,-.045,h.y)*smoothstep(.055,.010,h.z); p+=(vec3(sg*.95,-.30-.35*tf,-.25))*fa.w*ck;
 p+=normal*fb.w*hd*smoothstep(.040,.0,h.z)*step(h.y,.050);
 float bl=(1.-hd)*(1.-tl)*smoothstep(.0,-.5,normal.y)*smoothstep(.085,.10,q.y)*step(q.y,.15); p.y-=fb.z*bl*(.3+.9*tu);
 float hn=(1.-hd)*(1.-tl)*smoothstep(-.05,-.10,q.z)*smoothstep(.05,.09,q.y); p+=(normal*.5+vec3(0.,-.4,-.5))*fb.z*hn*tu;
 // ears: tufted, folded or rounded
 vec3 e=vec3(ax,h.yz)-vec3(.045,.042,-.004); float t=dot(e,vec3(.3153,.946,-.0788))/.0761; vec3 vv=vec3(.3153*sg,.946,-.0788),nn2=vec3(.29*sg,-.02,.955);
 if(hw>.5&&h.y>.045&&t>.1){ if(fb.x>0.) p+=vv*fb.x*smoothstep(.72,1.,t); if(fb.y>.5){ float k=max(0.,t-.40)*.0761*1.15; float fo=smoothstep(.40,.52,t),en=dot(e,vec3(.29,-.02,.955)); p+=-vv*k*1.50+nn2*(k*1.02+.017*fo-2.3*en*fo); if(t>.46) N0=normal-2.*vv*dot(vv,normal)-2.*nn2*dot(nn2,normal); } else if(fb.y<0.){ float k=max(0.,t-.45)*.0761*1.15; p+=vv*k*fb.y; } } }
 bz=vec3(0.,p.yz); for(int i=0;i<4;i++) if(bi[i]>2.5&&bi[i]<6.5) bz.x+=bw[i]; mat3 m; skin(p,m); nn=normalize(m*N0); p.y=sq.y+(p.y-sq.y)*sq.w; p.xz=sq.xz+(p.xz-sq.xz)/sqrt(sq.w); if(ink>0.){ float d=distance(cameraPosition,p*zoom); p+=nn*clamp(d*ink,.0016,.0085)/zoom; } p*=zoom; w=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
// flat colours in two soft steps, never darker than a cute cat should be
const CEL = `vec3 cel(vec3 c,vec3 n,vec3 w){ vec3 v=normalize(cameraPosition-w); float k=smoothstep(-.10,.06,dot(n,L0)); vec3 l=mix(aD,aU,.5+.5*n.y)*.85+C0*(.16+.62*k)+C1*.25*smoothstep(.0,.12,dot(n,L1)); float y=dot(l,vec3(.3,.55,.15))+1e-3; l*=(.40+.42*y/(.42+y)*1.55)/y; l=mix(vec3(dot(l,vec3(.33))),l,.42); l*=mix(vec3(.90,.83,.86),vec3(1.05,1.03,1.),k); 
 c=lin(c)*l; float rim=smoothstep(.62,.72,1.-max(dot(n,v),0.))*smoothstep(-.1,.5,dot(n,normalize(L1+vec3(0.,.4,0.)))); c+=rim*(C1*.10+.05)*c; c=mix(c,fogC,1.-exp(-fogK*.6*length(cameraPosition-w))); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;
const FF = `${LIT} ${CEL} uniform sampler2D cc; uniform vec3 tn,v0,v1; uniform float von; varying vec2 u; varying vec3 bz; varying vec3 w,nn; void main(){ vec3 c=texture2D(cc,u).rgb*tn; if(von>.5){ float d=min(min((.55-bz.x)*.03,bz.z+.085),bz.y-.108); if(d>0.) c=d<.008?v1:v0; } gl_FragColor=vec4(cel(c,normalize(nn),w),1.); }`;
// other cats: the coat is worked out from the resting shape, so a new cat needs no picture at all
const CF = `${LIT} ${CEL} uniform vec3 tn,v0,v1,k[8]; uniform vec4 f0,f1,f2,fa,bl[8]; uniform float von; varying vec2 u; varying vec3 bz,w,nn,rp,rn;
float hs(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
#define S(a,b,x) clamp(((x)-(a))/((b)-(a)),0.,1.)
vec3 coat(){ vec3 q=rp/${D.S.toFixed(4)},h=(rp-vec3(${D.HC.map(v => v.toFixed(5)).join()}))/${D.S.toFixed(4)},N=normalize(rn); float E=.0014,ax=abs(q.x),hx=abs(h.x),wb=ns(rp*30.)-.5;
 float head=smoothstep(.45,.55,bz.x), tail=(1.-head)*S(-.108,-.114,q.z)*S(.105,.115,q.y), body=(1.-head)*(1.-tail), fr=S(.02,.035,h.z); vec3 c=k[0];
 for(int i=0;i<8;i++){ float d=length(q-bl[i].xyz)+wb*.016; c=mix(c,i<4?k[1]:k[7],S(.0012,-.0012,d-bl[i].w)); }
 c=mix(c,k[3],body*f0.y*max(S(-.15,-.55,N.y+.25*wb),S(1.05,.95,length(vec2(ax/(.030+.25*fa.y),(q.y-.128)/(.044+.3*fa.y)))+.9*wb*step(.001,fa.y))*S(.035,.055,q.z)));
 if(f0.x>0.){ float st=0.; for(int i=0;i<4;i++){ float zc=-.082+float(i)*.032,lo=i==0?.118:i==1?.105:i==2?.112:.118,t=clamp((.176-q.y)/(.176-lo),0.,1.); st=max(st,step(t,.999)*S(0.,-E*1.6,abs(q.z-zc+.010*t+.008*wb)-.0078*(1.-pow(t,1.6)))); }
  c=mix(c,k[1],body*st*f0.x*step(f2.y,0.)); float leg=body*S(.088,.082,q.y); for(int i=0;i<2;i++) c=mix(c,k[1],f0.x*leg*S(E,-E,abs(q.y-(i==0?.071:.049)-.004*wb)-.0051)*S(-.35,.05,N.x*sign(q.x)+.35*abs(N.z))); }
 if(f2.x>0.){ float wv=ns(q*26.)*1.3+ns(q*60.)*.35,ph=fract(q.z*17.5+wv*.55+.22*sin(q.y*40.)),th=(.17+.14*ns(q*34.+4.))*S(.060,.120,q.y+.35*max(0.,N.y)*.05)*(1.-.75*S(-.05,-.5,N.y)); float leg=S(.085,.078,q.y); float s1=S(.018,-.018,abs(ph-.5)-th*.72),s2=S(.03,-.03,abs(fract(q.y*26.+wv*.25)-.5)-.17)*S(-.5,.1,N.x*sign(q.x)+.3*abs(N.z))*S(.026,.032,q.y); c=mix(c,k[2],f2.x*body*mix(s1,s2,leg)); }
 if(f2.y>0.){ vec3 g=q*vec3(30.,34.,30.)*f2.z,ip=floor(g),fp=fract(g); float d1=9.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 o=vec3(float(x),float(y),float(z)); float r=hs(ip+o+7.); vec3 v=o+vec3(r,fract(r*7.3),fract(r*13.7))*.7+.15-fp; d1=min(d1,length(v*vec3(1.,1.15,.85))); } float rg=f2.w>0.?S(.05,-.05,abs(d1-.34)-.085):S(.05,-.05,d1-.36); if(f2.w>0.) c=mix(c,k[7],f2.y*body*S(.05,-.05,d1-.33)); c=mix(c,k[2],f2.y*(body+tail*.9)*rg*S(-.75,-.3,N.y)*S(.024,.03,q.y)); }
 float L=(-.1120-q.z)/.239; if(f1.z>0.) for(int i=0;i<4;i++) c=mix(c,k[1],f1.z*tail*S(.012,-.012,abs(L-.20-.18*float(i))-.042)); c=mix(c,f1.w>1.5?k[3]:k[2],tail*S(.865,.885,L+(f1.w>1.5?.12:0.))*min(f1.w,1.));
 if(f1.x>0.){ c=mix(c,k[2],f1.x*(tail*S(-.05,.35,L)+body*S(.085,.035,q.y))); }
 c=mix(c,k[3],body*S(f0.w+.002,f0.w-.002,q.y+.008*wb)*step(.001,f0.w));
 // head
 c=mix(c,k[4],head*S(-.010,-.070,h.y)*.5);
 if(f1.x>0.) c=mix(c,k[2],f1.x*head*fr*S(1.15,.45,length(vec2(h.x/.046,(h.y+.016)/.052))));
 if(f0.z>0.){ float m=min(length(vec2((hx-.0145)/.0225,(h.y+.0365)/.0180)),length(vec2(h.x/.018,(h.y+.036)/.0150))); if(f0.z>1.5) m=min(m,max(hx/(.006+.30*max(0.,.030-h.y)),S(.052,.050,-h.y)*0.+(h.y>.050?2.:.0))); c=mix(c,k[3],head*fr*S(1.05,.97,m)*min(f0.z,1.)*.95); }
 if(f0.x>0.){ float m=0.; for(int i=0;i<2;i++){ float x=i==0?0.:.021,y0=i==0?.031:.038,t=clamp((h.y-y0)/(.085-y0),0.,1.); m=max(m,step(.001,t)*S(0.,-E*1.5,abs(hx-x*(1.-.15*(1.-t)))-(i==0?.0066:.0058)*min(1.,pow(t*2.2,.7)))*S(-.040,-.030,h.z)); 
   float yc=i==0?.050:.026,w0=i==0?.030:.021; t=clamp(1.-hx/w0,0.,1.); m=max(m,step(h.z,-.03)*step(.001,t)*S(0.,-E*1.5,abs(h.y-yc-.10*hx)-.0062*pow(t,.6)));
   yc=i==0?-.003:-.024; t=clamp((.034-h.z)/.045,0.,1.); m=max(m,step(.001,t)*S(0.,-E*1.5,abs(h.y-yc-.004*(1.-t))-.0056*pow(t,.7))*step(.05,hx)*S(-.045,-.035,h.z)); } c=mix(c,k[1],head*m*f0.x); }
 c=mix(c,vec3(1.,.56,.525),head*S(1.12,.75,length(vec2((hx-.0575)/.0145,(h.y+.031)/.0095)))*S(-.01,0.,h.z)*.42);
 vec3 e=vec3(hx,h.yz)-vec3(.045,.042,-.004); float t=dot(e,vec3(.3153,.946,-.0788))/.0761,uu=dot(e,vec3(.8987,-.3232,-.2838)),er=head*step(.045,h.y),pw=.0190*sqrt(max(0.,1.-pow(abs((t-.46)/.27),2.2)));
 c=mix(c,k[5],er*S(.16,.24,t+.05*wb)*f1.y); c=mix(c,k[6],er*S(.35,.5,N.z*.95+N.x*sign(h.x)*.30)*S(E,-E,abs(uu)-pw)*step(.0001,pw)*S(.150,.158,t));
 if(f2.x>0.||f2.y>.9) c=mix(c,k[3],head*fr*S(1.1,.8,length(vec2((hx-.034)/.017,(h.y-.022)/.012)))*.9);
 // toes
 for(int i=0;i<2;i++){ vec2 b=i==0?vec2(.0340,.0560):vec2(.0360,-.0820); float nr=step(abs(q.z-b.y-.015),.03)*step(q.y,.034)*(1.-head)*(1.-tail); c=mix(c,c*.62,nr*S(.0017,.0009,abs(abs(ax-b.x)-.0068))*S(b.y+.0195,b.y+.022,q.z)*S(.0055,.0075,q.y)*S(.025,.022,q.y)*.85); }
 return c; }
void main(){ vec3 c=coat()*tn; if(von>.5){ float d=min(min((.55-bz.x)*.03,bz.z+.085),bz.y-.108); if(d>0.) c=d<.008?v1:v0; } gl_FragColor=vec4(cel(c,normalize(nn),w),1.); }`;
const IF = `${LIT} varying vec3 w; void main(){ vec3 c=vec3(.29,.184,.157); c=mix(c,pow(max(fogC,0.),vec3(1./2.2)),(1.-exp(-fogK*.6*length(cameraPosition-w)))); gl_FragColor=vec4(c,1.); }`;
// the face is drawn: big oval eyes, a small nose and a w-shaped mouth
const DF = `${LIT} ${CEL} uniform vec2 look; uniform float shut,joy,meow; uniform vec3 i0,i1,nc,ik; varying vec2 u; varying vec3 w,nn; vec4 o;
void lay(vec3 c,float a){ a=clamp(a,0.,1.); o.rgb=mix(o.rgb*o.a,c,a)/max(o.a+a-o.a*a,1e-4)*1.; o.a=o.a+a-o.a*a; }
void lay2(vec3 c,float a){ a=clamp(a,0.,1.); float n=a+o.a*(1.-a); o.rgb=(c*a+o.rgb*o.a*(1.-a))/max(n,1e-4); o.a=n; }
float oval(vec2 p,vec2 r){ float k=length(p/r); return (k-1.)*min(r.x,r.y); }
float arc(vec2 p,float r,float a0){ p.x=abs(p.x); float a=atan(p.x,p.y); vec2 e=vec2(sin(a0),cos(a0))*r; return a<a0?abs(length(p)-r):length(p-e); }
void main(){ vec2 p=u*100.; float e=max(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y))))*.75+.004; o=vec4(0.);
#define A(d) (smoothstep(e,-e,(d)))
 vec3 ink=ik, dk=vec3(.18,.13,.15); vec2 q=vec2(abs(p.x)-3.55,p.y+.42)-vec2(0.,look.y*.35); float sx=sign(p.x); q.x-=look.x*.35*sx;
 if(shut>.70){ float d=joy>.5?arc(q-vec2(0.,-1.0),1.55,1.10):arc(vec2(q.x,-(q.y-.9)),1.55,1.05); lay2(ink,A(d-.34)); }
 else { float cut=mix(2.23,-2.0,shut/.70); vec2 r=vec2(1.80,2.18); float el=oval(q,r); float lid=q.y-cut; float in_=A(max(el,lid)); lay2(ink,A(max(el-.30,lid-.42)));
  vec3 c=mix(i0,i1,smoothstep(-.5,-2.0,q.y)); c=mix(dk,c,smoothstep(.75,-.45,q.y)*A(oval(q,r-vec2(.26)))); vec2 k=vec2(q.x*sx,q.y)-look*.9; c=mix(c,dk,A(oval(k-vec2(0.,.08),vec2(.98,1.36)))); lay2(c,in_);
  lay2(vec3(1.),in_*A(oval(k-vec2(-.60,.95),vec2(.66,.73)))); lay2(vec3(1.),in_*A(oval(k-vec2(.64,-.78),vec2(.33,.33)))); }
 // nose
 vec2 n=p-vec2(0.,-2.28); float nd=max(oval(n,vec2(.92,.60)),n.y-.40); nd=max(nd,abs(n.x)*.62-n.y*.78-.50); lay2(nc,A(nd)); lay2(mix(nc,vec3(1.),.45),A(oval(n-vec2(-.24,.14),vec2(.24,.11))));
 // mouth
 vec2 m=p-vec2(0.,-3.15); float mo=meow; if(mo>.05){ float d=max(oval(m-vec2(0.,-.55*mo),vec2(1.15,1.45*mo+.05)),m.y+.10+abs(m.x)*.12); lay2(ink,A(d-.18)); float in2=A(d); lay2(vec3(.56,.23,.27),in2); lay2(vec3(1.,.60,.60),in2*A(oval(m-vec2(0.,-1.75*mo),vec2(.72,.75*mo)))); }
 float wd=arc(vec2(abs(m.x)-.84,-(m.y+.10)),.84,1.25); wd=min(wd,max(abs(m.x)-.02,max(m.y-.45,-m.y-.10))); lay2(ink,A(wd-.20));
 if(o.a<.01) discard; vec3 lit=cel(vec3(1.),normalize(nn),w); gl_FragColor=vec4(o.rgb*mix(vec3(1.),lit,.55),o.a); }`;
// ---- one cat ----
class Cat {
  constructor(o = {}) {
    this.B = new Float32Array(NB * 12); this.lit = lightU(); this.group = new T.Group();
    const B_ = o.breed, c = B_ ? null : tex(o.tabby ? D.ct : D.cs), g = shape(), dv = { derivatives: true }, rgb = h => V(parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255); this.tx = c ? [c] : []; this.tk = B_?.tail || 1; this.kink = B_?.kink || 0; this.ek = B_?.ears || 1;
    this.U = { ...this.lit, B: { value: this.B }, cc: { value: c }, ink: { value: 0 }, zoom: { value: o.zoom || 1 }, tn: { value: V(...(o.tint || [1, 1, 1])) }, sq: { value: new T.Vector4(0, 0, 0, 1) }, look: { value: new T.Vector2() }, wet: { value: 0 }, von: { value: 0 }, v0: { value: V(1, 1, 1) }, v1: { value: V(0, 0, 0) }, shut: { value: 0 }, joy: { value: 1 }, meow: { value: 0 }, i0: { value: o.tabby ? V(.60, .66, .20) : V(.28, .62, .92) }, i1: { value: o.tabby ? V(.86, .91, .52) : V(.55, .83, .98) }, nc: { value: o.tabby ? V(.80, .48, .43) : V(.93, .53, .54) }, ik: { value: V(.29, .184, .157) }, shp: { value: B_?.fa || B_?.fb ? 1 : 0 }, fa: { value: new T.Vector4(...(B_?.fa || [0, 0, 0, 0])) }, fb: { value: new T.Vector4(...(B_?.fb || [0, 0, 0, 0])) } };
    if (B_) { const U = this.U; U.k = { value: B_.k.map(rgb) }; U.f0 = { value: new T.Vector4(...B_.f0) }; U.f1 = { value: new T.Vector4(...B_.f1) }; U.f2 = { value: new T.Vector4(...(B_.f2 || [0, 0, 1, 0])) }; U.bl = { value: Array.from({ length: 8 }, (_, i) => new T.Vector4(...(B_.bl?.[i] || [9, 9, 9, .001]))) }; U.i0.value = rgb(B_.eye[0]); U.i1.value = rgb(B_.eye[1]); U.nc.value = rgb(B_.nose); if (B_.ink) U.ik.value = rgb(B_.ink); }
    const mk = (geo, fs, x) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: this.U, vertexShader: FV, fragmentShader: fs, extensions: dv, ...x })); m.frustumCulled = false; return m; };
    this.skin = mk(g, B_ ? CF : FF, B_?.fb?.[1] > .5 ? { side: T.DoubleSide } : {}); this.coat = mk(g, IF, { side: T.BackSide, uniforms: { ...this.U, ink: { value: .0030 } } }); this.face = mk(sheet, DF, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); this.face.renderOrder = 2;
    this.dark = mk(g, `void main(){ gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.); }`);
    // whiskers
    const P = [], I = [], S = D.S; for (const s of [1, -1]) for (let i = 0; i < 2; i++) { const p0 = V(s * .070, -.026 - i * .013, .030).multiplyScalar(S).add(HC), n = P.length / 3, L = .044 * S; for (let k = 0; k < 6; k++) { const q = k / 5, r = .0014 * S * (1 - q * .8), x = p0.x + s * L * q, y = p0.y + L * ((.10 - i * .22) * q - .10 * q * q), z = p0.z + L * .10 * q; for (let j = 0; j < 3; j++) P.push(x, y + r * Math.sin(j * TAU / 3), z + r * Math.cos(j * TAU / 3)); if (k) for (let j = 0; j < 3; j++) { const a = n + k * 3 + j, b = n + k * 3 + (j + 1) % 3; I.push(a, b, a - 3, b, b - 3, a - 3); } } }
    const wg = new T.BufferGeometry(), n = P.length / 3; wg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); wg.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(.57), 3)); wg.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(n * 2), 2)); wg.setAttribute('bi', new T.BufferAttribute(new Uint8Array(n * 4).fill(4), 4)); wg.setAttribute('bw', new T.Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : 1), 4)); wg.setIndex(I); this.wh = mk(wg, IF, { side: T.DoubleSide });
    this.group.add(this.skin, this.coat, this.face, this.wh); if (B_?.bald) this.wh.visible = false; this.joy = 1; this.reset(0, 0, 0, 0);
  }
  layers() { }
  // a little vest in two colours, or none
  vest(a, b) { this.U.von.value = a ? 1 : 0; if (a) { this.U.v0.value.set(...a); this.U.v1.value.set(...(b || a)); } }
  reset(x, y, z, yaw) {
    this.p = V(x, y, z); this.v = V(0, 0, 0); this.yaw = yaw; this.yr = 0; this.sp = 0; this.ph = 0; this.air = null; this.crouch = 0; this.sit = 0; this.sitTo = 0; this.dip = 0; this.dv = 0; this.pitch = 0; this.t = 0; this.idle = 0;
    this.off = [0, .25, .5, .75]; this.look = V(0, 0, 0); this.lookTo = null; this.hy = 0; this.hp = 0; this.meow = 0; this.blink = 0; this.nextBlink = 2; this.earT = [0, 0]; this.earN = 1; this.mood = 1; this.bend = 0; this.gal = 0; this.trot = 0; this.paw = 0;
    this.tail = Array.from({ length: 8 }, (_, i) => ({ y: 0, p: 0 })); this.ground ??= () => 0;
    // feet in the order: left hind, left front, right hind, right front
    this.feet = [[1, 0], [1, 1], [-1, 0], [-1, 1]].map(([s, f]) => { const h = f ? V(s * .037, 0, .0644) : V(s * .040, 0, -.094), p = this.toWorld(h); return { s, f, h, p: p.clone(), from: p.clone(), to: p.clone(), sw: false, t: 0, dur: .2, a: 0, yaw: yaw, fy: yaw }; });
  }
  toWorld(h, yaw = this.yaw, at = this.p) { const c = Math.cos(yaw), s = Math.sin(yaw); return V(at.x + h.x * c + h.z * s, at.y + h.y, at.z - h.x * s + h.z * c); }
  // start a jump that lands exactly on the given place
  jump(to, h, wait = .17, arc) { if (this.air) return false; const p = this.p, dy = to.y - p.y, top = arc ? arc.top : Math.max(h ?? .12, dy + .14, .14), g = 7.6, v = Math.sqrt(2 * g * top), T_ = v / g + Math.sqrt(2 * (top - dy) / g); this.air = { w: wait, w0: wait, t: 0, T: T_, a: p.clone(), b: to.clone(), v, g, e: arc ? arc.w : 1, out: arc?.out, L: Math.hypot(to.x - p.x, to.z - p.z) }; this.sitTo = 0; return true; }
  // vx, vz: speed wanted by the player, already checked against walls by the street
  update(dt, vx = 0, vz = 0) {
    this.t += dt; const t = this.t; let A = this.air; const hop = A && A.w <= 0;
    // speed and direction
    let sp = Math.hypot(vx, vz); if (A) sp = 0;
    const want = sp > .03 ? Math.atan2(vx, vz) : A ? Math.atan2(A.b.x - A.a.x, A.b.z - A.a.z) : this.yaw; let dy = ((want - this.yaw + PI) % TAU + TAU) % TAU - PI; if (A && A.L < .05) dy = 0;
    const tr = clamp(dy * 7, -1, 1) * lerp(3.2, 5.6, clamp(this.sp / 2, 0, 1)); this.yr = ease(this.yr, sp > .03 || A ? clamp(dy * 9, -Math.abs(tr), Math.abs(tr)) : 0, 12, dt); this.yaw += this.yr * dt;
    const go = sp * clamp(1 - Math.abs(dy) * .42, .12, 1); this.sp = A ? this.sp : ease(this.sp, go, go > this.sp ? 4.2 : 7, dt); if (this.sp < .02 && !sp) this.sp = 0;
    if (!A) { this.v.set(Math.sin(this.yaw) * this.sp, this.v.y, Math.cos(this.yaw) * this.sp); }
    if (!A) { if (this.mover) this.mover(dt); else this.p.addScaledVector(this.v, dt); }
    const v = this.sp; this.idle = v < .05 && !A ? this.idle + dt : 0; if (v > .06 || A) this.sitTo = 0; this.sit = ease(this.sit, this.sitTo, this.sitTo ? 3.6 : 6.5, dt); if (this.sit < .002) this.sit = 0;
    this.trot = ease(this.trot, ss(.85, 1.25, v), 7, dt); this.gal = ease(this.gal, ss(2.05, 2.5, v), 6, dt); const tr1 = this.trot, ga = this.gal, wk = 1 - tr1;
    const freq = lerp(lerp(1.25 + 2.5 * v, 2.6 + .85 * v, tr1), 2.1 + .48 * v, ga), duty = lerp(lerp(.64, .44, tr1), .24, ga), O = [0, lerp(lerp(.25, .5, tr1), .46, ga), lerp(.5, .13, ga), lerp(lerp(.75, 1, tr1), .60, ga)];
    this.ph += freq * dt * (v > .05 ? 1 : 0); const ph = this.ph;
    // jump path
    if (A) {
      if (A.w > 0) { A.w -= dt; this.crouch = ease(this.crouch, 1, 16, dt); if (A.w <= 0) { for (const f of this.feet) { f.sw = false; f.air = f.p.clone(); } this.onLeap?.(); } }
      else { A.t = Math.min(A.T, A.t + dt); const k_ = A.t / A.T, k = A.e === 1 ? k_ : A.out ? 1 - Math.pow(1 - k_, A.e) : Math.pow(k_, A.e); this.p.set(lerp(A.a.x, A.b.x, k), A.a.y + A.v * A.t - A.g * A.t * A.t / 2, lerp(A.a.z, A.b.z, k)); this.crouch = ease(this.crouch, 0, 18, dt); A.vy = A.v - A.g * A.t;
        if (A.t >= A.T) { this.p.copy(A.b); this.air = null; A = null; this.dv -= .75; this.sp = Math.min(1.2, .5 * v); for (const f of this.feet) { f.from.copy(f.p); f.fy = f.yaw; f.sw = true; f.t = f.f ? .55 : .15; f.dur = f.f ? .10 : .17; f.lift = .012; } this.onLand?.(); } }
    } else this.crouch = ease(this.crouch, 0, 9, dt); this.crawl = ease(this.crawl || 0, this.low && !A ? 1 : 0, 9, dt); const cw = this.crawl;
    this.dv += (-this.dip * 210 - this.dv * 13) * dt; this.dip += this.dv * dt;
    // ---- body ----
    const wv = (k, o = 0) => Math.sin(TAU * (ph * k + o)), mv = ss(.05, .35, v), sit = this.sit, cr = this.crouch, u = hop && A ? A.t / A.T : 0, air = hop && A ? 1 : 0;
    const flex = ga * Math.cos(TAU * (ph - .93)), rock = ga * Math.cos(TAU * (ph - .24)); this.bend = ease(this.bend, clamp(this.yr * .13, -.42, .42), 8, dt); const bd = this.bend;
    const breath = Math.sin(t * (1.9 + v)) * (1 - ga);
    const hopY = mv * wk * .0065 * wv(2, .1) + tr1 * (1 - ga) * .013 * wv(2, .12) + ga * .024 * Math.cos(TAU * (ph - .93)); let h = -.004 * mv + ga * .010 + this.dip * .5 - cr * .038 - cw * .068 + hopY * (1 - cw * .5);
    const slope = air ? clamp(Math.atan2(A.vy, Math.max(1.1, A.L / A.T)) * .72, -.75, .85) * ss(0, .16, u) : 0; this.pitch = ease(this.pitch, slope, 13, dt); const ex = air ? Math.sin(clamp(u * 2.4, 0, 1) * PI) : 0, tk = air ? ss(.15, .45, u) * (1 - ss(.62, .95, u)) : 0;
    const yq = new T.Quaternion().setFromAxisAngle(Y, this.yaw), rot = (p, y, r = 0) => yq.clone().multiply(new T.Quaternion().setFromAxisAngle(Y, y)).multiply(new T.Quaternion().setFromAxisAngle(X, -p)).multiply(new T.Quaternion().setFromAxisAngle(Z, r));
    const sway = mv * (1 - ga), hy = sway * .10 * wv(1, .30), hr = sway * .085 * wv(1, .55);
    const pp = this.pitch + sit * .92 + flex * .20 + rock * .10 - tk * .30 + ex * .06 - cr * .02, lp = this.pitch + sit * .80 + rock * .07 + flex * .02 + tk * .02, tp = this.pitch + sit * .62 - flex * .16 + rock * .05 + tk * .16 - cr * .10 + sway * .012 * wv(2, .3);
    const qP = rot(pp, -bd * .55 + hy, hr - this.yr * v * .012), qL = rot(lp, 0, -this.yr * v * .016), qT = rot(tp, bd * .5 - hy * .7, -hr * .8 - this.yr * v * .016);
    const b = bones, at = (o, q, r0, r) => r.clone().sub(r0).applyQuaternion(q).add(o); let jP = V(0, 0, 0); let jL = at(jP, qP, b[0].a, b[1].a), jT = at(jL, qL, b[1].a, b[2].a), jW = at(jT, qT, b[2].a, b[2].b);
    const hipR = V(0, .1495, -.0943), shR = V(0, .1541, .0598), mid = at(jP, qP, b[0].a, hipR).add(at(jT, qT, b[2].a, shR)).multiplyScalar(.5);
    const home = this.toWorld(V(-bd * .018 * mv + sway * .006 * wv(1, .05), +.1518 + h - sit * .046, -.017 - sit * .018 - cr * .012)); if (air) home.y += .0; home.sub(mid); for (const j of [jP, jL, jT, jW]) j.add(home);
    // ---- feet ----
    const inv = 1 / freq, F = this.feet, busy = F.filter(f => f.sw).length; const fv = V(Math.sin(this.yaw) * v, 0, Math.cos(this.yaw) * v);
    F.forEach((f, i) => {
      const hh = f.h.clone(); hh.x *= lerp(1, .78, mv); if (sit) { if (f.f) { hh.z = lerp(hh.z, .052, sit); hh.x = lerp(hh.x, f.s * .024, sit); } else { hh.z = lerp(hh.z, .000, sit); hh.x = lerp(hh.x, f.s * .066, sit); } }
      if (air) { // in the air the legs fold, then reach for the ground
        const c = f.f ? [[0, .050, .085], [0, .085, .125], [0, .060, .135], [0, .005, .110]] : [[0, -.015, -.17], [0, .040, -.17], [0, .055, -.09], [0, .010, -.085]], k = clamp(u, 0, 1) * 3, n = Math.min(2, Math.floor(k)), m = ss(0, 1, k - n), q = V(f.s * .034, lerp(c[n][1], c[n + 1][1], m), lerp(c[n][2], c[n + 1][2], m)); q.z += .0; const wq = q.sub(V(0, .15, 0)).applyAxisAngle(X, -this.pitch * .8).add(V(0, .15, 0)), w = this.toWorld(wq), s = ss(0, f.f ? .12 : .20, u); f.p.lerpVectors(f.air, w, s); f.a = ease(f.a, f.f ? lerp(1.5, .1, ss(.4, .85, u)) : lerp(1.0, .1, ss(.55, .95, u)), 14, dt); f.yaw = this.yaw; f.sw = false; return;
      }
      const fp = fr(ph - O[i] + 1), st = (1 - duty) * inv, rem = f.sw ? (1 - f.t) * f.dur : 0;
      const tgt = r => { const y = this.yaw + this.yr * r * .8, at_ = V(this.p.x + fv.x * r, this.p.y, this.p.z + fv.z * r), w = this.toWorld(hh, y, at_); w.addScaledVector(fv, duty * inv * .5 * (f.f ? 1.04 : .96)); w.y = this.ground(w.x, w.z, this.p.y); return w; };
      if (!f.sw) {
        const lx = (f.p.x - this.p.x) * Math.cos(this.yaw) - (f.p.z - this.p.z) * Math.sin(this.yaw), wide = v > .05 && Math.abs(lx - hh.x) > .050 && busy < 3 && Math.abs(this.yr) > .6 || v > .05 && busy < 3 && (f.p.x - this.p.x) * Math.sin(this.yaw) + (f.p.z - this.p.z) * Math.cos(this.yaw) < hh.z - lerp(lerp(.115, .125, tr1), .15, ga), start = v > .05 ? (fp > duty && fp < .97) || wide : (() => { const w = tgt(0), d = Math.hypot(w.x - f.p.x, w.z - f.p.z), o = F[(i + 2) % 4], o2 = F[i ^ 1]; let q = Math.abs(((f.yaw - this.yaw + PI) % TAU + TAU) % TAU - PI); return (d > .026 || q > .5) && !o.sw && !(o2.sw && o2.t < .5) && busy < 2 && cr < .2; })();
        if (start) { f.sw = true; f.t = v > .05 && !wide ? clamp((fp - duty) / (1 - duty), 0, .5) : 0; f.quick = wide ? .13 : 0; f.from.copy(f.p); f.fy = f.yaw; }
        f.dur = v > .05 ? st : .24; f.lift = lerp(lerp(.024, .034, tr1), .036, ga);
      }
      if (f.paw) { f.p0 ??= f.p.clone(); const w = this.toWorld(V(.02, .25, .165)); f.p.lerpVectors(f.p0, w, ss(0, 1, f.paw)); f.a = lerp(f.a, .3, .3); return; } f.p0 = null;
      if (f.sw) {
        if (v > .05) f.dur = f.quick ? Math.min(st, f.quick) : st; f.t = Math.min(1, f.t + dt / f.dur); const w = tgt((1 - f.t) * f.dur), k = f.t, e = k < .5 ? lerp(k, ss(0, 1, k), .8) : lerp(k, ss(0, 1, k), .8); f.p.lerpVectors(f.from, w, e); f.p.y = lerp(f.from.y, w.y, ss(.1, .7, k)) + f.lift * Math.sin(PI * Math.pow(k, .82)) * (Math.abs(w.y - f.from.y) > .02 ? 1.6 : 1); f.yaw = f.fy + (((this.yaw - f.fy + PI) % TAU + TAU) % TAU - PI) * e;
        const full = v > .05 ? 1 : .55; f.a = lerp(ease(f.a, (k < .45 ? lerp(.9, 1.55, k / .45) : lerp(1.55, f.f ? -.10 : .0, ss(.45, .95, k))) * (f.f ? 1 : .8) * full, 26, dt), f.a, 0);
        if (f.t >= 1) { f.sw = false; f.p.copy(w); f.yaw = this.yaw; this.onStep?.(f, v); }
      } else { const s = v > .05 ? clamp(fp / duty, 0, 1) : .3; const a = f.f ? lerp(-.10, .12, ss(0, .5, s)) + .85 * ss(.62, 1, s) * mv : lerp(-.26, .0, ss(0, .5, s)) + .75 * ss(.6, 1, s) * mv; f.a = ease(f.a, lerp(a * mv - (f.f ? 0 : cr * .55), f.f ? .02 : -1.22, sit), 24, dt); }
    });
    // ---- write bones ----
    const M = this.B, set = (n, o, q, sx = 1, sz = 1) => { const k = (typeof n === 'number' ? n : id[n]), a = b[k].a, x2 = q.x + q.x, y2 = q.y + q.y, z2 = q.z + q.z, xx = q.x * x2, xy = q.x * y2, xz = q.x * z2, yy = q.y * y2, yz = q.y * z2, zz = q.z * z2, wx = q.w * x2, wy = q.w * y2, wz = q.w * z2, m = [1 - yy - zz, xy - wz, xz + wy, xy + wz, 1 - xx - zz, yz - wx, xz - wy, yz + wx, 1 - xx - yy], i = k * 12; if (sx !== 1 || sz !== 1) for (let r = 0; r < 9; r++) m[r] *= r % 3 === 2 ? sz : sx; for (let r = 0; r < 3; r++) { const c = r * 3; M[i + r * 4] = m[c]; M[i + r * 4 + 1] = m[c + 1]; M[i + r * 4 + 2] = m[c + 2]; M[i + r * 4 + 3] = o.getComponent(r) - m[c] * a.x - m[c + 1] * a.y - m[c + 2] * a.z; } };
    set(0, jP, qP); set(1, jL, qL); set(2, jT, qT);
    // turn a bone from its resting direction to a new one, keeping its hinge sideways
    const m1 = new T.Matrix4(), m2 = new T.Matrix4(), basis = (m, d, side) => { const z = d.clone().normalize(), y = z.clone().cross(side).normalize(), x = y.clone().cross(z); return m.makeBasis(x, y, z); };
    const aim = (r, d, side, sr = X) => { basis(m1, r, sr); basis(m2, d, side); return Q().setFromRotationMatrix(m2.multiply(m1.transpose())); };
    const rgt = V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), fwd = V(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    F.forEach((f, i) => {
      const S = f.s > 0 ? 'L' : 'R', side = V(Math.cos(f.yaw), 0, -Math.sin(f.yaw)), N = f.f ? ['uarm', 'farm', 'fpaw', 'ftoe'] : ['thigh', 'shin', 'hpaw', 'htoe'], [b1, b2, b3, b4] = N.map(n => b[id[n + S]]); let root;
      const ball = f.p.clone(); ball.y += .0205; const qB = f.f ? qT : qP;
      root = f.f ? at(jT, qT, b[2].a, b1.a) : at(jP, qP, b[0].a, b1.a);
      const l1 = b1.a.distanceTo(b1.b), l2 = b2.a.distanceTo(b2.b), r3 = b3.b.clone().sub(b3.a); let a = f.a, e, d, L = 0;
      for (let n = 0; n < 14; n++) { const dir = r3.clone().applyAxisAngle(X, a); d = V(0, 0, 0).addScaledVector(side, dir.x).addScaledVector(Y, dir.y).addScaledVector(V(Math.sin(f.yaw), 0, Math.cos(f.yaw)), dir.z); e = ball.clone().sub(d); L = e.distanceTo(root); if (L < (l1 + l2) * .975 || a > 1.5) break; a += .09; }
      let c = e.clone().sub(root), mx = (l1 + l2) * .985; if (L > mx) { root.addScaledVector(c, (L - mx) / L); c.multiplyScalar(mx / L); L = mx; } L = Math.max(L, Math.abs(l1 - l2) * 1.15);
      const cd = c.clone().normalize(), pole = fwd.clone().multiplyScalar(f.f ? -1 : 1).addScaledVector(rgt, f.s * (f.f ? .10 : .22 + sit * .9)).addScaledVector(Y, sit && !f.f ? .5 * sit : 0); pole.addScaledVector(cd, -pole.dot(cd)).normalize(); const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), k = root.clone().addScaledVector(cd, l1 * ca).addScaledVector(pole, l1 * Math.sqrt(1 - ca * ca)); e = root.clone().addScaledVector(cd, L); if (0) e;
      const sd = rgt.clone().applyQuaternion(Q()); set(N[0] + S, root, aim(b1.b.clone().sub(b1.a), k.clone().sub(root), sd)); set(N[1] + S, k, aim(b2.b.clone().sub(b2.a), e.clone().sub(k), sd.clone().add(side).normalize())); const ankle = e, bl = ankle.clone().add(d); set(N[2] + S, ankle, aim(r3, d, side)); const toe = f.sw || air ? clamp(a * .75, -.1, 1.2) : 0; const td = b4.b.clone().sub(b4.a).applyAxisAngle(X, toe), wd = V(0, 0, 0).addScaledVector(side, td.x).addScaledVector(Y, td.y).addScaledVector(V(Math.sin(f.yaw), 0, Math.cos(f.yaw)), td.z); set(N[3] + S, bl, aim(b4.b.clone().sub(b4.a), wd, side));
    });
    // ---- head ----
    let ly = clamp(this.yr * .22, -.6, .6), lpit = 0; if (this.lookTo) { const d = this.lookTo.clone().sub(jW), y = ((Math.atan2(d.x, d.z) - this.yaw + PI) % TAU + TAU) % TAU - PI; if (Math.abs(y) < 2.1) { ly = clamp(y, -1.25, 1.25); lpit = clamp(Math.atan2(d.y - .06, Math.hypot(d.x, d.z)), -.7, .8); } } else if (this.idle > .6) { ly = .55 * Math.sin(t * .43) * ss(.2, .7, Math.abs(Math.sin(t * .21 + 1))); lpit = .10 * Math.sin(t * .31); }
    const lag = this.idle > .2 ? 4.2 : 8; this.hy = ease(this.hy, ly, lag, dt); this.hp = ease(this.hp, lpit + this.meow * .28, lag + 1, dt); const low = ga * .10 + cr * .12 + cw * .75;
    const nk = rot(lerp(tp * .55, 0, sit * .4) - low + this.hp * .35 + sit * .22 + flex * .05, this.hy * .42 + bd * .4, this.hy * -.04), jN = at(jT, qT, b[2].a, b[3].a), sk = at(jN, nk, b[3].a, b[4].a), bob = mv * (1 - ga) * .045 * wv(2, .42) + ga * .05 * wv(1, .3);
    const qh = rot(this.hp * .85 + bob + (air ? this.pitch * .25 : 0) - mv * .02 - ga * .04, this.hy + bd * .3, this.hy * -.07 + sway * .05 * wv(1, .8) + (this.idle > 1 ? .09 * Math.sin(t * .37) : 0)); set(3, jN, nk); set(4, sk, qh); this.headAt = sk; this.headQ = qh;
    const child = (n, q) => { const k = id[n]; const o = at(sk, qh, b[4].a, b[k].a); set(k, o, qh.clone().multiply(q), this.ek, this.ek); }; 
    if ((this.earN -= dt) < 0) { this.earN = BG.rand(.5, 3.2); this.earT[Math.random() < .5 ? 0 : 1] = 1; } ['L', 'R'].forEach((S, i) => { const s = i ? -1 : 1; this.earT[i] = Math.max(0, this.earT[i] - dt * 3.4); const tw = Math.sin(this.earT[i] * PI * 2) * this.earT[i]; child('ear' + S, new T.Quaternion().setFromAxisAngle(Y, s * (ga * .45 + air * .25 + this.meow * .2) + tw * .30 * s).multiply(new T.Quaternion().setFromAxisAngle(X, -ga * .28 - air * .22 - this.meow * .12)).multiply(new T.Quaternion().setFromAxisAngle(Z, -s * (.05 * Math.sin(t * .8 + i) + tw * .12)))); });
    // ---- tail: held up when walking, streams behind when running, curls round when sitting ----
    let o = at(jP, qP, b[0].a, b[id.t0].a); const qb = qP; for (let i = 0; i < 8; i++) {
      const s = this.tail[i], k = i / 7, bone = b[id['t' + i]]; const up = [.55, .95, 1.25, 1.42, 1.48, 1.42, 1.15, .55][i], run = [.25, .22, .12, .02, -.02, .02, .12, .24][i], calm = [-.55, -.85, -.95, -.80, -.45, -.02, .32, .60][i], jmp = [.35, .45, .5, .5, .45, .4, .3, .2][i], sitp = [-.50, -.30, .0, .0, .02, .02, .03, .05][i];
      let p = lerp(lerp(calm, up, clamp(mv * this.mood * (1 - cw), 0, 1)), run, Math.max(ga, tr1 * .35)); p = lerp(p, jmp, air); p = lerp(p, sitp, sit); p += .10 * k * Math.sin(t * 1.3 - i * .55) * (1 - sit) + ga * .22 * Math.sin(TAU * ph - i * .5) * (.4 + k); let y = (.10 + .30 * k) * Math.sin(t * (1.15 + mv * .5) - i * .42) * lerp(1, .35, mv) + sway * .16 * wv(1, .1 - i * .05) - this.yr * .10 * (1 + k * 1.6); y = lerp(y, [.75, 1.35, 1.75, 2.05, 2.4, 2.75, 3.05, 3.3][i] * .92 + .06 * Math.sin(t * .9 - i * .5) * k, sit);
      const kk = lerp(15, 6.5, k); s.p = ease(s.p, p, kk, dt); s.y = ease(s.y, y, kk, dt); const kn = i > 3 ? this.kink : 0, base = this.yaw - bd * .5 + kn, d = V(-Math.sin(base + s.y) * Math.cos(s.p - kn * .5), Math.sin(s.p - kn * .5), -Math.cos(base + s.y) * Math.cos(s.p - kn * .5)), L = bone.a.distanceTo(bone.b) * this.tk; if (sit > .2 || o.y < this.p.y + .05) { const fl = this.p.y + .017; if (o.y + d.y * L < fl) { d.y = (fl - o.y) / L; const c = Math.sqrt(Math.max(.05, 1 - d.y * d.y)) / Math.hypot(d.x, d.z); d.x *= c; d.z *= c; } } const sd = V(0, 1, 0).cross(d); const flat = Math.hypot(d.x, d.z); const right = V(Math.cos(base + s.y), 0, -Math.sin(base + s.y)); set('t' + i, o, aim(bone.b.clone().sub(bone.a), d, right), 1, this.tk); o = o.clone().addScaledVector(d.normalize(), L);
    }
    // ---- eyes ----
    if ((this.nextBlink -= dt) < 0) { this.nextBlink = Math.random() < .2 ? .28 : BG.rand(1.8, 5.5); this.bt = .19; } this.bt = Math.max(0, (this.bt || 0) - dt); const sl = this.sleepy || 0, bl = Math.max(sl, this.bt ? Math.sin(PI * (1 - this.bt / .19)) : 0); this.shut = bl;
    const U = this.U; U.shut.value = bl; U.joy.value = this.joy; U.meow.value = this.meow; const lk = this.look; lk.x = ease(lk.x, clamp(ly - this.hy, -.5, .5) * .9 + clamp(this.hy * .3, -.22, .22), 10, dt); lk.y = ease(lk.y, clamp(lpit - this.hp, -.4, .4) * .8 + (A ? .1 : 0), 10, dt); U.look.value.set(lk.x, lk.y);
    // squash and stretch, like in a cartoon
    this.sq = ease(this.sq ?? 1, 1 + clamp(this.dip * 3.2, -.16, .10) - cr * .10 + ex * .10 + hopY * 2.2 + breath * .006 * (1 - mv), 30, dt); U.sq.value.set(this.p.x, this.p.y, this.p.z, this.sq);
  }
  dispose() { this.tx.forEach(t => t.dispose()); for (const m of [this.skin, this.coat, this.face, this.wh, this.dark]) m.material.dispose(); }
}
return { Cat, V, ease, ss, LIT, NB };
};

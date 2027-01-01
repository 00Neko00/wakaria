// The sunlit rainforest kit for Wildspring: light with real shadows, fur, scales, wet skin, shell, wood and leaves. Everything is made by code.
const WILD = {};
WILD.init = T3 => {
  if (WILD.U) return WILD;
  const J = JUNGLE.init(T3), { tube, merge, v3, n3, fbm, strip, tuft, GEO, TX } = J, { lerp, clamp, rng } = BG;
  const U = { T: { value: 0 }, wind: { value: .3 }, dens: { value: .02 }, eye: { value: new T3.Vector3() }, sunD: { value: new T3.Vector3(-.42, .78, .46).normalize() }, sunC: { value: new T3.Color(3.3, 2.75, 1.95) }, skyC: { value: new T3.Color(.42, .60, .52) }, gndC: { value: new T3.Color(.16, .13, .07) }, fogC: { value: new T3.Color(.34, .47, .36) }, fogS: { value: new T3.Color(1.1, .95, .55) }, nz: J.U.nz, shT: { value: null }, shM: { value: new T3.Matrix4() }, shOn: { value: 0 }, wet: { value: .25 }, dapA: { value: 1 }, lampP: { value: new T3.Vector4(0, 2, 0, 0) }, lampC: { value: new T3.Color(1, .55, .22) }, room: { value: new T3.Vector4(1, 0, 1, 0) }, roomK: { value: .5 } };
  const canv = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 8; return t; };
  // single hairs: many small dots of different height
  const hair = (() => { const n = 256, d = new Uint8Array(n * n * 4), r = rng(12); for (let i = 0; i < n * n; i++) { d[i * 4] = r() * 255; d[i * 4 + 3] = 255; } for (let k = 0; k < 9000; k++) { const x = r() * n | 0, y = r() * n | 0, h = 90 + r() * 165; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = (((y + b + n) % n) * n + (x + a + n) % n) * 4, v = h * (a || b ? (a && b ? .45 : .72) : 1); d[q + 1] = Math.max(d[q + 1], v); } } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[(y * n + x) * 4 + 2] = n3(x / 16, y / 16, 3) * 255; const t = new T3.DataTexture(d, n, n, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
  // the forest floor: fallen leaves painted one over another
  const litter = canv(1024, (c, n) => { const r = rng(77); c.fillStyle = '#3a2a1c'; c.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() * 60 | 0},${r() * 42 | 0},${r() * 28 | 0},.35)`; c.fillRect(r() * n, r() * n, 1 + r() * 5, 1 + r() * 3); } const pal = [[122, 78, 42], [148, 98, 52], [96, 62, 38], [136, 112, 62], [108, 92, 58], [164, 118, 66], [84, 58, 40], [92, 98, 48], [152, 84, 44]]; const leaf = (x, y, a, l, w, q, dk) => { for (const ox of [0, -n, n]) for (const oy of [0, -n, n]) { if (x + ox < -90 || x + ox > n + 90 || y + oy < -90 || y + oy > n + 90) continue; c.save(); c.translate(x + ox, y + oy); c.rotate(a); c.fillStyle = 'rgba(12,7,4,.42)'; c.beginPath(); c.ellipse(3, 4, l * 1.02, w * 1.05, 0, 0, 7); c.fill(); const g = c.createLinearGradient(0, -w, 0, w), f = k => `rgb(${q.map(v => Math.min(255, v * dk * k) | 0)})`; g.addColorStop(0, f(1.18)); g.addColorStop(.48, f(.92)); g.addColorStop(.53, f(.70)); g.addColorStop(1, f(.98)); c.fillStyle = g; c.beginPath(); c.moveTo(-l, 0); c.bezierCurveTo(-l * .5, -w * 1.25, l * .45, -w * 1.05, l * 1.08, 0); c.bezierCurveTo(l * .45, w * 1.1, -l * .5, w * 1.2, -l, 0); c.fill(); c.strokeStyle = f(.55); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-l * 1.15, 0); c.lineTo(l, 0); for (let k = -3; k < 4; k++) { c.moveTo(k * l * .22, 0); c.lineTo(k * l * .22 + l * .2, -w * .7); c.moveTo(k * l * .22, 0); c.lineTo(k * l * .22 + l * .2, w * .7); } c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; if (dk > .8) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(30,18,8,.35)'; c.beginPath(); c.arc((r() - .5) * l * 1.4, (r() - .5) * w, 1 + r() * 2.5, 0, 7); c.fill(); } c.restore(); } }; for (let i = 0; i < 1500; i++) { const l = 13 + r() * r() * 40; leaf(r() * n, r() * n, r() * 6.28, l, l * (.26 + r() * .22), pal[r() * pal.length | 0], .42 + .62 * i / 1500 + r() * .12); } c.lineCap = 'round'; for (let i = 0; i < 46; i++) { let x = r() * n, y = r() * n, a = r() * 6.28; c.strokeStyle = r() < .5 ? '#5a4632' : '#2e2016'; c.lineWidth = 1.5 + r() * 3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { a += (r() - .5) * .5; x += Math.cos(a) * 22; y += Math.sin(a) * 22; c.lineTo(x, y); } c.stroke(); } });
  U.hairT = { value: hair }; U.litT = { value: litter };
  const COMMON = `uniform sampler2D hairT,litT; uniform float T,wind,dens,shOn,wet; uniform vec3 eye,sunD,sunC,skyC,gndC,fogC,fogS; uniform sampler2D nz,shT; uniform mat4 shM; uniform float dapA,roomK; uniform vec4 lampP,room; uniform vec3 lampC;
// one warm lamp, and rooms that the sky cannot light
vec3 lampG(vec3 p,vec3 n){ if(lampP.w<.001) return vec3(0.); vec3 q=lampP.xyz-p; float d=length(q); return lampC*lampP.w*max(dot(n,q/d)*.75+.25,0.)/(1.+d*d*.55); }
float roomA(vec3 p){ if(room.x>room.y) return 1.; vec2 a=smoothstep(vec2(-.25),vec2(.25),vec2(p.x-room.x,room.y-p.x)), b=smoothstep(vec2(-.2,-.5),vec2(.3,.6),vec2(p.z-room.z,room.w-p.z)); return mix(1.,roomK,a.x*a.y*b.x*b.y); }
float dap(vec3 p){ vec3 q=p-sunD*(p.y/sunD.y); vec2 w=vec2(sin(T*.5+q.x),cos(T*.43+q.z))*.05*wind; float a=texture2D(nz,q.xz*.055+w*.05).r, b=texture2D(nz,q.xz*.17+w*.2).r; return smoothstep(.40,.56,a*.62+b*.42); }

#ifndef TAPS
#define TAPS 9
#endif
float shad(vec3 p,vec3 n){ float d=mix(1.,mix(.30,1.,dap(p)),dapA); if(shOn<.5) return d; vec3 s=(shM*vec4(p+n*.018,1.)).xyz; if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.) return d; float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283, k=0.; mat2 m=mat2(cos(r),sin(r),-sin(r),cos(r)); for(int i=0;i<TAPS;i++){ float a=float(i)*2.4, q=sqrt(float(i)+.5)*.00062; k+=step(s.z-.0011,texture2D(shT,s.xy+m*vec2(cos(a),sin(a))*q).r); } return d*k/float(TAPS); }
vec3 env(vec3 d){ vec3 c=mix(gndC,skyC,smoothstep(-.35,.55,d.y)); float g=texture2D(nz,d.xy*vec2(.35,.5)+d.z*.21).r; c*=.45+1.1*smoothstep(.35,.7,g); c+=vec3(1.5,1.45,1.05)*smoothstep(.60,.74,g)*smoothstep(.05,.7,d.y); return c; }
vec3 fog(vec3 c,vec3 p){ vec3 d=p-eye; float m=length(d); d/=m; float f=1.-exp(-pow(m*dens,1.5)); float k=pow(max(dot(d,sunD),0.),2.); return mix(c,mix(fogC,fogS,k*.7+.18*smoothstep(0.,7.,p.y)),f); }
vec4 tri(vec3 p,vec3 n,float s){ vec3 b=pow(abs(n),vec3(4.)); b/=b.x+b.y+b.z; return texture2D(nz,p.zy*s)*b.x+texture2D(nz,p.xz*s)*b.y+texture2D(nz,p.xy*s)*b.z; }
// a colour, g gloss, f mirror strength, th light through, ao shade
float gSh;
vec3 lit(vec3 a,vec3 n,vec3 p,float g,float f,float th,float ao){ vec3 v=normalize(eye-p), h=normalize(sunD+v); float nl=dot(n,sunD), s=shad(p,n), nv=max(dot(n,v),0.), w=th*.5; gSh=s; float e=exp2(2.+g*9.); vec3 c=a*(sunC*s*max((nl+w)/(1.+w),0.)+mix(gndC,skyC,n.y*.5+.5)*ao*1.15*roomA(p)+lampG(p,n)*ao); c+=a*a*sunC*s*th*max(-nl,0.)*1.1; float fr=f+(1.-f)*pow(1.-nv,5.)*g; c+=sunC*s*max(nl,0.)*pow(max(dot(n,h),0.),e)*(e+2.)*.045*(f+.96*pow(1.-max(dot(h,v),0.),5.)*g); c+=env(reflect(-v,n))*fr*ao*mix(.35,1.,g); return c; }
`;
  const VS = `
#include <skinning_pars_vertex>
#ifdef FUR
attribute float sh,fl; uniform float furL; varying float vS;
#endif
attribute vec3 tint; varying vec3 vN,vW,vC,vO,vM; varying vec2 vUv; uniform float T,sway,wind,seed; uniform vec3 lay;
void main(){ vUv=uv; vO=position; vC=vec3(1.); vM=normal; vec3 transformed=position, objectNormal=normal;
#ifdef FUR
 vS=sh; transformed+=(normal*(1.-.35*sh)+lay*sh)*sh*furL*fl;
#endif
#ifdef TINT
 vC=tint;
#endif
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
 vec4 w=vec4(transformed,1.); vec3 n=objectNormal;
#ifdef USE_INSTANCING
 w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
#endif
 w=modelMatrix*w; n=mat3(modelMatrix)*n;
 float k=uv.y*uv.y*sway*(.3+wind*1.6), g=sin(T*.7+w.x*.21+w.z*.17); w.x+=k*(sin(T*1.5+w.x*.9+w.z*.8)*.3+g*.5+wind*.35); w.y-=k*(abs(g)*.16+wind*.12); w.z+=k*sin(T*1.2+w.x*.9)*.22;
 vW=w.xyz; vN=normalize(n); gl_Position=projectionMatrix*viewMatrix*w; }`;
  const KIND = {
    ground: `vec4 q=texture2D(nz,vW.xz*.06), r=texture2D(nz,vW.xz*.31), f=texture2D(nz,vW.xz*1.7); vec2 u=vW.xz*.42; vec3 L=texture2D(litT,u).rgb, L2=texture2D(litT,mat2(.6,.8,-.8,.6)*u*.61+.37).rgb; float hx=dot(texture2D(litT,u+vec2(.0022,0.)).rgb-L,vec3(.5)), hz=dot(texture2D(litT,u+vec2(0.,.0022)).rgb-L,vec3(.5)); vec3 a=mix(L,L2,smoothstep(.42,.6,r.r)); a=a*a*1.05+a*.05; a*=.55+.75*r.g; float ms=smoothstep(.50,.66,q.g+(r.r-.5)*.5+(f.g-.5)*.12); vec3 mc=mix(vec3(.050,.085,.020),vec3(.13,.17,.045),f.g*r.g*1.8); a=mix(a,mc,ms*.82); N=normalize(N+vec3(-hx,0.,-hz)*3.2*(1.-ms)+vec3(f.r-.5,0.,f.g-.5)*.8*ms); g=.20+wet*.3*(1.-ms); f0=.03; ao=.62+.5*r.g;`,
    bark: `vec4 q=tri(vW*vec3(1.,.18,1.),N,.6), r=tri(vW,N,1.3), z=tri(vW,N,.13); float cr=smoothstep(.34,.60,q.r); vec3 a=mix(vec3(.040,.030,.022),mix(cA,cB,r.r),cr); float ms=smoothstep(.42,.64,z.r+.25*exp(-max(vW.y,0.)*.5)+N.y*.15); a=mix(a,vec3(.085,.16,.030)*(.45+1.2*r.g),ms*.85); a=mix(a,vec3(.34,.38,.30),smoothstep(.62,.72,z.g+r.b*.12)*.55); N=normalize(N+vec3(q.r-.5,(r.g-.5)*.5,q.g-.5)*1.5); g=.2; f0=.03; ao=.55+.45*cr;`,
    leaf: `vec4 t=texture2D(map,vUv); if(t.a<.45) discard; vec3 a=mix(cA,cB,t.r)*vC*(.65+.7*t.g); a*=.8+.4*tri(vW,N,.5).r; N=normalize(N+vec3(t.g-.5,0.,t.r-.5)*.5); g=.52; f0=.04; th=.95;`,
    plain: `vec3 a=mix(cA,cB,tri(vO,normalize(vO+.01),1.7).r)*vC; g=gloss; f0=.04; th=thru;`,
    rock: `vec4 q=tri(vW,N,.35), r=tri(vW,N,1.2); vec3 a=mix(vec3(.13,.125,.11),vec3(.30,.285,.25),r.r); a=mix(a,vec3(.08,.15,.035)*(.5+1.2*r.g),smoothstep(.38,.6,q.r+N.y*.3)); N=normalize(N+vec3(r.r-.5,r.g-.5,q.r-.5)*1.1); g=.25; ao=.5+.6*r.r;`,
    mud: `vec4 q=tri(vO+vC.x*7.,normalize(vM),.9), r=tri(vO+vC.y*5.,normalize(vM),2.6); vec3 a=mix(vec3(.26,.125,.058),vec3(.40,.215,.105),r.r)*(.6+.7*q.g); float cr=smoothstep(.05,.0,abs(q.r-.5)); a*=1.-cr*.6*dmg-.12*cr; float ho=smoothstep(.70,.76,r.b); a*=1.-ho*.55; N=normalize(N+(r.rgb-.5)*1.1+(q.rgb-.5)*.6); g=.08; ao=.6+.5*r.g;`,
    // wood: x runs along the grain
    bamboo: `float nd=fract(vO.x*1.9+vC.x*3.), k=exp(-pow((nd-.5)*42.,2.)), k2=exp(-pow((nd-.54)*16.,2.)); vec4 q=texture2D(nz,vec2(vO.x*.25+vC.x*5.,atan(vO.z,vO.y)*.42+vC.y)), r=texture2D(nz,vec2(vO.x*.7+vC.y,atan(vO.z,vO.y)*2.3)); vec3 a=mix(vec3(.50,.44,.16),vec3(.60,.42,.17),q.r+vC.z-.5); a=mix(a,vec3(.27,.34,.09),smoothstep(.55,.75,q.g)*.55); a*=.72+.5*r.g; a=mix(a,vec3(.16,.10,.045),k*.85); a=mix(a,vec3(.66,.60,.42),k2*.35); a=mix(a,vec3(.10,.07,.03),smoothstep(.60,.74,q.r*q.b*2.)*.5); float cr=smoothstep(.10,.0,abs(r.r-.5)); a*=1.-cr*dmg*.8; N=normalize(N+vec3((k-.3*k2)*sign(.5-nd)*.5,(r.g-.5)*.22,(r.r-.5)*.22)); g=.55; f0=.045; if(vUv.x>1.5){ a=vec3(.62,.50,.27)*(.5+.6*r.r); g=.1; }`,
    timber: `vec3 o=vO+vC*9.; vec4 q=tri(vec3(o.x*.12,o.y,o.z),normalize(vM),1.6), r=tri(vec3(o.x*.05,o.yz),normalize(vM),5.); float ring=sin((o.y*26.+q.r*9.+o.z*12.))*.5+.5; vec3 a=mix(vec3(.17,.092,.045),vec3(.42,.265,.14),ring*.45+r.r*.65); a=mix(a,vec3(.27,.255,.225),smoothstep(.4,.75,q.g)*.5); a*=.75+.4*vC.z; float cr=smoothstep(.075,.0,abs(r.g-.5+(q.r-.5)*.3)); a*=1.-cr*(.35+.55*dmg); a=mix(a,vec3(.08,.15,.03),smoothstep(.62,.8,q.r+N.y*.18)*.6); N=normalize(N+vec3(0.,(r.r-.5),(r.g-.5))*.7); g=.22; f0=.03; ao=.75+.3*r.r; if(vUv.x>1.5){ a=vec3(.62,.43,.25)*(.6+.6*r.r); g=.06; }`,
    rope: `float s=sin(vUv.y*seed+vUv.x*12.566); vec4 r=texture2D(nz,vec2(vUv.x*2.,vUv.y*seed*.08)); vec3 a=mix(vec3(.20,.135,.065),vec3(.56,.43,.25),s*.35+.45+(r.r-.5)*.7); N=normalize(N+vec3(0.,s*.4,cos(vUv.y*seed+vUv.x*12.566)*.3)); g=.06; ao=.65+.35*s;`,
    metal: `vec4 q=tri(vO+vC*3.,normalize(vM),.9), r=tri(vO+vC*5.,normalize(vM),3.); float ru=smoothstep(.36,.62,q.r+(r.r-.5)*.5); vec3 a=mix(vec3(.30,.31,.32),mix(vec3(.24,.085,.030),vec3(.42,.17,.06),r.g),ru); N=normalize(N+(r.rgb-.5)*.5*ru); g=mix(.72,.12,ru); f0=mix(.55,.03,ru); a*=mix(.45,1.,ru);`,
    fur: `float fx=vO.x*furD; vec3 ab=pow(abs(normalize(vM)),vec3(3.)); ab/=ab.x+ab.y+ab.z; vec3 q=vO*furD; float hr=texture2D(hairT,q.zx).g*ab.y+texture2D(hairT,q.yx).g*ab.z+texture2D(hairT,q.zy).g*ab.x, tf=texture2D(hairT,q.xz*.31+q.y*.23).b; vec3 a=vC;
#ifdef FUR
 if(vS>.02&&hr<vS*(.80+.35*tf)+.12) discard; float cl=tri(vO,normalize(vM),1.9).r; a*=(.36+.85*vS)*(.74+.42*cl)*(.72+.5*hr); a=mix(a,vec3(dot(a,vec3(.4)))*1.25,.18*vS*hr); ao=.30+.75*vS; th=.65*vS;
#endif
 N=normalize(N+(tri(vO,normalize(vM),5.).rgb-.5)*.55); g=.20; f0=.035; sheen=1.;`,
    // one overlapping horn plate: uv.x across, uv.y from root to tip
    scale: `float r1=texture2D(nz,vec2(vUv.x*1.1+vC.y*7.,vUv.y*.35+vC.z*3.)).g, r2=texture2D(nz,vO.xz*1.7+vO.y).r, r3=texture2D(nz,vec2(vUv.x*3.+vC.z*5.,vUv.y*.5+vC.y)).b; float e=abs(vUv.x-.5)*2., v=vUv.y, tip=v+e*e*.16; vec3 a=mix(vec3(.060,.036,.020),vec3(.205,.128,.062),smoothstep(.12,.8,v)); a=mix(a,vec3(.30,.225,.115),smoothstep(.35,.75,r2)*.45*v); a*=.70+.55*vC.x+(r1-.5)*.35; float rg=sin((tip+r1*.05)*58.); a*=1.+rg*.055*smoothstep(.2,.5,v); a=mix(a,vec3(.44,.34,.20),smoothstep(.86,.97,tip)*.60); a*=1.-.45*smoothstep(.80,1.,e)*(1.-smoothstep(.6,.9,v)); a*=.85+.3*r3; float gr=sin(vUv.x*44.+r1*4.)*(1.-smoothstep(.25,.75,v)); N=normalize(N+cross(N,vec3(1.,.2,0.))*gr*.09+vec3(rg*.05,0.,0.)); g=.50; f0=.045; ao=.22+.78*smoothstep(.12,.62,v);`,
    skin: `vec4 q=tri(vO,normalize(vM),2.1), r=tri(vO,normalize(vM),9.); vec4 gn=tri(vO,normalize(vM),16.); vec3 a=vC*cA*(.80+.40*q.r); a*=.80+.40*r.g; a*=1.-.35*smoothstep(.62,.78,gn.g)*step(.1,seed-1.); N=normalize(N+(r.rgb-.5)*bump+(gn.rgb-.5)*bump*.8+(q.rgb-.5)*.12); g=gloss; f0=.045; th=thru; ao=.8;`,
    shell: `vec4 q=tri(vO,normalize(vM),1.6), r=tri(vO,normalize(vM),11.); vec3 a=mix(cA,cB,smoothstep(.3,.75,q.r)*.5)*vC*(.8+.35*r.g); float pit=smoothstep(.60,.80,r.b); N=normalize(N+(r.rgb-.5)*.16+(q.rgb-.5)*.10); g=.80-pit*.25; f0=.07; ao=.75;`,
    eye: `vec3 d=normalize(vO); float r=length(d.yz); vec3 p=vec3(d.y/ (r+1e-4),d.z/(r+1e-4),r); vec2 q=d.zy; float pu=pupil<.5?length(q):pupil<1.5?length(q*vec2(.62,2.2)):length(q)*.75; float ir=smoothstep(.86,.80,r)*step(0.,d.x); float fib=texture2D(nz,vec2(atan(q.y,q.x)*.9,r*.35)).g; vec3 a=mix(cB,cA*(.45+1.1*fib)*(1.2-.6*smoothstep(.3,.8,r)),ir); float pk=smoothstep(.46,.40,pu)*step(0.,d.x); a=mix(a,vec3(.004),pk); a*=1.-smoothstep(.66,.84,r)*.6*ir; g=.97; f0=.035; em=a*.05; eyeB=1.; `,
    web: `float v=abs(sin(vUv.x*40.))*.5; vec4 q=texture2D(nz,vUv*2.3); vec3 a=mix(cA,cB,smoothstep(.2,.9,vUv.y)*.8+(q.r-.5)*.4)*vC; a*=.8+.3*v; g=gloss; f0=.04; th=thru;`,
    wing: `float v=texture2D(nz,vUv*vec2(1.4,.5)).r; float ve=smoothstep(.035,.0,abs(fract(v*4.+vUv.y*2.)-.5)-.0); vec3 a=mix(vec3(.55,.42,.24),vec3(.16,.08,.03),ve); g=.9; f0=.10; th=.9; al=.34+.5*ve;`
  };
  const FS = k => COMMON + `
#ifdef FUR
varying float vS;
#endif
varying vec3 vN,vW,vC,vO,vM; varying vec2 vUv; uniform vec3 cA,cB; uniform float gloss,thru,seed,furD,bump,pupil,dmg; uniform sampler2D map;
void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 N0=N, em=vec3(0.); float g=.2,f0=.04,th=0.,ao=1.,al=1.,sheen=0.,eyeB=0.;
${KIND[k] || k}
 vec3 _c=lit(a,N,vW,g,f0,th,ao)+em; if(eyeB>.5){ vec3 v=normalize(eye-vW); _c=a*(sunC*.35*shad(vW,N)*max(dot(N,sunD),0.)+skyC*.55)+env(reflect(-v,N))*(.045+.16*pow(1.-max(dot(N,v),0.),3.))+vec3(3.2)*smoothstep(.988,.994,dot(N,normalize(normalize(sunD+vec3(0.,.35,.2))+v))); } if(sheen>.5){ vec3 v=normalize(eye-vW); float s=shad(vW,N0); float ri=pow(1.-max(dot(N0,v),0.),2.6); _c+=vC*(sunC*s*.55*max(dot(-v,sunD)*.6+.55,0.)+skyC*.5)*ri*ao; }
 gl_FragColor=vec4(fog(_c,vW),al); }`;
  const col = (h, k = 1) => new T3.Color(h).convertSRGBToLinear().multiplyScalar(k);
  const mat = (kind, o = {}) => new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: FS(kind), side: o.side ?? T3.DoubleSide, transparent: !!o.clear, depthWrite: !o.clear, defines: { ...(o.tint ? { TINT: 1 } : {}), ...(o.fur ? { FUR: 1 } : {}) }, extensions: { derivatives: true }, uniforms: { ...U, furL: { value: o.fur || 0 }, furD: { value: o.furD || 6 }, lay: { value: new T3.Vector3(...(o.lay || [-.8, -.25, 0])) }, cA: { value: col(o.a || '#fff') }, cB: { value: col(o.b || o.a || '#fff') }, sway: { value: o.sway || 0 }, thru: { value: o.thru || 0 }, gloss: { value: o.gloss || 0 }, bump: { value: o.bump ?? .25 }, seed: { value: o.seed || 1 }, pupil: { value: o.pupil || 0 }, dmg: { value: o.dmg || 0 }, map: { value: o.map || null } } });

  // ---- real shadows: the scene is drawn once more from the sun ----
  const shadow = R => {
    const N = Math.min(innerWidth, innerHeight) < 560 ? 1536 : 2048, rt = new T3.WebGLRenderTarget(N, N, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter, depthBuffer: true }); rt.depthTexture = new T3.DepthTexture(N, N, T3.UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = T3.NearestFilter;
    const cam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 60), m = new T3.ShaderMaterial({ side: T3.DoubleSide, vertexShader: `#include <skinning_pars_vertex>
void main(){ vec3 transformed=position;
#include <skinbase_vertex>
#include <skinning_vertex>
 vec4 w=vec4(transformed,1.);
#ifdef USE_INSTANCING
 w=instanceMatrix*w;
#endif
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*w; }`, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' }), B = new T3.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
    return { cam, rt, draw(sc, x, y, half, tall) { cam.left = -half; cam.right = half; cam.top = tall; cam.bottom = -tall; cam.position.set(x, y, 0).addScaledVector(U.sunD.value, 28); cam.lookAt(x, y, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.set(1); U.shM.value.copy(B).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); U.shOn.value = 0; U.shT.value = null; const o = sc.overrideMaterial, bg = sc.background; sc.background = null; sc.overrideMaterial = m; R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.setRenderTarget(null); sc.overrideMaterial = o; sc.background = bg; U.shT.value = rt.depthTexture; U.shOn.value = 1; }, free() { rt.depthTexture.dispose(); rt.dispose(); m.dispose(); U.shT.value = null; U.shOn.value = 0; } };
  };
  const cast = o => { o.traverse(m => { if (m.isMesh && !m.userData.noCast) m.layers.enable(1); }); return o; };

  // ---- sculpting with bones: soft shapes melt together, become one smooth skin, and every point follows the nearest bones ----
  // part: { a, b?, r, rb?, s?, k?, cut?, bo: bone }
  const one = (p, x, y, z) => { const [sx, sy, sz] = p.s, ax = (x - p.a[0]) / sx, ay = (y - p.a[1]) / sy, az = (z - p.a[2]) / sz, bx = p.d[0], by = p.d[1], bz = p.d[2], t = p.l ? Math.max(0, Math.min(1, (ax * bx + ay * by + az * bz) / p.l)) : 0; return (Math.hypot(ax - bx * t, ay - by * t, az - bz * t) - (p.r + (p.rb - p.r) * t)) * p.m; };
  function clay(parts, step, paint, bones) {
    const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of parts) { p.b ??= p.a; p.rb ??= p.r; p.s ??= [1, 1, 1]; p.k ??= .03; p.d = [0, 1, 2].map(i => (p.b[i] - p.a[i]) / p.s[i]); p.l = p.d[0] ** 2 + p.d[1] ** 2 + p.d[2] ** 2; p.m = Math.min(...p.s); if (p.cut) continue; for (let i = 0; i < 3; i++) { const m = Math.max(p.r, p.rb) * p.s[i] + step * 3; lo[i] = Math.min(lo[i], p.a[i] - m, p.b[i] - m); hi[i] = Math.max(hi[i], p.a[i] + m, p.b[i] + m); } }
    const F = (x, y, z, L = parts) => { let d = 9; for (const p of L) { const q = one(p, x, y, z), k = p.k; if (p.cut) { const h = Math.max(0, Math.min(1, .5 - .5 * (q + d) / k)); d = d + (-q - d) * h + k * h * (1 - h); } else if (d > 8) d = q; else { const h = Math.max(0, Math.min(1, .5 + .5 * (d - q) / k)); d = d + (q - d) * h - k * h * (1 - h); } } return d; };
    const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / step) + 1), [X, Y, Z] = n, V = new Float32Array(X * Y * Z).fill(1), id = (i, j, k) => (k * Y + j) * X + i, Q = 6;
    // only the blocks that the skin passes through are worked out in full
    for (let k = 0; k < Z; k += Q) for (let j = 0; j < Y; j += Q) for (let i = 0; i < X; i += Q) { const cx = lo[0] + (i + Q / 2) * step, cy = lo[1] + (j + Q / 2) * step, cz = lo[2] + (k + Q / 2) * step, R = step * Q * .9 + .02, L = parts.filter(p => Math.abs(one(p, cx, cy, cz)) < R / p.m * 2.2 + .06 || one(p, cx, cy, cz) < 0), d = L.length ? F(cx, cy, cz, L) : 1; if (Math.abs(d) > R * 1.9) { if (d < 0) for (let c = k; c < Math.min(Z, k + Q); c++) for (let b = j; b < Math.min(Y, j + Q); b++) for (let a = i; a < Math.min(X, i + Q); a++) V[id(a, b, c)] = -1; continue; } for (let c = k; c < Math.min(Z, k + Q); c++) for (let b = j; b < Math.min(Y, j + Q); b++) for (let a = i; a < Math.min(X, i + Q); a++) V[id(a, b, c)] = F(lo[0] + a * step, lo[1] + b * step, lo[2] + c * step, L); }
    const at = new Int32Array(X * Y * Z).fill(-1), P = [], N = [], C = [], I = [], FL = [], SI = [], SW = [], e = step * .5, names = Object.keys(bones);
    for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
      let sx = 0, sy = 0, sz = 0, m = 0, inn = 0; for (let q = 0; q < 8; q++) if (V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))] < 0) inn++; if (!inn || inn === 8) continue;
      for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) { if (q & b) continue; const r = q | b, u = V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))], w = V[id(i + (r & 1), j + (r >> 1 & 1), k + (r >> 2))]; if (u < 0 === w < 0) continue; const t = u / (u - w); sx += (q & 1) + (b === 1 ? t : 0); sy += (q >> 1 & 1) + (b === 2 ? t : 0); sz += (q >> 2) + (b === 4 ? t : 0); m++; }
      let x = lo[0] + (i + sx / m) * step, y = lo[1] + (j + sy / m) * step, z = lo[2] + (k + sz / m) * step; const L = parts.filter(p => one(p, x, y, z) < .1), g = () => { const a = [F(x + e, y, z, L) - F(x - e, y, z, L), F(x, y + e, z, L) - F(x, y - e, z, L), F(x, y, z + e, L) - F(x, y, z - e, L)], l = Math.hypot(...a) || 1; return a.map(q => q / l); }; let h = g(), d = F(x, y, z, L); x -= h[0] * d; y -= h[1] * d; z -= h[2] * d; h = g();
      const w = {}; for (const p of L) if (!p.cut && p.bo) { const q = Math.exp(-Math.max(0, one(p, x, y, z)) / (p.soft || .022)); w[p.bo] = Math.max(w[p.bo] || 0, q); } const top = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((a, b) => a + b[1], 0) || 1; for (let q = 0; q < 4; q++) { SI.push(top[q] ? names.indexOf(top[q][0]) : 0); SW.push(top[q] ? top[q][1] / s : q ? 0 : 1); }
      at[id(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(...h); const c = paint(x, y, z, h[0], h[1], h[2], top[0]?.[0]); C.push(c[0], c[1], c[2]); FL.push(c[3] ?? 1);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = V[id(i, j, k)] < 0; if (o !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], o); if (o !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], o); if (o !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], o); }
    const G = geo(P, N, I, { tint: [C, 3], fl: [FL, 1], skinIndex: [SI, 4], skinWeight: [SW, 4] }); G.F = F; return G;
  }
  function geo(P, N, I, A = {}) { const G = new T3.BufferGeometry(), f = (k, a, n) => G.setAttribute(k, new T3.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', N, 3); f('uv', A.uv ? A.uv[0] : new Float32Array(P.length / 3 * 2), 2); for (const k in A) if (k === 'skinIndex') G.setAttribute(k, new T3.Uint16BufferAttribute(A[k][0], 4)); else if (k !== 'uv') f(k, ...A[k]); if (I) G.setIndex(I); return G; }
  // bones: name: [parent, x, y, z] where the joint sits in the resting body
  function rig(def) { const B = {}, L = [], g = new T3.Group(); for (const k in def) { const [p, x, y, z] = def[k], b = new T3.Bone(); b.name = k; const q = p ? def[p] : [0, 0, 0, 0]; b.position.set(x - q[1], y - q[2], z - q[3]); (p ? B[p] : g).add(b); b.rest = b.position.clone(); B[k] = b; L.push(b); } g.updateMatrixWorld(true); const sk = new T3.Skeleton(L); return { g, B, sk, names: Object.keys(def), skin(geo, m) { const q = new T3.SkinnedMesh(geo, m); q.frustumCulled = false; g.add(q); q.bind(sk, new T3.Matrix4()); return q; } }; }
  const furry = (g, n, rev) => { const q = new T3.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setAttribute('sh', new T3.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => rev ? 1 - i / (n - 1) : i / (n - 1))), 1)); q.instanceCount = n; return q; };
  // gives a loose shape one bone to follow and a flat colour
  const tag = (g, bone = 0, c = [1, 1, 1]) => { const n = g.attributes.position.count, t = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { t.set(c, i * 3); si[i * 4] = bone; sw[i * 4] = 1; } g.setAttribute('tint', new T3.BufferAttribute(t, 3)); g.setAttribute('skinIndex', new T3.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T3.BufferAttribute(sw, 4)); return g; };
  const join = L => { const K = ['position', 'normal', 'uv', 'tint', 'skinIndex', 'skinWeight'], n = { position: 3, normal: 3, uv: 2, tint: 3, skinIndex: 4, skinWeight: 4 }, tot = L.reduce((a, g) => a + g.attributes.position.count, 0), G = new T3.BufferGeometry(), I = []; for (const k of K) { const A = k === 'skinIndex' ? new Uint16Array(tot * 4) : new Float32Array(tot * n[k]); let o = 0; for (const g of L) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } G.setAttribute(k, new T3.BufferAttribute(A, n[k])); } let o = 0; for (const g of L) { if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < g.attributes.position.count; i++) I.push(i + o); o += g.attributes.position.count; } G.setIndex(I); return G; };
  const cone = (p, r0, r1 = .002, seg = 7) => tube(p.map(a => v3(...a)), t => lerp(r0, r1, t), 0, 1, seg);
  Object.assign(WILD, { J, U, COMMON, mat, col, shadow, cast, clay, geo, rig, furry, tag, join, cone, tube, merge, v3, n3, fbm, strip, tuft, GEO, TX, many: J.many });
  return WILD;
};

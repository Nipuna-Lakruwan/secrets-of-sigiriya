/* Secrets of Sigiriya: renderer, materials, post effects, particles, collisions */
const T = THREE, V = (x=0,y=0,z=0) => new T.Vector3(x,y,z), $ = id => document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, damp=(k,dt)=>1-Math.exp(-k*dt);
const sstep=(a,b,x)=>{ x=clamp((x-a)/(b-a)); return x*x*(3-2*x); };
let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }, rr=(a,b)=>a+rnd()*(b-a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const isTouch = matchMedia('(pointer:coarse)').matches;

/* ---- noise on the CPU ---- */
const hash=(x,y,z=0)=>{ let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return h-Math.floor(h); };
const ih=(x,y,z)=>{ let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1640531527); h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; };
function vnoise(x,y,z=0){ const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z); let u=x-X,v=y-Y,w=z-Z; u=u*u*(3-2*u); v=v*v*(3-2*v); w=w*w*(3-2*w);
  const L=(a,b,t)=>a+(b-a)*t, p=k=>L(L(ih(X,Y,Z+k),ih(X+1,Y,Z+k),u),L(ih(X,Y+1,Z+k),ih(X+1,Y+1,Z+k),u),v); return L(p(0),p(1),w); }
const fbm=(x,y,z=0,o=4)=>{ let s=0,a=.5; for(let i=0;i<o;i++){ s+=a*vnoise(x,y,z); x=x*2.03+7; y=y*2.03+3; z=z?z*2.03+5:0; a*=.5; } return s; };

/* tileable detail map: R height, GB slope, A ridges */
let NH; const nn=(x,y)=>NH[((y|0)&511)*512+((x|0)&511)]*.86;
const detail=(()=>{ const N=512, h=NH=new Float32Array(N*N), d=new Float32Array(N*N);
  for(let o=0,a=.5;o<6;o++,a*=.56){ const P=6<<o, g=new Float32Array(P*P), q=new Float32Array(P*P); for(let i=0;i<P*P;i++){ g[i]=rnd(); q[i]=rnd(); }
    for(let y=0;y<N;y++){ const fy=y*P/N, Y=fy|0; let v=fy-Y; v=v*v*(3-2*v); const Y1=(Y+1)%P; for(let x=0;x<N;x++){ const fx=x*P/N, X=fx|0; let u=fx-X; u=u*u*(3-2*u); const X1=(X+1)%P, k=y*N+x;
      const s=G=>(G[Y*P+X]*(1-u)+G[Y*P+X1]*u)*(1-v)+(G[Y1*P+X]*(1-u)+G[Y1*P+X1]*u)*v; h[k]+=a*s(g); d[k]+=a*(1-Math.abs(s(q)*2-1)); } } }
  const px=new Uint8Array(N*N*4); for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const k=y*N+x, gx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N], gy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x];
    px[k*4]=clamp(h[k]/1.1)*255; px[k*4+1]=clamp(gx*5+.5)*255; px[k*4+2]=clamp(gy*5+.5)*255; px[k*4+3]=clamp(d[k]/1.1)*255; }
  const t=new T.DataTexture(px,N,N); t.wrapS=t.wrapT=T.RepeatWrapping; t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=8; t.needsUpdate=true; return t; })();

/* ---- renderer ---- */
const canvas=$('c');
const gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
gl.shadowMap.enabled=true; gl.shadowMap.type=T.PCFSoftShadowMap; let frameN=0; gl.info.autoReset=false;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(56,1,.12,1400);
const U={time:{value:0},wind:{value:1},detail:{value:detail},hero:{value:V()}};
const gpuName=(()=>{ try{ const g=gl.getContext(),e=g.getExtension('WEBGL_debug_renderer_info'); return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''; }catch{ return ''; } })();
let quality=isTouch?0:/intel|swiftshader|llvmpipe|basic render|mali|adreno|vega 8/i.test(gpuName)&&!/arc/i.test(gpuName)?1:2; try{ const q=localStorage.sig_quality; if(q!=null) quality=+q; }catch{}

/* ---- weathered stone, brick, soil: one world-space material ---- */
function stone({a='#a07850',b='#6d4c33',c='#3b3029',scale=.22,bump=1,brick=0,moss=0,streak=0,rough=.93,side=T.FrontSide,flat=false,wet=0,coat=0,glow}={}){
  const m=new T.MeshStandardMaterial({color:'#fff',roughness:rough,side,flatShading:flat}); if(glow){ m.emissive=new T.Color(glow); }
  const u={tN:U.detail,cA:{value:new T.Color(a)},cB:{value:new T.Color(b)},cC:{value:new T.Color(c)},k1:{value:new T.Vector4(scale,bump,brick,moss)},k2:{value:new T.Vector2(streak,wet)},k3:{value:coat}}; m.userData.u=u;
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;').replace('#include <begin_vertex>',`#include <begin_vertex>
      { vec4 q=vec4(transformed,1.); vec3 nn=objectNormal;
      #ifdef USE_INSTANCING
        q=instanceMatrix*q; nn=mat3(instanceMatrix)*nn;
      #endif
      vWP=(modelMatrix*q).xyz; vWN=normalize(mat3(modelMatrix)*nn); }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vWP,vWN; uniform sampler2D tN; uniform vec3 cA,cB,cC; uniform vec4 k1; uniform vec2 k2; uniform float k3; vec3 gBump; float gH;`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      { vec3 N=normalize(vWN), w=pow(abs(N),vec3(5.)); w/=w.x+w.y+w.z; vec3 p=vWP*k1.x;
        vec4 x1=texture2D(tN,p.zy), y1=texture2D(tN,p.xz), z1=texture2D(tN,p.xy), x2=texture2D(tN,p.zy*5.3+.3), y2=texture2D(tN,p.xz*5.3+.3), z2=texture2D(tN,p.xy*5.3+.3);
        vec4 q=x1*w.x+y1*w.y+z1*w.z, r=x2*w.x+y2*w.y+z2*w.z; vec4 L=texture2D(tN,vWP.xz*.013+vWP.y*.009);
        vec3 gx=vec3(0.,(x1.b-.5)+.7*(x2.b-.5),(x1.g-.5)+.7*(x2.g-.5)), gy=vec3((y1.g-.5)+.7*(y2.g-.5),0.,(y1.b-.5)+.7*(y2.b-.5)), gz=vec3((z1.g-.5)+.7*(z2.g-.5),(z1.b-.5)+.7*(z2.b-.5),0.);
        gBump=-(gx*w.x+gy*w.y+gz*w.z)*k1.y*2.6; gH=q.r;
        vec3 col=mix(cB,cA,smoothstep(.32,.68,q.r*.7+L.r*.4)); col=mix(col,cC,smoothstep(.62,.9,q.a)*.55); col*=.72+.56*r.r;
        if(k1.z>0.){ vec2 b; vec2 sz; if(w.y>.5){ b=vWP.xz; sz=vec2(.9,.6);} else { b=vec2(w.x>w.z?vWP.z:vWP.x,vWP.y); sz=vec2(.46,.17);} b/=sz*k1.z; float row=floor(b.y); b.x+=.5*mod(row,2.); vec2 f=fract(b), id=floor(b); float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);
          vec2 e=smoothstep(vec2(0.),vec2(.07,.16),f)*smoothstep(vec2(0.),vec2(.07,.16),1.-f); float gap=e.x*e.y; float ct=k3*smoothstep(.36,.5,texture2D(tN,vWP.zy*.09+vWP.x*.07).r*.6+q.r*.4); col=mix(col,cA*(.8+.5*r.r),ct); gap=mix(gap,1.,ct); h=mix(h,.5,ct); col*=mix(.38,.82+.36*h,gap); gBump+=(w.y>.5?vec3(f.x-.5,0.,f.y-.5):vec3(0.,f.y-.5,0.))*(1.-gap)*1.1; gH*=gap; }
        if(k2.x>0.){ float s=texture2D(tN,vec2((vWP.x+vWP.z)*.045,vWP.y*.004)).r, s2=texture2D(tN,vec2((vWP.x-vWP.z)*.13,vWP.y*.009)).r; col=mix(col,vec3(.028,.026,.027),smoothstep(.5,.72,s*.6+s2*.5)*k2.x*(1.-w.y)); col=mix(col,cA*1.35,smoothstep(.62,.78,s2)*.45*k2.x); }
        float mo=k1.w*smoothstep(.25,.85,N.y+.35*(q.r-.5)+.2*(L.a-.5)); col=mix(col,vec3(.055,.085,.028)*(0.6+r.r),mo);
        diffuseColor.rgb*=col; }`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor-.12*(gH-.5)-k2.y*smoothstep(.35,.7,gH),.08,1.);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*gBump);`); };
  m.customProgramCacheKey=()=>'stone'; return m; }
const plain=(c,rough=.75,metal=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,...o});
const M={ rock:stone({a:'#a08870',b:'#6a574b',c:'#2f2828',scale:.075,bump:1.5,streak:.85,moss:.25}), boulder:stone({a:'#8f7a63',b:'#5d4e42',c:'#2d2927',scale:.12,bump:1.35,streak:.5,moss:.95}),
  brick:stone({a:'#94614a',b:'#70493a',c:'#3c2a22',brick:1,bump:.6,moss:.5}), paving:stone({a:'#a5937a',b:'#7d6b58',c:'#463c34',brick:1.5,bump:.55,moss:.3,wet:.25}), marble:stone({a:'#b3a78f',b:'#8b7f6b',c:'#6d6253',bump:.45,rough:.7,scale:.3}),
  soil:stone({a:'#4c5a2b',b:'#54422d',c:'#232b19',scale:.11,bump:1.1,moss:.35}), plaster:stone({a:'#e8d7b4',b:'#d1b98d',c:'#a88c66',scale:.2,bump:.25,rough:.65}), wood:stone({a:'#6b4328',b:'#41281a',c:'#23150e',scale:.6,bump:.5}),
  lion:stone({a:'#bd9f74',b:'#94623f',c:'#57392a',scale:.18,bump:.75,brick:.9,coat:1}), dark:new T.MeshBasicMaterial({color:'#020203'}), comb:stone({a:'#8a5a26',b:'#5c3814',c:'#2b190a',scale:.9,bump:1}), gold:plain('#e0a23a',.3,1), bronze:plain('#8a5a2c',.42,.9), leaf:plain('#2c5a22',.7), clay:plain('#a3532f',.8) };

/* ---- merged static geometry ---- */
const zones={out:new T.Group(),summit:new T.Group(),inside:new T.Group()}; scene.add(zones.out,zones.summit,zones.inside);
const bins=new Map(); let zone='out';
function put(geo,m,mx,wob=.035){ const g=geo.index?geo.toNonIndexed():geo.clone(); if(mx) g.applyMatrix4(mx); for(const k in g.attributes) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
  if(wob){ const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i), q=[Math.round(x*20),Math.round(y*20),Math.round(z*20)]; p.setXYZ(i,x+(hash(...q)-.5)*wob*2,y+(hash(q[1],q[2],q[0])-.5)*wob,z+(hash(q[2],q[0],q[1])-.5)*wob*2); } }
  const b=g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere), key=zone+'|'+m.uuid+'|'+Math.round(b.center.x/45)+','+Math.round(b.center.z/45); let e=bins.get(key); if(!e) bins.set(key,e={zone,m,l:[]}); e.l.push(g); }
function flush(){ for(const e of bins.values()){ let n=0; for(const g of e.l) n+=g.attributes.position.count; const P=new Float32Array(n*3),N=new Float32Array(n*3); let o=0; for(const g of e.l){ P.set(g.attributes.position.array,o); N.set(g.attributes.normal.array,o); o+=g.attributes.position.count*3; }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(N,3)); const m=new T.Mesh(g,e.m); m.castShadow=m.receiveShadow=true; zones[e.zone].add(m); } bins.clear(); }
const smoothN=g=>{ g.computeVertexNormals(); const p=g.attributes.position,N=g.attributes.normal,q=new Map(),K=[]; for(let i=0;i<p.count;i++){ const k=Math.round(p.getX(i)*2e4)*73856093+Math.round(p.getY(i)*2e4)*19349663+Math.round(p.getZ(i)*2e4)*83492791; K.push(k); let e=q.get(k); if(!e) q.set(k,e=[0,0,0]); e[0]+=N.getX(i); e[1]+=N.getY(i); e[2]+=N.getZ(i); } for(let i=0;i<p.count;i++){ const e=q.get(K[i]),l=Math.hypot(...e)||1; N.setXYZ(i,e[0]/l,e[1]/l,e[2]/l); } return g; };
const mx=(x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));
const GEO={box:new T.BoxGeometry(1,1,1),ball:new T.IcosahedronGeometry(1,3),rock:new T.IcosahedronGeometry(1,5),cyl:new T.CylinderGeometry(1,1,1,20),cone:new T.ConeGeometry(1,1,16),torus:new T.TorusGeometry(1,.18,8,28),oct:new T.CylinderGeometry(1,1,1,8)};
const mesh=(geo,m,p,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{ const o=new T.Mesh(geo,m); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.castShadow=o.receiveShadow=true; (p||scene).add(o); return o; };

/* ---- collisions ---- */
const solids=[], ramps=[], helices=[], rounds=[];
const solid=(x,z,hx,hz,y0,y1,yaw=0,o={})=>{ const s={x,z,hx,hz,y0,y1,c:Math.cos(yaw),s:Math.sin(yaw),on:true,...o}; solids.push(s); return s; };
const block=(x,z,hx,hz,y0,y1,m=M.brick,yaw=0,o)=>{ put(GEO.box,m,mx(x,(y0+y1)/2,z,hx*2,y1-y0,hz*2,yaw)); return solid(x,z,hx,hz,y0,y1,yaw,o); };
const round=(x,z,r,y0,y1)=>{ const s={x,z,r,y0,y1,on:true}; rounds.push(s); return s; };
function stairs(x0,y0,z0,x1,y1,z1,w,m=M.marble,base=true){ const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.max(2,Math.round(Math.abs(y1-y0)/.24)),yaw=Math.atan2(dx,dz);
  for(let i=0;i<n;i++){ const t=(i+.5)/n, y=mix(y0,y1,(i+1)/n), h=base?Math.min(y-y0+.4,3):.35; put(GEO.box,m,mx(x0+dx*t,y-h/2,z0+dz*t,w,h,L/n+.02,yaw),.02); }
  if(base) for(let i=1;i<8;i++){ const t=(i+.5)/8; solid(x0+dx*t,z0+dz*t,w/2-.08,L/16,y0-1,mix(y0,y1,i/8),yaw,{stair:1}); }
  ramps.push({x0,y0,z0,x1,y1,z1,hw:w/2,L,ux:dx/L,uz:dz/L}); }
let surface=()=>-1e9, wallPush=()=>{};
function floorAt(x,z,top,r=.12){ let f=surface(x,z,top); for(const s of solids){ if(!s.on||s.y1>top||s.y1<f) continue; const dx=x-s.x,dz=z-s.z,lx=dx*s.c-dz*s.s,lz=dx*s.s+dz*s.c; if(Math.abs(lx)<s.hx+r&&Math.abs(lz)<s.hz+r) f=s.y1; }
  for(const s of rounds) if(s.on&&s.y1<=top&&s.y1>f&&Math.hypot(x-s.x,z-s.z)<s.r) f=s.y1;
  for(const s of ramps){ const dx=x-s.x0,dz=z-s.z0,t=dx*s.ux+dz*s.uz,o=dx*s.uz-dz*s.ux; if(t<-.1||t>s.L+.1||Math.abs(o)>s.hw+r) continue; const y=mix(s.y0,s.y1,clamp(t/s.L)); if(y<=top&&y>f) f=y; }
  for(const s of helices){ const dx=x-s.x,dz=z-s.z,q=Math.hypot(dx,dz); if(q<s.r0||q>s.r1) continue; let a=(Math.atan2(dz,dx)-s.a0)*s.dir; const T2=Math.PI*2; a=((a%T2)+T2)%T2; for(;a<=s.turn+.02;a+=T2){ const y=s.y0+a*s.pitch; if(y<=top&&y>f) f=y; } }
  return f; }
function pushOut(p,r=.34,h=1.5){ for(const s of solids){ if(!s.on||s.nopush||s.y1<=p.y+.5||s.y0>=p.y+h) continue; const dx=p.x-s.x,dz=p.z-s.z; let lx=dx*s.c-dz*s.s,lz=dx*s.s+dz*s.c; const ox=s.hx+r-Math.abs(lx),oz=s.hz+r-Math.abs(lz); if(ox<=0||oz<=0) continue; if(ox<oz) lx+=ox*Math.sign(lx||1); else lz+=oz*Math.sign(lz||1); p.x=s.x+lx*s.c+lz*s.s; p.z=s.z-lx*s.s+lz*s.c; }
  for(const s of rounds){ if(!s.on||s.y1<=p.y+.5||s.y0>=p.y+h) continue; const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz)||.01,m=s.r+r; if(d<m){ p.x=s.x+dx/d*m; p.z=s.z+dz/d*m; } } wallPush(p,r); }
function blocked(p){ if(surface(p.x,p.z,1e6)>p.y-.15) return true; for(const s of solids){ if(!s.on||s.soft||p.y>s.y1+.15||p.y<s.y0-.1) continue; const dx=p.x-s.x,dz=p.z-s.z; if(Math.abs(dx*s.c-dz*s.s)<s.hx+.2&&Math.abs(dx*s.s+dz*s.c)<s.hz+.2) return true; } for(const s of rounds) if(s.on&&p.y<s.y1&&p.y>s.y0&&Math.hypot(p.x-s.x,p.z-s.z)<s.r+.15) return true; return false; }

/* ---- sky and light ---- */
const light=new T.DirectionalLight('#fff',1), hemi=new T.HemisphereLight('#fff','#222',1); light.castShadow=true; light.shadow.bias=-.0004; light.shadow.normalBias=.05; Object.assign(light.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:190}); light.shadow.mapSize.setScalar(quality>1?2048:quality?1536:1024); scene.add(light,light.target,hemi);
const SK={top:{value:new T.Color()},hor:{value:new T.Color()},lum:{value:new T.Color()},ld:{value:V(0,1,0)},dawn:{value:0},time:U.time,tN:U.detail};
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:SK,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,lum,ld;uniform float dawn,time;uniform sampler2D tN;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,1.-exp(-y*y/(y+.05)*3.4));float s=max(dot(n,ld),0.);
 c+=lum*(pow(s,8.)*.16+pow(s,90.)*.5);vec3 g=n*190.;vec3 q=floor(g);float r=h(q);c+=step(.9955,r)*smoothstep(.3,.02,length(fract(g)-.5))*(1.-dawn)*(.6+.4*sin(time*2.+r*900.))*smoothstep(0.,.25,y)*.9;
 vec2 u=n.xz/(n.y+.16);float cl=texture2D(tN,u*.055+time*.0011).r*.65+texture2D(tN,u*.17-time*.0016).r*.4;float m=smoothstep(.5,.78,cl)*smoothstep(.02,.22,n.y);
 vec3 cc=mix(hor*mix(.75,1.05,dawn),lum*.55+hor*.5,pow(s,3.)*.8+.12);c=mix(c,cc,m*.72);
 float disc=smoothstep(mix(.99935,.9990,dawn),mix(.9995,.9993,dawn),s);c+=lum*disc*mix(3.,16.,dawn)*(1.-m*.7);if(dawn<.5)c-=disc*.5*texture2D(tN,n.xy*9.).r*(1.-m);
 gl_FragColor=vec4(c,1.);}`});
const sky=new T.Mesh(new T.SphereGeometry(900,40,24),skyMat); sky.frustumCulled=false; scene.add(sky);
const PM=new T.PMREMGenerator(gl), envScene=new T.Scene(); let envRT=null; const envSky=new T.Mesh(new T.SphereGeometry(50,24,16),skyMat); envScene.add(envSky);
const FOG={col:{value:new T.Color()},dens:{value:.006},h:{value:.035}}; const grade={tint:new T.Color('#fff'),expo:1,sat:1};
const TIMES=[ // time, zenith, horizon, light colour, light power, ambient, fog density, exposure, light direction
 [0,'#0d1830','#2f435a','#a9c4ff',2.3,1.25,.0058,1.3,[-.55,.62,.46]],
 [.45,'#131d3a','#414e6b','#b4c6ff',2.1,1.25,.0062,1.3,[-.42,.5,.58]],
 [.7,'#27356b','#a8748a','#ffc4a0',4.5,.8,.0060,1.1,[.75,.2,-.38]],
 [1,'#4a78ad','#eec7a8','#ffe4c6',11.5,.14,.0012,.7,[.9,.36,-.24]]].map(k=>[k[0],...k.slice(1,4).map(c=>new T.Color(c)),...k.slice(4,8),V(...k[8]).normalize()]);
let dawn=-1, inside=false;
function setTime(t,force){ if(!force&&Math.abs(t-dawn)<.002) return; const big=force||Math.floor(t*12)!==Math.floor(dawn*12); dawn=t; let i=0; while(i<TIMES.length-2&&t>TIMES[i+1][0]) i++; const a=TIMES[i],b=TIMES[i+1],f=clamp((t-a[0])/(b[0]-a[0]));
  SK.top.value.lerpColors(a[1],b[1],f); SK.hor.value.lerpColors(a[2],b[2],f); SK.lum.value.lerpColors(a[3],b[3],f); SK.dawn.value=sstep(.5,.95,t); light.color.copy(SK.lum.value); light.intensity=mix(a[4],b[4],f)*(i===1?Math.abs(f*2-1)*.7+.3:1); hemi.intensity=mix(a[5],b[5],f); hemi.color.copy(SK.top.value).lerp(SK.hor.value,.5).multiplyScalar(2.2); hemi.groundColor.copy(SK.hor.value).multiplyScalar(.45); FOG.dens.value=mix(a[6],b[6],f); grade.expo=mix(a[7],b[7],f);
  if(i===1) SK.ld.value.copy(f<.5?a[8]:b[8]); else SK.ld.value.lerpVectors(a[8],b[8],f).normalize(); FOG.col.value.copy(SK.hor.value).multiplyScalar(mix(.8,.94,t)); light.shadow.normalBias=.05+.22*sstep(.45,.2,SK.ld.value.y);
  if(big){ const e=PM.fromScene(envScene,.03); envRT?.dispose(); envRT=e; scene.environment=e.texture; } }
function setInside(on){ inside=on; zones.out.visible=!on; zones.inside.visible=on; sky.visible=!on; light.visible=!on; hemi.intensity=on?1.5:mix(1.3,1.6,dawn); if(on){ hemi.color.set('#3a5a78'); hemi.groundColor.set('#2a1a12'); FOG.col.value.set('#0b1a22'); FOG.dens.value=.02; scene.environment=null; grade.expo=1.25; } else setTime(dawn,true); }

/* ---- planar reflections (pools and the mirror wall) ---- */
const refl={rt:new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:quality>1?2:0}),cam:new T.PerspectiveCamera(),m:new T.Matrix4(),on:false,p:V(),n:V(0,1,0),hide:[],ghosts:false};
refl.tex={value:refl.rt.texture}; refl.mat={value:refl.m};
const pl_=new T.Plane(), v4=new T.Vector4(), q4=new T.Vector4();
function reflect(){ const {p,n,cam:c}=refl, w=cam.getWorldPosition(V()); if(w.clone().sub(p).dot(n)<0) return; const R=x=>x.addScaledVector(n,-2*x.dot(n)); const view=R(w.clone().sub(p)).add(p); const fwd=R(cam.getWorldDirection(V())), up=R(V(0,1,0).applyQuaternion(cam.quaternion));
  c.position.copy(view); c.up.copy(up); c.lookAt(view.clone().add(fwd)); c.near=cam.near; c.far=refl.ghosts?90:quality>1?600:260; c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix); c.layers.set(0); if(refl.ghosts) c.layers.enable(2);
  refl.m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  pl_.setFromNormalAndCoplanarPoint(n,p).applyMatrix4(c.matrixWorldInverse); v4.set(pl_.normal.x,pl_.normal.y,pl_.normal.z,pl_.constant); const e=c.projectionMatrix.elements; q4.set((Math.sign(v4.x)+e[8])/e[0],(Math.sign(v4.y)+e[9])/e[5],-1,(1+e[10])/e[14]); v4.multiplyScalar(2/v4.dot(q4)); e[2]=v4.x; e[6]=v4.y; e[10]=v4.z+1-.003; e[14]=v4.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const vis=refl.hide.map(o=>o.visible); refl.hide.forEach(o=>o.visible=false); const au=gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate=false; gl.setRenderTarget(refl.rt); gl.clear(); gl.render(scene,c); gl.shadowMap.autoUpdate=au; refl.hide.forEach((o,i)=>o.visible=vis[i]); }
const waterMat=new T.ShaderMaterial({uniforms:{t:refl.tex,m:refl.mat,tN:U.detail,time:U.time,ld:SK.ld,lum:SK.lum,on:{value:1},deep:{value:new T.Color('#06191c')},hor:SK.hor},transparent:true,
 vertexShader:'uniform mat4 m;varying vec4 r;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;r=m*q;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:`uniform sampler2D t,tN;uniform float time,on;uniform vec3 ld,lum,deep,hor;varying vec4 r;varying vec3 w;void main(){vec2 a=texture2D(tN,w.xz*.07+vec2(time*.012,time*.008)).gb-.5,b=texture2D(tN,w.xz*.19-vec2(time*.016,-time*.011)).gb-.5;vec3 n=normalize(vec3((a+b*.8).x*.55,1.,(a+b*.8).y*.55));
 vec3 v=normalize(cameraPosition-w);float f=.05+.95*pow(1.-max(dot(n,v),0.),4.);vec3 rf=on>.5?texture2D(t,r.xy/r.w+n.xz*.09).rgb:hor;float s=pow(max(dot(reflect(-v,n),ld),0.),240.);
 float cau=texture2D(tN,w.xz*.35+n.xz*.8+time*.02).a;vec3 c=mix(deep*(.7+cau*.9),rf,clamp(f+.22,0.,1.))+lum*s*2.5;gl_FragColor=vec4(c,.94);}`});
const mirrorMat=new T.ShaderMaterial({uniforms:{t:refl.tex,m:refl.mat,tN:U.detail,on:{value:0},hor:SK.hor},
 vertexShader:'uniform mat4 m;varying vec4 r;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;r=m*q;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:`uniform sampler2D t,tN;uniform float on;uniform vec3 hor;varying vec4 r;varying vec3 w;void main(){vec4 n=texture2D(tN,w.zy*.16),k=texture2D(tN,w.zy*.9);vec3 pl=vec3(.62,.5,.33)*(.6+.6*n.r);float wear=smoothstep(.56,.8,n.a*.8+k.r*.25);vec3 rf=texture2D(t,r.xy/r.w+(k.gb-.5)*.012).rgb*vec3(1.12,1.0,.8)*1.5+vec3(.012,.01,.006);float sc=smoothstep(.74,.8,texture2D(tN,vec2(w.z*1.9,w.y*3.1)).a)*.3;vec3 c=mix(rf,pl*(.1+hor*.8),wear*.6+sc);gl_FragColor=vec4(on>.5?c:pl*hor,1.);}`});

/* ---- post effects ---- */
const RT=(o={})=>new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:false,...o});
const rtMain=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:quality>1?4:quality?2:0}); rtMain.depthTexture=new T.DepthTexture(16,16,T.UnsignedIntType);
const rtA=RT(),rtB=RT(),rtC=RT(),rtD=RT(),rtE=RT(),rtF=RT(),rtAO=RT(),rtAO2=RT(),rtRay=RT();
const quad=new T.Mesh(new T.BufferGeometry(),null); quad.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)); quad.frustumCulled=false; const qs=new T.Scene(); qs.add(quad); const qc=new T.Camera();
const pass=(fs,un)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:un,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;\n'+fs});
const blit=(m,rt)=>{ quad.material=m; gl.setRenderTarget(rt); gl.render(qs,qc); };
const X=()=>({value:null});
const pBright=pass('uniform sampler2D t;uniform float th;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.9,l),1.);}',{t:X(),th:{value:.85}});
const pBlur=pass('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:X(),d:{value:new T.Vector2()}});
const DEPTH='uniform sampler2D dt;uniform mat4 ip;vec3 vp(vec2 q){float z=texture2D(dt,q).r;vec4 p=ip*vec4(vec3(q,z)*2.-1.,1.);return p.xyz/p.w;}\n';
const pAO=pass(DEPTH+`uniform vec2 px;uniform float asp;void main(){vec3 p=vp(u);if(p.z<-90.){gl_FragColor=vec4(1.);return;}vec3 r=vp(u+vec2(px.x,0.))-p,l=p-vp(u-vec2(px.x,0.)),t=vp(u+vec2(0.,px.y))-p,b=p-vp(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;float R=clamp(.55/-p.z,.004,.12);for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float an=a+float(i)*2.4;vec3 s=vp(u+vec2(cos(an),sin(an)*asp)*R*f)-p;float d=length(s);o+=max(0.,dot(n,s)/(d+.001)-.12)*smoothstep(1.6,.2,d);}gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`,{dt:X(),ip:X(),px:{value:new T.Vector2()},asp:{value:1}});
const pAOb=pass('uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)s+=texture2D(t,u+(vec2(x,y)+.5)*px).r;gl_FragColor=vec4(vec3(s/16.),1.);}',{t:X(),px:{value:new T.Vector2()}});
const pRay=pass('uniform sampler2D t,dt;uniform vec2 sp;uniform float k;void main(){vec2 d=(sp-u)/28.;vec2 q=u+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<28;i++){q+=d;float s=step(.99999,texture2D(dt,q).r);c+=min(texture2D(t,q).rgb,vec3(3.))*s*w;w*=.955;}gl_FragColor=vec4(c/28.*k,1.);}',{t:X(),dt:X(),sp:{value:new T.Vector2()},k:{value:0}});
const pOut=pass(DEPTH+`uniform sampler2D t,b1,b2,b3,ao,ray,tN;uniform mat4 iv;uniform vec3 cp,fc,ld,lum,tint;uniform float fd,fh,ex,time,useAO,paint,sat,fade,out0,hurt;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 q=u;float z=texture2D(dt,q).r;vec3 c=texture2D(t,q).rgb;vec3 v=vp(q);vec3 w=(iv*vec4(v,1.)).xyz;vec3 rd=w-cp;float L=length(rd);rd/=L;if(useAO>.5)c*=mix(1.,texture2D(ao,q).r,smoothstep(90.,40.,L));
 if(z<.99999){float hy=fh*rd.y;float fa=fd*exp(-fh*max(cp.y,-4.))*(abs(hy*L)<.001?L:(1.-exp(-hy*L))/hy)+fd*.12*L;float f=1.-exp(-fa*2.2);f=clamp(f,0.,.97);vec3 F=fc+lum*pow(max(dot(rd,ld),0.),6.)*.3*(1.-out0);float mist=texture2D(tN,w.xz*.006+time*.002).r;f*=.65+.6*mist;c=mix(c,F,clamp(f,0.,.97));}
 vec3 bl=texture2D(b1,q).rgb*.5+texture2D(b2,q).rgb*.5+texture2D(b3,q).rgb*.6;c+=bl*.34+texture2D(ray,q).rgb;
 c*=ex*tint;c=aces(c);float g=dot(c,vec3(.3,.6,.1));c=mix(vec3(g),c,sat);c=mix(c,c*c*(3.-2.*c),.28);
 if(paint>0.){float n=texture2D(tN,q*vec2(2.2,1.3)).a;vec3 p=mix(c,g*vec3(1.25,.9,.55)+.05,.35);p*=.9+.25*texture2D(tN,q*3.).r;p*=1.-.16*smoothstep(.76,.86,n);c=mix(c,p,paint);}
 vec2 e=q-.5;float vg=1.-dot(e,e)*.95;c*=mix(vg,1.,.15);c=mix(c,vec3(.45,.03,.02),hurt*dot(e,e)*1.8);c*=1.-fade;
 c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(q+fract(time),vec2(12.9,78.2)))*43758.5)-.5)*.018*(1.-fade);gl_FragColor=vec4(c,1.);}`,{t:X(),dt:X(),ip:X(),iv:X(),b1:X(),b2:X(),b3:X(),ao:X(),ray:X(),tN:U.detail,cp:{value:V()},fc:FOG.col,ld:SK.ld,lum:SK.lum,tint:{value:grade.tint},fd:FOG.dens,fh:FOG.h,ex:{value:1},time:U.time,useAO:{value:1},paint:{value:0},sat:{value:1.06},fade:{value:1},out0:{value:0},hurt:{value:0}});
let W=0,H=0,scaleQ=1;
function resize(force){ const w=innerWidth,h=innerHeight; if(!w||!h||(!force&&w===W&&h===H)) return; W=w; H=h; const pr=Math.min(devicePixelRatio||1,quality>1?1.5:1)*scaleQ, a=Math.max(2,Math.round(w*pr)), b=Math.max(2,Math.round(h*pr)); gl.setPixelRatio(1); gl.setSize(a,b,false); rtMain.setSize(a,b);
  const S=(r,k)=>r.setSize(Math.max(1,a/k|0),Math.max(1,b/k|0)); S(rtA,2);S(rtB,2);S(rtC,4);S(rtD,4);S(rtE,10);S(rtF,10);S(rtAO,2);S(rtAO2,2);S(rtRay,4);S(refl.rt,quality>1?1.5:quality?2.4:3); cam.aspect=w/h; cam.updateProjectionMatrix(); }
const sp=V();
function draw(){ gl.info.reset(); cam.updateMatrixWorld(); sky.position.copy(cam.position); waterMat.uniforms.on.value=refl.on&&!refl.ghosts?1:0; mirrorMat.uniforms.on.value=refl.on&&refl.ghosts?1:0; if(refl.on) reflect();
  gl.shadowMap.autoUpdate=quality>1||!(frameN++&1); gl.setRenderTarget(rtMain); gl.clear(); gl.render(scene,cam); const t=rtMain.texture, d=rtMain.depthTexture;
  const blur=(m,a,b,k)=>{ pBlur.uniforms.t.value=a.texture; pBlur.uniforms.d.value.set(k/a.width,0); blit(pBlur,b); pBlur.uniforms.t.value=b.texture; pBlur.uniforms.d.value.set(0,k/a.height); blit(pBlur,a); };
  pBright.uniforms.t.value=t; blit(pBright,rtA); blur(0,rtA,rtB,1); pBlur.uniforms.t.value=rtA.texture; pBlur.uniforms.d.value.set(1/rtA.width,0); blit(pBlur,rtC); blur(0,rtC,rtD,1.3); pBlur.uniforms.t.value=rtC.texture; blit(pBlur,rtE); blur(0,rtE,rtF,1.6);
  if(quality){ const u=pAO.uniforms; u.dt.value=d; u.ip.value=cam.projectionMatrixInverse; u.px.value.set(1/rtMain.width,1/rtMain.height); u.asp.value=cam.aspect; blit(pAO,rtAO); pAOb.uniforms.t.value=rtAO.texture; pAOb.uniforms.px.value.set(1/rtAO.width,1/rtAO.height); blit(pAOb,rtAO2); }
  sp.copy(SK.ld.value).multiplyScalar(500).add(cam.position).project(cam); const vis=!inside&&sp.z<1?clamp(1.6-Math.max(Math.abs(sp.x),Math.abs(sp.y))):0; const r=pRay.uniforms; r.t.value=t; r.dt.value=d; r.sp.value.set(sp.x*.5+.5,sp.y*.5+.5); r.k.value=vis*mix(.5,.85,SK.dawn.value); blit(pRay,rtRay);
  const o=pOut.uniforms; o.t.value=t; o.dt.value=d; o.ip.value=cam.projectionMatrixInverse; o.iv.value=cam.matrixWorld; o.b1.value=rtA.texture; o.b2.value=rtC.texture; o.b3.value=rtE.texture; o.ao.value=rtAO2.texture; o.ray.value=rtRay.texture; o.cp.value.copy(cam.position); o.ex.value=grade.expo; o.useAO.value=quality?1:0; o.out0.value=inside?1:0; blit(pOut,null); }

/* ---- particles, flames, torch lights ---- */
class Pool{ constructor(n,add){ this.n=n; this.i=0; this.p=[]; const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); this.a=new T.InstancedBufferAttribute(new Float32Array(n*4),4); this.c=new T.InstancedBufferAttribute(new Float32Array(n*4),4); g.setAttribute('a',this.a); g.setAttribute('c',this.c); g.instanceCount=n;
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{tN:U.detail},vertexShader:'attribute vec4 a,c;varying vec4 k;varying vec2 u;varying float s;void main(){k=c;u=position.xy;s=a.x+a.z;vec4 q=viewMatrix*vec4(a.xyz,1.);q.xy+=position.xy*a.w;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform sampler2D tN;varying vec4 k;varying vec2 u;varying float s;void main(){float r=length(u);float n=texture2D(tN,u*.13+s).r;float f=smoothstep(1.,.0,r)*'+(add?'smoothstep(1.,.2,r)':'smoothstep(.25,.6,n+.35*(1.-r))')+';gl_FragColor=vec4(k.rgb,k.a*f);}'})); this.m.frustumCulled=false; scene.add(this.m); for(let i=0;i<n;i++) this.p.push({t:0,l:1,p:V(),v:V(),s:0,g:0,c:new T.Color(),a:1,grow:0,drag:0}); }
  emit(p,v,{life=1,size=.1,grav=0,color='#fff',alpha=1,grow=0,drag=1,power=1}={}){ const q=this.p[this.i]; this.i=(this.i+1)%this.n; q.t=q.l=life; q.p.copy(p); q.v.copy(v); q.s=size; q.g=grav; q.c.set(color).multiplyScalar(power); q.a=alpha; q.grow=grow; q.drag=drag; return q; }
  tick(dt){ for(let i=0;i<this.n;i++){ const q=this.p[i]; let s=0,a=0; if(q.t>0){ q.t-=dt; q.v.y-=q.g*dt; q.v.multiplyScalar(1-Math.min(1,q.drag*dt)); q.p.addScaledVector(q.v,dt); const f=clamp(q.t/q.l); s=q.s+q.grow*(1-f); a=q.a*Math.min(f*2,(1-f)*8,1); } this.a.setXYZW(i,q.p.x,q.p.y,q.p.z,s); this.c.setXYZW(i,q.c.r,q.c.g,q.c.b,Math.max(0,a)); } this.a.needsUpdate=this.c.needsUpdate=true; } }
const smoke=new Pool(260,false), spark=new Pool(420,true);
const jitter=(k=1)=>V((Math.random()-.5)*k,(Math.random()-.5)*k,(Math.random()-.5)*k);
const torches=[], FN=90; let flameI;
{ const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3)); g.setIndex([0,1,2,0,2,3]); flameI=new T.InstancedBufferAttribute(new Float32Array(FN*4),4); g.setAttribute('a',flameI); g.instanceCount=FN;
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tN:U.detail,time:U.time},vertexShader:'attribute vec4 a;varying vec2 u;varying float s;void main(){u=vec2(position.x+.5,position.y);s=a.x*3.+a.z;vec4 q=viewMatrix*vec4(a.xyz+vec3(0.,position.y*a.w*1.7,0.),1.);q.x+=position.x*a.w;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform sampler2D tN;uniform float time;varying vec2 u;varying float s;void main(){float n=texture2D(tN,vec2(u.x*.35+s,u.y*.28-time*.75)).r-.5;float x=(u.x-.5)*2.+n*u.y*1.7;float w=(1.-u.y)*.62*smoothstep(0.,.14,u.y)+.02;float f=smoothstep(w,w*.25,abs(x))*smoothstep(1.,.55,u.y+n*.3);vec3 c=mix(vec3(1.9,.38,.05),vec3(3.,1.7,.6),f*(1.-u.y*.7));gl_FragColor=vec4(c*f,f);}'})); m.frustumCulled=false; scene.add(m); }
const torch=(x,y,z,s=.5,o={})=>{ const t={p:V(x,y,z),s,lit:true,k:1,zone,...o}; torches.push(t); return t; };
const lamps=Array.from({length:quality>1?5:quality?4:3},()=>{ const l=new T.PointLight('#ff9a48',0,20,1.8); scene.add(l); return l; });
function tickFire(dt,t){ const near=torches.filter(o=>o.lit&&(o.zone==='inside')===inside).sort((a,b)=>a.p.distanceToSquared(U.hero.value)-b.p.distanceToSquared(U.hero.value)); for(let i=0;i<FN;i++){ const o=near[i]; if(o) flameI.setXYZW(i,o.p.x,o.p.y,o.p.z,o.s); else flameI.setXYZW(i,0,-999,0,0); } flameI.needsUpdate=true;
  lamps.forEach((l,i)=>{ const o=near[i]; if(!o){ l.intensity=0; return; } l.position.copy(o.p).y+=o.s*.8; const d=o.p.distanceTo(U.hero.value); l.intensity=o.k*34*(.85+.15*Math.sin(t*11+i*4)*Math.sin(t*7.3+i))*clamp((46-d)/14); if(o.col) l.color.set(o.col); else l.color.set('#ff9a48'); }); }

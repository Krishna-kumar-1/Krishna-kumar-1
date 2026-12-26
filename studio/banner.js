// Forward pass: a signal crosses a neural network and turns the name from wireframe into metal and light.
window.setupBanner=async function(){
  const T=window.THREE,W=innerWidth,H=innerHeight;
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(W,H);document.body.appendChild(renderer.domElement);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.localClippingEnabled=true;renderer.autoClear=false;
  let sd=21;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,W/H,.1,200);
  const HUE=['#23d5ee','#5b7cff','#a05bff','#ff4fa3','#ff9a3d'].map(c=>new T.Color(c));
  const X2C=x=>{const q=Math.min(3.999,Math.max(0,(x+7.4)/14.8*4)),i=Math.floor(q);return HUE[i].clone().lerp(HUE[i+1],q-i);};
  // studio reflections, tinted left to right like the letters
  const es=new T.Scene();{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#36406e');g.addColorStop(.5,'#1a1a3a');g.addColorStop(.52,'#0c0a1c');g.addColorStop(1,'#1b1336');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;es.add(new T.Mesh(new T.SphereGeometry(40,32,20),new T.MeshBasicMaterial({map:t,side:T.BackSide})));}
  const box=(w,h,x,y,z,r,g,b)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);m.lookAt(0,1,0);es.add(m);};
  box(16,3,0,17,6,9,9,10);box(3,12,-17,5,6,3,12,16);box(3,12,17,5,6,18,8,3);box(14,4,0,5,24,1.6,1.6,2.0);box(5,8,-9,4,-14,3,6,18);box(5,8,9,4,-14,18,4,10);
  const env=new T.PMREMGenerator(renderer).fromScene(es,0,.1,100,{size:512}).texture;
  // ---- letters
  const N=window.LETTERS,CAP=3.7,k=CAP/N.cap;
  const paths=ch=>{let cur=null,all=[];for(const [op,a] of N.g[ch].ops){if(op==='moveTo'){cur=new T.Path();cur.moveTo(a[0][0]*k,a[0][1]*k);}else if(op==='lineTo')cur.lineTo(a[0][0]*k,a[0][1]*k);else if(op==='curveTo')cur.bezierCurveTo(...a.flat().map(v=>v*k));else if(op==='qCurveTo'){for(let i=0;i<a.length-1;i++){const c=a[i],n=i<a.length-2?[(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2]:a[i+1];cur.quadraticCurveTo(c[0]*k,c[1]*k,n[0]*k,n[1]*k);}}else if(op==='closePath')all.push(cur);}
    const ar=p=>Math.abs(T.ShapeUtils.area(p.getPoints(8)));all.sort((a,b)=>ar(b)-ar(a));const s=new T.Shape(all[0].getPoints(10));all.slice(1).forEach(p=>s.holes.push(new T.Path(p.getPoints(10))));return{s,loops:all.map(p=>p.getPoints(12))};};
  const solidClip=new T.Plane(),wireClip=new T.Plane();
  const stage=new T.Group();scene.add(stage);const letters=[];let x0=0;const gap=.42,D=1.15;
  for(const ch of 'KRISH'){const {s,loops}=paths(ch);const g=new T.ExtrudeGeometry([s],{depth:D,bevelEnabled:true,bevelThickness:.09,bevelSize:.06,bevelSegments:4,curveSegments:8});g.computeBoundingBox();const b=g.boundingBox,w=b.max.x-b.min.x;letters.push({g,loops,b,w,x:x0+w/2});x0+=w+gap;}
  const TW=x0-gap;
  letters.forEach(L=>{const cx=L.x-TW/2,c=X2C(cx);L.cx=cx;const G=new T.Group();G.position.set(cx,.06,0);stage.add(G);const mx=(L.b.min.x+L.b.max.x)/2;L.g.translate(-mx,-L.b.min.y,-D/2);
    // per-vertex tint, so colour flows through the word instead of stepping at each letter
    const p=L.g.attributes.position,col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=X2C(cx+p.getX(i)).lerp(new T.Color('#ffffff'),.02+.14*p.getY(i)/CAP);col.set([q.r,q.g,q.b],i*3);}L.g.setAttribute('color',new T.BufferAttribute(col,3));
    const face=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.45,roughness:.24,clearcoat:1,clearcoatRoughness:.05,envMap:env,envMapIntensity:1.15,emissive:0xffffff,emissiveIntensity:0,clippingPlanes:[solidClip]});
    face.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance=vColor.rgb*.34;');};
    const side=new T.MeshPhysicalMaterial({color:0x14122c,metalness:.9,roughness:.22,envMap:env,envMapIntensity:1.5,clippingPlanes:[solidClip]});
    G.add(new T.Mesh(L.g,[face,side]));
    const wm=new T.MeshBasicMaterial({vertexColors:true,wireframe:true,transparent:true,opacity:.55,toneMapped:false,clippingPlanes:[wireClip]});G.add(new T.Mesh(L.g,wm));
    // neon tube along every outline
    L.neon=new T.MeshBasicMaterial({color:c.clone().lerp(new T.Color('#ffffff'),.45),toneMapped:false,clippingPlanes:[solidClip]});L.nc=L.neon.color.clone();
    L.loops.forEach(pt=>{const v=pt.map(q=>new T.Vector3(q.x-mx,q.y-L.b.min.y,D/2+.105));if(v[0].distanceTo(v[v.length-1])<.001)v.pop();const crv=new T.CurvePath();for(let i=0;i<v.length;i++)crv.add(new T.LineCurve3(v[i],v[(i+1)%v.length]));for(let i=0;i<v.length;i++){const a=v[i],b2=v[(i+1)%v.length],d=a.distanceTo(b2);if(d<.002)continue;const m=new T.Mesh(new T.CylinderGeometry(.030,.030,d,8),L.neon);m.position.copy(a).lerp(b2,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b2.clone().sub(a).normalize());G.add(m);const j=new T.Mesh(new T.SphereGeometry(.030,8,6),L.neon);j.position.copy(a);G.add(j);}});
  });
  // ---- the network: layers from left to right, behind and between the letters
  const LX=[-11.2,-8.6,-6.0,-3.4,-.8,1.8,4.4,7.0,9.6,12.0],LN=[5,7,8,9,9,9,8,7,6,4],nodes=[];const net=new T.Group();stage.add(net);
  LX.forEach((x,l)=>{const a=[];for(let i=0;i<LN[l];i++){const y=.7+(i+.5)/LN[l]*7.0+(rnd()-.5)*.25,z=-3.4-2.6*Math.abs(Math.sin(l*1.7+i*2.1))-(rnd()*.8);const m=new T.Mesh(new T.SphereGeometry(.105+.05*rnd(),18,12),new T.MeshBasicMaterial({toneMapped:false}));m.position.set(x+(rnd()-.5)*.5,y,z);net.add(m);a.push({m,c:X2C(x*.75),x:m.position.x});}nodes.push(a);});
  const ep=[],ec=[],edges=[];nodes.slice(0,-1).forEach((A,l)=>A.forEach(a=>{const B=nodes[l+1].slice().sort(()=>rnd()-.5).slice(0,4);B.forEach(b=>{ep.push(...a.m.position.toArray(),...b.m.position.toArray());edges.push({a,b});for(const q of[a,b]){const c=q.c.clone().multiplyScalar(.30);ec.push(c.r,c.g,c.b);}});}));
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(ep,3));eg.setAttribute('color',new T.Float32BufferAttribute(ec,3));const el=new T.LineSegments(eg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));net.add(el);
  const gc=document.createElement('canvas');gc.width=gc.height=64;{const x=gc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}const gt=new T.CanvasTexture(gc);
  const pulses=edges.filter(()=>rnd()<.62).map(e=>{const s=new T.Sprite(new T.SpriteMaterial({map:gt,color:e.a.c.clone().lerp(new T.Color('#fff'),.4),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));net.add(s);return{s,e,o:rnd()*.25};});
  const halos=nodes.flat().map(n=>{const s=new T.Sprite(new T.SpriteMaterial({map:gt,color:n.c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));s.position.copy(n.m.position);net.add(s);return{s,n};});
  // ---- signal sheet
  const sheet=new T.Mesh(new T.PlaneGeometry(.05,4.6),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true}));stage.add(sheet);
  // ---- backdrop and mirror floor
  const c=document.createElement('canvas');c.width=2048;c.height=1024;{const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#070a22');g.addColorStop(.7,'#140d3a');g.addColorStop(1,'#1c0f42');x.fillStyle=g;x.fillRect(0,0,2048,1024);[[420,620,620,'rgba(20,140,190,.42)'],[900,560,620,'rgba(80,60,220,.42)'],[1300,600,560,'rgba(190,40,150,.36)'],[1720,640,560,'rgba(230,110,40,.32)']].forEach(([a,b,r,q])=>{const h=x.createRadialGradient(a,b,0,a,b,r);h.addColorStop(0,q);h.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=h;x.fillRect(0,0,2048,1024);});}
  const bt=new T.CanvasTexture(c);bt.colorSpace=T.SRGBColorSpace;const bd=new T.Mesh(new T.PlaneGeometry(46,23),new T.MeshBasicMaterial({map:bt,toneMapped:false}));bd.position.set(0,5.2,-11);scene.add(bd);
  const floor=new T.Mesh(new T.PlaneGeometry(70,40),new T.ShaderMaterial({transparent:true,vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`varying vec3 p;void main(){vec2 g=abs(fract(p.xz*.5+.5)-.5)/fwidth(p.xz*.5);float l=(1.-min(min(g.x,g.y),1.))*.30*smoothstep(16.,2.,length(p.xz));vec3 c=mix(vec3(.022,.024,.075),vec3(.012,.010,.036),clamp(length(p.xz)*.07,0.,1.));vec3 t=mix(vec3(.10,.55,.80),vec3(.85,.25,.45),clamp(p.x*.06+.5,0.,1.));gl_FragColor=vec4(c+t*l*.55,.62+l*.3);}`}));floor.rotation.x=-Math.PI/2;floor.renderOrder=2;scene.add(floor);
  addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
  camera.position.set(-1.6,3.25,20.6);camera.lookAt(0,2.42,0);
  const ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);};
  const LEN=7,XL=-9.6,XR=9.6;
  // 0 solid | 1.3-2.7 unravel to wireframe | 3.1-5.1 forward pass, back to solid
  window.renderAt=function(t){const u=((t%LEN)+LEN)%LEN;
    const un=XL-4+(XR-XL+8)*Math.min(1,Math.max(0,(u-1.3)/1.4)),fw=XL-4+(XR-XL+8)*Math.min(1,Math.max(0,(u-3.1)/2.0));const phase=u<2.9?0:1,edge=phase?fw:un;
    // plane normals carry a slight slant
    const nx=Math.cos(.16),ny=Math.sin(.16);const setP=(pl,s,x)=>{pl.normal.set(nx*s,-ny*s*(stage.scale.y),0);pl.constant=-s*nx*x;};
    window.__setClip=()=>{if(phase){setP(solidClip,-1,edge);setP(wireClip,1,edge);}else{setP(solidClip,1,edge);setP(wireClip,-1,edge);}};
    const inR=edge>XL-.3&&edge<XR+.1;sheet.visible=inR;sheet.position.set(edge+Math.tan(.16)*2.1,2.1,D/2+.2);sheet.rotation.z=-.16;sheet.material.color.copy(X2C(edge)).lerp(new T.Color('#fff'),.75);
    const sig=phase?fw:-99;
    nodes.flat().forEach(n=>{const d=(sig-n.x);const on=phase?(d>0?.34+.95*Math.exp(-d*.75):.10):(un>n.x?.10:.34);n.v=on;n.m.material.color.copy(n.c).lerp(new T.Color('#fff'),Math.min(.8,on*.55)).multiplyScalar(.35+on*.95);});
    halos.forEach(h=>{const v=h.n.v;h.s.scale.setScalar(.35+v*1.35);h.s.material.opacity=.12+v*.55;});
    pulses.forEach(q=>{const a=q.e.a,b=q.e.b,span=b.x-a.x;let s=phase?(sig-a.x-q.o*1.2)/span:-1;if(s<0||s>1)s=-1;if(s<0){const z=((u/LEN*3+q.o*4+a.x*.13)%1+1)%1;s=(!phase&&un<a.x)||(phase&&sig>b.x+.5)?z:-1;q.s.scale.setScalar(.15);q.s.material.opacity=.55*Math.sin(Math.max(0,z)*Math.PI);}else{q.s.scale.setScalar(.36);q.s.material.opacity=1;}q.s.visible=s>=0;if(s>=0)q.s.position.copy(a.m.position).lerp(b.m.position,s);});
    letters.forEach(L=>{const d=sig-L.cx;const fl=phase&&d>0?Math.exp(-d*.55)*1.0:0;L.neon.color.copy(L.nc).lerp(new T.Color('#fff'),fl*.6).multiplyScalar(.92+fl*.6);});
    renderer.clear();stage.scale.y=-1;__setClip();floor.visible=false;bd.visible=true;renderer.render(scene,camera);
    stage.scale.y=1;__setClip();floor.visible=true;bd.visible=false;renderer.clearDepth();renderer.render(scene,camera);bd.visible=true;};
  return TW;
};

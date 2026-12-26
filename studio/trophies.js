// Award cabinet: physically based metal lit by an HDR studio, black lacquer plinths, engraved plates, mirror floor.
window.setupCabinet=async function(){
  const T=window.THREE,W=innerWidth,H=innerHeight;
  try{const ff=new FontFace('Lilita','url(lib/lilita-one.ttf)');document.fonts.add(await ff.load());}catch(e){}
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(W,H);document.body.appendChild(renderer.domElement);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap??T.PCFShadowMap;renderer.localClippingEnabled=true;
  let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,W/H,.1,100);
  // ---- HDR studio: strip lights and flags; this is what the metal actually reflects
  const es=new T.Scene();const box=(w,h,x,y,z,r,g,b)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);m.lookAt(0,1,0);es.add(m);};
  {const c=document.createElement('canvas');c.width=16;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5c6680');g.addColorStop(.30,'#4a4a58');g.addColorStop(.49,'#a88458');g.addColorStop(.53,'#6b4a26');g.addColorStop(.75,'#3a2714');g.addColorStop(1,'#4a321a');x.fillStyle=g;x.fillRect(0,0,16,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;es.add(new T.Mesh(new T.SphereGeometry(30,32,20),new T.MeshBasicMaterial({map:t,side:T.BackSide})));}
  box(3.2,12,-13,5,7,26,22,17);box(1.2,13,-8.5,5,12,14,12,10);box(2.4,12,13,5,6,15,18,26);box(.8,12,8,5,13,20,17,13);box(12,4,0,15,3,16,15,13);box(9,5.5,1.5,7.5,16,2.6,2.35,1.95);box(7,4.5,3.4,.4,17,2.3,1.95,1.4);box(2.2,8,-3.6,5,17,5.2,4.6,3.7);
  box(2,9,-9,4,-13,8,11,20);box(2,9,10,4,-13,20,12,6);box(18,3,0,-10,8,1.0,.6,.3);
  const pm=new T.PMREMGenerator(renderer);const env=pm.fromScene(es,0,.1,100,{size:512}).texture;scene.environment=env;scene.environmentIntensity=.95;
  const P=(c,o={})=>new T.MeshPhysicalMaterial(Object.assign({color:c,metalness:0,roughness:.3},o));
  const gold=P(0xffc44e,{metalness:1,roughness:.13}),goldS=P(0xf0a02a,{metalness:1,roughness:.34}),goldD=P(0xb8741a,{metalness:1,roughness:.28}),chrome=P(0xdfe6ee,{metalness:1,roughness:.08}),steel=P(0x9fb4c9,{metalness:1,roughness:.2}),
    lac=P(0x07080b,{roughness:.16,clearcoat:1,clearcoatRoughness:.04}),red=P(0xb00d0d,{roughness:.22,clearcoat:1,clearcoatRoughness:.05,metalness:.35}),blue=P(0x0b4fa8,{roughness:.2,clearcoat:1,clearcoatRoughness:.05,metalness:.4}),
    glow=new T.MeshBasicMaterial({color:0x9ff0ff,toneMapped:false});
  const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  const V2=a=>a.map(p=>new T.Vector2(...p));
  const lathe=(p,seg=96,smooth=0)=>new T.LatheGeometry(smooth?new T.SplineCurve(V2(p)).getPoints(smooth):V2(p),seg);
  const rrect=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;};
  // ---- engraved plate: brushed brass, text cut in with a bump map
  function plate(lines,w,h){const k=420,c=document.createElement('canvas'),b=document.createElement('canvas');c.width=b.width=w*k;c.height=b.height=h*k;const x=c.getContext('2d'),y=b.getContext('2d');
    const g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'#ffd98a');g.addColorStop(.5,'#f3b94c');g.addColorStop(1,'#dc9a30');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);y.fillStyle='#bbb';y.fillRect(0,0,c.width,c.height);
    for(let i=0;i<2600;i++){const v=rnd();x.fillStyle=v>.5?'rgba(255,240,200,.028)':'rgba(120,70,10,.028)';x.fillRect(0,rnd()*c.height,c.width,1);y.fillStyle=v>.5?'rgba(255,255,255,.02)':'rgba(0,0,0,.02)';y.fillRect(0,rnd()*c.height,c.width,1);}
    x.strokeStyle='#5d3606';x.lineWidth=5;x.beginPath();x.roundRect(16,16,c.width-32,c.height-32,18);x.stroke();y.strokeStyle='#333';y.lineWidth=6;y.beginPath();y.roundRect(16,16,c.width-32,c.height-32,18);y.stroke();
    const tot=lines.reduce((a,l)=>a+l[1]*1.08,0);let Y=(c.height-tot)/2;for(const [t,s] of lines){for(const [q,col] of [[x,'#2c1602'],[y,'#000']]){q.font=`${s}px Lilita`;q.textAlign='center';q.textBaseline='middle';if(q===x){q.fillStyle='rgba(255,244,210,.75)';q.fillText(t,c.width/2,Y+s*.56+3);}q.fillStyle=col;q.fillText(t,c.width/2,Y+s*.56);}Y+=s*1.08;}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const bt=new T.CanvasTexture(b);bt.anisotropy=8;return P(0xffffff,{map:t,bumpMap:bt,bumpScale:2.2,metalness:.72,roughness:.36});}
  const spin=[];const stage=new T.Group();scene.add(stage);
  function award(x,z,s,w,lines,make){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);stage.add(g);const h=.92,d=1.35;
    const body=new T.ExtrudeGeometry([rrect(w,h,.07)],{depth:d-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:6,curveSegments:8});body.translate(0,h/2+.05,-(d-.12)/2);add(g,body,lac);
    const foot=new T.ExtrudeGeometry([rrect(w+.22,.13,.05)],{depth:d+.12,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:4});foot.translate(0,.09,-(d+.12)/2);add(g,foot,lac);
    const rim=new T.ExtrudeGeometry([rrect(w+.04,.035,.015)],{depth:d-.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3});rim.translate(0,.205,-(d-.02)/2);add(g,rim,gold);
    const ps=rrect(w-.22,h-.30,.05),pg=new T.ExtrudeGeometry([ps],{depth:.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3});add(g,pg,goldD,0,h/2+.11,d/2+.005);
    const pm=add(g,new T.PlaneGeometry(w-.24,h-.32),plate(lines,w-.24,h-.32),0,h/2+.11,d/2+.042);pm.castShadow=false;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const q=add(g,new T.SphereGeometry(.022,12,8),goldD,a*(w/2-.165),h/2+.11+b*(h/2-.205),d/2+.044);q.scale.z=.5;});
    const r=new T.Group();r.position.y=h+.10;g.add(r);make(r);spin.push(r);return g;}
  const foot=(r,R=.5)=>add(r,lathe([[.001,0],[R,0],[R+.02,.03],[R,.075],[R*.92,.09],[R*.90,.13],[R*.93,.16],[R*.88,.19],[R*.62,.25],[R*.42,.33],[.001,.33]],96),gold);
  // 1. the cup
  const cup=r=>{foot(r,.52);
    add(r,lathe([[.20,.30],[.12,.42],[.085,.55],[.10,.62],[.17,.66],[.19,.70],[.17,.745],[.10,.78],[.085,.85],[.12,.96],[.24,1.06]],96,60),gold);
    const sh=[[.22,1.05],[.42,1.14],[.60,1.33],[.70,1.60],[.735,1.92],[.76,2.12],[.80,2.20]];const cu=new T.SplineCurve(V2(sh));const g=new T.LatheGeometry(cu.getPoints(70),192);
    {const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);const w=Math.max(0,1-Math.abs((y-1.22)/.22))**.6;const f=1+w*.045*Math.abs(Math.cos(a*12))-w*.02;p.setXYZ(i,x*f,y,z*f);}g.computeVertexNormals();}add(r,g,gold);
    add(r,new T.TorusGeometry(.80,.032,18,120),gold,0,2.20,0).rotation.x=Math.PI/2;add(r,new T.TorusGeometry(.705,.02,14,120),goldS,0,1.60,0).rotation.x=Math.PI/2;add(r,new T.TorusGeometry(.722,.012,12,120),goldS,0,1.68,0).rotation.x=Math.PI/2;
    // lid and star finial
    add(r,lathe([[.79,2.215],[.72,2.29],[.52,2.40],[.30,2.47],[.14,2.51],[.09,2.56],[.12,2.61],[.07,2.66],[.001,2.68]],96,60),gold);
    const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,q=i%2?.105:.25;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}s.closePath();const sg=new T.ExtrudeGeometry([s],{depth:.05,bevelEnabled:true,bevelThickness:.045,bevelSize:.03,bevelSegments:3});sg.translate(0,0,-.025);add(r,sg,gold,0,2.88,0);
    [-1,1].forEach(k=>{const c=new T.CatmullRomCurve3([[.70,1.98],[.92,2.10],[1.16,2.02],[1.24,1.76],[1.10,1.48],[.86,1.30],[.66,1.30],[.62,1.42]].map(a=>new T.Vector3(a[0]*k,a[1],0)));add(r,new T.TubeGeometry(c,90,.058,18),gold);
      add(r,new T.SphereGeometry(.085,24,18),gold,.62*k,1.44,0);const c2=new T.CatmullRomCurve3([[1.10,2.06],[1.22,2.20],[1.35,2.17],[1.34,2.05],[1.26,2.06]].map(a=>new T.Vector3(a[0]*k,a[1],0)));add(r,new T.TubeGeometry(c2,40,.034,12),gold);});
    // laurel in relief, front and back
    [0,Math.PI].forEach(f=>{const G=new T.Group();G.rotation.y=f;r.add(G);[-1,1].forEach(k=>{for(let i=0;i<8;i++){const a=-1.25+i*.33,x=Math.cos(a)*.235*k,y=1.90+Math.sin(a)*.235;const R=.735;const l=add(G,new T.SphereGeometry(1,14,10),goldS,x,y-.02,Math.sqrt(R*R-x*x)+.012);l.scale.set(.026,.064,.02);l.rotation.z=(a+ .25)*k+(k<0?0:0)+(k>0?0:Math.PI);l.rotation.y=x*1.35;l.castShadow=false;}});
      const st=new T.ExtrudeGeometry([s],{depth:.02,bevelEnabled:true,bevelThickness:.02,bevelSize:.012,bevelSegments:2});const q=add(G,st,goldS,0,1.89,.728);q.scale.setScalar(.55);q.castShadow=false;});};
  // 2. the network
  const net=r=>{foot(r,.50);add(r,lathe([[.20,.30],[.13,.46],[.075,.66],[.065,.84],[.10,.93],[.16,.97],[.17,1.01],[.12,1.05],[.07,1.08],[.06,1.16]],96,60),gold);
    const c=new T.Group();c.position.y=1.98;r.add(c);const R=.86,ico=new T.IcosahedronGeometry(R,1),pos=ico.attributes.position,V=[];for(let i=0;i<pos.count;i++){const v=new T.Vector3().fromBufferAttribute(pos,i);if(!V.some(q=>q.distanceTo(v)<.01))V.push(v);}
    const up=new T.Vector3(0,1,0),L=new T.IcosahedronGeometry(R*.52,0).attributes.position,I=[];for(let i=0;i<L.count;i++){const v=new T.Vector3().fromBufferAttribute(L,i);if(!I.some(q=>q.distanceTo(v)<.01))I.push(v);}
    const rod=(a,b,q,m)=>{const d=a.distanceTo(b),e=add(c,new T.CylinderGeometry(q,q,d,12),m);e.position.copy(a).lerp(b,.5);e.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());};
    V.forEach(v=>{const big=I.some(q=>q.clone().normalize().distanceTo(v.clone().normalize())<.05);add(c,new T.SphereGeometry(big?.105:.075,28,20),big?chrome:gold,v.x,v.y,v.z);});
    for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)if(V[i].distanceTo(V[j])<.56)rod(V[i],V[j],.021,gold);
    I.forEach(v=>{add(c,new T.SphereGeometry(.052,20,14),gold,v.x,v.y,v.z);rod(v,v.clone().multiplyScalar(1.9),.012,goldS);rod(v,v.clone().multiplyScalar(.45),.012,goldS);});
    const core=add(c,new T.IcosahedronGeometry(.16,4),glow);core.castShadow=false;core.receiveShadow=false;{const q=document.createElement('canvas');q.width=q.height=256;const x=q.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,126);g.addColorStop(0,'rgba(225,252,255,1)');g.addColorStop(.22,'rgba(120,225,255,.85)');g.addColorStop(.5,'rgba(40,150,255,.28)');g.addColorStop(1,'rgba(0,60,200,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const tx=new T.CanvasTexture(q);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));sp.scale.setScalar(1.35);c.add(sp);}
    const pl=new T.PointLight(0x4fc8ff,10,4.5,1.8);c.add(pl);r.userData.pl=pl;};
  // 3. the shark fin
  const shark=r=>{foot(r,.52);
    {const N=150,M=26,p=[],id=[];for(let j=0;j<=M;j++){const q=j/M,rad=.28+q*.62;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;const w=.052*Math.sin(a*8+q*7)*q+.10*Math.exp(-(((q-.86)/.12)**2))+.05*Math.sin(q*13)*(1-q*.4);p.push(Math.cos(a)*rad,.40+w+q*q*.10,Math.sin(a)*rad);}}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;id.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();const bm=blue.clone();bm.side=T.DoubleSide;add(r,g,bm);add(r,lathe([[.30,.26],[.52,.30],[.78,.38],[.91,.50],[.93,.53],[.90,.545]],96,30),chrome);}
    // a water column carries the leap
    {const g=lathe([[.50,.42],[.34,.52],[.22,.70],[.165,.92],[.17,1.12],[.20,1.24]],72,50),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=1+.13*Math.sin(a*6+y*7);p.setXYZ(i,x*f-.06,y,z*f);}g.computeVertexNormals();const m=blue.clone();m.side=T.DoubleSide;add(r,g,m);
     for(let i=0;i<11;i++){const a=i/11*6.283,R=.40+.22*((i*7)%5)/5,h=.62+.30*((i*3)%4)/4;const q=add(r,new T.SphereGeometry(.028+.018*(i%3),16,12),i%2?chrome:blue,Math.cos(a)*R,h,Math.sin(a)*R);q.scale.y=1.35;}}
    // the shark: lofted body on a leaping spine
    const S=new T.CatmullRomCurve3([[-.98,.92],[-.66,1.16],[-.20,1.46],[.30,1.55],[.70,1.40],[1.02,1.10]].map(a=>new T.Vector3(a[0],a[1],0)),false,'centripetal');
    const RU=[[0,.040],[.10,.062],[.25,.150],[.42,.250],[.58,.300],[.72,.285],[.84,.215],[.93,.130],[.98,.060],[1,.004]];const rad=u=>{let i=0;while(i<RU.length-2&&u>RU[i+1][0])i++;const a=RU[i],b=RU[i+1],t=(u-a[0])/(b[0]-a[0]),k=t*t*(3-2*t);return a[1]+(b[1]-a[1])*(t*.55+k*.45);};
    const at=u=>{const p=S.getPoint(u),t=S.getTangent(u);return{p,t,n:new T.Vector3(-t.y,t.x,0)};};const sk=chrome.clone();sk.side=T.DoubleSide;sk.color.set(0xc9d8e8);sk.roughness=.13;
    {const A=90,B=40,p=[],id=[];for(let j=0;j<=A;j++){const u=j/A,{p:c,n}=at(u);const q=rad(u);for(let i=0;i<=B;i++){const a=i/B*Math.PI*2,y=Math.sin(a)*q*(Math.sin(a)<0?.88:1),z=Math.cos(a)*q*.80;p.push(c.x+n.x*y,c.y+n.y*y,z);}}for(let j=0;j<A;j++)for(let i=0;i<B;i++){const a=j*(B+1)+i;id.push(a,a+B+1,a+1,a+1,a+B+1,a+B+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();add(r,g,sk);}
    const fin=(pts,d=.012)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i+=3)s.bezierCurveTo(...pts[i],...pts[i+1],...pts[i+2]);s.closePath();const g=new T.ExtrudeGeometry([s],{depth:d,bevelEnabled:true,bevelThickness:.022,bevelSize:.014,bevelSegments:4,curveSegments:18});g.translate(0,0,-d/2);return g;};
    const put=(g,u,off,roll)=>{const {p,t,n}=at(u);const G=new T.Group();G.position.copy(p);G.rotation.z=Math.atan2(t.y,t.x);r.add(G);const k=new T.Group();k.rotation.x=roll;G.add(k);const m=add(k,g,sk,0,off,0);return m;};
    put(fin([[.22,-.05],[.10,.18],[-.06,.36],[-.26,.44],[-.20,.30],[-.20,.12],[-.14,-.05]]),.52,.27,0);
    [1,-1].forEach(k=>put(fin([[.15,-.04],[.06,.20],[-.08,.42],[-.30,.56],[-.26,.36],[-.20,.14],[-.15,-.04]]),.70,.19,k*2.05));
    put(fin([[.08,-.02],[.02,.08],[-.04,.13],[-.12,.16],[-.10,.10],[-.09,.04],[-.08,-.02]]),.20,.10,0);
    {const {p,t}=at(0);const G=new T.Group();G.position.copy(p);G.rotation.z=Math.atan2(t.y,t.x);r.add(G);add(G,fin([[.10,.03],[-.04,.12],[-.16,.34],[-.36,.52],[-.28,.30],[-.20,.12],[-.17,0],[-.19,-.10],[-.22,-.22],[-.30,-.34],[-.14,-.26],[-.02,-.10],[.10,-.03]]),sk);}
    [1,-1].forEach(k=>{const {p,n}=at(.885);const q=rad(.885);add(r,new T.SphereGeometry(.026,16,12),lac,p.x+n.x*q*.35,p.y+n.y*q*.35,k*q*.755);for(let i=0;i<4;i++){const u=.755+i*.018,{p:c,n:m,t}=at(u),w=rad(u);const gl=add(r,new T.CapsuleGeometry(.006,.09,4,8),lac,c.x+m.x*w*.05,c.y+m.y*w*.05,k*w*.80);gl.rotation.z=Math.atan2(t.y,t.x)-.25;}});};
  // 4. the rocket
  const rocket=r=>{foot(r,.50);add(r,lathe([[.34,.26],[.20,.36],[.115,.52],[.075,.72],[.085,.92],[.14,1.06],[.19,1.14],[.001,1.15]],96,60),gold);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2,c=new T.CatmullRomCurve3([[.36,.27],[.235,.42],[.155,.62],[.15,.84],[.22,1.02]].map(q=>new T.Vector3(Math.cos(a)*q[0],q[1],Math.sin(a)*q[0])));add(r,new T.TubeGeometry(c,30,.022,10),goldS);}
    const c=new T.Group();c.position.y=1.10;r.add(c);add(c,lathe([[.15,.0],[.19,.03],[.17,.09],[.24,.12],[.31,.38],[.335,.66],[.31,.96],[.235,1.24]],96,60),chrome);add(c,lathe([[.237,1.235],[.16,1.44],[.075,1.62],[.028,1.74],[.012,1.86],[.001,1.87]],96,50),red);
    [.30,1.20].forEach((y,i)=>{add(c,new T.TorusGeometry(i?.252:.298,.016,12,96),gold,0,y,0).rotation.x=Math.PI/2;});
    [0,Math.PI].forEach(f=>{const g=new T.Group();g.rotation.y=f;c.add(g);add(g,new T.TorusGeometry(.105,.026,16,48),gold,0,.80,.327);const q=add(g,new T.SphereGeometry(.10,28,20),blue,0,.80,.30);q.scale.z=.55;});
    for(let i=0;i<4;i++){const s=new T.Shape();s.moveTo(0,.56);s.bezierCurveTo(.20,.44,.36,.26,.38,-.10);s.bezierCurveTo(.30,.02,.16,.08,0,.10);s.closePath();const g=new T.ExtrudeGeometry([s],{depth:.03,bevelEnabled:true,bevelThickness:.022,bevelSize:.02,bevelSegments:4,curveSegments:20});g.translate(.25,0,-.015);const k=new T.Group();k.rotation.y=i/4*Math.PI*2+Math.PI/4;c.add(k);add(k,g,red);}};
  award(-4.55,.55,.90,2.05,[['Pull Shark',112],['×2 on GitHub',84]],shark);
  award(-1.62,-.1,1.10,2.40,[['Google Student',112],['Ambassador 2026',101]],cup);
  award(1.62,-.1,1.10,2.40,[['Major in AI',124],['IIT Ropar',98]],net);
  award(4.55,.55,.90,2.05,[['YOLO',122],['on GitHub',84]],rocket);
  // ---- lights that cast shadows
  const key=new T.SpotLight(0xffe9c8,420,40,.42,.8,1.9);key.position.set(-5,11,9);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;scene.add(key,key.target);
  const rim=new T.SpotLight(0x7fb0ff,300,40,.5,.8,1.9);rim.position.set(7,8,-8);rim.target.position.set(0,1.5,0);scene.add(rim,rim.target);
  // ---- backdrop: warm halo behind each award, velvet falloff
  {const c=document.createElement('canvas');c.width=2048;c.height=900;const x=c.getContext('2d');x.fillStyle='#07080f';x.fillRect(0,0,2048,900);const h=(X,Y,r,col)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,2048,900);};
    h(1024,470,900,'rgba(30,44,96,.95)');h(760,470,360,'rgba(214,128,38,.50)');h(1288,470,360,'rgba(60,150,220,.42)');h(330,540,300,'rgba(70,120,190,.32)');h(1718,540,300,'rgba(190,60,40,.30)');
    for(let i=0;i<9;i++){const X=1024+(i-4)*250;const g=x.createLinearGradient(X-90,0,X+90,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.20)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-90,0,180,900);}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(24,10.5),new T.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(0,3.4,-5.5);scene.add(m);window.__bd=m;}
  // ---- mirror floor: second pass of the stage, flipped, under a dark glossy sheet
  const fm=new T.ShaderMaterial({transparent:true,uniforms:{},vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying vec3 p;void main(){float d=length(vec2(p.x*.16,(p.z-.4)*.30));vec3 c=mix(vec3(.030,.036,.066),vec3(.010,.011,.020),clamp(d,0.,1.));gl_FragColor=vec4(c,.70+.16*clamp(d,0.,1.));}'});
  const floor=new T.Mesh(new T.PlaneGeometry(40,20),fm);floor.rotation.x=-Math.PI/2;floor.renderOrder=2;scene.add(floor);
  const sc=new T.Mesh(new T.PlaneGeometry(40,20),new T.ShadowMaterial({opacity:.55}));sc.rotation.x=-Math.PI/2;sc.position.y=.002;sc.receiveShadow=true;sc.renderOrder=3;scene.add(sc);
  // glints
  const gc=document.createElement('canvas');gc.width=gc.height=128;{const x=gc.getContext('2d');x.translate(64,64);const g=x.createRadialGradient(0,0,0,0,0,26);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,230,170,0)');x.fillStyle=g;x.fillRect(-64,-64,128,128);for(let i=0;i<2;i++){x.rotate(Math.PI/2);const l=x.createLinearGradient(-62,0,62,0);l.addColorStop(0,'rgba(255,240,200,0)');l.addColorStop(.5,'rgba(255,255,255,1)');l.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=l;x.beginPath();x.moveTo(-62,0);x.lineTo(0,-3);x.lineTo(62,0);x.lineTo(0,3);x.fill();}}
  const gt=new T.CanvasTexture(gc);const gl=[[-2.49,3.55,.1,.5],[-1.62,4.44,.1,2.3],[-.76,3.55,.1,4.0],[1.62,4.22,.1,3.1],[2.55,3.35,.2,5.2],[4.55,3.62,.6,1.4],[-4.30,2.42,.6,4.7]].map(([x,y,z,t])=>{const m=new T.Sprite(new T.SpriteMaterial({map:gt,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));m.position.set(x,y,z);m.renderOrder=9;scene.add(m);return{m,t};});
  camera.position.set(0,2.75,15.2);camera.lookAt(0,1.92,0);
  const D=6;const mir=new T.Matrix4().makeScale(1,-1,1);
  renderer.autoClear=false;
  window.renderAt=function(t){const u=((t%D)+D)%D,ph=u/D*Math.PI*2;
    spin[0].rotation.y=-.05+.75*Math.sin(ph);spin[1].rotation.y=u/D*Math.PI;spin[2].rotation.y=-u/D*Math.PI+.4;spin[3].rotation.y=u/D*Math.PI+.35;
    if(spin[2].userData.pl)spin[2].userData.pl.intensity=8+3*Math.sin(ph*3);
    gl.forEach(g=>{const d=((u-g.t+D)%D);const k=d<.7?Math.sin(d/.7*Math.PI):0;g.m.scale.setScalar(.001+k*.75);g.m.material.opacity=k;g.m.material.rotation=d*.5;});
    renderer.clear();
    // reflection
    stage.scale.y=-1;floor.visible=sc.visible=false;gl.forEach(g=>g.m.visible=false);window.__bd.visible=true;renderer.shadowMap.autoUpdate=false;const cs=key.castShadow;key.castShadow=false;renderer.render(scene,camera);key.castShadow=cs;
    stage.scale.y=1;floor.visible=sc.visible=true;gl.forEach(g=>g.m.visible=true);window.__bd.visible=false;renderer.shadowMap.autoUpdate=true;
    // floor sheet first, then the awards on top
    renderer.clearDepth();renderer.render(scene,camera);window.__bd.visible=true;
  };
  return 'ok';
};

// Film set built inside the Wheatbelt Meadow scene: giant 3D KRISH, hero as the dot of the i.
window.setupFilm=async function(){
  const S=window.__S,T=window.THREE,{scene,camera,renderer,hero,heightAt,POND}=S;
  let sd=77;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const pathX=z=>Math.sin(z*.045)*7+Math.sin(z*.0135)*4;
  renderer.setPixelRatio(1);
  // ---- light
  S.SUN_DIR.set(-.60,.55,.60).normalize();const sun=S.sun;sun.position.copy(S.SUN_DIR).multiplyScalar(70);sun.position.x+=3;sun.target.position.set(3,0,-2);sun.intensity=2.7;sun.color.set(0xffe6bd);S.hemi.intensity=1.0;S.hemi.color.set(0xbfe0ff);S.hemi.groundColor.set(0xa9803f);
  sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-20,right:20,top:16,bottom:-16});sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=3;sun.shadow.normalBias=.03;
  renderer.toneMappingExposure=1.06;scene.fog.near=60;scene.fog.far=230;scene.fog.color.set(0xd9e6ea);
  // ---- env for glossy reflections
  const es=new T.Scene();{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#4f9be6');g.addColorStop(.46,'#dff0ff');g.addColorStop(.5,'#ffe3b0');g.addColorStop(.54,'#c69b55');g.addColorStop(1,'#6d4f25');x.fillStyle=g;x.fillRect(0,0,512,256);x.fillStyle='#fff';x.fillRect(60,30,110,46);x.fillRect(300,22,60,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;es.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({map:t,side:T.BackSide,color:new T.Color(1.5,1.5,1.5)})));}
  const env=new T.PMREMGenerator(renderer).fromScene(es,.02).texture;
  // ---- old set dressing we replace or retune
  let oldLeaves=null,grass=null,terrain=null;
  scene.traverse(o=>{const m=o.material;if(!o.isMesh)return;
    if(m.uniforms&&m.uniforms.uZenith){window.__sky=o;m.uniforms.uZenith={value:new T.Color().setRGB(.10,.44,.88)};m.uniforms.uHorizon={value:new T.Color().setRGB(.86,.95,1.0)};m.needsUpdate=true;}
    if(m.uniforms&&m.uniforms.uTip){grass=o;}
    if(o.isInstancedMesh&&m.alphaTest>.3&&(!oldLeaves||o.count>oldLeaves.count))oldLeaves=o;
    if(m.vertexColors&&o.receiveShadow&&o.geometry.attributes.position.count>15000)terrain=o;
    if(m.uniforms&&m.uniforms.uDeep){m.uniforms.uDeep.value.setRGB(.03,.36,.52);m.uniforms.uShallow.value.setRGB(.25,.72,.78);m.uniforms.uSky.value.setRGB(.62,.85,1);}
    if(o.geometry.type==='PlaneGeometry'&&Math.hypot(o.position.x-hero.x,o.position.z-hero.z)<.01)o.visible=false;});
  const gu=grass.material.uniforms;gu.uRoot.value.setRGB(.42,.29,.10);gu.uTip.value.setRGB(1,.84,.44);gu.uTipDry.value.setRGB(.96,.68,.24);gu.uTipPale.value.setRGB(1,.93,.72);gu.uTipGreen.value.setRGB(.62,.72,.26);gu.uFogColor={value:new T.Color().setRGB(.85,.92,.93)};
  hero.group.visible=false;
  // ground detail
  {const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#e9e3d6';x.fillRect(0,0,512,512);for(let i=0;i<5200;i++){const v=200+rnd()*70|0;x.fillStyle=`rgba(${v},${v-8},${v-26},${.25+rnd()*.4})`;const r=1+rnd()*3.4;x.beginPath();x.ellipse(rnd()*512,rnd()*512,r*1.5,r,rnd()*3,0,7);x.fill();}for(let i=0;i<500;i++){x.fillStyle=`rgba(105,78,40,${.18+rnd()*.25})`;x.beginPath();x.arc(rnd()*512,rnd()*512,1+rnd()*2.2,0,7);x.fill();}
   const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(30,30);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;terrain.material.map=t;terrain.material.color.setRGB(1.25,1.2,1.08);terrain.material.needsUpdate=true;}
  // ---- crowns: same leaf positions the trees grew, re-skinned as small cards with crown-shaped normals
  {const P=[];const m=new T.Matrix4(),v=new T.Vector3(),col=new T.Color();const spots=[[-17,-21],[-22,-13],[-12,-28],[15,17],[-25,17],[30,-26],[6,29],[-6,-17],[27,22]];const by=spots.map(()=>[]);
   for(let i=0;i<oldLeaves.count;i++){oldLeaves.getMatrixAt(i,m);v.setFromMatrixPosition(m);let b=0,bd=1e9;spots.forEach((s,j)=>{const d=(s[0]-v.x)**2+(s[1]-v.z)**2;if(d<bd){bd=d;b=j;}});oldLeaves.getColorAt(i,col);by[b].push([v.x,v.y,v.z,col.r,col.g,col.b]);}
   oldLeaves.visible=false;
   const pos=[],nor=[],uv=[],clr=[],idx=[];const q=new T.Quaternion(),e=new T.Euler(),a=new T.Vector3(),n=new T.Vector3();
   by.forEach((L,ti)=>{if(!L.length||spots[ti][1]>5)return;let cx=0,cy=0,cz=0,ym=1e9,yM=-1e9;L.forEach(l=>{cx+=l[0];cy+=l[1];cz+=l[2];ym=Math.min(ym,l[1]);yM=Math.max(yM,l[1]);});cx/=L.length;cy/=L.length;cz/=L.length;
     const autumn=L[0][3]>L[0][4];const N=Math.min(5200,Math.max(3200,L.length*5));
     for(let i=0;i<N;i++){const l=L[(rnd()*L.length)|0];const x=l[0]+(rnd()-.5)*1.5,y=l[1]+(rnd()-.5)*1.3,z=l[2]+(rnd()-.5)*1.5;n.set(x-cx,(y-cy)*1.15+.7,z-cz).normalize();
       e.set(rnd()*6.3,rnd()*6.3,rnd()*6.3);q.setFromEuler(e);const s=.36+rnd()*.30;const k=pos.length/3;
       [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,w])=>{a.set(u*s,w*s,0).applyQuaternion(q);pos.push(x+a.x,y+a.y,z+a.z);nor.push(n.x,n.y,n.z);uv.push((u+1)/2,(w+1)/2);});
       idx.push(k,k+1,k+2,k,k+2,k+3);const h=(y-ym)/(yM-ym+.01),j=.82+rnd()*.36,d=(.62+.50*h)*j;const c=autumn?[1.0*d,.62*d,.14*d]:[(.34+.20*h)*d,(.74+.1*h)*d,.20*d];for(let r=0;r<4;r++)clr.push(...c);}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(clr,3));g.setIndex(idx);
   const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<7;i++){x.save();x.translate(64,64);x.rotate(i/7*6.28);x.fillStyle=['#fff','#e6e6e6','#f4f4f4'][i%3];x.beginPath();x.moveTo(0,-4);x.bezierCurveTo(22,-20,18,-46,0,-62);x.bezierCurveTo(-18,-46,-22,-20,0,-4);x.fill();x.restore();}
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const mat=new T.MeshLambertMaterial({map:t,alphaTest:.5,side:T.DoubleSide,vertexColors:true});
   // same normal on both faces, so crowns shade as soft volumes
   mat.onBeforeCompile=s=>{s.uniforms.uTime=S.uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float ph=position.x*.6+position.z*.8;transformed.x+=sin(uTime*1.4+ph)*.07;transformed.y+=cos(uTime*1.7+ph*1.3)*.035;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};
   const me=new T.Mesh(g,mat);me.frustumCulled=false;me.userData.leaf=1;scene.add(me);}
  // ---- hazy ridges
  [[-82,13,0x9cc0a4,.021,3],[-105,21,0x9dc3d2,.016,9]].forEach(([z,h,c,f,o])=>{const s=new T.Shape();s.moveTo(-170,-12);for(let x=-170;x<=170;x+=3)s.lineTo(x,h*(.42+.3*Math.sin(x*f+o)+.2*Math.sin(x*f*2.7+o*2)+.08*Math.sin(x*f*6.1)));s.lineTo(170,-12);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:c,fog:false,toneMapped:false}));m.position.z=z;scene.add(m);});
  // ---- cumulus
  S.clouds.forEach(c=>c.sp.visible=false);const clouds=[];
  function cumulus(){const c=document.createElement('canvas');c.width=768;c.height=384;const x=c.getContext('2d');const b=[];const n=9+rnd()*5|0;for(let i=0;i<n;i++){const u=(i+.5)/n,e=Math.sin(u*Math.PI);b.push([110+u*548+(rnd()-.5)*30,262-e*(50+rnd()*85),42+e*(40+rnd()*42)]);}for(let i=0;i<12;i++)b.push([140+i*44,268,50+rnd()*10]);
    const blob=(dx,dy,k,col,soft)=>b.forEach(([X,Y,r])=>{const g=x.createRadialGradient(X+dx,Y+dy,r*k*soft,X+dx,Y+dy,r*k);g.addColorStop(0,col+',1)');g.addColorStop(1,col+',0)');x.fillStyle=g;x.beginPath();x.arc(X+dx,Y+dy,r*k,0,7);x.fill();});
    blob(0,0,1.0,'rgba(188,208,232',.86);x.globalCompositeOperation='source-atop';blob(-6,-12,.92,'rgba(232,240,250',.55);blob(-13,-24,.78,'rgba(255,255,255',.45);x.globalCompositeOperation='destination-out';const g=x.createLinearGradient(0,285,0,335);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,285,768,99);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
  [[-88,30,64],[-34,44,50],[22,32,46],[58,47,58],[98,27,66],[-128,48,56],[140,46,50]].forEach(([x,y,w],i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,w/2),new T.MeshBasicMaterial({map:cumulus(),transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.position.set(x,y,-150-i);m.userData.sprite=1;scene.add(m);clouds.push({m,x,v:1.0+(i%3)*.35});});
  // ---- viaduct and train
  const VZ=-36,DY=6.4;{
    const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#b98f63';x.fillRect(0,0,512,256);for(let r=0;r<8;r++)for(let k=0;k<9;k++){const v=(rnd()-.5)*36;x.fillStyle=`rgb(${196+v|0},${156+v|0},${112+v|0})`;x.fillRect(k*64-(r%2)*32+2,r*32+2,60,28);}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.22,.44);t.colorSpace=T.SRGBColorSpace;
    const st=new T.MeshStandardMaterial({map:t,roughness:.9}),cap=new T.MeshStandardMaterial({color:0xd9b98d,roughness:.85});const sp=8.4;
    for(let i=-9;i<=9;i++){const s=new T.Shape();s.moveTo(0,-9);s.lineTo(1.7,-9);s.lineTo(1.7,DY-3.9);s.absarc(1.7+(sp-1.7)/2,DY-3.9,(sp-1.7)/2,Math.PI,0,true);s.lineTo(sp,DY-3.9);s.lineTo(sp,DY);s.lineTo(0,DY);s.lineTo(0,-9);const g=new T.ExtrudeGeometry([s],{depth:3.4,bevelEnabled:false,curveSegments:14});const m=new T.Mesh(g,st);m.position.set(i*sp,0,VZ-1.7);scene.add(m);}
    const mk=(w,h,d,y,z,mt)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mt);m.position.set(4,y,z);scene.add(m);};mk(170,.38,4.2,DY+.1,VZ,cap);mk(170,.5,.3,DY+.45,VZ+1.95,cap);
    const pole=new T.MeshStandardMaterial({color:0x5c6670,roughness:.5});for(let i=-7;i<=7;i++){const p=new T.Mesh(new T.CylinderGeometry(.09,.11,5.6,8),pole);p.position.set(i*12+3,DY+2.9,VZ-1.75);scene.add(p);const a=new T.Mesh(new T.BoxGeometry(.09,.09,2.1),pole);a.position.set(i*12+3,DY+5.35,VZ-.8);scene.add(a);}
    const w=new T.Mesh(new T.BoxGeometry(170,.05,.05),pole);w.position.set(4,DY+5.2,VZ);scene.add(w);}
  const train=new T.Group();scene.add(train);{
    const side=(loco)=>{const c=document.createElement('canvas');c.width=1024;c.height=320;const x=c.getContext('2d');x.fillStyle=loco?'#1f5fc4':'#1b56b8';x.fillRect(0,0,1024,320);x.fillStyle='#f6efe0';x.fillRect(0,loco?196:188,1024,loco?44:20);x.fillStyle='#e23a2c';x.fillRect(0,loco?240:212,1024,10);
      const win=(X,Y,W,H)=>{x.fillStyle='#0c2347';x.beginPath();x.roundRect(X-6,Y-6,W+12,H+12,12);x.fill();const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#fff0b8');g.addColorStop(1,'#ffc95e');x.fillStyle=g;x.beginPath();x.roundRect(X,Y,W,H,8);x.fill();};
      if(loco){win(48,58,120,86);win(856,58,120,86);x.fillStyle='#174a9c';for(let i=0;i<12;i++)x.fillRect(250+i*44,70,26,92);x.fillStyle='#f6efe0';x.font='900 54px "Archivo Black",sans-serif';x.textAlign='center';x.fillText('SAFARNAMA',512,235);}
      else{for(let i=0;i<9;i++)win(122+i*89,66,62,78);x.fillStyle='#123f87';x.fillRect(26,52,62,200);x.fillRect(936,52,62,200);}
      const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
    const tl=side(true),tc=side(false);const roof=new T.MeshPhysicalMaterial({color:0xd7dde4,roughness:.4,envMap:env}),dk=new T.MeshStandardMaterial({color:0x22262e,roughness:.7}),yel=new T.MeshPhysicalMaterial({color:0xffc62e,roughness:.4,envMap:env});
    let X=0;for(let i=0;i<7;i++){const loco=i===0,L=loco?10:11.5;const f=new T.MeshPhysicalMaterial({map:loco?tl:tc,roughness:.35,clearcoat:.6,envMap:env,envMapIntensity:.5});const b=new T.Mesh(new T.BoxGeometry(L,2.9,2.8),[loco?yel:dk,dk,roof,dk,f,f]);b.position.set(X-L/2,2.35,0);train.add(b);
      const r=new T.Mesh(new T.CylinderGeometry(1.4,1.4,L,20,1,false,0,Math.PI),roof);r.rotation.z=Math.PI/2;r.rotation.y=0;r.scale.set(.42,1,1);r.position.set(X-L/2,3.8,0);train.add(r);
      for(const k of[-.36,-.24,.24,.36]){const wl=new T.Mesh(new T.CylinderGeometry(.46,.46,2.5,18),dk);wl.rotation.x=Math.PI/2;wl.position.set(X-L/2+k*L,.5,0);train.add(wl);}
      if(loco){const hl=new T.Mesh(new T.SphereGeometry(.26,14,10),new T.MeshBasicMaterial({color:0xfff6cf,toneMapped:false}));hl.position.set(X+.02,3.2,0);train.add(hl);const pg=new T.Mesh(new T.BoxGeometry(.08,1.5,.08),dk);pg.position.set(X-6.6,4.7,0);pg.rotation.z=.6;train.add(pg);const pt=new T.Mesh(new T.BoxGeometry(.12,.08,1.8),dk);pt.position.set(X-7,5.25,0);train.add(pt);}
      if(i<6){const gw=new T.Mesh(new T.BoxGeometry(.7,2.3,2.0),dk);gw.position.set(X-L-.25,2.2,0);train.add(gw);}X-=L+.5;}
    train.position.set(0,DY+.3,VZ);}
  // ---- letters
  const LJ=window.LETTERS['lilita-one'];const H=4.3,k=H/LJ.cap;
  function shapes(ch){let cur=null,all=[];for(const [op,a] of LJ.g[ch].ops){if(op==='moveTo'){cur=new T.Path();cur.moveTo(a[0][0]*k,a[0][1]*k);}else if(op==='lineTo')cur.lineTo(a[0][0]*k,a[0][1]*k);else if(op==='curveTo')cur.bezierCurveTo(...a.flat().map(v=>v*k));else if(op==='qCurveTo'){for(let i=0;i<a.length-1;i++){const c=a[i],n=i<a.length-2?[(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2]:a[i+1];cur.quadraticCurveTo(c[0]*k,c[1]*k,n[0]*k,n[1]*k);}}else if(op==='closePath')all.push(cur);}
    const ar=p=>Math.abs(T.ShapeUtils.area(p.getPoints(8)));const big=all.reduce((m,p)=>ar(p)>ar(m)?p:m,all[0]);const s=new T.Shape(big.getPoints(9));for(const p of all)if(p!==big)s.holes.push(new T.Path(p.getPoints(9)));return[s];}
  const face=new T.MeshPhysicalMaterial({color:0xfff8ea,emissive:0xffe9c4,emissiveIntensity:.10,roughness:.34,clearcoat:.7,clearcoatRoughness:.18,envMap:env,envMapIntensity:.5}),side=new T.MeshPhysicalMaterial({color:0xd81d12,roughness:.42,clearcoat:.35,clearcoatRoughness:.35,envMap:env,envMapIntensity:.22});
  const ex={depth:1.25,bevelEnabled:true,bevelThickness:.12,bevelSize:.085,bevelSegments:5,curveSegments:12};
  const items=[];let x0=0;const gap=.36;for(const ch of ['K','R','i','S','H']){let g;if(ch==='i'){const w=1.44,h=H*.50,r=.2,s=new T.Shape();s.moveTo(r,0);s.lineTo(w-r,0);s.quadraticCurveTo(w,0,w,r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(r,h);s.quadraticCurveTo(0,h,0,h-r);s.lineTo(0,r);s.quadraticCurveTo(0,0,r,0);g=new T.ExtrudeGeometry([s],ex);}else g=new T.ExtrudeGeometry(shapes(ch),ex);
    g.computeBoundingBox();const b=g.boundingBox,w=b.max.x-b.min.x;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);const m=new T.Mesh(g,[face,side]);m.castShadow=m.receiveShadow=true;m.userData.letter=1;const piv=new T.Group();piv.add(m);scene.add(piv);items.push({piv,w,x:x0+w/2,h:b.max.y-b.min.y});x0+=w+gap;}
  const W=x0-gap,cx=3.1,cz=-.6,RZ=[.03,-.022,0,.03,-.028],RY=[.11,.04,0,-.04,-.11];
  items.forEach((it,i)=>{it.px=cx-W/2+it.x;it.y=Math.min(heightAt(it.px-it.w/2,cz+.5),heightAt(it.px,cz+.5),heightAt(it.px+it.w/2,cz+.5))-.1;it.piv.position.set(it.px,it.y,cz);it.piv.rotation.set(0,RY[i],RZ[i]);});
  const I=items[2];
  // ---- foreground: rooted grass, flowers, pebbles, fence
  const free=(x,z,m)=>Math.abs(x-pathX(z))>m&&!(z<.55&&z>-1.75&&x>-5.7&&x<11.9)&&Math.hypot(x-POND.x,z-POND.z)>POND.r+.7;
  {const N=15000,g=new T.InstancedBufferGeometry(),o=grass.geometry;g.index=o.index;g.attributes.position=o.attributes.position;g.attributes.uv=o.attributes.uv;const A={offset:[],aScale:[],aRot:[],aJitter:[],aPhase:[],aW:[],aLean:[]};let n=0,gd=0;while(n<N&&gd++<N*20){const x=-13+rnd()*33,z=.55+rnd()*10.5;if(!free(x,z,1.9+rnd()*.7))continue;const c=.5+.5*Math.sin(x*1.3+Math.sin(z*1.7)*1.5)*Math.cos(z*1.1);if(rnd()>.35+c*.65)continue;A.offset.push(x,heightAt(x,z)-.03,z);const near=z>6?.75:1;A.aScale.push((.42+Math.pow(rnd(),1.5)*.62)*near);A.aRot.push((rnd()-.5)*1.4);A.aJitter.push(rnd());A.aPhase.push(rnd()*6.28);A.aW.push(.55+rnd()*.55);A.aLean.push(rnd()<.1?.55:rnd()*.25);n++;}
   for(const q in A)g.setAttribute(q,new T.InstancedBufferAttribute(new Float32Array(A[q]),q==='offset'?3:1));g.instanceCount=n;const m=new T.Mesh(g,grass.material);m.frustumCulled=false;scene.add(m);}
  {const petal=(cols,pet,r,cen)=>{const pos=[],col=[],nor=[],idx=[];const c=new T.Color();const tri=(a,b,d,hex)=>{c.set(hex);const q=pos.length/3;[a,b,d].forEach(p=>{pos.push(...p);col.push(c.r,c.g,c.b);nor.push(0,.8,.6);});idx.push(q,q+1,q+2);};
      tri([-.012,0,0],[.012,0,0],[0,.5,0],0x6f8f2c);tri([0,.18,0],[.10,.30,.02],[.02,.25,0],0x7fa233);
      for(let i=0;i<pet;i++){const a=i/pet*6.283,b=6.283/pet*.62;const p=(an,q,h)=>[Math.cos(an)*q,.5+Math.sin(an)*q*.62+h,Math.sin(an)*q*.5+.02];const C=cols[i%cols.length];tri(p(a,.02,0),p(a-b*.55,r*.72,0),p(a,r,.02),C);tri(p(a,.02,0),p(a,r,.02),p(a+b*.55,r*.72,0),C);}
      for(let i=0;i<6;i++){const a=i/6*6.283,b=a+1.05;tri([0,.51,.06],[Math.cos(a)*r*.28,.5+Math.sin(a)*r*.2,.05],[Math.cos(b)*r*.28,.5+Math.sin(b)*r*.2,.05],cen);}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g;};
   const kinds=[petal([0xf0392b,0xd92a1e],5,.17,0x2a1410),petal([0xffffff,0xf3f1ea],9,.15,0xffc21a),petal([0x5a6cf0,0x7a86ff],7,.13,0x2b2a78),petal([0xffc93a,0xffb31a],6,.13,0x9a5a10)];
   kinds.forEach((g,kI)=>{const N=[330,300,230,190][kI];const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:0});mat.onBeforeCompile=s=>{s.uniforms.uTime=S.uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float ph=instanceMatrix[3][0]*1.9+instanceMatrix[3][2];transformed.x+=sin(uTime*1.8+ph)*.09*position.y;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};
     const m=new T.InstancedMesh(g,mat,N);const d=new T.Object3D();let n=0,gd=0,px=0,pz=0,left=0;while(n<N&&gd++<N*60){if(left--<=0){px=-13+rnd()*33;pz=rnd()<.8?.7+rnd()*8.5:-12+rnd()*9;left=5+rnd()*9|0;}const x=px+(rnd()-.5)*2.6,z=pz+(rnd()-.5)*1.7;if(!free(x,z,1.9))continue;d.position.set(x,heightAt(x,z)-.02,z);d.rotation.set(0,(rnd()-.5)*.9,(rnd()-.5)*.2);d.scale.setScalar(.85+rnd()*.75);d.updateMatrix();m.setMatrixAt(n++,d.matrix);}m.count=n;m.frustumCulled=false;scene.add(m);});}
  {const g=new T.IcosahedronGeometry(1,1),mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true});const m=new T.InstancedMesh(g,mat,150);const d=new T.Object3D(),c=new T.Color();for(let i=0;i<150;i++){const z=.4+rnd()*10,x=pathX(z)+(rnd()<.5?-1:1)*(.5+Math.pow(rnd(),.6)*1.9);const s=.035+Math.pow(rnd(),3)*.16;d.position.set(x,heightAt(x,z)+s*.25,z);d.rotation.set(rnd()*3,rnd()*3,0);d.scale.set(s*1.3,s*.8,s);d.updateMatrix();m.setMatrixAt(i,d.matrix);c.setHSL(.09,.12+rnd()*.12,.50+rnd()*.25);m.setColorAt(i,c);}m.castShadow=m.receiveShadow=true;scene.add(m);}
  {const wood=new T.MeshStandardMaterial({color:0xb98452,roughness:.85}),w2=new T.MeshStandardMaterial({color:0xa06f42,roughness:.9});const run=pts=>{let prev=null;pts.forEach(([x,z],i)=>{const y=heightAt(x,z);const p=new T.Mesh(new T.CylinderGeometry(.1,.12,1.5,9),i%2?wood:w2);p.position.set(x,y+.6,z);p.rotation.z=(rnd()-.5)*.08;p.castShadow=true;scene.add(p);if(prev)[.62,1.08].forEach(h=>{const a=new T.Vector3(prev[0],heightAt(prev[0],prev[1])+h,prev[1]),b=new T.Vector3(x,y+h,z),r=new T.Mesh(new T.CylinderGeometry(.055,.06,a.distanceTo(b)+.2,7),wood);r.position.copy(a).lerp(b,.5);r.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());r.castShadow=true;scene.add(r);});prev=[x,z];});};
    const L=[];for(let i=0;i<8;i++)L.push([-20+i*1.95,-6.4+Math.sin(i*.7)*.5]);run(L);}
  // ---- hero
  const HR=window.makeHero(T,env);scene.add(HR.g);const HS=1.42;
  const ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);};
  const D=6,J=3.55,AIR=.85;
  window.renderAt=function(t,wireOn){
    const u=((t%D)+D)%D,ph=u/D*Math.PI*2;S.uTime.value=20+t;
    camera.fov=36;camera.updateProjectionMatrix();camera.position.set(4.35,3.35,15.35);camera.lookAt(3.2,3.05,-.6);
    let y=0,sq=1;const cr=ss(J-.34,J-.08,u)*(1-ss(J-.05,J+.05,u));sq-=.20*cr;
    const a=(u-J)/AIR;let spin=0,tuck=0;if(a>0&&a<1){y=4*1.35*a*(1-a);sq+=.12*Math.sin(Math.PI*Math.min(1,a*1.6));spin=ss(.06,.94,a)*Math.PI*2;tuck=Math.sin(a*Math.PI);}
    const lt=u-(J+AIR);let stem=1-.05*cr;if(lt>0&&lt<1.2){const w=Math.exp(-lt*6)*Math.cos(lt*17);sq-=.24*w;stem-=.13*w;}
    I.piv.scale.set(1+(1-stem)*.6,stem,1);
    HR.g.position.set(I.px,I.y+I.h*stem-.01+y,cz+.04);HR.g.rotation.y=spin;const fx=1+(1-sq)*.5;HR.g.scale.set(HS*fx,HS*sq,HS*fx);
    const wave=ss(.45,.72,u)*(1-ss(2.55,2.82,u)),up=ss(J-.04,J+.16,u)*(1-ss(J+AIR+.55,J+AIR+.85,u));
    let eyes='open',mouth='smile';if(u>.5&&u<2.75)mouth='grin';if(u>J-.02&&u<J+AIR){eyes='wide';mouth='wow';}if(u>=J+AIR&&u<J+AIR+.95){eyes='happy';mouth='grin';}
    if(eyes==='open'&&((u>.18&&u<.30)||(u>1.7&&u<1.82)||(u>3.0&&u<3.12)||(u>5.55&&u<5.67)))eyes='shut';
    const hic=t0=>u>t0&&u<t0+.26?Math.sin((u-t0)/.26*Math.PI):0; // head pops only when the expression changes
    HR.pose({wave,waveX:Math.sin((u-.6)*13)*.17*wave,up,crouch:cr,eyes,mouth,tuck,yaw:.10*wave,tilt:-.10*wave+.0,pitch:-.05*wave+.12*cr-.10*up});
    HR.H.position.y=2.05+.05*(hic(.5)+hic(2.75)+hic(J+AIR));
    items.forEach((it,i)=>{if(i===2)return;const q=lt-Math.abs(i-2)*.06,w=q>0&&q<1.1?Math.exp(-q*5)*Math.sin(q*19):0;it.piv.position.y=it.y+Math.max(0,w)*.28;it.piv.rotation.z=RZ[i]+w*.035*(i<2?1:-1);});
    
    train.position.x=-62+((u+.2)/D)*195;
    S.birds.forEach(b=>{const a=b.ang+b.speed*t*3;b.g.position.set(Math.cos(a)*b.rad,b.h-4+Math.sin(t*.9+b.flap)*.8,Math.sin(a)*b.rad-20);b.g.rotation.y=-a-(b.speed>0?0:Math.PI);const f=Math.sin(t*9+b.flap)*.55;b.wl.rotation.z=f;b.wr.rotation.z=-f;});
    S.debris.forEach(d=>d.mesh.position.set(POND.x+Math.cos(d.ang)*d.rad,S.WATER_Y+.045,POND.z+Math.sin(d.ang)*d.rad));
    if(wireOn)wire(true);renderer.render(scene,camera);if(wireOn)wire(false);
  };
  window.__F={items,HR,train,env,gu,clouds,sun,key:null,terrain,scene,camera,renderer,heightAt,S,free,rnd,T};
  // ---- second pass: the same frame as raw geometry
  const B=(c,o=1)=>new T.MeshBasicMaterial({color:c,wireframe:true,toneMapped:false,fog:false,transparent:o<1,opacity:o});
  const mL=B(0xffd97a),mH=B(0x86e4ff,.55),mT=B(0x8a6726,.6),mO=B(0xa98443,.7),mR=B(0x6aa8ff,.9),mLf=B(0x86c95a,.32);const dark=new T.Color(0x0d0a05);const trainSet=new Set();train.traverse(o=>trainSet.add(o));
  function wire(on){scene.traverse(o=>{if(on){
      if(o.isSprite||o===window.__sky||o.userData.sprite||(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.map)){o.userData.v=o.visible;o.visible=false;return;}
      if(!o.isMesh)return;o.userData.m=o.material;
      if(o.userData.letter)o.material=mL;else if(o.userData.hero){if(o.material.polygonOffset){o.userData.v=o.visible;o.visible=false;return;}o.material=mH;}else if(trainSet.has(o))o.material=mR;else if(o===terrain)o.material=mT;else if(o.userData.leaf)o.material=mLf;
      else if(o.isInstancedMesh||o.material.isShaderMaterial)o.material.wireframe=true;else o.material=mO;
    }else{if(o.userData.v!==undefined){o.visible=o.userData.v;delete o.userData.v;}if(o.userData.m){o.material=o.userData.m;delete o.userData.m;[].concat(o.material).forEach(m=>{if(m.wireframe)m.wireframe=false;});}}});
    scene.background=on?dark:null;}
  return W;
};

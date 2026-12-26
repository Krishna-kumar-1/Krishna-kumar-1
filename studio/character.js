// Ball-head hero: cap, glasses, hoodie, bendy limbs, drawn face with real expressions.
window.makeHero=function(T,env){
  const g=new T.Group();
  const M=(c,o={})=>new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.5,metalness:0,envMap:env,envMapIntensity:.55},o));
  const skin=M(0xffffff,{roughness:.32,clearcoat:.4,clearcoatRoughness:.35,envMapIntensity:.4}),hood=M(0x1f6fd1,{roughness:.8,envMapIntensity:.4}),hoodD=M(0x174f98,{roughness:.85,envMapIntensity:.35}),
    pant=M(0x2b3040,{roughness:.8,envMapIntensity:.35}),red=M(0xe2362a,{roughness:.45,clearcoat:.35}),redD=M(0xa81f17,{roughness:.6}),blk=M(0x14151a,{roughness:.2,clearcoat:1}),
    white=M(0xfbfbf7,{roughness:.4}),sole=M(0xe2362a,{roughness:.5});
  const add=(geo,mat,p,par=g)=>{const m=new T.Mesh(geo,mat);if(p)m.position.set(...p);m.castShadow=m.receiveShadow=true;par.add(m);return m;};
  // torso
  const prof=[[.001,.74],[.27,.74],[.315,.78],[.335,.90],[.335,1.05],[.315,1.22],[.27,1.38],[.19,1.50],[.12,1.56],[.001,1.57]].map(a=>new T.Vector2(a[0],a[1]));
  const curve=new T.SplineCurve(prof.slice(1,-1));const pts=[prof[0],...curve.getPoints(22),prof[9]];
  add(new T.LatheGeometry(pts,30),hood);
  const hem=add(new T.TorusGeometry(.305,.042,10,30),hoodD,[0,.785,0]);hem.rotation.x=Math.PI/2;
  const hd=add(new T.TorusGeometry(.2,.088,12,28),hoodD,[0,1.53,-.045]);hd.rotation.x=Math.PI/2+.32;
  // chest print
  const cc=document.createElement('canvas');cc.width=cc.height=512;const x=cc.getContext('2d');
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 250px "Archivo Black","Inter Black",sans-serif';x.fillText('AI',256,190);
  x.strokeStyle='rgba(10,40,90,.55)';x.lineWidth=12;x.lineJoin='round';x.beginPath();x.moveTo(120,500);x.lineTo(150,372);x.lineTo(362,372);x.lineTo(392,500);x.stroke();
  const ct=new T.CanvasTexture(cc);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;
  const pp=curve.getPoints(40).filter(p=>p.y>.84&&p.y<1.40).map(p=>new T.Vector2(p.x+.006,p.y));
  const dec=add(new T.LatheGeometry(pp,20,-.86,1.72),new T.MeshStandardMaterial({map:ct,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}));dec.castShadow=false;
  [-1,1].forEach(s=>{const d=add(new T.CapsuleGeometry(.014,.2,4,8),white,[.075*s,1.33,.285]);d.rotation.x=-.32;d.rotation.z=.06*s;});
  // head
  const H=new T.Group();H.position.y=2.05;g.add(H);const R=.56;
  add(new T.SphereGeometry(R,40,30),skin,null,H);
  const fc=document.createElement('canvas');fc.width=1024;fc.height=922;const f=fc.getContext('2d');const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=8;
  const face=add(new T.SphereGeometry(R*1.004,40,30,Math.PI/2-1,2,Math.PI/2-.9,1.8),new T.MeshLambertMaterial({map:ft,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}),null,H);face.castShadow=false;
  const px=914,X=v=>512+v*px,Y=v=>461-v*px;let last='';
  function draw(eyes,mouth){const k=eyes+mouth;if(k===last)return;last=k;f.clearRect(0,0,1024,922);
    f.lineCap='round';f.lineJoin='round';
    for(const s of[-1,1]){const g2=f.createRadialGradient(X(.33*s),Y(-.13),4,X(.33*s),Y(-.13),78);g2.addColorStop(0,'rgba(255,120,95,.62)');g2.addColorStop(1,'rgba(255,120,95,0)');f.fillStyle=g2;f.fillRect(X(.33*s)-90,Y(-.13)-90,180,180);}
    f.fillStyle='#15161b';f.strokeStyle='#15161b';
    for(const s of[-1,1]){const ex=X(.185*s),ey=Y(.045);
      if(eyes==='open'||eyes==='wide'){const q=eyes==='wide'?1.22:1;f.beginPath();f.ellipse(ex,ey,47*q,64*q,0,0,7);f.fill();f.fillStyle='#fff';f.beginPath();f.ellipse(ex+15,ey-24*q,16*q,20*q,.3,0,7);f.fill();f.beginPath();f.arc(ex-16,ey+24*q,8,0,7);f.fill();f.fillStyle='#15161b';}
      else if(eyes==='shut'){f.lineWidth=17;f.beginPath();f.moveTo(ex-44,ey+4);f.quadraticCurveTo(ex,ey+20,ex+44,ey+4);f.stroke();}
      else{f.lineWidth=19;f.beginPath();f.moveTo(ex-48,ey+22);f.quadraticCurveTo(ex,ey-52,ex+48,ey+22);f.stroke();}
    }
    const my=Y(-.20);
    if(mouth==='smile'){f.lineWidth=17;f.beginPath();f.moveTo(X(-.15),my-8);f.quadraticCurveTo(X(0),my+92,X(.15),my-8);f.stroke();}
    else{const w=mouth==='wow'?.125:.175,h=mouth==='wow'?150:128;f.beginPath();
      if(mouth==='wow'){f.ellipse(X(0),my+44,w*px,h*.62,0,0,7);}else{f.moveTo(X(-w),my-16);f.quadraticCurveTo(X(0),my+8,X(w),my-16);f.bezierCurveTo(X(w*.92),my+h,X(-w*.92),my+h,X(-w),my-16);}
      f.closePath();f.fill();f.save();f.clip();f.fillStyle='#e8584e';f.beginPath();f.ellipse(X(0),my+h*(mouth==='wow'?.86:.86),w*px*.72,h*.36,0,0,7);f.fill();
      if(mouth==='grin'){f.fillStyle='#fff';f.beginPath();f.moveTo(X(-w),my-18);f.quadraticCurveTo(X(0),my+8,X(w),my-18);f.lineTo(X(w*.9),my+16);f.quadraticCurveTo(X(0),my+38,X(-w*.9),my+16);f.fill();}
      f.restore();f.lineWidth=11;f.stroke();}
    ft.needsUpdate=true;}
  // glasses
  const gl=new T.Group();H.add(gl);
  [-1,1].forEach(s=>{const a=.36*s;const r=add(new T.TorusGeometry(.142,.021,12,34),blk,[Math.sin(a)*(R+.045),.045,Math.cos(a)*(R+.045)],gl);r.rotation.y=a;r.castShadow=false;
    const arm=add(new T.CapsuleGeometry(.016,.42,4,8),blk,[(R*.97)*s,.085,.13],gl);arm.rotation.x=Math.PI/2;arm.rotation.z=.10*s;arm.castShadow=false;});
  const br=add(new T.TorusGeometry(.05,.018,8,16,Math.PI),blk,[0,.05,R+.045],gl);br.castShadow=false;
  // cap
  const C=new T.Group();C.rotation.x=-.25;H.add(C);
  add(new T.SphereGeometry(R*1.065,40,20,0,Math.PI*2,0,1.30),red,null,C);
  const band=add(new T.TorusGeometry(R*1.065*Math.sin(1.30),.018,8,40),redD,[0,R*1.065*Math.cos(1.30),0],C);band.rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){const s=add(new T.TorusGeometry(R*1.067,.007,6,40,Math.PI),redD,null,C);s.rotation.y=Math.PI/6+i*Math.PI/3;s.castShadow=false;s.scale.y=1;s.geometry=new T.TorusGeometry(R*1.067,.007,6,40,2.6);s.rotation.order='YXZ';s.rotation.z=(Math.PI-2.6)/2;}
  add(new T.SphereGeometry(.05,14,10),redD,[0,R*1.09,0],C);
  const brim=add(new T.SphereGeometry(1,30,16),red,[0,.175,.50],C);brim.scale.set(.42,.034,.40);brim.rotation.x=.22;
  const under=add(new T.SphereGeometry(1,30,16),redD,[0,.163,.495],C);under.scale.set(.415,.034,.395);under.rotation.x=.22;
  const lc=document.createElement('canvas');lc.width=512;lc.height=300;const l=lc.getContext('2d');l.strokeStyle='#fff';l.lineWidth=34;l.lineCap=l.lineJoin='round';
  l.beginPath();l.moveTo(150,75);l.lineTo(70,150);l.lineTo(150,225);l.moveTo(362,75);l.lineTo(442,150);l.lineTo(362,225);l.moveTo(292,52);l.lineTo(220,248);l.stroke();
  const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;lt.anisotropy=8;
  const logo=add(new T.SphereGeometry(R*1.072,24,14,Math.PI/2-.44,.88,.50,.50),new T.MeshStandardMaterial({map:lt,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}),null,C);logo.castShadow=false;
  // limbs: tubes rebuilt per pose
  const V=(a)=>new T.Vector3(...a);
  function limb(mat,r0,r1){const m=add(new T.BufferGeometry(),mat);m.frustumCulled=false;return (a,b,c)=>{const cu=new T.QuadraticBezierCurve3(V(a),V(b),V(c));const seg=14,rad=12;const fr=cu.computeFrenetFrames(seg,false);
      const pos=[],nor=[],idx=[];for(let i=0;i<=seg;i++){const t=i/seg,p=cu.getPoint(t),r=r0+(r1-r0)*t;for(let j=0;j<=rad;j++){const an=j/rad*Math.PI*2;const n=fr.normals[i].clone().multiplyScalar(-Math.cos(an)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(an)));pos.push(p.x+n.x*r,p.y+n.y*r,p.z+n.z*r);nor.push(n.x,n.y,n.z);}}
      for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const q=i*(rad+1)+j;idx.push(q,q+rad+1,q+1,q+1,q+rad+1,q+rad+2);}
      m.geometry.dispose();m.geometry=new T.BufferGeometry();m.geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));m.geometry.setAttribute('normal',new T.Float32BufferAttribute(nor,3));m.geometry.setIndex(idx);
      return cu.getTangent(1);};}
  const armL=limb(hood,.098,.075),armR=limb(hood,.098,.075),legL=limb(pant,.115,.095),legR=limb(pant,.115,.095);
  const shoulders=[-1,1].map(s=>add(new T.SphereGeometry(.1,16,12),hood,[.262*s,1.37,0]));
  function hand(){const h=new T.Group();g.add(h);const cuff=add(new T.TorusGeometry(.072,.026,8,18),hoodD,null,h);cuff.rotation.x=Math.PI/2;
    const p=add(new T.SphereGeometry(.112,20,16),skin,[0,.09,0],h);p.scale.set(1,1.1,.82);const th=add(new T.SphereGeometry(.045,12,10),skin,[-.1,.09,.03],h);th.scale.set(1.2,.85,.85);h.userData.th=th;return h;}
  const hL=hand(),hR=hand();
  function shoe(){const s=new T.Group();g.add(s);const u=add(new T.SphereGeometry(1,20,14),white,[0,.075,.055],s);u.scale.set(.135,.105,.225);const so=add(new T.SphereGeometry(1,20,10),sole,[0,.028,.055],s);so.scale.set(.145,.038,.238);const st=add(new T.TorusGeometry(.1,.018,8,20,Math.PI),red,[0,.075,.02],s);st.rotation.x=-.2;return s;}
  const sL=shoe(),sR=shoe();
  const mix=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w);const up=new T.Vector3(0,1,0);
  g.traverse(o=>{if(o.isMesh)o.userData.hero=true;});
  return {g,H,pose(o){ // o: wave, waveX, up, crouch, eyes, mouth, yaw, tilt, pitch, tuck
    draw(o.eyes,o.mouth);
    const arm=(s,wv)=>{let h=[.40*s,.80,.10],e=[.52*s,1.10,.0];
      h=mix(h,[.80*s+(o.waveX||0),1.92,.14],wv);e=mix(e,[.86*s,1.28,.05],wv);
      h=mix(h,[.74*s,2.16,.10],o.up);e=mix(e,[.80*s,1.55,.02],o.up);
      h=mix(h,[.46*s,.86,-.34],o.crouch);e=mix(e,[.62*s,1.16,-.16],o.crouch);return[h,e];};
    [[-1,0,armL,hL],[1,o.wave,armR,hR]].forEach(([s,w,fn,hd])=>{const[h,e]=arm(s,w);const tan=fn([.262*s,1.37,0],e,h);hd.position.set(...h);hd.quaternion.setFromUnitVectors(up,tan);hd.userData.th.position.x=-.1*s*(w>.5||o.up>.5?1:-1)*(1);});
    const tk=o.tuck||0;[[-1,legL,sL],[1,legR,sR]].forEach(([s,fn,sh])=>{const fy=.10+tk*.30,fz=-tk*.10;fn([.145*s,.80,0],[.165*s+.04*s*tk,.46+tk*.12,.03+tk*.22],[.155*s,fy,fz]);sh.position.set(.155*s,fy-.10,fz);sh.rotation.x=tk*.35;});
    H.rotation.set(o.pitch||0,o.yaw||0,o.tilt||0,'YXZ');
  }};
};

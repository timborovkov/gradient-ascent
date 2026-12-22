// Small 3D toolkit shared by the world and the labs. Clay look: flat shading, soft shadows.
const T3 = THREE, V = (x=0,y=0,z=0)=>new T3.Vector3(x,y,z), C = c=>new T3.Color(c);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=(r=Math.random)=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.2832*r());
const mix=(a,b,t)=>C(a).lerp(C(b),t);
const mat=(c,o={})=>new T3.MeshStandardMaterial({color:c,roughness:.85,metalness:0,flatShading:true,...o});
const glass=(c,op=.3)=>mat(c,{transparent:true,opacity:op,depthWrite:false,flatShading:false});
const add=(g,geo,m,x=0,y=0,z=0,sh=true)=>{const o=new T3.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;g.add(o);return o};
const box=(g,w,h,d,m,x,y,z)=>add(g,new T3.BoxGeometry(w,h,d),m,x,y,z);
const ball=(g,r,m,x,y,z,seg=20)=>add(g,new T3.SphereGeometry(r,seg,seg*.7|0),m.isMaterial?m:mat(m,{flatShading:seg<12}),x,y,z);
const cyl=(g,a,b,h,m,x,y,z,seg=20)=>add(g,new T3.CylinderGeometry(a,b,h,seg),m,x,y,z);
const UP=V(0,1,0), tmpM=new T3.Matrix4(), tmpQ=new T3.Quaternion(), tmpC=new T3.Color();
const rod=(g,r,m)=>{const o=cyl(g,r,r,1,m,0,0,0,10);o.set=(a,b)=>{const d=b.clone().sub(a),l=d.length()||1e-4;o.position.copy(a).addScaledVector(d,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(UP,d.normalize());return o};return o};
const arrow=(g,c,r=.07)=>{const m=mat(c,{flatShading:false}),s=rod(g,r,m),h=add(g,new T3.ConeGeometry(r*3,r*7,16),m);
  const o={m,set(a,b){const d=b.clone().sub(a),l=d.length(),n=d.clone().normalize();const e=b.clone().addScaledVector(n,-Math.min(l,r*7));s.set(a,e);h.position.copy(b).addScaledVector(n,-r*3.5);h.quaternion.setFromUnitVectors(UP,l>1e-4?n:UP);s.visible=h.visible=l>.05;return o}};return o};
const label=(g,txt,size=.5,color='#2a1a40',x=0,y=0,z=0)=>{const cv=document.createElement('canvas'),tx=new T3.CanvasTexture(cv);tx.colorSpace=T3.SRGBColorSpace;
  const s=new T3.Sprite(new T3.SpriteMaterial({map:tx,transparent:true,depthTest:false,fog:false}));s.renderOrder=9;s.position.set(x,y,z);let cur=null;
  s.text=(t,col=color)=>{t=String(t);if(cur===t+col)return s;cur=t+col;const k=cv.getContext('2d'),f='600 56px Figtree, sans-serif';k.font=f;const w=Math.ceil(k.measureText(t).width)+44;cv.width=w;cv.height=84;k.font=f;
    k.fillStyle='rgba(255,255,255,.92)';k.beginPath();k.roundRect?k.roundRect(0,4,w,76,38):k.rect(0,4,w,76);k.fill();k.fillStyle=col;k.textBaseline='middle';k.textAlign='center';k.fillText(t,w/2,45);tx.dispose();tx.needsUpdate=true;s.scale.set(size*w/84,size,1);return s};
  g.add(s);return s.text(txt)};
// Height field: upd((x,z)=>[y,THREE.Color])
const surf=(g,nx,nz,sx,sz,o={})=>{const geo=new T3.PlaneGeometry(sx,sz,nx-1,nz-1).rotateX(-Math.PI/2);const p=geo.attributes.position;geo.setAttribute('color',new T3.BufferAttribute(new Float32Array(p.count*3),3));
  const m=add(g,geo,mat('#fff',{vertexColors:true,side:T3.DoubleSide,flatShading:true,...o}));
  m.upd=f=>{for(let i=0;i<p.count;i++){const [y,c]=f(p.getX(i),p.getZ(i),i%nx,i/nx|0);p.setY(i,y);geo.attributes.color.setXYZ(i,c.r,c.g,c.b)}p.needsUpdate=geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()};return m};
const inst=(g,geo,n,m=mat('#fff'))=>{const o=new T3.InstancedMesh(geo,m,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;const q=new T3.Quaternion(),p=V(),s=V();
  o.put=(i,x,y,z,sx=1,sy=sx,sz=sx)=>o.setMatrixAt(i,tmpM.compose(p.set(x,y,z),q,s.set(sx,sy,sz)));o.col=(i,c)=>o.setColorAt(i,tmpC.set(c));
  o.done=()=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true};for(let i=0;i<n;i++){o.put(i,0,-99,0,.001);o.col(i,'#fff')}o.done();g.add(o);return o};
const ribbon=(g,m,r=.06)=>{const o=add(g,new T3.BufferGeometry(),m);o.set=pts=>{o.geometry.dispose();o.geometry=new T3.TubeGeometry(new T3.CatmullRomCurve3(pts),Math.min(400,pts.length*3),r,8);return o};return o};
const wipe=g=>{g.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material)for(const m of [].concat(o.material)){m.map&&m.map.dispose();m.dispose()}});g.clear()};
const skyDome=()=>{const m=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:C('#ee8573')},b:{value:C('#ffdcb8')},s:{value:0},t:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 a,b;uniform float s,t;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.71)))*43758.5);}
  void main(){vec3 n=normalize(p);float k=smoothstep(-.35,.75,n.y);vec3 c=mix(b,a,k);vec3 q=n*70.;vec3 i=floor(q);vec3 f=fract(q)-.5;float r=h(i);float st=step(.965,r)*smoothstep(.22,.0,length(f))*(.6+.4*sin(t*2.+r*900.));
  gl_FragColor=vec4(c+st*s*smoothstep(-.2,.4,n.y),1.);
  #include <colorspace_fragment>
  }`});const o=new T3.Mesh(new T3.SphereGeometry(300,32,24),m);o.frustumCulled=false;o.set=(pal,k=1)=>{m.uniforms.a.value.lerp(C(pal.top),k);m.uniforms.b.value.lerp(C(pal.bot),k);m.uniforms.s.value=lerp(m.uniforms.s.value,pal.id==='VII'?1:pal.id==='VI'?.35:0,k)};return o};
const lights=(scene,size=14)=>{const h=new T3.HemisphereLight('#fff6ec','#b98aa8',1.9),d=new T3.DirectionalLight('#fff0dc',2.6);d.castShadow=true;d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera;c.left=c.bottom=-size;c.right=c.top=size;c.near=1;c.far=90;d.shadow.normalBias=.06;d.shadow.bias=-.0004;d.shadow.radius=5;scene.add(h,d,d.target);
  d.aim=p=>{d.position.set(p.x-14,p.y+26,p.z+16);d.target.position.copy(p)};d.aim(V());return d};
// Pip, the climber
const makeBot=()=>{const b=new T3.Group(),w=mat('#fffaf3',{flatShading:false,roughness:.5}),k='#2a1a40';
  const body=add(b,new T3.CapsuleGeometry(.36,.3,8,20),w,0,.72,0),head=new T3.Group();head.position.y=1.42;b.add(head);
  const h=add(head,new T3.SphereGeometry(.44,24,18),w);h.scale.set(1.1,.86,1);const f=add(head,new T3.SphereGeometry(.38,24,18),mat(k,{flatShading:false,roughness:.25}),0,-.01,.13);f.scale.set(1,.72,.9);
  const em=mat('#7ff0dc',{emissive:'#7ff0dc',emissiveIntensity:1.2});const e1=ball(head,.075,em,-.15,0,.47),e2=ball(head,.075,em,.15,0,.47);
  cyl(head,.025,.025,.3,mat(k),0,.5,0);const tip=ball(head,.09,mat('#ff6b57',{emissive:'#ff6b57',emissiveIntensity:.5}),0,.68,0);
  const a1=add(b,new T3.CapsuleGeometry(.09,.3,6,10),w,-.47,.75,0),a2=add(b,new T3.CapsuleGeometry(.09,.3,6,10),w,.47,.75,0);a1.rotation.z=-.3;a2.rotation.z=.3;
  const l1=ball(b,.17,k,-.18,.15,.03),l2=ball(b,.17,k,.18,.15,.03);const orbs=new T3.Group();orbs.position.y=.9;b.add(orbs);
  b.setOrbs=cs=>{wipe(orbs);cs.forEach((c,i)=>{const a=i/cs.length*6.283;add(orbs,new T3.OctahedronGeometry(.13),mat(c,{emissive:c,emissiveIntensity:.35}),Math.cos(a)*.95,0,Math.sin(a)*.95)})};
  b.anim=(t,walk)=>{const s=Math.sin(t*(walk?11:2.4));body.position.y=.72+(walk?Math.abs(s)*.06:s*.02);head.position.y=1.42+(walk?Math.abs(s)*.08:s*.03);head.rotation.y=walk?0:Math.sin(t*.7)*.35;l1.position.z=.03+(walk?s*.2:0);l2.position.z=.03-(walk?s*.2:0);a1.rotation.x=walk?s*.7:0;a2.rotation.x=walk?-s*.7:0;const bl=(t%3.7)<.12?.1:1;e1.scale.y=e2.scale.y=bl;orbs.rotation.y=t*.8;tip.scale.setScalar(1+.15*Math.sin(t*3))};
  return b};

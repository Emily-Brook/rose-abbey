/* Interior furnishings, drawn at book and shelf scale. Global THREE r160. */
(function (T) {
'use strict';
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const cache=new Map(),C=new T.Color();
function material(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
function paperMat(key,draw,w=512,h=256){
 return material(key,()=>{const c=canvas(w,h);draw(c.getContext('2d'),w,h);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return new T.MeshStandardMaterial({map:tx,side:T.DoubleSide,roughness:.98})});
}
function random(seed){let a=seed+1;return()=>((a=Math.imul(a,1664525)+1013904223|0)>>>0)/4294967296}
const colored=material('colored',()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));
const wood=paperMat('oak',(g,w,h)=>{let r=random(32);g.fillStyle='#805b40';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){let y=r()*h,amp=r()*5;g.strokeStyle=r()<.45?'rgba(41,23,15,.22)':'rgba(208,155,109,.2)';g.lineWidth=r()*1.5+.4;g.beginPath();for(let x=0;x<=w;x+=15){let yy=y+amp*Math.sin(x*.018+y*.047)+1.5*Math.cos(x*.03);if(x)g.lineTo(x,yy);else g.moveTo(x,yy)}g.stroke()}},256,128);
const fore=paperMat('leaves',(g,w,h)=>{g.fillStyle='#c8ad7e';g.fillRect(0,0,w,h);const r=random(410);for(let i=0;i<h;i+=2){g.fillStyle=r()<.5?'#a38e70':'#decba1';g.fillRect(0,i,w,1)}},128,64);
function label(text){
 return paperMat('lab'+text,(g,w,h)=>{g.fillStyle='#dfcca1';g.fillRect(0,0,w,h);g.strokeStyle='#8c7152';g.lineWidth=3;g.strokeRect(5,4,w-10,h-8);g.fillStyle='#4a3328';g.textAlign='center';g.textBaseline='middle';g.font='bold '+(h*.69)+'px Georgia,serif';g.fillText(text,w/2,h*.54,w*.84)},128,48)
}
function folio(kind){return paperMat('folio'+kind,(g,w,h)=>{
 const r=random(9813);g.fillStyle='#e4d4ac';g.fillRect(0,0,w,h);for(let i=0;i<1000;i++){g.fillStyle='rgba(111,79,44,.06)';g.fillRect(r()*w,r()*h,1,2)}g.strokeStyle='#ac864a';g.lineWidth=2;g.strokeRect(17,14,w-34,h-28);
 if(kind==='paper'){for(let j=0;j<24;j++){g.fillStyle=j===0?'#8b312a':'#645445';let x=28;while(x<w-45){let n=3+r()*19;g.fillRect(x,27+j*9,n,1.4);x+=n+4}}return}
 g.fillStyle='#963b2d';g.fillRect(37,32,179,134);g.fillStyle='#18444e';g.fillRect(41,36,171,126);g.strokeStyle='#c9a45d';g.lineWidth=4;g.strokeRect(46,41,161,116);g.translate(120,100);g.lineCap='round';
 if(kind==='dragon'||kind==='bestiary'){const dragon=kind==='dragon';g.fillStyle=dragon?'#ac6549':'#e4d7b8';g.strokeStyle='#342e24';g.lineWidth=2.4;g.beginPath();g.ellipse(0,4,34,14,-.12,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.moveTo(18,4);g.lineTo(33,-26);g.lineTo(52,-24);g.lineTo(53,-17);g.lineTo(38,-15);g.lineTo(31,10);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(35,-26);g.lineTo(48,-46);g.lineTo(40,-22);g.fill();g.stroke();for(const x of [-24,-15,12,22]){g.beginPath();g.moveTo(x,11);g.lineTo(x+(x%2?6:-9),35);g.strokeStyle='#d8c9a3';g.lineWidth=3;g.stroke()}g.strokeStyle='#dac088';g.beginPath();g.moveTo(-27,4);g.bezierCurveTo(-49,-3,-65,-22,-55,-38);g.stroke();if(dragon){g.fillStyle='#bc9865';g.beginPath();g.moveTo(4,-6);g.lineTo(-13,-42);g.lineTo(-44,-36);g.lineTo(-22,-22);g.lineTo(-25,-8);g.closePath();g.fill()}}
 else{for(let j=0;j<4;j++){g.strokeStyle=['#caa760','#b46849','#88a99c','#e3c69b'][j];g.lineWidth=3;g.beginPath();for(let k=0;k<=360;k++){let a=k*Math.PI/180;let x=65*Math.sin(2*a+j*.3),y=46*Math.sin(3*a+j*.3);if(k)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke()}}
 g.translate(-120,-100);for(let j=0;j<7;j++){g.fillStyle=j===0?'#a34b3b':'#645445';let x=27;while(x<w-40){let n=3+r()*13;g.fillRect(x,181+j*8,n,1.6);x+=n+3}}
 },256,256)}
// All rectangular surfaces of one furniture group are merged per material.
class Batch{
 constructor(){this.by=new Map()}
 face(pts,mat,color='#ffffff'){let v=this.by.get(mat);if(!v){v={p:[],uv:[],c:[]};this.by.set(mat,v)}C.set(color);for(const i of [0,1,2,0,2,3]){v.p.push(...pts[i]);v.uv.push(...[[0,0],[1,0],[1,1],[0,1]][i]);v.c.push(C.r,C.g,C.b)}}
 box(x,y,z,w,h,d,mat,col){const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,j=z+d/2;
 this.face([[a,c,j],[b,c,j],[b,e,j],[a,e,j]],mat,col);this.face([[b,c,f],[a,c,f],[a,e,f],[b,e,f]],mat,col);this.face([[a,e,j],[b,e,j],[b,e,f],[a,e,f]],mat,col);this.face([[a,c,f],[b,c,f],[b,c,j],[a,c,j]],mat,col);this.face([[a,c,f],[a,c,j],[a,e,j],[a,e,f]],mat,col);this.face([[b,c,j],[b,c,f],[b,e,f],[b,e,j]],mat,col)}
 finish(group){for(const [m,v] of this.by){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v.p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2));if(m.vertexColors)geo.setAttribute('color',new T.Float32BufferAttribute(v.c,3));geo.computeVertexNormals();group.add(new T.Mesh(geo,m))}}
}
function frame(group,p){let n=new T.Group();n.position.set(p.x||0,p.y||0,p.z||0);n.rotation.y=p.yaw||0;group.add(n);return n}
function roman(n){let t='';for(const [i,s] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=i){n-=i;t+=s}return t}
const leather=['#673d30','#4d4331','#773d35','#746148','#544938','#754e36','#60503e','#504136'];
function codex(b,x,y,z,w,h,d,r){
 const col=leather[Math.floor(r()*leather.length)];b.box(x,y+h/2,z,w-.025,h-.018,d-.015,fore);
 for(const yy of [y+.009,y+h-.009])b.box(x,yy,z,w,.018,d,colored,col);
 b.box(x,y+h/2,z+d/2,w,h,.024,colored,col);
 for(const xx of [-.27,.27])b.box(x+xx*w,y+h/2,z+d/2+.014,.026,h+.008,.02,colored,'#977d58');
}
function casework(room,g,p,index){const root=frame(g,p),b=new Batch(),w=Math.min(3.2,Math.max(.65,p.width-.14)),r=random(room.id*23+index+19);
 b.box(0,1.28,.09,w,2.45,.12,colored,'#453324');
 for(const x of [-w/2+.05,w/2-.05]){b.box(x,1.26,.27,.10,2.5,.49,wood);b.box(x,1.25,.52,.05,2.42,.034,colored,'#5d4833')}
 for(let n=0;n<5;n++){const y=.23+n*.5;b.box(0,y,.28,w,.068,.52,wood);
 const count=Math.max(1,Math.floor((w-.20)/.65)),stride=(w-.19)/count;for(let i=0;i<count;i++){let level=y+.04;const width=stride*(.73+.13*r());for(let j=0,nj=1+Math.floor(3*r());j<nj;j++){const h=.066+r()*.04;codex(b,-w/2+.095+(i+.5)*stride+(r()-.5)*.04,level,.29,width*(.88+.1*r()),h,.33+r()*.08,r);level+=h+.004}}
 let x=-w/2+.19;b.face([[x-.075,y-.034,.55],[x+.075,y-.034,.55],[x+.075,y+.031,.55],[x-.075,y+.031,.55]],label(roman(n+1)))}
 for(const [y,d] of [[.095,.58],[2.58,.57],[2.64,.6]])b.box(0,y,.285,w+.075,.075,d,wood);
 b.face([[-.13,2.49,.535],[.13,2.49,.535],[.13,2.58,.535],[-.13,2.58,.535]],label(roman(index+1)));b.finish(root)
}
function furnish(r,group,ps){if(r.special==='altar')return;ps.forEach((p,i)=>casework(r,group,p,i))}
function table(b,x,z){b.box(x,.88,z,1.48,.12,.83,wood);for(const xx of [-.56,.56])for(const zz of [-.27,.27]){b.box(x+xx,.42,z+zz,.105,.84,.11,wood);b.box(x+xx,.11,z+zz,.14,.09,.14,wood)}b.box(x,.25,z,1.20,.09,.08,wood)}
function openBook(b,x,y,z,kind){const page=folio(kind),txt=folio('paper');b.box(x,y+.018,z,.71,.035,.44,colored,'#724932');b.face([[x-.34,y+.065,z+.20],[x,y+.045,z+.20],[x,y+.045,z-.20],[x-.34,y+.065,z-.20]],txt);b.face([[x,y+.045,z+.20],[x+.34,y+.079,z+.20],[x+.34,y+.079,z-.20],[x,y+.045,z-.20]],page)}
function mirrorGlass(group,w,h){const inner=new T.Group();group.add(inner);const target=new T.WebGLRenderTarget(192,256),camera=new T.PerspectiveCamera(),material=new T.MeshStandardMaterial({color:'#9ba8a4',emissive:'#273030',roughness:.18,metalness:.23,map:target.texture}),mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);inner.add(mesh);mesh.position.set(0,h/2+.09,.105);
 // Render the opposite half-space into tarnished glass only when a reader is close.
 const eye=new T.Vector3(),normal=new T.Vector3(),origin=new T.Vector3();let last=-1e5;
 mesh.onBeforeRender=(renderer,scene,cam)=>{if(!cam.isPerspectiveCamera||cam===camera||performance.now()-last<140)return;origin.setFromMatrixPosition(mesh.matrixWorld);normal.set(0,0,1).transformDirection(mesh.matrixWorld);eye.setFromMatrixPosition(cam.matrixWorld);if(eye.distanceTo(origin)>7||eye.clone().sub(origin).dot(normal)<=0)return;last=performance.now();camera.position.copy(origin).addScaledVector(normal,-.03);camera.up.set(0,1,0);camera.lookAt(origin.clone().add(eye.sub(origin).reflect(normal).multiplyScalar(-1)));camera.fov=75;camera.aspect=w/h;camera.near=.2;camera.far=60;camera.updateProjectionMatrix();const old=renderer.getRenderTarget();group.visible=false;try{renderer.setRenderTarget(target);renderer.render(scene,camera)}finally{group.visible=true;renderer.setRenderTarget(old)}};
}
function special(kind,g,p){const node=frame(g,p),b=new Batch(),r=random(45);if(['entry','incense','bestiary','interlace','papers','table'].includes(kind)){
 const x=kind==='entry'?.42:0,z=kind==='incense'?.60:0;table(b,x,z);
 if(kind==='papers'){for(let i=0;i<5;i++){let a=x+(r()-.5)*.7,c=z+(r()-.5)*.22,y=.951+i*.005;b.face([[a-.17,y,c+.115],[a+.17,y,c+.115],[a+.17,y,c-.115],[a-.17,y,c-.115]],folio('paper'))}}
 else{openBook(b,x-.12,.95,z,kind==='incense'?'dragon':kind==='bestiary'?'bestiary':'interlace');if(kind==='entry'){codex(b,x+.47,.945,z-.06,.33,.11,.28,r);const dark=material('stairwell',()=>new T.MeshStandardMaterial({color:'#29241f'}));const stair=new T.Mesh(new T.CylinderGeometry(.55,.55,.035,24),dark);stair.position.set(-1,.022,-.25);node.add(stair);for(let j=0;j<7;j++){const c=new T.Mesh(new T.CylinderGeometry(.51,.51,.016,9,1,false,j*.61,.59),material('step'+j,()=>new T.MeshStandardMaterial({color:new T.Color().setHSL(.102,.16,.24+j*.045)})));c.position.set(-1,.05+j*.02,-.25);node.add(c)}}
 if(kind==='incense'){const brass=material('brass',()=>new T.MeshStandardMaterial({color:'#9e7646',metalness:.6,roughness:.4}));const profile=[[.08,0],[.065,.045],[.05,.06],[.13,.13],[.15,.19],[.135,.19],[.09,.12],[.04,.10]].map(a=>new T.Vector2(...a));const bowl=new T.Mesh(new T.LatheGeometry(profile,18),brass);bowl.position.set(.42,.954,z);node.add(bowl);b.box(.42,1.09,z,.16,.02,.13,colored,'#7e3c22')}}}
 if(kind==='altar'){b.box(0,.12,.54,1.86,.24,.90,colored,'#afa493');for(const x of [-.52,.52]){b.box(x,.56,.54,.34,.74,.50,colored,'#b9b1a0');b.box(x,.86,.54,.43,.12,.61,colored,'#a39a89')}b.box(0,1,.54,2.04,.19,1.0,colored,'#cfc4ae');b.box(0,1.107,.54,2.0,.027,.97,colored,'#dcd0b8')}
 if(kind==='mirror'){const w=p.width||1.72,h=p.height||2.62;b.box(0,h/2,0,w,h,.14,wood);for(const x of [-w/2+.055,w/2-.055]){b.box(x,h/2,.093,.11,h,.08,wood);b.box(x,h/2,.14,.026,h-.01,.026,colored,'#b39a65')}
 for(const y of [.065,h-.065])b.box(0,y,.09,w,.13,.08,wood);mirrorGlass(node,w-.2,h-.18)}
 b.finish(node);return node;
}
function plaque(group,p,letter,phrase){if(!letter)return;const n=frame(group,{...p,y:p.y??p.height??3.42}),w=Math.min(p.width||1.8,2.12);const text=phrase||letter;const m=paperMat('sign'+text+!!p.redInitial,(g,W,H)=>{g.fillStyle='#d6bd8d';g.fillRect(0,0,W,H);g.strokeStyle='#8c6c43';g.lineWidth=5;g.strokeRect(4,5,W-8,H-10);g.textBaseline='middle';g.textAlign='center';g.fillStyle=p.redInitial?'#872c26':'#4d352a';g.font='bold '+(text.length>1?'38':'74')+'px Georgia,serif';g.fillText(text,W*.5,H*.53,W*.92)},512,96);
 const mesh=new T.Mesh(new T.PlaneGeometry(w,.36),m);mesh.position.z=.018;n.add(mesh);return n}
window.RoseInterior={furnish,special,plaque};
})(THREE);

(()=>{
'use strict';
const T=THREE,$=id=>document.getElementById(id),rooms=window.abbeyChambers,query=new URLSearchParams(location.search),roomId=Object.hasOwn(rooms,query.get('room'))?query.get('room'):'scribes',room=rooms[roomId];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.055,180),view=$('view');
const obstacles=[],spots=[],keys=new Set(),stick={x:0,z:0},pos={x:0,z:0,yaw:0,pitch:0};
let renderer,nearest=null,dirtyUntil=Infinity;
const rad=.235,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
$('title').textContent=room.title;$('region').textContent=room.place;document.title=room.title+' · 玫瑰的名字';$('back').href='../abbey/?at='+room.host;$('through').href=room.next;$('through').textContent=room.link+'　›';
const routes=$('routes');
for(const [id,item] of Object.entries(rooms)){const a=document.createElement('a');a.href='?room='+id;a.textContent=item.title;const info=document.createElement('span');info.textContent=item.place;a.append(info);if(id===roomId)a.setAttribute('aria-current','page');routes.append(a)}
const libraryLink=document.createElement('a');libraryLink.href='../?entry=abbey';libraryLink.textContent='藏书馆门拱题铭';let stair=document.createElement('span');stair.textContent='主楼 · 顶层';libraryLink.append(stair);routes.append(libraryLink);
function resetMove(){keys.clear();stick.x=stick.z=0;$('joy').firstElementChild.style.transform=''}
function open(id){resetMove();if(!$(id).open)$(id).showModal()}
$('change').onclick=()=>open('select');document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function update(){dirtyUntil=performance.now()+110}
function barrier(x1,z1,x2,z2){obstacles.push({x1,z1,x2,z2})}
function projection(x,z,s){const dx=s.x2-s.x1,dz=s.z2-s.z1;const t=clamp(((x-s.x1)*dx+(z-s.z1)*dz)/(dx*dx+dz*dz||1),0,1);return [s.x1+t*dx,s.z1+t*dz]}
const solids=[];
function solidRect(x,z,w,d,yaw=0){const c=Math.cos(yaw),s=Math.sin(yaw);solids.push({x,z,w,d,c,s});const pts=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);pts.forEach((p,i)=>barrier(...p,...pts[(i+1)%4]))}
function isFree(x,z){return !solids.some(q=>{const dx=x-q.x,dz=z-q.z;return Math.abs(dx*q.c-dz*q.s)<q.w/2&&Math.abs(dx*q.s+dz*q.c)<q.d/2})&&!obstacles.some(q=>{if(x<Math.min(q.x1,q.x2)-rad||x>Math.max(q.x1,q.x2)+rad||z<Math.min(q.z1,q.z2)-rad||z>Math.max(q.z1,q.z2)+rad)return false;const [a,b]=projection(x,z,q);return (x-a)**2+(z-b)**2<rad*rad})}
function positionNear(x,z){if(isFree(x,z))return [x,z];for(let d=.22;d<4;d+=.22)for(let i=0;i<32;i++){const X=x+d*Math.sin(i*Math.PI/16),Z=z+d*Math.cos(i*Math.PI/16);if(isFree(X,Z))return [X,Z]}return null}
function goTo(s){const p=positionNear(s.x,s.z);if(!p)return;pos.x=p[0];pos.z=p[1];let target=[s.x,s.z];if(Math.hypot(target[0]-p[0],target[1]-p[1])<.45){let dist=Infinity;for(const q of obstacles){const v=projection(...p,q),d=Math.hypot(v[0]-p[0],v[1]-p[1]);if(d<dist&&d>.05){target=v;dist=d}}}pos.yaw=Math.atan2(target[0]-pos.x,-(target[1]-pos.z));pos.pitch=0;$('notes').close();update()}
function paragraph(body,txt){const p=document.createElement('p');p.textContent=txt;body.append(p)}
function notes(spot){open('notes');$('noteTag').textContent=room.place+'　／　观察手记';$('noteTitle').textContent=spot?spot.title:room.title;const body=$('noteBody');body.replaceChildren();if(spot?.art){const img=document.createElement('img');img.className='noteArt';img.src=spot.art.toDataURL();img.alt=spot.title;body.append(img)}paragraph(body,spot?spot.text:room.description);
if(spot){const b=document.createElement('button');b.textContent='到这里看';b.onclick=()=>goTo(spot);body.append(b);const list=document.createElement('button');list.style.marginLeft='8px';list.textContent='本室手记';list.onclick=()=>notes();body.append(list)}else{const list=document.createElement('div');list.className='objectList';for(const s of spots){const b=document.createElement('button');b.textContent=s.title+'　›';b.onclick=()=>notes(s);list.append(b)}body.append(list)}
$('noteFoot').textContent='对读《玫瑰的名字》 · '+room.chapter}
$('journal').onclick=()=>notes();$('inspect').onclick=()=>{if(nearest)notes(nearest)};
const groupData=new Map(),shapes=new Map(),color=new T.Color(),matrix=new T.Matrix4(),quat=new T.Quaternion(),axis=new T.Vector3(0,1,0),v=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();
function batch(shape,x,y,z,w,h,d,tint,yaw){const key=Math.floor(x/10)+','+Math.floor(z/10);let data=groupData.get(key);if(!data){data={p:[],n:[],c:[]};groupData.set(key,data)}
matrix.compose(new T.Vector3(x,y,z),quat.setFromAxisAngle(axis,yaw),new T.Vector3(w,h,d));normalMatrix.getNormalMatrix(matrix);color.set(tint);const {position,normal}=shape.attributes;for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(matrix);n.fromBufferAttribute(normal,i).applyMatrix3(normalMatrix).normalize();data.p.push(v.x,v.y,v.z);data.n.push(n.x,n.y,n.z);data.c.push(color.r,color.g,color.b)}}
const cube=new T.BoxGeometry().toNonIndexed();
function box(x,y,z,w,h,d,tint,yaw=0){batch(cube,x,y+h/2,z,w,h,d,tint,yaw)}
function column(x,y,z,rBottom,rTop,h,tint,sides=12){const r=Math.max(rBottom,rTop);if(r<=0||h<=0)return;const key=[rBottom/r,rTop/r,sides].join('/');if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(rTop/r,rBottom/r,1,sides).toNonIndexed());batch(shapes.get(key),x,y+h/2,z,r,h,r,tint,0)}
function panel(x,y,z,w,h,canvas,yaw=0){const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.y=yaw;scene.add(mesh);return mesh}
function finish(){const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});for(const data of groupData.values()){const g=new T.BufferGeometry();for(const [name,v] of [['position',data.p],['normal',data.n],['color',data.c]])g.setAttribute(name,new T.Float32BufferAttribute(v,3));g.computeBoundingSphere();scene.add(new T.Mesh(g,mat))}groupData.clear()}
function resize(){const w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();update()}
try{
 try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{renderer=new RoseCanvasRenderer();renderer.drawDistance=180;renderer.skyPixel=0xffaeab94}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));view.append(renderer.domElement);scene.background=new T.Color('#c4bca9');
 scene.add(new T.HemisphereLight(0xfff3de,0xc3ae94,1.75));const light=new T.DirectionalLight(0xffe6be,1.55);light.position.set(-14,21,-7);scene.add(light);
 const api={T,scene,box,column,panel,barrier,solidRect,spot:(x,z,title,text,art)=>spots.push({x,z,title,text,art}),spawn:(x,z,yaw=0)=>Object.assign(pos,{x,z,yaw})};
 if(roomId==='scribes')makeScribes(api);else if(roomId==='chapel'||roomId==='paintings')makeSacred(api,roomId);else makeWorkroom(api,roomId);finish();resize();
 const initial=positionNear(pos.x,pos.z);if(initial){pos.x=initial[0];pos.z=initial[1]}
 $('status').hidden=true;addEventListener('resize',resize);
 let last=performance.now();
 function frame(now){requestAnimationFrame(frame);const dt=Math.min(.075,(now-last)/1000);last=now;if(document.hidden||document.querySelector('dialog[open]'))return;
 const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))-stick.z,s=Number(keys.has('d'))-Number(keys.has('a'))+stick.x;
 const turn=Number(keys.has('arrowright'))-Number(keys.has('arrowleft'));if(turn){pos.yaw+=turn*dt*1.55;update()}
 if(s||f){const k=dt*3.4/Math.max(1,Math.hypot(s,f)),dx=(Math.sin(pos.yaw)*f+Math.cos(pos.yaw)*s)*k,dz=(-Math.cos(pos.yaw)*f+Math.sin(pos.yaw)*s)*k,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));for(let i=0;i<steps;i++){if(isFree(pos.x+dx/steps,pos.z))pos.x+=dx/steps;if(isFree(pos.x,pos.z+dz/steps))pos.z+=dz/steps}update()}
 if(now<=dirtyUntil){camera.position.set(pos.x,1.62,pos.z);camera.rotation.set(pos.pitch,-pos.yaw,0,'YXZ');renderer.render(scene,camera);
 const closest=spots.reduce((a,b)=>!a||Math.hypot(b.x-pos.x,b.z-pos.z)<Math.hypot(a.x-pos.x,a.z-pos.z)?b:a,null);nearest=closest&&Math.hypot(closest.x-pos.x,closest.z-pos.z)<3.1?closest:null;$('inspect').hidden=!nearest;if(nearest)$('inspect').textContent='细看 · '+nearest.title}}
 requestAnimationFrame(frame);
}catch(e){console.error(e);$('status').hidden=false;$('status').textContent='场景未能载入。可从上方切换地点，或刷新重试。'}
if(!matchMedia('(pointer:coarse)').matches)$('hint').textContent='WASD 移动 · 拖动环视 · E 细看';
let drag=null;view.onpointerdown=e=>{if(drag)return;view.focus();drag={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;pos.yaw-=(e.clientX-drag.x)*.005;pos.pitch=clamp(pos.pitch+(e.clientY-drag.y)*.004,-1.25,1.35);drag.x=e.clientX;drag.y=e.clientY;update()};view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
let jid=null;const joy=$('joy');function steer(e){const r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/25,z=(e.clientY-r.top-r.height/2)/25,k=Math.max(1,Math.hypot(x,z));stick.x=x/k;stick.z=z/k;joy.firstElementChild.style.transform='translate('+stick.x*23+'px,'+stick.z*23+'px)'}
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);steer(e)};joy.onpointermove=e=>{if(jid===e.pointerId)steer(e)};joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{jid=null;resetMove()};addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const key=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)){e.preventDefault();keys.add(key)}if(key==='e'&&nearest)notes(nearest)});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',resetMove);document.addEventListener('visibilitychange',resetMove);document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',update));
})();

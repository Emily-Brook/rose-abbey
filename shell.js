(function(T){
'use strict';
const H=4.65,dep=.22;
function texture(mode){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const g=canvas.getContext('2d');let seed=9851;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let mortar=mode==='tile'?'#867363':'#958a79';g.fillStyle=mortar;g.fillRect(0,0,512,512);
 if(mode==='glass'){g.fillStyle='#eadab6';g.fillRect(0,0,512,512);for(let i=0;i<65;i++){g.beginPath();const x=rnd()*700-100,y=rnd()*600-50;g.moveTo(x,y);g.bezierCurveTo(x+20,y+40,x+90,y+58,x+115,y+105);g.strokeStyle='rgba(160,120,80,'+rnd()*.14+')';g.lineWidth=1+rnd()*4;g.stroke()}}
 else{let rows=mode==='tile'?6:9;const h=512/rows;for(let j=0;j<rows;j++){let x=-Math.floor((j%2)*58+12);let y=j*h;while(x<512){const w=mode==='tile'?128:Math.floor(73+rnd()*82);const n=rnd()*21,base=mode==='tile'?[160,137,112]:[186,177,156];g.fillStyle='rgb('+base.map(v=>v+n).join(',')+')';g.fillRect(x+1,y+1,w-2,h-2);g.fillStyle='#fffae948';g.fillRect(x+2,y+1,w-3,1.6);g.fillStyle='#614e3b38';g.fillRect(x+2,y+h-3,w-3,1.8);for(let l=0;l<24;l++){g.fillStyle=l%3?'#fffadd13':'#493f3520';g.fillRect(x+rnd()*w,y+rnd()*h,rnd()*9+1,rnd()*4+1)}x+=w}}}
 const data=g.getImageData(0,0,512,512);for(let i=0;i<data.data.length;i+=4){let n=(rnd()-.5)*10;for(let j=0;j<3;j++)data.data[i+j]+=n}g.putImageData(data,0,0);
 const tx=new T.CanvasTexture(canvas);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
}
class Batch{constructor(mat){this.mat=mat;this.positions=[];this.uv=[]}tri(a,b,c,uv){this.positions.push(...a,...b,...c);this.uv.push(...uv[0],...uv[1],...uv[2])}quad(p,u=[[0,0],[1,0],[1,1],[0,1]]){this.tri(p[0],p[1],p[2],[u[0],u[1],u[2]]);this.tri(p[0],p[2],p[3],[u[0],u[2],u[3]])}finish(group){if(!this.positions.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.computeVertexNormals();const m=new T.Mesh(g,this.mat);group.add(m);return m}}
const material=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide,...opts});
window.makeRoseShell=function(scene,map){
 const stone=new Batch(material('#f4e5cf',{map:texture('stone')})),floor=new Batch(material('#dfccb8',{map:texture('tile')})),trim=new Batch(material('#d6c6a6')),ochre=new Batch(material('#b99d78')),dark=new Batch(material('#83705a')),pane=new Batch(material('#e3cfa4',{map:texture('glass'),emissive:'#c1a779',emissiveIntensity:.58})),metal=new Batch(material('#746443')),roofTiles=new Batch(material('#ccbc9d',{map:texture('stone')})),beams=new Batch(material('#73614d'));
 const arch=new T.Group(),roof=new T.Group(),proxyGroup=new T.Group();scene.add(arch,roof,proxyGroup);roof.visible=false;
 const blockers=[],placements=map.rooms.map(()=>[]),plaquePos=map.rooms.map(()=>[]),specials=map.rooms.map(()=>[]),groups=map.rooms.map(()=>new T.Group());groups.forEach(g=>scene.add(g));
 function floorPolygon(poly,h,batch){const center=poly.reduce((o,p)=>[o[0]+p[0]/poly.length,o[1]+p[1]/poly.length],[0,0]);for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];batch.tri([center[0],h,center[1]],[a[0],h,a[1]],[b[0],h,b[1]],[center,a,b].map(p=>p.map(v=>v/3.6)))}}
 for(const r of map.rooms){floorPolygon(r.polygon,0,floor);if(r.id!==map.secret){floorPolygon(r.polygon,H,roofTiles);
 if(r.polygon.length===4){const [a,b,c,d]=r.polygon;const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(const t of [.24,.50,.76]){const u=lerp(a,b,t),v=lerp(d,c,t),len=Math.hypot(v[0]-u[0],v[1]-u[1]),nx=-(v[1]-u[1])/len*.07,nz=(v[0]-u[0])/len*.07;const corner=(p,sign,y)=>[p[0]+nx*sign,y,p[1]+nz*sign];beams.quad([corner(u,1,H-.13),corner(v,1,H-.13),corner(v,-1,H-.13),corner(u,-1,H-.13)]);for(const sg of [1,-1])beams.quad([corner(u,sg,H-.13),corner(v,sg,H-.13),corner(v,sg,H),corner(u,sg,H)])}}
 }else{const center=r.center;for(let i=0;i<r.polygon.length;i++){const a=r.polygon[i],b=r.polygon[(i+1)%r.polygon.length];const apex=[center[0],H+1.55,center[1]];const pt=(p,t)=>[p[0]*(1-t)+center[0]*t,H+1.55*Math.sin(t*Math.PI/2),p[1]*(1-t)+center[1]*t];for(let j=0;j<8;j++){let s=j/8,t=(j+1)/8;roofTiles.quad([pt(a,s),pt(b,s),pt(b,t),pt(a,t)])}const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];for(let j=0;j<8;j++){const left=[a[0]*.965+mid[0]*.035,a[1]*.965+mid[1]*.035],t=j/8,u=(j+1)/8;beams.quad([pt(a,t),pt(left,t),pt(left,u),pt(a,u)].map(p=>[p[0],p[1]-.055,p[2]]))}}}}
 let mirror=null;
 for(const w of map.walls){const [x,z]=w.a,[ex,ez]=w.b,L=Math.hypot(ex-x,ez-z),dx=(ex-x)/L,dz=(ez-z)/L,nx=-dz,nz=dx,c=L*(w.t??.5),door=w.type==='door'||w.type==='secret',win=w.type==='window',r=win?Math.min(.68,L*.28):Math.min(.99,L*.33),spring=win?3.04:2.13,sill=win?1.29:0;
 const p=(s,y,n)=>[x+s*dx+nx*n,y,z+s*dz+nz*n];
 const face=(batch,s,t,y1,y2,h1,h2,n)=>batch.quad([p(s,y1,n),p(t,y2,n),p(t,h2,n),p(s,h1,n)],[[s/3.8,y1/3.8],[t/3.8,y2/3.8],[t/3.8,h2/3.8],[s/3.8,h1/3.8]]);
 function rect(b,s,t,y,h,n1,n2){if(t<=s||h<=y)return;face(b,s,t,y,y,h,h,n1);face(b,s,t,y,y,h,h,n2);for(const v of [y,h])b.quad([p(s,v,n1),p(t,v,n1),p(t,v,n2),p(s,v,n2)]);for(const v of [s,t])b.quad([p(v,y,n1),p(v,y,n2),p(v,h,n2),p(v,h,n1)])}
 const block=(s,t,secret=false)=>{if(t>s){const a=p(s,0,0),b=p(t,0,0);blockers.push({a:[a[0],a[2]],b:[b[0],b[2]],rooms:w.rooms,secret})}};
 if(door||win){rect(stone,0,c-r,0,H,-dep,dep);rect(stone,c+r,L,0,H,-dep,dep);rect(stone,c-r,c+r,0,sill,-dep,dep);
 for(let i=0;i<15;i++){const a=i*Math.PI/15,b=(i+1)*Math.PI/15,s=c-Math.cos(a)*r,t=c-Math.cos(b)*r,y1=spring+Math.sin(a)*r,y2=spring+Math.sin(b)*r;
 for(const n of [-dep,dep]){face(stone,s,t,y1,y2,H,H,n);const f=(ang,rad)=>p(c-rad*Math.cos(ang),spring+rad*Math.sin(ang),n*1.29);(i%4===2?ochre:trim).quad([f(a+.009,r),f(b-.009,r),f(b-.009,r+.22),f(a+.009,r+.22)])}
 trim.quad([p(s,y1,-dep),p(t,y2,-dep),p(t,y2,dep),p(s,y1,dep)]);if(win)face(pane,s,t,sill,sill,y1,y2,0)}
 for(const s of [c-r-.11,c+r+.11]){rect(trim,s-.095,s+.095,sill,spring,-dep-.035,dep+.035);rect(ochre,s-.15,s+.15,spring-.15,spring+.035,-dep-.09,dep+.09);if(door){rect(trim,s-.145,s+.145,0,.2,-dep-.1,dep+.1);for(let n of [-dep,dep]){const origin=p(s,0,n),point=(a,y)=>[origin[0]+.125*Math.cos(a),y,origin[2]+.125*Math.sin(a)];for(let j=0;j<10;j++){const a=j*Math.PI/5,b=(j+1)*Math.PI/5;trim.quad([point(a,.2),point(b,.2),point(b,spring-.14),point(a,spring-.14)])}}}}
 if(win){rect(trim,c-r-.13,c+r+.13,sill-.13,sill,-dep-.12,dep+.12);rect(metal,c-.032,c+.032,sill,spring+r,-.036,.036);rect(metal,c-r,c+r,2.17,2.22,-.036,.036);block(0,L)}else{block(0,c-r);block(c+r,L);if(w.type==='secret')block(c-r,c+r,true)}
 }else{rect(stone,0,L,0,H,-dep,dep);block(0,L)}
 rect(trim,0,L,H-.10,H+.03,-dep-.045,dep+.045);
 const skirt=(s,t)=>rect(ochre,s,t,.05,.16,-dep-.03,dep+.03);
 if(door){skirt(0,c-r);skirt(c+r,L)}else skirt(0,L);
 if(w.rooms.length===1){rect(dark,0,L,-2.55,0,-dep,dep);rect(trim,0,L,-.16,.03,-dep-.1,dep+.1);rect(ochre,0,L,-2.48,-2.28,-dep-.12,dep+.12)}
 for(const id of w.rooms){const room=map.rooms[id],sg=((room.center[0]-x)*nx+(room.center[1]-z)*nz)>0?1:-1,yaw=Math.atan2(nx*sg,nz*sg),place=(s,off,width)=>{let o=p(s,0,sg*off);return{x:o[0],z:o[2],yaw,width}};
 if(w.type==='solid')placements[id].push(place(L/2,dep+.025,Math.max(.65,L-.85)));
 if(w.type==='door')plaquePos[id].push({...place(c,dep+.09,2.1),y:3.57,redInitial:room.red});
 if(win&&room.special==='altar')specials[id].push(['altar',place(c,dep+.07,2.1)]);
 if(w.type==='secret'&&id!==map.secret)specials[id].push(['mirror',{...place(c,0,r*2+.035),height:spring+r}]);
 }}
 [stone,floor,trim,ochre,dark,pane,metal].forEach(b=>b.finish(arch));roofTiles.finish(roof);beams.finish(roof);
 const proxies=new Batch(material('#796044')),paper=new Batch(material('#ab946f')),seen=new Set();
 for(const r of map.rooms){let pl=placements[r.id];pl.sort((a,b)=>b.width-a.width);pl.length=Math.min(pl.length,r.kind==='hall'?3:2);if(r.special==='altar')pl.length=0;for(const f of pl){const co=Math.cos(f.yaw),si=Math.sin(f.yaw),hwidth=Math.min(3.1,f.width-.14)*.5,q=(a,b,c)=>[f.x+co*a+si*c,b,f.z-si*a+co*c];
 const box=(b,a,e,y,t,z0,z1)=>{b.quad([q(a,y,z1),q(e,y,z1),q(e,t,z1),q(a,t,z1)]);b.quad([q(a,t,z0),q(e,t,z0),q(e,t,z1),q(a,t,z1)]);for(let d of [a,e])b.quad([q(d,y,z0),q(d,y,z1),q(d,t,z1),q(d,t,z0)])};
 box(proxies,-hwidth,hwidth,.04,2.4,0,.39);for(let k=0;k<4;k++){const y=.27+k*.51;for(let j=0;j<5;j++){const s=-hwidth+.05+(2*hwidth-.1)*j/5;box(paper,s,s+(2*hwidth-.1)/5-.065,y,y+.31,.39,.48)}box(proxies,-hwidth,hwidth,y+.345,y+.40,.37,.55)}
 const a=q(-hwidth,0,.48),b=q(hwidth,0,.48);blockers.push({a:[a[0],a[2]],b:[b[0],b[2]],rooms:[r.id]})}}
 proxies.finish(proxyGroup);paper.finish(proxyGroup);
 const extent=Math.max(...map.rooms.flatMap(r=>r.polygon.flat().map(Math.abs))),c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),area=extent*2.66;ctx.filter='blur(8px)';ctx.fillStyle='#67472a';for(const r of map.rooms){ctx.beginPath();r.polygon.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo']((.5+x/area)*512,(.5+z/area)*512));ctx.closePath();ctx.fill()}
 const shadow=new T.Mesh(new T.PlaneGeometry(area,area),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.31,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-2.59;scene.add(shadow);
 const irish=map.rooms.find(r=>r.regions?.includes('HIBERNIA')&&r.kind==='court')||map.rooms.find(r=>r.regions?.includes('HIBERNIA'));
 function build(id){if(seen.has(id)||!window.RoseInterior)return;seen.add(id);const r=map.rooms[id],g=groups[id],kit=window.RoseInterior,cp={x:r.center[0],z:r.center[1],yaw:0,width:2};kit.furnish(r,g,placements[id]);for(const [kind,pl] of specials[id]){const obj=kit.special(kind,g,pl);if(kind==='mirror')mirror=obj}
 let kind=r.special==='finis'?'papers':r.special==='mirror'?'bestiary':r.special==='entry'?'entry':r.special==='incense'||id===map.incense?'incense':r.id===irish?.id?'interlace':r.special==='altar'?null:'table';
 if(kind)kit.special(kind,g,cp);
 let panel=plaquePos[id][0];if(panel&&r.letter){const phrase=r.special==='entry'?'Apocalypsis Iesu Christi':r.special==='mirror'?'Super thronos viginti quatuor':'';kit.plaque(g,panel,r.letter,phrase)}
 }
 function setRooms(ids){const vis=new Set(ids);groups.forEach((g,id)=>{g.visible=vis.has(id);if(g.visible)build(id)})}
 return{roof,shadow,proxyGroup,blockers,setRooms,getMirror:()=>mirror,extent,props:specials};
};
})(THREE);

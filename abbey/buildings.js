/* Architectural meshes use local floor coordinates in metres. Each building
   has independent draw batches so distant interiors can be culled. */
window.buildAbbeyBuildings=function(scene,D){
 const T=THREE,blockers=[],entries={},materials={},stone='#cfbf9e',warm='#bda37a',ivory='#e5d8bb',wood='#775239',oak='#513d2d',red='#974f37',slate='#777b70',shadow='#44483f',glass='#93a99b',brass='#b59456';
 let libraryDoor=null,B,batch,orientation=0;
 function texture(key){
  if(!['stone','roof','floor','timber'].includes(key))return null;
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
  const colors={stone:['#998b78','#cdbea4','#c8bba4','#d6c9af'],roof:['#7b4635','#a56147','#aa664a','#99593f'],floor:['#998a76','#b3a78f','#b3a18a','#c3b69a'],timber:['#71503b','#896344','#79543c','#75583f']}[key];g.fillStyle=colors[0];g.fillRect(0,0,256,256);
  let seed=73;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const h=key==='stone'?32:key==='roof'?16:key==='floor'?64:32,w=key==='stone'?64:key==='roof'?32:key==='floor'?64:128;
  for(let y=0;y<256;y+=h)for(let x=-w;x<256;x+=w){const xx=x+((y/h)%2)*w/2;g.fillStyle=colors[1+Math.floor(rand()*3)];g.fillRect(xx+1,y+1,w-1,h-1);g.fillStyle='#fff2';g.fillRect(xx+1,y+1,w-1,1);for(let k=0;k<25;k++){g.fillStyle=rand()>.5?'#f9edcb22':'#47352216';g.fillRect(xx+rand()*w,y+rand()*h,key==='timber'?12:2,1)}}
  const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t
 }
 function mat(key){if(!materials[key]){const tx=texture(key);materials[key]=new T.MeshStandardMaterial({color:tx?0xffffff:key,map:tx,roughness:.94,side:T.DoubleSide,flatShading:true})}return materials[key]}
 function world(x,z){let c=Math.cos(orientation),s=Math.sin(orientation);return[B.x+x*c-z*s,B.z+x*s+z*c]}
 function triangle(k,a,b,c,uv){const ar=batch[k]||(batch[k]={pos:[],uv:[]});const cross=new T.Vector3().crossVectors(new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]));[a,b,c].forEach((p,i)=>{const q=world(p[0],p[2]);ar.pos.push(q[0],p[1],q[1]);const v=uv?.[i]||(Math.abs(cross.y)>Math.abs(cross.z)&&Math.abs(cross.y)>Math.abs(cross.x)?[p[0]/4,p[2]/4]:[Math.abs(cross.x)>Math.abs(cross.z)?p[2]/4:p[0]/4,p[1]/4]);ar.uv.push(...v)})}
 function quad(k,a,b,c,d){triangle(k,a,b,c);triangle(k,a,c,d)}
 function block(k,x,y,z,w,h,d){if(w<=0||d<=0||h<=0)return;const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;quad(k,[a,y,c],[a,y,e],[a,t,e],[a,t,c]);quad(k,[b,y,e],[b,y,c],[b,t,c],[b,t,e]);quad(k,[a,y,e],[b,y,e],[b,t,e],[a,t,e]);quad(k,[b,y,c],[a,y,c],[a,t,c],[b,t,c]);quad(k,[a,t,c],[a,t,e],[b,t,e],[b,t,c]);quad(k,[a,y,e],[a,y,c],[b,y,c],[b,y,e])}
 function pole(k,x,z,y,r,top,h,n=8){for(let i=0;i<n;i++){let a=Math.PI*2*i/n,b=Math.PI*2*(i+1)/n;const p=(r,t,y)=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];quad(k,p(r,a,y),p(top,a,y+h),p(top,b,y+h),p(r,b,y));triangle(k,[x,y+h,z],p(top,b,y+h),p(top,a,y+h))}}
 function wall(a,b,h,door=false,win=true){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/len,v=(b[1]-a[1])/len;let dw=Math.min(3.2,len*.48),spring=Math.min(2.65,h*.47),radius=Math.min(dw/2,h*.28);dw=radius*2;
  const p=(s,y,n=0)=>[a[0]+s*u-n*v,y,a[1]+s*v+n*u],coll=(s,e)=>{const l=p(s,0),r=p(e,0);blockers.push({a:world(l[0],l[2]),b:world(r[0],r[2])})};
  function slab(s,e,bot,top,k='stone',off=.17){if(e<=s)return;for(const n of [-off,off])quad(k,p(s,bot,n),p(e,bot,n),p(e,top,n),p(s,top,n));quad(k,p(s,top,-off),p(e,top,-off),p(e,top,off),p(s,top,off));for(const pt of [s,e])quad(k,p(pt,bot,-off),p(pt,bot,off),p(pt,top,off),p(pt,top,-off))}
  const m=len/2;
  if(door){slab(0,m-radius,0,h);slab(m+radius,len,0,h);coll(0,m-radius);coll(m+radius,len);
  for(let i=0;i<12;i++){const aa=Math.PI*i/12,bb=Math.PI*(i+1)/12,arc=(t,r,n)=>p(m-r*Math.cos(t),spring+r*Math.sin(t),n),s=m-radius*Math.cos(aa),e=m-radius*Math.cos(bb);
   for(const n of [-.17,.17]){quad('stone',arc(aa,radius,n),arc(bb,radius,n),p(e,h,n),p(s,h,n));quad(i%3?ivory:warm,arc(aa+.008,radius,n*1.32),arc(bb-.008,radius,n*1.32),arc(bb-.008,radius+.24,n*1.32),arc(aa+.008,radius+.24,n*1.32))}
   quad(warm,arc(aa,radius,-.17),arc(bb,radius,-.17),arc(bb,radius,.17),arc(aa,radius,.17))}
  for(const side of [-1,1])slab(m+side*(radius+.12)-.11,m+side*(radius+.12)+.11,0,spring,ivory,.23)
  }else{slab(0,len,0,h);coll(0,len)}
  slab(0,len,h-.18,h+.02,ivory,.26);
  if(win){const count=Math.max(1,Math.floor(len/5.6));for(let i=0;i<count;i++){let s=len*(i+.5)/count;if(door&&Math.abs(s-m)<radius+1.2)continue;
    const base=h*.48,wh=Math.min(2.25,h*.37);for(const n of [-.195,.195]){quad(shadow,p(s-.52,base,n),p(s+.52,base,n),p(s+.52,base+wh*.72,n),p(s-.52,base+wh*.72,n));triangle(shadow,p(s-.52,base+wh*.72,n),p(s+.52,base+wh*.72,n),p(s,base+wh,n));
    const q=n*1.045;for(const side of [-1,1]){const s0=s+side*.23;quad(glass,p(s0-.16,base+.09,q),p(s0+.16,base+.09,q),p(s0+.16,base+wh*.65,q),p(s0-.16,base+wh*.65,q));triangle(glass,p(s0-.16,base+wh*.65,q),p(s0+.16,base+wh*.65,q),p(s0,base+wh*.81,q))}}
  }}
 }
 function rect(x,z,w,d,h,doors=['S'],windowed=true){let a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;[[[a,c],[b,c],'N'],[[b,c],[b,e],'E'],[[b,e],[a,e],'S'],[[a,e],[a,c],'W']].forEach(([p,q,k])=>wall(p,q,h,doors.includes(k),windowed));block('floor',x,-.06,z,w,.10,d)}
 function gable(x,z,w,d,y,rise,along=true,tile='roof'){let emit=(u,yy,v)=>along?[x+u,yy,z+v]:[x+v,yy,z+u];let l=(along?w:d)/2+.36,s=(along?d:w)/2+.38,t=y+rise;for(let k of [-1,1])quad(tile,emit(-l,y,s*k),emit(l,y,s*k),emit(l,t,0),emit(-l,t,0));for(let k of [-1,1])triangle('stone',emit(l*k,y,-s),emit(l*k,y,s),emit(l*k,t,0));}
 function col(x,z,h){pole(warm,x,z,0,.48,.48,.22);pole(ivory,x,z,.22,.31,.27,h-.62);block(warm,x,h-.4,z,.87,.36,.87)}
 function stripArc(a,b,z0,h,along=true){const width=Math.abs(b-a),n=Math.max(1,Math.round(width/3.2)),dx=width/n;const p=(s,y,k)=>along?[a+s,y,z0+k]:[z0+k,y,a+s];for(let j=0;j<=n;j++){const po=p(j*dx,0,0);col(po[0],po[2],h-1.18)}for(let j=0;j<n;j++){const r=dx*.5-.28;for(let i=0;i<9;i++){const arc=(k,n,t)=>p((j+.5)*dx-(r+t)*Math.cos(k*Math.PI/9),h-1.18+(1.14+t)*Math.sin(k*Math.PI/9),n);for(const n of [-.24,.24])quad(i%2?ivory:warm,arc(i,n,0),arc(i+1,n,0),arc(i+1,n,.23),arc(i,n,.23));quad(stone,arc(i,-.24,0),arc(i+1,-.24,0),arc(i+1,.24,0),arc(i,.24,0))}}}
 function table(x,z,w=2.1,d=1){block('timber',x,.85,z,w,.15,d);for(const s of [-1,1])block(wood,x+s*w*.38,.06,z,.14,.79,d*.74)}
 function bed(x,z){block(oak,x,.12,z,1.26,.38,2.4);block('#c9c2a4',x,.51,z,1.2,.15,2.3);block('#a4a391',x,.66,z+.24,1.2,.045,1.45);block(ivory,x,.66,z-.83,1.01,.13,.42)}
 function cross(x,z,y,s){block(brass,x,y,z,s*.14,s,s*.14);block(brass,x,y+s*.6,z,s*.63,s*.14,s*.14)}
 function church(w,d){const nave=d*.55,l=-w/2,r=w/2,z=nave/2,cx=w*.16,tw=Math.min(w*.23,d*.57),xl=cx-tw/2,xr=cx+tw/2,h=Math.min(13,Math.max(7.5,d*.64)),roofH=d*.21;
 // Outline of a Latin cross with open interior where transepts join.
 const outline=[[l,-z],[xl,-z],[xl,-d/2],[xr,-d/2],[xr,-z],[r,-z],[r,z],[xr,z],[xr,d/2],[xl,d/2],[xl,z],[l,z]];
 for(let i=0;i<outline.length;i++){wall(outline[i],outline[(i+1)%12],h,i===11||i===8)}
 block('floor',0,-.04,0,w,.10,nave);block('floor',cx,-.04,0,tw,.10,d);gable(0,0,w,nave,h,roofH,true);gable(cx,0,tw,d,h,roofH*.93,false);
 pole('stone',cx,0,h+roofH*.64,tw*.31,tw*.31,3.4,8);pole(slate,cx,0,h+roofH*.64+3.4,tw*.36,.08,5.1,8);cross(cx,0,h+roofH*.64+8.48,1.7);
 const count=Math.max(3,Math.round(w/8));for(let j=0;j<count;j++){let x=l+(j+.55)*w/count;for(const side of [-1,1]){col(x,side*z*.73,h-1.1);if(x<cx-1)block(oak,x,.36,side*z*.48,.8,.24,z*.6)}block(wood,x,h-.85,0,.27,.36,nave)}
 block(warm,r-2.5,.08,0,3.1,.27,nave*.66);block(ivory,r-2.35,.35,0,1.55,1.1,3.1);cross(r-1.7,0,1.46,1.1);
 // West rose with stone tracery on the gable.
 const rr=Math.min(nave*.18,1.6),y=h-.85;for(let i=0;i<12;i++){const pt=(j,rad,k)=>[l-.22-k,y+Math.cos(j*Math.PI/6)*rad,Math.sin(j*Math.PI/6)*rad];triangle(i%2?glass:'#9c8073',pt(i,0,.05),pt(i,rr,.05),pt(i+1,rr,.05));quad(ivory,pt(i,rr,.08),pt(i+1,rr,.08),pt(i+1,rr+.15,.08),pt(i,rr+.15,.08))}
 }
 function cloister(w,d){const s=Math.min(w,d)*.17,H=3.6;for(const k of [-1,1]){const zi=k*(d-s)/2,xi=k*(w-s)/2;
 block('floor',0,-.05,zi,w,.11,s);block('floor',xi,-.05,0,s,.11,d-2*s);gable(0,zi,w,s,H,.9);gable(xi,0,s,d-2*s,H,.9,false);
 stripArc(-w/2,w/2,zi+k*s*.43,H);stripArc(-w/2+s,w/2-s,zi-k*s*.43,H);
 stripArc(-d/2+s,d/2-s,xi+k*s*.43,H,false);stripArc(-d/2+s,d/2-s,xi-k*s*.43,H,false)}
 pole(warm,0,0,.07,1.15,1.15,.75);pole('#75958a',0,0,.82,.94,.94,.015);block(wood,0,2.4,0,2.5,.16,.15);for(let k of [-1,1])block(wood,k*1.04,.7,0,.13,1.8,.15)
 }
 function aedificium(w,d){
  const xs=w*.365,zs=d*.365,h=18.5,points=[[0,-zs],[xs,0],[0,zs],[-xs,0]]; // diamond enclosing four cardinal towers
  const mid=xs*.25,depth=zs*.25;
  for(let i=0;i<4;i++){const a=points[i],b=points[(i+1)%4];wall(a,b,h,i===2);const inner=points.map(p=>[p[0]*.47,p[1]*.47]);
    const p=(v,y)=>[v[0],y,v[1]],roof=(v)=>[v[0]*.74,h+3.2,v[1]*.74];
    quad('roof',p(a,h),p(b,h),roof(b),roof(a));quad('roof',roof(a),roof(b),p(inner[(i+1)%4],h),p(inner[i],h));wall(inner[i],inner[(i+1)%4],h,i===2);
    quad('floor',p(a,.05),p(b,.05),p(inner[(i+1)%4],.05),p(inner[i],.05));
    for(let j=1;j<9;j++){const t=j/9,px=a[0]+(b[0]-a[0])*t,pz=a[1]+(b[1]-a[1])*t,nx=px+(Math.sign(px))*.2,nz=pz+(Math.sign(pz))*.2;
    block(shadow,nx,h*.73,nz,.97,1.63,.97);block(warm,nx,h*.72,nz,1.17,.16,1.17)}
  }
  for(const [x,z] of points){const r=Math.min(w,d)*.135,y=h+3.55;pole('stone',x,z,0,r,r,y,8);for(let j=0;j<8;j++){const q=j*Math.PI/4,t=q+Math.PI/4;blockers.push({a:world(x+r*Math.cos(q),z+r*Math.sin(q)),b:world(x+r*Math.cos(t),z+r*Math.sin(t))})}pole(ivory,x,z,y-.6,r+.20,r+.28,.65,8);pole(slate,x,z,y,r+.46,.08,5.25,8);pole(brass,x,z,y+5.2,.16,.03,1.65,8);
   for(let k=0;k<8;k++){const aa=(k+.5)*Math.PI/4,nn=[Math.cos(aa),Math.sin(aa)],t=[-nn[1],nn[0]],p=(s,y,n)=>[x+nn[0]*(r*Math.cos(Math.PI/8)+n)+s*t[0],y,z+nn[1]*(r*Math.cos(Math.PI/8)+n)+s*t[1]];for(const yy of [4,11,y-3.2]){const z0=yy,z1=yy+1.55;quad(shadow,p(-.44,z0,.025),p(.44,z0,.025),p(.44,z1,.025),p(-.44,z1,.025));triangle(shadow,p(-.44,z1,.025),p(.44,z1,.025),p(0,z1+.55,.025))}}}
  for(let j=-2;j<=2;j++){table(j*2.9-mid*.85,depth*1.8,2.05,1.1);table(mid*1.75,j*2.9,1.4,2.05)}
  const stairX=-xs*.47,stairZ=zs*.32;for(let i=0;i<9;i++)block(warm,stairX,.02,stairZ+i*.31,2,.15+i*.18,.33);
  libraryDoor=world(stairX,stairZ-.72);return world(-xs*.5-.88,zs*.5+.88)
 }
 function house(b){let w=b.w,d=b.d,long=w>=d,n=b.id,label=b.label||'',isStable=/stable|pig|stall|马|猪|牲畜/.test(n+label),isSmith=/smith|forge|锻|铁匠/.test(n+label),isBath=/bath|浴/.test(n+label),isInfirm=/infirm|hospital|医/.test(n+label),isSleep=/dorm|guest|宿|客舍|客房/.test(n+label);
 let h=isSleep?5.8:isSmith?4.5:isStable?3.5:4.35,side=b.doorSide||b.entrySide||(long?'S':'W');if(!['N','S','W','E'].includes(side))side=long?'S':'W';
 rect(0,0,w,d,h,[side],!isStable);gable(0,0,w,d,h,Math.min(4,Math.min(w,d)*.34),long,isStable?'timber':'roof');
 const free=Math.min(w,d),size=Math.max(w,d);for(let i=0;i<Math.min(9,Math.floor(size/4));i++){let q=(i+.5)*size/Math.floor(size/4)-size/2,x=long?q:w*.25,z=long?-d*.26:q;
 if(isInfirm||isSleep){bed(x,z)}
 else if(isBath){pole('timber',x,z,0,.9,.99,.82,10);pole('#789791',x,z,.82,.83,.83,.01,10)}
 else if(isStable){block('timber',x,.65,z,long?.15:w*.42,.8,long?d*.40:.15);block(wood,x,.05,z,.16,1.6,.16)}
 else if(isSmith){if(i%2===0){block(oak,x,.05,z,.75,.65,.75);block(shadow,x,.7,z,1.07,.3,.59);pole(shadow,x+.52,z,.77,.23,.05,.23,5)}}
 else{table(x,z,1.7,.85)}
 }
 if(isSmith||isBath){const x=-w*.3,z=-d*.27;block('stone',x,.06,z,2.1,h+3,1.5);block(oak,x,.1,z+.78,1.1,1.45,.09);block('#b76c34',x,.1,z+.85,.66,.6,.1);block(warm,x,h+2.9,z,2.35,.3,1.75)}
 return world(side==='W'?-w/2-.85:side==='E'?w/2+.85:0,side==='S'?d/2+.85:side==='N'?-d/2-.85:0)
 }
 for(const b of D.buildings){B=b;orientation=(b.angle||0)*Math.PI/180;batch={};const id=b.id.toLowerCase();
 if(id==='church'){church(b.w,b.d);entries[b.id]=world(-b.w/2-.90,0)}
 else if(id==='cloister'){cloister(b.w,b.d);entries[b.id]=world(-b.w/2-1,.8)}
 else if(id==='aedificium'||id==='library'){entries[b.id]=aedificium(b.w,b.d)}
 else{entries[b.id]=house(b)}
 const group=new T.Group();group.name=b.label||b.id;scene.add(group);
 for(const [key,data] of Object.entries(batch)){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.computeVertexNormals();g.computeBoundingSphere();const mesh=new T.Mesh(g,mat(key));mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}
 }
 return{blockers,libraryDoor,entries};
};

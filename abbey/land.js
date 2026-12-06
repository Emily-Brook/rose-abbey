// The grounds share their axes and feature footprints with the printed plan.
window.buildAbbeyLand=function(scene,D){
 const T=THREE,root=new T.Group(),cells=new Map(),palette=new Map(),textures={},blockers=[];
 root.name='修道院庭院与地形';scene.add(root);
 let seed=1289;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function color(hex){if(!palette.has(hex))palette.set(hex,new T.Color(hex));return palette.get(hex)}
 function tile(kind){
  const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');
  const earth=kind==='grass',wall=kind==='masonry',base=earth?'#aab283':wall?'#968977':'#cfbd98';
  g.fillStyle=base;g.fillRect(0,0,192,192);
  if(wall){for(let j=0;j<6;j++)for(let i=-1;i<5;i++){const x=i*51+(j%2?26:0),y=j*32,v=165+rnd()*24;g.fillStyle='rgb('+v+','+(v-12)+','+(v-32)+')';g.fillRect(x+1,y+1,49,30);g.fillStyle='#fff2';g.fillRect(x+1,y+1,49,1)}}
  for(let i=0;i<2600;i++){let x=rnd()*192,y=rnd()*192;g.fillStyle=rnd()<.5?'#3d40231a':'#fffada30';g.fillRect(x,y,rnd()*3+1,earth?rnd()*3+1:1)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t;
 }
 for(const k of ['grass','masonry','gravel'])textures[k]=tile(k);
 function tri(a,b,c,hex,tex=''){
  const key=[Math.floor((a[0]+b[0]+c[0])/75),Math.floor((a[2]+b[2]+c[2])/75),tex].join(':');
  let cell=cells.get(key);if(!cell){cell={p:[],c:[],uv:[],tex};cells.set(key,cell)}
  const shade=color(hex), ground=tex==='grass'||tex==='gravel',sx=Math.abs(b[0]-a[0])+Math.abs(c[0]-a[0])>=Math.abs(b[2]-a[2])+Math.abs(c[2]-a[2]);
  for(const p of [a,b,c]){cell.p.push(...p);cell.c.push(shade.r,shade.g,shade.b);if(tex)cell.uv.push(ground?p[0]/5:(sx?p[0]:p[2])/3.3,ground?p[2]/5:p[1]/3.3)}
 }
 function quad(a,b,c,d,col,tex){tri(a,b,c,col,tex);tri(a,c,d,col,tex)}
 function prism(x,y,z,w,h,d,col,yaw=0,tex=''){const co=Math.cos(yaw),si=Math.sin(yaw),p=(i,j,k)=>[x+i*w*co-k*d*si,y+j*h,z+i*w*si+k*d*co];const a=p(-.5,0,-.5),b=p(.5,0,-.5),c=p(.5,0,.5),e=p(-.5,0,.5),A=p(-.5,1,-.5),B=p(.5,1,-.5),C=p(.5,1,.5),E=p(-.5,1,.5);quad(A,E,C,B,col,tex);quad(a,A,B,b,col,tex);quad(b,B,C,c,col,tex);quad(c,C,E,e,col,tex);quad(e,E,A,a,col,tex)}
 function frustum(x,z,y,r1,r2,h,col,n=7,phase=0){const p=(j,r,H)=>[x+r*Math.cos(phase+j*2*Math.PI/n),H,z+r*Math.sin(phase+j*2*Math.PI/n)];for(let j=0;j<n;j++){quad(p(j,r1,y),p(j,r2,y+h),p(j+1,r2,y+h),p(j+1,r1,y),col);if(r2>0)tri([x,y+h,z],p(j+1,r2,y+h),p(j,r2,y+h),col)}}
 function flat(points,y,col,tex){const poly=points.map(([x,z])=>new T.Vector2(x,z));for(const ijk of T.ShapeUtils.triangulateShape(poly,[])){const p=ijk.map(i=>[points[i][0],y,points[i][1]]);tri(p[0],p[2],p[1],col,tex)}}
 const B=D.boundary,gate=D.gate;const center=B.reduce((s,p)=>[s[0]+p[0]/B.length,s[1]+p[1]/B.length],[0,0]);
 const expanded=B.map(p=>[center[0]+(p[0]-center[0])*1.23,center[1]+(p[1]-center[1])*1.23]);
 flat(expanded,-.055,'#ffffff','grass');
 for(let i=0;i<expanded.length;i++){const a=expanded[i],b=expanded[(i+1)%expanded.length],k=1.05,j=1.08,A=[center[0]+(a[0]-center[0])*k,-5-rnd()*2,center[1]+(a[1]-center[1])*k],B=[center[0]+(b[0]-center[0])*k,-6,center[1]+(b[1]-center[1])*k],C=[center[0]+(b[0]-center[0])*j,-8,center[1]+(b[1]-center[1])*j],E=[center[0]+(a[0]-center[0])*j,-8,center[1]+(a[1]-center[1])*j];quad([a[0],-.06,a[1]],[b[0],-.06,b[1]],B,A,'#a69877');quad(A,B,C,E,'#867e69')}
 function distSeg(p,a,b){let x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*z)}
 let ends=[];const open=3.6;
 function rampart(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.05)return;const yaw=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
 prism(x,0,z,d,3.5,.95,'#fff6df',yaw,'masonry');prism(x,3.47,z,d,.19,1.12,'#b8ae96',yaw);blockers.push({a,b});
 for(let k=1;k<=Math.floor(d/10);k++){let s=k/(Math.floor(d/10)+1);prism(a[0]+(b[0]-a[0])*s,0,a[1]+(b[1]-a[1])*s,.64,3.65,1.32,'#c7b898',yaw)}
 }
 for(let i=0;i<B.length;i++){const a=B[i],b=B[(i+1)%B.length],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);let t=((gate[0]-a[0])*dx+(gate[1]-a[1])*dz)/d;let perpendicular=Math.abs((gate[0]-a[0])*dz-(gate[1]-a[1])*dx)/d;
 if(distSeg(gate,a,b)>open){rampart(a,b);continue}let cut=Math.sqrt(Math.max(0,open*open-perpendicular*perpendicular)),lo=(t-cut)/d,hi=(t+cut)/d;
 for(let u of [lo,hi])if(u>0&&u<1){ends.push([a[0]+dx*u,a[1]+dz*u])}
 if(lo>0)rampart(a,[a[0]+dx*lo,a[1]+dz*lo]);if(hi<1)rampart([a[0]+dx*hi,a[1]+dz*hi],b)}
 for(const [x,z] of ends){frustum(x,z,0,1.55,1.42,5.2,'#bdaa8d',8);frustum(x,z,5.2,1.62,1.62,.35,'#d4c09c',8);frustum(x,z,5.55,1.89,.08,2.1,'#a25c42',8);blockers.push({a:[x-.5,z],b:[x+.5,z]})}
 if(ends.length===2){const [a,b]=ends,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),w=L/2;const P=(s,y,n)=>[(a[0]+b[0])/2+s*dx/L-n*dz/L,y,(a[1]+b[1])/2+s*dz/L+n*dx/L];
 for(let i=0;i<12;i++){const t=i*Math.PI/12,u=(i+1)*Math.PI/12,arc=(a,rad,n)=>P(Math.cos(a)*rad,2.25+Math.sin(a)*rad*.72,n);for(let n of [-.52,.52])quad(arc(t,w-.6,n),arc(u,w-.6,n),arc(u,w+.06,n),arc(t,w+.06,n),i%2?'#bba887':'#d5c2a1');quad(arc(t,w-.6,-.52),arc(u,w-.6,-.52),arc(u,w-.6,.52),arc(t,w-.6,.52),'#99846e')}}
 function path(line,width){const p=line;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*width/2,nz=dx/l*width/2;quad([a[0]-nx,.005,a[1]-nz],[a[0]+nx,.005,a[1]+nz],[b[0]+nx,.005,b[1]+nz],[b[0]-nx,.005,b[1]-nz],'#fff8ee','gravel');frustum(b[0],b[1],.0001,width/2,width/2,.003,'#c8ba99',10)}}
 const paths=D.paths.map(p=>Array.isArray(p)?p:p.points);for(let i=0;i<paths.length;i++)path(paths[i],i===0?4.5:2.8);
 const insideBuilding=(x,z)=>D.buildings.some(b=>Math.abs(x-b.x)<b.w/2+.75&&Math.abs(z-b.z)<b.d/2+.75);
 function tree(x,z,scale){prism(x,0,z,.29*scale,2.8*scale,.31*scale,'#79634c');const r=1.18*scale;frustum(x,z,1.60*scale,.25*r,r,1.5*scale,'#576d49',7,.35);frustum(x,z,3.10*scale,r,.68*r,2.0*scale,'#627852',7,.35);frustum(x,z,5.10*scale,.68*r,.03,1.3*scale,'#7e8e62',7,.35);blockers.push({a:[x-.13*scale,z],b:[x+.13*scale,z]})}
 const church=D.buildings.find(b=>b.id==='church');const avenue=paths.find(p=>p.length>=2&&Math.hypot(p[0][0]-gate[0],p[0][1]-gate[1])<3)||[gate,[church.x-church.w/2,church.z]];
 for(let i=1;i<avenue.length;i++){const a=avenue[i-1],b=avenue[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);for(let j=4;j<d-2;j+=5.8){const t=j/d;for(const s of [-1,1]){let x=a[0]+dx*t-s*dz/d*3.35,z=a[1]+dz*t+s*dx/d*3.35;if(!insideBuilding(x,z)&&!paths.some(p=>p.slice(1).some((q,k)=>distSeg([x,z],p[k],q)<2)))tree(x,z,.80+.25*rnd())}}}
 function inPath(x,z){return paths.some(path=>path.slice(1).some((q,i)=>distSeg([x,z],path[i],q)<1.8))}
 function grove(x,z,k){
  prism(x,0,z,.48*k,3.2*k,.43*k,'#745f4c');blockers.push({a:[x-.15,z],b:[x+.15,z]});
  for(let j=0;j<3;j++){const a=rnd()*6.28,r=1.45*k+rnd()*.65,X=x+Math.cos(a)*.83*k,Z=z+Math.sin(a)*.83*k,y=(2.12+rnd()*.58)*k;frustum(X,Z,y,.72*r,r,1.38*k,'#607348',6,a);frustum(X,Z,y+1.38*k,r,.23*r,1.35*k,j%2?'#829261':'#899968',6,a)}
 }
 function inside(x,z,poly){let n=false;poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])n=!n});return n}
 function field(x,z,w,d,flowers){const count=Math.max(2,Math.floor(w/2.4));for(let i=0;i<count;i++){const X=x+(i+.5-count/2)*(w/count),rw=w/count*.73;prism(X,.02,z,rw,.18,d,'#917452');prism(X,.19,z,rw*.80,.18,d*.97,i%2?'#74814b':'#6c794a');for(let j=0;j<Math.floor(d/.95);j++){const Z=z-d/2+(j+.7)*.95;if(j%2)prism(X,.34,Z,rw*.66,.09,.40,'#89945d');if(flowers&&j%3===0)prism(X+.14,.43,Z,.21,.12,.18,['#d0bd75','#b79096','#b6b591'][i%3])}}}
 for(const zone of D.zones||[]){const {x,z,w,d}=zone,id=zone.id||'';if(!Number.isFinite(w)||!Number.isFinite(d))continue;
 if(/grave|cemet|burial/.test(id)){for(let i=0;i<Math.max(2,Math.floor(w/3.7));i++)for(let j=0;j<Math.max(2,Math.floor(d/3.5));j++){let X=x-w/2+1.65+i*3.7,Z=z-d/2+1.5+j*3.5;if(insideBuilding(X,Z)||inPath(X,Z)||(zone.polygon&&!inside(X,Z,zone.polygon)))continue;prism(X,.005,Z,.81,.13,1.55,'#b0a591');prism(X,.15,Z-.59,.48,.61,.15,'#c5b99d');if((i+j)%3===0){prism(X,.72,Z-.59,.14,.43,.15,'#b5a68b');prism(X,.92,Z-.59,.48,.14,.16,'#b5a68b')}}}
 else if(id==='orchard'){for(let i=0;i<20;i++){const X=x+(rnd()-.5)*w,Z=z+(rnd()-.5)*d;if(!inPath(X,Z)&&!insideBuilding(X,Z))grove(X,Z,.8+rnd()*.55)}}
 else if(/garden|herb|veget|hort|flower/.test(id)){field(x,z,w,d,!/veget|kitchen/.test(id))}}
 for(const [,cell] of cells){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(cell.p,3));g.setAttribute('color',new T.Float32BufferAttribute(cell.c,3));if(cell.tex)g.setAttribute('uv',new T.Float32BufferAttribute(cell.uv,2));g.computeVertexNormals();g.computeBoundingSphere();const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1,vertexColors:true,map:cell.tex?textures[cell.tex]:null});root.add(new T.Mesh(g,material))}
 const hills=new T.Group(),points=[],hues=[];
 for(let i=0;i<64;i++){const angle=i*Math.PI/32,next=(i+1)*Math.PI/32,range=245,ht=a=>11+12*Math.sin(3*a)+10*Math.abs(Math.cos(5*a)) + 5*Math.cos(15*a),A=[range*Math.cos(angle),ht(angle),range*Math.sin(angle)],P=[range*Math.cos(next),ht(next),range*Math.sin(next)],b=[A[0],-25,A[2]],c=[P[0],-25,P[2]];const shade=color(i%3?'#a2ad9a':'#9eab96');for(const q of [A,b,c,A,c,P]){points.push(...q);hues.push(shade.r,shade.g,shade.b)}}
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(points,3));hg.setAttribute('color',new T.Float32BufferAttribute(hues,3));hg.computeVertexNormals();hills.add(new T.Mesh(hg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));hills.visible=false;scene.add(hills);
 return {blockers,group:root,hills}
};

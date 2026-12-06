/* First day, after nones. The forty desks follow the forty openings of the hall. */
window.makeScribes = function makeScribes(api) {
  const {scene,T,box,column,barrier,solidRect,spot,spawn}=api;
  const TAU=2*Math.PI, wallHeight=5.55, scale=.64;
  let seed=1427;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  function painted(w,h,painter,repeat=false,luminous=false){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    painter(canvas.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    if(repeat){texture.wrapS=T.RepeatWrapping;texture.wrapT=T.RepeatWrapping;}
    texture.anisotropy=4;
    const options={map:texture,side:T.DoubleSide};
    return luminous?new T.MeshBasicMaterial(options):new T.MeshLambertMaterial(options);
  }
  function stoneTexture(horizontal,colors){return painted(256,256,(ctx,w,h)=>{
    ctx.fillStyle=colors[0];ctx.fillRect(0,0,w,h);
    const rows=horizontal?6:4, step=h/rows;
    for(let j=0;j<rows;j++)for(let i=-1;i<4;i++){
      let x=(i+(j%2)*.5)*w/3,y=j*step;
      ctx.fillStyle=colors[1+Math.floor(rand()*(colors.length-1))];ctx.fillRect(x+1,y+1,w/3-2,step-2);
      ctx.fillStyle='rgba(255,247,215,.15)';ctx.fillRect(x+2,y+1,w/3-4,1.2);
    }
    for(let k=0;k<2600;k++){ctx.fillStyle=k%2?'rgba(255,250,224,.09)':'rgba(66,47,38,.065)';ctx.fillRect(rand()*w,rand()*h,rand()*4+1,rand()*2+1);}
  },true);}
  const wall=stoneTexture(true,['#a1927d','#cfbf9f','#d7c8ad','#cfc4b0','#dacdb4','#ccbea8']);
  const paving=stoneTexture(false,['#887964','#ad9b7e','#b5a489','#aa997e','#c0b197','#b5a68b']);
  const roof=stoneTexture(true,['#ad9d89','#c1b29a','#c8bda7','#c4b6a2','#bfb198']);
  const trim=new T.MeshLambertMaterial({color:0xd1bea1,side:T.DoubleSide});
  const wood=new T.MeshLambertMaterial({color:0x856648,side:T.DoubleSide});
  const gilt=new T.MeshLambertMaterial({color:0xa59464,side:T.DoubleSide});
  function leadedWindow(kind,cols){return painted(256,256,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#b9cdd0');sky.addColorStop(.6,'#f2e7ce');sky.addColorStop(1,'#c9bb94');c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let j=0;j<3;j++){c.fillStyle=['#c6cdbe','#b3bdae','#a8b3a0'][j];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+5;x+=4)c.lineTo(x,h*(.67+.12*j)-Math.sin(x*.023+j*1.3)*8-Math.cos(x*.043-j)*3);c.lineTo(w+5,h);c.fill();}
    if(kind==='court'){
      c.fillStyle='#d0cabe';c.fillRect(0,h*.24,w,h*.76);
      for(let j=0;j<15;j++)for(let k=-1;k<=6;k++){
        c.fillStyle=['#cac3b3','#d7cfbf','#c9c3b5','#d1c9b9'][(j+k+20)%4];c.fillRect((k+(j%2)*.5)*w/5,h*.24+j*h/18,w/5-1,h/18-1);
      }
      c.fillStyle='#bcb7a9';c.fillRect(0,h*.24,w,4);
    }
    for(let y=0;y<8;y++)for(let x=0;x<cols;x++){
      c.fillStyle=rand()<.5?'rgba(251,246,228,.12)':'rgba(208,213,201,.09)';c.fillRect(x*w/cols,y*h/8,w/cols,h/8);
    }
    c.strokeStyle='#8a9386';c.lineWidth=1.8;c.beginPath();for(let j=1;j<cols;j++){c.moveTo(j*w/cols,0);c.lineTo(j*w/cols,h);}for(let j=1;j<8;j++){c.moveTo(0,j*h/8);c.lineTo(w,j*h/8);}c.stroke();
  },false,true);}
  const glass={tower:leadedWindow('tower',5),large:leadedWindow('large',8),court:leadedWindow('court',4)};
  function folio(mode){return painted(384,256,(c,w,h)=>{
    c.fillStyle='#67503d';c.fillRect(0,0,w,h);
    const sheet=c.createLinearGradient(0,0,w,0);for(const [p,col] of [[0,'#cbac71'],[.06,'#eddeb0'],[.47,'#ecddb3'],[.51,'#bda47a'],[.55,'#e2cca0'],[.93,'#eedeb5'],[1,'#c8af85']])sheet.addColorStop(p,col);
    c.fillStyle=sheet;c.fillRect(6,6,w-12,h-12);
    let edge=mode===1?'#31586b':'#963f35';
    for(let side=0;side<2;side++){
      const left=side*184+26,top=29;
      c.strokeStyle='#be9b71';c.lineWidth=.7;c.strokeRect(left-5,top-7,145,207);
      for(let line=0;line<21;line++){
        let x=left+(side===0&&line<5?40:0),y=top+line*9.6;
        c.fillStyle='#cfb98b';c.fillRect(left,y+6,130,.75);
        while(x<left+126){c.fillStyle=(line===7||line===15)&&mode!==2?edge:'#4b4032';let len=1+rand()*1.8;c.fillRect(x,y+rand()*2,len,3+rand()*3);x+=len+rand()*2.2+(rand()<.17?3:0);}
      }
      if(!side){c.fillStyle=edge;c.fillRect(left,top-2,34,40);c.strokeStyle='#b99843';c.lineWidth=2;c.strokeRect(left+2,top,30,36);c.fillStyle='#ebca71';c.font='italic bold 34px Georgia, serif';c.fillText(mode===1?'D':'P',left+4,top+31);}
    }
    if(mode===1){c.lineWidth=1.8;c.strokeStyle='#436353';c.beginPath();c.moveTo(14,230);c.bezierCurveTo(35,167,2,70,22,14);c.stroke();for(let i=0;i<12;i++){let y=22+i*17,x=15+3*Math.sin(i);c.fillStyle=i%3===0?'#9c493c':'#af913e';c.beginPath();c.ellipse(x,y,4.5,2,i*.24,0,TAU);c.fill();}}
    if(mode===1){
      // A running stag, one of the creatures Adso sees growing from the letters.
      c.save();c.translate(137,230);c.scale(.65,.65);c.strokeStyle='#714831';c.fillStyle='#a77242';c.lineWidth=2.2;
      c.beginPath();c.moveTo(-20,-6);c.bezierCurveTo(-13,-12,0,-12,9,-9);c.lineTo(19,-22);c.lineTo(26,-24);c.lineTo(33,-23);c.lineTo(30,-20);c.lineTo(24,-18);c.lineTo(18,-7);c.bezierCurveTo(14,2,3,2,-5,0);c.lineTo(-17,1);c.closePath();c.fill();c.stroke();
      c.beginPath();for(const limb of [[7,-1,25,3,34,-2],[11,-3,29,-7,33,-13],[-13,-1,-19,8,-30,11],[-10,-1,-27,-2,-35,4],[22,-23,16,-32,17,-39],[20,-28,12,-30,9,-35],[18,-31,11,-35,11,-40]]){c.moveTo(limb[0],limb[1]);c.lineTo(limb[2],limb[3]);c.lineTo(limb[4],limb[5]);}c.stroke();
      c.fillStyle='#332b24';c.fillRect(26,-23,2,2);c.restore();
    }
    if(mode===2){const left=208;c.fillStyle='#ddcba9';c.fillRect(left,21,146,76);c.fillRect(left,106,146,111);c.fillRect(left,97,8,9);c.fillRect(left+137,97,9,9);c.strokeStyle='#a68d67';c.strokeRect(left+7,96,131,10);}
  });}
  const pages=[folio(0),folio(1),folio(2)];
  // Sector-local batches keep the software renderer's frustum culling effective.
  let batches=new Map();
  function tri(mat,p,q,r,uv=[[0,0],[1,0],[1,1]]){
    let b=batches.get(mat);if(!b){b={pos:[],uv:[]};batches.set(mat,b);}
    b.pos.push(...p,...q,...r);b.uv.push(...uv[0],...uv[1],...uv[2]);
  }
  function quad(mat,p,q,r,s,uv=[[0,0],[1,0],[1,1],[0,1]]){
    tri(mat,p,q,r,[uv[0],uv[1],uv[2]]);tri(mat,p,r,s,[uv[0],uv[2],uv[3]]);
  }
  function flush(){for(const [mat,b] of batches){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.computeVertexNormals();scene.add(new T.Mesh(g,mat));}batches=new Map();}
  function frame(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
    return {l,yaw:Math.atan2(-dz,dx),v:(u,y,n=0)=>[a[0]+u*dx-n*dz,y,a[1]+u*dz+n*dx]};}
  function block(f,u,y,n,w,h,d,color){const p=f.v(u,y,n);box(p[0],y,p[2],w,h,d,color,f.yaw);}
  function panelRect(f,mat,left,right,low,high,n){quad(mat,f.v(left,low,n),f.v(right,low,n),f.v(right,high,n),f.v(left,high,n),[[left/3,low/2.4],[right/3,low/2.4],[right/3,high/2.4],[left/3,high/2.4]]);}
  const outer=[], tower=[[-9.425,-25.375],[-13.05,-34.365],[-5.8,-44.225],[5.8,-44.225],[13.05,-34.365],[9.425,-25.375]];
  for(let i=0;i<4;i++)for(const [x,z] of tower){const t=i*Math.PI/2;outer.push([scale*(x*Math.cos(t)-z*Math.sin(t)),scale*(x*Math.sin(t)+z*Math.cos(t))]);}
  const hole=Array.from({length:8},(_,i)=>[Math.sin((i-.5)*TAU/8)*8.6,-Math.cos((i-.5)*TAU/8)*8.6]);
  const floorPoints=outer.concat(hole), vec=p=>new T.Vector2(...p);
  for(const indices of T.ShapeUtils.triangulateShape(outer.map(vec),[hole.map(vec)])){
    const points=indices.map(i=>floorPoints[i]);tri(paving,...points.map(([x,z])=>[x,0,z]),points.map(([x,z])=>[x/3,z/3]));}
  flush();
  let stations=0;
  function desk(f,u){
    const key=stations++, n=1.08;
    function surface(mat,x1,x2,z1,z2,y1,y2){quad(mat,f.v(u+x1,y1,n+z1),f.v(u+x2,y1,n+z1),f.v(u+x2,y2,n+z2),f.v(u+x1,y2,n+z2),[[0,1],[1,1],[1,0],[0,0]]);}
    for(const side of [-.7,.7]){block(f,u+side,.03,n,.12,.93,.69,'#796044');block(f,u+side,0,n,.2,.07,.9,'#6a523b');}
    block(f,u,.34,n,1.46,.12,.10,'#7c5e40');
    // Sloping timber board, with foot ledge to retain sheets and rulers.
    surface(wood,-.88,.88,-.42,.46,1.21,.94);block(f,u,.93,n+.44,1.82,.08,.05,'#8d6745');
    for(const side of [-.88,.88])quad(wood,f.v(u+side,.89,n-.42),f.v(u+side,1.21,n-.42),f.v(u+side,.94,n+.46),f.v(u+side,.89,n+.46));
    surface(pages[key%3===0||key===5?1:0],-.59,.13,-.02,.37,1.096,.973);
    block(f,u+.31,1.15,n-.27,.09,.4,.11,'#70543a');surface(wood,-.04,.70,-.35,-.07,1.67,1.28);surface(pages[2],-.007,.67,-.34,-.08,1.68,1.315);
    let ink=f.v(u-.73,1.21,n-.29);column(ink[0],1.21,ink[2],.045,.078,.15,'#594337',8);column(ink[0],1.36,ink[2],.064,.07,.008,'#282422',8);
    tri(gilt,f.v(u-.74,1.35,n-.29),f.v(u-.59,1.69,n-.32),f.v(u-.62,1.49,n-.32));
    block(f,u+.48,1.004,n+.24,.47,.025,.045,'#bc955f');block(f,u+.65,1.05,n+.05,.16,.045,.12,'#b7ad96');
    block(f,u,0,n+1.04,.41,.43,.36,'#70543c');block(f,u,.43,n+1.04,.57,.085,.47,'#8c6b4c');
    const p=f.v(u,0,n+.28);solidRect(p[0],p[2],1.8,1.65,f.yaw);
  }
  function windowBay(f,u,width,kind){
    const half=width/2,sill=kind==='court'?1.69:1.31,spring=kind==='large'?3.27:3.49,rise=kind==='court'?.48:.83;
    const curve=(t)=>[u+half*Math.cos(t),spring+rise*Math.sin(t)];
    panelRect(f,wall,u-half,u+half,0,sill,0);
    const contour=[];for(let i=0;i<=8;i++)contour.push(curve(Math.PI*(1-i/8)));
    for(let i=0;i<8;i++){
      const [a,b]=[contour[i],contour[i+1]];
      quad(wall,f.v(a[0],a[1]),f.v(b[0],b[1]),f.v(b[0],wallHeight),f.v(a[0],wallHeight),[[a[0]/3,a[1]/2.4],[b[0]/3,b[1]/2.4],[b[0]/3,wallHeight/2.4],[a[0]/3,wallHeight/2.4]]);
      quad(trim,f.v(a[0],a[1],-.28),f.v(b[0],b[1],-.28),f.v(b[0],b[1]+.08,.055),f.v(a[0],a[1]+.08,.055));
    }
    for(const side of [-1,1]){const x=u+side*half;quad(trim,f.v(x,sill,-.3),f.v(x,spring,-.3),f.v(x,spring,.055),f.v(x,sill,.055));block(f,x,sill,.045,.10,spring-sill,.13,'#cbb99b');}
    block(f,u,sill-.105,.065,width+.25,.11,.42,'#c9b596');
    // Leaded clear glass, inset behind the actual arched opening.
    const glassUV=([x,y])=>[(x-u+half)/width,(y-sill)/(spring+rise-sill)];
    const outline=[[u-half,sill],...contour,[u+half,sill]],base=[u,sill];
    for(let i=1;i<outline.length;i++){const p=outline[i-1],q=outline[i];tri(glass[kind],f.v(...base,-.30),f.v(...p,-.30),f.v(...q,-.30),[base,p,q].map(glassUV));}
    desk(f,u);
  }
  function side(a,b,num,kind){const f=frame(a,b),span=f.l/num,opening=kind==='large'?2.86:kind==='court'?1.02:1.72;barrier(...a,...b);
    let left=0;for(let i=0;i<num;i++){let center=(i+.5)*span;panelRect(f,wall,left,center-opening/2,0,wallHeight,0);windowBay(f,center,opening,kind);left=center+opening/2;}
    panelRect(f,wall,left,f.l,0,wallHeight,0);block(f,f.l/2,.01,.05,f.l,.17,.17,'#aa977f');block(f,f.l/2,4.47,.065,f.l,.10,.19,'#b4a28c');flush();}
  for(let i=0;i<outer.length;i++){let long=i%6===5;side(outer[i],outer[(i+1)%outer.length],long?3:1,long?'large':'tower');}
  for(let i=0;i<8;i++)side(hole[(i+1)%8],hole[i],1,'court');
  const unit=a=>[Math.sin(a),-Math.cos(a)];
  const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
  function rayDistance(angle,polygon){const ray=unit(angle);let nearest=Infinity;
    for(let i=0;i<polygon.length;i++){const a=polygon[i],b=polygon[(i+1)%polygon.length],edge=[b[0]-a[0],b[1]-a[1]],den=cross(ray,edge);if(Math.abs(den)<1e-9)continue;
      const t=cross(a,edge)/den,s=cross(a,ray)/den;if(t>0&&s>-.00001&&s<1.00001)nearest=Math.min(nearest,t);}
    return nearest;}
  function roofPoint(angle,t){const a=rayDistance(angle,hole),b=rayDistance(angle,outer),r=a+(b-a)*t,dir=unit(angle);
    const archRad=Math.abs(Math.sin(TAU*t)),archSide=Math.abs(Math.cos(4*angle));
    return [r*dir[0],4.64+.68*Math.max(archRad,archSide)+.24*Math.min(archRad,archSide),r*dir[1]];}
  function rib(p,q,width,drop){const len=Math.hypot(q[0]-p[0],q[2]-p[2]);if(len<1e-8)return;
    const x=-(q[2]-p[2])*width*.5/len,z=(q[0]-p[0])*width*.5/len;
    const corner=(a,s,h)=>[a[0]+s*x,a[1]+h,a[2]+s*z];
    quad(trim,corner(p,1,-drop),corner(q,1,-drop),corner(q,-1,-drop),corner(p,-1,-drop));
    for(const s of [-1,1])quad(trim,corner(p,s,.025),corner(q,s,.025),corner(q,s,-drop),corner(p,s,-drop));}
  const angles=[...outer,...hole].map(p=>(Math.atan2(p[0],-p[1])+TAU)%TAU);
  for(let i=0;i<64;i++)angles.push(i*TAU/64);
  const sorted=[...new Set(angles.map(n=>Math.round(n*1e8)/1e8))].sort((a,b)=>a-b);
  for(let i=0;i<sorted.length;i++){
    const a=sorted[i],b=i+1<sorted.length?sorted[i+1]:TAU;
    if(b-a<.00001)continue;
    for(let j=0;j<6;j++){
      const corners=[roofPoint(a,j/6),roofPoint(b,j/6),roofPoint(b,(j+1)/6),roofPoint(a,(j+1)/6)];quad(roof,...corners,corners.map(p=>[p[0]/3,p[2]/3]));
      if(Math.abs(Math.cos(a*4))<1e-6)rib(corners[0],corners[3],.28,.16);
      if(j===3)rib(corners[0],corners[1],.24,.16);
    }if(i%12===11)flush();
  }flush();
  function pier(x,z){
    column(x,0,z,.53,.53,.14,'#b39f84',8);column(x,.14,z,.47,.37,.21,'#c1af92',8);column(x,.35,z,.36,.34,3.93,'#c4b297',8);
    column(x,4.28,z,.36,.48,.16,'#cbbba1',8);column(x,4.44,z,.5,.57,.13,'#b8a289',8);column(x,4.57,z,.55,.59,.15,'#cbb89d',8);solidRect(x,z,.72,.72,Math.PI/4);
  }
  for(let i=0;i<8;i++){const p=roofPoint((i+.5)*TAU/8,.5);pier(p[0],p[2]);}
  // East tower: the stair and the hall share a landing. Leave the passage around it open.
  const stairX=22.0,stairZ=0;
  column(stairX,0,stairZ,.39,.34,wallHeight,'#bda98d',10);
  for(let i=0;i<27;i++){
    const a=-.65+i*.225,b=a+.23,y=i*.171;
    const at=(r,t,h)=>[stairX+r*Math.cos(t),h,stairZ+r*Math.sin(t)];
    quad(trim,at(.27,a,y+.16),at(1.61,a,y+.16),at(1.61,b,y+.16),at(.27,b,y+.16));
    quad(wall,at(.27,a,y),at(1.61,a,y),at(1.61,a,y+.16),at(.27,a,y+.16));
    quad(wall,at(1.61,a,y),at(1.61,b,y),at(1.61,b,y+.16),at(1.61,a,y+.16));
  }flush();
  const stepBounds=Array.from({length:12},(_,i)=>[stairX+1.6*Math.cos(i*TAU/12),stairZ+1.6*Math.sin(i*TAU/12)]);
  for(let i=0;i<12;i++)barrier(...stepBounds[i],...stepBounds[(i+1)%12]);
  function noteAt(f,u,title,text,canvas){const p=f.v(u,0,2.88);spot(p[0],p[2],title,text,canvas);}
  const east=frame(outer[6],outer[7]), diagonal=frame(outer[5],outer[6]),northeast=frame(hole[2],hole[1]);
  noteAt(east,east.l/2,'抄写台上的母本','原本靠在抄写台上端的书架上。抄手把开了狭缝的纸盖在书页上，好让目光停在正在誊录的一行。这里绘出的笔迹与版式是复原示意。',pages[2].map.image);
  noteAt(diagonal,diagonal.l*1/6,'彩饰与朱书','阿德索看见，光线最好的位置留给擅长彩饰、朱书和抄写的人。有些桌上还备有金色和彩色墨料。阿德尔莫的袖珍祈祷书里，有鹿从字母末梢奔出。放大这页，可以看见据此绘制的小鹿、卷叶和彩饰首字母。',pages[1].map.image);
  noteAt(northeast,northeast.l/2,'八角采光井','从高窄的窗向里望，是大厦中央的八角形采光井。它的八面各开一窗，和外墙的三十二扇窗一起，把冬日午后的光送到四十张写字台。');
  const west=frame(outer[14],outer[15]);noteAt(west,west.l/2,'羊皮纸与抄写工具','抄手用浮石磨平羊皮纸，用直尺划出基线，再以小刀削好羽管笔。墨角盛墨，斜面下缘托住摊开的书页。',pages[0].map.image);
  spot(20.25,1.67,'东塔旋梯','阿德索和威廉从餐厅穿入东塔，顺着圆梯抵达这间占满整层的大厅。沿墙有五扇塔窗，每个窗下都有一席。');
  spawn(18.9,-2.6,Math.PI*.22);
};

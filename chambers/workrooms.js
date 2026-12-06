// Furniture and architectural elevations are local to each interior, in metres.
(function () {
  'use strict';

  const oak = '#795138', oakDark = '#4c3629', oakLight = '#966844';
  const limestone = '#b9ab91', linen = '#ebe4d2', iron = '#413c34';
  let seed = 0;
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function paint(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    return c;
  }
  // A thick ashlar jamb, splayed reveal and leaded lights appear on the interior elevation.
  function wallArt(width, height, windows, doors, rich) {
    const W = Math.round(width * 75), H = Math.round(height * 75), unit = W / width;
    return paint(W, H, (g, w, h) => {
      g.fillStyle = rich ? '#93816e' : '#9b907c'; g.fillRect(0, 0, w, h);
      for (let row = 0, yy = 0; yy < h; row++) {
        const bh = (0.33 + noise() * .11) * unit;
        for (let xx = -(row % 2) * unit * .5; xx < w;) {
          const bw = unit * (.77 + .44 * noise()), tint = Math.floor(184 + noise() * 16);
          g.fillStyle = 'rgb(' + tint + ',' + (tint - (rich ? 18 : 14)) + ',' + (tint-34) + ')';
          g.fillRect(xx+1, yy+1, bw-1.5, bh-1.5);
          g.fillStyle = '#f5e5c43c'; g.fillRect(xx+2, yy+2, bw-4, 1);
          for (let i=0; i<13; i++){g.fillStyle=noise()>.5?'#5f514215':'#fff5db29';g.fillRect(xx+noise()*bw, yy+noise()*bh, 1+noise()*7, 1);}
          xx += bw;
        }
        yy += bh;
      }
      const arch=(x,base,ww,hh)=>{
        let r=ww/2, spring=base-hh+r;
        g.beginPath(); g.moveTo(x-r,base);g.lineTo(x-r,spring);g.arc(x,spring,r,Math.PI,2*Math.PI);g.lineTo(x+r,base);g.closePath();
      };
      windows.forEach(v => {
        const x=w/2+v*unit, base=h-(rich?2.03:1.3)*unit;
        const ww=(rich?1.56:1.35)*unit, hh=(rich?2.14:1.9)*unit;
        arch(x,base,ww+unit*.34,hh+unit*.20);g.fillStyle='#baab90';g.fill();g.strokeStyle='#88755f';g.lineWidth=2;g.stroke();
        arch(x,base-.06*unit,ww,hh);g.fillStyle='#796c5b';g.fill();
        arch(x,base-.18*unit,ww*.76,hh*.92);g.save();g.clip();
        const light=g.createLinearGradient(0,base-hh,0,base);light.addColorStop(0,'#b4c8bf');light.addColorStop(.5,'#e1ddbd');light.addColorStop(.85,'#e8d5ac');light.addColorStop(1,'#c0b99d');g.fillStyle=light;g.fillRect(x-ww/2,base-hh,ww,hh);
        g.strokeStyle='#6e786a';g.lineWidth=1.4;
        for(let t=-hh;t<ww+hh;t+=unit*.21){for(const s of [-1,1]){g.beginPath();g.moveTo(x-ww/2+t,base-hh);g.lineTo(x-ww/2+t+s*hh*.7,base);g.stroke();}}
        g.restore();g.fillStyle='#988b73';g.fillRect(x-2.25,base-hh*.83,4.5,hh*.71);
        g.fillStyle='#d9c9ac';g.fillRect(x-ww*.59,base,ww*1.18,unit*.1);
      });
      doors.forEach(v=>{
        const x=w/2+v*unit, ww=1.42*unit, hh=2.6*unit;
        arch(x,h,ww+unit*.4,hh+unit*.2);g.fillStyle='#867560';g.fill();arch(x,h,ww,hh);
        g.save();g.clip();g.fillStyle='#674c39';g.fillRect(x-ww/2,h-hh,ww,hh);
        for(let j=1;j<8;j++){const xx=x-ww/2+j*ww/8;g.fillStyle='#3c2f26';g.fillRect(xx,h-hh,1.5,hh);g.fillStyle='#8b694b';g.fillRect(xx+2,h-hh,1.5,hh);}
        for(const k of [.27,.72]){const y=h-hh*k;g.fillStyle='#45403a';g.fillRect(x-ww/2,y,ww*.76,5);for(const n of [.05,.33,.6]){g.fillStyle='#898172';g.fillRect(x-ww/2+ww*n,y+1,2,2);}}
        g.restore();
      });
      if(rich){g.fillStyle='#784b35';g.fillRect(0,h*.13,w,3);g.fillStyle='#b29662';g.fillRect(0,h*.13+5,w,2);}
    });
  }
  function roomShell(a,w,d,h,rich) {
    const {box,panel,barrier}=a, xx=w/2, zz=d/2;
    box(0,-.15,0,w+.35,.15,d+.35,'#8b7965');
    // Individual slab tops break up the long axis at human scale.
    const tile=rich?1.15:.9;
    for(let iz=0,z=-zz;z<zz;z+=tile,iz++){
      for(let x=-xx-(iz%2)*.68;x<xx;x+=1.36){
        const left=Math.max(x,-xx), right=Math.min(x+1.36,xx);
        if(right-left>.025)box((left+right)/2,-.012,(z+Math.min(zz,z+tile))/2,right-left-.014,.018,Math.min(tile,zz-z)-.014,['#ae9d84','#ae9a80','#b3a18a','#b7a48b','#aa9981'][Math.floor(noise()*5)]);
      }
    }
    const walls=[
      [0,-zz,w,0,rich?[-4.8,0,4.8]:[],rich?[]:[3.0]],
      [0,zz,w,Math.PI,rich?[]:[-1.9,1.9],rich?[2.5]:[]],
      [-xx,0,d,Math.PI/2,rich?[-5.7,0,5.7]:[-3.4,2.7],[]],
      [xx,0,d,-Math.PI/2,rich?[-5.7,0,5.7]:[-2.7,2.7],[]]
    ];
    walls.forEach(([x,z,length,yaw,win,doors])=>{
      const nx=Math.sin(yaw),nz=Math.cos(yaw);
      box(x-nx*.12,0,z-nz*.12,length+.25,h,.24,limestone,yaw);
      panel(x+nx*.009,h/2,z+nz*.009,length,h,wallArt(length,h,win,doors,rich),yaw);
      box(x+nx*.036,.012,z+nz*.036,length,.16,.085,'#ae9b80',yaw);
      box(x+nx*.05,h-.28,z+nz*.05,length,.18,.13,'#8e7963',yaw);
    });
    barrier(-xx,-zz,xx,-zz);barrier(xx,-zz,xx,zz);barrier(xx,zz,-xx,zz);barrier(-xx,zz,-xx,-zz);
    box(0,h,0,w+.25,.2,d+.25,rich?'#675140':'#785b43');
    for(let x=-xx+.45;x<xx;x+=.89)box(x,h-.065,0,.032,.075,d,'#514232');
    for(let z=-zz+.85; z<zz; z+=rich?3.55:2.8){
      box(0,h-.30,z,w,.27,.25,oakDark);
      for(const side of [-1,1]){box(side*(xx-.19),h-.53,z,.38,.25,.39,oak);box(side*(xx-.32),h-.41,z,.65,.13,.42,oak);}
    }
  }

  function table(a,x,z,w,d,y=0) {
    const {box}=a;
    const longX=w>d, len=Math.max(w,d), span=Math.min(w,d);
    for(let i=0;i<4;i++){
      const off=(i-1.5)*span/4, c=[oak,oakLight,'#895c3f','#80563b'][i];
      box(x+(longX?0:off),y+.8,z+(longX?off:0),longX?w:span/4-.009,.103,longX?span/4-.009:d,c);
    }
    for(const side of [-1,1]){
      const tx=x+(longX?side*len*.37:0), tz=z+(longX?0:side*len*.37);
      box(tx,y+.07,tz,longX?.17:span*.66,.72,longX?span*.66:.17,oakDark);
      box(tx,y+.025,tz,longX?.27:span*.88,.1,longX?span*.88:.27,oak);
      box(tx,y+.69,tz,longX?.23:span*.9,.1,longX?span*.9:.23,oak);
    }
    box(x,y+.28,z,longX?w*.80:.12,.13,longX?.12:d*.80,oak);
  }
  function bench(a,x,z,w,d,y=0){
    a.box(x,y+.47,z,w,.095,d,oak);
    const along=w>d;
    for (const k of [-1,1])a.box(x+(along?k*w*.34:0),y+.015,z+(along?0:k*d*.34),along?.14:w*.73,.46,along?d*.73:.14,oakDark);
  }
  function basin(a,x,y,z,r,tone){
    const c=a.column;
    c(x,y,z,r*.55,r*.5,.035,tone,12);c(x,y+.035,z,r*.50,r,.105,tone,12);c(x,y+.14,z,r,r,.016,tone,12);
    c(x,y+.157,z,r*.87,r*.87,.001,'#705a40',12);
  }
  function vessels(a,x,y,z,r,h,shape,col) {
    const c=a.column;
    const profiles=[
      [[0,.57],[.05,.68],[.19,1],[.54,.97],[.73,.42],[.90,.33],[.90,.48],[1,.48]],
      [[0,.5],[.07,.61],[.35,1],[.51,.94],[.67,.31],[.93,.26],[.96,.36],[1,.36]],
      [[0,.65],[.08,.8],[.20,1],[.70,.95],[.80,.78],[.88,.79],[.90,.95],[1,.94]],
      [[0,.56],[.12,.7],[.46,1],[.67,.86],[.79,.50],[.96,.55],[1,.65]]
    ][shape%4];
    for(let j=1;j<profiles.length;j++){
      const [lo,rb]=profiles[j-1],[hi,rt]=profiles[j];
      const tone=shape===1 && lo>=.51?'#a5b6aa':col;
      if(hi>lo)c(x,y+lo*h,z,rb*r,rt*r,(hi-lo)*h,tone,10);
    }
    const rim=r*profiles[profiles.length-1][1];
    c(x,y+h+.001,z,rim*.73,rim*.73,.004,shape===1?'#684831':'#534235',10);
    if(shape===2){
      c(x,y+h*.37,z,r*1.013,r*1.013,.016,'#d7c9a2',10);
      c(x,y+h*.49,z,r*1.003,r*1.003,.013,'#d7c9a2',10);
    }
    if(shape===1){
      c(x,y+h-.001,z,rim*.68,rim*.74,.035,'#a68159',8);
      c(x,y+h*.51,z,r*.948,r*.95,.007,'#bcc4ae',10);
    }
    if(shape===3){
      const T=a.T;
      const handle=new T.Mesh(new T.TorusGeometry(r*.55,r*.11,4,10),new T.MeshStandardMaterial({color:col,roughness:.93}));
      handle.scale.y=1.28;handle.position.set(x+r*.92,y+h*.61,z);a.scene.add(handle);
    }
  }
  function codex(a,x,y,z,w=.4,d=.31,color='#884d37'){
    a.box(x,y,z,w,.023,d,color);a.box(x,y+.023,z,w-.018,.055,d-.018,'#d3bc91');
    a.box(x,y+.078,z,w,.022,d,color);
    a.box(x-w/2+.015,y+.015,z,.035,.074,d,color);
    for(const k of [-1,1])a.box(x-w/2+.014,y+.019,z+k*d*.26,.038,.078,.018,'#b28d53');
  }
  function readingDesk(a,x,z){
    a.box(x,.04,z,1.82,.14,1.2,oakDark);
    a.box(x,.18,z,1.55,.93,1.0,oak);
    a.box(x,1.08,z,1.75,.11,1.13,oakDark);
    for(const s of [-1,0,1]){
      a.box(x+s*.46,.27,z-.515,.37,.69,.034,'#604230');a.box(x+s*.46,.32,z-.538,.26,.57,.025,'#805a3e');
    }
    a.box(x,1.18,z-.15,1.02,.16,.57,'#634831');
    const pages=paint(320,180,(g,w,h)=>{
      g.fillStyle='#decca2';g.fillRect(0,0,w,h);g.fillStyle='#9a4835';g.font='bold 35px Georgia';g.fillText('D',18,54);
      for(const off of [0,155])for(let j=0;j<11;j++){let px=12+off+(j<3&&off===0?32:0);while(px<off+146){const len=3+noise()*10;g.fillStyle=j===0?'#974b37':'#6d5944';g.fillRect(px,29+j*11,Math.min(len,off+146-px),1.8);px+=len+2.8;}}
      g.fillStyle='#b19b79';g.fillRect(155,0,3,h);
    });
    // A reading desk with an inclined folio, visible from in front and above.
    const T=a.T, texture=new T.CanvasTexture(pages);texture.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(.91,.55),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide,roughness:.94}));
    m.position.set(x,1.39,z-.14);m.rotation.x=-Math.PI/2+.26;a.scene.add(m);
    a.solidRect(x,z,1.82,1.2);
  }
  function torch(a,x,z,dir){
    const c=a.column;
    a.box(x,2.14,z,.29,.39,.09,iron,dir);
    const tx=x+.17*Math.sin(dir),tz=z+.17*Math.cos(dir);
    c(tx,2.04,tz,.044,.056,.53,oakDark,8);c(tx,2.49,tz,.067,.10,.16,iron,8);
    c(tx,2.63,tz,.07,.098,.15,'#d8843e',9);c(tx,2.78,tz,.098,.012,.26,'#efb45e',9);
    c(tx+.012,2.66,tz+.015,.048,.008,.19,'#ffcf83',8);
  }
  function placeSetting(a,x,z,y){
    basin(a,x,y,z,.135,'#977654');
    a.column(x+.24,y,z-.07,.055,.062,.14,'#af8762',8);
    a.column(x+.24,y+.141,z-.07,.045,.046,.004,'#65503b',8);
    a.box(x-.18,y+.005,z,.019,.018,.18,'#86694b',-.2);
  }
  function hearth(a,x,z){
    a.box(x,0,z,2.5,.14,.87,'#988575');a.box(x,.14,z-.28,2.32,1.39,.2,'#443d35');
    for(const side of [-1,1]){a.box(x+side*.98,.14,z,.32,1.39,.61,'#ad9880');a.box(x+side*.98,1.37,z,.41,.19,.72,'#baa88c');}
    a.box(x,1.55,z,2.48,.32,.76,'#a59076');a.box(x,1.86,z,2.61,.12,.80,'#b7a184');
    a.box(x,1.98,z-.22,2.12,2.05,.38,'#ab9780');a.box(x,4.03,z-.22,1.77,.77,.38,'#b8a58a');
    for(let i=0;i<6;i++){const xx=x+(i-2.5)*.22, h=.24+(i%3)*.10;
      a.box(xx,.16,z+.04,.23,.13,.47,'#564233',i*.37);
      a.column(xx,.26,z+.04,.11,.12,h*.55,'#bd6638',6);a.column(xx,.26+h*.55,z+.04,.12,.013,h,'#d89b50',6);}
    a.solidRect(x,z,2.5,.88);
  }
  function refectory(a){
    roomShell(a,14,19,4.86,true);
    const {box,column,solidRect,spot}=a;
    // The dais and abbot's table cross the longitudinal monastic tables.
    box(0,0,-6.81,9.1,.19,3.0,'#aa9479');box(0,.19,-6.81,9.1,.05,3,'#b7a285');
    box(0,0,-5.18,8.9,.10,.26,'#ae997f');
    table(a,0,-6.88,6.1,1.09,.24);solidRect(0,-6.88,6.1,1.09);
    for(const x of [-1.8,0,1.8]){
      bench(a,x,-7.89,.64,.53,.24);
      for(const side of [-1,1]){box(x+side*.248,.70,-8.08,.075,.79,.09,oakDark);column(x+side*.248,1.49,-8.08,.060,.028,.115,oakLight,8);}
      box(x,.91,-8.09,.48,.51,.08,oak);box(x,1.21,-8.04,.38,.10,.026,'#a2774e');
      placeSetting(a,x,-6.97,1.144);
    }
    for(const x of [-2.72,2.72]){
      const d=7.2, z=.06;table(a,x,z,1.10,d);solidRect(x,z,1.10,d);
      for(const side of [-1,1]){
        bench(a,x+side*.91,z,.32,d-.36);solidRect(x+side*.91,z,.32,d-.36);
        for(let j=0;j<4;j++)placeSetting(a,x+side*.22,z-2.55+j*1.7,.905);
      }
      for(const j of [-1,1]){
        const z0=z+j*1.69;
        vessels(a,x,.905,z0,.11,.33,3,'#956a49');
        column(x,.906,z0+.31,.11,.14,.06,'#ac7747',10);column(x,.966,z0+.31,.14,.06,.09,'#bd8b55',10);
      }
    }
    readingDesk(a,2.13,7.55);
    const fx=-4.73,fz=7.08;
    column(fx,0,fz,.57,.66,.12,'#b2a18a');column(fx,.12,fz,.34,.23,.58,'#b6a58c');column(fx,.70,fz,.22,.63,.25,'#c3b59e');
    column(fx,.95,fz,.63,.65,.09,'#cdc1a9');column(fx,1.043,fz,.545,.545,.009,'#88a09a',20);
    box(fx-.77,.86,fz,.75,.075,.46,oakLight);box(fx-.77,.94,fz,.65,.029,.41,linen);
    box(fx-.77,.55,fz+.21,.65,.41,.025,'#d9d2bf');for(const sx of [-.21,.21])box(fx-.77+sx,.56,fz+.228,.018,.38,.013,'#c4bdab');
    for(const sx of [-.27,.27])box(fx-.77+sx,.01,fz,.08,.84,.22,oakDark);
    solidRect(fx-.25,fz,1.8,1.2);
    hearth(a,-5.22,-8.74);
    // The east tower stair turns around a masonry core. A landing represents the upper door.
    const sx=5.75,sz=6.74;
    column(sx,0,sz,.25,.25,3.65,'#ac9980');
    for(let i=0;i<19;i++){const ang=i*.36+Math.PI, r=.63;
      box(sx+r*Math.cos(ang),i*.16,sz+r*Math.sin(ang),.91,.18,.32,i%3===0?'#b9aa90':'#b09f83',-ang);}
    solidRect(sx,sz,2.10,2.10);
    for(const side of [-1,1])for(const z of [-4.3,2.0,6.5])torch(a,side*6.88,z,side===1?-Math.PI/2:Math.PI/2);
    spot(-3.95,6.56,'洗手泉与白布','第一天晚餐前，院长在小泉边等候威廉和阿德索。客人洗过手，用白布擦干，才去入席。');
    spot(.0,1.02,'两列长桌','第一天晚餐由大火炬照明。沿通道望去，修士们的桌子纵向排列，尽头的院长席横向摆在宽台上。桌上的木碗与陶杯为场景补配。');
    spot(0,-4.89,'院长席','用餐者一抬头便能看见高台。原文特别交代了院长席与修士餐桌相互垂直，这一关系决定了整间餐厅的朝向。');
    spot(2.08,6.26,'用餐时的读经台','在高台对面，一名修士已经就位，准备在众人用餐时朗读。书页上的笔迹为示意。');
    spot(-5.10,-7.33,'北塔壁炉','第一天下午，塞韦里努斯带两位客人穿过餐厅。餐厅横跨两塔，北塔内设壁炉。');
    spot(4.69,5.51,'东塔旋梯','修士每天从东塔这座旋梯上楼，到缮写室工作。阶梯的级数和尺寸为推定。');
    a.spawn(-2.42,6.25,-.24);
  }

  function pharmacy(a){
    roomShell(a,9.6,12,3.85,false);
    const {box,column,solidRect,spot}=a;
    const glazes=['#63817a','#8d9c83','#aa764b','#a85c45','#bbab7a','#697f8b','#696c48','#7e6648','#91a79d','#b88c5d'];
    const sx=-1.12, sz=-5.58, sw=6.26;
    // Three long boards share the same wall as the entrance, clear of its swing.
    for(const x of [sx-sw/2+.09,sx,sx+sw/2-.09]){
      box(x,0,sz,.12,2.68,.42,oakDark);box(x,.03,sz+.02,.21,.12,.53,oak);
    }
    for(let j=0;j<3;j++){
      const top=.42+j*.81;
      box(sx,top-.1,sz,sw,.1,.60,oak);
      for(let k=0;k<12;k++){
        const s=(k+j*2)%4, xx=sx-sw/2+.33+k*(sw-.65)/11;
        vessels(a,xx,top,sz+.015+(noise()-.5)*.12,.105+noise()*.065,.28+noise()*.31,s,glazes[(j*3+k)%glazes.length]);
      }
    }
    solidRect(sx,sz,sw,.62);
    // Table clearance exceeds a metre on both sides and at both ends.
    table(a,.15,-.45,1.75,3.95);solidRect(.15,-.45,1.75,3.95);
    vessels(a,-.18,.905,-1.63,.27,.64,0,'#af8061');
    column(-.16,1.55,-1.63,.14,.048,.18,'#aa8865',12);
    vessels(a,.61,.905,-1.31,.22,.61,1,'#79938a');
    vessels(a,.03,.905,-.58,.24,.48,3,'#b97754');
    vessels(a,-.37,.905,.16,.13,.47,1,'#74928b');
    basin(a,.54,.905,.18,.22,'#ad835e');
    vessels(a,.46,.905,.82,.12,.26,2,'#92855d');
    codex(a,-.17,.904,.93,.46,.31,'#725345');
    const T=a.T, start=new T.Vector3(-.16,1.68,-1.63),end=new T.Vector3(.48,1.45,-1.36);
    const vec=end.clone().sub(start);
    const spout=new T.Mesh(new T.CylinderGeometry(.034,.053,vec.length(),9),new T.MeshStandardMaterial({color:'#a98a67',roughness:.72}));
    spout.position.copy(start).addScaledVector(vec,.5);spout.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize());a.scene.add(spout);
    // Volumes in a separate corner are explicitly mentioned later in the novel.
    const bx=-4.35,bz=-2.32,bl=3.55;
    for(const off of [-bl/2,bl/2])box(bx,0,bz+off,.57,2.30,.11,oakDark);
    for(let j=0;j<4;j++){const y=.22+j*.62;box(bx,y,bz,.55,.09,bl,oak);
      for(let k=0;k<4;k++){let yy=y+.09;
        for(let n=0;n<2+(k+j)%2;n++){codex(a,bx+.055,yy,bz-1.28+k*.84+(noise()-.5)*.06,.40+noise()*.11,.33+noise()*.07,['#6d4638','#7e6043','#605c42','#8a5541'][(j+k+n)%4]);yy+=.10;}
      }
    }solidRect(bx,bz,.58,bl+.1);
    table(a,3.9,1.83,1.05,2.64);solidRect(3.9,1.83,1.05,2.64);
    const mortarX=3.93,mortarZ=1.49;
    column(mortarX,.905,mortarZ,.17,.19,.09,'#898779');
    column(mortarX,.995,mortarZ,.18,.29,.18,'#a2a092');column(mortarX,1.175,mortarZ,.29,.30,.045,'#b3ae99');
    column(mortarX,1.221,mortarZ,.243,.243,.002,'#747469');
    const pestle=new T.Mesh(new T.CylinderGeometry(.047,.075,.39,9),new T.MeshStandardMaterial({color:'#97988a'}));
    pestle.position.set(3.97,1.33,1.47);pestle.rotation.z=-.58;a.scene.add(pestle);
    vessels(a,3.86,.905,2.75,.16,.4,3,'#96724d');
    for(let i=0;i<3;i++)vessels(a,3.6+(i%2)*.37,.905,.80+Math.floor(i/2)*.34,.08,.20+i*.02,1,'#a5afa0');
    bench(a,-2.87,3.56,1.45,.39);solidRect(-2.87,3.56,1.45,.39);
    spot(-1.40,-4.55,'门旁的长架','第二天晨祷后，阿德索在门边看见长架。小瓶、细颈瓶、水壶和陶罐挤在一起，里面的东西呈现不同颜色。');
    spot(.05,2.38,'医舍的大工作桌','阿德索在塞韦里努斯的工作间看到一张大桌。桌旁的蒸馏器、玻璃器和陶器让他想起传闻里的炼金工坊。桌上的摆法为推定。');
    spot(-3.40,-2.25,'医者的藏书','塞韦里努斯指给威廉看房间一角的数十册书。与图书馆楼上的馆藏相隔，这些书就放在他日常工作的地方。');
    spot(2.91,1.64,'研钵和杵','侧桌上的石钵和杵按研磨药材的用途补配。原文明写了这间工作室存放玻璃与陶制器皿。');
    a.spawn(-.83,3.07,.12);
  }
  window.makeWorkroom=function(api,roomId){
    seed=roomId==='pharmacy'?291:883;
    if(roomId==='refectory')refectory(api);
    if(roomId==='pharmacy')pharmacy(api);
  };
})();

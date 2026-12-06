/* Local drawings and sculpture for the church. The proportions and ornament are interpretive. */
(() => {
'use strict';
const tau = Math.PI * 2, sand='#aa9172', cream='#cbb89b', pale='#d9c8a9', dark='#514332', oak='#78583d', gold='#ba9353';
function painting(w,h,draw) {
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const g=c.getContext('2d'); draw(g);
  let seed=73240;
  const noise=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  for(let i=0;i<w*h/52;i++){
    g.fillStyle=noise()>.4?'rgba(54,40,28,.12)':'rgba(251,237,200,.22)';
    g.fillRect(noise()*w,noise()*h,1+noise()*2,.6+noise()*1.7);
  }
  return c;
}
function path(g,s,fill,stroke,width=1){
  const p=new Path2D(s);
  if(fill){g.fillStyle=fill;g.fill(p);}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p);}
}
function oval(g,x,y,rx,ry,c,outline,w=1){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);
  if(c){g.fillStyle=c;g.fill();}
  if(outline){g.strokeStyle=outline;g.lineWidth=w;g.stroke();}
}
function figure(g,x,y,scale,flip,kind,robe,ink){
  g.save();g.translate(x,y);g.scale(flip*scale,scale);
  const skin=kind==='elder'?'#c2a681':'#d3ad82';
  if(kind!=='elder'){
    oval(g,0,-46,18,18,'#b49455','#5e523c',1.7);
    oval(g,0,-46,15.2,15.2,null,'#e1c17d',1);
    if(kind==='lord'){path(g,'M-16 -45 L16 -45 M0 -62 L0 -32',null,'#79593d',3);}
  }
  path(g,'M-6 -35 Q-19 -31 -17 -13 L-23 20 Q-9 24 6 22 L22 18 Q12 -4 12 -19 Q13 -31 6 -36 Z',robe,ink,1.4);
  path(g,'M-9 -30 Q-10 -13 -17 16 M-5 -20 Q1 0 -9 19 M1 -19 Q-1 8 8 19 M7 -22 Q8 -4 16 14',null,ink,1);
  path(g,'M-10 -31 Q-15 -26 -18 -15 L-23 -22 M9 -32 Q16 -29 18 -18 L10 -13',null,robe,7);
  oval(g,-23,-23,2.7,3.2,skin,ink,.7);
  if(kind==='lord'){
    path(g,'M7 -15 L20 -19 L22 -3 L10 -1 Z','#594332','#d4b576',1.5);
    path(g,'M10 -12 L18 -14 M11 -10 L19 -12',null,'#c8a75d',.7);
  }else if(kind==='elder'){
    path(g,'M7 -12 Q5 -18 15 -19 L23 -33 L25 -32 L18 -16 Q20 -8 14 -6 Q9 -5 7 -12Z','#af8c62',ink,.8);
  }
  path(g,'M-10 -45 Q-13 -58 -1 -59 Q12 -58 10 -44 L5 -36 L-3 -34Z','#6f5946',ink,.8);
  oval(g,0,-45,7.4,9,skin,ink,.8);
  path(g,'M-6 -46 Q-3 -48 -1 -46 M1 -46 Q4 -48 6 -46 M0 -45 L-1 -41 L1 -41 M-2 -39 Q1 -38 4 -40',null,ink,.65);
  if(kind!=='angel'){
    path(g,'M-7 -42 Q-3 -37 -1 -40 Q2 -38 7 -43 Q8 -36 0 -30 Q-7 -34 -7 -42Z','#91785c',ink,.65);
    path(g,'M-8 -51 L-10 -59 L-6 -56 L-4 -62 L0 -57 L4 -62 L6 -57 L11 -60 L8 -51Z','#c49d5a',ink,1);
  }
  g.restore();
}
function creature(g,x,y,k,flip){
  g.save();g.translate(x,y);g.scale(flip,1);
  path(g,'M-4 -4 Q-39 -43 -34 -57 Q-20 -45 -11 -39 Q-15 -53 -10 -60 Q4 -33 10 -12Z','#938066','#4b4639',2);
  for(let i=0;i<4;i++)path(g,'M'+(-29+i*5)+' '+(-46-i*1.5)+' Q-16 -19 0 -11',null,'#cbb598',1.4);
  if(k==='angel'){figure(g,1,-5,.61,1,'angel','#bba987','#554936');}
  else{
    if(k==='eagle'){
      path(g,'M-10 -16 Q2 -36 10 -33 Q22 -35 24 -24 L34 -18 L22 -13 Q18 -10 19 -5 L13 15 L-13 32 L-6 8Z','#9d927b','#514431',2);
      path(g,'M20 -23 L34 -18 L25 -15 L20 -18Z','#cbae6c','#645134',1);
    }else{
      path(g,'M-34 13 Q-25 1 -30 -7 Q-10 -16 6 -7 Q9 -29 22 -29 L37 -24 L39 -17 L28 -13 L19 6 L12 13 L1 12 L-4 30 L-12 30 L-12 14 L-23 13 L-31 26 L-38 25 L-28 11Z',k==='lion'?'#ba996c':'#a99779','#564632',2);
      if(k==='ox')path(g,'M18 -25 Q11 -31 15 -40 L22 -28 M26 -27 Q32 -36 31 -41 L34 -36 Q35 -30 29 -25Z','#c8b9a0','#61513e',1.3);
      if(k==='lion')for(let i=0;i<7;i++)oval(g,14+Math.sin(i*1.15)*7,-17+Math.cos(i*1.15)*8,3.5,4.6,'#a3855e','#735a3e',.8);
    }
    oval(g,k==='eagle'?17:27,k==='eagle'?-26:-22,1.6,1.6,'#332e25');
    path(g,'M-9 26 L9 23 L12 34 L-6 37Z','#a48a6c','#534736',1.3);
  }
  g.restore();
}
function tympanum(){
  return painting(1100,490,g=>{
    g.save();
    const cut=new Path2D('M0 490 C8 274 197 14 550 9 C905 14 1092 274 1100 490Z');g.clip(cut);
    const shade=g.createLinearGradient(0,0,0,490);
    shade.addColorStop(0,'#625440');shade.addColorStop(.5,'#aa9476');shade.addColorStop(1,'#8d775a');
    g.fillStyle=shade;g.fillRect(0,0,1100,490);
    for(let x=0;x<1100;x+=24){
      path(g,'M'+x+' 476 q12 -24 24 0 q-12 14 -24 0Z','#ba9e72','#715d43',1.2);
      oval(g,x+12,474,3,3,'#85714e');
    }
    for(const direction of [-1,1]){
      for(const [n,min,max,y,s] of [[7,47,474,436,.89],[3,235,384,330,.9],[2,235,308,242,.9]]){
        for(let i=0;i<n;i++){
          const cx=550+direction*(min+(max-min)*i/(n-1));
          path(g,'M'+(cx-17)+' '+(y+21)+' v-7 h34 v7z','#8e785e','#665740',1);
          figure(g,cx,y,s,-direction,'elder','#c5b69c','#5d4e3f');
        }
      }
    }
    oval(g,550,192,113,146,'#8d7158','#685f49',7);
    oval(g,550,192,103,133,null,'#9da383',6);
    path(g,'M496 273 L496 213 L605 213 L605 273 M482 274 H618',null,'#937d5c',7);
    figure(g,550,224,2.12,1,'lord','#9b6e62','#594435');
    creature(g,417,164,'angel',1);creature(g,687,164,'eagle',-1);
    creature(g,425,279,'ox',1);creature(g,681,278,'lion',-1);
    g.restore();
  });
}
function foliate(fn){
  return painting(720,144,g=>{
    g.fillStyle='#c1a781';g.fillRect(0,0,720,144);
    [[0,5,'#704634'],[8,4,'#aa7153'],[20,3,'#816f4f'],[120,3,'#816f4f'],[130,5,'#a8664e'],[139,5,'#704634']].forEach(([y,h,c])=>{g.fillStyle=c;g.fillRect(0,y,720,h);});
    for(let i=-1;i<10;i++){
      g.save();g.translate(80*i,0);
      path(g,'M0 73 Q20 31 40 72 T80 72',null,'#6f7052',3.2);
      path(g,'M14 54 Q3 48 0 33 Q17 34 22 50 M56 92 Q56 108 74 111 Q74 93 61 86Z','#7c805b','#696947',1.3);
      oval(g,40,72,5,5,'#974f3c','#786040',1);
      for(let p=0;p<4;p++){g.save();g.translate(40,72);g.rotate(p*Math.PI/2);oval(g,0,-10,4,7,'#ad7956','#83583c',.9);g.restore();}
      g.restore();
    }
  });
}
function paintedPanel(){
  return painting(256,425,g=>{
    g.fillStyle='#604a37';g.fillRect(0,0,256,425);
    g.fillStyle='#c7a154';g.fillRect(6,6,244,413);
    path(g,'M14 410 V129 Q25 88 63 84 Q79 39 128 15 Q174 38 194 84 Q232 88 242 129 V410Z','#b0955c','#815b3c',4);
    oval(g,128,141,55,54,'#c0a354','#ecce81',3);
    oval(g,128,141,49,48,null,'#876841',1.2);
    path(g,'M103 129 Q98 97 130 91 Q162 100 159 139 L149 170 Q169 182 186 213 L211 375 Q164 394 49 379 L70 237 L88 178Z','#455b68','#534b40',4);
    path(g,'M107 121 Q111 104 134 104 Q150 107 151 124 Q151 145 134 157 Q123 162 112 146Z','#c09a73','#795f48',2);
    path(g,'M111 128 Q119 124 123 129 M134 127 Q140 123 145 125 M128 130 L125 139 L129 140 M122 147 Q128 146 133 145',null,'#624938',1.6);
    path(g,'M79 201 Q96 263 133 276 L177 240 Q163 241 146 248 Q111 218 94 197 M69 352 Q94 320 99 281 M119 292 L96 370 M145 287 Q148 337 175 365 M87 180 Q88 161 106 133',null,'#c4a16a',2.7);
    oval(g,164,188,26,25,'#cbad62','#876d40',2);
    path(g,'M148 211 Q159 201 173 208 L189 247 L171 266 L146 244Z','#994d3a','#6a4334',2);
    oval(g,162,195,13,17,'#c19b77','#705741',1.4);
    path(g,'M150 191 Q153 173 164 178 Q176 182 175 191 M149 218 L132 226 L122 220 M178 218 L188 205',null,'#a7835a',5);
    g.fillStyle='#994f39';g.fillRect(16,392,224,12);
  });
}
function church(api,id){
  const {T,scene,box,column,panel,barrier,spot,spawn,solidRect}=api;
  const p=[],colors=[];const cache={};
  function tri(a,b,c,col){
    p.push(...a,...b,...c);
    const tint=cache[col]||(cache[col]=new T.Color(col));
    for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
  function ovalStone(x,y,z,rx,ry,rz,col,lean=0){
    const segments=14,rings=10;
    function v(i,j){
      const a=i*Math.PI/rings,b=j*tau/segments,ly=ry*Math.cos(a);
      return[x+rx*Math.sin(a)*Math.cos(b)+lean*ly,y+ly,z+rz*Math.sin(a)*Math.sin(b)];
    }
    for(let i=0;i<rings;i++)for(let j=0;j<segments;j++)quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),col);
  }
  function cord(a,b,r1,r2,col){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A).normalize();
    const base=axis.clone().cross(Math.abs(axis.y)<.8?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize();
    const perp=axis.clone().cross(base);
    const vertex=(origin,r,t)=>origin.clone().addScaledVector(base,r*Math.cos(t)).addScaledVector(perp,r*Math.sin(t)).toArray();
    for(let j=0;j<8;j++){const t=j*tau/8,u=(j+1)*tau/8;quad(vertex(A,r1,t),vertex(B,r2,t),vertex(B,r2,u),vertex(A,r1,u),col);}
  }
  function arch(x,y,z,r,ring,depth,yaw=0,stretch=1,n=19){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    function v(r,t,d){const u=r*Math.cos(t);return[x+u*c+d*s,y+r*Math.sin(t)*stretch,z-u*s+d*c];}
    const tones=[cream,'#bdaa8c','#d4bea0','#ae977a','#c7b296'];
    for(let i=0;i<n;i++){
      const a=Math.PI*i/n+.004,b=Math.PI*(i+1)/n-.004,d=depth/2,q=r+ring,stone=tones[(i*7)%5];
      quad(v(r,a,d),v(q,a,d),v(q,b,d),v(r,b,d),stone);
      quad(v(r,b,-d),v(q,b,-d),v(q,a,-d),v(r,a,-d),stone);
      quad(v(r,b,d),v(r,a,d),v(r,a,-d),v(r,b,-d),'#a28c70');
      quad(v(q,a,d),v(q,b,d),v(q,b,-d),v(q,a,-d),stone);
      quad(v(r,a,d),v(q,a,d),v(q,a,-d),v(r,a,-d),stone);
    }
  }
  function arcadePier(x,z,h,r){
    column(x,0,z,r*1.4,r*1.4,.19,cream,8);
    column(x,.19,z,r*1.23,r,.2,sand,12);
    column(x,.39,z,r,r*.92,h-.65,cream,12);
    column(x,h-.26,z,r,r*1.35,.21,sand,12);box(x,h-.065,z,r*2.94,.13,r*2.94,pale);
    solidRect(x,z,r*2.08,r*2.08);
  }
  function room(rx,rz,height){
    box(0,-.17,0,rx*2,.18,rz*2,'#9b8b73');
    const stepX=rx/6,stepZ=rz/8;
    const palette=['#a99a82','#b2a38d','#aea18b','#b6a68c','#a3937a'];
    for(let iz=0;iz<16;iz++)for(let ix=0;ix<12;ix++)
      box(-rx+(ix+.5)*stepX,-.025,-rz+(iz+.5)*stepZ,stepX-.022,.027,stepZ-.018,palette[(iz*17+ix*13+iz*ix)%5]);
    box(0,0,-rz,rx*2,height,.34,sand);box(0,0,rz,rx*2,height,.34,sand);
    box(-rx,0,0,.34,height,rz*2,sand);box(rx,0,0,.34,height,rz*2,sand);
    box(0,height,0,2*rx,.18,2*rz,'#726650');
    const bounds=[[-rx,-rz],[rx,-rz],[rx,rz],[-rx,rz]];
    for(let i=0;i<4;i++)barrier(...bounds[i],...bounds[(i+1)%4]);
    for(const side of [-1,1]){
      box(0,.02,side*(rz-.19),rx*2,.38,.12,'#968167');
      box(side*(rx-.19),.02,0,.12,.38,rz*2,'#968167');
    }
  }
  function carvedVirgin(x,z){
    const skin='#d2c5ad',hair='#a5947e',dress='#c3b398',light='#d6c7ac';
    column(x,.01,z,.61,.59,.14,sand,12);column(x,.15,z,.52,.29,.23,cream,12);
    column(x,.38,z,.29,.245,.84,light,16);column(x,1.22,z,.25,.43,.17,cream,12);
    column(x,1.39,z,.47,.47,.105,pale,12);
    const ys=[1.495,1.58,1.87,2.04,2.22,2.35,2.53,2.67,2.77];
    const widths=[.48,.46,.35,.335,.36,.315,.255,.31,.19],depths=[.26,.28,.25,.24,.29,.285,.21,.18,.12];
    const offsets=[-.025,-.015,0,.019,.046,.06,.055,.035,.028];
    const lathe=(i,j)=>{
      const a=tau*j/36,fold=(.014+.021*(1-i/(ys.length-1)))*Math.cos(a*9+.09*i);
      return[x+offsets[i]+Math.sin(a)*(widths[i]+fold),ys[i],z+Math.cos(a)*(depths[i]+fold)];
    };
    for(let i=0;i<ys.length-1;i++)for(let j=0;j<36;j++)
      quad(lathe(i,j),lathe(i+1,j),lathe(i+1,j+1),lathe(i,j+1),j%4===0?light:dress);
    ovalStone(x+.022,2.97,z-.04,.226,.31,.185,hair,.08);
    ovalStone(x+.03,2.96,z+.048,.16,.214,.141,skin,.07);
    ovalStone(x+.033,2.95,z+.195,.029,.045,.032,skin);
    for(const s of [-1,1]){
      ovalStone(x+.035+s*.067,2.992,z+.173,.043,.010,.009,hair,-s*.24);
      cord([x+.031+s*.03,2.901,z+.18],[x+.031+s*.006,2.895,z+.188],.006,.006,hair);
      cord([x+.034+s*.16,3.076,z+.015],[x+.045+s*.21,2.67,z+.03],.067,.083,light);
    }
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      cord([x+.025+Math.sin(a)*.147,3.155,z+Math.cos(a)*.106],[x+.025+Math.sin(a)*.151,3.227+(.025*(i%2)),z+Math.cos(a)*.113],.045,.012,dress);
    }
    cord([x-.19,2.65,z+.012],[x-.32,2.35,z+.16],.105,.084,dress);
    cord([x-.32,2.35,z+.16],[x-.02,2.32,z+.27],.09,.055,dress);
    ovalStone(x-.012,2.323,z+.277,.086,.052,.045,skin);
    cord([x+.22,2.61,z],[x+.39,2.40,z+.09],.12,.10,dress);
    cord([x+.39,2.40,z+.09],[x+.45,2.46,z+.17],.085,.072,skin);
    ovalStone(x+.31,2.64,z+.12,.14,.253,.109,light,.14);
    ovalStone(x+.348,2.927,z+.14,.125,.137,.121,hair);
    ovalStone(x+.348,2.93,z+.19,.104,.114,.086,skin);
    ovalStone(x+.35,2.929,z+.268,.018,.026,.018,skin);
    for(const s of [-1,1])ovalStone(x+.348+s*.038,2.946,z+.263,.012,.006,.005,hair);
    cord([x+.228,2.72,z+.13],[x+.13,2.803,z+.204],.046,.031,skin);
    cord([x+.39,2.7,z+.142],[x+.471,2.763,z+.182],.045,.032,skin);
    solidRect(x,z,1.02,.92);
  }
  function bench(x,z){
    box(x,.43,z,2,.12,.49,oak);
    for(const s of [-1,1])box(x+s*.71,.02,z,.12,.42,.43,dark);
    solidRect(x,z,2,.49);
  }
  function lancet(){
    return painting(120,310,g=>{
      g.fillStyle='#8a785e';g.fillRect(0,0,120,310);
      path(g,'M12 307 L12 88 Q12 37 60 9 Q108 38 108 88 L108 307Z','#4e5048','#baa787',5);
      path(g,'M27 302 L27 90 Q27 53 60 32 Q93 53 93 90 L93 302Z','#e1cc97','#675f4c',6);
      g.save();g.clip(new Path2D('M28 302 L28 90 Q28 53 60 32 Q92 53 92 90 L92 302Z'));
      for(let i=-100;i<500;i+=38){
        path(g,'M15 '+i+' l95 90 M105 '+i+' l-95 90',null,'#7e7861',2);
      }g.restore();
    });
  }
  if(id==='chapel'){
    room(6.4,8,7);
    // A run of two bays places the column-supported figure in the left aisle, with the altar visible to its right.
    for(const z of [-7.65,-2.6,2.55,7.65]){
      arcadePier(-.7,z,3.19,.34);
    }
    for(const z of [-5.12,-.02,5.1]){
      arch(-.7,3.19,z,2.23,.31,.65,Math.PI/2);
      box(-.7,5.76,z,.73,1.28,5.08,cream);
    }
    for(const z of [-7.32,-2.6,2.55,7.29]){
      arch(-3.4,3.18,z,2.50,.21,.25,0,.74);
      arch(2.75,3.18,z,3.03,.25,.28,0,.92);
    }
    for(const z of [-7.76,7.76])for(const x of [-3.6,1.1,4.4])
      panel(x,4.60,z,1.15,2.9,lancet(),z<0?0:Math.PI);
    for(const z of [-4.8,.45,5.45]){
      panel(-6.215,4.25,z,.83,2.0,lancet(),Math.PI/2);
    }
    carvedVirgin(-3.52,-3.3);
    box(2.56,0,-6.25,4.42,.13,1.96,cream);box(2.56,.13,-6.27,3.88,.13,1.5,pale);
    box(2.56,.26,-6.28,2.55,.87,.94,oak);box(2.56,1.13,-6.28,2.86,.15,1.13,pale);
    box(2.56,.35,-5.797,2.40,.70,.035,gold);
    for(let i=-2;i<3;i++){column(2.56+i*.455,.41,-5.757,.12,.12,.52,'#a27b40',6);}
    solidRect(2.56,-6.25,3.85,1.5);
    for(const x of [1.5,3.62]){
      column(x,1.28,-6.27,.115,.065,.11,gold,12);column(x,1.39,-6.27,.045,.035,.26,gold,10);
      column(x,1.65,-6.27,.034,.034,.17,'#e7d6a8',10);
    }
    bench(-4.78,1);bench(2.9,1.4);bench(2.9,3.35);
    const mural=foliate(),paintingBoard=paintedPanel();
    for(const z of [-5.09,-.02,5.03])panel(-6.198,1.30,z,5.0,.67,mural,Math.PI/2);
    box(-6.12,1.7,-.7,.13,2.02,1.24,oak);
    panel(-6.04,2.71,-.7,1.18,1.96,paintingBoard,Math.PI/2);
    spawn(-3.30,3.95,0);
    spot(-3.51,-2.23,'柱上圣母与圣婴','第一天·午祷。乌贝尔蒂诺俯伏在教堂左侧廊尽头的细柱旁。阿德索看见圣母怀抱孩子，脸带微笑，收身衣裙下的腹部微微隆起。');
    spot(2.56,-4.99,'受光的主祭坛','第一天·午祷。阿德索进堂时，西面窄窗透入的日光只在主祭坛正面留下一线金光，侧廊已经暗了下来。');
    spot(-5.21,-.78,'彩绘木板 · 题材推演','第七天·夜记有教堂的彩绘木板。这块圣母子彩板的图像、颜色和摆放位置是本次复原的选择。',paintingBoard);
    spot(-5.25,4.31,'墙面彩绘 · 纹样推演','这道卷叶花带用赭红、灰绿与石灰白模拟旧墙彩绘，作为装饰推演。小说明确描写的《启示录》群像在教堂大门的雕饰上。',mural);
    spot(-2.72,2.14,'长凳旁','第三天·晚祷后，阿德索又在这尊圣母像旁找到乌贝尔蒂诺。两人一起走到长凳处坐下交谈。这里的长凳数量与位置为推演。');
    const warm=new T.PointLight(0xffe8b7,16,11,2);warm.position.set(-4.0,4.3,-.75);scene.add(warm);
  }else if(id==='paintings'){
    room(6.65,7.2,8.4);
    const z=-5;
    box(0,0,z-.24,12.95,8.28,.68,'#9c876d');
    for(const side of [-1,1]){
      for(let j=0;j<11;j++){
        const x=side*(.34+j*.212);
        box(x,.05,z+.14,.204,2.90,.18,j%3===0?'#65503b':oak);
      }
      for(const y of [.63,1.84,2.47]){
        box(side*1.36,y,z+.248,2.20,.075,.026,'#4e493f');
        for(let j=0;j<5;j++)ovalStone(side*(.42+j*.46),y+.038,z+.28,.024,.025,.011,'#8d8270');
      }
      for(let j=0;j<3;j++)arcadePier(side*(2.72+j*.38),z+.13+j*.31,2.98,.166+j*.024);
      arcadePier(side*3.99,z+1.33,3.0,.31);
    }
    // A semicircular stone field; below it two oak leaves are divided by a projecting trumeau.
    box(0,2.80,z+.19,5.52,.26,.52,cream);
    box(0,0,z+.20,.44,2.84,.42,'#b29e82');solidRect(0,z+.2,.5,.48);
    for(let i=0;i<3;i++){
      const yy=.20+i*.82;
      for(const s of [-1,1]){
        cord([s*.115,yy,z+.428],[-s*.11,yy+.55,z+.45],.06,.096,'#ad9677');
        ovalStone(-s*.105,yy+.57,z+.452,.095,.105,.09,'#bda98b');
        ovalStone(-s*.12,yy+.575,z+.535,.052,.043,.033,'#c9b497');
        cord([-s*.12,yy+.45,z+.48],[s*.122,yy+.62,z+.49],.046,.03,'#b49c7e');
      }
    }
    const artwork=tympanum();
    panel(0,4.299,z+.275,5.54,2.51,artwork,0);
    for(let j=0;j<4;j++)arch(0,3.0,z+.22+j*.32,2.79+j*.37,.27+j*.018,.39,0,.907,27+2*j);
    for(const x of [-5.35,5.35])arcadePier(x,.15,4.91,.37);
    arch(0,4.91,.15,4.95,.35,.42,0,.61);
    for(const x of [-5.35,5.35])arcadePier(x,5.58,4.91,.37);
    arch(0,4.91,5.58,4.95,.35,.42,0,.61);
    barrier(-6.5,z+.30,6.5,z+.30);
    spawn(0,3.95,0);
    spot(0,-1.66,'门楣上的《启示录》','第一天·午祷。宝座上的基督举起右手，左手托书。人、鹰、牛、狮围绕宝座；二十四位戴冠长老从下到上按两侧各七、三、二位排列。点开可以细看。',artwork);
    spot(1.11,-3.92,'双门之间的石柱','阿德索先看见长老们，随后低头发现中央柱身上三对彼此交错的狮子。两侧是用金属加固的橡木门。');
    const warm=new T.PointLight(0xffdfb0,27,15,2);warm.position.set(-2.3,4.92,-.8);scene.add(warm);
  }else return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.98});
  scene.add(new T.Mesh(geo,mat));
}
window.makeSacred=church;
})();

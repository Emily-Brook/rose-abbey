(() => {
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  function inside(p, polygon) {
    let yes=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const a=polygon[i],b=polygon[j];
      if((a[1]>p[1])!==(b[1]>p[1]) && p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]) yes=!yes;
    }
    return yes;
  }
  function segmentDistance(p,a,b){
    const x=b[0]-a[0],z=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1)));
    return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*z);
  }
  const center=w=>w.a.map((v,i)=>v+(w.b[i]-v)*(w.t??.5));
  function createWalk({M,model,camera,onRoom=()=>{},onNotice=()=>{},canvas,joy,lookSurface}){
    const rooms=M.rooms, byId=new Map(rooms.map(r=>[r.id,r])), surface=lookSurface||canvas;
    const byRoom=new Map(rooms.map(r=>[r.id,M.walls.filter(w=>w.rooms.includes(r.id))]));
    const other=(w,id)=>w.rooms.find(n=>n!==id), mirror=M.walls.find(w=>w.type==='secret');
    let current=M.start,pos=[...byId.get(current).center],yaw=0,pitch=0,active=false,entered=false,open=false,target=null,picked=null;
    const visited=new Set(),keys=new Set(),stick=[0,0];
    const available=(id,all=false)=>byRoom.get(id).filter(w=>w.rooms.length===2&&(w.type==='door'||((open||all)&&w.type==='secret')));
    const roomName=r=>({entry:'东塔入口大厅',altar:'东窗祭坛室',mirror:'镜前书室',finis:'非洲尽头',incense:'香炉书室'}[r.special]||({N:'北',S:'南',E:'东',W:'西'}[r.tower]||'')+'侧 · '+({outer:'外窗书室',court:'天井书室',blind:'无窗书室',hall:'七边形大厅'}[r.kind]||'书室')+(r.letter?' '+r.letter:''));
    const action=document.getElementById('action');
    const style=document.createElement('style');style.textContent=`
    #roseNavDialog{color:#28392e;background:#f6f1e5;border:1px solid #9a967f;border-radius:12px;width:min(540px,94vw);max-height:90dvh;box-sizing:border-box;overflow:auto;padding:18px 22px;box-shadow:0 20px 90px #1b211e70;font:15px/1.5 system-ui,sans-serif}
    #roseNavDialog::backdrop{background:#181d19a0}#roseNavDialog header{display:flex;align-items:center;justify-content:space-between;min-height:0;height:auto;padding:0 0 8px;background:none;border:0}#roseNavDialog strong{font:600 23px serif}#roseNavDialog button{border:1px solid #939783;border-radius:5px;padding:6px 12px;background:#f7f4ea;color:#344737;font:inherit;cursor:pointer}#roseNavDialog button:disabled{opacity:.5}#roseNavDialog canvas{width:min(100%,52dvh);height:auto;display:block;margin:0 auto;cursor:pointer}#roseNavDialog select{width:100%;max-width:350px;font:inherit;padding:4px;background:#fbf8ee;color:#26372e;border:1px solid #b0ac98}#roseNavDialog p{margin:8px 0}#roseNavDialog footer{display:flex;justify-content:space-between;align-items:center;gap:10px}#roseRouteHint{position:fixed;z-index:8;bottom:max(75px,12%);left:50%;transform:translateX(-50%);padding:5px 12px;border:1px solid #b6ad87;color:#f7edcf;background:#203b30df;font:14px/1.5 system-ui,sans-serif;text-align:center;border-radius:20px;pointer-events:none}#roseRouteHint[hidden]{display:none!important}
    `;document.head.appendChild(style);
    const hint=document.createElement('div');hint.id='roseRouteHint';hint.hidden=true;document.body.appendChild(hint);
    const dialog=document.createElement('dialog');dialog.id='roseNavDialog';dialog.setAttribute('aria-labelledby','roseMapHeading');dialog.innerHTML='<header><strong id="roseMapHeading">藏书馆楼层地图</strong><button data-close aria-label="关闭地图">关闭</button></header><canvas width="700" height="700" aria-label="选中房间后查看步行路线"></canvas><p data-count></p><label>目的地　<select aria-label="选择目的地"></select></label><p data-path></p><footer><button data-clear>取消路线</button><button data-guide>标记路线</button></footer>';document.body.appendChild(dialog);
    const field=s=>dialog.querySelector(s),mapCanvas=field('canvas'),selector=field('select');
    for(const r of rooms){const opt=document.createElement('option');opt.value=r.id;opt.textContent=roomName(r)+' · '+String(r.id+1).padStart(2,'0');selector.append(opt)}
    function route(to){
      if(to==null)return [];
      const q=[current],prev=new Map([[current,null]]);
      for(let i=0;i<q.length;i++){const v=q[i];if(v===to)break;for(const w of available(v)){const n=other(w,v);if(!prev.has(n)){prev.set(n,v);q.push(n)}}}
      if(!prev.has(to))return [];const sequence=[];for(let n=to;n!=null;n=prev.get(n))sequence.unshift(n);return sequence;
    }
    function display(){
      const s=700,k=s/(2.27*model.extent||102),tx=p=>[s/2+p[0]*k,s/2+p[1]*k],d=mapCanvas.getContext('2d');
      d.clearRect(0,0,s,s);
      const line=(a,b,color,width)=>{d.strokeStyle=color;d.lineWidth=width;d.beginPath();d.moveTo(...tx(a));d.lineTo(...tx(b));d.stroke()};
      for(const r of rooms){d.beginPath();r.polygon.forEach((p,i)=>d[i?'lineTo':'moveTo'](...tx(p)));d.closePath();d.fillStyle=r.id===current?'#c48054':r.id===picked?'#edc97b':visited.has(r.id)?'#acc2a8':'#e3dbc7';d.fill()}
      for(const w of M.walls){
        if(w.type==='door'||(w.type==='secret'&&open)){const c=center(w),l=distance(w.a,w.b),h=w.b.map((v,i)=>(v-w.a[i])/l*.87);line(w.a,c.map((v,i)=>v-h[i]),'#525e50',2);line(c.map((v,i)=>v+h[i]),w.b,'#525e50',2)}
        else line(w.a,w.b,'#525e50',w.rooms.length===1?3.8:2.2);
      }
      const path=route(picked);for(let i=0;i+1<path.length;i++){const w=available(path[i]).find(w=>w.rooms.includes(path[i+1]));line(byId.get(path[i]).center,center(w),'#a85b35',2);line(center(w),byId.get(path[i+1]).center,'#a85b35',2)}
      d.fillStyle='#223629';d.textAlign='center';d.textBaseline='middle';d.font='bold 17px Georgia';for(const r of rooms)d.fillText(r.letter||'·',...tx(r.center));d.font='20px serif';d.fillText('八角天井',350,350);
      for(const [lab,x,z] of [['北',0,-1],['东',1,0],['南',0,1],['西',-1,0]])d.fillText(lab,350+x*327,350+z*327);
      const [px,pz]=tx(pos);d.beginPath();d.arc(px,pz,5,0,Math.PI*2);d.fillStyle='#873d24';d.fill();
      selector.value=String(picked);field('[data-count]').textContent='当前位于'+roomName(byId.get(current))+'　·　已到访 '+visited.size+' / 56';
      field('[data-path]').textContent=picked===current?'轻点其他房间，查看从这里出发的路线。':path.length?'经过 '+(path.length-1)+' 道门可到达。':'镜后通路尚未开启。';
      field('[data-guide]').disabled=!path.length||picked===current;field('[data-clear]').disabled=target==null;
    }
    selector.onchange=()=>{picked=Number(selector.value);display()};
    mapCanvas.onclick=e=>{const b=mapCanvas.getBoundingClientRect(),scale=(2.27*model.extent),p=[((e.clientX-b.left)/b.width-.5)*scale,((e.clientY-b.top)/b.height-.5)*scale];const r=rooms.find(r=>inside(p,r.polygon));if(r){picked=r.id;display()}};
    function stop(){keys.clear();stick[0]=stick[1]=0;if(joy?.firstElementChild)joy.firstElementChild.style.transform=''}
    field('[data-close]').onclick=()=>dialog.close();field('[data-guide]').onclick=()=>{target=picked;dialog.close()};field('[data-clear]').onclick=()=>{target=null;hint.hidden=true;dialog.close()};
    function openMap(){picked=target??current;stop();display();if(!dialog.open)dialog.showModal()}
    function changeRoom(id){current=id;visited.add(id);const nearby=new Set([id]);for(const w of available(id,true)){const n=other(w,id);nearby.add(n);for(const e of available(n,true))nearby.add(other(e,n))}
      model.setRooms?.([...nearby]);const door=model.getMirror?.();if(door)door.visible=!open;
      if(current===target){target=null;onNotice('已抵达选定的房间。')}onRoom(byId.get(id));}
    function clearPosition(x,z){const p=[x,z], obstacles=model.blockers||[];for(const w of obstacles){if(w.rooms?.includes(current)&&(!w.secret||!open)&&segmentDistance(p,w.a,w.b)<(w.radius??.39))return false}
      if(inside(p,byId.get(current).polygon)){pos=p;return true}
      for(const w of available(current)){const n=other(w,current);if(inside(p,byId.get(n).polygon)&&distance(p,center(w))<1.18){pos=p;changeRoom(n);return true}}return false;
    }
    let nearest=false;
    function nearMirror(){return mirror?.rooms.includes(current)&&distance(pos,center(mirror))<3.6}
    function updateAction(){nearest=nearMirror()&&!open;if(action){action.hidden=!active||!nearest;action.style.display=nearest&&active?'':'none';action.textContent='检查镜框'}}
    function act(){if(!active||!nearMirror()||open)return;open=true;const door=model.getMirror?.();if(door)door.visible=false;changeRoom(current);onNotice('橡木镜框向内开启。');updateAction()}
    if(action)action.addEventListener('click',act);
    function setActive(on){active=on;stop();if(on&&entered)changeRoom(current);if(!on){if(dialog.open)dialog.close();model.setRooms?.([]);hint.hidden=true}updateAction()}
    function enter(){if(!entered){current=M.start;const r=byId.get(current);pos=[r.center[0],r.center[1]+1.7];let n=available(current).find(w=>w.rooms.includes(rooms.find(q=>q.special==='altar')?.id))||available(current)[0];if(n){let p=center(n);yaw=Math.atan2(p[0]-pos[0],-(p[1]-pos[1]))}entered=true}setActive(true);frame(0)}
    function frame(dt){
      if(!active||dialog.open||document.querySelector('dialog[open]'))return;
      const elapsed=Math.max(0,Math.min(dt,.072)),f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-stick[1],a=(keys.has('d')?1:0)-(keys.has('a')?1:0)+stick[0];
      yaw+=((keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0))*1.5*elapsed;const m=Math.max(Math.hypot(f,a),1),amount=elapsed*3.9/m;let dx=(Math.sin(yaw)*f+Math.cos(yaw)*a)*amount,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*a)*amount;
      if(dx||dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));for(let i=0;i<n;i++){clearPosition(pos[0]+dx/n,pos[1]);clearPosition(pos[0],pos[1]+dz/n)}}
      camera.position.set(pos[0],1.63,pos[1]);camera.rotation.set(pitch,-yaw,0,'YXZ');updateAction();
      if(target!=null){const p=route(target);if(p.length>1){const c=center(available(current).find(w=>w.rooms.includes(p[1]))),ang=Math.atan2(c[0]-pos[0],-(c[1]-pos[1]))-yaw,diff=Math.atan2(Math.sin(ang),Math.cos(ang));hint.textContent=(Math.abs(diff)<.25?'正前方':Math.abs(diff)>2.6?'身后':diff>0?'右侧':'左侧')+'　'+distance(pos,c).toFixed(0)+' m　·　穿过下一道门';hint.hidden=false}}else hint.hidden=true;
    }
    window.addEventListener('keydown',e=>{if(!active||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(k==='m'){openMap();return}if(k==='e'){act();return}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k)}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',stop);
    let look=null,prev=[],stickId=null;
    surface.addEventListener('pointerdown',e=>{if(!active||look!=null||e.button!==0)return;look=e.pointerId;surface.setPointerCapture(look);prev=[e.clientX,e.clientY]});surface.addEventListener('pointermove',e=>{if(!active||look!==e.pointerId)return;const dx=e.clientX-prev[0],dy=e.clientY-prev[1];prev=[e.clientX,e.clientY];yaw-=dx*.0047;pitch=Math.max(-1.25,Math.min(1.25,pitch+dy*.0047))});for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,e=>{if(e.pointerId===look)look=null});
    if(joy){joy.style.touchAction='none';function steer(e){const b=joy.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width*.33),y=(e.clientY-b.top-b.height/2)/(b.height*.33),m=Math.max(1,Math.hypot(x,y));stick[0]=x/m;stick[1]=y/m;if(joy.firstElementChild)joy.firstElementChild.style.transform='translate('+stick[0]*22+'px,'+stick[1]*22+'px)'}joy.addEventListener('pointerdown',e=>{if(!active||stickId!=null)return;e.preventDefault();stickId=e.pointerId;joy.setPointerCapture(stickId);steer(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===stickId)steer(e)});for(const n of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(n,e=>{if(e.pointerId===stickId){stickId=null;stop()}})}
    return {enter,frame,setActive,openMap,act,position:()=>pos.slice(),getCurrent:()=>current,isOpen:()=>open,visitedCount:()=>visited.size};
  }
  window.createWalk=createWalk;
})();

// Canvas triangle renderer for browsers without an accelerated graphics context.
window.RoseCanvasRenderer=class{
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');this.cache=new WeakMap();this.last=0}
 setPixelRatio(){} setClearColor(){} setSize(w,h){let scale=Math.min(1,760/w);this.domElement.width=Math.round(w*scale);this.domElement.height=Math.round(h*scale)}
 render(scene,camera){const now=performance.now();if(camera.isPerspectiveCamera&&now-this.last<48)return;this.last=now;
 const T=THREE,ctx=this.ctx,w=this.domElement.width,h=this.domElement.height,overview=camera.isOrthographicCamera;
 if(overview)ctx.clearRect(0,0,w,h);else{ctx.fillStyle='#847966';ctx.fillRect(0,0,w,h)}
 scene.updateMatrixWorld();camera.updateMatrixWorld();const matrix=new T.Matrix4(),fr=new T.Frustum().setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),list=[];
 const proj=camera.projectionMatrix.elements;const near=camera.near+.001;
 const img=ctx.createImageData(w,h),pixels=new Uint32Array(img.data.buffer),depth=new Float32Array(w*h);if(!overview)pixels.fill(this.skyPixel??0xff667984);
 function raster(a,b,c,color,texture,bright){
 const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
 const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;if(Math.abs(det)<.25)return;
 for(let y=y0;y<=y1;y++){let u=((x0+.5-a[0])*ey-(y+.5-a[1])*ex)/det,v=(dx*(y+.5-a[1])-dy*(x0+.5-a[0]))/det;
 for(let x=x0;x<=x1;x++,u+=ey/det,v-=dy/det){let t=1-u-v;if(u<0||v<0||t<0)continue;let q=t*a[2]+u*b[2]+v*c[2],i=y*w+x;if(depth[i]>=q)continue;depth[i]=q;
 if(texture){let U=(t*a[3]+u*b[3]+v*c[3])/(overview?1:q),V=(t*a[4]+u*b[4]+v*c[4])/(overview?1:q);U-=Math.floor(U);V-=Math.floor(V);let v0=texture.p[Math.floor((1-V)*(.99999*texture.h))*texture.w+Math.floor(U*texture.w)];let R=(v0&255)*bright,G=(v0>>8&255)*bright,B=(v0>>16&255)*bright;pixels[i]=0xff000000|(Math.min(255,B)<<16)|(Math.min(255,G)<<8)|Math.min(255,R)}else pixels[i]=color}
 }}
 
 scene.traverseVisible(o=>{if(!o.isMesh||o.material?.transparent||!fr.intersectsObject(o))return;
 const g=o.geometry,mat=o.material;if(!g.attributes.position||!mat)return;
 const e=matrix.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld).elements,ps=g.attributes.position,idx=g.index,col=g.attributes.color,uv=g.attributes.uv;
 let ca=this.cache.get(o);if(!ca){ca=[];const count=idx?idx.count:ps.count;
 for(let i=0;i<count;i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;let m=mat;if(Array.isArray(mat)){const group=g.groups.find(k=>i>=k.start&&i<k.start+k.count);m=mat[group?.materialIndex||0]}const color=m.color?m.color.clone():new T.Color('#aa9977');if(col)color.multiply(new T.Color(col.getX(a),col.getY(a),col.getZ(a)));
 const nn=g.attributes.normal;let light=nn?(.76+.23*Math.abs(nn.getY(a))+.1*nn.getX(a)):.88;if(m.emissiveIntensity&&m.emissive?.getHex())light=1.35;
 let tex=null;const img=m.map?.image;if(img?.getContext&&uv){try{tex=this.cache.get(img);if(!tex){let data=img.getContext('2d').getImageData(0,0,img.width,img.height);tex={p:new Uint32Array(data.data.buffer),w:img.width,h:img.height};this.cache.set(img,tex)}}catch{}}color.multiplyScalar(light);let hex=color.getHex();ca.push([a,b,c,0xff000000|((hex&255)<<16)|(hex&0xff00)|(hex>>16),tex,light])}this.cache.set(o,ca)}
 const vv=new Array(ps.count);for(let i=0;i<ps.count;i++){let x=ps.getX(i),y=ps.getY(i),z=ps.getZ(i);vv[i]=[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],-(e[2]*x+e[6]*y+e[10]*z+e[14]),uv?.getX(i)||0,uv?.getY(i)||0]}
 const screen=p=>{const f=overview?1:p[2];return [w*(1+(proj[0]*p[0]+proj[12])/f)/2,h*(1-(proj[5]*p[1]+proj[13])/f)/2,overview?camera.far-p[2]:1/p[2],p[3]/f,p[4]/f]};
 for(const [a,b,c,color,tex,light] of ca){let poly=[vv[a],vv[b],vv[c]];if(poly.every(p=>p[2]<near)||(!overview&&poly.every(p=>p[2]>(this.drawDistance??34))))continue;if(poly.some(p=>p[2]<near)){let clipped=[];poly.forEach((q,i)=>{let p=poly[(i+2)%3];if((p[2]>=near)!==(q[2]>=near)){let t=(near-p[2])/(q[2]-p[2]);clipped.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,near,p[3]+(q[3]-p[3])*t,p[4]+(q[4]-p[4])*t])}if(q[2]>=near)clipped.push(q)});poly=clipped}const xy=poly.map(screen);if(xy.every(p=>p[0]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]<0)||xy.every(p=>p[1]>h))continue;const area=Math.abs((xy[1][0]-xy[0][0])*(xy[2][1]-xy[0][1])-(xy[1][1]-xy[0][1])*(xy[2][0]-xy[0][0]));if(area<.36)continue;for(let k=1;k+1<xy.length;k++)raster(xy[0],xy[k],xy[k+1],color,tex,light)}
 });ctx.putImageData(img,0,0)}
}

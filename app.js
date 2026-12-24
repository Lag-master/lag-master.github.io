import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import{editor,browser}from'./apps.js?v=1';import{tickets}from'./tickets.js?v=1';import{coast,ground,US}from'./coast.js?v=3';import{cafe,woodTex,WIN,POST,PEND,RW,RD,RC,HOUSE}from'./cafe.js?v=3';import{chessTable}from'./chess-table.js?v=3';import{flight}from'./fly.js?v=2';import{day}from'./sky.js?v=1';import{chairOf}from'./chair.js?v=1';
const $=s=>document.querySelector(s),cv=$('#c'),tag=$('#tag'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- 內容都在 content.js ----------
const SITE=window.SITE,WORKS=SITE.works||[],esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),href=u=>/^(https:|mailto:)/i.test(u||'')?esc(u):'#';
const yid=u=>(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|^)([\w-]{11})(?:[?&#/]|$)/.exec(u||'')||[])[1],yt=v=>`<iframe title="${esc(v.title)}" src="https://www.youtube-nocookie.com/embed/${yid(v.youtube)}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>`;
const FPV=(SITE.fpv||[]).filter(v=>yid(v.youtube)),VIDS=(SITE.videos||[]).filter(v=>yid(v.youtube)),SHOWS=SITE.shows||[];
const svg=b=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 96 96"><g stroke="#241c33" stroke-width="4" stroke-linejoin="round">${b}</g></svg>`);
const APPS=[
 {id:'web',name:'網站作品',full:1,icon:svg('<rect x="8" y="14" width="80" height="68" rx="6" fill="#fff8ea"/><path d="M8 34V20a6 6 0 0 1 6-6h68a6 6 0 0 1 6 6v14z" fill="#ef5b3f"/><rect x="19" y="44" width="28" height="27" fill="#46b08c"/><path d="M57 48h20M57 58h20M57 68h12" stroke-width="5"/><path d="M19 24h.1M30 24h.1M41 24h.1" stroke="#fff8ea" stroke-width="7" stroke-linecap="round"/>')},
 {id:'film',name:'影音作品',full:1,icon:svg('<rect x="8" y="16" width="80" height="64" rx="6" fill="#ffd34d"/><path d="M8 30h80M8 66h80"/><path d="M20 16v14M34 16v14M48 16v14M62 16v14M76 16v14M20 66v14M34 66v14M48 66v14M62 66v14M76 66v14"/><path d="M41 37v22l19-11z" fill="#241c33"/>')},
 {id:'show',name:'展演作品',full:1,icon:svg('<path d="M8 28h80v13a8 8 0 0 0 0 16v13H8V57a8 8 0 0 0 0-16z" fill="#ef5b3f"/><path d="M62 29v40" fill="none" stroke-dasharray="6 6"/><path d="m35 36 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffd34d"/>')},
 {id:'me',name:'關於我',small:1,icon:svg('<path d="M48 8 86 26v42L48 88 10 68V26z" fill="#ee86ad"/><path d="M10 26 48 46v42L10 68z" fill="#fff8ea"/><path d="M10 26 48 8l38 18-38 20z" fill="#f6b5cd"/><path d="M21 43v22l15 8" fill="none" stroke-width="7"/>')}];
// ---------- 場景 ----------
T.ColorManagement.enabled=false;
const R=new T.WebGLRenderer({canvas:cv,antialias:false});R.outputColorSpace=T.LinearSRGBColorSpace;R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
const S=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.6,9000),SUN=new T.Vector3(.40,.66,.64);
const sun=new T.DirectionalLight(0xff0000,2.3);sun.position.copy(SUN).multiplyScalar(24);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.bias=-.003;sun.shadow.normalBias=.06;Object.assign(sun.shadow.camera,{left:-16,right:16,top:15,bottom:-13,near:1,far:60});const amb=new T.AmbientLight(0xff0000,.76);S.add(sun,sun.target,amb);
// 一格畫素佔幾個螢幕點：越小越清楚；跑不動時會自動放大一級
const dpr=()=>devicePixelRatio||1;let kpx=Math.max(1,Math.round((innerWidth<900?1.15:1)*dpr())),px=kpx/dpr();
const lit=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
// 沒有貼圖的表面也有細紋：大片色差加上細顆粒，太遠看不清楚時自動淡掉
const grain=(m,fq,am)=>{m.userData.dt={value:new T.Vector2(fq,am)};m.onBeforeCompile=s=>{s.uniforms.dt=m.userData.dt;s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader='varying vec3 vO;uniform vec2 dt;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float w=length(fwidth(vO))*dt.x,a=n3(vO*dt.x*.11+3.)*.55+n3(vO*dt.x*.3)*.45,b=n3(vO*dt.x)*.6+n3(vO*dt.x*2.3)*.4;diffuseColor.rgb*=1.+dt.y*((a-.5)*1.1+(b-.5)*1.5*clamp(1.25-w,0.,1.));}')}};
const meshes=[],roots=[];let nObj=1;const mob=innerWidth<innerHeight*1.02;
function mesh(root,geo,col,part=0,o={}){
  const m=new T.Mesh(geo);m.castShadow=o.cast!==false;m.receiveShadow=true;
  m.userData={root,alb:o.mat||new T.MeshBasicMaterial(o.map?{map:o.map,side:T.DoubleSide}:{color:col,side:T.DoubleSide,vertexColors:!!o.vc}),id:new T.MeshBasicMaterial({color:new T.Color(root.userData.id*8/255,part*12/255,+o.glow||0),side:T.DoubleSide})};if(!o.mat&&!o.map&&!o.glow)grain(m.userData.alb,root.userData.df||16,root.userData.df||!root.userData.id?.26:.11);if(o.po)for(const q of[m.userData.alb,m.userData.id]){q.polygonOffset=true;q.polygonOffsetFactor=q.polygonOffsetUnits=o.po}
  if(o.p)m.position.set(...o.p);if(o.r)m.rotation.set(...o.r);root.add(m);meshes.push(m);return m;
}
function obj(name,x,z,ry=0){const g=new T.Group();g.userData={id:++nObj,name,x,z,ry,vx:0,vz:0,y:0,vy:0,tx:0,tz:0};g.position.set(x,0,z);g.rotation.y=ry;S.add(g);roots.push(g);return g}
function rr(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function slab(w,d,h,r=.1,b=.05){const g=new T.ExtrudeGeometry(rr(w-2*b,d-2*b,Math.max(.01,r-b)),{depth:Math.max(.001,h-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:8});g.rotateX(-Math.PI/2);g.translate(0,b,0);return g}
const cyl=(r1,r2,h,n=36)=>{const g=new T.CylinderGeometry(r1,r2,h,n);g.translate(0,h/2,0);return g};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
const plane=(w,d)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);return g};
// 花帔鋪的範圍（1 單位約 6.5 公分）：左右平鋪在吧檯上，只有前緣垂下
const TB={x:8.3,z0:-4.3,z1:4.8},OV=2.1;
const room=cafe({T,S,mesh,tex});
// 吧檯：沿著窗口從左牆到右牆，和窗台連在一起；下面是黑鐵支架，前面排著木凳
const BAR={x:RW-.2,z0:-5.3,y:-.04},LEG=[-36.5,-26.8,-17.6,-9.4,9.4,17.6,26.8,36.5];
const desk=new T.Group();desk.userData={id:1,df:9};S.add(desk);for(const x of LEG){mesh(desk,new T.BoxGeometry(.32,10.8,.32),'#4b362d',2,{p:[x,-6.1,3.7],cast:false});mesh(desk,new T.BoxGeometry(.32,.32,8.6),'#4b362d',2,{p:[x,-.95,-.5],cast:false})}mesh(desk,new T.BoxGeometry(73,.28,.28),'#4b362d',2,{p:[0,-8.6,3.7],cast:false});
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const wood=woodTex(tex,{size:2048,n:6,tones:['#bd8450','#b57b48','#c48c58','#b9804c'],dark:'#7d4b28',light:'#e3b380',seam:'#6f4427',seed:33,lay:true});
const stool=woodTex(tex,{size:512,n:3,tones:['#b9804c','#c18a55'],dark:'#7a4a29',light:'#dfa873',seam:'#8a5733',seed:19});wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.anisotropy=16;wood.repeat.set(4.2,1);mesh(desk,plane(BAR.x*2,TB.z1-BAR.z0),0,0,{map:wood,p:[0,BAR.y,(BAR.z0+TB.z1)/2]});mesh(desk,new T.BoxGeometry(BAR.x*2,.72,TB.z1-BAR.z0),'#8f5b36',1,{p:[0,BAR.y-.37,(BAR.z0+TB.z1)/2]});for(const x of[-34,-20,24,32.5]){mesh(desk,cyl(1.55,1.45,.4,28),0,4,{map:stool,p:[x,-5,7.6],cast:false});for(let k=0;k<4;k++){const a=k*Math.PI/2+.78;mesh(desk,new T.CylinderGeometry(.13,.16,6.7,8),'#4b362d',5,{p:[x+Math.cos(a)*1.15,-8.2,7.6+Math.sin(a)*1.15],r:[-Math.sin(a)*.09,0,Math.cos(a)*.09],cast:false})}}
// 黑白格紋：經線和緯線一上一下斜織，近看看得到每條紗線
const check=tex(1248,1248,(g,W,H)=>{const im=g.createImageData(W,H),a=[],C=[[240,231,214],[44,40,52]];for(let i=0;i<208;i++){const b=Math.floor(i/104)%2,q=i%104,l=(q>=9&&q<15)||(q>=89&&q<95);a[i]=l?1-b:b}for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p+=4){const u=x/6|0,v=y/6|0,wp=((u+v)&3)<2,c=C[wp?a[u]:a[v]],e=wp?x%6:y%6,m=e===0?.72:e===5?.82:e===2?1.06:1,j=.96+.08*((u*37+v*91)%17)/17;im.data.set([c[0]*m*j,c[1]*m*j,c[2]*m*j,255],p)}g.putImageData(im,0,0)});check.wrapS=check.wrapT=T.RepeatWrapping;check.anisotropy=16;
const FR=.36,MAXF=9.2,f={cx:TB.x,cz:TB.z1+OV,nx:.75,nz:.66,mx:0,mz:0,a:0,lift:.25,open:false,dirty:true};f.x0=f.x=f.gx=f.cx;f.z0=f.z=f.gz=f.cz;
function clampN(v,a,b){return Math.max(a,Math.min(b,v))}
const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const rips=[],rip=(x,z)=>{let y=0;for(const r of rips){const d=Math.hypot(x-r.x,z-r.z),w=d-7*r.t;y+=r.p*Math.exp(-w*w/1.1-r.t*1.3-d/9)}return y};
const LB=mob?[4.3,-3.8]:[6.3,-3.8],LZ=-.7,LS=1,foldAt=(x,z)=>(x-f.mx)*f.nx+(z-f.mz)*f.nz-f.a,b3=[0,0,0],LX=2.76,LD=1.92;
// 桌巾被拉動：抓的地方跟著手走，前方擠出皺褶，後方繃出放射狀拉痕；筆電壓著的地方不動
const wr=[],PULL=1.7;let fx=0,fz=0,fh=0;
function field(x,z){fx=fz=fh=0;if(!wr.length)return;const qx=Math.max(0,Math.abs(x)-LX),qz=Math.max(0,Math.abs(z-LZ)-LD),pin=sst(0,1.3,Math.hypot(qx,qz))*sst(.5,1.8,Math.hypot(x-LB[0],z-LB[1]));if(!pin)return;
 for(const r of wr){const ax=x-r.x,az=z-r.z,r2=ax*ax+az*az;if(r2>60)continue;const w=Math.exp(-r2/8.5)*pin;fx+=r.dx*w;fz+=r.dz*w;const s=ax*r.ux+az*r.uz,t=-ax*r.uz+az*r.ux,m=r.m*r.a*pin;
  const e1=Math.exp(-(((s-1.7)/1.35)**2)-((t/2.1)**2)),e2=Math.exp(-(((s+1.7)/1.4)**2)-((t/1.7)**2));
  fh+=m*(.36*e1*(.5+.5*Math.cos((s+.13*t*t+.25*Math.sin(t*1.3+r.x))*6.6))+.1*e2*(.5+.5*Math.cos(t/(1-.22*Math.min(0,s))*11)))}}
const flare=(s,e)=>e*sst(0,.9,e)*(.07+.17*(.5+.5*Math.sin(s*2.1+.9*Math.sin(s*.8)))**1.6);
function over3(X,Z,h){const d=Z-TB.z1;b3[0]=X;if(d<=0){b3[1]=h;b3[2]=Z;return}const r=.13,q=r*Math.PI/2,p=Math.min(d/r,Math.PI/2);b3[2]=TB.z1+r*Math.sin(p)+h*Math.sin(p)+flare(X+3,d);b3[1]=h*Math.cos(p)-(d<q?r*(1-Math.cos(p)):r+d-q)}
// 掀起來的布角比較長，往回鋪時會堆成幾道褶
const LAY=1.2,SQ=.28,lay=e=>e<LAY?e:LAY+(e-LAY)*SQ,unlay=y=>y<LAY?y:LAY+(y-LAY)/SQ;
function bend(x,z,up=0){field(x,z);const d=foldAt(x,z);let y=up+.012*(1+Math.sin(x*1.3+z*.8)*Math.sin(z*1.1-x*.4))+(rips.length?rip(x,z):0);const lf=f.lift*Math.exp(-((x-f.cx)**2+(z-f.cz)**2)/2.4);
 if(d<=0){over3(x+fx,z+fz,y+fh+lf);return}
 let q,h;if(d<Math.PI*FR){q=FR*Math.sin(d/FR);h=FR*(1-Math.cos(d/FR))}else{const e=d-Math.PI*FR,b=Math.max(0,e-LAY);q=-lay(e);h=.13+(2*FR-.13)*Math.exp(-e*e/1.3)+.3*sst(0,.8,b)*(.5-.5*Math.cos(b*4.1+.35*Math.sin((x*f.nz-z*f.nx)*1.6)))}const c=1-sst(0,.8,d);over3(x+(q-d)*f.nx+fx*c,z+(q-d)*f.nz+fz*c,y+h+fh*c+lf)}
const onFlap=(x,z)=>{const d=foldAt(x,z);if(d>FR)return false;const m=Math.PI*FR+unlay(Math.max(0,-d))-d;return x+m*f.nx<f.cx&&z+m*f.nz<f.cz};
const NX=204,NZ=140,cg=new T.PlaneGeometry(1,1,NX,NZ),rx=new Float32Array((NX+1)*(NZ+1)),rz=new Float32Array(rx.length);{const uv=cg.attributes.uv,z0=TB.z0;for(let j=0,i=0;j<=NZ;j++)for(let k=0;k<=NX;k++,i++){rx[i]=-f.cx+2*f.cx*k/NX;rz[i]=z0+(f.cz-z0)*j/NZ;uv.setXY(i,rx[i]/2.08+.25,-rz[i]/2.08)}}
const clothM=mesh(desk,cg,0,20,{map:check});clothM.frustumCulled=false;
const HN=320,hg=new T.BufferGeometry(),hr=new Float32Array(HN*8);hg.setAttribute('position',new T.BufferAttribute(new Float32Array(HN*12),3));{const ix=[],a=f.cx-.95,b=a+.1,z0=TB.z0+.95,z1=f.cz-.95,L=[2*a,z1-z0,2*a,z1-z0],sum=L.reduce((p,q)=>p+q);let i=0;L.forEach((len,s)=>{const n=s===3?HN-i:Math.round(HN*len/sum);for(let k=0;k<n;k++,i++){const p=len*k/n,q=p+len/n*.62;hr.set(s===0?[-a+p,z1,-a+q,z1,-a+p,z1+.1,-a+q,z1+.1]:s===2?[-a+p,z0,-a+q,z0,-a+p,z0-.1,-a+q,z0-.1]:s===1?[a,z0+p,a,z0+q,b,z0+p,b,z0+q]:[-a,z0+p,-a,z0+q,-b,z0+p,-b,z0+q],i*8)}});for(let i=0;i<HN;i++)ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);hg.setIndex(ix)}
const hemM=mesh(desk,hg,'#d23a3a',18,{cast:false});hemM.frustumCulled=false;
const tip=new T.Vector3(),corner=new T.Vector3(TB.x,0,TB.z1);
function drape(){let vx=f.cx-f.x,vz=f.cz-f.z;const L=Math.hypot(vx,vz);if(L>.3){f.nx=vx/L;f.nz=vz/L}f.mx=(f.cx+f.x)/2;f.mz=(f.cz+f.z)/2;{const w=sst(.1,2.4,L);f.a=.4*(1-w)-Math.PI*FR/2*w}
 const p=cg.attributes.position;for(let i=0;i<rx.length;i++){bend(rx[i],rz[i]);p.setXYZ(i,b3[0],b3[1],b3[2])}p.needsUpdate=true;cg.computeVertexNormals();{const n=cg.attributes.normal.array;for(let i=0;i<n.length;i+=3){n[i]*=3.2;n[i+2]*=3.2}}
 const h=hg.attributes.position;for(let i=0;i<HN*4;i++){bend(hr[i*2],hr[i*2+1],.035);h.setXYZ(i,b3[0],b3[1],b3[2])}h.needsUpdate=true;hg.computeVertexNormals();
 bend(f.cx,f.cz);tip.set(b3[0],b3[1],b3[2]);f.dirty=false}
const ride=(x,z,r)=>{const d=foldAt(x,z),w=sst(-r*.3,r*.3+FR,d);return(onFlap(x,z)?.18:0)*(1-w)-.045*w+2*FR*(1-sst(r*.6,r+FR+.3,Math.abs(d)))};
// ---------- 筆電螢幕（遠看的低解析版，和虛擬桌面同一個排版）----------
const lap={},scrC=document.createElement('canvas');scrC.width=1000;scrC.height=570;const scr=new T.CanvasTexture(scrC);scr.anisotropy=8;
const drawScr=()=>{const g=scrC.getContext('2d');g.fillStyle='#2f5fe0';g.fillRect(0,0,1000,570);g.fillStyle='#fff8ea';g.font='900 140px "Arial Black",Arial,sans-serif';g.letterSpacing='-4px';g.textBaseline='alphabetic';g.fillText(SITE.name,34,472);g.letterSpacing='0px';g.fillStyle='#241c33';g.fillRect(0,526,1000,44);g.fillStyle='#fff';g.fillRect(20,540,90,16);g.fillRect(910,540,64,16);g.font='900 24px "Microsoft JhengHei",sans-serif';g.textAlign='center';APPS.forEach((a,i)=>{const x=100+i*160;if(a.img)g.drawImage(a.img,x-50,46,100,100);g.fillText(a.name,x,178)});g.textAlign='left';scr.needsUpdate=true};
APPS.forEach(a=>{const i=new Image;i.onload=()=>{a.img=i;drawScr()};i.src=a.icon});drawScr();
{const o=obj('點我打開筆電',0,LZ,0);o.scale.setScalar(LS);const G='#777a86',K='#2b2a35',AM='#f5a21c';
 mesh(o,slab(5.5,3.8,.3,.34,.1),G,1);mesh(o,slab(5.1,3.4,.03,.2,.01),'#686b77',2,{p:[0,.29,0]});
 mesh(o,slab(4.86,1.72,.03,.08,.01),AM,3,{p:[0,.31,-.62],glow:1});
 for(let r=0;r<5;r++)for(let k=0;k<15;k++){if(r===4&&k>3&&k<8)continue;const w=(r===1&&k===2)||(r===2&&k>0&&k<4);mesh(o,slab(.25,.23,.04,.04,.015),w?'#f6efe2':K,4,{p:[-2.24+k*.32,.33,-1.3+r*.34]})}
 mesh(o,slab(1.2,.23,.04,.04,.015),K,4,{p:[-.48,.33,.06]});
 mesh(o,slab(1.75,.86,.03,.06,.01),'#565964',3,{p:[-.35,.31,.86]});[-1,1].forEach(s=>mesh(o,slab(.85,.24,.04,.04,.01),'#565964',4,{p:[-.35+s*.45,.31,1.46]}));
 [0,1,2,3].forEach(i=>mesh(o,slab(.07,.07,.03,.02,.005),'#ffe0a0',6,{p:[1.7+i*.18,.32,1.52],glow:1}));
 mesh(o,cyl(.17,.17,3.9,16).rotateZ(Math.PI/2).translate(1.95,0,0),K,5,{p:[0,.3,-1.78]});
 const l=new T.Group();l.position.set(0,.3,-1.78);l.rotation.x=1.16;o.add(l);const add=(g,c,p,x)=>l.add(mesh(o,g,c,p,x));
 add(slab(5.5,3.5,.16,.3,.06),K,7,{p:[0,0,-1.75]});
 const sm=mesh(o,plane(5,2.85),0,8,{p:[0,.168,-1.86],map:scr,glow:1});l.add(sm);lap.g=o;lap.scr=sm;}
{const o=obj('滑鼠',...(mob?[3.7,-.1]:[4.05,-.1]),-.2);o.scale.setScalar(.77);const dome=(pts,cx,cz,H,e)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1])),true,'catmullrom',.5).getSpacedPoints(72),N=72,M=16,v=[],uv=[],ix=[];
  for(let r=0;r<=M;r++){const s=1-(1-r/M)**2;for(let i=0;i<N;i++){const x=cx+(c[i].x-cx)*s,z=cz+(c[i].z-cz)*s;v.push(x,H(x,z)*Math.pow(Math.max(0,1-s**e),.42),z);uv.push(.5+x/3,.5-z/3);if(r<M){const a=r*N+i,b=r*N+(i+1)%N;ix.push(a,b,a+N,b,b+N,a+N)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
 const HP=[[-1.3,.62],[-.78,.68],[-.22,.73],[.3,.75],[.84,.62],[1.3,.34]],hz=z=>{for(let i=1;i<HP.length;i++)if(z<=HP[i][0]||i===HP.length-1){const a=HP[i-1],b=HP[i];return a[1]+(b[1]-a[1])*sst(a[0],b[0],z)*.35+(b[1]-a[1])*.65*Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])))}};
 const body=[[-.46,-1.13],[-.37,-1.24],[-.22,-1.27],[.08,-1.23],[.44,-1.13],[.59,-1.02],[.66,-.64],[.69,-.03],[.685,.44],[.58,.85],[.37,1.1],[.07,1.22],[-.2,1.08],[-.41,.78],[-.49,.47],[-.49,-.3]];
 const wing=[[-.5,-.52],[-.66,-.31],[-.83,-.24],[-.91,-.07],[-.98,.5],[-.94,.69],[-.73,.89],[-.37,1.12],[.03,1.27],[.3,1.05],[.25,.2],[-.15,-.4]];
 const paint=fn=>tex(600,600,g=>{g.fillStyle='#e4e6ed';g.fillRect(0,0,600,600);g.lineCap='round';g.lineJoin='round';fn(g,(w,c,...p)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();p.forEach(q=>g.lineTo(300+q[0]*200,300+q[1]*200));g.stroke()},(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(300+(x-w/2)*200,300+(z-h/2)*200,w*200,h*200)})});
 const top=paint((g,ln,bx)=>{const K='#4d4d60';ln(13,K,[-.56,.02],[-.1,-.08],[-.1,-1.02],[.27,-1.02],[.27,-.05],[.66,.1]);ln(13,K,[.085,-1.32],[.085,-1.02]);bx(.085,-.68,.3,.62,'#2e2d38');bx(.085,-.06,.24,.28,K);bx(.085,-.06,.13,.17,'#f3f4f8')});
 const side=paint((g,ln)=>{for(let i=0;i<4;i++)ln(8,'#c6c9d6',[-.84+i*.07,.08+i*.16],[-.66+i*.09,.45+i*.14],[-.3+i*.12,.78+i*.1])});
 const G='#9da2b2';mesh(o,dome(body.map(p=>[p[0]*1.02,p[1]*1.01]),.08,0,()=>.13,30),G,1);mesh(o,dome(wing.map(p=>[p[0]*1.03,p[1]*1.02]),-.35,.4,()=>.13,30),G,1);
 mesh(o,dome(wing,-.35,.4,(x,z)=>.2+.38*sst(-1,-.42,x)*(1-.35*sst(.5,1.25,z)),9),0,2,{map:side,p:[0,.05,0]});
 mesh(o,dome(body,.08,0,(x,z)=>hz(z)*(1-.1*x),8),0,3,{map:top});
 const w=new T.CylinderGeometry(.24,.24,.17,24);w.rotateZ(Math.PI/2);mesh(o,w,'#aab0c0',5,{p:[.085,.6,-.68]});[-.11,-.02,.07,.16].forEach(q=>mesh(o,slab(.175,.035,.02,.01,.004),'#5b5d70',6,{p:[.085,.6+Math.cos(q*4)*.235,-.68+Math.sin(q*4)*.235],r:[q*4,0,0]}));
 const tw=new T.CylinderGeometry(.14,.14,.4,16);tw.rotateX(Math.PI/2);mesh(o,tw,'#6f7386',6,{p:[-.54,.62,-.06]});mesh(o,slab(.12,.05,.13,.02,.005),'#34333f',7,{p:[-.6,.58,-.06]});
 [-.2,.1].forEach(z=>mesh(o,slab(.1,.25,.09,.04,.02),'#f3f4f8',8,{p:[-.7,.42,z]}));mesh(o,slab(.09,.12,.05,.02,.005),'#55dd4e',9,{p:[-.52,.66,.24],glow:1});}
const egg={go:0,v:0,t:-1,timer:0,bits:[]};
{const o=obj('咦？打開看看',TB.x-1.75,TB.z1-1,.82);o.scale.setScalar(.6);o.userData.under=true;egg.root=o;mesh(o,slab(2.5,1.6,.05,.05,.015),'#fff8ea',1);
 const flap=new T.Group();flap.position.set(0,.056,-.76);o.add(flap);egg.flap=flap;const v=new T.Shape();v.moveTo(-1.2,0);v.lineTo(1.2,0);v.lineTo(0,.96);v.closePath();const g=new T.ShapeGeometry(v);g.rotateX(Math.PI/2);flap.add(mesh(o,g,'#f3e3c6',2),mesh(o,cyl(.2,.2,.012,18),'#ef5b3f',3,{p:[0,.001,.92]}));
 const pt=tex(440,270,(g,W,H)=>{g.fillStyle='#fffdf6';g.fillRect(0,0,W,H);g.fillStyle='#f4bd3a';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?42:98;g.lineTo(W/2+Math.cos(a)*r,H/2+8+Math.sin(a)*r)}g.fill()});
 const l=new T.Group();o.add(l);egg.letter=l;l.add(mesh(o,slab(2.2,1.35,.02,.03,.005),'#fffdf6',4),mesh(o,plane(2.1,1.27),0,4,{map:pt,p:[0,.024,0]}));l.visible=false;}
{const g=new T.Group();g.userData={id:++nObj};g.visible=false;S.add(g);egg.conf=g;const C=['#ef5b3f','#3f6fe0','#f4bd3a','#46b08c','#ee86ad'];for(let i=0;i<34;i++)egg.bits.push({m:mesh(g,new T.BoxGeometry(.2,.05,.2),C[i%5],i%9+1),v:[0,0,0]})}
function leafGeo(L,W,b){const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(W,L*.25,W*.8,L*.75,0,L);s.bezierCurveTo(-W*.8,L*.75,-W,L*.25,0,0);const g=new T.ShapeGeometry(s,14);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let k=0;k<p.count;k++){const z=-p.getZ(k)/L;p.setY(k,Math.sin(z*2.6)*b+Math.abs(p.getX(k))*.35)}g.computeVertexNormals();return g}
// 穿越機：外型參考 GEPRC Cinebot25 V2（四個涵道、三葉槳、前艙相機、橘色三角、尾端天線），機頭朝向 +z
const drone={h:0,t:0,s:0,props:[],leds:[]};
{const o=obj('點我看穿越機影片',...(mob?[-4,-1.5]:[-4.5,-1.5]),.2);drone.g=o;o.scale.setScalar(.68);const D='#4b4a5e',M='#77768f',G='#c4c4d4',O='#f5812a';
 const duct=new T.LatheGeometry([[.73,0],[.84,.03],[.84,.27],[.8,.31],[.73,.31],[.73,0]].map(p=>new T.Vector2(...p)),40);
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b],i)=>{const x=a*1.02,z=b*.87;mesh(o,duct,D,1,{p:[x,0,z]});mesh(o,new T.TorusGeometry(.85,.055,8,40).rotateX(Math.PI/2),'#6ff0ff',18,{p:[x,.06,z],glow:1,cast:false});const led=new T.PointLight(0x0000ff,.8,2,1.5);led.position.set(x*1.62,.3,z*1.75);o.add(led);drone.leds.push(led);mesh(o,new T.TorusGeometry(.785,.045,6,40).rotateX(Math.PI/2),'#8d8ca6',1,{p:[x,.31,z]});
  mesh(o,slab(.17,1.15,.08,.05,.02),M,3,{p:[x*.62,.13,z*.72],r:[0,a*b*.95,0]});mesh(o,slab(1.45,.07,.06,.02,.01),D,4,{p:[x,.1,z],r:[0,-a*b*.7,0]});
  mesh(o,cyl(.2,.2,.17,18),D,5,{p:[x,.18,z]});mesh(o,cyl(.21,.21,.045,18),O,6,{p:[x,.25,z]});
  const p=new T.Group();p.position.set(x,.36,z);o.add(p);for(let k=0;k<3;k++){const q=new T.Group();q.rotation.y=k*2.094+i;p.add(q);const m=mesh(o,slab(.24,.54,.03,.1,.01),'#d6d9e6',7,{p:[0,0,.4],r:[0,0,.22]});q.add(m)}p.add(mesh(o,cyl(.09,.11,.08,12),D,8));drone.props.push({p,d:a*b})});
 [-1,1].forEach(s=>{mesh(o,slab(.5,.62,.1,.06,.02),D,3,{p:[s*1.5,.17,0]});const v=new T.Shape();v.moveTo(0,-.17);v.lineTo(s*.3,0);v.lineTo(0,.17);v.closePath();mesh(o,new T.ShapeGeometry(v).rotateX(-Math.PI/2),O,9,{p:[s*1.4,.285,0]})});
 mesh(o,slab(.98,2.2,.1,.14,.03),D,10,{p:[0,.3,-.1]});mesh(o,slab(.72,1.35,.26,.08,.04),M,11,{p:[0,.4,-.45]});mesh(o,slab(.84,.34,.31,.06,.03),'#262530',12,{p:[0,.39,-.35]});
 [[-.26,-1],[.26,-1],[-.26,.02],[.26,.02]].forEach(([x,z])=>mesh(o,cyl(.05,.05,.03,8),G,13,{p:[x,.66,z]}));
 mesh(o,slab(.5,.72,.24,.08,.03),D,14,{p:[0,.32,-1.45]});mesh(o,slab(.34,.34,.1,.04,.02),'#e9dfcb',15,{p:[0,.55,-1.5]});mesh(o,new T.CylinderGeometry(.035,.035,1.25,8).rotateZ(Math.PI/2),D,16,{p:[0,.42,-1.86]});
 mesh(o,slab(.8,1.0,.52,.1,.05),D,14,{p:[0,.36,.98]});[-1,1].forEach(s=>{mesh(o,slab(.07,1.1,.13,.03,.02),G,15,{p:[s*.43,.82,1]});mesh(o,slab(.07,.12,.62,.03,.02),G,15,{p:[s*.43,.3,1.5]})});mesh(o,slab(.5,.5,.1,.05,.02),M,16,{p:[0,.87,.85]});
 const c=new T.Group();c.position.set(0,.68,1.38);c.rotation.x=1.05;o.add(c);c.add(mesh(o,cyl(.33,.33,.2,24),'#262530',10),mesh(o,cyl(.26,.26,.26,24),M,11),mesh(o,cyl(.19,.19,.28,20),'#1f2745',12),mesh(o,cyl(.1,.1,.295,14),'#4a78d8',13),mesh(o,new T.SphereGeometry(.045,8,6),'#f2f7ff',17,{p:[.08,.29,-.08]}));
 [-1,1].forEach(s=>{const a=new T.Group();a.position.set(s*.3,.8,.42);a.rotation.set(-.35,0,-s*.5);o.add(a);a.add(mesh(o,cyl(.045,.045,.55,8),D,16),mesh(o,cyl(.14,.14,.34,14),'#262530',17,{p:[0,.5,0]}))});}

// 遙控器：外型參考 RadioMaster Pocket 透白款；霧面外殼用頂面貼圖畫出隱約的內部零件
{const o=obj('拿起遙控器自己飛',...(mob?[-3.4,2.7]:[-4.3,2.1]),.1);drone.rc=o;drone.sticks=[];o.scale.setScalar(.72);const K='#3a3947',D='#4b4a5e',W='#dbe3ed';
 const outline=s=>{const p=new T.Shape(),v=(x,y)=>[x*s,y*s];p.moveTo(...v(-1.05,1.22));p.lineTo(...v(1.05,1.22));p.quadraticCurveTo(...v(1.42,1.2),...v(1.52,.8));p.lineTo(...v(1.66,-.6));p.quadraticCurveTo(...v(1.68,-1.24),...v(1.12,-1.24));p.quadraticCurveTo(...v(0,-.98),...v(-1.12,-1.24));p.quadraticCurveTo(...v(-1.68,-1.24),...v(-1.66,-.6));p.lineTo(...v(-1.52,.8));p.quadraticCurveTo(...v(-1.42,1.2),...v(-1.05,1.22));return p};
 const block=(s,h,b)=>{const g=new T.ExtrudeGeometry(outline(s),{depth:h-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:10});g.rotateX(-Math.PI/2);g.translate(0,b,0);return g};
 mesh(o,block(.9,.3,.05),D,1);mesh(o,block(.94,.5,.1),W,2,{p:[0,.24,0]});
 const face=tex(720,560,(g,Wd,H)=>{const X=x=>Wd/2+x*210,Y=y=>H/2-y*210,box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(X(x-w/2),Y(y+h/2),w*210,h*210)};g.fillStyle='#d3dbe6';g.fillRect(0,0,Wd,H);
  box(0,.05,1.15,1.95,'#a9bdb9');box(-.88,.32,1.12,1.12,'#a8b1c2');box(.88,.32,1.12,1.12,'#a8b1c2');box(-.88,-.55,.5,.95,'#bcc5d3');box(.88,-.55,.5,.95,'#bcc5d3');box(-.2,-.98,.8,.16,'#e58f86');g.fillStyle='#eef2f8';for(const q of[[-1.45,1],[1.45,1],[-1.4,-1],[1.4,-1],[-.35,.98],[.35,.98]]){g.beginPath();g.arc(X(q[0]),Y(q[1]),15,0,7);g.fill()}
  g.lineCap='round';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#f0945f';[[-1.36,.2,-1.5,-.5,-1.2,-.95],[1.36,.2,1.5,-.5,1.2,-.95]].forEach(a=>{g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.quadraticCurveTo(X(a[2]),Y(a[3]),X(a[4]),Y(a[5]));g.stroke()});g.strokeStyle='#ec8b86';g.beginPath();g.moveTo(X(-.6),Y(-.98));g.lineTo(X(-.15),Y(-.9));g.stroke();
  g.lineWidth=11;g.strokeStyle='#f3f6fa';[[-.62,-.22,-.28,-.5],[.62,-.22,.28,-.5],[-.62,-.9,-.28,-.62],[.62,-.9,.28,-.62]].forEach(a=>{g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.lineTo(X(a[2]),Y(a[3]));g.stroke()});
  g.fillStyle='#c0c7d3';g.beginPath();g.arc(X(0),Y(-.6),52,0,7);g.fill();g.fillStyle='#5a596e';for(let r=-1;r<2;r++)for(let k=-2;k<3;k++)g.fillRect(X(k*.095)-5,Y(-.6+r*.12)-5,10,10)});
 const fg=new T.ShapeGeometry(outline(.93),10),uv=fg.attributes.uv,fp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+fp.getX(i)*210/720,.5+fp.getY(i)*210/560);fg.rotateX(-Math.PI/2);mesh(o,fg,0,2,{map:face,p:[0,.744,0]});
 [-1,1].forEach(s=>{const x=s*.88,z=-.32;mesh(o,cyl(.43,.45,.07,36),K,3,{p:[x,.73,z]});mesh(o,new T.TorusGeometry(.4,.045,8,36).rotateX(Math.PI/2),'#6a6980',4,{p:[x,.8,z]});mesh(o,slab(.46,.3,.08,.05,.02),'#5b5a70',5,{p:[x,.79,z]});
  const k=new T.Group();k.position.set(x,.82,z);o.add(k);k.add(mesh(o,cyl(.08,.08,.26,10),'#b9bdcc',6),mesh(o,cyl(.18,.15,.16,14),'#f4f6fb',7,{p:[0,.22,0]}));drone.sticks.push(k);
  mesh(o,cyl(.085,.085,.06,14),K,8,{p:[s*.4,.74,.18]});mesh(o,cyl(.11,.11,.06,16),K,8,{p:[s*.49,.74,.53]});
  mesh(o,slab(.42,.24,.3,.08,.04),D,9,{p:[s*1.2,.4,-1.02],r:[0,-s*.5,0]});mesh(o,new T.CylinderGeometry(.075,.075,.3,12).rotateX(Math.PI/2),D,10,{p:[s*.72,.55,-1.32]})});
 mesh(o,slab(.82,.56,.07,.07,.02),K,11,{p:[0,.73,-.55]});const lcd=tex(256,160,(g,a,b)=>{g.fillStyle='#a5d3a0';g.fillRect(0,0,a,b);g.fillStyle='#35573d';g.fillRect(18,18,130,26);g.fillRect(18,62,220,9);g.fillRect(18,92,64,14);g.fillRect(100,92,64,14);g.fillRect(182,92,56,14);g.fillRect(18,128,220,9)});mesh(o,plane(.7,.44),0,12,{map:lcd,glow:1,p:[0,.806,-.55]});
 mesh(o,slab(.5,.27,.06,.12,.02),'#5dffa0',13,{p:[0,.74,.2],glow:1});mesh(o,slab(.33,.13,.08,.06,.02),K,14,{p:[0,.75,.2]});mesh(o,slab(.26,.08,.06,.03,.01),K,15,{p:[0,.74,-.03]});
 for(let i=0;i<4;i++)mesh(o,slab(.22,.11,.06,.05,.02),K,8,{p:[-.88,.74,.31+i*.165]});mesh(o,slab(.3,.66,.05,.05,.02),'#c3cad6',15,{p:[.88,.73,.55]});mesh(o,slab(.19,.5,.1,.06,.03),K,16,{p:[.88,.75,.55]});
 const a=new T.Group();a.position.set(0,.42,-1.12);a.rotation.x=.12;o.add(a);a.add(mesh(o,slab(.42,.72,.2,.07,.04),D,17,{p:[0,0,-.36]}),mesh(o,slab(2.45,.3,.22,.12,.05),D,17,{p:[0,0,-.82]}));}
// 工作燈：燈罩直徑 17 公分、兩節平行支臂、彈簧、桌邊夾座；點一下開關
const lamp={on:true,pts:[]};{const[E,H]=mob?[[5.35,5.25,-4],[2.75,8.2,-1]]:[[8.9,4.2,-3.95],[5.7,3.75,-1.9]],[bx,bz]=LB,o=obj('拖著調整，點一下開關',bx,bz,0);lamp.g=o;const G='#5a5b66',K='#3b3b46',M='#b9b3a6',V=a=>v0(a).sub(o.position),base=V([bx,.95,bz]),el=V(E),hd=V(H),up=new T.Vector3(0,1,0);
 const rod=(a,b,w,c,p,sq=true)=>{const d=b.clone().sub(a),m=mesh(o,sq?new T.BoxGeometry(w,d.length(),w):new T.CylinderGeometry(w,w,d.length(),8),c,p);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(up,d.normalize());return m};
 const wire=(a,p)=>mesh(o,new T.TubeGeometry(new T.CatmullRomCurve3(a),28,.05,6),'#2b2934',p);
 mesh(o,slab(.85,.75,.32,.08,.03),K,1);mesh(o,slab(.5,.48,.42,.08,.03),G,2,{p:[0,.3,0]});mesh(o,cyl(.13,.13,.35,12),K,3,{p:[0,.66,0]});mesh(o,new T.CylinderGeometry(.17,.17,.16,14).rotateX(Math.PI/2),K,4,{p:[-.05,.5,.32]});
 const arm=(a,b,p)=>{const d=b.clone().sub(a).normalize(),n=new T.Vector3(-d.y,d.x,0).normalize().multiplyScalar(.17);rod(a.clone().add(n),b.clone().add(n),.17,G,p);rod(a.clone().sub(n),b.clone().sub(n),.17,G,p+1);const at=(k,q)=>a.clone().lerp(b,k).addScaledVector(n,q);rod(at(.05,2.1),at(.4,1),.055,M,p+2,false);rod(at(.05,-2.1),at(.4,-1),.055,M,p+2,false);for(const e of[a,b]){const m=mesh(o,new T.CylinderGeometry(.3,.3,.24,16).rotateX(Math.PI/2),K,p+3);m.position.copy(e)}};
 const seg=f=>{const n=o.children.length;f();return o.children.slice(n)},joint=(p,L)=>{const g=new T.Group();g.position.copy(p);o.add(g);L.forEach(m=>{m.position.sub(p);g.add(m)});return g},J1=joint(base,seg(()=>arm(base,el,5))),J2=joint(el,seg(()=>arm(el,hd,9)));
 const h=new T.Group(),inn=new T.Group(),D=o.position.clone().add(el).sub(v0(H)),tilt=new T.Quaternion().setFromEuler(new T.Euler(-.34,0,-.2));h.position.copy(hd);h.quaternion.copy(tilt).multiply(new T.Quaternion().setFromAxisAngle(up,Math.atan2(-D.z,D.x)));o.add(h);inn.position.set(-.64,-1.65,0);inn.scale.setScalar(.87);h.add(inn);
 const L=(a,seg=40)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),seg),bell=[[1.5,0],[1.47,.3],[1.36,.72],[1.14,1.16],[.84,1.54],[.6,1.76]];
 inn.add(mesh(o,L(bell),G,13),lamp.inner=mesh(o,L(bell.map(([r,y])=>[r-.05,y-.02])),'#f6f1e2',14),mesh(o,cyl(.6,.5,.95,32),G,15,{p:[0,1.74,0]}),mesh(o,cyl(.5,.3,.16,32),G,15,{p:[0,2.69,0]}),mesh(o,cyl(.15,.12,.2,12),K,16,{p:[0,2.82,0]}),lamp.bulb=mesh(o,new T.SphereGeometry(.44,20,14),'#fff6d2',17,{p:[0,.5,0],glow:1,cast:false}));
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;inn.add(mesh(o,new T.BoxGeometry(.09,.42,.05),'#23212c',16,{p:[Math.sin(a)*.55,2.24,Math.cos(a)*.55],r:[0,a,0],cast:false}))}
 h.add(mesh(o,new T.CylinderGeometry(.09,.09,.5,10).rotateZ(Math.PI/2),M,12,{p:[-.12,0,0]}));
 o.updateMatrixWorld(true);const top=inn.localToWorld(v0([0,3,0])).sub(o.position),w=(p,x,y,z)=>p.clone().add(v0([x,y,z]));
 const J3=joint(hd,seg(()=>wire([top,w(top,.15,.42,0),w(hd,-.1,1.35,0),w(hd,.25,.75,.05),w(hd,.2,.15,.15)],18)));{const W2=seg(()=>wire([el.clone().lerp(hd,.1),w(el,-.1,.6,.1),w(el,.5,.5,.1),w(el,.35,-.3,.1)],18));W2.forEach(m=>{m.position.sub(base);J1.add(m)})}wire([w(base,.1,-.1,-.1),w(base,.55,-.7,-.2),w(base,1.3,-.88,-.1),w(base,3.2,-.93,.35),V([bx+4.9,.02,-4.5]),V([12.5,.02,-5.5])],18);
 const li=lamp.light=new T.SpotLight(0x00ff00,1,mob?12:7.5,.78,.55,1);S.add(li,li.target);
 // 拖燈頭時，用兩節支臂的長度反推手肘位置；越往下拉，燈頭越往前伸
 const L1=el.distanceTo(base),L2=hd.distanceTo(el),pole=v0([1,.35,-.25]),Bw=o.position.clone().add(base),fr=(d,n)=>{const x=d.clone().normalize(),z=n.clone().normalize(),y=z.clone().cross(x).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))},n0=el.clone().sub(base).cross(hd.clone().sub(base)),q1=fr(el.clone().sub(base),n0).invert(),q2=fr(hd.clone().sub(el),n0).invert(),a0=Math.atan2(-D.z,D.x),zf=y=>y<3.75?-1.9+(3.75-y)*.9:-1.9-(y-3.75)*.35,zo=H[2]-zf(H[1]);
 lamp.at=v0(H);lamp.goal=v0(H);
 lamp.drag=(ray,dx,dy)=>{const e=ray.origin,d=ray.direction;let z=lamp.goal.z,x=0,y=0;for(let i=0;i<7;i++){const k=Math.max(1,(z-e.z)/Math.min(-.05,d.z));x=e.x+d.x*k+dx;y=clampN(e.y+d.y*k+dy,2.9,8.6);z=zf(y)+zo}x=clampN(x,-6.5,9.6);y=Math.max(y,2.9+3.3*sst(5.4,3.9,x)*sst(-5.6,-4.4,x));lamp.goal.set(x,y,zf(y)+zo)};
 lamp.pow=()=>mob?15:8.5*Math.max(1,lamp.at.y/2.7);
 lamp.pose=()=>{const h1=lamp.at.clone().sub(Bw),Dm=clampN(h1.length(),1.6,L1+L2-.12);h1.setLength(Dm);const d=h1.clone().normalize(),a=(L1*L1-L2*L2+Dm*Dm)/(2*Dm),hh=Math.sqrt(Math.max(0,L1*L1-a*a)),pr=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),e1=d.clone().multiplyScalar(a).addScaledVector(pr,hh),n=e1.clone().cross(h1);
  J1.quaternion.copy(fr(e1,n)).multiply(q1);J2.position.copy(base).add(e1);J2.quaternion.copy(fr(h1.clone().sub(e1),n)).multiply(q2);h.position.copy(base).add(h1);J3.position.copy(h.position);const b=e1.clone().sub(h1),yw=Math.atan2(-b.z,b.x);h.quaternion.copy(tilt).multiply(new T.Quaternion().setFromAxisAngle(up,yw));J3.quaternion.setFromAxisAngle(up,yw-a0);
  o.updateMatrixWorld(true);lamp.tip=inn.localToWorld(v0([0,3,0]));li.position.copy(inn.localToWorld(v0([0,.6,0])));li.target.position.copy(inn.localToWorld(v0([0,-4,0])));li.target.updateMatrixWorld();li.distance=Math.max(mob?12:7.5,li.position.y*2.2);if(lamp.on)li.intensity=lamp.pow();
  const A=Bw,Q=Bw.clone().add(e1),Z=Bw.clone().add(h1);lamp.pts=[];for(const k of[.25,.6,.95])lamp.pts.push([A.clone().lerp(Q,k),.15],[Q.clone().lerp(Z,k*.8),.15]);lamp.pts.push([inn.localToWorld(v0([0,1.2,0])),1])};lamp.pose(); lamp.set=v=>{lamp.on=v;li.intensity=v?lamp.pow():0;const g=(m,b,c)=>{m.userData.id.color.b=b;m.userData.alb.color.set(c)};g(lamp.bulb,v?1:0,v?'#fff6d2':'#cfccd6');g(lamp.inner,v?1:0,v?'#ffe9a8':'#dedbe2')};lamp.set(true)}
// 棋盤放在吧檯右邊的座位
const chess=chessTable({T,mesh,obj,tex,slab,cyl,RM,at:[13.6,.7]});
for(const g of roots){const b=new T.Box3().setFromObject(g);Object.assign(g.userData,{rad:Math.min(2.2,(b.max.x-b.min.x+b.max.z-b.min.z)/4),rd:0,sl:0,fix:g===lap.g||g===lamp.g||g===chess.g})}
const sea=coast({T,S,mesh,tex,RM,HOUSE}),fly=flight({T,S,mesh,tex,SITE,esc,sea,restart:()=>respawn(),leave:()=>stopSim()});
// ---------- 時間、天光與潮汐 ----------
const rt=()=>new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false}),A=rt(),B=rt(),C=rt();
const U={a:{value:A.texture},l:{value:B.texture},i:{value:C.texture},s:{value:new T.Vector2()},o:{value:new T.Vector2()},uL:{value:new T.Vector3(1,1,1)},uS:{value:new T.Vector3(1,1,1)},fp:{value:0},nz:{value:0},tm:{value:0},rcI:{value:-1}};
const sky=day({T,S,mesh,tex,RM,sun,amb,U,sea,bulbs:PEND.slice(0,mob?2:4).map(([x,y,z])=>[x,y+.2,z]),eye:-10}),todB=$('#todB'),todR=$('#todR'),todA=$('#todA'),todP=$('#todP');
let lampOn=null;sky.onchange=()=>{const[n,h,t]=sky.label(),q=`${n} ${h}・${t}`;if(todB.textContent!==q)todB.textContent=q;if(document.activeElement!==todR||sky.run)todR.value=sky.h;const on=sky.h>17.2||sky.h<6.4;if(on!==lampOn){lampOn=on;for(const m of room.lamps){m.userData.alb.color.set(on?'#ffe9ad':'#efe4cd');m.userData.id.color.b=on?1:.55}}};
todB.onclick=()=>{todP.hidden=!todP.hidden;goP.hidden=true;go$.setAttribute('aria-expanded',false);todB.setAttribute('aria-expanded',!todP.hidden)};const runSky=v=>{sky.run=v;todA.setAttribute('aria-pressed',v)};runSky(sky.run);todA.onclick=()=>runSky(!sky.run);todR.oninput=()=>{runSky(false);sky.set(+todR.value)};sky.set(17.15);
// ---------- 椅子與可以滑過去的位置（x、z 是椅子中心，yaw 是面向；要加新角落就多寫一筆）----------
const CZ=9.6,SPOTS=[{id:'desk',name:'筆電',x:0,z:CZ},{id:'chess',name:'西洋棋',x:13.6,z:CZ},{id:'left',name:'左側窗邊',x:-26.8,z:CZ+.6},{id:'room',name:'房間中央',x:0,z:27,up:.2}],spot=id=>SPOTS.find(s=>s.id===id);
const chair=chairOf({T,S,mesh,tex,id:++nObj,floor:-11.5,RM});chair.set(SPOTS[0]);
const go$=$('#goB'),goP=$('#goP');goP.innerHTML=SPOTS.map(s=>`<button data-s="${s.id}">${s.name}</button>`).join('');const menu=o=>{goP.hidden=!o;go$.setAttribute('aria-expanded',o);if(o){todP.hidden=true;todB.setAttribute('aria-expanded',false)}goP.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.s===chair.spot.id))};go$.onclick=()=>menu(goP.hidden);goP.onclick=e=>{const b=e.target.closest('button');if(!b)return;menu(false);b.dataset.s==='chess'?sit(true):roll(b.dataset.s)};
function roll(id,cb){if(mode!=='desk'||lean)return;hint=false;hov=null;look.tx*=.4;look.ty*=.4;chair.go(spot(id),cb)}
// 窗邊樹影：只有影子，投在桌子後方
const sway=new T.Group(),none=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});S.add(sway);
[[7.4,0,-2.6]].forEach((p,b)=>{const br=new T.Group();br.position.copy(SUN).multiplyScalar(9).add(v0(p));br.userData.y=br.position.y;br.rotation.set(.8,0,0);br.rotateY(.5+b*.9);for(let i=0;i<8;i++){const m=new T.Mesh(leafGeo(1.7,.5,.1),none);m.castShadow=true;m.position.set(0,0,-i*.72+2.5);m.rotation.y=(i%2?1:-1)*.95;br.add(m)}sway.add(br)});
function v0(a){return new T.Vector3(...a)}
const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform sampler2D a,l,i;uniform vec2 s,o;uniform vec3 uL,uS;uniform float fp,nz,tm,rcI;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}
void main(){vec2 f=floor(gl_FragCoord.xy),u=(f+.5)/s;bool rc=abs(texture2D(i,u).r-rcI)<.002;bool gg=fp>.5&&!rc;
if(gg){float A=s.x/s.y;vec2 p=(u-.5-vec2(0.,.02))*vec2(A,1.),b=vec2(A*.5-.03,.455);float q=length(max(abs(p)-b+.08,0.))-.08;if(q>0.){gl_FragColor=vec4(vec3(.03,.03,.04)+.09*smoothstep(.02,0.,q),1.);return;}
 float n=h(vec2(floor(f.y/2.)+3.,floor(tm*22.)));u.x+=(n-.5)*(.0012+step(.985,n)*.03+nz*.14);f=floor(u*s);u=(f+.5)/s;}
vec3 c=texture2D(a,u).rgb,La=texture2D(l,u).rgb,i3=texture2D(i,u).rgb;float wm=La.g,L=La.r+.42*wm,k=(mod(f.x+f.y,2.)-.5)*.3;vec2 id=i3.rg;vec3 r=c;
bool em=i3.b>.85,sky=i3.b>.62&&!em,fl=i3.b>.4&&i3.b<=.62,cl=id.g>.9;
if(!sky&&!em){if(fl)L=.8;float wt=cl?0.:smoothstep(.74,.86,min(c.r,min(c.g,c.b)));vec3 sh=c*mix(vec3(.72,.63,.80),vec3(.75,.75,.79),wt)+vec3(.02,.01,.05),hi=mix(c,vec3(1.,.985,.92),.34);float t=1.;
 if(L+k*.24<.41){r=sh;t=0.;}else if(L+k*.24<.6){r=mix(sh,c,.55);t=.55;}else if(L+k*.3>.93&&id.r>.02)r=hi;
 float w=wm+k*.4>.62?.95:wm+k*.4>.3?.55:wm+k*.4>.12?.22:0.;vec3 tn=mix(uS,uL,t);if(rc)tn=mix(tn,vec3(1.),.5);
 r=r*mix(tn,max(tn,vec3(1.)),w);if(w>0.)r=mix(r,r*vec3(1.1,1.,.72)+vec3(.075,.036,0.),w);
 float gk=La.b+k*.55;if(gk>.46)r=mix(r,vec3(.36,.93,1.),.66);else if(gk>.17)r=mix(r,vec3(.22,.74,.95),.36);}
float ob=0.,pt=0.;for(int n=0;n<4;n++){vec2 v=n==0?vec2(1.,0.):n==1?vec2(-1.,0.):n==2?vec2(0.,1.):vec2(0.,-1.);vec2 q=texture2D(i,u+v/s).rg;if(id.r>q.r+.004)ob=1.;else if(abs(id.r-q.r)<.004&&id.g>q.g+.004)pt=1.;}
if(pt>.5)r*=vec3(.62,.54,.68);if(ob>.5)r=id.r<.02?r*.5+vec3(.02,.015,.03):r*.24+vec3(.05,.03,.08);
if(gg){r*=.94+.06*mod(f.y,2.);r=mix(r,vec3(h(f+floor(tm*30.)*7.)),clamp(nz+.035,0.,1.));}
gl_FragColor=vec4(r,1.);}`}));
const PS=new T.Scene(),PC=new T.Camera();post.frustumCulled=false;PS.add(post);
// ---------- 視角：坐在桌前，滑鼠指哪裡就看哪裡 ----------
let fov0=46,mode='desk',W=1,H=1,lean=0,leanTo=0,PH=-.35,nb=0,touch=matchMedia('(pointer:coarse)').matches;const look={x:0,y:0,tx:0,ty:0},eye=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),v3=new T.Vector3(),pose={p:new T.Vector3(),q:new T.Quaternion()};
function size(){W=Math.ceil(innerWidth/px);H=Math.ceil(innerHeight/px);R.setSize(W,H,false);cv.style.width=W*px+'px';cv.style.height=H*px+'px';[A,B,C].forEach(t=>t.setSize(W,H));U.s.value.set(W,H);cam.aspect=W/H;nb=clampN((1.02-cam.aspect)/.55,0,1);const t=Math.max(.56,5.1/(11.3*(1+.3*nb)*cam.aspect));cam.fov=fov0=2*Math.atan(t)*180/Math.PI;cam.updateProjectionMatrix();
 S.updateMatrixWorld(true);const m=lap.scr.matrixWorld,c=v0([0,0,0]).applyMatrix4(m),n=v0([0,1,0]).transformDirection(m),d=Math.max(2.85*LS/(.9*2*t),5*LS/(.95*2*t*cam.aspect));pose.p.copy(c).addScaledVector(n,d);eu.set(-Math.asin(n.y),0,0);pose.q.setFromEuler(eu);dirtyView=3}
let dirtyView=3;
function place(){const yaw=touch?.8:.36,l=lean*lean*(3-2*lean),a=chair.turn,c=Math.cos(a),s=Math.sin(a),ox=look.x*.7-.5*nb*(chair.spot.id==='desk'),oz=.1+3.3*nb;eye.set(chair.x+ox*c+oz*s,7.7+1.7*nb+chair.bob,chair.z-ox*s+oz*c);eu.set(PH-.12*nb+look.y*.2-.42*sst(-.62,-1,look.y)*(touch?0:1)+chair.pitch+chair.lift,a+chair.look-look.x*yaw,chair.roll);q0.setFromEuler(eu);cam.position.lerpVectors(eye,pose.p,l);cam.quaternion.slerpQuaternions(q0,pose.q,l);
 if(seatK>0){const k=ease(seatK);cam.position.lerp(seat.p,k);cam.quaternion.slerp(seat.q,k);if(chess.wide){const h=2*Math.tan(seatFov*Math.PI/360)*cam.position.distanceTo(v3.set(13.6,.3,LZ));if(innerWidth>900)cam.translateX(chess.shift*chess.wide*k);else cam.translateY(-h*(innerWidth<701?.255:.17)*k)}}cam.updateMatrixWorld();v3.set(0,0,0).project(cam);U.o.value.set(-Math.round(v3.x*W/2),-Math.round(v3.y*H/2))}
// ---------- 穿越機：飛越觀眾（接影片頁）與自由飛行 ----------
const ease=x=>x*x*(3-2*x),from0={p:new T.Vector3(),q:new T.Quaternion(),f:46},tq=new T.Quaternion(),tp=new T.Vector3(),mx4=new T.Matrix4(),UP=new T.Vector3(0,1,0);let blend=1,shake=0,seatK=0,seatFov=46;const seat={p:new T.Vector3(),q:new T.Quaternion()},seatPose=()=>{const t=Math.max(.5,.34/cam.aspect);seatFov=2*Math.atan(t)*180/Math.PI;chess.pose(seat.p,seat.q,t,cam.aspect)};
const cut=()=>{if(RM)return;from0.p.copy(cam.position);from0.q.copy(cam.quaternion);from0.f=cam.fov;blend=0};
const setFov=v=>{if(Math.abs(cam.fov-v)>.01){cam.fov=v;cam.updateProjectionMatrix()}};
function endCam(dt,fv){if(shake>.01){cam.position.x+=Math.sin(last*.071)*shake*.12;cam.position.y+=Math.sin(last*.093)*shake*.12;shake*=Math.exp(-dt*6)}if(blend<1){blend=Math.min(1,blend+dt/.95);const e=ease(blend);tp.copy(cam.position);tq.copy(cam.quaternion);cam.position.lerpVectors(from0.p,tp,e);cam.quaternion.copy(from0.q).slerp(tq,e);fv=from0.f+(fv-from0.f)*e}setFov(fv);cam.updateMatrixWorld()}
const pass={t:0,shown:false,c:null,yaw:0};
function startPass(){hint=false;hov=null;if(RM){showFilm(true);return}mode='pass';const p=drone.g.position;pass.t=0;pass.shown=false;pass.yaw=drone.g.userData.ry;pass.c=new T.CatmullRomCurve3([p.clone().add(v0([0,2.6,.2])),v0([-3.6,3.6,1.6]),v0([-1.2,6.2,6]),v0([.05,8,8.6]),v0([.6,9.6,15.4])]);pass.p0=p.clone();poke(p.x,p.z,.5,drone.g);document.body.classList.add('away');$('.ctl').inert=true}
function passTick(dt){pass.t+=dt;const g=drone.g,a=Math.min(1,pass.t/.8),b=clampN((pass.t-.7)/1.35,0,1),k=b*b*(1.6-.6*b);if(a<1||b<=0)g.position.lerpVectors(pass.p0,pass.c.getPoint(0),ease(a));else pass.c.getPoint(k,g.position);const dx=cam.position.x-g.position.x,dz=Math.max(1.5,cam.position.z+3-g.position.z),yw=Math.atan2(dx,dz),w=ease(a);g.rotation.set(-.12*w+.5*sst(0,.35,b),pass.yaw+(yw-pass.yaw)*w,Math.sin(pass.t*5)*.05+.22*Math.sin(b*3.1),'YXZ');
 if(g.position.z<cam.position.z-1.2){mx4.lookAt(cam.position,tp.copy(g.position).setY(Math.min(g.position.y,cam.position.y+(cam.position.z-g.position.z)*.42)),UP);tq.setFromRotationMatrix(mx4);pass.q=pass.q||new T.Quaternion();pass.q.copy(tq);pass.w=.85*ease(clampN(pass.t/1.3,0,1))}if(pass.q)cam.quaternion.slerp(pass.q,pass.w);if(b>.55)shake=Math.max(shake,(b-.55)*4);
 if(b>.8&&!pass.shown){pass.shown=true;showFilm(true)}if(b>=1&&pass.t>2.7){mode='film';drone.g.visible=false}}
const film=$('#film');$('#film .scr').innerHTML=FPV.length?yt(FPV[0]):'影片準備中';$('#filmT').textContent=FPV.length?FPV[0].desc||FPV[0].title:'飛行影片整理好就會在這裡播放。';$('#os .mark').textContent=SITE.name;{const e=SITE.egg||{},s=$('#egg .slot');$('#eggT').textContent=e.title||'你掀到彩蛋了！';$('#egg p').textContent=e.text||'';if(yid(e.youtube))s.innerHTML=yt(e);else if(e.img){const i=new Image;i.src=e.img;i.alt=e.title||'';s.append(i)}else s.hidden=true}
function showFilm(o){film.classList.toggle('on',o);film.inert=!o;document.body.classList.toggle('away',o);$('.ctl').inert=o;if(o){if(RM)mode='film';$('#toSim').focus({preventScroll:true,focusVisible:false})}}
function backToDesk(){const g=drone.g;g.visible=true;mode='desk';drone.t=0;drone.h=RM?0:2.6;drone.s=26;g.position.set(g.userData.x,g.position.y,g.userData.z);g.userData.ox=g.userData.oz=0;pass.q=null;document.body.classList.remove('away');$('.ctl').inert=false;look.tx=look.ty=0;$('#open').focus({preventScroll:true,focusVisible:false})}
$('#filmBack').onclick=()=>{showFilm(false);backToDesk()};$('#toSim').onclick=()=>{showFilm(false);startSim()};
// 兩種操縱：
// 輕鬆飛（預設）：滑鼠指哪就轉向哪，WASD 往那個方向移動，放開會自己停住、維持高度
// 真機手感（接上真遙控器，或按「手動模式」）：推力沿機身上方、有重力與慣性，沒有定高也沒有定點
const GR=20,HOV=.385,START=[0,5.2,7.6],YUP=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),CTILT=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.1);
const pp=new T.Vector3(),simEl=$('#sim'),sm={p:new T.Vector3(),v:new T.Vector3(),c:new T.Vector3(),yaw:Math.PI,q:new T.Quaternion(),w:new T.Vector3(),up:new T.Vector3(0,1,0),th:HOV,acro:false,gnd:0,flip:0,in:0,fpv:false,n:0,wash:0,boxes:[],k:1,ax:0,ay:0,ap:0,rc:false,at:"room",wet:false,i:{t:0,y:0,p:0,r:0}},keys=new Set(),stk={l:[0,0],r:[0,0]};
function startSim(){hint=false;hov=null;pass.q=null;const g=drone.g;g.visible=true;cut();mode='sim';drone.t=1;sm.from=g.position.y>5?v0([0,9,14]):g.position.clone();sm.p.copy(sm.from);sm.v.set(0,0,0);sm.yaw=Math.PI;sm.y0=g.position.y>5?Math.PI:g.userData.ry;sm.w.set(0,0,0);sm.th=HOV;sm.flip=sm.gnd=0;sm.at='room';sm.wet=false;sm.acro=false;$('#acro').setAttribute('aria-pressed',false);stick0();sm.q.setFromEuler(eu.set(0,sm.y0,0));sm.in=RM?1:0;if(RM){sm.p.set(...START);sm.yaw=Math.PI;sm.q.setFromEuler(eu.set(0,Math.PI,0))}sm.fpv=false;$('#view').setAttribute('aria-pressed',false);sm.c.set(0,9,17.5);sm.k=1;goggles(false,true);drone.rc.traverse(m=>{m.layers.set(1);m.receiveShadow=false});fly.choose();
 const B3=(x0,x1,y0,y1,z0,z1)=>[x0-1.35,x1+1.35,y0-.55,y1,z0-1.35,z1+1.35];sm.boxes=[B3(-BAR.x,BAR.x,-1.1,.02,BAR.z0,TB.z1+.15),...LEG.map(x=>B3(x-.2,x+.2,-11.6,-.6,3.5,3.9)),B3(-TB.x,TB.x,-OV,0,TB.z1+.15,TB.z1+.35),B3(-LX,LX,0,.35,LZ-LD,LZ+LD),B3(chair.x-4,chair.x+4,-11.5,3.2,chair.z-3.6,chair.z+4.4),B3(-LX,LX,0,3.7,-4.1,-2.4),...lamp.pts.map(([p,r])=>B3(p.x-r,p.x+r,p.y-r,p.y+r,p.z-r,p.z+r)),...loose().filter(q=>q!==g).map(q=>{const d=q.userData,w=d.rad*.7;return B3(d.x-w,d.x+w,0,.75,d.z-w,d.z+w)}),...sea.boxes.map(b=>B3(...b)),...POST.map(x=>B3(x-.5,x+.5,-1,22,-6.3,-5.3)),B3(chess.g.position.x-3,chess.g.position.x+3,-.1,1.4,chess.g.position.z-3,chess.g.position.z+3),...PEND.map(([x,y,z])=>B3(x-1.6,x+1.6,y,y+2,z-1.6,z+1.6))];
 document.body.classList.add('away');$('.ctl').inert=true;simEl.classList.add('on');simEl.inert=false;if(document.activeElement)document.activeElement.blur()}
function stopSim(){keys.clear();goggles(false,true);cut();fly.stop();drone.rc.traverse(m=>{m.layers.set(0);m.receiveShadow=true});simEl.classList.remove('on');simEl.inert=true;backToDesk()}
$('#simBack').onclick=stopSim;$('#view').onclick=e=>{goggles(!sm.want);e.currentTarget.blur()};
$('#acro').onclick=e=>{sm.acro=!sm.acro;e.currentTarget.setAttribute('aria-pressed',sm.acro);e.currentTarget.blur();sm.th=HOV;keys.clear();stick0()};
const respawn=()=>{cut();sm.in=1;sm.p.set(...START);sm.v.set(0,0,0);sm.w.set(0,0,0);sm.yaw=Math.PI;sm.q.setFromEuler(eu.set(0,Math.PI,0));sm.th=HOV;sm.flip=0;sm.at='room';sm.wet=false;sm.c.set(0,8,14.5);sm.k=1;stick0()};$('#again').onclick=e=>{fly.again();e.currentTarget.blur()};
// EASY 是輕鬆飛的按鍵，KEY 是手動模式的按鍵（m 前後、s 左右平移、a 升降、y 轉向；t 油門、p 俯仰、r 橫滾）
const EASY={KeyW:['m',1],KeyS:['m',-1],KeyA:['s',-1],KeyD:['s',1],Space:['a',1],KeyE:['a',1],ShiftLeft:['a',-1],ShiftRight:['a',-1],KeyQ:['a',-1],ArrowUp:['a',1],ArrowDown:['a',-1],ArrowLeft:['y',-1],ArrowRight:['y',1]},real=()=>sm.acro||sm.rc;
const help=()=>{const t=sm.rc?`已接上遙控器：左桿油門、轉向，右桿傾斜機身${sm.acro?'（手動模式）':'（自穩模式）'}`:sm.acro?'W S 油門，A D 轉向，方向鍵傾斜機身，V 戴眼鏡，R 重新起飛':'滑鼠指方向，W A S D 移動，空白鍵上升，Shift 下降，V 戴眼鏡，R 重新起飛';if(sm.help!==t){sm.help=t;$('#keys').textContent=t;const s=document.querySelectorAll('.stick span');s[0].textContent=real()?'油門、轉向':'升降、轉向';s[1].textContent=real()?'傾斜機身':'前後左右'}};
const KEY={KeyW:['t',1],KeyS:['t',-1],KeyA:['y',-1],KeyD:['y',1],ArrowUp:['p',1],ArrowDown:['p',-1],ArrowLeft:['r',-1],ArrowRight:['r',1]};
addEventListener('keydown',e=>{if(mode==='sim'&&e.code==='KeyR'&&sm.in>=1)fly.again();if(mode==='sim'&&e.code==='KeyV'&&sm.in>=1&&!e.repeat)goggles(!sm.want);if(mode==='sim'&&(sm.acro?KEY:EASY)[e.code]&&!e.target.closest('.panel')){keys.add(e.code);e.preventDefault()}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
document.querySelectorAll('.stick').forEach(s=>{const k=s.dataset.k,n=s.querySelector('i'),set=(x,y)=>{const l=Math.max(1,Math.hypot(x,y));stk[k]=[x/l,y/l];n.style.transform=`translate(${stk[k][0]*40}px,${-stk[k][1]*40}px)`},mv=e=>{const b=s.getBoundingClientRect();const y=-(e.clientY-b.top-b.height/2)/48;if(e.type==='pointerdown')s.off=k==='l'&&real()?stk.l[1]-y:0;set((e.clientX-b.left-b.width/2)/48,clampN(y+s.off,-1,1))};s.put=set;s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);mv(e);s.onpointermove=mv};s.onpointerup=s.onpointercancel=()=>{s.onpointermove=null;set(0,k==='l'&&real()?stk.l[1]:0)}});
function stick0(){document.querySelector('.stick.l').put(0,real()?HOV*2-1:0);document.querySelector('.stick.r').put(0,0)}
// 遊戲手把：左搖桿升降轉向、右搖桿前後左右；EdgeTX 遙控器用 USB 接上時軸向順序是 橫滾、俯仰、油門、偏航
function pad(o){for(const g of navigator.getGamepads?navigator.getGamepads():[]){if(!g||g.axes.length<4)continue;const d=v=>Math.abs(v)<.09?0:v,a=g.axes,rc=/radiomaster|edgetx|opentx|pocket|jumper|frsky/i.test(g.id);if(rc){o.rc=true;o.r+=d(a[0]);o.p+=d(a[1]);o.th=(a[2]+1)/2;o.y+=d(a[3])}else{o.y+=d(a[0]);o.t-=d(a[1]);o.a-=d(a[1]);o.r+=d(a[2]);o.s+=d(a[2]);o.p-=d(a[3]);o.m-=d(a[3])}return}}
function simStep(dt,i){pp.copy(sm.p);const q=sm.q,up=sm.up,tm=sm.wet?0:GR*sm.th/HOV,o=sm.at==='out';sm.k+=((o?OUT:1)-sm.k)*(1-Math.exp(-dt*2.4));
 if(!real()){const V=o?24:9.5,s=Math.sin(sm.yaw),c=Math.cos(sm.yaw),yr=clampN(i.y+sm.ax,-1.25,1.25),ap=sm.ap,cp=Math.cos(ap),fw=i.m*(i.m<0?.6:1)*V;sm.yaw-=yr*2.3*dt;
  tp.set(s*cp*fw-c*i.s*V*.7,Math.sin(ap)*fw+i.a*V*.45,c*cp*fw+s*i.s*V*.7);if(sm.wet)tp.set(0,-3,0);const vf=sm.v.x*s+sm.v.z*c,vr=-sm.v.x*c+sm.v.z*s,ef=tp.x*s+tp.z*c-vf,er=-tp.x*c+tp.z*s-vr;
  sm.v.lerp(tp,1-Math.exp(-dt*(tp.lengthSq()>1?2.6:3.2)));sm.w.multiplyScalar(Math.exp(-dt*6));sm.p.addScaledVector(sm.v,dt*sm.k);tq.setFromEuler(eu.set(clampN(vf*.013+ef*.024,-.5,.62),sm.yaw,clampN(vr*.016+er*.024+yr*Math.abs(vf)*.02,-.7,.7)));q.slerp(tq,1-Math.exp(-dt*9));sm.th=HOV+clampN((tp.y-sm.v.y)*.02+Math.hypot(ef,er)*.008,-.2,.5)}else{
 if(sm.acro&&!fly.done){sm.w.lerp(tp.set(i.p*5,-i.y*3.2,i.r*5.4),1-Math.exp(-dt*13))}else{sm.w.multiplyScalar(Math.exp(-dt*7));sm.yaw-=i.y*2.7*dt;tq.setFromEuler(eu.set(i.p*.68,sm.yaw,i.r*.68));q.slerp(tq,1-Math.exp(-dt*7.5))}}
 const a=sm.w.length()*dt;if(a>1e-5)q.multiply(tq.setFromAxisAngle(tp.copy(sm.w).normalize(),a)).normalize();
 up.set(0,1,0).applyQuaternion(q);if(real()){if(sm.acro){tp.set(0,0,1).applyQuaternion(q);if(Math.hypot(tp.x,tp.z)>.35&&up.y>0){const h=Math.atan2(tp.x,tp.z);sm.yaw+=Math.atan2(Math.sin(h-sm.yaw),Math.cos(h-sm.yaw))*(1-Math.exp(-dt*9))}}
 const sp=sm.v.length(),dr=o?.2+.013*sp:.42+.028*sp;sm.v.addScaledVector(up,tm*dt);sm.v.y-=GR*dt;sm.v.multiplyScalar(Math.exp(-dr*dt));sm.p.addScaledVector(sm.v,dt*sm.k);
 // 快速垂直下降會掉進自己的亂流，機身發抖
 if(sm.v.y<-4.5&&Math.hypot(sm.v.x,sm.v.z)<4&&sm.th>.3){sm.w.x+=Math.sin(last*.05)*dt*16;sm.w.z+=Math.cos(last*.063)*dt*16}}
 sm.gnd=Math.max(0,sm.gnd-dt);
 const hit=(ax,lim,floor)=>{const v=sm.v[ax],s=Math.abs(v);sm.p[ax]=lim;sm.v[ax]=s<1.6?0:-v*.32;if(s>3){shake=Math.max(shake,Math.min(1.8,s*.12));const k=Math.min(4.5,s*.32);if(ax==='y'){sm.w.x+=Math.sin(last)*k*.5;sm.w.z+=Math.cos(last)*k*.5}else{const l=tp.set(ax==='x'?0:v,0,ax==='x'?-v:0).normalize().applyQuaternion(tq.copy(q).invert());sm.w.addScaledVector(l,k)}}
  if(floor){sm.gnd=.15;sm.v.x*=Math.exp(-dt*7);sm.v.z*=Math.exp(-dt*7);if(up.y>.35){tq.setFromEuler(eu.set(0,sm.yaw,0));q.slerp(tq,1-Math.exp(-dt*9));sm.w.multiplyScalar(Math.exp(-dt*10))}else sm.w.multiplyScalar(Math.exp(-dt*6))}};
 {const p=sm.p,O=[WIN.x-1.35,WIN.y0+.55,WIN.y1-.6],lim=(ax,a0,b0)=>{if(p[ax]<a0)hit(ax,a0,ax==='y');else if(p[ax]>b0)hit(ax,b0)},gap=Math.abs(p.x)<O[0]&&p.y>O[1]&&p.y<O[2];
  if(sm.at==='room'){lim('x',2-RW,RW-2);lim('y',-11.45,RC-2.2);if(p.z<-4.2){if(gap)sm.at='gap';else hit('z',-4.2)}else if(p.z>RD-1.5)hit('z',RD-1.5)}
  else if(sm.at==='gap'){lim('x',-O[0],O[0]);lim('y',O[1],O[2]);if(p.z>-4.2)sm.at='room';else if(p.z<-7.5)sm.at='out'}
  else{const H=inHouse(p.x,p.y,p.z,1);if(H){if(gap&&pp.z<=-7.4)sm.at='gap';else{const d=[p.x+H.x,H.x-p.x,p.z-H.z0,H.z1-p.z,(H.y-p.y)*.9],m=d.indexOf(Math.min(...d));if(m===4)hit('y',H.y,true);else if(m<2)hit('x',m?H.x:-H.x);else hit('z',m===2?H.z0:H.z1)}}const SL=sea.y+.4,gy=ground(p.x,p.z)+.5;if(sm.at==='out'&&p.y<Math.max(gy,SL)){if(gy>SL)hit('y',gy,true);else{hit('y',SL,true);if(!sm.wet){sm.wet=true;fly.text('掉進海裡了，按「重新起飛」')}}}
   const far=(ax,a0,b0,k)=>{const o=p[ax]<a0?p[ax]-a0:p[ax]>b0?p[ax]-b0:0;sm.v[ax]-=o*k*dt};far('x',-800,800,.05);far('z',-840,760,.05);far('y',-999,230,.08)}}
 for(const b of sm.boxes){const p=sm.p;if(p.x>b[0]&&p.x<b[1]&&p.y>b[2]&&p.y<b[3]&&p.z>b[4]&&p.z<b[5]){const d=[p.x-b[0],b[1]-p.x,p.y-b[2],b[3]-p.y,p.z-b[4],b[5]-p.z],m=d.indexOf(Math.min(...d));hit('xyz'[m>>1],b[m],m===3)}}
 {const g=fly.cross(pp,sm.p);if(g){const n=g.n,a=sm.v.x*n[0]+sm.v.z*n[1];sm.p.copy(pp);sm.v.x-=a*1.4*n[0];sm.v.z-=a*1.4*n[1];sm.v.multiplyScalar(.7);shake=Math.max(shake,Math.min(1.8,Math.abs(a)*.12));sm.w.x+=Math.min(4,Math.abs(a)*.3)}}
 const over=sm.gnd>0&&up.y<.35,was=sm.flip>.6;sm.flip=over?sm.flip+dt:0;if((sm.flip>.6)!==was&&!sm.wet){if(over)fly.text('翻過來了，按「重新起飛」');else fly.text()}}
// 戶外的移動速度倍率；房子（含斜屋頂）的範圍
const OUT=2.9,inHouse=(x,y,z,e)=>{const H=HOUSE,zm=(H.z0+H.z1)/2,X=H.A+e,r=H.h0+(H.h1-H.h0)*Math.max(0,1-Math.abs(z-zm)/((H.z1-H.z0)/2+5))+1.2+e;return Math.abs(x)<X&&z>H.z0&&z<H.z1+e&&y<r?{x:X,y:r,z0:H.z0,z1:H.z1+e}:null};
// 追尾鏡頭碰到戰車或碉堡就抬高，不鑽進去
const dodge=(x,y,z)=>{for(const b of sea.boxes)if(x>b[0]-1.5&&x<b[1]+1.5&&z>b[4]-1.5&&z<b[5]+1.5&&y>b[2]&&y<b[3]+1.2)y=b[3]+1.2;return y};
function simTick(dt){const o={t:0,y:stk.l[0],p:stk.r[1],r:stk.r[0],m:stk.r[1],s:stk.r[0],a:stk.l[1],th:null},g=drone.g,km=sm.acro?KEY:EASY;for(const k of keys)if(km[k])o[km[k][0]]+=km[k][1];pad(o);if(!!o.rc!==sm.rc){sm.rc=!!o.rc;stick0()}help();const i=sm.i,S0=v0(START);
 {const on=ptr.in&&ptr.mouse&&!fly.hold&&!fly.done&&sm.in>=1,z=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.06)/.94,e=1-Math.exp(-dt*10),mx=on?z(ptr.x/innerWidth*2-1):0,my=on?z(1-ptr.y/innerHeight*2):0;sm.ax+=(Math.sign(mx)*Math.abs(mx)**1.35-sm.ax)*e;sm.ap+=(clampN(my*.85,-.75,.75)-sm.ap)*e}
 for(const k of['y','p','r','m','s','a'])i[k]=(i[k]||0)+(clampN(o[k],-1,1)-(i[k]||0))*(1-Math.exp(-dt*(sm.acro?22:14)));
 // 油門：畫面搖桿停在哪就是多少；鍵盤放開會回到剛好撐住水平機身的油門，傾斜時仍會掉高度
 const want=o.th!==null?o.th:o.t?clampN(HOV+o.t*(o.t>0?.36:.3),0,1):(stk.l[1]+1)/2;
 if(sm.in<1){sm.in=Math.min(1,sm.in+dt/1.5);const e=ease(sm.in);sm.p.lerpVectors(sm.from,S0,e);sm.p.y+=Math.sin(e*Math.PI)*1.6;sm.yaw=sm.y0+(Math.PI-sm.y0)*e;sm.v.set(0,0,0);sm.w.set(0,0,0);sm.th=HOV;sm.q.setFromEuler(eu.set(0,sm.yaw,0))}
 else if(fly.hold){sm.p.copy(S0);sm.p.y+=Math.sin(last*.003)*.12;sm.v.set(0,0,0);sm.w.set(0,0,0);sm.th=HOV;sm.yaw=Math.PI;sm.q.setFromEuler(eu.set(Math.sin(last*.0021)*.04,Math.PI,Math.sin(last*.0027)*.05))}
 else{sm.th+=((fly.done?HOV:want)-sm.th)*(1-Math.exp(-dt*11));if(fly.done){i.y=i.p=i.r=i.m=i.s=i.a=0;sm.v.multiplyScalar(Math.exp(-dt*1.5))}for(let n=0;n<3;n++)simStep(dt/3,i)}
 g.position.copy(sm.p);g.quaternion.copy(sm.q);g.visible=!sm.fpv||sm.in<1;
 sm.wash-=dt;if(sm.wash<0&&sm.th>.2&&sm.p.y>-.2&&sm.p.y<3&&Math.abs(sm.p.x)<TB.x&&sm.p.z>TB.z0&&sm.p.z<TB.z1){poke(sm.p.x,sm.p.z,(.1+.05*(3-sm.p.y))*Math.min(1.5,sm.th/HOV),g);sm.wash=.55}
 const s=Math.sin(sm.yaw),c=Math.cos(sm.yaw);if(sm.fpv&&sm.in>=1){cam.position.set(0,.72,1.15).applyQuaternion(sm.q).add(sm.p);cam.quaternion.copy(sm.q).multiply(YUP).multiply(CTILT)}
 else{{const D=6.6+1.6*(sm.k-1)/(OUT-1);let x=sm.p.x-s*D,y=sm.p.y+2.6-(real()?0:Math.sin(sm.ap)*1.6),z=sm.p.z-c*D;const X=WIN.x-1,mid=()=>{x=clampN(x,-X,X);y=clampN(y,.4,WIN.y1-1)};if(sm.at==='room'){x=clampN(x,1.5-RW,RW-1.5);y=clampN(y,-10.4,RC-2);z=clampN(z,-4.2,RD-1)}else if(sm.at==='gap')mid();else{const H=inHouse(x,y,z,2);if(H){if(sm.p.z<-7&&Math.abs(sm.p.x)<X+1&&sm.p.y>-1&&sm.p.y<WIN.y1)mid();else if(sm.p.z<=-7)z=-9.5;else y=H.y}if(!H||z<-9)y=Math.max(y,ground(x,z)+1.4,sea.y+1.4);y=dodge(x,y,z)}tp.set(x,y,z)}sm.c.lerp(tp,1-Math.exp(-dt*(sm.in<1?3:sm.at==='out'?9:6)));if(sm.at==='out')sm.c.y=dodge(sm.c.x,sm.c.y,sm.c.z);cam.position.copy(sm.c);mx4.lookAt(sm.c,tp.set(sm.p.x+s*2.6,sm.p.y+.7+(real()?0:Math.sin(sm.ap)*2.4),sm.p.z+c*2.6),UP);cam.quaternion.setFromRotationMatrix(mx4)}
 {const e=!real(),L=e?[clampN(i.y+sm.ax,-1,1),clampN(i.a+Math.sin(sm.ap)*Math.abs(i.m),-1,1)]:[i.y,sm.th*2-1],Q=e?[i.s,i.m]:[i.r,i.p];drone.sticks[0].rotation.set(-L[1]*.42,0,-L[0]*.42);drone.sticks[1].rotation.set(-Q[1]*.42,0,-Q[0]*.42)}endCam(dt,2*Math.atan(Math.min(1.05,sm.fpv?Math.max(.76,.5/cam.aspect):Math.max(.52,.4/cam.aspect)))*180/Math.PI);holdRC();osd(dt);fly.tick(dt,sm,cam)}
// 遙控器拿在畫面中下方，搖桿跟著操作動；觸控時真的可以推它的搖桿
function holdRC(){const g=drone.rc,t=Math.tan(cam.fov*Math.PI/360),tch=!ptr.mouse&&touch,w=tch?Math.min(innerWidth*.97,430):clampN(innerHeight*.37,210,340),d=2.42/(w/innerWidth*2*t*cam.aspect),hp=w*.72,e=ease(sm.in),y=-1+2*(hp*(tch?.56:.4)-hp*1.1*(1-e))/innerHeight;
 g.position.set(0,y*t*d,-d).applyQuaternion(cam.quaternion).add(cam.position);g.quaternion.copy(cam.quaternion).multiply(tq.setFromEuler(eu.set(1.13,0,0)));g.updateMatrixWorld(true);
 if(tch){const q=[Math.round(w),innerWidth,innerHeight].join();if(sm.sq!==q&&sm.in>=1){sm.sq=q;document.querySelectorAll('.stick').forEach((s,i)=>{drone.sticks[i].getWorldPosition(v3).project(cam);s.style.left=Math.round((v3.x+1)/2*innerWidth-75)+'px';s.style.top=Math.round((1-v3.y)/2*innerHeight-75)+'px'})}}simEl.classList.toggle('mouse',!tch)}
// 戴上或拿下圖傳眼鏡：眼鏡靠近、全黑、雜訊、出現機上畫面
const gog=$('#gog'),osdEl=$('#osd');let gogT=0;
function goggles(on,now){clearTimeout(gogT);sm.want=on;$('#view').setAttribute('aria-pressed',on);$('#view').textContent=on?'拿下眼鏡':'戴上眼鏡';const put=()=>{sm.fpv=on;U.nz.value=on?1:0;osdEl.hidden=!on;simEl.classList.toggle('fpv',on)};if(now||RM){gog.className='';put();return}if(on===sm.fpv){gog.className='';return}gog.className='on';gogT=setTimeout(()=>{put();gog.className=on?'worn':'off';gogT=setTimeout(()=>gog.className='',650)},620)}
function osd(dt){U.fp.value=sm.fpv?1:0;U.nz.value=Math.max(0,U.nz.value-dt*1.5);U.tm.value=last*.001;U.rcI.value=drone.rc.userData.id*8/255;sm.air=(sm.air||0)+dt;if(!sm.fpv)return;sm.ot=(sm.ot||0)-dt;if(sm.ot>0)return;sm.ot=.12;
 const m=.065,sp=sm.v.length()*sm.k*m*3.6,al=sm.p.y+11.5,hx=START[0]-sm.p.x,hz=START[2]-sm.p.z,di=Math.hypot(hx,hz)*m,a=Math.atan2(hx,hz)-sm.yaw,ar='↑↖←↙↓↘→↗'[((Math.round(a/(Math.PI/4))%8)+8)%8],v=Math.max(13.8,16.7-sm.air*.006-sm.th*.35),n=sm.air|0,q=(k,t)=>osdEl.querySelector(k).textContent=t;
 q('.b',`${v.toFixed(1)}V`);q('.t',`${String(n/60|0).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`);q('.m',sm.acro?'手動':sm.rc?'自穩':'輕鬆飛');q('.h',`${Math.max(0,al*m).toFixed(1)} 公尺`);q('.s',`${Math.round(sp)} km/h`);q('.d',`${ar} 起飛點 ${Math.round(di)} 公尺`)}
const swap=k=>{for(const m of meshes)m.material=k==='lit'?lit:m.userData[k]};
const sunAt=o=>{const p=sm.p,c=sun.shadow.camera,w=o?110:17;if(o)sun.target.position.set(Math.round(p.x),ground(p.x,p.z),Math.round(p.z));else sun.target.position.set(0,0,0);sun.position.copy(sky.dir).multiplyScalar(o?190:28).add(sun.target.position);sun.target.updateMatrixWorld();if(c.right!==w){Object.assign(c,{left:-w,right:w,top:o?w:15,bottom:o?-w:-13,far:o?460:70});c.updateProjectionMatrix()}};
const shoot=(t,k,c)=>{swap(k);R.setClearColor(c);R.setRenderTarget(t);R.render(S,cam);if(mode==='sim'){R.autoClear=false;R.clearDepth();cam.layers.set(1);R.render(S,cam);cam.layers.set(0);R.autoClear=true}};
function draw(){sea.tick(last);sunAt(mode==='sim'&&sm.at==='out');if(mode!=='sim')U.fp.value=0;R.shadowMap.needsUpdate=true;shoot(B,'lit',0xff0000);shoot(A,'alb',0xd5e2d6);shoot(C,'id',0);R.setRenderTarget(null);R.render(PS,PC)}
// ---------- 互動 ----------
const ray=new T.Raycaster(),nd=new T.Vector2(9,9),flat=new T.Plane(new T.Vector3(0,1,0),0),hi=new T.Plane(new T.Vector3(0,1,0),-.5),ptr={x:0,y:0,in:false,mouse:!touch};let act=null,held=null,hov=null,over='',hint=touch;
const flip=$('#flip'),setOpen=o=>{f.open=o;if(!o)setEgg(false);flip.textContent=o?'蓋回桌角':'掀開桌角'};
flip.onclick=()=>{hint=false;if(f.open)setOpen(false);else{setOpen(true);f.gx=f.cx-5.75;f.gz=f.cz-7.55;look.tx=touch?.75:.8;look.ty=touch?-.7:-.6}};
const card=document.getElementById("egg"),setEgg=o=>{if(!!egg.go===o)return;egg.go=o?1:0;clearTimeout(egg.timer);if(o){const u=egg.root.userData;egg.t=RM?-1:0;for(const b of egg.bits){const a=Math.random()*6.283,s=1+Math.random()*3.2;b.m.position.set(u.x,.2,u.z-.6);b.v=[Math.cos(a)*s,6+Math.random()*5,Math.sin(a)*s];b.m.rotation.set(Math.random()*6,Math.random()*6,0)}egg.timer=setTimeout(()=>card.showModal(),RM?0:1300)}else if(card.open)card.close()};card.onclose=()=>setEgg(false);card.onclick=e=>{if(e.target===card)card.close()};
const poke=(x,z,p,by)=>{if(RM||foldAt(x,z)>0)return;rips.push({x,z,t:0,p,by,hit:new Set()});if(rips.length>5)rips.shift()};
const aim=()=>{nd.set(ptr.x/(W*px)*2-1,1-ptr.y/(H*px)*2);ray.setFromCamera(nd,cam)};
const pick=()=>{for(const h of ray.intersectObjects(roots,true)){const o=h.object.userData.root;if(!o.userData.under||foldAt(h.point.x,h.point.z)>FR)return o}return null};
const atTag=()=>ray.ray.distanceToPoint(tip)<.8||(!f.open&&ray.ray.distanceToPoint(corner)<1.1);
const onCloth=()=>ray.ray.intersectPlane(flat,v3)&&Math.abs(v3.x)<TB.x&&v3.z>TB.z0&&v3.z<TB.z1&&foldAt(v3.x,v3.z)<=0;
const gaze=e=>{if(e.pointerType==='mouse'&&!RM&&!lean&&mode==='desk'){look.tx=Math.max(-1,Math.min(1,e.clientX/innerWidth*2-1));look.ty=Math.max(-1,Math.min(1,1-e.clientY/innerHeight*2))}};
cv.onpointerdown=e=>{ptr.mouse=e.pointerType==='mouse';if(mode==='sim')touch=!ptr.mouse;if(mode==='chess'){ptr.x=e.clientX;ptr.y=e.clientY;aim();chess.tap(ray);return}if(leanTo||mode!=='desk')return;touch=e.pointerType!=='mouse';ptr.x=e.clientX;ptr.y=e.clientY;ptr.in=true;aim();const tg=atTag(),o=tg?null:pick();cv.setPointerCapture(e.pointerId);act={sx:e.clientX,sy:e.clientY,lx:look.tx,ly:look.ty,mv:false,k:'look'};
 if(tg){act.k='flap'}else if(o){held=o;hov=o;act.k=o===lap.g?'lap':o===lamp.g?'lamp':o===chess.g?'seat':'obj';if(act.k==='lamp'){const r=ray.ray,k=(lamp.at.z-r.origin.z)/Math.min(-.05,r.direction.z);act.dx=lamp.at.x-r.origin.x-r.direction.x*k;act.dy=lamp.at.y-r.origin.y-r.direction.y*k}else{ray.ray.intersectPlane(hi,v3);act.dx=o.userData.x-v3.x;act.dz=o.userData.z-v3.z}}else if(ray.ray.intersectPlane(flat,v3)&&onFlap(v3.x,v3.z))act.k='flap';else if(onCloth()){act.k='cloth';act.x=v3.x;act.z=v3.z}
 if(act.k==='flap'){ray.ray.intersectPlane(flat,v3);act.px=v3.x;act.pz=v3.z;act.fx=f.x;act.fz=f.z}if(act.k!=='look')cv.classList.add('hold')};
cv.onpointermove=e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.in=true;ptr.mouse=e.pointerType==='mouse';if(mode==='chess'){if(e.pointerType==='mouse'){aim();cv.classList.toggle('over',chess.can(ray))}return}gaze(e);if(!act)return;const mx=e.clientX-act.sx,my=e.clientY-act.sy;if(!act.mv&&Math.hypot(mx,my)>5){act.mv=true;if(act.k==='cloth'){wr.length>2&&wr.shift();wr.push(act.r={x:act.x,z:act.z,dx:0,dz:0,ux:1,uz:0,m:0,a:1,t:0,live:true})}}
 if(act.mv&&act.k==='look'&&!act.tn)act.tn=chair.goal;if(act.mv&&act.k==='look'&&!(touch||RM)&&!chair.move)chair.goal=act.tn+mx/innerWidth*3.4;
 if(act.mv&&(touch||RM)&&(act.k==='look'||act.k==='lap'||act.k==='seat'||act.k==='cloth')){const g=act.k==='cloth'?70:0,cut=v=>Math.sign(v)*Math.max(0,Math.abs(v)-g),n=v=>Math.max(-1,Math.min(1,v));const w=act.lx-cut(mx)/innerWidth*1.7;look.tx=n(w);if(act.k==='look'&&!chair.move)chair.goal=(act.tn||0)-(w-look.tx)*.8;look.ty=n(act.ly+cut(my)/innerHeight*1.7)}};
cv.onpointerup=cv.onpointercancel=()=>{if(!act)return;const u=held&&held.userData;if(act.k==='flap'){if(act.mv)setOpen(Math.hypot(f.cx-f.gx,f.cz-f.gz)>5);else flip.click()}else if(act.r){act.r.live=false;act.r.ex=act.r.dx*.38;act.r.ez=act.r.dz*.38}else if(!act.mv){if(act.k==='lap')setLean(true);else if(act.k==='cloth')poke(act.x,act.z,.42);else if(held){if(u.under){u.vy=2;setEgg(!egg.go)}else if(held===drone.g){if(drone.h<.4)startPass()}else if(held===drone.rc)startSim();else if(held===chess.g)sit(true);else if(held===lamp.g)lamp.set(!lamp.on);else u.vy=3.6}}act=null;held=null;cv.classList.remove('hold')};
cv.onpointerleave=()=>{ptr.in=false};
// 東西留在桌上，不穿過筆電，也不會疊在一起
function keep(u){const r=u.rad*.82,hx=LX+r,hz=LD+r;u.x=Math.max(-TB.x+r,Math.min(TB.x-r,u.x));u.z=Math.max(TB.z0+r,Math.min(TB.z1-r*.8,u.z));const ax=Math.abs(u.x),az=u.z-LZ;if(ax<hx&&Math.abs(az)<hz){if(az>0&&hz-az<hx-ax)u.z=LZ+hz;else u.x=(u.x<0?-1:1)*hx}const lx=u.x-LB[0],lz=u.z-LB[1],ld=Math.hypot(lx,lz)||.01,lr=r+.35;if(ld<lr){u.x+=lx/ld*(lr-ld);u.z+=lz/ld*(lr-ld)}}
const loose=()=>roots.filter(g=>!g.userData.fix&&!g.userData.under);
function part(){const L=loose();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i].userData,b=L[j].userData,dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,o=(a.rad+b.rad)*.86-d;if(o>0){const w=L[i]===held?1:L[j]===held?0:.5,k=o/d*.35;b.x+=dx*k*w;b.z+=dz*k*w;a.x-=dx*k*(1-w);a.z-=dz*k*(1-w);keep(a);keep(b)}}}
// ---------- 棋局 ----------
const chEl=$('#chess');
// 坐著椅子滑到棋盤前，快到的時候順勢低頭看棋盤；離開時再滑回筆電
function sit(on){hint=false;hov=null;if(on){seatPose();if(chair.spot.id!=='chess'||mode!=='chess'){look.tx=look.ty=0;chair.go(spot('chess'))}mode='chess'}else{mode='desk';chair.go(spot('desk'))}cv.classList.remove('over','cloth');document.body.classList.toggle('away',on);$('.ctl').inert=on;chEl.classList.toggle('on',on);chEl.inert=!on;$(on?'#chBack':'#open').focus({preventScroll:true,focusVisible:false})}
$('#chBack').onclick=()=>sit(false);
// ---------- 筆電虛擬桌面 ----------
const os=$('#os'),wins=$('#wins'),nav=$('.icons');let zTop=1,osOn=false,from=null;
nav.innerHTML=APPS.map(a=>`<button data-a="${a.id}"><img src="${a.icon}" alt="">${a.name}</button>`).join('');
const VIEW={web:()=>'<div class="soon">網站準備中</div>',film:()=>'<div class="soon">影片準備中</div>',show:()=>'<div class="soon">展演準備中</div>',me:()=>`<h3>${esc(SITE.name)}</h3>${SITE.motto?`<p class="mo">${esc(SITE.motto)}</p>`:''}<p>${esc(SITE.intro)}</p>${(SITE.about||[]).map(b=>`<h4>${esc(b.title)}</h4>${b.rows?`<dl>${b.rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>`:`<p>${esc(b.text)}</p>`}`).join('')}${(SITE.contacts||[]).map(c=>`<p>${esc(c.name)}：<a href="${href(c.link)}" target="_blank" rel="noopener">${esc(c.text)}</a></p>`).join('')}`};
function openApp(id){const a=APPS.find(q=>q.id===id);let w=wins.querySelector(`[data-id=${id}]`);if(!w){w=document.createElement('section');w.className='win'+(a.small?' small':a.full?' full':'');w.dataset.id=id;w.setAttribute('aria-label',a.name);w.innerHTML=`<header><h2>${a.name}</h2><button aria-label="關閉${a.name}">×</button></header><div class="body" tabindex="0">${VIEW[id]()}</div>`;wins.append(w);if(id==='web'&&WORKS.length)w.app=browser(w.querySelector('.body'),WORKS);if(id==='show'&&SHOWS.length)w.app=tickets(w.querySelector('.body'),SHOWS);if(id==='film'&&VIDS.length)w.app=editor(w.querySelector('.body'),VIDS.map(v=>({...v,id:yid(v.youtube)})),SITE.tracks);w.querySelector('header button').onclick=()=>{w.app&&w.app.destroy();w.remove();nav.querySelector(`[data-a=${id}]`).focus()};
  const h=w.querySelector('header');h.onpointerdown=e=>{if(e.target.closest('button')||a.full||os.clientWidth<=640)return;h.setPointerCapture(e.pointerId);const x=w.offsetLeft-e.clientX,y=w.offsetTop-e.clientY;h.onpointermove=m=>{w.style.left=Math.max(80-w.offsetWidth,Math.min(os.clientWidth-80,m.clientX+x))+'px';w.style.top=Math.max(0,Math.min(os.clientHeight-100,m.clientY+y))+'px'};h.onpointerup=h.onpointercancel=()=>h.onpointermove=null};w.addEventListener('pointerdown',()=>w.style.zIndex=++zTop)}
 w.style.zIndex=++zTop;w.querySelector('.body').focus({preventScroll:true,focusVisible:false})}
nav.onclick=e=>{const b=e.target.closest('button');b&&openApp(b.dataset.a)};
const clock=()=>$('#clk').textContent=new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false});clock();setInterval(clock,15000);
function fit(){if(innerWidth<=700){os.style.cssText='inset:0';return}const c=[[-2.5,0,-1.425],[2.5,0,1.425]].map(p=>{const v=v0(p).applyMatrix4(lap.scr.matrixWorld).project(cam);return[(v.x+1)/2*W*px,(1-v.y)/2*H*px]});if(c[1][1]-c[0][1]<500){os.style.cssText='inset:0';return}os.style.cssText=`left:${Math.round(c[0][0])}px;top:${Math.round(c[0][1])}px;width:${Math.round(c[1][0]-c[0][0])}px;height:${Math.round(c[1][1]-c[0][1])}px`}
function setLean(o){if(o&&chair.spot.id!=='desk')return roll('desk',()=>setLean(true));if(o){from=document.activeElement;hint=false;hov=null}else{showOS(false);for(const w of wins.children)w.app&&w.app.pause()}leanTo=o?1:0;document.body.classList.toggle('away',o);$('.ctl').inert=o}
function showOS(o){if(osOn===o)return;osOn=o;if(o)fit();os.classList.toggle('on',o);os.inert=!o;if(o)nav.querySelector('button').focus({preventScroll:true,focusVisible:false});else{(from&&from!==document.body?from:$('#open')).focus({preventScroll:true,focusVisible:false})}}
$('#open').onclick=()=>setLean(true);$('#back').onclick=()=>setLean(false);
addEventListener('keydown',e=>{if(mode==='desk'&&!leanTo&&!chair.move&&/^Arrow(Left|Right)$/.test(e.key)&&!e.target.closest('input,select')){chair.goal+=e.key==='ArrowLeft'?.45:-.45;e.preventDefault()}if(e.key!=='Escape')return;if(mode==='sim')return stopSim();if(mode==='chess')return sit(false);if(mode==='film')return $('#filmBack').click();if(!leanTo)return;const w=[...wins.children].sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];if(w)w.querySelector('header button').click();else setLean(false)});
if(touch)$('#tip').textContent='滑動畫面可以左右看，右邊有一盤棋。';
// ---------- 每一格 ----------
let last=performance.now(),slowN=0,slowT=0;S.traverse(o=>{if(o.isLight)o.layers.enable(1)});
// 連續兩秒低於每秒 26 格就把畫素放大一級
const slow=()=>{const n=performance.now(),d=n-slowT;slowT=n;if(d>120||document.hidden)return;slowN=d>38?slowN+d:Math.max(0,slowN-d*2);if(slowN>2000&&px<2){slowN=0;kpx++;px=kpx/dpr();size()}};
function tick(now){requestAnimationFrame(tick);const dt=Math.max(0,Math.min(.033,(now-last)/1000));last=now;
 if(lean!==leanTo){lean=RM?leanTo:Math.max(0,Math.min(1,lean+(leanTo?1:-1)*dt/.85));dirtyView=3}
 if(lean===1&&leanTo&&!osOn){place();showOS(true)}
 if((osOn&&dirtyView<=0)||mode==='film')return;dirtyView--;sky.tick(dt,now);egg.root.visible=Math.hypot(f.cx-f.x,f.cz-f.z)>.6;slow();
 {const e=RM?1:1-Math.exp(-dt*5);look.x+=(look.tx-look.x)*e;look.y+=(look.ty-look.y)*e}chair.tick(dt);{const on=mode==='chess'&&chair.u>.45;seatK=RM?+on:Math.max(0,Math.min(1,seatK+(on?dt/.95:-dt/.6)))}if(mode!=='sim'){place();if(mode==='pass')passTick(dt);endCam(dt,fov0+(seatFov-fov0)*ease(seatK))}chess.tick(dt);if(lamp.at.distanceToSquared(lamp.goal)>1e-5){lamp.at.lerp(lamp.goal,RM?1:1-Math.exp(-dt*14));lamp.pose()}
 if(ptr.in&&!lean&&mode==='desk'){aim();if(act&&act.mv){
   if(act.k==='flap'&&ray.ray.intersectPlane(flat,v3)){let vx=Math.max(0,f.cx-act.fx-(v3.x-act.px)*1.9),vz=Math.max(0,f.cz-act.fz-(v3.z-act.pz)*1.9);vz=Math.max(vz,vx*1.2);vx=Math.max(vx,vz*.5);const L=Math.hypot(vx,vz)||.001,m=L>MAXF?(MAXF+.35*Math.tanh((L-MAXF)/2))/L:1;f.gx=f.cx-vx*m;f.gz=f.cz-vz*m;hint=false}
   else if(act.k==='lamp')lamp.drag(ray.ray,act.dx,act.dy);
   else if(act.k==='obj'&&ray.ray.intersectPlane(hi,v3)){const u=held.userData;if(u.under){u.x=TB.x-1.75;u.z=TB.z1-1}else{u.x=v3.x+act.dx;u.z=v3.z+act.dz;keep(u)}}
   else if(act.r&&ray.ray.intersectPlane(flat,v3)){const r=act.r,vx=v3.x-r.x,vz=v3.z-r.z,L=Math.hypot(vx,vz)||.001,m=PULL*Math.tanh(L/PULL)/L,k=1-Math.exp(-dt*16);r.dx+=(vx*m-r.dx)*k;r.dz+=(vz*m-r.dz)*k}}
  else if(!act&&!touch){const t=atTag();hov=t?null:pick();over=t?'tag':hov?'obj':onCloth()?'cloth':'';cv.classList.toggle('over',over==='obj');cv.classList.toggle('cloth',over==='cloth'||over==='tag')}}
 else if(!act){hov=null;over=''}
 for(let i=wr.length;i--;){const r=wr[i];if(!r.live){r.t+=dt;const k=1-Math.exp(-dt*7);if(r.t<1.4){r.dx+=(r.ex-r.dx)*k;r.dz+=(r.ez-r.dz)*k;f.dirty=true}else if(r.t>9){r.a-=dt/3;r.dx*=1-dt*.9;r.dz*=1-dt*.9;f.dirty=true;if(r.a<=0){wr.splice(i,1);continue}}}else f.dirty=true;const L=Math.hypot(r.dx,r.dz);if(r.live&&L>.02){r.ux=r.dx/L;r.uz=r.dz/L;r.m=L}}
 if(!f.open&&!(act&&act.k==='flap')){f.gx=f.x0;f.gz=f.z0}
 {const g=act&&act.k==='flap',q=RM?1:1-Math.exp(-dt*(g?18:6)),dx=(f.gx-f.x)*q,dz=(f.gz-f.z)*q,dl=((g?.9:.25)-f.lift)*q;if(Math.abs(dx)+Math.abs(dz)+Math.abs(dl)>1e-4){f.x+=dx;f.z+=dz;f.lift+=dl;f.dirty=true}}
 for(let i=rips.length;i--;){const r=rips[i];r.t+=dt;f.dirty=true;for(const g of loose()){const u=g.userData,d=Math.hypot(u.x-r.x,u.z-r.z);if(g!==r.by&&g!==held&&!r.hit.has(g)&&d<7*r.t){r.hit.add(g);const v=r.p*5*Math.exp(-d/3.6);if(v>.5&&u.y<=0)u.vy=v}}if(r.t>2.6)rips.splice(i,1)}
 if(f.dirty)drape();part();
 {egg.v+=(egg.go-egg.v)*(RM?1:1-Math.exp(-dt*6));const q=egg.v,o=sst(0,.55,q),s=sst(.45,1,q);egg.flap.rotation.x=-2.95*o;egg.letter.visible=s>.01;egg.letter.position.set(0,.02+1.9*s,-.5*s);egg.letter.rotation.x=.75*s;egg.conf.visible=egg.t>=0;if(egg.t>=0){egg.t+=dt;for(const b of egg.bits){const p=b.m.position;if(p.y<=.03&&b.v[1]<0){p.y=.03;b.m.rotation.x=b.m.rotation.z=0;continue}b.v[1]-=13*dt;b.v[0]*=.992;b.v[2]*=.992;p.x+=b.v[0]*dt;p.y+=b.v[1]*dt;p.z+=b.v[2]*dt;b.m.rotation.x+=dt*7;b.m.rotation.z+=dt*5}if(!egg.go&&egg.v<.05)egg.t=-1}}
 {const on=drone.t>0;drone.t=Math.max(0,drone.t-dt);drone.s+=((on||drone.h>.08?26:0)-drone.s)*(1-Math.exp(-dt*(on?5:3)));drone.h+=((on&&drone.s>14?2.7:0)-drone.h)*(1-Math.exp(-dt*2.2));if(!on&&drone.h<.01)drone.h=0;drone.sticks.forEach((q,i)=>{const w=Math.min(1,drone.h);q.rotation.x=(i?Math.sin(now*.0021)*.4:-.35*(on?1:-.5))*w;q.rotation.z=Math.sin(now*.0027+i)*.4*w});for(const q of drone.leds){q.intensity=.8+drone.h*1.5;q.distance=2+drone.h}for(const q of drone.props)q.p.rotation.y+=q.d*drone.s*dt}
 if(mode==='sim')simTick(dt);
 for(const g of roots){const u=g.userData;if(u.fix||(g===drone.g&&mode!=='desk'&&mode!=='chess')||(g===drone.rc&&mode==='sim'))continue;const X=g.position.x-(u.ox||0),Z=g.position.z-(u.oz||0),k=1-Math.exp(-dt*16);let nx=X+(u.x-X)*k,nz=Z+(u.z-Z)*k;const vx=(nx-X)/Math.max(dt,.001),vz=(nz-Z)/Math.max(dt,.001);
  if(g===held&&act.mv&&!u.under){u.y+=(.75-u.y)*k;u.vy=0}else if(u.y>0||u.vy){u.vy-=34*dt;u.y+=u.vy*dt;if(u.y<=0){if(u.vy<-5&&!u.under)poke(u.x,u.z,.14,g);u.y=0;u.vy=Math.abs(u.vy)>2.2?-u.vy*.32:0}}
  const cl=a=>Math.max(-.34,Math.min(.34,a));u.tx+=(cl(vz*.03)*(u.y>.05)-u.tx)*k;u.tz+=(cl(-vx*.03)*(u.y>.05)-u.tz)*k;let sl=0,h=0;u.ox=u.oz=0;
  if(u.under)u.rd=-.035;else{const go=ride(nx,nz,u.rad);u.rd+=(go-u.rd)*(1-Math.exp(-dt*22));for(const[a,b]of[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]]){field(nx+a*u.rad,nz+b*u.rad);if(!a&&!b){u.ox=fx;u.oz=fz}h=Math.max(h,fh*.8+(rips.length?rip(nx+a*u.rad,nz+b*u.rad):0))}sl=Math.max(-.22,Math.min(.22,(ride(nx+f.nx*.6,nz+f.nz*.6,u.rad)-ride(nx-f.nx*.6,nz-f.nz*.6,u.rad))*.3))}
  u.sl+=(sl-u.sl)*k;u.sf=(u.sf||0)+(h-(u.sf||0))*(1-Math.exp(-dt*14));g.position.set(nx+u.ox,u.y+u.rd+u.sf,nz+u.oz);g.rotation.set(u.tx-u.sl*f.nz,u.ry,u.tz+u.sl*f.nx,'YXZ');
  if(g===drone.g&&drone.h>0){const q=Math.min(1,drone.h/2);g.position.y+=drone.h+Math.sin(now*.003)*.14*q;g.rotation.x+=Math.sin(now*.0021)*.13*q;g.rotation.z+=Math.sin(now*.0027+1)*.15*q;g.rotation.y+=Math.sin(now*.0013)*.35*q}}
 sway.visible=sky.dir.z>.2&&mode!=='sim';if(!RM)sway.children.forEach((b,i)=>{b.rotation.z=Math.sin(now*.0007+i)*.1;b.position.y=b.userData.y+Math.sin(now*.0005+i*2)*.2});
 draw();
 const fly=hov===drone.g&&drone.h>.3,show=mode==='desk'&&!lean&&!(act&&act.mv)&&((hov&&!fly)||(hint&&!hov));
 if(show){const o=hov||lap.g;tag.textContent=hov?hov.userData.name:'點筆電看作品';if(o===lap.g)v3.set(0,3.8,LZ-3);else if(o===lamp.g)v3.copy(lamp.tip);else if(o===chess.g)v3.copy(o.position).setY(1);else v3.copy(o.position).setY(o.position.y+(o.userData.under?.3:1.1));v3.project(cam);if(!hov&&(v3.y>.93||Math.abs(v3.x)>.95)){tag.hidden=true;return}tag.hidden=false;const x=(v3.x+1)/2*W*px,y=(1-v3.y)/2*H*px;tag.style.transform=`translate(${Math.round(Math.max(8,Math.min(innerWidth-tag.offsetWidth-8,x-tag.offsetWidth/2)))}px,${Math.round(Math.max(8,y-44))}px)`}else tag.hidden=true}
addEventListener('resize',()=>{px=kpx/dpr();size();if(mode==='chess')seatPose();if(osOn){place();fit()}});loose().forEach(g=>keep(g.userData));size();requestAnimationFrame(tick);

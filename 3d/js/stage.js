// 사무실 무대: 실사 그림을 도화지 한 장에 겹쳐 그린다. 그림마다 층을 만들면 휴대폰 그림 메모리가 모자라 카드가 깨진다(12/25 고침).
(function(G){'use strict';
const ORDER=['rug','cal','art','store','corner','lamp3','desk','lamp','p_photo','p_pig','pc','p_gold','phone','p_turtle','news','p_mug','p_globe','plant','chair'],RW=1680,RH=1120;
const url=n=>(G.IMG&&G.IMG[n])||('img/'+n),E=G.E,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let el,cam,room,out,ox,vw=0,vh=0,dpr=1,pan=.5,near=0,R=0,pos={x:0,y:0,s:1},mv=null,dirty=0,cur={},seq=0,put=null,view='',mode='',fxc=[0,0,0,0],fx0=null,lamp=null,lampOn=0,drops=[],lastV=0,ready=0,cal={y:'',m:''};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},front=cvs(RW,RH),fc=front.getContext('2d'),back=cvs(840,560),bc=back.getContext('2d'),mon=cvs(2,2);let old=null,fade=1,pcq=null,pcn='',scn=null,scv='';
const pics=new Map(),pic=n=>{if(!pics.has(n)){const i=new Image();i.decoding='async';i.src=url(n);pics.set(n,i.decode().then(()=>i,()=>i.complete&&i.naturalWidth?i:null))}return pics.get(n)};
const mk=(t,c,p=room)=>{const e=document.createElement(t);if(c)e.className=c;p.appendChild(e);return e};
const draw=()=>{if(!dirty){dirty=1;requestAnimationFrame(frame)}};
function goal(){let s=Math.max(vw/RW,vh/RH),x,y;const sp=vw/vh>1.6?1:Math.max(s,vh/RH);s=sp===1?s:sp;
 if(near){const q=near,cx=(q[0][0]+q[1][0])/2,cy=(q[0][1]+q[2][1])/2,W=q[1][0]-q[0][0];s=Math.min(vw/(W*1.5),vh/((q[2][1]-q[0][1])*1.7));x=vw/2-cx*s;y=vh/2-cy*s}
 else{x=-(RW*s-vw)*pan;y=-(RH*s-vh)*.52}return{x,y,s}}
function cams(ease){if(!vw)return;const g=goal();if(ease&&!calm)mv={a:{...pos},b:g,t:performance.now()};else{pos=g;mv=null}cam.style.transform=`translate(${g.x}px,${g.y}px) scale(${g.s})`;draw()}
function size(){if(!out.isConnected)return;vw=el.clientWidth;vh=el.clientHeight;if(!vw||!vh)return;dpr=Math.min(devicePixelRatio||1,vw<700?2.5:2);const w=Math.round(vw*dpr),h=Math.round(vh*dpr);if(out.width!==w||out.height!==h){out.width=w;out.height=h}cams();frame()}
// 네모꼴 자리에 그림 한 장 앉히기(위아래 변의 평균으로 기울기를 맞춘다)
function seat(x,q,w,h){const ax=(q[1][0]-q[0][0]+q[2][0]-q[3][0])/2/w,ay=(q[1][1]-q[0][1]+q[2][1]-q[3][1])/2/w,bx=(q[3][0]-q[0][0]+q[2][0]-q[1][0])/2/h,by=(q[3][1]-q[0][1]+q[2][1]-q[1][1])/2/h,cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;x.transform(ax,ay,bx,by,cx-(ax*w+bx*h)/2,cy-(ay*w+by*h)/2)}
const seen=()=>vw>0&&!document.hidden&&getComputedStyle(el).visibility!=='hidden';
function frame(){dirty=0;if(!vw||!ox||!ready||!out.isConnected)return;const now=performance.now();let more=0;
 if(mv){const k=Math.min(1,(now-mv.t)/650),e=1-Math.pow(1-k,3);for(const c of['x','y','s'])pos[c]=mv.a[c]+(mv.b[c]-mv.a[c])*e;if(k<1)more=1;else mv=null}
 if(fade<1){fade=Math.min(1,(now-fx0.t)/1200);if(fade<1)more=1;else old=null}
 if(put){const k=Math.min(1,(now-put.t)/420);compose(put.n,k);if(k<1)more=1;else put=null}
 const x=ox,k=pos.s*dpr;x.setTransform(1,0,0,1,0,0);x.fillStyle='#2a2f38';x.fillRect(0,0,out.width,out.height);x.setTransform(k,0,0,k,pos.x*dpr,pos.y*dpr);x.imageSmoothingQuality='high';world(x);if(more)draw()}
// 방 안을 그리는 차례(화면과 사진첩이 같이 쓴다)
function world(x){if(scn){x.drawImage(scn,0,0,RW,RH);return}
 if(old){x.drawImage(old,0,0,RW,RH);x.globalAlpha=fade}x.drawImage(back,0,0,RW,RH);x.globalAlpha=1;
 if(drops.length){if(mode.endsWith('rain')){x.strokeStyle='rgba(235,242,250,.45)';x.lineWidth=3.2;x.beginPath();for(const d of drops){x.moveTo(d[0]*4,d[1]*4);x.lineTo(d[0]*4+5,(d[1]-9*d[2])*4)}x.stroke()}else{x.fillStyle='rgba(255,255,255,.85)';for(const d of drops)x.fillRect(d[0]*4,d[1]*4,6.6*d[2],6.6*d[2])}}
 x.drawImage(front,0,0);
 const L=G.LAY[R];x.save();seat(x,L.quads.cal,172,224);x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#5b6068';x.font='700 27px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif';x.fillText(cal.y,86,68);x.fillStyle='#23262c';const t=String(cal.m);x.font='400 88px "Black Han Sans","Malgun Gothic",sans-serif';const a=x.measureText(t).width;x.font='400 34px "Black Han Sans","Malgun Gothic",sans-serif';const b=x.measureText('월').width,l=86-(a+b)/2;x.textAlign='left';x.fillText('월',l+a,158);x.font='400 88px "Black Han Sans","Malgun Gothic",sans-serif';x.fillText(t,l,158);x.restore();
 const c=fx0?fxc.map((v,i)=>fx0.c[i]+(v-fx0.c[i])*fade):fxc;if(c[3]>.004){x.fillStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${c[3]})`;x.fillRect(0,0,RW,RH)}
 if(lamp){const o=fx0?fx0.l+(lampOn-fx0.l)*fade:lampOn;if(o>.01){const g=x.createRadialGradient(lamp[0],lamp[1],0,lamp[0],lamp[1],460);g.addColorStop(0,`rgba(255,206,130,${.55*o})`);g.addColorStop(.456,`rgba(255,190,110,${.16*o})`);g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.fillRect(lamp[0]-460,lamp[1]-460,920,920)}}
 if(pcq){x.save();x.beginPath();pcq.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=mon.bg||'#0c1018';x.fill();x.clip();seat(x,pcq,mon.width,mon.height);x.drawImage(mon,0,0);x.restore()}}
// 일을 쉬거나 은퇴하면 사무실 대신 사는 곳이 보인다
function scene(n){if(n===scv)return;if(scv)pics.delete(scv);scv=n;room.style.display=n?'none':'';if(near)G.STAGE.near(false);if(!n){scn=null;draw();return}pic(n).then(i=>{if(scv===n){scn=i;if(!i)room.style.display='';draw()}})}
function snap(){if(!ready)return'';try{if(!out.isConnected&&G.UI?.S)screen(G.UI.S);const c=cvs(480,320),x=c.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(480/RW,0,0,320/RH,0,0);world(x);return c.toDataURL('image/jpeg',.74)}catch(e){return''}}
// 앞그림(벽, 바닥, 가구) 한 장으로 합치기. n이 있으면 그 물건만 떨어지며 놓인다
function compose(n,k=1){fc.setTransform(1,0,0,1,0,0);fc.clearRect(0,0,RW,RH);for(const slot of['wall','floor',...ORDER]){const c=cur[slot];if(!c||!c.i)continue;const b=c.b,q=slot===n&&k<1;if(q){fc.globalAlpha=Math.min(1,k*2);fc.drawImage(c.i,b[0],b[1]-34*Math.pow(1-k,2),b[2],b[3]);fc.globalAlpha=1}else fc.drawImage(c.i,b[0],b[1],b[2],b[3])}}
function init(){el=document.getElementById('stage');cam=document.getElementById('cam');room=document.getElementById('room');out=document.createElement('canvas');out.id='view';out.setAttribute('aria-hidden','true');el.insertBefore(out,cam);ox=out.getContext('2d',{alpha:false});
 if(window.ResizeObserver)new ResizeObserver(size).observe(el);
 else{
  // 구형 브라우저는 처음 열 때와 첫 출근 때 창 크기가 그대로라 resize가 오지 않는다.
  let waiting=false;
  const fit=()=>{if(waiting)return;waiting=true;requestAnimationFrame(()=>{
   waiting=false;if(!vw||vw!==el.clientWidth||vh!==el.clientHeight)size()
  })};
  addEventListener('resize',size);
  new MutationObserver(fit).observe(document.getElementById('app'),{attributes:true,attributeFilter:['class','data-view']});
  fit()
 }
 out.addEventListener('contextrestored',()=>{compose();view='';if(G.UI?.S)weather(G.UI.S,1);draw()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(ready)compose();draw()}});document.fonts?.ready.then(draw);document.fonts?.addEventListener?.('loadingdone',draw);
 let sx=0,sp=0,on=0,mvd=0;el.addEventListener('pointerdown',e=>{if(!out.isConnected||e.target.closest('#hud,button:not(.hot)'))return;on=1;mvd=0;sx=e.clientX;sp=pan});addEventListener('pointermove',e=>{if(!on||near)return;const w=RW*pos.s-vw;if(w<4)return;const d=e.clientX-sx;if(Math.abs(d)>5)mvd=1;if(mvd){pan=E.clamp(sp-d/w,0,1);cams()}});addEventListener('pointerup',()=>{on=0});addEventListener('pointercancel',()=>{on=0});el.addEventListener('click',e=>{if(mvd&&out.isConnected&&!e.target.closest('#hud,button:not(.hot)')){e.stopPropagation();e.preventDefault()}},true)}
const era=S=>{if(S.mode==='mix'){const y=S.p/12;return y<8?1:y<15?2:y<22?3:4}const y=E.ym(E.J(S))[0];return y<2001?1:y<2009?2:y<2016?3:4};
function want(S){const I=S.items,L=G.LAY[S.room],e=era(S),o={};const put=(slot,n)=>{if(n&&L[n])o[slot]=n};
 put('rug',I.rug);put('cal','cal');put('art',I.art);put('store',I.store);put('corner',I.corner);put('desk',I.desk);put(I.lamp==='lamp3'?'lamp3':'lamp',I.lamp);put('pc','pc'+e);put('phone','phone'+(e<2?1:e<3?2:3));if(e<3)put('news','news');put('plant',I.plant);put('chair',I.chair);for(const p of I.props)put(p,p);o.wall=I.wall;o.floor=I.floor;return o}
function hots(L){room.textContent='';const h=(a,t,box,id)=>{const b=mk('button','hot');b.dataset.a=a;b.setAttribute('aria-label',t);if(id)b.id=id;b.style.cssText=`left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`;return b};
 h('go:deco','사무실 꾸미기',[1200,180,360,560]);h('go:log','달력: 기록 보기',[L.cal[0]-14,L.cal[1]-14,L.cal[2]+28,L.cal[3]+28]);h('near','모니터 가까이 보기',[0,0,10,10],'hs')}
function set(S,anim){if(!G.LAY[S.room])S.room=1;const L=G.LAY[S.room];if(R!==S.room){R=S.room;cur={};view='';mode='';hots(L);pcn=''}
 const w=want(S),pc=w.pc,q=L.quads[pc];if(q&&pc!==pcn){pcn=pc;pcq=q;mon.width=Math.round((q[1][0]-q[0][0])*3.4);mon.height=Math.round((q[3][1]-q[0][1])*3.4);const b=document.getElementById('hs');b.style.left=q[0][0]-20+'px';b.style.top=q[0][1]-20+'px';b.style.width=q[1][0]-q[0][0]+40+'px';b.style.height=q[3][1]-q[0][1]+40+'px';if(near){near=q;cams(1)}}
 const ks=Object.keys(w).filter(k=>L[w[k]]),add=ks.filter(k=>cur[k]?.n!==w[k]),gone=Object.keys(cur).filter(k=>!ks.includes(k));
 if(add.length||gone.length){const id=++seq,r=R;Promise.all(ks.map(k=>pic(`r${r}_${w[k]}.webp`).then(i=>[k,i]))).then(a=>{if(id!==seq||r!==R)return;const was=ready;cur={};for(const[k,i]of a)cur[k]={n:w[k],i,b:L[w[k]]};put=anim&&was&&!calm&&add.length===1?{n:add[0],t:performance.now()}:null;compose();ready=1;const use=new Set(ks.map(k=>`r${r}_${w[k]}.webp`));for(const n of pics.keys())if(!use.has(n)&&n[0]==='r')pics.delete(n);draw()})}
 weather(S)}
function weather(S,force){const now=performance.now();if(!force&&mode&&now-lastV<7000)return;lastV=now;const m=E.ym(E.J(S))[1],t=S.p%8;let k=S.k1<-.09||S.k6<-.24?'rain':S.work===2&&S.job&&t<4?'night':t===6?'dusk':t===3&&S.p%16>8?'night':'clear';const pr=k==='rain'?'rain':(m===12||m<3)&&t!==1?'snow':'';
 const v=`view_${S.room<3?'mid':'high'}_${k}.jpg`,first=!mode;if(v!==view){view=v;pic(v).then(i=>{if(!i||view!==v)return;if(!first&&ready&&!calm){old=cvs(840,560);old.getContext('2d').drawImage(back,0,0)}bc.drawImage(i,0,0,840,560);pics.delete(v);draw()})}
 const L=G.LAY[S.room],lp=S.items.lamp&&L[S.items.lamp],c={clear:[0,0,0,0],dusk:[120,70,70,.2],rain:[38,52,72,.26],night:[14,18,44,.46]}[k];
 const nk=k+pr;if(nk!==mode||force){fx0=first||calm?null:{c:fxc[3]?fxc:[c[0],c[1],c[2],0],l:lampOn,t:now};fade=fx0?0:1;fxc=c[3]?c:[fxc[0],fxc[1],fxc[2],0];drops=pr?Array.from({length:pr==='rain'?130:70},()=>[Math.random()*420,Math.random()*280,.5+Math.random()]):[];mode=nk}
 lamp=lp?[lp[0]+lp[2]*(S.items.lamp==='lamp1'?.75:.5),lp[1]+lp[3]*.35]:null;lampOn=lp&&k!=='clear'?1:0;draw()}
// 비와 눈: 무대가 보이고 카드가 닫혀 있을 때만 움직인다(열 덜 나게)
const veil=document.getElementById('veil');function fall(){if(!out?.isConnected||!drops.length||scn||!veil.hidden||!seen())return;if(mode.endsWith('rain'))for(const d of drops){d[1]+=13*d[2];d[0]-=1.6*d[2];if(d[1]>280){d[1]=-10;d[0]=Math.random()*440}}else for(const d of drops){d[1]+=1.5*d[2];d[0]+=Math.sin(d[1]/18+d[2]*9)*.5;if(d[1]>282){d[1]=-3;d[0]=Math.random()*420}}draw()}
if(!calm)setInterval(fall,48);
function screen(S){if(!pcn)return;const x=mon.getContext('2d'),W=mon.width,H=mon.height,p=+pcn.slice(2),K=S.hist.ks||[],a=K.slice(-60),w=E.when(S);const th=[0,['#04120a','#5bf08f','#5bf08f','#5bf08f','#1b5a35'],['#f7f8fa','#1d2430','#d6382c','#2a62c9','#d5dae1'],['#10151f','#eef2f8','#ff6257','#5c98ff','#27303f'],['#0c1018','#eef2f8','#ff6257','#5c98ff','#222b3a']][p];mon.bg=th[0];
 x.globalAlpha=1;x.fillStyle=th[0];x.fillRect(0,0,W,H);const F=(s,b)=>`${b||700} ${Math.round(H*s)}px "Pretendard Variable",Pretendard,"Malgun Gothic",monospace`;const up=S.k1>=0,col=up?th[2]:th[3];x.textAlign='left';x.textBaseline='top';x.fillStyle=th[1];x.font=F(.085);x.fillText('코스피',W*.05,H*.06);x.font=F(.15,800);x.fillStyle=p===1?th[1]:col;x.fillText((K.at(-1)||0).toLocaleString('ko-KR',{maximumFractionDigits:K.at(-1)>3000?0:1}),W*.05,H*.155);x.font=F(.075);x.textAlign='right';x.fillText((up?'+':'−')+Math.abs(S.k1*100).toFixed(1)+'%',W*.95,H*.2);x.fillStyle=th[1];x.fillText(S.mode==='mix'?w.y:w.y+' '+w.m+'월',W*.95,H*.07);x.textAlign='left';
 x.strokeStyle=th[4];x.lineWidth=Math.max(1,H/260);const T=H*.37,B=H*.93;x.beginPath();for(let i=0;i<5;i++){const y=T+(B-T)*i/4;x.moveTo(W*.05,y);x.lineTo(W*.95,y)}x.stroke();if(a.length>1){const lo=Math.min(...a),hi=Math.max(...a),X=i=>W*.05+W*.9*i/(a.length-1),Y=v=>B-(B-T)*(v-lo)/((hi-lo)||1);x.beginPath();a.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=p===1?th[1]:col;x.lineWidth=H/70;x.lineJoin='round';x.stroke();if(p>1){x.lineTo(X(a.length-1),B);x.lineTo(X(0),B);x.closePath();x.globalAlpha=.16;x.fillStyle=col;x.fill();x.globalAlpha=1}}
 if(p===1){x.fillStyle='rgba(0,0,0,.2)';for(let y=0;y<H;y+=4)x.fillRect(0,y,W,1.6)}
 cal={y:w.y,m:w.m};draw()}
function pop(t,c,x=.42,y=.6){const b=document.createElement('b');b.textContent=t;b.className=c||'';const P=document.getElementById('pops');b.style.left=x*100+'%';b.style.top=y*100+'%';P.appendChild(b);setTimeout(()=>b.remove(),1500);if(P.children.length>4)P.firstChild.remove()}
G.STAGE={init,resize:size,set,screen,weather,pop,url,era,scene,snap,near(on){const q=scn?0:pcq;near=(on??!near)?q:0;cams(1);return!!near},isNear:()=>!!near,pan(v){pan=v;cams(1)}}
})(window);

// 등대항. 거래와 저장은 원래 화면에서 처리하고, 이곳에는 시점과 걷는 위치만 둔다.
// 항구와 사무실이 번갈아 같은 자리를 쓰므로 화면에 붙어 있는 도화지는 항상 한 장이다.
(function(G){'use strict';
const PI=Math.PI, TAU=PI*2, {sin,cos,hypot,min,max,abs,sqrt}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)), mix=(x,y,f)=>x+(y-x)*f;
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,n)=>[a[0]*n,a[1]*n,a[2]*n], norm=a=>mul(a,1/(hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const up=[0,1,0],axisZ=[0,0,1];
// 각 물체의 오른쪽, 위, 앞, 중심 좌표. 세로축, 가로축, 앞뒤축 순으로 회전한다.
function pose(x=0,y=0,z=0,yaw=0,pitch=0,roll=0){
 const a=sin(yaw),b=cos(yaw),c=sin(pitch),d=cos(pitch),e=sin(roll),f=cos(roll);
 return [[b*f+a*c*e,d*e,b*c*e-a*f],[a*c*f-b*e,d*f,b*c*f+a*e],[a*d,-c,b*d],[x,y,z]];
}
const I=pose(),dir=(t,v)=>[0,1,2].map(i=>t[0][i]*v[0]+t[1][i]*v[1]+t[2][i]*v[2]);
const pt=(t,v)=>plus(dir(t,v),t[3]);
const joint=(t,o)=>[dir(t,o[0]),dir(t,o[1]),dir(t,o[2]),pt(t,o[3])];
const matrix=t=>[...t[0],0,...t[1],0,...t[2],0,...t[3],1];
const rgb=n=>typeof n==='number'?[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]:n;
const tint=(n,k)=>mul(rgb(n),k);
// 무대에만 쓰는 고정 난수. 게임의 사건 순서와 시세를 건드리지 않는다.
function geometry(){
 let seed=1425;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
 let verts=new Float32Array(1024*10),count=0,T=I;
 function vertex(p,n,c,k){
  if(count+10>verts.length){const b=new Float32Array(verts.length*2);b.set(verts);verts=b}
  for(let i=0;i<3;i++)verts[count++]=p[i];
  for(let i=0;i<3;i++)verts[count++]=n[i];
  for(let i=0;i<3;i++)verts[count++]=c[i];
  verts[count++]=k;
 }
 function poly(a,b,c,d,color,k=0){
  const n=norm(cross(minus(b,a),minus(c,a))),co=rgb(color);
  vertex(a,n,co,k);vertex(b,n,co,k);vertex(c,n,co,k);
  if(d){vertex(c,n,co,k);vertex(d,n,co,k);vertex(a,n,co,k)}
 }
 const point=p=>T===I?p:pt(T,p);
 const tri=(a,b,c,color,k)=>poly(point(a),point(b),point(c),null,color,k);
 const quad=(a,b,c,d,color,k)=>poly(point(a),point(b),point(c),point(d),color,k);
 function at(t,fn){const old=T;T=joint(old,t);fn();T=old}
 function box(x,y,z,w,h,d,col,k=0){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;
  const A=point([l,b,f]),B=point([r,b,f]),C=point([r,t,f]),D=point([l,t,f]),
   F=point([l,b,n]),H=point([r,b,n]),K=point([r,t,n]),L=point([l,t,n]);
  poly(A,B,C,D,col,k);poly(H,F,L,K,col,k);poly(F,A,D,L,col,k);poly(B,H,K,C,col,k);poly(D,C,K,L,col,k);poly(A,F,H,B,col,k);
 }
 // 테두리 점을 연결해 단면이 다른 부분까지 한 몸으로 만든다.
 function ring(x,y,z,rx,rz,n,phase=0){
  const a=[];for(let i=0;i<n;i++){const t=TAU*i/n+phase;a.push(point([x+rx*sin(t),y,z+rz*cos(t)]))}return a
 }
 function band(a,b,col,k=0,vary=0){
  for(let i=0,n=a.length;i<n;i++){const j=(i+1)%n;poly(a[i],a[j],b[j],b[i],vary?tint(col,1-vary*rnd()):col,k)}
 }
 function cap(a,top,col,k){
  for(let i=1;i<a.length-1;i++)poly(a[0],a[top?i:i+1],a[top?i+1:i],null,col,k)
 }
 function lathe(x,y,z,profile,col,n=12,k=0,phase=0){
  let prev;
  for(const [h,r,d=r,shift=0] of profile){
   const a=ring(x,y+h,z+shift,r,d,n,phase);
   if(prev)band(prev,a,col,k);else if(r>0)cap(a,false,col,k);
   prev=a;
  }
  if(profile.at(-1)[1]>0)cap(prev,true,col,k);
 }
 const cyl=(x,y,z,r,h,col,n=12,top=r,k=0)=>lathe(x,y-h/2,z,[[0,r],[h,top]],col,n,k);
 function beam(a,b,r,c,n=6,s=r,k=0){
  const axis=norm(minus(b,a)),u=norm(cross(axis,abs(axis[1])>.97?axisZ:up)),v=cross(u,axis),A=[],B=[];
  for(let i=0;i<n;i++){
   const t=TAU*i/n,w=plus(mul(u,sin(t)),mul(v,cos(t)));
   A.push(point(plus(a,mul(w,r))));B.push(point(plus(b,mul(w,s))));
  }
  band(A,B,c,k);cap(A,false,c,k);if(s>0)cap(B,true,c,k)
 }
 function ball(x,y,z,w,h,d,col,n=8,m=5,vary=0,k=0){
  let a;const phase=vary?rnd():0;
  for(let j=0;j<=m;j++){
   const t=j*PI/m,R=sin(t)*(vary?1+rnd()*.16:1),b=ring(x,y-cos(t)*h,z,w*R,d*R,n,phase+(j%2)*.8/n);
   if(a)for(let i=0;i<n;i++){
    const u=(i+1)%n,c=vary?tint(col,(1-.38*vary+.48*vary*j/m)*(1-vary*.25*rnd())):col;
    if(j!==1)poly(a[i],a[u],b[u],null,c,k);
    if(j!==m)poly(b[u],b[i],a[i],null,c,k);
   }
   a=b;
  }
 }
 function hoop(x,y,z,r,width,col,n=32,k=0){band(ring(x,y,z,r,r,n),ring(x,y,z,r-width,r-width,n),col,k)}
 function part(fn){const from=count;fn();const data=verts.slice(from,count);count=from;return data}
 function finish(){const data=verts.slice(0,count);count=0;return data}
 return {rnd,at,box,tri,quad,cyl,lathe,ball,beam,hoop,part,finish};
}
const brass=0xdaa049,amber=0xfbc65b,cream=0xffe6b4,light=0xffefce,ivory=0xebd8b8,stone=0xb5a49a,
 iron=0x23364a,wood=0x86402b,oak=0xb85d38,red=0xc44131,jade=0x197572,glass=0x256379,ink=0x1f2233;

// 햇빛이 닿는 높이는 마을을 만들 때 한 번만 잰다. 거울상은 바다가 보일 때만 작게 그린다.
const shaderHead=`#version 300 es
precision highp float;
precision highp int;
uniform vec3 eye, lightDir;
uniform mat3 axes, sunAxes;
uniform vec2 halfFrame;
uniform float clock, dusk, night, storm, cover, enclosed, offsetX;
const float sea = -0.78;
vec3 projectSun(vec3 v){return (sunAxes*(v-vec3(0.,2.,0.)))/vec3(18.,19.,-48.);}
vec3 horizon(){return mix(mix(mix(vec3(.98,.91,.75),vec3(1.,.69,.42),dusk),vec3(.35,.38,.56),night),vec3(.67,.77,.81),storm);}
`;
const geometryVert=shaderHead+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float material;
uniform mat4 model;
uniform int pass;
out vec3 w,n,col;
out float depth;
flat out float kind;
void main(){
 w=(model*vec4(point,1.)).xyz;
 n=mat3(model)*normal;col=color;kind=material;
 if(pass==2){gl_Position=vec4(projectSun(w),1.);return;}
 vec3 p=w;
 if(pass==1)p.y=2.*sea-p.y;
 vec3 v=axes*(p-eye);
 depth=v.z;
 gl_Position=vec4(v.xy/halfFrame,1.0226*v.z-4.066,v.z);
 gl_Position.x+=offsetX*v.z;
}
`;
const geometryFrag=shaderHead+`
precision highp sampler2DShadow;
uniform sampler2DShadow shadowMap;
uniform int pass;
uniform vec3 walker;
uniform vec2 endPoint;
in vec3 w,n,col;
in float depth;
flat in float kind;
out vec4 result;
float shade(vec3 p, float k){
 if(max(abs(p.x),abs(p.y))>.997)return 1.;
 vec3 q=p*.5+.5;
 q.z-=.0006+.00075*(1.-k);
 vec2 t=vec2(.00065,.00023);
 return .25*(texture(shadowMap,q+vec3(t,0.))+texture(shadowMap,q-vec3(t,0.))+texture(shadowMap,q+vec3(t.y,-t.x,0.))+texture(shadowMap,q-vec3(t.y,-t.x,0.)));
}
void main(){
 if(pass==2)return;
 if(w.y<sea-.01)discard;
 vec3 N=normalize(n);
 vec3 V=normalize(eye-w);
 if(dot(N,V)<0.)N=-N;
 float diffuse=max(0.,dot(N,lightDir));
 float sh=(pass==1||enclosed>.5)?1.:shade(projectSun(w+N*.014),diffuse);
 float lit=sh*(1.-.88*night)*(1.-.78*storm);
 vec3 sunlight=mix(vec3(1.,.96,.81),vec3(1.,.67,.32),dusk);
 vec3 base=mix(vec3(.46,.55,.71),vec3(.73,.80,.91),.5+.5*N.y);
 base*=mix(vec3(1.),vec3(.36,.48,.69),night)*(1.-.17*storm);
 vec3 c=col*(base+sunlight*lit*(.135+.46*diffuse));
 if(enclosed>.5 && enclosed<1.5) {
  c+=col*vec3(.12,.065,.018)*smoothstep(.0,1.7,w.y);
  c*=.84+.16*smoothstep(-2.5,.6,w.z);
 }
 float facing=max(0.,dot(V,N));
 float spec=pow(max(dot(N,normalize(lightDir+V)),0.),26.);
 c+=sunlight*lit*(spec*.085+.065*pow(1.-facing,3.));
 if(kind==1.) c=mix(col*1.1,vec3(1.,.82,.37),.4*night);
 if(kind==2.){
  c=mix(c,mix(vec3(.42,.83,.93),horizon(),clamp(.51-N.y*1.5,0.,1.)),.21+pow(1.-facing,4.)*.45);
  c=mix(c,vec3(.99,.72,.27),min(1.,night+.3*dusk)*step(.0,sin(floor(w.x*3.)+floor(w.y*2.3)*3.1+floor(w.z*2.))));
 }
 if(kind==3.)c+=vec3(.26,.19,.07)*lit*spec;
 if(kind==4.){
  vec2 uv=w.xz;
  float grain=fract(sin(dot(floor(uv*75.),vec2(24.741,81.953)))*4837.274);
  c*=(.965+.06*grain)*(1.-.10*(.5+.5*cos(3.1*w.x+sin(w.z)*2.)*cos(3.8*w.z-2.*w.x)));
 }
 if(kind==5.) c=col;
 // 밤에 길을 잃지 않게 가로등 주변과 주인공의 윤곽에 따뜻한 빛을 더한다.
 if(night>.1&&w.y<3.45){
  vec2 p=vec2(abs(w.x),w.z);
  vec2 a=p-vec2(3.42,clamp(round((p.y-1.18)/2.67),0.,1.)*2.67+1.18);
  vec2 b=p-(p.y< -6.6?vec2(1.63,-8.22):vec2(2.22,-5.02));
  float lamp=exp(-.32*min(dot(a,a),dot(b,b)));
  float rim=1.-smoothstep(.22,.57,length(w.xz-walker.xz));
  c+=vec3(1.,.68,.29)*lamp*(.051+.29*col);
  c+=vec3(.57,.66,.85)*rim*smoothstep(.01,.32,w.y)*(.12+.27*pow(1.-facing,2.));
 }
 if(abs(w.y)<.12){
  vec2 d=w.xz-walker.xz;
  float s=dot(d,d);
  c*=1.-.39*exp(-6.3*s)-.22*exp(-21.*s);
  d+=lightDir.xz*.81;
  c*=1.-.25*lit*exp(-dot(d,d)*3.);
  float r=length(w.xz-endPoint);
  float flag=1.-smoothstep(.0,.055,abs(r-.33-.065*sin(clock*6.)));
  c=mix(c,vec3(1.,.94,.53),flag);
 }
 c*=1.-.15*(1.-smoothstep(0.,.48,w.y))*smoothstep(.01,.08,w.y);
 c=mix(c,horizon(),clamp(1.-exp(-max(0.,depth-6.)*(.0105+.014*storm)),0.,.93));
 c=mix(vec3(dot(c,vec3(.29,.57,.14))),c,1.11-storm*.4);
 result=vec4(c,1.);
}
`;
const skyVert=shaderHead+`
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,1.,1.);
}
`;
const skyFrag=shaderHead+`
uniform sampler2D mirror;
uniform int glassOn;
in vec2 uv;
out vec4 result;
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 return noise(p)*.55+noise(p*2.3+3.)*.27+noise(p*4.9)*.13+noise(p*10.9)*.05;
}
void main(){
 vec3 ray=normalize(transpose(axes)*vec3((2.*uv-1.-vec2(offsetX,0.))*halfFrame,1.));
 vec3 sun=normalize(vec3(.132,.128,-1.));
 vec3 hor=horizon();
 vec3 c;
 if(ray.y>-.006){
  float y=max(ray.y,0.);
  vec3 blue=mix(vec3(.21,.63,.83),vec3(.18,.30,.57),dusk);
  blue=mix(mix(blue,vec3(.028,.045,.15),night),vec3(.19,.30,.40),storm);
  c=mix(hor,blue,1.-exp(-4.*y));
  vec2 clouds=ray.xz/(y+.08)*1.4+vec2(clock*.008,0.);
  float f=fbm(clouds);
  float cloud=smoothstep(.46,.76,f)*smoothstep(.015,.23,y);
  vec3 cloudCol=mix(vec3(.99,.95,.88),vec3(1.,.74,.53),dusk);
  c=mix(c,mix(cloudCol,vec3(.46,.51,.65),max(night,storm)),cloud*.79);
  float dist=length(ray-sun);
  c+=vec3(1.,.62,.21)*exp(-dist*6.)*(1.-storm)*(.62-.3*night);
  c+=vec3(.64,.53,.25)*exp(-dist*19.)*(1.-storm);
  c=mix(c,vec3(1.,1.,.89),(1.-smoothstep(.041,.044,dist))*(1.-storm));
  if(night>.2) c+=night*step(.996,hash(floor(clouds*230.)))*.55;
 }else{
  float t=(eye.y-sea)/-ray.y;
  vec2 p=eye.xz+ray.xz*t;
  vec2 u=p*vec2(2.1,10.8);
  float a=noise(u+vec2(.4,-.81)*clock),b=noise(u*.36+vec2(-.55,.48)*clock);
  float wave=.54*a+.46*b;
  vec3 teal=mix(vec3(.04,.58,.64),vec3(.04,.28,.45),smoothstep(4.,48.,t));
  teal=mix(teal,vec3(.11,.24,.46),dusk*.44);
  teal=mix(teal,vec3(.05,.14,.25),night*.89+storm*.46);
  c=mix(teal,hor,smoothstep(20.,117.,t)*.92);
  c+=vec3(.21,.29,.28)*(wave-.44);
  if(glassOn==1){
   vec4 r=texture(mirror,clamp(uv+vec2(.048*(a-.5),.024*(b-.5)),.002,.998));
   c=c*(1.-r.a*.53)+r.rgb*.46;
  }
  float shine=exp(-abs(normalize(ray.xz).x-sun.x)*(26.-14.*wave))*smoothstep(.31,.85,wave)*smoothstep(.4,.97,-ray.z);
  c+=vec3(1.5,1.,.43)*shine*(1.-storm);
  c+=vec3(.76,.99,1.)*.43*smoothstep(.71,.85,wave)*(1.-.8*night);
 }
 result=vec4(c,1.);
}
`;

const airFrag=shaderHead+`
uniform vec2 beacon;
uniform float snow,flash;
in vec2 uv;
out vec4 result;
float rand(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711,.00584))));}
void main(){
 vec2 xy=uv*2.-1.;
 vec2 p=(uv-beacon)*halfFrame;
 float d=length(p);
 float glow=exp(-d*70.)+.32*exp(-d*21.);
 float sweep=sin(clock*.84);
 vec2 r=vec2(p.x*sign(sweep),p.y+abs(p.x)*.074);
 float beam=step(.0,r.x)*smoothstep(-.01,.1,r.x)*(1.-smoothstep(.0,.20*abs(sweep)+.04,r.x));
 beam*=1.-smoothstep(.0,.003+r.x*.10,abs(r.y));
 float flare=flash*min(1.,(glow+beam*.3)*(.39+night*.8+dusk*.7+pow(max(cos(clock*.84),0.),64.)*.51));
 vec3 light=vec3(1.,.77,.34)*flare;
 float vignette=.20*smoothstep(.56,1.42,length(xy));
 if(snow+storm>.05){
  vec2 a=vec2(xy.x*halfFrame.x/halfFrame.y,xy.y);
  a.x+=storm*a.y*.14; a*=mix(vec2(57.,15.),vec2(25.),snow);
  a.y+=clock*(storm*21.+snow*3.2);
  a.x+=snow*1.3*sin(clock+floor(a.y)*.065);
  vec2 id=floor(a);
  float v=rand(id),f=rand(id.yx+10.);
  vec2 delta=(fract(a)-.5)*vec2(1.,mix(.12,1.,snow));
  light+=step(.82,v)*(1.-smoothstep(.023,.055+.06*f,length(delta)))*mix(.36,.85,snow);
 }
 result=vec4(light,max(vignette,flare*.46));
}
`;
function makeRenderer(gl){
 function build(v,f){
  const p=gl.createProgram();
  for(const [type,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const a=gl.createShader(type);gl.shaderSource(a,s);gl.compileShader(a);
   if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error('항구 셰이더 '+gl.getShaderInfoLog(a));
   gl.attachShader(p,a);gl.deleteShader(a)
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('항구 연결 '+gl.getProgramInfoLog(p));
  const uniforms={};
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const u=gl.getActiveUniform(p,i);
   uniforms[u.name]=gl.getUniformLocation(p,u.name)
  }
  return {p,u:uniforms}
 }
 const scene=build(geometryVert,geometryFrag),sky=build(skyVert,skyFrag),air=build(skyVert,airFrag);
 const depth=build(geometryVert,shaderHead+'void main(){}');
 const sun=norm([-.54,.91,.47]),right=norm(cross(up,sun)),high=cross(sun,right);
 const bound=(a,b,c)=>[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]];
 const shadows=1024,fb=gl.createFramebuffer(),shadow=gl.createTexture();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 const setupTexture=(unit,t)=>{
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE);
  for(const filter of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR)
 };
 setupTexture(1,shadow);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadows,shadows,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('그림자 준비 실패');
 const lake=gl.createFramebuffer(),mirror=gl.createTexture(),rb=gl.createRenderbuffer(),rw=320,rh=352;
 setupTexture(0,mirror);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,rw,rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,lake);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,rw,rh);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('수면 준비 실패');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 function mesh(data){
  const buffer=gl.createBuffer(),vao=gl.createVertexArray();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let a=0;a<4;a++){
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,a===3?1:3,gl.FLOAT,false,40,a*12)
  }
  gl.bindVertexArray(null);
  return {vao,n:data.length/10,remove(){gl.deleteBuffer(buffer);gl.deleteVertexArray(vao)}}
 }
 let u;
 function use(pr,F){
  gl.useProgram(pr.p);u=pr.u;
  if(u.sunAxes)gl.uniformMatrix3fv(u.sunAxes,false,bound(right,high,sun));
  if(u.lightDir)gl.uniform3fv(u.lightDir,sun);
  if(u.shadowMap)gl.uniform1i(u.shadowMap,1);
  if(!F)return;
  if(u.axes)gl.uniformMatrix3fv(u.axes,false,bound(F.right,F.up,F.forward));
  if(u.eye)gl.uniform3fv(u.eye,F.eye);
  if(u.halfFrame)gl.uniform2f(u.halfFrame,F.w,F.h);
  if(u.walker)gl.uniform3fv(u.walker,F.hero);
  if(u.endPoint)gl.uniform2fv(u.endPoint,F.target||[-99,-99]);
  for(const k of ['clock','night','dusk','storm','snow','cover','flash','enclosed','offsetX'])if(u[k])gl.uniform1f(u[k],F[k]||0)
 }
 function draw(batch,t=I){
  if(!batch)return;
  gl.uniformMatrix4fv(u.model,false,matrix(t));gl.bindVertexArray(batch.vao);gl.drawArrays(gl.TRIANGLES,0,batch.n)
 }
 function shade(list){
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,shadows,shadows);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);use(depth);gl.uniform1i(u.pass,2);
  for(const b of list)draw(b);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 function render(F,all,water,lightPoint){
  gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);
  if(water){
   gl.enable(gl.DEPTH_TEST);
   gl.bindFramebuffer(gl.FRAMEBUFFER,lake);gl.viewport(0,0,rw,rh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   use(scene,F);gl.uniform1i(u.pass,1);all(draw,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // 앞쪽에 이미 물체가 그려진 픽셀에서는 구름과 파도 계산을 생략한다.
  gl.enable(gl.DEPTH_TEST);use(scene,F);gl.uniform1i(u.pass,0);all(draw,false);
  gl.depthFunc(gl.LEQUAL);use(sky,F);gl.uniform1i(u.glassOn,water?1:0);gl.uniform1i(u.mirror,0);
  gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  use(air,F);gl.uniform2fv(u.beacon,lightPoint);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.disable(gl.BLEND)
 }
 return {mesh,shade,render}
}

// 앞은 +z. 같은 차를 주차장, 시승대와 해안도로에서 본다.
function makeCar(renderer,type,paint='base'){
 const {at,box,quad,beam,ball,finish}=geometry();
 const [baseTone,L,W,roof,typeBack]=({
  used:[0xd18634,1.45,.71,1.25,.82],lt:[0x339d90,1.35,.72,1.42,1.09],
  sm:[0xb53529,1.66,.76,1.28,.97],md:[0xd6dad6,1.80,.80,1.32,1.04],
  ev:[0x4287ab,1.77,.82,1.37,1.21],lux:[0x292e46,1.98,.86,1.40,1.24]
 })[type]||[0xb53529,1.66,.76,1.28,.97];
 const lacquer=({cherry:0xc42e3e,mint:0x3aaf9b,milk:0xf1dcad,blue:0x20417c})[paint]||baseTone;
 const lux=type==='lux',mini=type==='lt',ev=type==='ev',chrome=lux?0xf3c279:0xd2dee2;
 const tire=.304,axle=L*.638,black=0x161925,brake=0xe63229,shade=0x132535;
 function shell(y,w,n,f,r){
  return [[-w+r,y,f],[w-r,y,f],[w,y,f-r],[w,y,n+r],[w-r,y,n],[-w+r,y,n],[-w,y,n+r],[-w,y,f-r]]
 }
 function join(A,B,c,k=0){
  for(let i=0;i<A.length;i++){const j=(i+1)%A.length;quad(A[i],A[j],B[j],B[i],c,k)}
 }
 function lid(a,c){
  const middle=[0,a[0][1],(a[0][2]+a[4][2])*.5];
  for(let i=0;i<a.length;i++)quad(a[i],a[(i+1)%8],middle,middle,c)
 }
 const bottom=shell(.18,W-.09,-L+.09,L-.09,.16),edge=shell(.30,W,-L,L,.18),
 belt=shell(.677,W,-L+.034,L-.032,.15),sill=shell(.759,W-.07,-L+.14,L-.18,.18);
 join(bottom,edge,black);join(edge,belt,lacquer);join(belt,sill,tint(lacquer,1.1));lid(sill,lacquer);
 const lower=shell(.763,W-.097,-typeBack-.12,.91,.108),upper=shell(roof-.064,W-.188,-typeBack+(mini?.03:.25),.47,.12);
 join(lower,upper,shade,2);
 const top=shell(roof,W-.209,-typeBack+(mini?.07:.30),.424,.11);
 join(upper,top,mini?ivory:lacquer);lid(top,mini?ivory:lacquer);
 for(let j of [0,1,3,4,5,6])beam(lower[j],upper[j],.034,lacquer);
 for(const s of [-1,1]){
  box(s*W*.515,.56,-L+.001,.40,.115,.047,brake,1);
  box(s*W*.515,.52,-L-.014,.19,.033,.026,cream,1);
  box(s*W*.61,.588,L-.012,.32,.134,.06,0xffe7ad,1);
  box(s*(W+.004),.44,0,.028,.042,1.19,chrome,3);
  box(s*(W-.12),.90,.64,.249,.10,.139,lacquer);
  box(s*(W-.073),.913,.572,.142,.069,.04,chrome,2);
  beam([s*(W-.078),.782,-.107],[s*(W-.18),roof-.064,-.116],.039,black);
  for(const z of [-.69,.13])box(s*(W+.005),.651,z,.026,.038,.14,chrome);
  for(const u of [-1,1])box(s*(W-.04),.33,u*axle,.192,.35,.635,black);
  box(s*.403,.485,-L-.018,.033,.064,.092,brass,3)
 }
 if(ev)box(0,.624,-L-.011,1.23,.047,.054,brake,1);
 if(lux)for(let i=-6;i<=6;i++)box(i*.057,.466,L+.032,.024,.193,.026,chrome,3);
 else box(0,.446,L+.022,.683,.125,.039,ev?glass:iron);
 for(const s of [-1,1]){
  box(0,.303,s*(L-.005),W*1.62,.067,.072,chrome,3);
  box(0,.44,s*(L+.041),.41,.14,.034,light);
  for(let j=-2;j<=2;j++)box(j*.057,.445,s*(L+.061),.032,.051,.012,iron)
 }
 box(0,.79,-typeBack-.09,.49,.038,.04,brake,1);
 const frame=renderer.mesh(finish());
 beam([-.129,0,0],[.129,0,0],tire,black,18);
 for(const s of [-1,1]){
  beam([.12*s,0,0],[.139*s,0,0],.215,0x455165,18);
  for(let i=0;i<6;i++)at(pose(.145*s,0,0,0,i*PI/3),()=>box(0,.095,0,.023,.19,.047,chrome,3));
  beam([.123*s,0,0],[.16*s,0,0],.076,lux?amber:stone,10)
 }
 const wheel=renderer.mesh(finish());
 return {type,remove(){frame.remove();wheel.remove()},draw(draw,T,spin=0,turn=0){
  draw(frame,T);
  for(const u of [-1,1])for(const s of [-1,1])draw(wheel,joint(T,pose(s*(W-.07),tire,u*axle,u===1?turn:0,spin)))
 }}
}

// 바닷가의 부두, 등대, 먼 도시, 앞마당과 여섯 건물
const LIGHT=[-2.78,7.68,-27.4];
const places=[
 {id:'bank',name:'은행',pin:[-2.72,2.65,-1.32],door:[-2.24,-.42],icon:1},
 {id:'stock',name:'증권사',pin:[2.72,2.65,-1.32],door:[2.24,-.42],icon:2},
 {id:'work',name:'일터',pin:[-3.04,2.92,5.88],door:[-2.48,5.75],icon:0},
 {id:'home',name:'집',pin:[3.04,2.8,5.88],door:[2.48,5.75],icon:3},
 {id:'book',name:'도서관',pin:[-2.45,2.9,10.75],door:[-2.45,9.7],icon:4},
 {id:'log',name:'기록관',pin:[2.45,2.9,10.75],door:[2.45,9.7],icon:9}
];
const shopCoat=k=>({food:0xa43025,sign:0x245581,shop:0xb64a49,app:0x196f70})[k]||jade;
const houseSize=k=>k==='sl'?2:k==='md'?1:0;
const businessScale=S=>!S.biz?0:S.biz.scale>2.2?2:S.biz.scale>1.2?1:0;
function makeTown(renderer){
 const {rnd,at,box,tri,quad,cyl,lathe,ball,beam,hoop,part,finish}=geometry();
 const props=[];
 function object(x,z,h,r,draw){
  props.push({x,z,h,r,pier:z< -4.3,model:renderer.mesh(part(draw))})
 }
 const done=()=>renderer.mesh(finish()), pick=a=>a[Math.floor(rnd()*a.length)];
 const line=(a,b,r,col)=>beam(a,b,r,col,5);
 const rock=(x,y,z,r,c=0x5d6667)=>ball(x,y,z,r,r*(.69+rnd()*.37),r*.82,c,6,4,.78);
 function tree(x,y,z,h,pine=false,fruit=false){
  const L=[x,y,z],b=[x-.065*h,y+.55*h,z+.02*h];
  beam(L,b,h*.05,0x614238,7,h*.023);
  const green=[0x19755a,0x278366,0x489751,0x2d8357,0x6c9f42],yellow=[0xf28d35,0xd67927,0xeaac21,0xffba33,0xfed151];
  if(pine){
   for(let j=0;j<3;j++)cyl(x-.04*h,y+(.43+.19*j)*h,z,h*(.26-.043*j),h*.48,[0x165443,0x237461,0x438651][j],9,.015);
   return;
  }
  const colors=fruit?yellow:green;
  for(let j=0;j<6;j++){
   const phase=j*2.4,R=j===5?0:.225*h;
   const p=[b[0]+R*sin(phase),y+h*(.54+j*.055),b[2]+R*cos(phase)],s=h*(.18+rnd()*.074);
   beam([x-h*.045,y+h*.32,z],p,h*.022,0x65412e,5,h*.009);
   ball(...p,s*1.13,s,s,colors[min(j,4)],7,4,.85);
  }
 }

 function shrub(x,y,z,r,flower=false){
  ball(x,y,z,r,.65*r,.94*r,pick([0x4e9a50,0x739f3e,0x2c7d5c,0x85ac52]),7,4,.7);
  if(flower)for(let i=0;i<6;i++){
   const a=rnd()*TAU,u=rnd()*.91;
   const p=[x+r*sin(a)*u,y+.65*r*sqrt(1-u*u),z+r*cos(a)*u];
   ball(...p,r*.12,r*.125,r*.12,pick([0xf1a43f,0xffe5d8,0xe64c47,0xfe977b]),5,3,.12)
  }
 }
 function flag(x,y,z,s,c){
  cyl(x,y,z,.034*s,s*1.42,iron,7);ball(x,y+s*.739,z,.068*s,.087*s,.068*s,brass,6,4);
  const X=x+s*.36,Y=y+s*.6;
  quad([x,Y,z],[X,Y+.04*s,z+.095*s],[X,Y-.29*s,z+.095*s],[x,Y-.35*s,z],c);
  quad([X,Y+.04*s,z+.095*s],[x+.86*s,Y+.15*s,z],[x+.78*s,Y-.12*s,z],[X,Y-.29*s,z+.095*s],c)
 }
 function lamp(x,y,z,h){
  const stem=h*.78;
  cyl(x,y+.06*h,z,.074*h,.12*h,iron,8,.056*h);
  cyl(x,y+.44*h,z,.026*h,.69*h,iron,8,.017*h);
  for(const k of [.12,.17,.68,.74,.92])cyl(x,y+k*h,z,h*(k===.74||k===.92?.079:.038),.027*h,brass,8);
  lathe(x,y+.752*h,z,[[0,.053*h],[h*.156,h*.08]],0xffda8a,6,1);
  for(let i=0;i<6;i++){
   const u=i*PI/3;beam([x+sin(u)*.055*h,y+stem-.03*h,z+cos(u)*.055*h],[x+sin(u)*.084*h,y+.92*h,z+cos(u)*.084*h],.007*h,iron,4)
  }
  cyl(x,y+.97*h,z,.108*h,.09*h,iron,6,.019*h);ball(x,y+1.024*h,z,.023*h,.029*h,.023*h,amber,6,3)
 }
 // 먼 산은 세 겹으로 포갠다.
 for(let k=0;k<3;k++){
  let prev;
  for(let i=0;i<=120;i++){
   const a=i*TAU/120,R=120-28*k+rnd()*5;
   const y=5.3-k*.93+(sin(a*5+k*2.71)+.7*sin(a*9+.3*k)+.3*sin(a*21+k))*2.8+rnd()*2.1+(2-k)*3;
   const p=[R*sin(a),y,R*cos(a)];
   if(prev)quad([prev[0],-1,prev[2]],prev,p,[p[0],-1,p[2]],[0x537599,0x617895,0x35687a][k]);
   prev=p;
  }
 }
 // 수평선 너머의 도심
 for(let i=0;i<125;i++){
  const a=i*TAU/125, r=39+rnd()*18, x=r*sin(a),z=r*cos(a);
  if(z<-10&&x>-13&&x<6)continue;
  const w=1.1+rnd()*2.85,h=1.65+rnd()*7.6,d=1+rnd()*2;
  const c=pick([0x668099,0x91a0ac,0xcbc8bf,0x7489a0,0x96878a]);
  // 물가에 곶을 이어 먼 아파트와 건물이 물에 잠겨 보이지 않게 한다.
  cyl(x,-.91,z,5.28,1.08,i%2?0x477262:0x45675d,9,3.79);
  box(x,h/2-1,z,w,h,d,c);
  if(i%2){
   box(x,h-.86,z,w*.6,.32,d*.81,c);
   for(let j=.08;j<h-1;j+=.72)box(x,j,z,w+.04,.22,d+.03,0x315577,2)
  }
 }
 at(pose(9.1,0,-41),()=>{
  lathe(0,0,0,[[0,1.75],[9,1.30],[13,.78],[15,.29]],0x37749b,10,2);
  for(let i=0;i<10;i++){const a=i*PI/5;line([1.7*sin(a),0,1.7*cos(a)],[.58*sin(a),14,.58*cos(a)],.06,ivory)}
  cyl(0,15.45,0,.07,1.65,iron,6);cyl(0,16.28,0,.10,.2,0xff5243,6,.08,1)
 });
 // 해협을 건너는 다리
 at(pose(18,0,-26,-.22),()=>{
  box(0,1.45,0,35,.48,1.42,0x9a6a57);
  box(0,1.67,0,35,.1,1.47,cream);
  for(let i=-15;i<17;i+=4)box(i,.25,0,.26,2.4,.7,stone);
  for(const k of [-10,2,14])for(const z of [-.56,.56]){
   box(k,2.8,z,.32,7.3,.32,0xdb7a4e);
   box(k,5.9,0,.32,.23,1.25,cream);
   for(let i=-5;i<6;i++)if(i&&z>.1)line([k,6-.31*abs(i),z],[k+i,1.73,z],.035,cream)
  }
 });
 const skyline=done();
 // 낮은 바위섬 위의 줄무늬 등대와 등지기 집
 const [lx,ly,lz]=LIGHT;
 at(pose(lx,0,lz),()=>{
  for(let i=0;i<36;i++){
   const a=i*TAU/36,x=sin(a)*(3.4+rnd()),z=cos(a)*(2.1+rnd());
   rock(x,-.65+rnd()*.29,z,.52+rnd()*.76,pick([0x635b65,0x757177,0x4c5a65,0x50605a]));
  }
  ball(0,-.58,0,4.4,2.19,2.95,0x607952,15,7,.58);
  for(let i=0;i<18;i++){const a=rnd()*TAU;shrub(sin(a)*3.32,.65+rnd()*.27,cos(a)*1.94,.4+rnd()*.44)}
  for(const x of [-3.2,-2.4,2.95])tree(x,.63,-.65,2.2+rnd()*1.72,true);
  box(1.7,1.62,.51,1.4,1.42,1.27,light);
  for(let i=-1;i<2;i++)box(1.66+i*.43,1.79,1.18,.29,.43,.08,glass,2);
  for(const i of [-1,1])at(pose(1.7,2.35,.5+i*.39,0,i*.46),()=>box(0,0,0,1.74,.14,.94,red));
  box(2.11,2.55,.55,.23,.58,.26,wood);
  lathe(0,0,0,[[1,1.43],[1.61,1.3],[1.72,1.09]],stone,16);
  for(let i=0;i<5;i++){
   const R=1.10-.075*i;
   cyl(0,2.17+.92*i,0,R,.925,i%2?red:light,22,R-.075);
   if(!(i%2))for(let j=0;j<4;j++)at(pose(0,2.15+.92*i,0,j*PI/2+.25),()=>{
    box(0,0,R-.025,.237,.415,.064,iron);box(0,.01,R+.01,.13,.30,.025,0xffcc73,1)
   })
  }
  lathe(0,6.27,0,[[0,.725],[.32,.99],[.37,1.07],[.49,1.07]],iron,22);
  for(const y of [6.70,6.98,7.26])cyl(0,y,0,1.035,.039,y>7?brass:iron,24);
  cyl(0,7.08,0,.68,.72,red,20,.7);
  for(let i=0;i<14;i++){
   const a=i*TAU/14;box(1.01*sin(a),7.0,1.01*cos(a),.045,.56,.045,iron)
  }
  cyl(0,ly,0,.64,.85,0xffdf91,16,.64,1);
  for(let i=0;i<8;i++)box(.66*sin(i*PI/4),ly,.66*cos(i*PI/4),.065,.87,.065,iron);
  lathe(0,8.1,0,[[0,.78],[.14,.85],[.25,.59],[.52,.30],[.58,.11]],red,16);
  cyl(0,8.24,0,.85,.045,cream,16);cyl(0,8.88,0,.042,.78,iron,6);
  ball(0,9.22,0,.105,.14,.105,brass,8,5);flag(-1.75,2.48,.52,1.4,red)
 });
 const lighthouse=done();
 // 같은 돛배를 물결 위의 여러 자리에 띄운다.
 function sloop(c){
  lathe(0,0,0,[[0,.28,1.02],[.40,.58,1.48],[.54,.61,1.54]],wood,12);
  lathe(0,.4,0,[[0,.58,1.48],[.09,.63,1.56]],cream,12);
  box(0,.65,.36,.70,.34,.85,jade);box(0,.85,.36,.79,.10,.95,cream);
  cyl(0,1.99,0,.039,3.25,wood,7,.023);
  for(const k of [-1,1]){
   const top=[0,3.55-Number(k<0)*.4,k*.04],low=[0,1.02,k*.05],end=[0,.99,k*(k>0?1.42:1.18)],b=[.25,1.68,k*.55];
   tri(top,low,b,k>0?cream:c);tri(end,top,b,k>0?light:c);tri(low,end,b,k>0?ivory:c);
   line([0,3.33,0],[0,.56,k*1.39],.011,brass);
   line(low,end,.023,wood)
  }
  tri([0,3.56,.0],[0,3.82,0],[.07,3.63,.69],red)
 }
 sloop(0xc74a30);const sail=done();
 // 갈매기
 for(const d of [-1,1]){
  tri([0,0,.15],[d*.29,.11,-.02],[0,0,-.12],light,5);
  tri([d*.29,.11,-.02],[0,0,.15],[d*.62,.04,.12],light,5);
  tri([d*.53,.05,.11],[d*.62,.04,.12],[d*.69,.01,.15],iron)
 }
 const gull=done();

 // 산책로는 부두와 광장, 부채꼴 방향 표식으로 이어진다.
 for(let j=0;j<18;j++){
  const z=-5.49-j*.305;
  box(0,-.094,z,3.52,.18,.296,pick([0xae7851,0xb88c61,0xad784f,0xba8362,0xbb8b65]),4);
  for(const i of [-1,1]){
   if(j%2)box(1.26*i,.002,z,.045,.008,.045,iron);
   if(j%4===0||j===17){
    const x=1.62*i;
    cyl(x,-.11,z,.112,1.98,wood,9,.104);
    cyl(x,.86,z,.128,.11,brass,9);
    for(let n=0;n<3;n++)cyl(x,.65-n*.046,z,.121,.035,ivory,9);
    if(j>0){
     const a=z+(j===17?.305:1.22),m=(z+a)/2;
     line([x,.65,z],[x,.53,m],.037,ivory);line([x,.53,m],[x,.65,a],.037,ivory)
    }
   }
  }
 }
 for(const d of [-1,1]){
  object(1.63*d,-8.22,2.42,.26,()=>lamp(1.63*d,0,-8.22,2.42));
  for(let i=0;i<14;i++){
   const x=d*(2+i*.69),z=-5.12;
   if(!(i%4)){box(x,.46,z,.28,.96,.32,stone);box(x,.94,z,.34,.08,.36,ivory)}
   else box(x,.42,z,.098,.8,.1,iron);
   if(i<13)box(x+d*.345,.77,z,.695,.097,.123,wood);
   rock(x,-.7,z-.56,.49+rnd()*.47)
  }
  for(let j=0;j<5;j++)box((1.56-j*.024)*d,.136,-6.5+j*.24,.41,.29,.23,oak);
  object(3.8*d,-4.32,4.11,1.96,()=>tree(3.8*d,0,-4.32,4.11,false,d<0));
  shrub(2.84*d,.24,-4.45,.64,true);
  for(let j=0;j<2;j++)shrub((4.41+j)*d,.3,-4.46,.96,true);
  object(d*2.22,-5.02,2.65,.3,()=>lamp(d*2.22,0,-5.02,2.65))
 }
 const dock=done();
 // 큰길과 광장에 깐 돌
 box(0,-.67,15.75,22,1.25,3.98,0x715c53);
 box(0,-.081,15.75,22,.198,3.98,0x62954a);
 box(0,-.004,14.81,22,.078,.33,stone);
 box(0,-.72,4.6,22,1.36,19.95,0x876f61);
 for(let j=0;j<25;j++){
  const z=-5.0+.8*j;
  for(let i=-6;i<=6;i++){
   const x=i*1.6+(j%2)*.8;
   const on=abs(x)<2.62||abs(z-2.4)<1.26;
   const c=on?pick([0xeed4a8,0xe6c799,0xe5c49d,0xdeb78d,0xf1d0a0]):pick([0xbf9879,0xc6a383,0xd2ac8a]);
   box(x,-.051,z,1.586,.1,.789,c,4)
  }
 }
 for(const d of [-1,1]){
  for(let i=0;i<2;i++){
   const x=2.04+i*.16;
   box(x*d,.002,3,.056,.007,16.5,i?light:oak);
   box(0,.002,2.55+x*d*.61,19,.008,.057,i?light:oak)
  }
  box(d*10.1,.09,4.4,1.5,.28,19.1,0x579254);
  box(d*9.4,.12,4.4,.12,.26,19.6,stone);
  for(let i=0;i<10;i++){
   const x=d*(10.02+rnd()*.32),z=-4.24+i*1.96,h=3+rnd()*3.1;
   object(x,z,h,h*.48,()=>tree(x,0,z,h,i%3!==0,i===3||i===6))
  }
  for(let j=0;j<6;j++){
   const x=(2.63+.129*rnd())*d,z=1.05+j*.72;
   if(j===2||j===3)continue;
   box(x,.19,z,.58,.38,.68,0xa87651);box(x,.36,z,.63,.09,.74,ivory);
   shrub(x,.535,z,.404,true)
  }
  for(let j=0;j<2;j++){
   const z=j?3.85:1.18;
   object(3.42*d,z,2.85,.31,()=>lamp(3.42*d,0,z,2.85));
   object(4.68*d,z,4,1.9,()=>tree(d*4.68,0,z,j?3.65:3.93,false,(d===-1)!==!!j))
  }
  for(const x of [2.78,3.8]){
   shrub(x*d,.25,8.62,.54,true);shrub(x*d,.25,-3.52,.48)
  }
  for(let i=0;i<8;i++){
   const x=7.35*d,z=1.32+i*.38;
   box(x,.21,z,.18,.45,.09,iron)
  }
  box(7.35*d,.56,2.6,.26,.13,2.8,oak);
  for(const z of [1.32,3.91]){
   box(6.2*d,.27,z,2.34,.54,.84,stone);
   box(6.2*d,.55,z,2.44,.15,.93,ivory);
   for(let i=0;i<5;i++)shrub((5.24+.49*i)*d,.74,z,.36,true)
  }
 }
 for(let j=0;j<11;j++){
  const x=-10+2*j,h=3.83+rnd()*2.8;
  object(x,16.85,h,h*.48,()=>tree(x,0,16.85,h,j%2,j%3===1))
 }
 // 광장 바닥의 나침반. 검은 돌과 놋쇠를 번갈아 박았다.
 const center=2.47;
 cyl(0,.008,center,1.74,.012,0x356975,48);
 hoop(0,.018,center,1.68,.045,amber,48);
 hoop(0,.021,center,1.41,.045,brass,48);
 hoop(0,.021,center,1.07,.04,brass,48);
 for(let i=0;i<32;i++){
  at(pose(0,0,center,i*TAU/32),()=>{
   box(0,.024,1.528,.04,.01,i%4?.088:.195,cream);
   if(i%4===0){
    const t=i%8===0?1.345:.903;
    tri([0,.031,t],[0,.031,0],[.22,.031,.28],amber);
    tri([0,.031,t],[-.22,.031,.28],[0,.031,0],ivory);
   }
  })
 }
 cyl(0,.04,center,.21,.03,cream,16);cyl(0,.064,center,.13,.023,brass,16);
 for(let j=0;j<120;j++){
  const x=(rnd()-.5)*6.2,z=rnd()*14-4.6;
  if(abs(x)<1.9&&abs(z-2.47)<2)continue;
  tri([x,.015,z],[x+.065,.015,z+.046],[x+.09,.016,z-.072],pick([0xffc14a,0xc27939,0xce9e61]))
 }
 const land=done();

 function entry(wall,d,theme){
  box(0,.125,d+.32,2.4,.25,.9,stone);
  box(0,.247,d+.17,2.20,.16,.71,ivory);
  box(0,.332,d+.14,2,.093,.58,cream);
  box(0,1.264,d+.05,1.48,1.956,.19,theme);
  for(const i of [-1,1]){
   box(.34*i,1.25,d+.16,.59,1.755,.05,wall);
   box(.34*i,1.38,d+.2,.53,1.32,.04,glass,2);
   box(.34*i,1.38,d+.225,.48,.033,.03,brass);
   box(.09*i,1.15,d+.24,.048,.34,.055,amber)
  }
  box(0,2.26,d+.16,1.99,.155,.56,theme);
  box(0,2.35,d+.24,2.04,.063,.57,amber)
 }
 function windowGrid(x,y,z,w,h,cols,rows,theme){
  box(x,y,z,w+.11,h+.105,.105,theme);
  box(x,y,z+.06,w,h,.04,glass,2);
  for(let i=1;i<cols;i++)box(x-w/2+w*i/cols,y,z+.102,.048,h,.04,theme);
  for(let i=1;i<rows;i++)box(x,y-h/2+h*i/rows,z+.10,w,.049,.035,theme)
 }
 function cornice(y,w,d,c,trim=brass){
  box(0,y,0,w+.32,.226,d+.35,c);
  box(0,y+.14,0,w+.42,.071,d+.43,trim)
 }
 function clock(x,y,z,r){
  beam([x,y,z],[x,y,z+.13],r+ .09,brass,20);
  beam([x,y,z+.14],[x,y,z+.16],r,cream,20);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   box(x+.85*r*sin(a),y+.85*r*cos(a),z+.18,.036,.045,.045,wood)
  }
  line([x,y,z+.20],[x+r*.34,y+r*.22,z+.20],.031,iron);
  line([x,y,z+.20],[x-r*.57,y+r*.42,z+.20],.027,iron)
 }
 function roof(y,w,d,color){
  for(const k of [-1,1]){
   const a=[-w*.47,y,k*d*.5],b=[w*.47,y,k*d*.5],c=[w*.30,y+.87,0],u=[-w*.30,y+.87,0];
   quad(a,b,c,u,color);
   beam(a,b,.085,iron,8);
   for(let i=-10;i<=10;i++){
    const x=i/20;
    beam([x*w*.94,y+.02,k*d*.5],[x*w*.6,y+.9,0],.041,tint(color,.76),6)
   }
   tri([k*w*.47,y,-d*.5],[k*w*.47,y,d*.5],[k*w*.3,y+.87,0],color)
  }
  box(0,y-.068,0,w,.17,d,wood);box(0,y-.18,0,w-.14,.077,d-.12,cream);
  line([-w*.35,y+.88,0],[w*.35,y+.88,0],.11,iron)
 }
 function bank(){
  const w=4.54,d=3.54;
  box(0,1.89,0,w,3.69,d,ivory);
  cornice(.17,w,d,stone,ivory);
  cornice(3.54,w,d,cream);
  for(const i of [-1,1]){
   windowGrid(i*1.47,1.88,d/2,.92,2.34,2,3,jade);
   for(let j=0;j<3;j++)at(pose(i*w/2,1.85,(j-1)*1.08,i*PI/2),()=>windowGrid(0,0,0,.73,2.36,2,3,jade));
  }
  entry(wood,d/2,jade);
  for(const x of [-2.05,-.89,.89,2.05]){
   lathe(x,.28,d/2+.34,[[0,.27],[.22,.27],[.32,.19],[2.64,.148],[2.81,.225],[2.92,.24]],cream,10);
   for(const k of [.61,2.91,3.06])cyl(x,k,d/2+.34,.20,.08,brass,10);
  }
  box(0,3.32,d/2+.28,4.93,.34,1.06,jade);box(0,3.53,d/2+.28,5.08,.097,1.19,amber);
  const l=[-2.56,3.61,d/2+.90],r=[2.56,3.61,d/2+.90],v=[0,4.55,d/2+.90];
  tri(l,r,v,cream);line(l,v,.12,jade);line(v,r,.12,jade);
  beam([0,3.96,2.69],[0,3.96,2.81],.47,brass,20,.47,3);
  beam([0,3.96,2.82],[0,3.96,2.85],.39,0xe28523,20);
  for(const i of [-1,1]){
   line([0,4.16,2.91],[i*.126,3.79,2.91],.04,cream);
   line([i*.126,3.79,2.91],[i*.25,4.16,2.91],.04,cream)
  }
  line([-.31,3.99,2.91],[.31,3.99,2.91],.03,cream);
  cyl(0,4.08,0,1.79,.87,jade,16);cyl(0,4.42,0,1.93,.185,brass,16);
  lathe(0,4.52,0,[[0,1.81],[.48,1.69],[1.02,1.33],[1.40,.69],[1.53,.17]],0x23988c,16);
  for(let i=0;i<8;i++){
   const a=i*PI/4,U=[[4.54,1.83],[5,1.71],[5.56,1.35],[5.94,.73],[6.08,.14]].map(([h,r])=>[r*sin(a),h,r*cos(a)]);
   for(let j=0;j<4;j++)line(U[j],U[j+1],.035,brass)
  }
  ball(0,6.18,0,.16,.29,.16,amber);flag(0,6.70,0,1.34,jade)
 }
 function exchange(){
  const w=4.64,d=3.69;
  box(0,1.48,0,w,2.97,d,0x365369);entry(brass,d/2,iron);
  for(const i of [-1,1]){
   windowGrid(i*1.58,1.37,d/2,1.04,1.76,3,2,iron);
   box(i*2.16,1.6,d/2+.105,.21,3.18,.25,cream)
  }
  cornice(.18,w,d,iron);cornice(2.74,w,d,iron,amber);
  for(let j=0;j<4;j++){
   const q=w-.46*j,h=2.77+1.55*j;
   box(0,h+.75,0,q,1.55,d-.24*j,0x1f627c,2);
   for(let i=-4;i<=4;i++)box(i*(q-.15)/8,h+.75,0,.074,1.55,d-.24*j+.1,i%2?0x347e8e:ivory);
   cornice(h+1.42,q-.16,d-.24*j-.24,0x17354b,brass)
  }
  box(0,3.71,d/2+.12,w-.13,1.59,.23,brass);
  box(0,3.71,d/2+.275,w-.30,1.45,.13,0x092e42);
  const graph=[.24,.3,.64,.49,.59,.78,.62,.86,.76,.91,1.18];
  let tail;
  for(let i=0;i<graph.length;i++){
   const x=-1.79+.36*i,t=graph[i],q=[x,3.09+t,2.25];
   box(x,3.08+t*.29,2.23,.188,t*.58,.04,i&&t<graph[i-1]?0x228e88:0xb84124);
   if(tail)beam(tail,q,.04,0xffc652,6,.04,1);
   tail=q
  }
  box(0,9.25,0,1.64,.56,1.47,iron);cyl(0,10.13,0,.085,1.6,brass,8,.035);ball(0,10.99,0,.12,.12,.12,red,6,4,0,1)
 }

 function avenue(id){
  const hall=id==='log',home=id==='home',work=id==='work',w=4.76,d=3.86,theme=work?0x45617a:hall?0x7a3629:home?0xb64629:0x216059;
  const rows=work?4:2;
  box(0,rows*1.08,0,w,rows*2.16,d,home?cream:hall?0xd38662:ivory);
  for(let j=0;j<rows;j++){
   for(let i=-1;i<=1;i++){
    if(i||j)windowGrid(i*1.55,1.32+j*2.16,d/2,1.17,j?1.34:1.24,3,2,theme);
    for(const k of [-1,1])at(pose(k*w/2,1.29+j*2.16,i*1.22,k*PI/2),()=>windowGrid(0,0,0,.82,1.28,2,2,theme))
   }
   cornice(j*2.16+.12,w,d,theme,j?ivory:stone)
  }
  for(const x of [-2.23,-.74,.74,2.23])box(x,rows*1.08,d/2+.09,.136,rows*2.16,.19,work?stone:wood);
  entry(wood,d/2,theme);
  if(!work){
   roof(4.43,w+.6,d+.62,home?0xc7533c:iron);
   if(hall){
    box(0,5.25,1.2,1.86,2.58,1.56,cream);
    roof(6.62,2.42,2.25,jade);clock(0,5.67,2.05,.59);
   }else{
    box(1.45,4.85,-.33,.48,.96,.60,wood);
    for(let i=-4;i<=4;i++){
     at(pose(i*.51,2.44,2.27,0,.30),()=>box(0,0,0,.51,.11,.86,i%2?theme:cream))
    }
   }
  }else{
   cornice(8.61,w,d,theme);box(-.95,9.08,.04,1.54,.94,1.73,stone);flag(.77,9.23,.03,1.52,red);
   clock(0,3.48,2.05,.67)
  }
 }
 // 평수에 따라 동의 폭과 층, 점포는 기존 사무실 확장 기준에 따라 외관이 변한다.
 function apartment(kind,size){
  const own=kind==='own',level=houseSize(size),w=4.05+level*.32,d=3.53;
  const floors=own?3+level:2+level,facade=own?0xffe1b2:0xcad5db;
  const paint=own?[0x347470,0x20558b,0x98402c][level]:0x3b6673;
  box(0,floors*1.065,0,w,floors*2.13,d,facade);
  for(let j=0;j<floors;j++){
   const h=1.28+2.13*j;
   for(const k of [-1,1]){
    windowGrid(k*(w/2-.735),h,d/2,1.08,1.31,2,2,paint);
    for(let m of [-1,1])at(pose(k*w/2,h,m*.84,k*PI/2),()=>windowGrid(0,0,0,1.04,1.22,2,2,paint))
   }
   if(j){
    windowGrid(0,h,d/2,1.04,1.31,2,2,paint);
    box(0,h-.77,d*.5+.30,w-.02,.12,.8,ivory);
    box(0,h-.42,d*.5+.66,w-.16,.052,.052,own?brass:iron);
    for(let k=-6;k<=6;k++)box(k*(w-.23)/12,h-.585,d*.5+.66,.033,.374,.04,paint);
    for(const k of [-1,1]){
     box(k*(w/2-.64),h-.63,d*.5+.48,.72,.21,.25,wood);
     shrub(k*(w/2-.64),h-.42,d*.5+.46,.29,own)
    }
   }
   cornice(j*2.13+.083,w,d,paint,ivory)
  }
  const roofY=2.13*floors;
  entry(wood,d/2,paint);
  cornice(roofY,w,d,paint,own?amber:ivory);
  if(own){
   box(-.99,roofY+.61,-.41,1.72,.99,1.77,cream);
   roof(roofY+1.28,2.12,2.14,paint);
   flag(.33,roofY+1.13,.23,1.18,red);
   tree(1.4,roofY+.21,-.69,1.66,true);
   for(const k of [-1,1])shrub(k*1.48,.39,d/2+.39,.40,true)
  }else roof(roofY+.26,w+.43,d+.41,paint)
 }
 function storefront(kind,stage){
  const paint=shopCoat(kind),w=4.68,d=3.76,z=d/2,h=2.87+stage*1.92;
  box(0,h/2,0,w,h,d,kind==='food'?0xffd093:0xdce1d2);
  for(let j=0;j<=stage;j++){
   const y=j?2.03+1.92*j:1.28;
   for(const i of [-1,1]){
    for(const s of [-1,1])at(pose(i*w/2,y,s*.81,i*PI/2),()=>windowGrid(0,0,0,1.15,1.21,2,2,paint));
    windowGrid(i*1.52,y,z,1.14,j?1.14:1.61,3,2,paint)
   }
   if(j)windowGrid(0,y,z,1.07,1.14,3,2,paint);
   cornice(j?1.02+j*1.92:.14,w,d,paint,brass)
  }
  entry(wood,z,paint);
  for(let j=-5;j<=5;j++){
   at(pose(j*.442,2.49,z+.50,0,.26),()=>box(0,0,0,.444,.096,1.14,j%2?paint:light));
   box(j*.442,2.24,z+1.028,.44,.25,.055,j%2?paint:light)
  }
  cornice(h,w,d,paint,brass);
  if(kind==='food'){
   roof(h+.25,w+.58,d+.5,red);
   for(let i of [-1,1]){
    beam([i*2.09,2.39,z+.75],[i*2.09,1.78,z+.75],.03,ink);
    ball(i*2.09,1.65,z+.75,.163,.24,.17,red,9,5,0,1)
   }
  }else{
   box(-1.38,h+.49,-.86,1.33,.66,1.11,stone);flag(1.33,h+1.02,-.67,1.39,paint)
  }
  // 가게가 커지면 간판의 등과 황동 테두리도 늘어난다.
  if(stage){
   box(0,3.027,z+.262,2.592,1.071,.26,stage===2?amber:iron);
   for(const s of [-1,1]){
    for(let i=0;i<stage+1;i++){
     const x=s*(1.476+i*.277);
     beam([x,3.03,z+.043],[x,3.031,z+.612],.103,brass,8);
     ball(x,3.04,z+.63,.094,.13,.099,light,8,4,0,1)
    }
    if(stage===2){
     for(let j=0;j<=9;j++)ball(s*(.119+.119*j),3.55,z+.44,.041,.064,.045,amber,5,4,0,1)
    }
   }
  }
  // 가게의 업종을 멀리서도 알아보는 돌출 간판.
  box(0,3.02,z+.34,2.41,.89,.22,brass);box(0,3.02,z+.49,2.32,.78,.12,paint);
  at(pose(0,3.04,z+.63),()=>{
   for(const s of [-1,1])box(.76*s,0,0,.54,.056,.06,cream);
   if(kind==='food'){
    cyl(0,-.142,0,.141,.22,ivory,12,.316,1);
    for(const s of [-1,0,1])line([.124*s,.045,0],[.14*s+.045,.23,0],.021,light)
   }else if(kind==='shop'){
    box(0,0,0,.51,.43,.16,red);box(0,0,.09,.061,.46,.046,amber);box(0,.08,.096,.54,.054,.05,amber);
    for(const s of [-1,1])ball(s*.081,.237,.056,.088,.079,.049,brass)
   }else if(kind==='sign'){
    for(const s of [-1,1])line([.26*s,0,0],[.08*s,.27,0],.035,amber);
    box(0,-.115,0,.53,.25,.12,light);box(0,-.116,.074,.32,.06,.033,paint)
   }else{
    box(0,0,0,.321,.52,.15,iron);box(0,.04,.081,.26,.369,.05,0x62e3ec,1);box(0,-.19,.081,.088,.034,.052,light)
   }
  })
  for(const s of [-1,1]){
   if(kind==='shop')box(s*1.47,.43,z+.47,.58,.65,.68,0xbc8153);
   else{cyl(s*1.58,.289,z+.45,.17,.56,paint,8,.263);shrub(s*1.58,.65,z+.45,.334,true)}
  }
 }

 const buildings=[[-5.39,-1.79,.82,bank],[5.39,-1.79,-.82,exchange],[-5.94,6.50,2.22],[5.94,6.50,-2.22],[-2.70,13.12,PI],[2.7,13.12,PI]].map(([x,z,a,build],i)=>{
  at(pose(x,0,z,a),()=>{if(build)build();else avenue(places[i].id)});
  return {x,z,a,h:11,r:3.18,id:places[i].id,model:done(),variant:""}
 });
 // 작은 길잡이와 길 끝에 세운 표식
 hoop(0,.078,0,.50,.026,0xffcb58,32,1);hoop(0,.079,0,.427,.015,0xffedbe,32,1);
 const circle=done();
 lathe(0,0,0,[[0,.001],[.29,.145],[.38,.001]],amber,5,1);
 const goal=done();
 const objects=[...buildings,...props];
 function relight(){renderer.shade([land,dock,...objects.map(b=>b.model)])}
 relight();
 let parked=null,borough=null;
 function change(S){
  let touched=false;
  const state=G.LATE.district(S);
  if(borough?.style!==state.style){
   borough?.release();borough=makeBorough(renderer,S,state);touched=true
  }
  const b=buildings[2],a=buildings[3],kind=S.home.k,size=S.home.t||'sm',level=businessScale(S);
  function swap(o,identity,height,build){
   if(identity===o.variant)return;
   at(pose(o.x,0,o.z,o.a),build);
   o.model.remove();o.model=done();o.variant=identity;o.h=height;touched=true
  }
  swap(a,kind==='rent'?'':kind+size,kind==='own'?(3+houseSize(size))*2.13+2.36:kind==='rent'?5.6:(2+houseSize(size))*2.13+1.13,
   ()=>kind==='rent'?avenue('home'):apartment(kind,size));
  swap(b,S.biz?S.biz.k+level:'',S.biz?4.6+1.92*level:10.2,()=>S.biz?storefront(S.biz.k,level):avenue('work'));
  if((parked?.variant||'')!==(S.cx?.k?S.cx.k+(S.harbor?.paints?.[S.cx.k]||''):'')){
   parked?.remove();parked=S.cx?makeCar(renderer,S.cx.k,S.harbor?.paints?.[S.cx.k]):null;
   if(parked)parked.variant=S.cx.k+(S.harbor?.paints?.[S.cx.k]||'');touched=true
  }
  if(touched)relight();
  return touched
 }
 function scene(draw,F,mirror){
  const t=F.clock;
  if(!mirror)street(draw,F,t);
  // 위에서 볼 때 수평선 너머의 물체는 시야에 없다.
  if(F.top)return;
  draw(lighthouse);draw(skyline);
  if(borough&&!F.cover)borough.drawAll(draw,t,pose(-16.91,0,-26.32,.31));
  for(const [x,z,a,k] of [[2.45,-14.5,-.98,1],[-8.6,-19,.79,.8],[12.3,-14,1.81,.84],[-16,-6,-.38,.9]]){
   const m=pose(x+.19*sin(t*.23+z),-.84+.046*cos(t*1.38+z),z,a+.015*sin(t),.028*sin(t+x),.024*cos(t*.74+x));
   for(let i=0;i<3;i++)m[i]=mul(m[i],k);
   draw(sail,m)
  }
  if(mirror)return;
  for(let i=0;i<7;i++){
   const x=sin(t*.122+1.8*i)*6.1;
   draw(gull,pose(x,4.18+sin(i*4.1+t*.64)+i*.38,-18.2+cos(i*2+t*.16)*5,-.57+.38*sin(t*.32+i),.41*sin(2*t+i),.38*sin(t*.72+i)))
  }
 }
 function street(draw,F,t){
  const [x,,z]=F.hero,d=minus(F.eye,F.hero),D=d[0]**2+d[2]**2;
  F.hidden=[];
  for(const b of objects){
   if(F.cover&&!b.pier)continue;
   if(!F.top&&!F.cover){
    // 나무와 가로등도 주인공부터 카메라까지의 구간을 막으면 잠시 숨긴다.
    const rx=b.x-x,rz=b.z-z,k=(rx*d[0]+rz*d[2])/D;
    if(k>0&&hypot(rx-d[0]*min(1,k),rz-d[2]*min(1,k))<b.r+.42){
     if(b.id)F.hidden.push(b.id);
     continue
    }
   }
   if(F.visible([b.x,b.h*.5,b.z],hypot(b.r,b.h*.56)))draw(b.model)
  }
  if(!F.cover){
   if(parked&&F.visible([5.21,.74,9.68],2.2))parked.draw(draw,pose(5.21,0,9.68,-PI*.5));
   draw(circle,pose(x,0,z));
   if(F.target)draw(goal,pose(F.target[0],.26+.12*sin(t*5),F.target[1],t*1.8));
   draw(land)
  }
  draw(dock)
 }
 scene.change=change;scene.panorama=(draw,t)=>borough?.drawAll(draw,t);
 // 항구와 바닷길에서 같은 등대와 배를 쓴다.
 scene.far=(draw,x=0,z=0)=>draw(skyline,pose(x,0,z));
 scene.light=(draw,x,z,scale=1)=>{
  const T=pose(x-scale*lx,0,z-scale*lz);
  for(let k=0;k<3;k++)T[k]=mul(T[k],scale);
  draw(lighthouse,T)
 };
 scene.ship=(draw,x,z,yaw,t,scale=1)=>{
  const T=pose(x,-.80+.035*sin(t),z,yaw,.036*cos(t),.033*sin(t));
  for(let k=0;k<3;k++)T[k]=mul(T[k],scale);
  draw(sail,T)
 };
 scene.bird=(draw,x,y,z,t)=>draw(gull,pose(x,y+.14*cos(t),z,.26+.52*sin(t*.55),.14*sin(t*3),.19*sin(t)));

 scene.portrait=(draw,F,id)=>{
  const b=buildings.find(o=>o.id===id);
  draw(land);draw(b.model);draw(skyline);
  for(const q of props)if(abs(q.x)>9||q.z>15)draw(q.model);
  if(parked&&id==='home')parked.draw(draw,pose(5.21,0,9.68,-PI*.5))
 };
 scene.view=(id,aspect,angle)=>{
  const b=buildings.find(v=>v.id===id);
  const a=b.a+.26+angle;
  const dist=max(b.h*1.11,6/max(.64,aspect),7.35)+2.2;
  return aim([b.x+sin(a)*dist,b.h*.60+1.42,b.z+cos(a)*dist],[b.x,b.h*.476,b.z],.985,aspect)
 };
 return scene
}

// 옷과 신발, 가방은 관절에 붙인다. 걷는 동안 어깨와 골반이 반대로 움직인다.
function makeWalker(renderer,g,look,wardrobe={}){
 const {at,box,tri,quad,cyl,lathe,ball,beam,finish}=geometry();
 const meshes=[],part=()=>{const b=renderer.mesh(finish());meshes.push(b);return b};
 const woman=g==='f',old=look>=8,off=look===6||old,graying=look>=3&&look!==7;
 const hair=wardrobe.hair||(old?0xbdb3a2:graying?0x504747:0x2b1e24),skin=0xf1ad83,coat=wardrobe.coat||(off?0x69785b:woman?0x215864:look===5?0x513735:0x263b58);
 const trouser=off?0x685145:woman?0x213845:0x19273d;
 const w=woman?.94:1;
 // 윗옷과 깃, 넥타이, 사원증
 lathe(0,0,0,[[-.095,.215*w,.143],[.12,.183*w,.129],[.39,.245*w,.142],[.48,.249*w,.12],[.536,.11,.086]],coat,14);
 cyl(0,.556,0,.084,.168,skin,12);
 if(!wardrobe.casual&&!(woman&&wardrobe.wedding)){
 tri([-.115,.49,.108],[0,.12,.148],[.115,.49,.108],light);
 for(const d of [-1,1]){
  tri([.12*d,.53,.09],[.19*d,.394,.125],[.012*d,.093,.162],tint(coat,1.43));
  tri([.101*d,.54,.076],[0,.47,.155],[.072*d,.399,.149],cream);
  box(.128*d,.071,.109,.092,.019,.019,tint(coat,1.53))
 }
 if(!off&&!wardrobe.wedding){
  lathe(0,0,.155,[[.185,.003,.008],[.231,.044,.014],[.417,.019,.011],[.451,.034,.015],[.474,.02,.014]],woman?amber:0xba4e36,6);
  box(-.124,.298,.146,.092,.075,.016,ivory);box(-.124,.33,.157,.09,.016,.018,jade);
 }
 for(let i=0;i<2;i++)ball(0,.13-i*.096,.146,.014,.014,.011,amber,6,3);
 if(wardrobe.wedding){
   for(const s of [-1,1])ball(s*.04,.454,.157,.048,.032,.019,0x282130,7,4);
   ball(.16,.361,.15,.041,.044,.034,red,7,5);
   ball(0,.451,.165,.022,.024,.026,brass)
  }
 }
 if(wardrobe.casual){
  lathe(0,0,0,[[-.08,.223*w,.153],[.20,.22*w,.158],[.44,.256*w,.17],[.535,.116,.11]],coat,12);
  cyl(0,.526,0,.123,.063,wardrobe.scarf||amber,12);
  box(.066,.402,.155,.053,.184,.035,wardrobe.scarf||amber);
  for(const i of [-1,1])box(0,.12+.035*i,.156,.307,.024,.018,wardrobe.scarf||amber);
 }
 if(wardrobe.wedding&&woman){
  lathe(0,0,0,[[-.86,.466,.414],[-.78,.465,.402],[-.15,.201,.166],[.224,.196,.149],[.451,.238,.153]],light,16);
  cyl(0,.045,0,.213,.075,brass,14);
  for(let j=-3;j<=3;j++)ball(.028*j,.418+.007*j*j,.159,.018,.018,.021,amber,8,4)
 }
 if(wardrobe.chef){
  box(0,.17,.153,.31,.39,.045,cream);
  for(let i of [-1,1])box(.135*i,.434,.143,.044,.16,.041,cream)
 }
 const torso=part();
 // 머리, 눈썹, 귀와 옆머리
 lathe(0,0,0,[[.018,.057,.082,.041],[.087,.146,.15,.024],[.20,.186,.176],[.318,.181,.176],[.406,.135,.146],[.438,.03,.053]],skin,16);
 for(const i of [-1,1]){
  ball(i*.18,.172,0,.031,.055,.037,skin);
  ball(i*.074,.189,.163,.022,.029,.011,ink,8,4);
  ball(i*.068,.20,.173,.006,.007,.004,light,5,3);
  beam([i*.04,.23,.177],[i*.109,.234,.143],.009,hair,5,.011);
  if(woman)ball(i*.183,.126,.018,.017,.023,.015,amber,6,4)
 }
 beam([0,.182,.171],[0,.133,.19],.01,0xe69a6c,6,.023);
 for(const s of [-1,1]){
  beam([s*.041,.097,.163],[0,.087,.175],.007,0x904139,6);
  ball(s*.115,.141,.139,.036,.014,.012,0xeb936e,7,3)
 }
 ball(0,.316,-.046,.205,.191,.199,hair,13,7,.08);
 ball(0,.232,-.084,.191,.181,.151,hair,12,6);
 for(const i of [-1,1]){
  ball(.17*i,.293,.013,.046,.131,.122,hair,9,5);
  at(pose(i<0?-.065:.128,.364,.109,0,0,i<0?.36:-.58),()=>ball(0,0,0,i<0?.144:.086,.061,.085,hair,10,4))
 }
 if(woman){
  ball(0,.156,-.157,.214,.21,.122,hair,12,7);
  ball(0,.242,-.256,.122,.122,.12,hair,10,6);
  for(const i of [-1,1])ball(i*.182,.118,-.038,.038,.172,.118,hair,8,6)
 }
 if(old||look===2){
  for(const i of [-1,1])for(let j=0;j<12;j++){
   const p=t=>[i*.079+.064*cos(t),.187+.055*sin(t),.186];
   beam(p(j*PI/6),p((j+1)*PI/6),.005,brass,5)
  }
  box(0,.192,.186,.04,.009,.009,brass)
 }
 if(wardrobe.chef){
  cyl(0,.47,0,.214,.137,light,14);
  for(let k=-1;k<=1;k++)ball(k*.141,.566,0,.145,.15,.18,light,8,5)
 }
 if(wardrobe.wedding&&woman){
  for(let k=-4;k<=4;k++)ball(.044*k,.48-.005*k*k,.066,.04,.043,.04,k%2?cream:0xffb2a2,6,4)
 }
 if(wardrobe.cap){
  lathe(0,0,-.034,[[.368,.236],[.458,.232],[.527,.167],[.562,.082]],wardrobe.cap,14);
  ball(0,.386,.137,.231,.031,.218,wardrobe.cap,11,4)
 }
 const head=part();
 lathe(0,0,0,[[-.38,.067,.071],[-.32,.078,.078],[-.022,.09,.09],[.044,.062,.066]],coat,10);
 ball(0,-.321,0,.078,.077,.081,coat,8,4);const sleeve=part();
 cyl(0,-.136,0,.055,.31,coat,10,.078);
 cyl(0,-.293,0,.053,.043,ivory,9);
 ball(0,-.355,0,.055,.074,.062,skin,9,5);
 const arm=part();
 // 가죽 서류 가방
 box(0,-.234,0,.142,.312,.49,0x883f24);
 box(0,-.133,0,.156,.123,.502,0xa24e2f);
 for(const i of [-1,1]){
  box(0,-.025,i*.085,.045,.118,.029,wood);
  box(0,-.22,i*.166,.159,.296,.03,0x572d21);
  box(.083,-.195,i*.166,.014,.049,.045,amber)
 }
 box(0,.025,0,.048,.036,.19,wood);
 box(.079,-.153,0,.014,.04,.07,brass);
 const bag=part();
 lathe(0,0,0,[[-.423,.088,.089],[-.12,.105,.103],[.056,.113,.126]],trouser,11);
 ball(0,-.416,0,.09,.086,.097,trouser);const thigh=part();
 lathe(0,0,0,[[-.403,.081,.089],[-.174,.086,.096],[0,.089,.095]],trouser,10);
 box(0,-.416,.044,.166,.064,.291,0x281f27);ball(0,-.389,.062,.089,.079,.156,0x483333,10,5);
 const leg=part();
 function draw(show,F,rot,stride,walk){
  const [x,y,z]=F.hero,t=F.clock;
  const root=pose(x,y,z,rot),scale=F.scale||1;
  for(let k=0;k<3;k++)root[k]=mul(root[k],scale);
  const base=joint(root,pose(0,.926+.043*abs(sin(stride))*walk+.005*sin(t*2.55),0));
  const hips=joint(base,pose(0,0,0,sin(stride)*.11*walk,.028+walk*.091+(old?.08:0)));
  show(torso,hips);
  const bob=.098*sin(t*.72);
  const headPose=joint(hips,pose(0,.566,0,bob,-.046-.045*walk+.025*sin(t*3.2)));
  if(wardrobe.child)for(let k=0;k<3;k++)headPose[k]=mul(headPose[k],1.28);
  show(head,headPose);
  for(const d of [-1,1]){
   const swing=d*sin(stride)*walk;
   const a=joint(hips,pose(d*.246*w,.448,0,0,swing*(d===1?.31:.58),d*(.126+walk*.042)));
   show(sleeve,a);
   const wave=wardrobe.wave&&d===1?.9+.36*sin(t*2.8):0;
   const elbow=joint(a,pose(0,-.32,0,0,-.16-.24*walk-wave,wave*.27));
   show(arm,elbow);
   if(d===1&&!wardrobe.empty){
    const p=pt(elbow,[.018,-.356,0]);
    show(bag,pose(...p,rot,-.10+swing*.21))
   }
   const upper=joint(base,pose(.103*d,-.023,0,0,-.05-.55*swing,.026*d));
   show(thigh,upper);
   const bend=.06+walk*max(0,cos(stride)*d)*.81;
   show(leg,joint(upper,pose(0,-.411,0,0,bend)))
  }
 }
 return {draw,remove(){meshes.forEach(m=>m.remove())}}
}

// 짧은 방문과 나들이는 무대를 한 번에 하나만 만든다.
function aim(eye,look,fov,aspect){
 const forward=norm(minus(look,eye)),right=norm(cross(forward,up)),high=cross(right,forward);
 const h=Math.tan(fov/2);
 return {eye,forward,right,up:high,w:h*aspect,h,hero:[200,0,200],enclosed:1,flash:0,
  night:0,storm:0,dusk:0,snow:0,cover:0}
}
function sceneKit(renderer){
 const geo=geometry(),bodies=[],cut=[];
 const mesh=()=>{const b=renderer.mesh(geo.finish());cut.push(b);return b};
 function person(g,look,outfit,x,z,yaw,scale=1,y=0){
  const model=makeWalker(renderer,g,look,{empty:true,...outfit});
  bodies.push({model,x,y,z,yaw,scale});return model
 }
 function drawPeople(draw,t){
  for(const [j,b] of bodies.entries()){
   const p=typeof b.x==='function'?b.x(t):b.x;
   b.model.draw(draw,{hero:[p,b.y,b.z],scale:b.scale,clock:t+j*1.26},b.yaw,0,0)
  }
 }
 const release=()=>{for(const o of cut)o.remove();for(const b of bodies)b.model.remove()};
 const {box,cyl,ball,at,beam}=geo;
 function flowerpot(x,y,z,r=.25,flower=false){
  cyl(x,y+r*.59,z,r*.57,r*1.18,0xba5a36,10,r*.88);
  cyl(x,y+r*1.16,z,r*.94,r*.15,cream,10);
  for(let j=0;j<9;j++){
   const a=j*2.45,X=x+r*.85*sin(a),Z=z+r*.85*cos(a),Y=y+r*(1.59+(j%3)*.43);
   beam([x,y+r,z],[X,Y,Z],.014,0x355e42,5);
   at(pose(X,Y,Z,a,.52),()=>ball(0,0,0,.4*r,.88*r,.3*r,[0x22765b,0x5f9234,0x81ab4e][j%3],6,4,.28));
   if(flower&&j%2)ball(X,Y+.61*r,Z,.35*r,.38*r,.35*r,j%3?0xe74750:amber,7,4)
  }
 }
 function rug(x,z,w,d,c){
  box(x,.018,z,w,.02,d,c);
  for(const i of [-1,1]){
   box(x,.032,z+i*(d/2-.06),w-.08,.01,.024,amber);
   box(x+i*(w/2-.06),.032,z,.024,.01,d-.08,amber)
  }
 }
 function deskLamp(x,y,z){
  cyl(x,y+.023,z,.128,.046,brass);cyl(x,y+.20,z,.022,.37,brass);
  cymbal(x,y+.39,z,.19)
 }
 function cymbal(x,y,z,r){
  cyl(x,y,z,r,.89*r,0xf2b55c,12,r*.57,1);
  cyl(x,y-r*.46,z,r*1.02,.079*r,brass);
  cyl(x,y+r*.50,z,r*.61,.11*r,iron);
  ball(x,y-r*.49,z,r*.41,r*.28,r*.41,light,8,5,0,1)
 }
 return {...geo,mesh,person,drawPeople,release,rug,flowerpot,deskLamp,cymbal}
}
function makeInterior(renderer,id,S){
 const {mesh,person,drawPeople,release,rug,flowerpot,deskLamp,cymbal,rnd,at,box,tri,quad,cyl,lathe,ball,beam,hoop}=sceneKit(renderer);
 const bank=id==='bank',stock=id==='stock',land=id==='home',job=id==='work',journal=id==='log';
 const food=job&&S.biz?.k==='food',own=job&&S.biz,book=id==='book';
 const palette=bank?0x105b55:stock?0x234569:land?0x8d4328:own?shopCoat(S.biz.k):book?0x24615b:journal?0x693849:0x34485b;
 const table=stock?0x454d62:land?0xbb713f:0x804028;
 // 나무 바닥, 벽 몰딩과 조명
 for(let i=-14;i<=14;i++)box(i*.315,-.04,0,.311,.08,8,tint(0xb57243,.78+.26*rnd()),4);
 rug(0,1.05,3.53,1.71,palette);
 box(0,2.13,-2.12,8.5,4.46,.23,palette);
 box(0,.62,-1.92,8.5,1.21,.11,table);
 for(let i=-13;i<=13;i++)box(i*.33,.54,-1.83,.035,1.04,.11,wood);
 for(const y of [.11,1.08,1.17,3.32,3.46])box(0,y,-1.82,8.6,.065,.18,y===1.17||y===3.32?brass:wood);
 for(let i=-2;i<=2;i++){
  const x=i*1.65;
  for(const j of [-1,1])box(x+j*.792,2.23,-1.967,.024,1.95,.04,brass);
  if(abs(i)===2){
   box(x,2.24,-1.79,1.47,1.99,.127,0x81bbbf,2);
   for(const k of [-.67,0,.67])box(x+k,2.22,-1.679,.066,2.08,.091,wood)
  }
 }
 for(let sign of [-1,1]){
  const x=1.42*sign;
  cyl(x,3.37,-.77,.022,1.32,brass);
  cymbal(x,2.68,-.77,.298);
  flowerpot(sign*1.74,0,-.46,.42,land||job)
 }
 const staff=bank?['m',1]:stock?['f',2]:land?['m',3]:job?own&&own.k==='sign'?['m',2]:['f',1]:book?['f',2]:['m',3];
 const jacket=bank?0x184757:stock?0x27344c:land?0x8d4b38:food?ivory:book?0x3c7862:journal?0x553e59:palette;
 const fullTeam=own?.team?.length===3;
 person(...staff,{coat:jacket,chef:food,cap:own&&own.k==='shop'?jade:null,wave:true},fullTeam?-.42:0,-.25,.038,1.04);
 if(own?.team)for(const [i,p] of own.team.entries()){
  const x=fullTeam?[-1.36,1.36,.49][i]:[-.99,.998][i];
  person(i%2?'m':'f',i%3,{coat:[0x1c8074,0xc27449,0x414d89][i],chef:food&&p.job==='maker',cap:p.job==='keeper'?iron:null},x,-.82+(i%2)*.23,-x*.328,.94)
 }
 // 황동 테두리 안쪽의 금고
 if(bank){
  const X=-.10,Y=1.925;
  for(const [z,r,c] of [[-1.85,1.18,0x1a3538],[-1.77,1.10,brass],[-1.69,1.02,0x4c7676],[-1.64,.91,iron],[-1.58,.854,0x678280],[-1.54,.61,brass],[-1.51,.565,0x24575c]]){
   beam([X,Y,z-.119],[X,Y,z],r,c,32)
  }
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   ball(X+.967*cos(a),Y+.967*sin(a),-1.64,.043,.043,.048,cream,6,4);
   if(!(i%2))beam([X,Y,-1.43],[X+.47*cos(a),Y+.47*sin(a),-1.43],.029,brass)
  }
  for(let k of [-1,1])box(X+.926*k,Y,-1.55,.133,.52,.12,brass);
  beam([X,Y,-1.47],[X,Y,-1.301],.168,amber,16)
 }else if(stock){
  // 표시용 무작위 봉을 만들지 않고 이 판에서 지난 달의 값만 쓴다.
  box(0,2.076,-1.661,4.87,2.11,.23,brass);
  box(0,2.076,-1.499,4.74,2.02,.116,0x0e2033);
  for(let j=-4;j<=4;j++)box(0,2.04+j*.205,-1.421,4.62,.011,.022,0x315266);
  for(let j=-10;j<=10;j++)box(j*.212,2.066,-1.415,.011,1.81,.022,0x315266);
  const v=(S.hist.ks||[]).slice(-21),lo=min(...v),hi=max(...v);
  if(v.length>=2){
   let p;
   v.forEach((n,i)=>{
    const h=(n-lo)/(hi-lo||1)*1.436+.079,u=i*4.34/(v.length-1)-2.17,clr=(!i||n>=v[i-1])?0xec654b:0x399cc9;
    const b=[u,1.29+h,-1.305];
    box(u,1.185+.418*h,-1.37,.106,.836*h,.06,clr);
    if(p)beam(p,b,.021,0xffcf56,7,.021,1);
    ball(...b,.035,.035,.035,cream,6,3);p=b
   })
  }else{
   for(let i=-1;i<=1;i++){
    const x=i*1.33;
    beam([x,2.06,-1.41],[x,2.06,-1.32],.476,0x1b4858,16);
    for(const d of [-1,1]){
     beam([x,1.81,-1.26],[x+.18*d,2.29,-1.26],.039,amber);
     beam([x+.16*d,1.81,-1.26],[x+.32*d,2.29,-1.26],.037,amber)
    }
    box(x,2.057,-1.227,.674,.048,.039,light)
   }
  }
 }
 else if(journal){
  // 기록관 벽의 키와 유리 진열장, 기념패
  box(0,2.204,-1.763,4.83,2.082,.163,wood);
  for(let j=-8;j<=8;j++)box(j*.276,2.225,-1.635,.253,2.023,.124,tint(0x572c29,j%2?.88:1.018));
  for(const y of [1.267,3.197])box(0,y,-1.548,4.51,.057,.077,brass);
  const y=2.406,z=-1.50;
  for(const s of [-1,1]){
   box(s*1.21,2.295,-1.533,.618,.847,.094,brass);
   box(s*1.21,2.295,-1.46,.552,.791,.087,ivory);
   for(let j=0;j<5;j++)box(s*1.21,2.319+.085*j,-1.393,j===4?.221:.387,.037,.025,wood);
   beam([s*1.313,2.09,-1.452],[s*1.313,2.09,-1.36],.082,red,11);
   for(let k of [-1,1])box(s*(1.21+k*.321),2.817,-1.364,.067,.067,.062,amber)
  }
  for(let j=0;j<12;j++){
   const a=TAU*j/12;
   const p=(r,a1)=>[r*sin(a1),y+r*cos(a1),z];
   beam([0,y,z],p(.849,a),.04,oak,7);
   beam(p(.671,a),p(.671,a+PI/6),.076,brass,8);
   ball(...p(.85,a),.061,.069,.064,amber)
  }
  beam([0,y,z-.052],[0,y,z+.147],.18,amber,15);
  beam([0,y,z+.067],[0,y,z+.19],.091,iron,15)
 }else if(job&&!own){
  // 항구가 보이는 회사 창문
  box(0,2.15,-1.822,4.66,2.132,.157,iron);
  box(0,2.15,-1.72,4.557,2.047,.121,0x80c0d5,2);
  for(let i=-8;i<=8;i++){
   const x=i*.251,h=.469+rnd()*.704;
   box(x,1.191+h*.5,-1.637,.243,h,.062,i%2?0x526883:0x435e6a);
   for(let j=1;j<h/.147;j++)box(x,1.182+j*.147,-1.596,.191,.064,.041,i%3?0x84b8c9:cream,2)
  }
  for(let i=-2;i<=2;i++)box(.95*i,2.145,-1.554,.041,2.107,.082,iron);
  for(let j=0;j<3;j++)box(0,3.189-.076*j,-1.412,4.66,.049,.261,cream);
  box(0,2.894,-1.414,4.571,.047,.284,stone);
  for(const s of [-1,1])box(1.937*s,2.009,-1.351,.217,2.156,.393,iron);
  for(const [z,r,c] of [[-1.453,.424,iron],[-1.372,.38,brass],[-1.302,.35,cream]])beam([-.92,2.506,z-.096],[-.92,2.506,z],r,c,24);
  const q=(r,i)=>[-.92+r*sin(i*PI/6),2.506+r*cos(i*PI/6),-1.274];
  for(let j=0;j<12;j++)beam(q(j%3?.279:.243,j),q(.321,j),.011,wood);
  beam(q(0,0),q(.219,10),.018,iron);
  beam(q(0,0),q(.29,1.3),.017,iron);
  ball(...q(0,0),.042,.042,.042,red)
 }else if(job&&(own.k==='app'||own.k==='sign')){
  const appFirm=own.k==='app';
  box(0,2.15,-1.858,4.63,2.11,.171,appFirm?iron:oak);
  box(0,2.15,-1.696,4.482,1.996,.154,appFirm?0x182b48:0x165085);
  for(let j=-8;j<=8;j++)box(j*.25,2.15,-1.601,.014,1.921,.013,appFirm?0x21566a:0x356ea5);
  for(let i=-3;i<=3;i++)box(0,2.15+i*.25,-1.60,4.468,.015,.013,appFirm?0x21566a:0x356ea5);
  if(appFirm){
   for(const k of [-1,1]){
    for(let i=0;i<5;i++){
     const x=(1.163+i*.077)*k,w=.73+(i%3)*.082;
     box(x,2.548-i*.194,-1.536,w,.062,.075,[0x6bd2ac,0xf4ac69,0xb389e7][i%3],1)
    }
    const x=k*.402;
    for(const s of [-1,1])beam([x,2.559,-1.473],[x-k*.212,2.559+s*.23,-1.473],.051,0xc8edff,7,.041,1)
   }
   beam([-.114,2.25,-1.473],[.124,2.897,-1.473],.041,0x62ecca,7,.036,1)
  }else{
   for(const k of [-1,1]){
    box(k*1.25,2.24,-1.441,.916,.914,.093,ivory);
    box(k*1.25,2.24,-1.368,.806,.806,.081,k===1?0x0c775d:0xba4a29);
    box(k*1.25,2.24,-1.306,.329,.097,.06,light);
    tri([k*1.337,2.473,-1.265],[k*1.549,2.24,-1.265],[k*1.337,2.014,-1.265],light)
   }
   for(let k=-2;k<=2;k++){
    const x=k*.237;
    cyl(x,2.602,-1.467,.028,.51,amber,8);
    box(x,2.491,-1.467,.101,.116,.064,red)
   }
  }
 }else if(land){

  // 벽에 건 바닷가 모형
  box(0,2.16,-1.802,3.39,1.90,.178,brass);
  box(0,2.16,-1.667,3.24,1.76,.125,0x78b2bc);
  box(0,1.67,-1.56,3.1,.59,.061,0x398093);
  for(let i=-4;i<=4;i++){
   const h=.212+.48*rnd();
   box(i*.33,1.56+h/2,-1.47,.31,h,.128,rnd()>.5?ivory:light);
   for(const d of [-1,1])box(i*.33+.079*d,1.66,-1.393,.093,.112,.042,palette);
   tri([i*.33-.176,1.55+h,-1.361],[i*.33+.176,1.55+h,-1.361],[i*.33,1.73+h,-1.361],i%2?red:jade)
  }
  beam([.86,2.663,-1.505],[.86,2.663,-1.40],.23,0xffba4a,18)
 }else{
  const colors=[0xcd6651,0xd59f48,0x136559,0x3d667a,ivory,0xa65438];
  box(0,2.07,-1.83,4.82,2.65,.17,0x492f2f);
  for(let i=0;i<=4;i++){
   const y=1.017+i*.54;
   box(0,y,-1.66,4.78,.074,.5,oak);
   if(i<4)for(let j=-15;j<=15;j++){
    let h=.306+rnd()*.17,x=.144*j;
    if(food&&j%3===0){
     lathe(x,y+.044,-1.59,[[0,.096],[.052,.173],[.103,.187]],cream,11);
     for(let k=0;k<4;k++)ball(x+rnd()*.14-.07,y+.15,-1.59+rnd()*.135-.05,.060,.073,.069,k%2?red:amber,6,4)
    }else if(!food){
     if(own&&S.biz.k==='shop'){if(j%3===0){box(x,y+.221,-1.60,.396,.358,.33,0xd79f6c);box(x,y+.221,-1.43,.08,.365,.023,ivory)}}
     else{box(x,y+.04+h*.5,-1.60,.132,h,.268,colors[Math.floor(rnd()*6)]);box(x,y+h-.045,-1.45,.115,.019,.017,brass)}
    }
   }
  }
  for(let i=-2;i<=2;i++)box(i*1.152,2.116,-1.57,.062,2.39,.39,wood)
 }
 box(0,.46,.524,3.75,.913,.91,table);
 for(let i=-11;i<=11;i++)box(i*.154,.449,.985,.117,.77,.036,tint(table,i%2?.93:1.09));
 box(0,.863,.979,3.79,.042,.072,brass);
 box(0,.953,.509,3.91,.131,1.12,stock?0x354658:0xad6342);
 for(const x of [-.077,1.069])box(0,.972,x,3.95,.034,.028,amber);
 box(0,1.027,.538,1.108,.019,.576,palette);
 box(0,1.047,.507,.524,.021,.362,light);
 for(let k=-2;k<=2;k++)box(0,1.06,.506+k*.041,.354,.006,.01,oak);
 beam([-.32,1.05,.351],[-.235,1.061,.749],.018,iron);
 deskLamp(fullTeam?1.69:1.11,1.03,.223);flowerpot(fullTeam?-1.68:-1.324,1.02,.26,.149,true);
 if(bank||book||journal){
  for(let j=0;j<3;j++){
   const y=1.084+j*.084;
   box(.806,y,.63,.425,.074,.371,[jade,red,iron][j]);box(.806,y,.641,.411,.045,.368,cream)
  }
  if(bank)for(let k=0;k<3;k++)for(let i=0;i<=3+k;i++)cyl(-.79+.207*(k%2),1.052+i*.047,.42+.13*k,.091,.046,amber,12,.091,3);
  else if(journal){
   at(pose(-.796,1.021,.613),()=>{
    box(0,.077,0,.486,.15,.389,0x361b1f);box(0,.149,0,.431,.058,.318,wood);
    lathe(0,.147,0,[[0,.184],[.044,.147],[.133,.067],[.201,.064],[.24,.134],[.349,.208],[.555,.234]],brass,16,3);
    cyl(0,.701,0,.243,.024,amber,16);
    for(let s of [-1,1])for(let j=0;j<10;j++){
     const pt=a=>[s*(.192+.153*sin(a*PI/10)),.56+.122*cos(a*PI/10),0];
     beam(pt(j),pt(j+1),.026,brass,6,.026,3)
    }
    for(let j=0;j<5;j++)at(pose(0,.571,.23,0,0,TAU*j/5),()=>tri([-.049,-.009,.008],[0,.094,.008],[.052,-.009,.008],light,1))
   })
  }

  else{
   box(-.71,1.12,.62,.42,.17,.37,wood);
   ball(-.71,1.441,.62,.269,.269,.269,0x388e9e,12,7,.26);
   for(let k=0;k<9;k++)ball(-.71+.25*sin(k*1.1),1.391+cos(k*.93)*.123,.62+.21*cos(k*1.1),.091,.067,.076,0x82a74c,6,4,.77)
  }
 }else if(land){
  box(-.856,1.064,.565,.73,.087,.462,0x649154);
  for(let k=-1;k<=1;k++){
   const x=-.861+k*.187,h=k?.25:.46;
   box(x,1.096+h*.5,.565,.174,h,.312,cream);
   box(x,1.104+h,.565,.183,.041,.328,red);
   for(let j=0;j<(k?2:4);j++)box(x,1.15+.104*j,.73,.097,.061,.021,iron)
  }
  for(let j=0;j<3;j++)at(pose(.817,1.078+j*.056,.687,PI*.5,0,PI/2),()=>cyl(0,0,0,.053,.59,ivory))
 }else if(food){
  for(const s of [-1,1]){
   lathe(.756*s,1.035,.631,[[0,.135],[.076,.23],[.23,.263]],cream,14);
   cyl(.756*s,1.27,.631,.241,.017,red,14);
   for(let i=0;i<8;i++)ball(.756*s+.136*sin(i),1.287,.631+.127*cos(i),.072,.039,.056,i%2?amber:0x33924b,6,4)
  }
 }else{
  const x=-.742;
  box(x,1.075,.293,.383,.076,.31,iron);box(x,1.236,.293,.081,.282,.088,iron);
  at(pose(x,1.429,.32,-.31,-.10),()=>{
   box(0,0,0,.794,.448,.059,ink);box(0,0,.04,.737,.384,.04,0x24566c,2);
   for(let j=-3;j<=3;j++)box(j*.085,-.077,.08,.056,.19,.03,j%2?0x53b9b1:cream)
  });
  box(.768,1.102,.633,.354,.144,.42,red);box(.76,1.1,.642,.366,.093,.43,light)
 }
 const place=mesh();
 return {release,frame(a,t,angle){
  const d=max(3.56,(fullTeam?4.10:3.51)/max(.58,a)),r=clamp(angle,-.50,.50);
  const F=aim([d*sin(r),1.81,d*cos(r)],[0,1.57,-.09],.778,a);
  F.clock=t;
  return [F,(draw)=>{draw(place);drawPeople(draw,t)}]
 }}
}

// 섬과 해안도로 양쪽에서 쓰는 소나무, 등불, 안전 난간.
function coastKit(renderer){
 const kit=sceneKit(renderer);
 const {at,cyl,box,ball,beam,hoop,rnd,lathe,cymbal}=kit;
 function pine(x,y,z,h){
  cyl(x,y+h*.21,z,.046*h,.43*h,0x653f29,7,.032*h);
  for(let j=0;j<3;j++){
   const a=y+h*(.231+j*.195),r=h*(.29-j*.048);
   lathe(x,a,z,[[0,r],[r*.22,r*1.07],[h*.41,.008]], [0x134d48,0x18695a,0x549549][j],8,0,j*.61)
  }
 }
 function hedge(x,y,z,r,flower=false){
  for(let j=0;j<4;j++){
   const p=x+(.5-rnd())*r,q=z+(.5-rnd())*r;
   ball(p,y+.35*r,q,r*.55,r*(.44+.18*rnd()),r*.45,[0x508d4d,0x2d6752,0x83a843,0x269650][j],7,4,.44);
   if(flower)ball(p+r*(rnd()-.5),y+.79*r,q+r*.23,r*.119,r*.126,r*.107,j%2?0xf2604c:0xffe9ac,6,4)
  }
 }
 function buoy(x,y,z,r){
  at(pose(x,y,z),()=>{
   for(let j=0;j<24;j++){
    const p=a=>[r*sin(a),r*cos(a),0];
    beam(p(j*PI/12),p((j+1.05)*PI/12),r*.221,j%6<4?red:light,7)
   }
  })
 }
 function lamp(x,y,z,h){
  cyl(x,y+h*.43,z,.039*h,h*.84,iron,9,.022*h);
  cyl(x,y+.06*h,z,h*.085,h*.12,0x414354,10,h*.07,3);
  cyl(x,y+h*.8,z,h*.092,h*.065,brass,10,.065*h);
  cyl(x,y+h*.885,z,h*.066,h*.123,0xffd888,8,.078*h,1);
  cyl(x,y+h*.967,z,h*.106,h*.09,iron,8,.016*h);
  ball(x,y+1.025*h,z,.024*h,.046*h,.024*h,amber,6,3)
 }
 function string(a,b,n,slack,flowers=false){
  let prev=a;
  for(let i=1;i<=n;i++){
   const p=plus(plus(a,mul(minus(b,a),i/n)),[0,-slack*sin(i*PI/n),0]);
   beam(prev,p,.013,iron,5);
   if(i<n){
    if(flowers){
     ball(...p,.112,.111,.112,0x4b8e5a,7,4,.25);
     ball(p[0],p[1]+.015,p[2]+.064,.066,.087,.072,i%3?ivory:0xff906c,6,4)
    }else{
     cyl(p[0],p[1]-.048,p[2],.012,.109,iron,6);
     cymbal(p[0],p[1]-.164,p[2],i%2?.097:.078)
    }
   }
   prev=p
  }
 }
 function boardwalk(z,d,w=6){
  for(let i=0;i<d;i++)box(0,-.054,z+.28*i,w,.107,.275,tint(0xad6336,.89+.21*rnd()),4);
  for(let j=-1;j<=1;j++)box(j*w*.39,-.193,z+.14*(d-1),.184,.223,.281*d,wood)
 }
 function fence(z,w=3,boat=false){
  for(let j=-w;j<=w;j++){
   cyl(j,.425,z,boat?.036:.071,.853,boat?ivory:wood,8);
   cyl(j,.862,z,boat?.072:.094,.054,brass,10)
  }
  for(const y of [.27,.56,.81])box(0,y,z,w*2+.075,y>.7?.072:.044,.07,boat?cream:y>.7?wood:iron)
 }
 function shade(x,z,w,d,col,y=.015){
  lathe(x,y,z,[[0,w,d],[.009,w,d]],col,14)
 }
 return {...kit,pine,hedge,buoy,lamp,string,boardwalk,fence,shade}
}

// 항구의 맞은편 물길. 거리에서 멀리 보던 같은 동네를 수첩에서 가까이 본다.
function makeBorough(renderer,S,state){
 const {mesh,release,box,at,lathe,beam,ball,cyl,tri,rnd,pine,hedge,string,lamp,buoy}=coastKit(renderer);
 const {era,wealth,blocks}=state;
 const deep=0x0e4355,sun=0xffcc64,rose=0xc55341,stucco=0xffe2b6,water=0x428593;
 const wharf=0xaf7152,creamRoof=0xb34a2c;
 // 돌제방과 바닷가 산책길
 box(0,-.59,-1.1,18.4,1.11,8.24,0x646a6b);box(0,-.09,-1.08,18.36,.25,8.36,0xd1ab7b,4);
 for(let j=0;j<4;j++)for(let x=-9.1;x<9;x+=.68){
  box(x+(j%2)*.26,-.17-j*.22,3.05,.64,.19,.19,tint(0x766e68,rnd()*.34+.89))
 }
 for(let i=-8;i<=8;i++){
  cyl(i,.04,3.21,.088,1.012,wood,8);
  cyl(i,.507,3.21,.095,.066,amber,8);
  if(i<8)beam([i,.384,3.21],[i+1,.384,3.21],.034,iron,5)
 }
 for(const x of [-8,-4,.5,4.4,8.24]){
  lamp(x,.07,2.72,1.397);
  if(wealth)hedge(x-.51,.06,2.68,.52,true)
 }
 for(let x=-8.7;x<=8.6;x+=1.13)pine(x,.14,-4.39,2.66+2.31*rnd());
 for(const s of [-1,1]){
  box(6.4*s,-.036,.45,5.14,.3,4.38,0x63904c);
  for(let x=4.64;x<9;x+=1.08){
   if(x>7.2)pine(x*s,.15,1.31,2.515+rnd()*1.82);
   hedge(x*s,.12,2.086,.63,wealth>0)
  }
 }
 // 두 층 지붕 가게, 창문과 차양
 function shop(x,z,scale,angle,wall,roof,floors,tent){
  const m=pose(x,.054,z,angle);
  for(let k=0;k<3;k++)m[k]=mul(m[k],scale);
  at(m,()=>{
   const h=floors*1.018+.42;
   box(0,h*.5,0,1.82,h,1.36,wall);
   box(0,.164,0,1.85,.294,1.405,0x845243);
   for(let i=0;i<floors;i++){
    const y=.72+i*1.017;
    for(const q of [-1,1]){
     const dx=.431*q,w=i||q>0?.556:.445;
     box(dx,y,.692,w+.096,.79,.066,ivory);
     box(dx,y,.734,w,.666,.036,0x2d6170,2);
     box(dx,y,.771,.046,.699,.05,cream);
     box(dx,y+.116,.771,w,.048,.052,cream);
     box(dx,y-.416,.744,w+.114,.077,.234,roof);
     box(q*.929,y,.08,.054,.701,.712,glass,2)
    }
    box(0,y+.474,0,1.882,.086,1.47,tint(wall,.88))
   }
   for(const side of [-1,1]){
    at(pose(0,h+.144,.422*side,0,.558*side),()=>box(0,0,0,2.17,.16,1.04,roof));
    tri([side*.914,h-.153,.785],[side*.914,h+.468,0],[side*.914,h-.153,-.785],wall)
   }
   beam([-1.052,h+.458,0],[1.052,h+.458,0],.071,roof);
   box(.572,h+.32,-.337,.242,.82,.264,0xc36f4d);box(.572,h+.77,-.337,.296,.12,.299,cream);
   if(tent){
    for(let i=-4;i<=4;i++){
     const c=i%2?light:roof;
     at(pose(i*.222,1.141,1.018,0,.28),()=>box(0,0,0,.223,.091,.735,c));
     box(i*.222,.973,1.361,.223,.146,.096,c)
    }
    box(.169,.258,1.105,1.273,.459,.372,oak);
    for(let i=0;i<12;i++)ball(-.39+.104*i,.534,1.163,.071,.084,.071,i%3?red:amber,6,4)
   }
  })
 }
 for(let j=0;j<6;j++){
  const x=-7.24+j*2.557,h=.87+Math.min(era,j%3)*.7+Math.min(blocks,3)*.324;
  shop(x,-2.87,h*.56+.45,(j%2?-.24:.19),[0xe0ab6a,0xedcea2,0xe7b9a2][j%3],j%2?0x256371:creamRoof,1+Math.min(1,era),false)
 }
 shop(-5.69,.08,1.18,.24,stucco,S.biz?shopCoat(S.biz.k):deep,2,!!S.biz);
 shop(-3.22,.33,1.02,.05,0xe2995d,S.biz?.stores?.length?shopCoat(S.biz.k):rose,S.home.k==='own'?3:1,true);
 shop(2.56,.31,.938,-.07,0xf0c98d,S.biz?.stores?.length>1?shopCoat(S.biz.k):jade,era>0?2:1,true);
 shop(5.31,-.76,1.19,-.47,0xf3d09c,deep,1,true);
 if(wealth<2){
  shop(-.51,.042,1.186,.06,0xf2dbab,0xb0452b,2,true)
 }else{
  // 벽돌 시계탑. 입체 황동 테두리, 매시 눈금, 뾰족지붕.
  at(pose(-.55,0,.2,.065),()=>{
   box(0,2.22,0,1.83,4.44,1.68,0xa7573e);
   for(const s of [-1,1])for(const z of [-.82,.82])box(s*.836,2.22,z,.22,4.48,.22,cream);
   for(const h of [.16,1.71,2.588,4.39])box(0,h,0,2.077,.145,2.04,0xf6cf8c);
   box(0,.8,.86,.75,1.55,.14,deep);box(0,2.14,.86,.858,.516,.136,water,2);
   for(const [z,r,c] of [[1,.746,deep],[1.12,.649,brass],[1.21,.564,0xffe9ab]])beam([0,3.48,z-.16],[0,3.48,z],r,c,32);
   for(let j=0;j<12;j++){
    const a=j*PI/6;beam([.436*sin(a),3.48+.436*cos(a),1.224],[.536*sin(a),3.48+.536*cos(a),1.224],.023,iron)
   }
   beam([0,3.48,1.25],[.347,3.687,1.25],.036,ink);
   beam([0,3.48,1.244],[-.277,3.65,1.244],.045,ink);
   lathe(0,4.48,0,[[0,1.68],[.32,1.2],[.572,.86],[1.745,.091]],deep,4,0,PI/4);
   cyl(0,6.37,0,.037,.58,brass,6);ball(0,6.686,0,.119,.173,.119,sun)
  })
 }
 // 지점을 열면 직영점 차양과 같은 색의 깃발과 황동 간판을 단다.
 const branches=S.biz?.stores?.length||0,color=shopCoat(S.biz?.k);
 function branch(x,z,y,dir){
  const dx=x+dir*.91;
  cyl(dx,y+.924,z,.034,2.04,brass,8);
  ball(dx,y+1.98,z,.087,.114,.087,amber,8,5,0,1);
  const edge=dx+dir*.917;
  tri([dx,y+1.85,z],[dx,y+1.35,z],[edge,y+1.68,z],color);
  tri([edge,y+1.68,z],[dx,y+1.35,z],[dx,y+1.85,z],color);
  beam([dx,y+1.85,z],[edge,y+1.68,z],.038,amber,6);
  for(const [a,r,c] of [[0,.326,brass],[.08,.269,color],[.146,.13,amber]]){
   beam([x,1.476,z+.22+a],[x,1.476,z+.29+a],r,c,16)
  }
 }
 if(branches>=1)branch(-3.21,1.37,S.home.k==='own'?2.46:1.02,-1);
 if(branches>=2)branch(2.54,1.22,era>0?1.93:1,1);
 // 시대와 보유 건물에 따라 해변 뒤편의 업무 지구가 달라진다.
 for(let i=0;i<era*2+Math.min(3,blocks);i++){
  const x=i%2===0?-2.35-1.84*(i>>1):1.72+1.85*(i>>1),z=-4.95-i%3;
  const h=2.15+.814*era+.67*(i%4);
  box(x,h/2-.56,z,1.53,h+1.12,1.308,0xbac1bb);
  for(let y=.96;y<h;y+=.542)box(x,y,z,1.575,.361,1.36,i%2?0x366a83:0x24636f,2);
  box(x,h+.13,z,1.619,.251,1.52,ivory);
  box(x,h+.491,z,.788,.499,.869,0x70918c);
  cyl(x,h+.993,z,.032,1.346,iron,5);ball(x,h+1.697,z,.062,.083,.066,red,6,4,0,1)
 }
 if(wealth){
  for(const i of [-6,-2,2,6])cyl(i,1.14,2.221,.045,2.28,iron,7);
  for(let i=-6;i<6;i+=4)string([i,2.23,2.221],[i+4,2.23,2.221],10,.449)
 }
 // 선착장의 말뚝과 정박 표식
 box(-3.44,-.096,4.7,1.6,.16,3.61,wood);
 for(let z=3.21;z<6.52;z+=.204)box(-3.44,.007,z,1.61,.103,.195,tint(wharf,.83+.32*rnd()),4);
 for(let z=3.54;z<6.53;z+=1.393)for(const x of [-4.22,-2.66]){
  cyl(x,-.655,z,.124,2.19,wood,9);cyl(x,.405,z,.129,.121,cream,9)
 }
 buoy(-3.44,-.287,6.58,.298);
 if(wealth>2){
  for(const z of [-.69,-.04])for(const s of [-1,1])beam([4.65+s*1.74,.136,z],[4.65,3.84,z],.102,red,8);
  beam([4.65,3.84,-.98],[4.65,3.84,.434],.423,brass,12)
 }
 const all=mesh();
 let wheel,carriage;
 if(wealth>2){
  for(let i=0;i<36;i++){
   const p=(j,r,z)=>[sin(TAU*j/36)*r,cos(TAU*j/36)*r,z];
   for(const z of [-.247,.247]){
    beam(p(i,3,z),p(i+1,3,z),.05,cream,6);
    if(i%3===0)beam(p(i,3,z),[0,0,z],.038,red,6);
    ball(...p(i,3,z),.083,.083,.083,i%2?0xffec7b:0xff8151,6,3,0,1)
   }
  }
  wheel=mesh();
  box(0,-.39,0,.612,.245,.568,red);box(0,-.195,0,.529,.211,.476,glass,2);
  box(0,-.065,0,.606,.082,.533,brass);carriage=mesh()
 }
 function drawAll(draw,t,T=I){
  draw(all,T);
  if(!wheel)return;
  const a=t*.163;
  draw(wheel,joint(T,pose(4.65,3.84,-.342,0,0,a)));
  for(let i=0;i<12;i++){
   const angle=i*PI/6-a;draw(carriage,joint(T,pose(4.65+3*sin(angle),3.84+3*cos(angle),-.342)))
  }
 }
 return {drawAll,release,style:state.style}
}
function seeDistrict(renderer,id){
 return {release(){},frame(a,t,angle){
  const d=max(17,17.63/max(.68,a)),r=angle*.82+.126;
  const F=aim([sin(r)*d,8.706,d*cos(r)],[0,1.815,.94],.916,a);
  F.clock=t;F.enclosed=2;F.dusk=id==='night'?.384:.25;F.night=id==='night'?1:0;
  F.glow=[-5.94,LIGHT[1]*1.13,-9.2];
  return [F,draw=>{
   town.far(draw);town.light(draw,-5.94,-9.2,1.13);town.panorama(draw,t);
   town.ship(draw,2.878+2.15*sin(t*.25),5.39,-1.16,t,.626);
   town.ship(draw,-5.72,4.105,.6,t+1,.549);
   for(let i=0;i<3;i++)town.bird(draw,6*cos(.342*t+i*.598),4.41+i*.64,.78,t+i*1.25)
  }]
 }}
}
// 거실, 서재, 식탁을 잇는 한 공간. 같은 골조에 사업용 집기와 주거용 가구를 따로 놓는다.
function makeSuite(renderer,spec,S){
 const {mesh,release,at,box,lathe,cyl,ball,rug,beam,rnd,deskLamp,cymbal,flowerpot,person,drawPeople}=sceneKit(renderer);
 const room=spec.id==='home'?S.home:S.re.find(r=>r.id===+spec.id);
 const flat=spec.id==='home'||room?.k==='apt',occupied=flat||room?.o>0;
 const [wall,seat,timber,mat,cover]=({
  walnut:[0xe8be92,0xac5135,0x713421,0x893944,0xe3a554],
  sea:[0xa6cbd1,0x245985,0x473834,0x205278,0x3a958f],
  leaf:[0xd2d89c,0x13645a,0x533025,0x305549,0x93a64c]
 })[spec.theme]||[ivory,red,wood,glass,brass];
 const cream2=0xf5e4c6,white=0xfff7e7;
 const x=spec.seat==='desk'?-4.64:spec.seat==='tea'?4.64:0;
 for(let n=-32;n<=32;n++)box(.271*n,-.055,0,.269,.11,6.3,tint(spec.theme==='walnut'?0xc77f52:0xd39a66,.815+.28*rnd()),4);
 box(0,4.07,0,17.4,.14,6.3,0xfbdeb4);
 for(let i=-3;i<=3;i++)box(2.32*i,3.937,0,.156,.16,6.3,timber);
 // 프레임과 커튼 사이로 바다를 내다본다.
 for(const mid of [-4.64,0,4.64]){
  const window=mid===0;
  if(window){
   box(0,.44,-2.023,4.71,.91,.2,wall);
   box(0,3.72,-2.023,4.71,.76,.2,wall);
   for(const s of [-1,1]){
    box(s*2.05,2.13,-2.03,.71,2.64,.22,wall);
    box(s*1.734,2.11,-1.904,.132,2.59,.146,timber);
    box(s*1.069,2.11,-1.91,.048,2.54,.083,cream2);
    for(let j=-2;j<=2;j++)cyl(s*1.764+j*.108,2.053,-1.73+.046*cos(j*3),.111,2.92,tint(cover,j%2?.96:.79),8,.076);
    cyl(s*1.764,1.65,-1.74,.32,.085,brass,10)
   }
   box(0,2.872,-1.91,3.46,.065,.067,cream2);
   for(const h of [.917,3.398])box(0,h,-1.904,3.52,.118,.266,timber);
   beam([-2.13,3.52,-1.718],[2.13,3.52,-1.718],.044,brass);
   flowerpot(1.279,1.013,-1.858,.201,true)
  }else box(mid,2,-2.045,4.65,4.04,.235,wall);
  box(mid,.07,-1.926,4.66,.14,.109,timber);
  box(mid,3.884,-1.89,4.66,.146,.22,timber);
  box(mid,3.797,-1.914,4.66,.053,.11,brass);
  for(const v of [-1,1])box(mid+2.266*v,1.982,-1.903,.147,3.977,.185,timber);
  cyl(mid,3.694,-.18,.018,.673,iron,7);cymbal(mid,3.267,-.18,.372)
 }
 function mug(X,Y,Z,col){
  cyl(X,Y+.092,Z,.087,.179,col,12,.098);cyl(X,Y+.184,Z,.079,.011,timber,10);
  for(let i=0;i<9;i++){
   const p=j=>[X+.096+.066*sin(j*PI/9),Y+.094+.061*cos(j*PI/9),Z];
   beam(p(i),p(i+1),.016,col,6)
  }
 }
 function chair(X,Z,t){
  at(pose(X,0,Z,t),()=>{
   for(const s of [-1,1])for(const q of [-1,1])beam([.261*s,.022,.245*q],[.211*s,.47,.187*q],.041,timber);
   box(0,.476,0,.596,.103,.542,seat);
   for(const s of [-1,1])beam([s*.226,.49,-.213],[s*.223,1.094,-.321],.045,timber);
   box(0,1.01,-.31,.593,.254,.099,seat)
  })
 }
 function bookstack(X,Y,Z,num){
  for(let i=0;i<num;i++){
   const h=.232+rnd()*.212,c=[rose,cover,ink,jade,brass][i%5];
   box(X+.093*i,Y+h/2,Z,.087,h,.233,c);box(X+.093*i,Y+.08,Z+.119,.082,.033,.01,ivory)
  }
 }
 const rose=0xb94739;
 function painting(X,Y,Z,w=1){
  box(X,Y,Z,1.619*w,1.29*w,.083,timber);box(X,Y,Z+.05,1.53*w,1.21*w,.033,brass);
  box(X,Y,Z+.088,1.481*w,1.173*w,.039,cream2);box(X,Y,Z+.122,1.29*w,.986*w,.029,0x659eae);
  ball(X+.243*w,Y+.203*w,Z+.146,.19*w,.183*w,.017,sunColor,12,7);
  for(let j=-2;j<=2;j++)ball(X+.195*w*j,Y-.192*w,Z+.163+j*.009,.249*w,(.14+.117*cos(j*3.08))*w,.023,0x29585c,8,5);
  box(X,Y-.378*w,Z+.217,1.299*w,.232*w,.044,0x1e606f)
 }
 const sunColor=0xffcf78;
 function ledge(X,Y,Z,w){box(X,Y,Z,w,.081,.493,timber);box(X,Y-.076,Z+.206,w-.011,.081,.062,brass)}
 // 창가
 rug(0,.516,3.53,2.13,mat);
 flowerpot(-1.949,.03,-.757,.451,true);
 cyl(1.817,.834,-.760,.033,1.60,brass);
 cyl(1.817,.044,-.76,.255,.076,timber);
 cymbal(1.817,1.821,-.76,.384);
 if(flat){
  for(const s of [-1,1])for(const z of [-1.138,-.48])cyl(s*1.211,.129,z,.069,.28,timber,6);
  box(0,.343,-.876,2.86,.334,1.039,tint(seat,.79));
  at(pose(0,.836,-1.305,0,-.119),()=>box(0,0,0,2.86,.879,.29,seat));
  for(let i=-1;i<=1;i++){
   box(.849*i,.551,-.778,.839,.165,.836,tint(seat,1.143));
   ball(.849*i,.959,-1.114,.416,.319,.126,seat,10,5)
  }
  for(const s of [-1,1]){
   box(1.382*s,.586,-.826,.244,.54,1.01,seat);
   at(pose(1.026*s,.897,-.882,.22*s,0,-.226*s),()=>{
    box(0,0,0,.457,.456,.172,s<0?cover:ivory);box(0,0,.09,.281,.273,.028,s<0?cream:cover)
   })
  }
  for(let i=-1;i<=1;i+=2)for(let j of [-1,1])beam([.747*i,.053,.738+.348*j],[.68*i,.508,.738+j*.28],.053,timber);
  box(0,.507,.738,1.809,.107,.936,timber);box(0,.562,.738,1.76,.018,.877,oak,4);
  for(let i=0;i<2;i++){
   box(-.427,.607+i*.076,.671,.49,.074,.34,i?glass:light);
   box(-.427,.607+i*.076,.689,.464,.053,.32,ivory)
  }
  mug(.46,.568,.723,white);flowerpot(.103,.568,.564,.136)
 }else{
  box(0,.552,-.474,2.83,1.047,.764,timber);box(0,.557,-.072,2.561,.716,.06,seat);
  box(0,1.119,-.474,2.98,.155,.921,oak,4);
  for(let i=-4;i<=4;i++)box(i*.253,.535,-.035,.053,.648,.072,brass);
  if(occupied){
   deskLamp(.97,1.19,-.48);bookstack(-1.219,1.206,-.43,5);
   person('f',1,{coat:seat,wave:true},.181,-1.113,-.17,.966)
  }
 }
 // 서재
 rug(-4.66,.234,3.773,2.43,mat);
 at(pose(-4.64,0,0),()=>{
  painting(.544,2.329,-1.848,.91);
  for(const s of [-1,1])box(-1.212+.704*s,1.53,-1.562,.083,3.06,.529,timber);
  for(let i=0;i<=5;i++){
   ledge(-1.212,i*.588+.134,-1.562,1.477);
   if(i<5&&occupied)bookstack(-1.809,.186+i*.588,-1.504,5+i*2)
  }
  if(occupied){flowerpot(-1.182,3.114,-1.595,.207);chair(.291,-.981,.15)}
  for(const i of [-1,1])for(const j of [-1,1])box(1.12*i,.452,-.167+.377*j,.112,.891,.119,timber);
  box(0,.939,-.166,2.634,.136,1.08,timber);
  box(0,.952,.38,2.635,.027,.016,brass);
  if(occupied){
   deskLamp(-.951,1.021,-.291);
   box(.118,1.029,-.15,1.303,.038,.744,seat);
   for(const i of [-1,1]){
    at(pose(.093+.248*i,1.058,-.082,0,0,i*.063),()=>{
     box(0,0,0,.486,.078,.552,white);
     for(let j=0;j<7;j++)box(0,.049,-.193+.056*j,.329,.008,.017,stone)
    })
   }
   mug(.986,1.017,.033,ivory);flowerpot(1.653,0,-1.223,.43)
  }
 });
 // 식탁과 찻장
 at(pose(4.64,0,0),()=>{
  box(0,.561,-1.527,3.56,1.122,.79,seat);box(0,1.155,-1.531,3.68,.12,.848,timber);
  for(const i of [-1,0,1]){
   box(1.109*i,.574,-1.125,1.03,.927,.06,tint(seat,.85));box(1.109*i,.771,-1.069,.279,.049,.066,brass)
  }
  for(const y of [1.903,2.611]){
   ledge(-.721,y,-1.667,2.115);
   if(occupied)for(let j=-2;j<=2;j++)mug(-.741+j*.342,y+.052,-1.613,j%2?white:cover)
  }
  painting(1.173,2.325,-1.868,.733);
  if(occupied){
   flowerpot(-1.372,1.232,-1.642,.194,true);flowerpot(1.437,1.229,-1.63,.182);
   rug(0,.282,3.11,2.314,mat);
   for(const j of [-1,1])chair(j*1.109,.203,-j*1.343);
   cyl(0,.21,.34,.302,.374,timber,8,.106);
   cyl(0,.54,.34,.12,.638,brass,8);
   cyl(0,.849,.34,.945,.119,timber,24);
   cyl(0,.913,.34,.923,.018,oak,24,.904,4);
   for(const j of [-1,1]){
    cyl(j*.512,.944,.35,.219,.053,ivory,14,.269);
    ball(j*.49,.999,.362,.146,.062,.104,0xe69439);
    mug(j*.382,.931,.029,white)
   }
   flowerpot(.016,.924,.388,.161,true)
  }
 });
 const building=mesh();
 return {release,frame(a,t,angle){
  const d=max(4.16,4.31/max(.69,a)),r=angle*.88;
  const F=aim([x+d*sin(r),1.92+.195*cos(r),d*cos(r)-.134],[x,1.419,-.506],.827,a);
  F.clock=t;F.enclosed=2;F.dusk=spec.theme==='walnut'?.535:.105;
  return [F,draw=>{
   draw(building);drawPeople(draw,t);
   town.far(draw);town.light(draw,-1.97,-15.139,.675);
   town.ship(draw,2.095+sin(t*.241),-9.749,.66,t,.487)
  }]
 }}
}
function makeHoliday(renderer,id,S,withDate=false){
 const {mesh,person,drawPeople,release,at,rnd,box,cyl,lathe,ball,beam,tri,hoop,flowerpot,cymbal,
  pine,hedge,buoy,lamp,string,boardwalk,fence,shade}=coastKit(renderer);
 const pier=id==='pier',boat=id==='boat',date=id==='date',wedding=id==='wedding',
  picnic=id==='picnic',nursery=id==='nursery',tower=id==='tower';
 const mate=!!S.fam.w||date||wedding||withDate,n=S.fam.k.length;
 const group=mate||n>0;
 const jeans=0x415572,coral=0xcd5040;
 // 여행가는 날의 옷, 결혼식 예복, 부모가 되면 옆에 선 자녀.
 const partner=S.g==='m'?'f':'m',look=G.WHO.face(S);
 const foot=nursery?-.33:picnic?-.54:date?-.116:wedding?-.05:0;
 const sep=mate?(nursery?.797:wedding?.41:date?.74:n?.697:.492):0;
 const dressing=(k,other)=>({
  casual:!wedding,wedding,coat:wedding?(k==='m'?0x21324b:light):other?coral:0x1c6374,
  scarf:other?ivory:amber,cap:boat&&!other?ivory:picnic&&other?0xe59a58:null,
  wave:(!other&&pier)||(!wedding&&!date&&other)
 });
 const floorColor=picnic?0x573230:tower?0x887556:boat?0x725445:wedding?0x8f3031:0x6b3a22;
 function adult(g,style,second,x,z,yaw){
  person(g,style,dressing(g,second),x,z,yaw,second?.974:1);
  shade(x+.054,z,.358,.218,floorColor,.037)
 }
 adult(S.g,look,false,-sep,foot,date?.56:wedding?.18:group?.14:-.16);
 if(mate)adult(partner,look>=6?look:1,true,sep,foot+.042,date?-.56:wedding?-.18:-.179);
 function cradle(x,z){
  at(pose(x,0,z,-.165),()=>{
   for(const sign of [-1,1]){
    for(const side of [-1,1])cyl(sign*.419,.377,side*.237,.038,.704,oak,7);
    box(0,.64,sign*.237,.91,.063,.053,ivory);
    for(let i=-4;i<=4;i++)box(i*.076,.48,sign*.237,.022,.31,.03,cream);
    box(sign*.419,.496,0,.043,.406,.484,oak)
   }
   box(0,.252,0,.936,.17,.502,wood);
   box(0,.48,0,.815,.21,.453,ivory);
   ball(.131,.642,.031,.343,.177,.208,0x7ac2b4,12,6);
   ball(-.22,.704,-.011,.183,.172,.171,0xffce91,10,6);
   ball(-.22,.708,.032,.154,.132,.16,0xf2b089,10,7);
   for(let k of [-1,1])ball(-.213+k*.055,.726,.192,.019,.011,.009,ink,6,3);
   ball(-.21,.671,.191,.025,.026,.019,red,8,4);
   for(let k=0;k<3;k++)box(.023+.093*k,.791,.069,.036,.036,.026,cream)
  })
 }
 if(n&&!date&&!wedding){
  for(let i=0;i<n;i++){
   const age=G.LATE.kAge(S,i),scale=min(.993,.449+age*.031),kid=age<12;
   const x=(n===1?(mate?0:.65):age<10?(i?.333:-.335):(i?1.237:-1.237));
   if(age<1){
    cradle(n>1?.153:mate?0:.56,.632)
   }else{
    const pos=n>1&&G.LATE.kAge(S,n-1)<1?-.99:x;
    const z=age>10&&mate?.46:.702;
    person(i?'f':'m',age>32?3:0,{child:kid,casual:true,cap:kid?(i?coral:jeans):null,
     coat:i?0xf6aa55:0x4a80b5,scarf:i?red:ivory,wave:true},pos,z,pos>0?-.21:.19,scale);
    shade(pos,z,.31*scale,.217*scale,floorColor,.038)
   }
  }
 }
 // 장면마다 배경과 소품으로 조립한다.
 if(nursery){
  for(let i=-9;i<=9;i++)box(i*.407,-.061,0,.404,.123,6,i%2?0xbb7345:0xac673b,4);
  box(0,1.962,-1.95,8,4,.192,0xedc58a);
  for(let i=-15;i<=15;i++)box(i*.234,1.92,-1.839,.086,4,.047,0xffdfa9);
  box(-.59,2.12,-1.734,2.118,1.906,.09,ivory);
  for(const i of [-1,1])for(const j of [-1,1])
   box(-.59+i*.482,2.12+j*.422,-1.665,.897,.762,.058,0x83bcd1,2);
  beam([-.974,2.57,-1.58],[-.974,2.57,-1.484],.23,0xffcf61,18,.23,1);
  for(const i of [-1,1]){
   for(let k=0;k<5;k++)cyl(-.59+i*(.867+k*.091),2.16,-1.464,.082,1.99,tint(0x3c8c84,.79+k*.071),8,.066);
   box(-.59+i*1.077,2.04,-1.39,.531,.157,.14,brass)
  }
  box(1.53,.68,-1.488,1.34,1.37,.54,ivory);
  for(let j=0;j<4;j++){box(1.53,.221+.312*j,-1.194,1.216,.276,.09,oak);ball(1.53,.221+.312*j,-1.136,.05,.05,.054,brass)}
  flowerpot(1.94,1.372,-1.36,.205,true);
  for(const s of [-1,1])ball(1.39+.193*s,1.932,-1.34,.136,.133,.118,wood,9,6);
  ball(1.39,1.56,-1.34,.181,.205,.165,wood);
  ball(1.39,1.818,-1.329,.248,.221,.193,oak,11,6);
  for(const s of [-1,1])ball(1.39+.084*s,1.823,-1.15,.025,.032,.028,ink);
  ball(1.39,1.737,-1.14,.094,.056,.048,cream);
  shade(0,.35,1.926,1.493,0x39766e,.01);shade(0,.35,1.82,1.38,0x529d82,.021);
  for(let k=0;k<6;k++){
   at(pose(.974+.18*(k%3),.118+.19*Math.floor(k/3),.71+k*.036,.25+.59*k),()=>box(0,0,0,.181,.182,.183,[jade,amber,coral][k%3]))
  }
  for(let i=-2;i<=2;i++){
   const u=i*.48,h=2.74+.136*sin(3.5*i);
   cyl(u,3.102,0,.009,(3.143-h)*2,brass,5);
   for(let j=0;j<5;j++)at(pose(u,h,0,0,0,TAU*j/5),()=>tri([-.065,-.043,0],[.071,-.039,0],[0,.185,0],i%2?cream:amber,1))
  }
 }else if(picnic){
  cyl(0,-1.37,1.12,6.55,2.735,0x79a14f,19,5.97);
  for(let i=0;i<14;i++){
   const x=(i-6.5)*.93,z=abs(x)>2.38?rnd()*6-4:-4.39;
   if(x>.53&&x<2.35)continue;
   if(abs(x)>1.04)pine(x,0,z,2.1+rnd()*3.1);
   hedge(x,0,z+.684,.42+rnd()*.84,true)
  }
  for(const s of [-1,1]){
   pine(2.88*s,0,-.88,4.44);
   hedge(1.944*s,.005,.6,.545,true)
  }
  for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
   const c=Math.abs(i)%2+(Math.abs(j)%2);
   box(i*.236,.015,j*.236+.035,.237,.024,.237,[0xc74933,0xe1805d,0xffcd94][c])
  }
  at(pose(-1.17,.039,.89,.27),()=>{
   box(0,.164,0,.51,.323,.345,0xc08539);
   for(let j=0;j<5;j++)box(0,.072+.052*j,0,.54,.017,.368,wood);
   for(let j=0;j<5;j++)ball((j%3)*.136-.135,.341,j<3?.09:-.073,.086,.09,.082,j%2?amber:red);
   for(let j=0;j<10;j++)beam([.242*cos(j*PI/10),.32+.312*sin(j*PI/10),0],[.242*cos((j+1)*PI/10),.32+.312*sin((j+1)*PI/10),0],.021,oak)
  });
  ball(1.108,.245,.937,.212,.216,.212,0x15777a,12,6);
  cyl(1.108,.26,.937,.221,.075,light,12);
  for(let i=0;i<7;i++)hedge(-2.15+i*.72,0,1.882+i%2*.341,.34,true)
 }else if(wedding){
  boardwalk(-3,22,9);fence(-2.63,4);
  box(0,.011,0,1.782,.027,5,0x9f3230);
  for(const s of [-1,1]){
   box(s*.84,.029,0,.043,.011,5,amber);
   const x=s*1.304;
   lathe(x,0,-.66,[[0,.211],[.222,.186],[.295,.123],[1.982,.112],[2.126,.19]],ivory,13);
   for(let j=0;j<13;j++){
    const y=.33+.127*j;
    ball(x+.145*cos(1.03*j),y,-.61+.127*sin(j),.085,.085,.083,j%2?0xe87066:jade,7,4)
   }
   for(let k=-2;k<4;k++)flowerpot(s*(1.021+abs(k)*.106),.017,.441*k,.242,true);
   lamp(1.81*s,0,-1.704,2.572)
  }
  let prev=[1.304,2.14,-.66];
  for(let j=1;j<=28;j++){
   const t=j*PI/28,p=[1.304*cos(t),2.13+.831*sin(t),-.66];
   beam(prev,p,.084,ivory,7);prev=p;
   for(let k=0;k<3;k++)ball(p[0]+.15*(rnd()-.5),p[1]+.15*(rnd()-.5),-.577+.074*k,.134,.126,.136,k===0?0x408254:(j+k)%3?0xffcebb:0xf05a59,7,4,.21)
  }
  for(let j=0;j<62;j++){
   const x=(rnd()-.5)*1.664,z=(rnd()-.39)*3.12;
   ball(x,.041,z,.024,.011,.041,j%2?light:0xf79980,5,3)
  }

 }else if(tower){
  cyl(0,-1.472,0,5.8,2.91,0x668c4d,20,4.812);
  for(let i=-2;i<=2;i++)for(let j=-3;j<=5;j++)
   box(i*.631+(j%2)*.23,-.044,-j*.574,.613,.115,.561,tint(0xd3ad76,.84+.251*rnd()),4);
  fence(-1.927,3);
  for(const s of [-1,1]){
   lamp(1.70*s,0,-1.66,2.733);
   pine(3.19*s,-.03,-.316,3.38);
   for(let k=0;k<6;k++)hedge(s*(1.71+rnd()*.65),0,k*.636-1.387,.531+rnd()*.397,true)
  }
  at(pose(-1.327,0,-.625,.33),()=>{
   cyl(0,.631,0,.105,1.21,wood);
   box(0,1.163,0,.874,.33,.083,0x326452);
   box(0,1.162,.059,.445,.045,.035,ivory);
   tri([.127,1.284,.091],[.322,1.162,.091],[.127,1.039,.091],ivory)
  })
 }else if(boat){
  for(let i=-8;i<=8;i++){
   const w=3.11-.12*max(0,-i);
   box(0,-.204,.293*i,w*2,.373,.296,ivory);
   box(0,-.052,.293*i,w*2-.117,.105,.29,tint(0xae6f4d,.91+rnd()*.18),4);
   for(let k of [-1,1])box(k*w,.12,.293*i,.17,.51,.321,jade)
  }
  fence(-2,2,true);
  for(const d of [-1,1]){
   beam([d*2,.813,-2],[d*2.99,.813,.467],.042,iron);
   for(let k=1;k<5;k++)cyl(d*(2+.202*k),.416,-2+.5*k,.034,.85,ivory);
   buoy(1.53*d,.592,-1.901,.407);
   beam([1.988*d,.03,-2],[1.988*d,3.676,-2],.038,ivory)
  }
  string([-2,3.536,-2],[2,3.536,-2],11,.316);
  for(let j=-2;j<=2;j++)box(j*.9,.178,-1.478,.896,.353,.338,0x2d7974)
 }else{
  boardwalk(-2.24,17,8);
  fence(-1.76,4);
  for(const d of [-1,1]){
   const x=d*1.936;
   cyl(x,1.697,-.964,.084,3.391,wood,8);
   for(const y of [.134,1.23,3.056])cyl(x,y,-.964,.111,.096,brass);
   flowerpot(d*1.579,.007,.53,.367,true);
   lamp(2.582*d,0,-1.549,2.465)
  }
  string([-1.94,3.10,-.964],[1.94,3.152,-.964],12,date?.287:.292);
  if(date){
   cyl(0,.396,.433,.11,.754,iron);
   cyl(0,.092,.433,.311,.162,oak,10,.142);
   cyl(0,.796,.433,.567,.116,wood,18);
   cyl(0,.862,.433,.555,.018,cream,18);
   for(const s of [-1,1]){
    const x=s*.316;
    cyl(x,.887,.463,.149,.027,light,12);
    cyl(x,.954,.463,.074,.123,s>0?coral:jade,12,.102);
    cyl(x,1.017,.463,.086,.008,wood);
    for(let j=0;j<8;j++)beam([x+s*.094+.047*sin(PI*j/8),.96+.049*cos(PI*j/8),.464],[x+s*.094+.047*sin(PI*(j+1)/8),.96+.049*cos(PI*(j+1)/8),.464],.008,cream)
   }
   flowerpot(0,.869,.21,.11,true);
   for(let k=0;k<3;k++)ball(.084*k-.064,.897,.731,.072,.028,.064,oak,7,4)
  }else{
   buoy(-1.328,.63,-1.659,.389);
   for(const d of [-1,1])at(pose(d*1.454,0,-.083,-.43),()=>{
    box(0,.34,0,.614,.678,.514,0xb5824f);
    for(let j of [-1,1])box(j*.231,.341,0,.071,.694,.545,wood);
    box(0,.676,0,.666,.039,.539,oak);
    if(d===1){
     box(0,.809,0,.532,.236,.366,jeans);
     box(0,.952,0,.56,.067,.393,cream);
     cyl(.098,1.051,0,.071,.179,coral,8)
    }
   })
  }
 }
 const island=mesh();
 const hearts=wedding||date;
 return {release,frame(a,t,angle){
  const w=picnic||boat||pier||tower?4.285:4.023;
  const d=max(w,(n>1?4.67:3.961)/max(.58,a)),r=angle*.85;
  const Y=picnic?2.02:tower?1.47:date?1.736:1.63,h=picnic?1.04:wedding?1.385:1.25;
  const bob=boat?.053*cos(t*1.35):0;
  const F=aim([d*sin(r),Y+bob,d*cos(r)],[0,h,0],.857,a);
  F.clock=t;F.enclosed=nursery?1:2;F.dusk=hearts?.922:picnic?.106:tower?.741:.338;
  const u=tower?.738:boat?.697:picnic?.608:.677,px=tower?.42:boat?-.277+sin(t*.223)*1.247:picnic?2.461:date?-.182:-2.864;
  const pz=tower?-12.462:boat?-16.4+1.48*cos(t*.213):-17.35;
  F.glow=nursery?null:[px,LIGHT[1]*u,pz];
  return [F,draw=>{
   draw(island);drawPeople(draw,t);
   if(!nursery){
    town.far(draw,boat?1.46*sin(t*.24):0);
    town.light(draw,px,pz,u);
    for(let i=0;i<3;i++){
     town.ship(draw,6.1-i*8.28+sin(t*.3+i)*(boat?2.81:.85),-10.13-i*2.436,i*1.26+.48,t+i*.3,i%2?.615:.867);
     town.bird(draw,-5.422*cos(.37*t+.79*i),2.316+i*.553,-7.74+sin(.324*t)*1.8,t+2*i)
    }
   }
  }]
 }}
}

// 같은 자동차 모형을 전시장, 거리 주차 자리와 해안도로에서 쓴다.
function showCar(renderer,id,paint){
 const {mesh,release,pine,hedge,rnd,box,at,cyl,hoop,beam,ball,shade,lamp}=coastKit(renderer);
 const car=makeCar(renderer,id,paint);
 cyl(0,-1.081,0,7.9,1.84,0x5d6d72,28,7.45);
 cyl(0,-.221,0,7.521,.224,0x997255,48);
 for(let j=0;j<52;j++)at(pose(0,0,0,TAU*j/52),()=>{
  box(0,-.11,5.666,.642,.023,3.134,0xbf8e61,4);
  if(j%2===0)cyl(0,.347,6.91,.086,.963,iron,8)
 });
 for(let j=0;j<26;j++){
  const t=TAU*j/26,u=t+TAU/26;
  for(const y of [.34,.74])beam([6.91*sin(t),y,6.91*cos(t)],[6.91*sin(u),y,6.91*cos(u)],.033,y>.6?brass:iron);
  if(!(j%5))lamp(6.91*sin(t),-.035,6.91*cos(t),2.314)
 }
 for(const i of [-1,1]){
  for(let j=0;j<3;j++)pine(i*(4.534+rnd()),-.141,1.601-j*2,3.1+1.15*rnd());
  for(let j=-4;j<=4;j++)hedge(i*4.49,-.09,j*.94,.53+.29*rnd(),true)
 }
 cyl(0,-.087,0,3.311,.168,0x273b47,48,3.25);
 hoop(0,-.001,0,3.164,.054,brass,48);hoop(0,0,0,3.008,.023,cream,48);
 for(let i=0;i<48;i++)at(pose(0,0,0,i*TAU/48),()=>box(0,.016,2.915,.027,.017,i%4?.066:.144,amber));
 shade(.04,0,1.134,2.014,0x1b2935,.003);shade(.073,0,.93,1.736,0x0d1821,.014);
 const set=mesh();
 return {free:true,release(){car.remove();release()},frame(a,t,angle){
  const r=.855+angle,d=max(5.71,(id==='lux'?6.4:5.732)/max(.54,a));
  const F=aim([sin(r)*d,2.23+d*.062,cos(r)*d],[0,.79,0],.746,a);
  F.enclosed=2;F.clock=t;F.dusk=.336;
  return [F,draw=>{
   town.far(draw);town.light(draw,-7.9,-14,.533);town.ship(draw,-10.6,-4.85,.71,t);
   draw(set);car.draw(draw,pose(0,.02,0))
  }]
 }}
}

// 바다 위 전시대에서는 차를 돌리고, 작업실 안에서는 차체와 진열대를 함께 본다.
function motorRoom(renderer,spec,S){
 const {mesh,release,box,at,cyl,hoop,beam,shade,cymbal,ball,flowerpot}=coastKit(renderer);
 const id=spec.id,car=makeCar(renderer,id,spec.paint),neon=spec.bay==='night';
 const models=[...new Set([...(S.harbor?.collection||[]),S.cx?.k])].filter(k=>G.RE.CAR[k]);
 const tiny=models.map(k=>makeCar(renderer,k,S.harbor?.paints?.[k]));
 const trim=neon?0x47f4eb:amber,paint=neon?0x22263e:0x286569;
 for(let x=-6;x<=6;x++)for(let z=-5;z<=5;z++)box(x,-.072,z,.994,.113,.994,
   neon?(x+z)%2?0x272748:0x1d1e3a:(x+z)%2?0x797677:0x888989);
 box(0,2.23,-3.753,14,5,.238,paint);
 for(const i of [-1,1]){
  box(i*5.81,2.23,.14,.2,5,7.82,paint);
  for(let j=-3;j<=3;j++)box(i*5.639,2.42,j,.12,4.84,.121,iron);
  for(const z of [-2.81,-1.66,0,1.66,2.81]){
   box(i*5.564,2.31,z,.103,3.819,.114,trim,1);
   if(!neon)box(i*5.59,2.4,z,.06,2.91,.86,glass,2)
  }
 }
 box(0,4.841,0,12,.34,8.4,ink);
 for(let j=-4;j<=4;j++)box(j*1.282,4.44,-.026,.13,.137,7.28,iron);
 for(let j=-1;j<=1;j++)box(0,4.342,j*2.72,9.328,.084,.281,light,1);
 for(const y of [.17,.57,.714,3.984])box(0,y,-3.546,11.57,.084,.082,trim,1);
 box(0,2.259,-3.314,7.984,2.096,.381,iron);
 for(let i=0;i<6;i++){
  const x=(i-2.5)*1.253;
  box(x,2.203,-3.107,1.196,1.867,.155,neon?0x1c1a2e:0x224348);
  box(x,1.906,-2.81,1.193,.086,.735,brass);
  box(x,2.732,-3.013,.753,.041,.038,i<tiny.length?trim:0x576461,i<tiny.length?1:0)
 }
 for(const i of [-1,1]){
  cyl(i*4.31,3.966,-1.833,.025,1.41,iron);
  cymbal(i*4.31,3.312,-1.833,.427);
  box(i*4.268,.585,-2.091,1.39,1.17,.797,neon?0x423479:0x9f4134);
  box(i*4.268,1.174,-2.091,1.432,.071,.853,iron);
  for(let j=0;j<4;j++)box(i*4.268,.235+j*.248,-1.664,.793,.051,.068,ivory);
  for(const k of [-1,0,1]){
   cyl(i*4.268+k*.332,1.418,-2.19,.11,.449,k?oak:jade);
   cyl(i*4.268+k*.332,1.68,-2.19,.108,.117,iron)
  }
  for(let j=0;j<3;j++){
   cyl(i*4.152,.179+j*.329,-.327,.547,.324,0x1b1e29,24);
   hoop(i*4.152,.344+j*.329,-.327,.45,.09,0x63717f,24)
  }
  flowerpot(i*4.82,0,.26,.471)
 }
 cyl(0,.041,0,3.012,.154,ink,48);
 cyl(0,.133,0,2.827,.055,neon?0x243650:0x5c6264,48);
 hoop(0,.183,0,2.763,.057,trim,48,1);
 for(let i=0;i<40;i++)at(pose(0,.16,0,i*TAU/40),()=>box(0,.027,2.539,.027,.017,i%5?.091:.207,trim,1));
 shade(.011,0,1.17,2.056,0x182032,.17);shade(.09,0,.962,1.801,0x0d171f,.177);
 const workshop=mesh();
 return {free:true,release(){car.remove();for(const m of tiny)m.remove();release()},frame(a,t,angle){
  const d=max(5.954,(id==='lux'?6.662:6.031)/max(.54,a));
  const F=aim([0,2.337+d*.046,d],[0,1.132,0],.793,a);
  F.clock=t;F.night=neon?.46:0;
  return [F,draw=>{
   draw(workshop);
   tiny.forEach((m,i)=>{
    const p=pose((i-2.5)*1.253,1.966,-2.798,1.149);
    for(let j=0;j<3;j++)p[j]=mul(p[j],.265);m.draw(draw,p)
   });
   car.draw(draw,pose(0,.191,0,-.908-angle))
  }]
 }}
}
function makeDrive(renderer,id,S,spec){
 const free=spec.free&&!S.day,view=$('driveView');
 const {mesh,release,pine,hedge,at,box,cyl,quad,ball,beam,tri,hoop,shade,lamp,rnd}=coastKit(renderer);
 const car=makeCar(renderer,id,spec.paint),ride=$('ride'),pit=$('pit'),tag=pit.querySelector('small'),headline=pit.querySelector('h2'),
  copy=pit.querySelector('p'),start=pit.querySelector('button'),exit=pit.querySelector('button:last-child'),
  progress=$('milestone').firstElementChild,flags=$('flags'),title=$('routeTitle');
 const name=G.RE.CAR[id].n,owner=S.cx?.k===id;
 // 중앙선을 따라 휘는 해안도로. 거리와 속도는 화면 안의 단위로만 쓴다.
 const end=288,lanes=[-1,1,-1,-1,1,1,-1,1],gates=lanes.map((s,i)=>[28+i*33,s]);
 const count=free?0:gates.length,focus=end+18;
 const circle=d=>d*TAU/end;
 // 접점부터 접선까지 이어지는 순환도로. 속도와 거리는 화면 안에서만 쓴다.
 const X=free?d=>45*(1-cos(circle(d)))+4.3*sin(3*circle(d)):d=>6.34*sin(d/21.51-.48)+3.39*cos(d/12.541+1.283);
 const Z=free?d=>-41*sin(circle(d))-2.71*sin(circle(d)*3):d=>-d;
 const Y=free?d=>1.7+.814*sin(circle(d)*2)+.428*cos(circle(d)*3):d=>1.422+.78*sin(d/26-.621)+.463*cos(d/17+.81);
 const yaw=d=>-Math.atan2(X(d+.5)-X(d-.5),Z(d-.5)-Z(d+.5));
 const pos=(d,u=0,h=0)=>[X(d)+u*cos(yaw(d)),Y(d)+h,Z(d)-u*sin(yaw(d))];
 const roll=d=>Math.atan((Y(d+1)-Y(d-1))*.5);
 const asphalt=0x45515c,concrete=0xbeb9a8;
 const sections=[];
 // 구간마다 따로 묶어 가까운 곳과 앞쪽만 그린다.
 for(let k=free?0:-1;k<(free?12:13);k++){
  const from=k*24,to=from+24,bridge=(k===3||k===4||k===9);
  for(let d=from;d<to;d+=2){
   const strip=(u,v,p,q,c)=>quad(pos(d,u,p),pos(d,v,q),pos(d+2,v,q),pos(d+2,u,p),c);
   strip(-4.122,4.122,0,0,asphalt);
   if(d%6!==0)strip(-.068,.068,.009,.009,ivory);
   for(const s of [-1,1]){
    strip(s*3.856,s*3.985,.01,.01,amber);
    strip(s*4.116,s*4.646,.008,.032,concrete);
    strip(s*4.648,s*4.826,.17,.17,(d+2)%4?ivory:red);
    strip(s*4.645,s*4.648,.025,.171,0x82695a);
    strip(s*4.826,s*4.926,.17,-.664,0x677d78);
    beam(pos(d,s*4.718,.812),pos(d+2,s*4.718,.812),.069,bridge?red:cream,6);
    if(d%4===0){
     at(pose(...pos(d,s*4.725,.11),yaw(d)),()=>{
      box(0,.352,0,.128,.709,.144,iron);box(0,.732,0,.182,.149,.184,amber,1)
     })
    }
   }
   if(!bridge){
    strip(4.869,10.273,.014,.704,0x547d45);strip(-4.877,-6.73,.021,-1.191,0x517554);
    strip(-6.727,-7.386,-1.17,-5.161,0x52656b);strip(10.243,11.33,.705,-4.65,0x55685d);
    if(d%4===0){
     const r=1.12+rnd()*1.33;
     ball(...pos(d,8.08,.679),3.346,r,3.643,0x517d52,8,4,.66);
     pine(...pos(d,7.25,.79),3.66+4.01*rnd());
     ball(...pos(d,-6.406,-1.25),1.566,1.308,2.145,0x676365,7,4,.35)
    }
    if(d%8===0)hedge(...pos(d,5.63,.11),.71+rnd()*.47,true)
   }else{
    strip(-4.906,4.906,-.584,-.584,0x536664);
    if(d%8===0)for(const s of [-1,1])cyl(...pos(d,s*3.72,-2.54),.498,4.103,stone,7,.668)
   }
   if(d%12===0){
    if(bridge){
     for(const s of [-1,1])at(pose(...pos(d,s*4.733),yaw(d)),()=>{
      box(0,3.629,0,.39,8.032,.41,red);box(0,7.65,0,.45,.311,.47,cream);
      for(let j=1;j<6;j++)for(const h of [-1,1])beam([0,6.74-.425*j,0],[0,.674,j*1.077*h],.029,ivory,5)
     });
     beam(pos(d,-4.713,6.716),pos(d,4.713,6.716),.187,red,6)
    }else{
     const s=d%24===0?-1:1;
     lamp(...pos(d,s*4.54,.039),3.177)
    }
   }
  }
  sections.push([from,mesh()])
 }
 const finishMesh=()=>{
  at(pose(...pos(end+2),yaw(end+2)),()=>{
   for(const s of [-1,1]){
    cyl(s*4.325,2.61,0,.129,5.22,red);
    ball(s*4.325,5.34,0,.219,.219,.219,amber)
   }
   for(let i=0;i<20;i++)for(let j=0;j<2;j++)
    box((i-9.5)*.432,4.342+.43*j,0,.434,.432,.107,(i+j)%2===0?ivory:iron);
  });
  for(let i=0;i<16;i++)for(let j=0;j<2;j++){
   const d=end-j*.5,w=i*.5-4;
   quad(pos(d,w,.034),pos(d,w+.5,.034),pos(d+.5,w+.5,.034),pos(d+.5,w,.034),(i+j)%2===0?ivory:iron)
  }
  for(let i=0;i<11;i++){
   const u=i*.89-4.411;
   hedge(...pos(end+8.57,u,0),.71,true)
  }
  return mesh()
 };
 const finish=free?null:finishMesh();
 // 금빛 바퀴 문장을 지나면 도로 위의 깃발이 사라진다.
 for(const s of [-1,1]){
  cyl(s*1.457,1.46,0,.047,2.924,cream,7);
  ball(s*1.457,2.94,0,.106,.106,.106,amber);
  tri([s*1.449,2.836,.012],[s*.682,2.554,.012],[s*1.449,2.243,.012],0xe04029,1);
  box(s*1.438,.317,0,.12,.513,.12,red)
 }
 hoop(0,.052,0,1.58,.18,amber,26,1);
 const gate=mesh();
 beam([0,0,-.097],[0,0,.097],.617,0xe8a12e,16);
 beam([0,0,.10],[0,0,.111],.512,0x105758,16);
 for(let j=0;j<5;j++)at(pose(0,0,.131,0,0,j*TAU/5),()=>{
  tri([-.17,-.098,0],[0,.426,0],[.17,-.098,0],0xffed96,1)
 });
 const star=mesh();
 shade(0,0,.871,1.549,0x1f2636,.036);const shadeMesh=mesh();
 for(let i=0;i<24;i++)at(pose(0,.14,0,TAU*i/24),()=>box(0,.37+.77*rnd(),.79+.83*rnd(),.087,.144,.102,i%3?0xffda55:0x53eec5,1));
 const spray=mesh();


 let d=0,v=0,side=0,target=0,steering=0,angle=0,brake=false,phase='',hit=0,n=0,burst=0,timer=0,turn=.0;
 const pedals=ride.querySelector('.pedals');
 let lap=0,gas=false,left=false,right=false,night=false,high=false;
 ride.classList.toggle('freeRide',free);pedals.querySelector('[data-steer="2"]').hidden=!free;
 pedals.querySelector('[data-steer="0"]').textContent=free?'제동':'감속';
 view.firstElementChild.textContent='높은 시점';view.lastElementChild.textContent='밤 풍경';
 function scoreboard(){
  if(free){
   const key=Math.min(3,Math.floor(d/72));
   const label=['등대 순환로','붉은 다리','갈매기 해안','솔바람 언덕'][key];
   const txt=(lap?lap+'바퀴 · ':'')+(brake?'제동 중':gas?'가속 중':v<.4?'가속을 꾹 눌러요':'천천히 감속 중');
   if(title.textContent!==label)title.textContent=label;
   if(flags.textContent!==txt)flags.textContent=txt;
   return
  }
  const lane=gates[n]?.[1];
  flags.textContent='깃발 '+hit+' / '+count;
  title.textContent=n===count?'도착선까지':(lane<0?'◀  왼쪽 깃발':'오른쪽 깃발  ▶');
  progress.style.transform='scaleX('+d/end+')'
 }
 function panel(step){
  phase=step;ride.dataset.phase=step;pit.hidden=step==='run';pedals.hidden=step!=='run';$('pauseRide').disabled=step!=='run';
  title.textContent='등대 가는 길';
  view.hidden=!free||step!=='run';left=right=brake=gas=false;
  if(free)target=side;
  for(const b of pedals.children)b.classList.remove('pressed');
  if(step==='run'){scoreboard();return}
  if(free&&step==='paused')flags.textContent='일시 정지';
  tag.textContent=(owner?'내 차':'무료 시승')+' · '+name;
  exit.hidden=step==='ready';
  if(free){
   headline.textContent=step==='paused'?'길가에서 잠시 쉬어요':'해안 순환도로';
   copy.textContent=lap?'총 '+lap+'바퀴 · 차고에 모형을 보관했어요.':'가속을 길게 누르고 좌우로 운전하세요. 제동을 누르면 멈춰요. 한 바퀴를 돌면 차고에 모형이 남아요.';
   start.textContent=step==='paused'?'이어서 달리기':'운전하기';
   exit.textContent='돌아가기';return
  }
  exit.textContent='전시장으로';
  if(step==='finish'){
   G.UI.finishDrive(hit,count);
   headline.textContent=hit===count?'모든 깃발을 모았어요!':'등대에 도착했어요!';
   copy.textContent='깃발 '+hit+' / '+count+(S.day?'':' · 내 최고 기록 '+S.harbor.flags+'개')+(S.day?'':'\n나들이 여권에 해안도로 도장을 찍었어요.');
   start.textContent='한 번 더 달리기'
  }else{
   headline.textContent=step==='paused'?'잠깐 쉬는 중':'등대로 가는 해안도로';
   copy.textContent='차가 앞으로 달려요. 화살표로 차선을 바꿔 금빛 별이 있는 깃발 사이로 지나가세요.';
   start.textContent=step==='paused'?'이어서 달리기':'출발하기'
  }
 }
 function action(cmd){
  if(free&&cmd==='light'){night=!night;view.lastElementChild.textContent=night?'낮 풍경':'밤 풍경'}
  if(free&&cmd==='camera'){high=!high;view.firstElementChild.textContent=high?'낮은 시점':'높은 시점'}
  if(cmd==='pause'&&phase==='run')panel('paused');
  if(cmd==='go'&&phase!=='run'){
   if(phase==='finish'){
    d=v=side=target=angle=steering=turn=hit=n=timer=burst=0
   }
   panel('run');wasActive=false
  }
  invalidate()
 }
 function control(s,down){
  if(phase!=='run')return;
  if(s===0)brake=down;
  else if(s===2){if(!free)return;gas=down}
  else if(free){if(s<0)left=down;else right=down}
  else if(down)target=2.034*s;
  pedals.querySelector('[data-steer="'+s+'"]').classList.toggle('pressed',down);
  invalidate()
 }
 function updateRide(dt){
  timer+=dt;
  if(free){
   v=clamp(v+dt*(brake?-19.5:gas?10.52-.36*v:-1.06-.286*v),0,19.7);
   target=clamp(target+(Number(right)-Number(left))*dt*Math.min(5.64,v*.49),-3.01,3.01)
  }
  const want=brake?4.33:abs(side)>3.12?8.5:14.71;
  if(!free)v=mix(v,want,1-Math.exp(-dt*(brake?4.5:1.34)));
  steering+=((target-side)*34.8-steering*9.51)*dt;
  side=clamp(side+steering*dt,-3.12,3.12);
  d=free?d+dt*v:min(end,d+dt*v);
  angle=mix(angle,-Math.atan(steering*.0397),1-Math.exp(-dt*10));
  turn=mix(turn,clamp((target-side)*.114,-.29,.29),1-Math.exp(-dt*4));
  burst=max(0,burst-dt);
  if(free){
   if(d>=end){d-=end;lap++;burst=.68;if(lap===1)G.UI.completeLap(id)}
   scoreboard();return
  }
  if(d>=(gates[n]?.[0]??1e6)){
   const got=abs(side-gates[n][1]*2.034)<1.28;
   if(got){hit++;burst=.68}
   n++;scoreboard()
  }
  if(d>=end){scoreboard();panel('finish')}
 }
 flags.textContent='깃발 0 / '+count;progress.style.transform='scaleX(0)';panel('ready');
 return {drive:true,action,control,moving:()=>phase==='run',
  status:()=>({phase,d,side,hit,next:free?0:gates[n]?.[1]||0,brake,gas,free,lap,v,night,high}),
  release(){car.remove();release();ride.removeAttribute('data-phase');ride.classList.remove('freeRide');view.hidden=true},
  frame(a,clock,spin,dt){
   if(phase==='run'){
    const steps=max(1,Math.ceil(dt/.026));
    for(let i=0;i<steps&&phase==='run';i++)updateRide(dt/steps);
    progress.style.transform='scaleX('+d/end+')'
   }
   const near=phase==='ready',done=phase==='finish',wide=a>1.2;
   const h=high?7.24:wide?3.69:4.23,lens=wide?.829:1.024;
   const axle=pose(...pos(d,side*.843),yaw(d+1.18));
   const dist=8.24*max(1,.432/a);
   let eye=pt(axle,[0,h,dist]),look=pt(axle,[0,wide?1.773:2.097,0]);
   if(near){eye=pos(-6.837,2.72,2.45);look=pos(.53,0,wide?.95:.04)}
   if(done){eye=pt(axle,[1.987,2.02,6.94]);look=pt(axle,[0,wide?1.04:.668,0])}
   const F=aim(eye,look,lens,a);
   F.clock=clock;F.enclosed=2;F.night=night?1:0;F.dusk=free?.33+.16*cos(circle(d)):.21+d/end*.47;
   // 가로로 돌리면 안내문은 오른쪽, 자동차는 왼쪽에 둔다.
   if(wide&&phase!=='run'&&stage.clientHeight<=580)F.offsetX=-min(.461,340/stage.clientWidth);
   else if(near&&!wide)F.offsetX=.088;
   const beacon=[X(focus)+1.716,LIGHT[1]*1.263,-focus];
   F.glow=free?null:d>206?beacon:null;
   const stamp=pose(...pos(d,side,.072),PI+yaw(d)+angle,-roll(d),turn*.11);
   return [F,draw=>{
    for(const [x,part] of sections){
     const ahead=free?(x-d+end+39)%end-39:x-d;
     if(ahead>=-39&&ahead<72)draw(part)
    }
    if(free){
     for(let i=0;i<12;i++){
      const h=i*24+14,far=(h-d+end+17)%end-17;if(far>82)continue;
      const [X,,Z]=pos(h,-14-(i%2)*3.71);
      if(i%3===0)town.light(draw,X,Z,1.31);
      else town.ship(draw,X,Z,yaw(h)+.45,clock+i,1.02);
      const p=pos(h,-5.6+2.6*sin(clock*.41+i),4.31+i%4);
      town.bird(draw,...p,clock+i)
     }
    }else{
    if(d>end-92){if(!done)draw(finish);town.light(draw,beacon[0],beacon[2],1.263)}
    if(d<90)town.light(draw,-20.87,-49,.98);
    if(d>80&&d<176)town.light(draw,-25,-153,1.17);
    for(let j=0;j<9;j++){
     const z=22+33*j;if(z<d-9||z>d+81)continue;
     town.ship(draw,-12-j%3*4.215,-z,1.627*j+.24,clock+.31*j,1.02);
     town.bird(draw,j%3*4-8+sin(.72*clock),4.374+j%4,-z+.36*clock%4,clock+j)
    }
    }
    car.draw(draw,stamp,(d+end*lap)/.307,turn);
    draw(shadeMesh,pose(...pos(d,side,.018),yaw(d)+angle,roll(d)));
    for(let j=n;j<count;j++){
     const [k,s]=gates[j];
     if(k>d+68)break;
     draw(gate,pose(...pos(k,s*2.034,.014),yaw(k),roll(k)));
     draw(star,pose(...pos(k,s*2.034,1.551+.13*sin(timer*3)),yaw(k)+.444*sin(timer*4)))
    }
    if(burst>0)draw(spray,pose(...pos(d,side,(.68-burst)*2.44),timer*2))
   }]
  }}
}

// 걷는 곳은 큰길, 골목, 선착장이다. 길을 가로질러 건물 안에 서지 않게 한다.
const walkable=(x,z)=>(z>=-4.75&&z<=10.03&&abs(x)<=2.53)||
 (z>=1.67&&z<=3.21&&abs(x)<=6.66)||(z>=-10.02&&z<=-4.5&&abs(x)<=1.33);
function routeTo(x,z,X,Z){
 const path=[];
 const crosswalk=(a,b)=>abs(a)>2.53&&b>=1.67&&b<=3.21;
 if(crosswalk(x,z)&&!crosswalk(X,Z))path.push([Math.sign(x)*2.25,z]);
 if(z<-4.75&&Z>=-4.75)path.push([0,-4.6]);
 if(Z<-4.75&&z>=-4.75)path.push([0,-4.6]);
 if(crosswalk(X,Z)&&!crosswalk(x,z))path.push([Math.sign(X)*2.15,Z]);
 path.push([X,Z]);return path
}
function camera(hero,yaw,top,cover,aspect){
 const wide=aspect>1.05,small=aspect<.59;
 const fov=cover?(wide?.79:.968):top?1.03:wide?1.04:1.09;
 const h=Math.tan(fov/2),w=h*aspect;
 // 가로 화면의 오른쪽은 출근 설정에 비워 둔다.
 const a=cover?(wide?-Math.atan(w*.23):0):yaw;
 // 부두 끝에서는 등대 불빛이 상단 정보판 아래로 보이도록 시선을 조금 든다.
 const pier=small&&!cover&&!top?clamp((-hero[2]-1)/8,0,1):0;
 const tilt=cover?(wide?.013:.025):top?1.42:wide?.163:.188-.133*pier;
 const s=sin(a),c=cos(a),C=cos(tilt),D=sin(tilt);
 const dist=cover?(wide?6.75:6.22):top?3.7:small?7.64:wide?7.16:6.4;
 const elev=cover?(wide?1.82:1.01):top?(wide?22.6:24.8):small?3.33-.84*pier:3.0;
 const eye=plus(top?[0,0,4.38]:hero,cover?[0,elev,dist]:[s*dist,elev,c*dist]);
 const forward=[-s*C,-D,-c*C],right=[c,0,-s],v=[-s*D,C,-c*D];
 const side=sqrt(w*w+1),height=sqrt(h*h+1);
 function visible(p,radius){
  const r=minus(p,eye),d=dot(forward,r);
  return d+radius>2&&abs(dot(right,r))<w*d+radius*side&&abs(dot(v,r))<h*d+radius*height
 }
 function screen(p){
  const r=minus(p,eye),d=dot(forward,r);
  return [.5+dot(right,r)/(d*w*2),.5+dot(v,r)/(d*h*2),d]
 }
 function ground(u,q){
  const r=plus(forward,plus(mul(right,(u*2-1)*w),mul(v,(1-2*q)*h)));
  if(r[1]>-.08)return null;
  const p=plus(eye,mul(r,-eye[1]/r[1]));
  return [p[0],p[2]]
 }
 return {eye,hero,forward,right,up:v,w,h,visible,screen,ground,top,cover:cover?1:0}
}

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let app,stage,canvas,room,gl,renderer,town,walker,style='',okay=false,office=false,cover=true,gender='m',look=0,overlay,pad,pins,reach,visit;
let raf=0,previous=0,elapsed=0,next=0,force=false,wasActive=false,wideView=false,nowCam=null;
let still='',shown='',lastInput=performance.now();
let x=0,z=5.18,yaw=0,heading=PI,step=0,walk=0,drag=null,stick=[0,0],route=[],arrive='',near='',stamp='';
let weather={dusk:0,night:0,storm:0,snow:0},keys=new Set();
const $=id=>document.getElementById(id);
const present=()=>okay&&canvas.isConnected;
const playing=()=>$('chest').hidden&&present()&&!feature&&!cover&&!app.classList.contains('sub')&&!app.classList.contains('dec')&&$('veil').hidden&&!document.hidden;
const active=()=>present()&&$('chest').hidden&&!document.hidden&&(cover?!$('home').classList.contains('reading'):feature?($('veil').hidden||app.classList.contains('memory')):playing());
function cancelRoute(){
 route=[];arrive='';if(overlay)overlay.classList.remove('travel')
}
function release(){
 drag=null;stick=[0,0];keys.clear();if(pad)pad.firstChild.style.transform=''
}
function invalidate(){
 force=true;
 if(!raf&&present()&&!document.hidden)raf=requestAnimationFrame(frame)
}
function setCanvas(city){
 if(!canvas||!room)return;
 if(city&&okay){
  if(room.isConnected){still=shown='';room.replaceWith(canvas);room.width=room.height=2;invalidate()}
 }else if(canvas.isConnected){
  canvas.replaceWith(room);canvas.width=canvas.height=2;release();cancelRoute();G.STAGE.resize()
 }
}
function fallback(){
 clearFeature();okay=false;setCanvas(false);app.dataset.view='plain';
 if(!cover&&G.UI?.S)G.UI.repaint()
}
function resize(){
 if(!present())return;
 markerState='';
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 const scale=min(devicePixelRatio||1,1.8,sqrt(1160000/(w*h)));
 const W=Math.round(w*scale),H=Math.round(h*scale);
 if(canvas.width!==W||canvas.height!==H){still=shown='';canvas.width=W;canvas.height=H}
 invalidate()
}
function refresh(g,i){
 gender=g==='f'?'f':'m';look=i||0;
 if(!okay||style===gender+look)return;
 walker?.remove();walker=makeWalker(renderer,gender,look);style=gender+look;invalidate()
}
function boot(){
 try{
  gl=canvas.getContext('webgl2',{alpha:false,antialias:true,stencil:false,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl){fallback();return}
  renderer=makeRenderer(gl);town=makeTown(renderer);walker=null;style='';okay=true;
  refresh(gender,look);changeScene()
 }catch(e){console.warn('항구를 그릴 수 없어 사무실을 엽니다.',e);fallback()}
}
// 시간과 돈은 게임이 관리한다. 여기에 놓는 카메라와 손가락 입력은 저장하지 않는다.
let feature=null,sceneName='',sceneAngle=0,sceneHand=null;
function clearFeature(){
 feature?.release();feature=null;sceneName='';sceneAngle=0;sceneHand=null;
 if(app)app.classList.remove('vista','onRoad','memory');
 shown=still=''
}
function features(s){
 const spec=G.UI?.feature;
 const key=spec?(spec.type+'|'+spec.id+'|'+(spec.variant||'')+'|'+(spec.withDate||'')+'|'+s.g+'|'+s.home.k+'|'+s.home.t+'|'+s.biz?.k+'|'+businessScale(s)+'|'+s.fam.k.length+'|'+s.fam.w+'|'+s.cx?.k+'|'+s.p):'';
 if(sceneName===key)return;
 clearFeature();
 if(!spec||!okay){invalidate();return}
 const {type,id}=spec;
 try{
  if(type==='front'){
   feature={release(){},frame(a,t,r){
    const F=town.view(id,a,r);
    F.clock=t;F.enclosed=0;F.dusk=.32;
    return [F,draw=>town.portrait(draw,F,id)]
   }}
  }else if(type==='district')feature=seeDistrict(renderer,id);
  else if(type==='cabin')feature=makeSuite(renderer,spec,s);
  else if(type==='visit')feature=makeInterior(renderer,id,s);
  else if(type==='motors')feature=spec.bay==='pier'?showCar(renderer,id,spec.paint):motorRoom(renderer,spec,s);
  else if(type==='garage')feature=showCar(renderer,id,spec.paint);
  else if(type==='drive')feature=makeDrive(renderer,id,s,spec);
  else feature=makeHoliday(renderer,id,s,spec.withDate);
  app.classList.add(type==='memory'?'memory':type==='drive'?'onRoad':'vista');
  sceneName=key;resize()
 }catch(e){console.warn('장면을 여는 중 문제가 생겨 사무실로 돌아갑니다.',e);clearFeature();fallback();return}
 invalidate()
}
function sceneFrame(t){
 if(!feature)return;
 const live=active();
 if(!live&&!force){wasActive=false;return}
 if(!force&&t<next){if(live)raf=requestAnimationFrame(frame);return}
 const moving=feature.moving?.(),continuous=moving||(!calm&&live);
 const dt=wasActive?clamp((t-previous)/1000,0,.24):0;
 wasActive=live;previous=t;force=false;
 next=t+(moving?30:sceneHand?34:t-lastInput>15000?154:79);
 if(!calm&&live)elapsed+=dt;
 if(!canvas.height||!stage.clientWidth)return;
 const subject=feature;
 const [F,draw]=subject.frame(canvas.width/canvas.height,elapsed,sceneAngle,live?dt:0);
 if(subject!==feature)return;
 let lamp=[-5,-5];
 if(F.glow){
  const ray=minus(F.glow,F.eye),depth=dot(ray,F.forward);
  if(depth>2){
   lamp=[.5+(F.offsetX||0)*.5+dot(ray,F.right)/(depth*F.w*2),.5+dot(ray,F.up)/(depth*F.h*2)];
   F.flash=.55
  }
 }
 renderer.render(F,(show,mirror)=>{if(!mirror)draw(show)},false,lamp);
 if(!raf&&continuous&&live)raf=requestAnimationFrame(frame)
}
function inspectStart(e){
 if(!feature||sceneHand||e.button!==0||!active()||feature.drive)return;
 canvas.setPointerCapture(e.pointerId);
 sceneHand={id:e.pointerId,x:e.clientX,start:sceneAngle};
 e.preventDefault()
}
function inspectMove(e){
 if(!sceneHand||sceneHand.id!==e.pointerId)return;
 const rate=feature.free?4.5:.96,limit=feature.free?TAU*4:.47;
 sceneAngle=clamp(sceneHand.start+(sceneHand.x-e.clientX)*rate/max(240,stage.clientWidth),-limit,limit);invalidate()
}
function inspectEnd(e){if(sceneHand?.id===e.pointerId)sceneHand=null}

function changeScene(){
 const city=okay&&(cover||!!feature||(!office&&!app.classList.contains('dec')));
 const mode=okay?cover?'title':city?'town':'room':'plain';
 if(app.dataset.view!==mode)app.dataset.view=mode;
 setCanvas(city);
 if(city)resize()
}
function title(g,i){
 if(!cover){clearFeature();release();cancelRoute();yaw=0;wideView=false;cover=true;changeScene()}
 refresh(g,i);invalidate()
}
function enter(s){
 clearFeature();release();cancelRoute();cover=false;office=false;wideView=false;stamp='';
 app.classList.remove('birdsEye');$('portZoom').setAttribute('aria-pressed','false');$('portZoom').lastElementChild.textContent='한눈에';yaw=0;heading=PI;step=walk=x=0;z=5.18;
 changeScene();sync(s)
}
function sync(s){
 if(cover||!okay)return;
 features(s);
 if(!okay)return;
 const city=!!feature||(!office&&!app.classList.contains('dec'));
 if(present()!==city)changeScene();
 if(!playing()){release();cancelRoute()}
 if(town.change(s))invalidate();
 refresh(s.g,G.WHO.face(s));
 const month=G.E.when(s).m,storm=s.k1<-.09||s.k6<-.24;
 const night=!storm&&s.p>6&&(s.work===2&&s.job&&s.p%8<4||s.p%16===11);
 const dusk=!storm&&!night&&s.p%8===6;
 const snow=!storm&&(month===12||month<=2)&&s.p%8!==1;
 const code=[storm,night,dusk,snow].join('/');
 if(code!==stamp){
  stamp=code;weather={storm:+storm,night:+night,dusk:+dusk,snow:+snow};invalidate()
 }
}
function desk(){if(!okay||cover)return;office=!office;release();cancelRoute();changeScene();G.UI.repaint()}
function zoom(){
 if(!playing())return;
 release();wideView=!wideView;yaw=0;app.classList.toggle('birdsEye',wideView);
 $('portZoom').setAttribute('aria-pressed',String(wideView));
 $('portZoom').lastElementChild.textContent=wideView?'가까이':'한눈에';
 invalidate()
}
function moveTo(target,id){
 cancelRoute();G.UI.play(false);
 route=routeTo(x,z,...target);arrive=id||'';
 overlay.classList.add('travel');invalidate()
}
function visitPlace(id){
 const p=places.find(v=>v.id===id);
 if(!p||cover||!$('veil').hidden)return;
 if(!okay){G.UI.ACT.go(id);return}
 if(G.UI.pg.length){G.UI.back(1,true)}
 if(office){office=false;changeScene();G.UI.repaint()}
 if(!playing())return;
 if(hypot(x-p.door[0],z-p.door[1])<.6||calm){
  [x,z]=p.door;cancelRoute();invalidate();G.UI.ACT.arrive(id);return
 }
 moveTo(p.door,id)
}
// 간판은 카메라가 바뀔 때만 다시 놓는다. 화면 위의 단추와 뉴스 자리를 피한다.
let markerState='';
function markers(F){
 if(!playing())return;
 const W=stage.clientWidth,H=stage.clientHeight;
 if(!W||!H)return;
 const close=places.find(p=>hypot(x-p.door[0],z-p.door[1])<1.18);
 const nextId=arrive||(!wideView&&close?.id)||'';
 if(near!==nextId||reach.dataset.walk!==arrive){
  near=nextId;reach.dataset.walk=arrive;reach.hidden=!near;
  if(near){
   visit.dataset.a=arrive?'cancelWalk':'visit:'+near;
   visit.textContent=arrive?'걷기 취소':close.name+(near==='home'?' 보기':' 들어가기')
  }
 }
 const state=[W,H,x,z,yaw,wideView,near,arrive,$('tick').className].join('/');
 if(state===markerState)return;
 markerState=state;
 const boxes=['hud','pane','portTools','portZoom','steer','reach','ctl','tick']
  .map(id=>$(id).getBoundingClientRect()).filter(r=>r.width&&r.height);
 const taken=(X,Y)=>boxes.some(b=>X+42>b.left&&X-42<b.right&&Y+52>b.top&&Y-4<b.bottom);
 const top=max($('hud').getBoundingClientRect().bottom,$('portTools').getBoundingClientRect().bottom)+6;
 const last=$('ctl').getBoundingClientRect().top-53;
 const low=max(top+94,min(last,$('tick').getBoundingClientRect().top-54));
 const pos=[];
 for(let i=0;i<pins.length;i++){
  const p=places[i],b=pins[i],q=F.screen(p.pin),u=q[0]*W,v=(1-q[1])*H;
  let X=clamp(u,42,W-42),Y=v-36;
  if(wideView){
   // 줌을 바꿔도 길의 양쪽에 세 곳씩, 손가락 한 개 너비 이상 떨어뜨린다.
   const row=i>>1;
   X=i%2?max(X,W/2+43):min(X,W/2-43);
   Y=clamp(Y,top+row*47,low-(2-row)*47);
   if(row)Y=max(Y,pos[i-2]+47);
   pos.push(Y)
  }
  const hidden=!wideView&&(F.hidden.includes(p.id)||q[2]<F.screen(F.hero)[2]-2.25||u< -10||u>W+10||Y<5||Y>last||taken(X,Y));
  if(b.hidden!==hidden)b.hidden=hidden;
  if(!hidden){
   boxes.push({left:X-38,right:X+38,top:Y,bottom:Y+45});
   const t='translate('+Math.round(X-38)+'px,'+Math.round(Y)+'px)';
   if(b.style.transform!==t)b.style.transform=t
  }
 }
}
function update(dt){
 const down=(a,b)=>+(keys.has(a)||keys.has(b));
 const dx=stick[0]+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
 const dz=stick[1]+down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
 const len=hypot(dx,dz);let vx=0,vz=0,speed=0,landed='';
 if(len>.08){
  cancelRoute();vx=(dx*cos(yaw)+dz*sin(yaw))/len;vz=(dz*cos(yaw)-dx*sin(yaw))/len;
  speed=4.8*min(len,1)
 }else if(route.length){
  const [X,Z]=route[0],d=hypot(X-x,Z-z);
  if(d<.18){x=X;z=Z;route.shift();if(!route.length){landed=arrive;cancelRoute()}}
  else{vx=(X-x)/d;vz=(Z-z)/d;speed=min(arrive?6.8:4.5,d/(dt||.001))}
 }
 const a=x+vx*dt*speed,b=z+vz*dt*speed;
 if(walkable(a,z))x=a;if(walkable(x,b))z=b;
 if(speed){
  const angle=Math.atan2(vx,vz)-heading;
  heading+=Math.atan2(sin(angle),cos(angle))*min(1,dt*16);
  step+=min(15,speed*3.15)*dt
 }
 walk=mix(walk,speed?1:0,min(1,dt*14));if(walk<.004)walk=0;
 if(landed)G.UI.ACT.arrive(landed)
}
function frame(t){
 raf=0;if(!present()||document.hidden)return;
 if(feature){sceneFrame(t);return}
 const motion=active(),busy=!!(route.length||drag||keys.size||walk);
 if(!force&&(!motion||calm&&!busy))return;
 // 메뉴가 무대를 덮으면 쉬고, 연속된 카드 뒤에는 마지막 한 장만 유지한다.
 if(!motion&&(!stage.clientHeight||still===(cover?'title':'play'))){force=false;wasActive=false;return}
 if(motion&&calm&&!busy&&nowCam&&shown===[cover,style,x,z,yaw,wideView,stamp].join('/')){
  force=false;markers(nowCam);return
 }
 if(!force&&t<next){raf=requestAnimationFrame(frame);return}
 const dt=wasActive?clamp((t-previous)/1000,0,.25):0;
 previous=t;wasActive=motion;force=false;
 // 조작하지 않을 때는 파도와 갈매기 움직임만 느리게 다시 그린다.
 next=t+(busy?30:t-lastInput>15000?141:cover?56:72);
 if(!calm&&motion)elapsed+=dt;
 // 느린 기기에서도 골목 입구를 건너뛰지 않도록 걸음을 짧게 나눠 계산한다.
 if(playing()){
  const steps=max(1,Math.ceil(dt/.035));
  for(let i=0;i<steps&&playing();i++)update(dt/steps)
 }
 if(!present()||feature)return;
 const asp=canvas.width/canvas.height,wide=asp>1.05,hero=cover?[wide?-.18:0,0,-7.18]:[x,0,z];
 const F=camera(hero,yaw,wideView,cover,asp);
 Object.assign(F,cover?{dusk:.83,night:0,storm:0,snow:0}:weather);
 F.clock=elapsed;F.target=route.at(-1);
 const b=F.screen(LIGHT);
 F.flash=+(b[2]>0&&(cover||!wideView&&abs(x)<2.7));
 renderer.render(F,(draw,mirror)=>{
  if(!mirror)walker.draw(draw,F,cover?PI+.21:heading,step,cover?0:walk);
  town(draw,F,mirror)
 },!wideView&&(cover||z< -2),[b[0],b[1]]);
 still=cover?'title':'play';shown=calm&&!busy?[cover,style,x,z,yaw,wideView,stamp].join('/'):'';
 nowCam=F;markers(F);
 if((motion&&!calm||busy)&&!raf)raf=requestAnimationFrame(frame)
}

// 화살표 한 번으로 차선을 바꾼다. 감속은 손을 떼거나 앱을 벗어날 때 풀린다.
function driveInput(){
 const controls=[...$('ride').querySelectorAll('[data-steer]')];
 const map={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowDown:0,KeyS:0,ArrowUp:2,KeyW:2};
 for(const b of controls){
  const s=+b.dataset.steer;
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0||!feature?.drive)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);feature.control(s,true)
  });
  for(const key of ['pointerup','pointercancel','lostpointercapture'])
   b.addEventListener(key,()=>feature?.control?.(s,false));
  b.addEventListener('click',e=>{
   if(e.detail===0&&feature?.drive){
    feature.control(s,true);
    const subject=feature;setTimeout(()=>{if(feature===subject)subject.control(s,false)},204)
   }
  })
 }
 for(const key of ['keydown','keyup'])addEventListener(key,e=>{
  if(!feature?.drive||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code in map){e.preventDefault();feature.control(map[e.code],key==='keydown')}
  if(e.code==='KeyP'&&key==='keydown'&&!e.repeat)feature.action(feature.moving()?'pause':'go')
 });
 const pause=()=>{if(feature?.drive&&feature.moving())feature.action('pause')};
 addEventListener('blur',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
}

function input(){
 driveInput();
 const wake=()=>{lastInput=performance.now()};
 canvas.addEventListener('pointerdown',inspectStart);
 canvas.addEventListener('pointermove',inspectMove);
 for(const id of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(id,inspectEnd);
 app.addEventListener('pointerdown',wake,{passive:true});
 addEventListener('keydown',wake);
 function grab(e){
  if(!playing()||drag||e.button!==0)return;
  const joy=e.currentTarget===pad;
  e.preventDefault();e.stopPropagation();
  e.currentTarget.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,joy,x:e.clientX,y:e.clientY,angle:yaw,turned:false};
  if(joy){G.UI.play(false);slide(e)}
  invalidate()
 }
 function slide(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.joy){
   const r=pad.getBoundingClientRect(),a=e.clientX-r.x-r.width/2,b=e.clientY-r.y-r.height/2,L=max(1,hypot(a,b)/(r.width*.315));
   stick=[a/L/(r.width*.315),b/L/(r.width*.315)];
   pad.firstChild.style.transform='translate('+a/L+'px,'+b/L+'px)'
  }else{
   if(hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.turned=true;
   if(drag.turned&&!wideView)yaw=drag.angle-(e.clientX-drag.x)*4.4/max(300,stage.clientWidth)
  }
  invalidate()
 }
 function drop(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(e.type==='pointerup'&&!drag.turned&&!drag.joy&&playing()&&nowCam){
   const r=stage.getBoundingClientRect();
   const p=nowCam.ground((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
   if(p){
    const [u,v]=p;
    if(walkable(u,v))moveTo(p);
    else{
     const b=places.find(b=>hypot(b.door[0]-u,b.door[1]-v)<2.6);
     if(b)visitPlace(b.id)
    }
   }
  }
  release();invalidate()
 }
 for(const v of [canvas,pad]){
  v.addEventListener('pointerdown',grab);
  v.addEventListener('pointermove',slide);
  for(const id of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(id,drop)
 }
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||!playing()||!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.code))return;
  e.preventDefault();keys.add(e.code);G.UI.play(false);invalidate()
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){release();cancelRoute();wasActive=false}else invalidate()
 });
 const visibility=new MutationObserver(()=>{
  if(!playing()){release();cancelRoute()}
  if(!active())wasActive=false;
  markerState='';
  if(active()||!still)invalidate()
 });
 visibility.observe($('chest'),{attributes:true,attributeFilter:['hidden']});
 visibility.observe($('veil'),{attributes:true,attributeFilter:['hidden']});
 visibility.observe(app,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(resize).observe(stage);
 const uiSize=new ResizeObserver(()=>{markerState='';if(playing())invalidate()});
 for(const id of ['pane','hud','ctl','tick'])uiSize.observe($(id))
}
function init(lite){
 app=$('app');stage=$('stage');room=$('view');overlay=$('town');pad=$('steer');reach=$('reach');visit=reach.firstElementChild;
 pins=places.map(p=>{
  const b=document.createElement('button');b.className='sign';b.dataset.a='visit:'+p.id;b.hidden=true;
  b.setAttribute('aria-label',p.name+'까지 걷기');b.textContent=p.name;$('signs').appendChild(b);return b
 });
 canvas=document.createElement('canvas');canvas.id='view';canvas.setAttribute('aria-hidden','true');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 canvas.addEventListener('webglcontextrestored',()=>{boot();if(!cover)G.UI.repaint()});
 if(lite){fallback();return}
 input();boot()
}
G.PORT={init,title,enter,sync,desk,zoom,visit:visitPlace,places,
 driveAction(a){feature?.action?.(a)},get ride(){return feature?.status?.()},get feature(){return sceneName},get enabled(){return okay},get outside(){return present()&&!cover},
 stop(){if(route.length||drag||keys.size){release();cancelRoute();invalidate()}},
 get position(){return {x,z,yaw,walking:!!route.length}}};
})(window);

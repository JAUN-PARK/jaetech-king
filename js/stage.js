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
function size(){vw=el.clientWidth;vh=el.clientHeight;if(!vw||!vh)return;dpr=Math.min(devicePixelRatio||1,vw<700?2.5:2);const w=Math.round(vw*dpr),h=Math.round(vh*dpr);if(out.width!==w||out.height!==h){out.width=w;out.height=h}cams();frame()}
// 네모꼴 자리에 그림 한 장 앉히기(위아래 변의 평균으로 기울기를 맞춘다)
function seat(x,q,w,h){const ax=(q[1][0]-q[0][0]+q[2][0]-q[3][0])/2/w,ay=(q[1][1]-q[0][1]+q[2][1]-q[3][1])/2/w,bx=(q[3][0]-q[0][0]+q[2][0]-q[1][0])/2/h,by=(q[3][1]-q[0][1]+q[2][1]-q[1][1])/2/h,cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;x.transform(ax,ay,bx,by,cx-(ax*w+bx*h)/2,cy-(ay*w+by*h)/2)}
const seen=()=>vw>0&&!document.hidden&&getComputedStyle(el).visibility!=='hidden';
function frame(){dirty=0;if(!vw||!ox||!ready)return;const now=performance.now();let more=0;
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
function snap(){if(!ready)return'';try{const c=cvs(480,320),x=c.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(480/RW,0,0,320/RH,0,0);world(x);return c.toDataURL('image/jpeg',.74)}catch(e){return''}}
// 앞그림(벽, 바닥, 가구) 한 장으로 합치기. n이 있으면 그 물건만 떨어지며 놓인다
function compose(n,k=1){fc.setTransform(1,0,0,1,0,0);fc.clearRect(0,0,RW,RH);for(const slot of['wall','floor',...ORDER]){const c=cur[slot];if(!c||!c.i)continue;const b=c.b,q=slot===n&&k<1;if(q){fc.globalAlpha=Math.min(1,k*2);fc.drawImage(c.i,b[0],b[1]-34*Math.pow(1-k,2),b[2],b[3]);fc.globalAlpha=1}else fc.drawImage(c.i,b[0],b[1],b[2],b[3])}}
function init(){el=document.getElementById('stage');cam=document.getElementById('cam');room=document.getElementById('room');out=document.createElement('canvas');out.id='view';out.setAttribute('aria-hidden','true');el.insertBefore(out,cam);ox=out.getContext('2d',{alpha:false});
 new ResizeObserver(size).observe(el);out.addEventListener('contextrestored',()=>{compose();view='';if(G.UI?.S)weather(G.UI.S,1);draw()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(ready)compose();draw()}});document.fonts?.ready.then(draw);document.fonts?.addEventListener?.('loadingdone',draw);
 let sx=0,sp=0,on=0,mvd=0;el.addEventListener('pointerdown',e=>{on=1;mvd=0;sx=e.clientX;sp=pan});addEventListener('pointermove',e=>{if(!on||near)return;const w=RW*pos.s-vw;if(w<4)return;const d=e.clientX-sx;if(Math.abs(d)>5)mvd=1;if(mvd){pan=E.clamp(sp-d/w,0,1);cams()}});addEventListener('pointerup',()=>{on=0});addEventListener('pointercancel',()=>{on=0});el.addEventListener('click',e=>{if(mvd){e.stopPropagation();e.preventDefault()}},true)}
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
const veil=document.getElementById('veil');function fall(){if(!drops.length||scn||!veil.hidden||!seen())return;if(mode.endsWith('rain'))for(const d of drops){d[1]+=13*d[2];d[0]-=1.6*d[2];if(d[1]>280){d[1]=-10;d[0]=Math.random()*440}}else for(const d of drops){d[1]+=1.5*d[2];d[0]+=Math.sin(d[1]/18+d[2]*9)*.5;if(d[1]>282){d[1]=-3;d[0]=Math.random()*420}}draw()}
if(!calm)setInterval(fall,48);
function screen(S){if(!pcn)return;const x=mon.getContext('2d'),W=mon.width,H=mon.height,p=+pcn.slice(2),K=S.hist.ks||[],a=K.slice(-60),w=E.when(S);const th=[0,['#04120a','#5bf08f','#5bf08f','#5bf08f','#1b5a35'],['#f7f8fa','#1d2430','#d6382c','#2a62c9','#d5dae1'],['#10151f','#eef2f8','#ff6257','#5c98ff','#27303f'],['#0c1018','#eef2f8','#ff6257','#5c98ff','#222b3a']][p];mon.bg=th[0];
 x.globalAlpha=1;x.fillStyle=th[0];x.fillRect(0,0,W,H);const F=(s,b)=>`${b||700} ${Math.round(H*s)}px "Pretendard Variable",Pretendard,"Malgun Gothic",monospace`;const up=S.k1>=0,col=up?th[2]:th[3];x.textAlign='left';x.textBaseline='top';x.fillStyle=th[1];x.font=F(.085);x.fillText('코스피',W*.05,H*.06);x.font=F(.15,800);x.fillStyle=p===1?th[1]:col;x.fillText((K.at(-1)||0).toLocaleString('ko-KR',{maximumFractionDigits:K.at(-1)>3000?0:1}),W*.05,H*.155);x.font=F(.075);x.textAlign='right';x.fillText((up?'+':'−')+Math.abs(S.k1*100).toFixed(1)+'%',W*.95,H*.2);x.fillStyle=th[1];x.fillText(S.mode==='mix'?w.y:w.y+' '+w.m+'월',W*.95,H*.07);x.textAlign='left';
 x.strokeStyle=th[4];x.lineWidth=Math.max(1,H/260);const T=H*.37,B=H*.93;x.beginPath();for(let i=0;i<5;i++){const y=T+(B-T)*i/4;x.moveTo(W*.05,y);x.lineTo(W*.95,y)}x.stroke();if(a.length>1){const lo=Math.min(...a),hi=Math.max(...a),X=i=>W*.05+W*.9*i/(a.length-1),Y=v=>B-(B-T)*(v-lo)/((hi-lo)||1);x.beginPath();a.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=p===1?th[1]:col;x.lineWidth=H/70;x.lineJoin='round';x.stroke();if(p>1){x.lineTo(X(a.length-1),B);x.lineTo(X(0),B);x.closePath();x.globalAlpha=.16;x.fillStyle=col;x.fill();x.globalAlpha=1}}
 if(p===1){x.fillStyle='rgba(0,0,0,.2)';for(let y=0;y<H;y+=4)x.fillRect(0,y,W,1.6)}
 cal={y:w.y,m:w.m};draw()}
function pop(t,c,x=.42,y=.6){const b=document.createElement('b');b.textContent=t;b.className=c||'';const P=document.getElementById('pops');b.style.left=x*100+'%';b.style.top=y*100+'%';P.appendChild(b);setTimeout(()=>b.remove(),1500);if(P.children.length>4)P.firstChild.remove()}
G.STAGE={init,set,screen,weather,pop,url,era,scene,snap,near(on){const q=scn?0:pcq;near=(on??!near)?q:0;cams(1);return!!near},isNear:()=>!!near,pan(v){pan=v;cams(1)}}
})(window);

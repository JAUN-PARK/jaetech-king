(function(G){'use strict';
const E=G.E,A=E.A,ST=G.STAGE,CO=G.CO,BK=G.BK,GM=G.GM,NQ=G.NEWS.q,$=s=>document.querySelector(s),app=$('#app'),pane=$('#pane'),card=$('#card'),veil=$('#veil');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),W=v=>Math.abs(v)<1e-6?'0원':E.won(v)+'원',pc=(v,d=1)=>{if(v>=3)return(v+1).toFixed(v<9?1:0)+'배';const t=Math.abs(v*100).toFixed(d);return(+t?(v>0?'+':'−'):'')+t+'%'},ud=v=>v>0?'up':v<0?'dn':'dim',sg=v=>(v>0?'+':'')+W(v);
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+(c>=0xac00&&c<=0xd7a3?((c-0xac00)%28?a:b):/[013678LMNR]$/.test(w)?a:b)};
let film='',S=null,run=false,sp=1,tm=0,pg=[],was=false,Q=[],cur=null,sheet=null,cat='wall',held=0,lastPane=0,last=0,snd=true,les=null,opt={mode:'real',year:1988,fast:true,g:'m'};
const KEY='jaetech2-등대항-체험',TODAY=(()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()})();
const co=a=>A[a].co!=null,FU=Object.keys(A).filter(a=>a!=='dep'&&!co(a)),ICO={dep:1,sp:22,nd:21,ks:2,kq:12,se:6,hy:6,na:12,nv:21,gd:23,us:24,bt:25,pn:8},aic=a=>co(a)?CO.sec(A[a].co).ic:ICO[a];
const ic=(n,c='')=>`<i class="ic ${c}" style="background-position:${n%6*20}% ${Math.floor(n/6)*25}%" aria-hidden="true"></i>`;
// ------------------------------------------------ 소리(직접 만든 짧은 소리)
let ac=null;function beep(k){if(!snd||!navigator.userActivation?.hasBeenActive)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime,N={pay:[[880,0,.06,.03],[1320,.05,.09,.03]],good:[[660,0,.1,.05],[880,.09,.1,.05],[1100,.18,.2,.05]],bad:[[300,0,.16,.06],[210,.13,.28,.06]],page:[[180,0,.05,.03]],tap:[[520,0,.04,.025]],stamp:[[110,0,.14,.16],[70,.01,.18,.16]]}[k];for(const[f,d,l,v]of N){const o=ac.createOscillator(),g=ac.createGain();o.type=k==='stamp'?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(.0001,t+d+l);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+l+.02)}}catch(e){}}
let tt,temporary=false;
function toast(s,brief=false){
 const t=$('#toast');temporary=brief;t.textContent=s;t.classList.add('on');clearTimeout(tt);
 tt=setTimeout(()=>t.classList.remove('on'),brief?1950:2800)
}
// 앞 화면의 재생·할 일 안내로 새 카드의 글자를 가리지 않는다.
function dismissTip(){
 if(!temporary)return;
 clearTimeout(tt);temporary=false;
 const t=$('#toast');t.classList.remove('on');t.textContent=''
}
// 이 기기에 저장한다. 오늘의 도전은 따로 둔다.
let cdoc=null,csave=null,cbusy=0,ctime=0;const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch(e){return false}};
const stat=()=>{const a=get(KEY+'s')||{},b=csave?.st||{};return(b.last||0)>(a.last||0)?b:a};
function push(j,at){if(!cdoc||cbusy)return;ctime=Date.now();cbusy=1;csave={j:j||csave?.j||'',at:at||csave?.at||0,st:stat()};Promise.resolve(cdoc.set(csave)).catch(()=>{}).then(()=>{cbusy=0})}
// 기기 저장에 실패해도 지금 메모리의 판은 남겨서 곧장 파일로 빼낼 수 있다.
const chest=$('#chest'),chestBody=chest.firstElementChild,warning=$('#saveAlert');
// 앞에 카드가 있을 때 뒤쪽 지도가 초점이나 터치를 받지 않게 한다.
const modal=on=>{veil.hidden=!on;app.inert=on||!chest.hidden};
const lightMode=new URLSearchParams(location.search).get('lite')==='1'||!window.ResizeObserver;
const boardKey=s=>s.day?KEY+'d':KEY;
const slotKey=i=>KEY+'-보관-'+i;
let unsaved=false,otherWindow=false,lastGood=0;
function packState(){
 S.pend=cur?[cur,...Q]:[...Q];S.snd=snd;S.at=Date.now();return JSON.stringify(S)
}
function signal(bad){
 if(bad&&!unsaved){clearTimeout(tt);$('#toast').classList.remove('on');$('#toast').textContent=''}
 unsaved=bad;warning.hidden=!bad;
 warning.textContent=otherWindow?'다른 창에서 저장됨 · 내 판 보관':'기기 저장 실패 · 파일로 보관'
}
function save(now){
 if(!S)return true;
 const j=packState();
 const ok=!otherWindow&&put(boardKey(S),j);
 if(ok)lastGood=S.at;
 signal(!ok);
 if(!otherWindow&&!S.day&&(now||S.at-ctime>20000))push(j,S.at);
 return ok
}
addEventListener('storage',e=>{
 if(S&&(e.key===boardKey(S)||!e.key)){
  otherWindow=true;stopRun();signal(true)
 }
});
addEventListener('pagehide',()=>{if(S)save(1)});

const fit=s=>playable(s)?s:null,portSave=()=>fit(get(KEY)),load=()=>portSave()||fit(get('jaetech2')),dayGame=()=>{const s=fit(get(KEY+'d'));return s&&s.day===TODAY?s:null};
// ------------------------------------------------ 시간
const busy=()=>!!(cur||sheet||pg.length);
const stopRun=()=>{run=false;app.classList.remove('run');$('#play').setAttribute('aria-label','시간 흐르게 하기');clearTimeout(tm)};
function play(on){if(on){dismissTip();if(PORT.outside)PORT.stop()}run=on;app.classList.toggle('run',run);$('#play').setAttribute('aria-label',run?'시간 멈추기':'시간 흐르게 하기');clearTimeout(tm);if(run&&!busy()){if(Q.length)next();else tm=setTimeout(tick,60)}}
function tick(){clearTimeout(tm);if(!S||S.end||busy()||!run)return;const op=new Set(FU.filter(a=>E.open(S,a)));let cs=E.step(S);
 const nw=FU.filter(a=>!op.has(a)&&E.open(S,a));if(nw.length){const big=nw.filter(a=>['sp','bt','pn'].includes(a));if(big.length)cs.unshift({t:'open',a:big[0],w:nw});else toast(nw.map(a=>A[a].n).join(', ')+': 오늘부터 살 수 있다')}
 cs=cs.filter(c=>{if(c.t!=='forced')return true;const big=c.d.some(x=>/신용|연금|전세|집|급하게/.test(x));if(!big){toast('돈이 모자라서 '+jo([...new Set(c.d)].join(', '),'을','를')+' 꺼냈다');return false}return true});
 const gw=grew();if(gw){const pr=cs.find(c=>c.t==='promo'&&c.ok);if(pr)pr.a=gw;else cs.push({t:'look',a:gw})}
 badges();if((sp<4||S.p%3===0)&&Math.abs(S.flow.sv)>=1){const v=S.flow.sv;ST.pop((S.job?'월급날 ':S.biz?'이번 달 ':'')+sg(v),v>=0?'':'dn',.44,.62)}if(sp===1)beep('pay');
 if(S.note){toast(S.note);S.note=''}if(S.lvup){toast('등급이 올랐다: '+GM.LV[S.lvup]);S.lvup=0;beep('good')}
 Q.push(...cs);chk(1);paint();if(S.p===1||cs.some(c=>c.t==='room'))shot(S.p===1?'첫 달':'새 자리');if(S.p%6===0||cs.length)save();if(Q.length)next();else tm=setTimeout(tick,{1:950,2:480,4:200}[sp])}
function next(){const h=S.hq&&cur;cur=null;if(!Q.length){if(h)stopRun();close();return}cur=Q.shift();const f=CARD[cur.t];if(!f){next();return}f(cur)}
function close(){film='';cur=null;sheet=null;modal(false);card.className='';card.textContent='';paint(1);save();if(S&&S.goHome){S.goHome=0;go('home');return}if(S&&S.goDeco){S.goDeco=0;go('deco');return}if(S&&S.goTo){const k=S.goTo;S.goTo='';go(k);return}if(run&&!pg.length)tm=setTimeout(tick,420)}
const vt=$('#vt');function show(h,cls,scene=''){dismissTip();modal(true);if(film!==scene){film=scene;if(S)PORT.sync(S)}vt.hidden=!cur||['end','gate','last'].includes(cur.t);vt.firstChild.textContent=Q.length?`다음 카드 ${Q.length}장`:'';card.className=cls||'';card.innerHTML=h;card.scrollTop=0;card.style.animation='none';card.offsetWidth;card.style.animation='';card.focus({preventScroll:true})}
// 화면 옮기기: 들어가면 시간이 멈추고, 다 나오면 이어진다
function go(n,...a){if(cur||sheet)return;dismissTip();clearTimeout(tm);if(!pg.length)was=run;else pg.at(-1).y=pane.scrollTop;if(run)play(false);const p=[n,a];pg.push(p);mode();paint(1);pane.scrollTop=0}
function back(all,pause){if(pause)was=false;if(all)pg=[];else pg.pop();mode();paint(1);pane.scrollTop=pg.length?pg.at(-1).y||0:0;if(!pg.length&&was&&S&&!S.end)play(true)}
function mode(){const room=pg.length>0&&pg.at(-1)[0]==='deco';app.classList.toggle('sub',pg.length>0&&!room);app.classList.toggle('dec',room)}
const X='<button class="x" data-a="shut" aria-label="닫기">닫기</button>';
// ------------------------------------------------ 그리기 도우미
// 그래프는 글자와 선으로 된 SVG로 넣는다. canvas는 휴대폰에서 층을 하나씩 더 만든다
function lines(c,L,o={}){if(!c||!c.clientWidth)return;const w=c.clientWidth,h=c.clientHeight,all=L.flatMap(l=>l.v),lo=Math.min(...all,o.zero?0:Infinity),hi=Math.max(...all),pr=o.lab===false?4:86,T=8,B=h-(o.x?20:6),n=Math.max(...L.map(l=>l.v.length)),X=i=>2+(w-pr-4)*(n<2?0:i/(n-1)),Y=v=>B-(B-T)*(v-lo)/((hi-lo)||1),f=v=>v.toFixed(1);let g='',ends=[];
 for(let i=0;i<4;i++){const y=Math.round(T+(B-T)*i/3)+.5;g+=`<path d="M0 ${y}H${w-pr}" stroke="var(--line)"/>`}
 for(const l of L){const m=o.all?1:Math.max(1,Math.floor(l.v.length/300)),pt=[];l.v.forEach((v,i)=>{if(i%m&&i<l.v.length-1)return;pt.push(f(X(i+n-l.v.length))+' '+f(Y(v)))});const d='M'+pt.join('L');if(l.f)g+=`<path d="${d}L${f(X(n-1))} ${B}L${f(X(n-l.v.length))} ${B}Z" fill="var(${l.c})" opacity=".1"/>`;g+=`<path d="${d}" fill="none" stroke="var(${l.c})" stroke-width="${l.b?3:1.8}" stroke-linejoin="round"/>`;if(l.n)ends.push([Y(l.v.at(-1)),l.n,l.c,l.b])}
 ends.sort((a,b)=>a[0]-b[0]);let y=6;ends.forEach((e,i)=>{y=Math.max(y,Math.min(e[0],h-10-(ends.length-1-i)*17));g+=`<text x="${w-pr+6}" y="${f(y+4.8)}" fill="var(${e[2]})" font-size="13.5" font-weight="${e[3]?800:600}">${esc(e[1])}</text>`;y+=17});
 if(o.x)g+=`<text x="0" y="${h-3}" fill="var(--dim)" font-size="13" font-weight="500">${esc(o.x[0])}</text><text x="${w-pr}" y="${h-3}" fill="var(--dim)" font-size="13" font-weight="500" text-anchor="end">${esc(o.x[1])}</text>`;
 c.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}</svg>`;return {X,Y,T,B}}
const spark=v=>{v=(v||[]).slice(-24);if(v.length<2)return'<svg></svg>';const lo=Math.min(...v),hi=Math.max(...v),c=v.at(-1)>=v[0]?'--up':'--dn';return`<svg viewBox="0 0 62 28" aria-hidden="true"><polyline fill="none" stroke="var(${c})" stroke-width="2" stroke-linejoin="round" points="${v.map((y,i)=>(1+60*i/(v.length-1)).toFixed(1)+','+(26-24*(y-lo)/((hi-lo)||1)).toFixed(1)).join(' ')}"/></svg>`};
const when=p=>{if((p??S.p)===0)return (S.mode==='real'||S.m0==='real')&&S.y0?S.y0+'년 입사':'첫 출근';const w=E.when(S,p);return w.y+' '+w.m+'월'};
const RN={get t(){return['거북이',E.open(S,'sp')?'월급의 일부를 S&P500에 매달':'S&P500이 열릴 때까지 정기예금에']},h:['토끼','오르는 것만 빚내서 쫓기'],m:['두더지','집부터 사기']};
const ranks=()=>{const r=E.rivNet(S);return[['me','나',E.net(S)],['t','거북이',r.t],['h','토끼',r.h],['m','두더지',r.m]].sort((a,b)=>b[2]-a[2])};
// ------------------------------------------------ 늘 보이는 것
// 날짜와 재산 글자가 겹치면(좁은 화면, 큰 글씨 설정) 겹치지 않을 만큼 줄인다
let hk='';function fitHud(e){const d=$('#date'),k=e.textContent.length+'/'+d.textContent.length+'/'+innerWidth;if(k===hk||!e.offsetWidth)return;hk=k;d.style.fontSize=e.style.fontSize='';const R=x=>{const r=document.createRange();r.selectNodeContents(x);return r.getBoundingClientRect()};let z=parseFloat(getComputedStyle(e).fontSize);while(z>13&&R(e).left-R(d).right<10){z-=1.5;e.style.fontSize=z+'px';if(z<19)d.style.fontSize=z+'px'}}
function paint(force){if(!S)return;if(force)chk();const w=E.when(S),n=E.net(S);$('#districtLink').hidden=!!S.day;$('#date').textContent=S.p===0?(S.mode==='real'?S.y0+'년 입사':'첫 출근'):w.y+' '+w.m+'월';$('#who').textContent=S.day?'오늘의 도전':(S.lineage?.length?generation()+'대 · ':'')+S.age+'살 · '+role();{const e=$('#net');e.textContent=W(n);fitHud(e)}const c=$('#chg');c.textContent='이번 달 '+sg(S.dn||0);c.className=ud(S.dn||0);
 const R=ranks(),i=R.findIndex(r=>r[0]==='me'),o=i?R[i-1]:R[1];$('#race').innerHTML=S.p<1?'<b>출발선</b>넷이 같은 돈으로 시작':`<b>${i+1}등</b>${o[1]}보다 ${E.won(Math.abs(o[2]-n))} ${i?'적다':'많다'}`;$('#spd').textContent=sp+'배';
 const t=$('#tick');if(S.tick&&S.p-S.tick.p<3){t.textContent=(S.mode==='mix'?'':S.tick.d.slice(5).replace('-','월 ').replace(/^0/,'').replace(' 0',' ')+'일  ')+S.tick.t;t.classList.add('on')}else t.classList.remove('on');
 face();{const k=!S.day&&!S.end&&!app.classList.contains('dec')&&(S.ret||(!S.job&&!S.biz))?hkey():'';ST.scene(k?'h_'+k+'.webp':'')}ST.set(S);PORT.sync(S);if(!PORT.outside)ST.screen(S);const now=performance.now();if(force||(!held&&now-lastPane>(run?700:0))){lastPane=now;drawPane()}else{const W=pane.querySelector('.ws'),m=E.when(S).m;if(W)W.querySelectorAll('i').forEach((e,i)=>{e.className=i+1<m?'p':i+1===m?'on':''})}}
const role=()=>S.job?E.RANK[S.job.rank]:S.biz?E.BIZ[S.biz.k].n+' 대표':S.ret?'은퇴':'쉬는 중';
let lastGoal='';
function drawPane(){if(!S||app.classList.contains('start'))return;const sc=pane.querySelector('.cat')?.scrollLeft,op=[...pane.querySelectorAll('details')].map(d=>d.open);let f;
 if(pg.length||!PORT.outside)lastGoal='';
 if(pg.length){const[n,a]=pg.at(-1),r=PAGE[n](...a);$('#bt').textContent=r.t;$('#bm').innerHTML='<small>통장</small>'+W(S.h.dep);pane.innerHTML=r.h;f=r.f}else if(PORT.outside){const goal=voyage();if(goal!==lastGoal){pane.innerHTML=goal;lastGoal=goal}}else{pane.innerHTML=MAIN();f=()=>duel($('#gr'))}
 if(sc)pane.querySelector('.cat')&&(pane.querySelector('.cat').scrollLeft=sc);pane.querySelectorAll('details').forEach((d,i)=>d.open=!!op[i]);f&&f()}
const mixed=()=>S.mode==='mix'&&S.m0!=='real';
function duel(c){lines(c,[{v:S.hist.t,c:'--dn',n:'거북이'},{v:S.hist.me,c:'--up',n:'나',b:1}],{zero:1,x:[mixed()?'처음':when(0),when()]})}
function race(c){const h=S.hist;lines(c,[{v:h.h,c:'--gold',n:'토끼'},{v:h.m,c:'--dim',n:'두더지'},{v:h.t,c:'--dn',n:'거북이'},{v:h.me,c:'--up',n:'나',b:1}],{zero:1,x:[mixed()?'처음':when(0),when()]})}
const cnt=(a,t)=>a[1]?`${a[1]}번 가운데 ${a[0]}번 ${t}`:'아직 없음';
const seg=(k,v,L)=>`<div class="seg" role="group">${L.map(([n,s],i)=>`<button class="${i===v?'on':''}" aria-pressed="${i===v}" data-a="${k}:${i}">${n}${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`;
const planBar=()=>{const P=Object.entries(S.plan).filter(([a,v])=>v>0);return`<div class="bar">${P.map(([a,v])=>`<i style="width:${v}%;background:${A[a].c}"></i>`).join('')}</div><div class="key">${P.map(([a,v])=>`<span style="--c:${A[a].c}">${a==='dep'?'통장':A[a].n} ${v}%</span>`).join('')}</div>`};
const luckOpen=k=>S.mode==='mix'||E.J(S)>=(k==='lotto'?E.ix(2002,12):E.ix(2000,10));
// 막대 그림: [이름, 크기, 글자, 색]
const bars=v=>{const m=Math.max(...v.map(x=>Math.abs(x[1])))||1;return`<div class="hb">${v.map(x=>x[3]==='up'&&!/^\+/.test(x[2])?[x[0],x[1],x[2],'on']:x).map(x=>`<div><span>${x[0]}</span><b class="${x[3]||''}">${x[2]}</b><i class="${x[3]||''}" style="width:${Math.max(1.5,Math.abs(x[1])/m*100).toFixed(1)}%"></i></div>`).join('')}</div>`};
const nav=(act,i,t,s,r='',cls='')=>`<button class="mn ${cls}" data-a="${act}">${ic(i)}<span><b>${t}</b><small>${s}</small></span><span class="r">${r}</span></button>`;
const debt=()=>E.debt(S),inv=()=>Object.keys(S.h).reduce((t,a)=>a==='dep'?t:t+S.h[a],0),cost=()=>Object.keys(S.h).reduce((t,a)=>a==='dep'?t:t+(S.cst[a]||0),0),held1=()=>Object.keys(S.h).filter(a=>a!=='dep'&&S.h[a]>=1).sort((a,b)=>S.h[b]-S.h[a]),cashy=()=>S.h.dep+BK.val(S);
// ------------------------------------------------ 인물과 장면 그림(js/pics.js에 있는 것만 쓴다)
const PX=G.PICS||{me:{},who:[],sc:[],h:[]},WHO=G.WHO,FL=G.FLOW,img=(n,c,a='')=>`<img${c?` class="${c}"`:''} src="${ST.url(n+'.webp')}" alt="${a}" decoding="async">`,val=v=>typeof v==='function'?v(S):v;
const sx=()=>PX.me[S.g]?S.g:PX.me.m?'m':PX.me.f?'f':'',meI=(k,c='')=>sx()?img('me_'+sx()+k,c,'내 모습'):'',whoI=(k,c='')=>(k=k==='han2'?'han':k,PX.who.includes(k)?img('who_'+k,c,WHO.name(k)):'');
const hkey=()=>{const H=S.home,k=S.ret?'rest':H.k==='own'?(H.t==='sl'?'sl':'own'):H.k==='jeonse'?(H.t==='sm'?'sm':'md'):'rent';return PX.h.includes(k)?k:''},hpic=k=>k&&PX.h.includes(k)?`<div class="sc">${img('h_'+k)}</div>`:'';
const hero=(k,h)=>{const i=whoI(k);return i?`<div class="hero">${i}<div>${h}</div></div>`:h},lifeTop=v=>X3.scene(v.sc)?`<div class="sc">${X3.scene(v.sc)}${v.who?whoI(v.who,'fc'):''}</div>`:PX.sc.includes(v.sc)?`<div class="sc">${img('sc_'+v.sc)}${v.who?whoI(v.who,'fc'):''}</div>`:v.who&&whoI(v.who)?`<div class="solo">${whoI(v.who)}</div>`:'';
// 예전 모습과 지금 모습 나란히
const cmp=(a,x,y)=>{const p=meI(a[0]),q=meI(a[1]);return p||x?`<div class="cmp"><figure>${p}<figcaption><b>${a[2]||WHO.FN[a[0]]}</b>${x||''}</figcaption></figure><u aria-hidden="true"></u><figure class="on">${q}<figcaption><b>${a[3]||WHO.FN[a[1]]}</b>${y||''}</figcaption></figure></div>`:''};
let hfk='';function face(){const b=$('#hf'),k=sx()?sx()+WHO.face(S):'';if(k===hfk)return;hfk=k;b.hidden=!k;b.innerHTML=k?img('me_'+k):''}
function grew(){if(!S||S.day||S.end)return null;const n=lkn(),l=S.lk=S.lk||[n],a=l.at(-1);if(a[0]===n[0])return null;l.push(n);return[a[0],n[0],lkt(a),lkt(n)]}
const lkn=()=>[WHO.face(S),S.p,S.age,role()],lkt=x=>x[2]?`${x[2]}살, ${x[3]}`:WHO.FN[x[0]];
const LOOK=[['다시 신입의 얼굴이다','처음부터 다시 한다. 이번에는 아는 것이 있다.'],['정장이 덜 어색하다','후배가 먼저 인사한다. 점심값을 내는 날이 늘었다.'],['거울 속 사람이 조금 낯설다','옷깃이 빳빳해졌고 눈 밑에 줄이 하나 생겼다.'],['머리에 흰 것이 섞였다','회의실에서 내 말을 기다리는 사람이 늘었다.'],['임원실 거울은 크다','아침마다 어깨에 힘이 들어간다. 사람들이 말을 고른다.'],['명함에 대표라고 적혔다','옷은 편해졌고 전화는 밤에도 온다.'],['회사 목걸이를 벗었다','월요일 아침인데 알람이 울리지 않는다.'],['거울을 오래 봤다','며칠을 못 잔 얼굴이다. 그래도 세수를 한다. 여기서부터 다시 올라간다.'],['지팡이가 손에 익었다','뛰던 길을 걷는다. 걷던 길에서는 쉰다. 보이는 것은 더 많아졌다.'],['증손주가 이름을 물었다','손등에 살아온 해가 다 적혀 있다. 하루가 짧고 오후는 길다.']];
// 사진은 매번 쓰는 진행 자료와 분리한다. 보관함과 내려받는 파일에만 그 시점의 사진을 곁들인다.
let looseAlbum=null;
function album(s=S){
 if(!s||s.day)return [];
 const a=looseAlbum?.id===s.seed?looseAlbum:get(KEY+'a');
 return a?.id===s.seed&&Array.isArray(a.L)?a.L.filter(x=>Array.isArray(x)&&x[0]<=s.p&&typeof x[2]==='string'&&x[2].startsWith('data:image/jpeg;base64,')).slice(-16):[]
}
function keepAlbum(s,L){
 const a={id:s.seed,L},ok=put(KEY+'a',a);
 looseAlbum=ok?null:a;
 return ok
}
function shot(t){
 if(S.day)return;
 const s=S;
 setTimeout(()=>{
  if(S!==s||otherWindow)return;
  const d=ST.snap();if(!d)return;
  const L=album().filter(x=>x[0]!==s.p);
  L.push([s.p,t,d]);while(L.length>16)L.splice(1,1);
  if(!keepAlbum(s,L))toast('사진을 저장할 공간이 부족해요. 파일로 보관해 주세요.')
 },1300)
}
function parentStory(a){
 if(a.story)return a.story;
 const parent=get(KEY+'-선대-'+a.parent);
 return parent?.fin&&parent.fin.n===a.estate?G.LATE.story(parent):null
}
function withStories(s){
 if(!s.lineage?.length)return s;
 return {...s,lineage:s.lineage.map(a=>({...a,story:parentStory(a)}))}
}
function stashCopy(i,s){
 return put(slotKey(i),{...withStories(s),portPhotos:album(s)})
}
// ------------------------------------------------ 인생 열 장
const NC=FL.CH.length,NCT=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'][NC];
const star=n=>`<span class="stars" role="img" aria-label="별 ${n}개">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`,starAll=()=>S.fw.st.reduce((a,b)=>a+(b||0),0);
function chk(q){if(!S||S.day||S.end||!S.fw)return;const d=FL.check(S);if(d.length){toast('할 일 하나 끝: '+d[0],true);beep('good')}if(q&&FL.ready(S)&&!FL.wait(S)){const k=FL.done(S);if((S.fw.r||0)<k){S.fw.r=k;Q=Q.filter(c=>c.t!=='ready');Q.push({t:'ready'})}}}
const YEAR=()=>{const m=E.when(S).m;return`<div class="ws" role="img" aria-label="올해 ${m}월">${Array.from({length:12},(_,i)=>`<i class="${i+1<m?'p':i+1===m?'on':''}"></i>`).join('')}${S.job?'<span>1월 협상</span><span>3월 인사</span>':''}<span>12월 결산</span></div>`};
const jobs=(C,live)=>`<ul class="ms">${C.m.map(x=>{const ok=live&&S.fw.ok[x[0]]!=null;if(!live)return`<li><div><i></i><span>${x[1]}</span></div></li>`;const t=`<i class="${ok?'ok':''}"></i><span>${x[1]}${ok?'':`<small>${esc(x[4](S))}</small>`}</span>`;return`<li>${!ok&&x[2]?`<button data-a="${x[2]}">${t}<u></u></button>`:`<div class="${ok?'ok':''}">${t}</div>`}</li>`}).join('')}</ul>`;
const exBtn=()=>{if(!FL.ready(S))return'';const w=FL.wait(S);return btn('exam',w?`시험은 ${w}달 뒤에 본다`:'마무리 시험 보기',w>0)};
function CHAP(){const F=S.fw;if(!F)return'';if(F.n>=FL.CH.length)return`<section class="chp"><button class="hd" data-a="go:map">${whoI('han')||`<i class="no">${NC}</i>`}<span><small>인생 ${NCT} 장</small><b>모두 마쳤다</b></span><em>별 ${starAll()} / ${NC*3}</em></button></section>`;
 const C=FL.cur(S);return`<section class="chp"><button class="hd" data-a="go:map">${whoI(C.who)||`<i class="no">${F.n+1}</i>`}<span><small>인생 ${F.n+1}장 / ${NC}</small><b>${C.n}</b></span><em>${FL.done(S)} / 4</em></button>${jobs(C,1)}${exBtn()}</section>`}
// 장을 마치면 사무실에 물건이 하나씩 는다
const GIFT=[['p_mug','lamp1','plant1'],['chair2','f2','art1'],['desk2','plant2','store2'],['lamp2','p_globe','rug1'],['f3','corner2','p_photo'],['chair3','rug3','corner4'],['desk4','store4','art3'],['f4','chair4','rug2','lamp3','p_turtle'],['corner3','plant3','art4'],['p_gold','plant4','p_pig']];
function gift(n){const o=[],I=S.items,L=G.LAY[S.room];for(const g of GIFT[n]){const k=Object.keys(DECO).find(k=>DECO[k].i.some(x=>x[0]===g)),D=DECO[k],x=D.i.find(x=>x[0]===g);if(S.bag.includes(g))continue;S.bag.push(g);o.push([k,g,x[1]]);if(!L[g]||(g==='lamp3'&&S.room===1))continue;if(D.many){I.props.push(g);continue}const now=D.i.find(y=>y[0]===I[k]);if(!now||now[2]<=x[2])I[k]=g}ST.set(S,1);return o.filter(x=>L[x[1]])}
const CARD2={first(){firstCard()},
then(c){const v=G.THEN.view(S,c);beep('page');S.log.push([S.p,v.g,v.h]);show(`${hero(v.w,`<span class="g">${v.g}</span><h2>${esc(v.h)}</h2>`)}<p>${esc(v.p)}</p>${bars(v.b.map(b=>[esc(b[0]),...b.slice(1)]))}<p class="gap">${esc(v.l)}</p>${OK()}`)},
chap(c){const n=c.n??S.fw.n,C=FL.CH[n];beep('page');show(`${hero(C.who,`<span class="g">인생 ${n+1}장 / ${NC}</span><h2>${C.n}</h2>`)}<p>${esc(val(C.t))}</p><p class="lab gap">이 장에서 할 일</p>${jobs(C)}${n?OK('시작한다'):'<button class="go gap" data-a="next">시작한다</button>'}`)},
ready(){if(!FL.ready(S)){next();return}const C=FL.cur(S),l=FL.left(S);beep('good');show(`${hero(C.who,`<span class="g">인생 ${S.fw.n+1}장, ${C.n}</span><h2>마무리 시험을 볼 수 있다</h2>`)}<p>${l.length?`할 일 네 개 가운데 셋을 마쳤다. 남은 하나까지 마치면 별이 하나 더 붙는다: ${l[0][1]}.`:'할 일 네 개를 모두 마쳤다.'} 세 문제 가운데 둘을 맞히면 다음 장이 열린다.</p><div class="op"><button data-a="exam"><b>지금 본다</b><small>세 문제, 1분</small></button><button data-a="next"><b>조금 더 하고 본다</b><small>첫 화면에서 언제든 볼 수 있다</small></button></div>`)},
exam(c){const C=FL.cur(S),q=C.q[c.i],hd=`<span class="g">${C.n}, 마무리 시험</span><div class="pg3">${[0,1,2].map(i=>`<i class="${(c.r||[])[i]===1?'yo':(c.r||[])[i]===0?'no':i===c.i?'on':''}"></i>`).join('')}</div>`;if(c.f==null){show(`${hd}<p class="qq">${q[0]}</p><div class="op">${mix(q[1]).map(([o,i])=>`<button data-a="ex:${i}"><b>${o}</b></button>`).join('')}</div>`);return}const ok=c.f===q[2];show(`${ok?'<b class="stamp">정답</b>':''}${hd}<h2>${ok?'맞혔다':'아쉽다'}</h2>${ok?'':`<p>답은 "${q[1][q[2]]}"이다.</p>`}<p>${q[3]}</p><button class="go gap" data-a="exn">${c.i<2?'다음 문제':'결과 보기'}</button>`)},
chend(c){const C=FL.CH[c.n],l=c.n===NC-1;beep('good');show(`<b class="stamp">통과</b>${hero(C.who,`<span class="g">인생 ${c.n+1}장을 마쳤다</span><h2>${C.n}</h2>${star(c.st)}`)}<p>${C.e}</p>${cmp([c.a.f,c.f,'시작할 때','지금'],`<small>${when(c.a.p)}</small><strong>${W(c.a.net)}</strong>`,`<small>${when(c.p)}</small><strong>${W(c.net)}</strong>`)}${c.of.length?`<p class="lab gap">사무실에 새로 들어온 것</p><div class="deco gv">${c.of.map(x=>`<div>${pic(x[1],x[0])}${x[2]}</div>`).join('')}</div>`:''}${c.st<3?`<p class="dim gap"><small>별은 시험을 통과하면 하나, 할 일 넷을 다 하면 하나, 세 문제를 다 맞히면 하나다.</small></p>`:''}${l?`<p class="gap">${NCT} 장을 모두 마쳤다. 모은 별은 ${starAll()}개다. 이제부터는 하고 싶은 대로 살면 된다.</p>`:''}${OK(l?'':'다음 장으로')}`)},
look(c){const L=LOOK[c.a[1]],up=c.a[0]===7;beep(c.a[1]===7?'bad':'good');show(`<span class="g">${when()}, ${S.age}살</span><h2>${up?'얼굴이 돌아왔다':L[0]}</h2><p>${up?'밥이 넘어가고 잠도 온다. 한 번 넘어져 본 사람의 얼굴이다.':L[1]}</p>${cmp(c.a)}${OK()}`)}};
const ACT2={exam(){if(!FL.ready(S)||FL.wait(S))return;if(pg.length)back(1,true);clearTimeout(tm);Q=Q.filter(c=>c.t!=='ready');sheet=null;cur={t:'exam',i:0,g:0,r:[]};CARD.exam(cur)},
ex(i){const q=FL.cur(S).q[cur.i],ok=+i===q[2];cur.f=+i;cur.r[cur.i]=ok?1:0;if(ok)cur.g++;beep(ok?'good':'bad');again();save()},
exn(){const c=cur;c.i++;c.f=null;if(c.i<3){again();return}if(c.g>=2){const n=E.net(S),f=WHO.face(S),a={f:S.fw.f0??f,net:S.fw.n0??0,p:S.fw.p},r=FL.pass(S,c.g);S.fw.n0=n;S.fw.f0=f;S.log.push([S.p,'인생 '+(r.n+1)+'장',FL.CH[r.n].n+' 마침, 별 '+r.st+'개']);cur={t:'chend',n:r.n,st:r.st,a,f,net:n,p:S.p,of:gift(r.n)};if(S.fw.n<NC)Q.unshift({t:'chap',n:S.fw.n});shot(FL.CH[r.n].n);CARD.chend(cur);save();return}
 S.fw.t=S.p;S.fw.r=0;const C=FL.cur(S);cur={t:'done'};show(`${hero(C.who,`<span class="g">${C.n}, 마무리 시험</span><h2>이번에는 통과하지 못했다</h2>`)}<p>세 문제 가운데 ${c.g}개를 맞혔다. 두 달 뒤에 다시 볼 수 있다. 틀린 문제의 풀이는 방금 읽었으니 그때는 쉽다.</p>${OK()}`);save()}};
const carT=()=>S.car?(S.cx?G.RE.CAR[S.cx.k].n:'차')+' 한 대':'';
const PAGE2={
me(){const f=WHO.face(S),L=S.lk||[lkn()],A=album(),M=Object.entries(S.met||{}).filter(([k])=>WHO.P[k]).sort((a,b)=>b[1][1]-a[1][1]),fam=[S.fam.w?'결혼했다':'혼자 산다',S.fam.k.length?`아이 ${S.fam.k.length}명`:'',carT()].filter(Boolean).join(', ');return{t:'내 모습',h:sec(`<div class="mine">${meI(f)}<div><p class="dim">${when()}</p><h3>${S.age}살, ${role()}</h3><p>${fam}</p>${kv([['재산',W(E.net(S))],['처음의',S.hist.me&&S.hist.me[0]>1?(E.net(S)/S.hist.me[0]).toFixed(1)+'배':''],S.fw&&['모은 별',starAll()+' / '+NC*3],['마음',Math.round(S.mind)+'점']].filter(x=>x&&x[1]))}</div></div>`)+
 (S.day?'':sec(nav('go:familyRecord',4,'가족 기록',generation()+'대 · 증여와 상속')))+
 (sx()?sec(h3('지금까지의 모습')+`<div class="lks">${L.map(x=>`<figure>${meI(x[0])}<figcaption>${when(x[1])}<br>${lkt(x)}</figcaption></figure>`).join('')}</div>`):'')+
 (hkey()?sec(h3('사는 곳')+hpic(hkey())):'')+
 (A.length?sec(h3('사무실 사진첩','장을 마칠 때마다 한 장')+`<div class="alb">${A.map(([p,t,d])=>`<figure><img src="${esc(d)}" alt="${esc(t)} 때 사무실"><figcaption><b>${esc(t)}</b>${when(p)}</figcaption></figure>`).join('')}</div>`):'')+
 (M.length?sec(h3('만난 사람들')+M.map(([k,v])=>`<div class="ppl">${whoI(k)||'<i></i>'}<span><b>${WHO.P[k][0]}</b><small>${WHO.P[k][1]}, ${v[0]}번 만났다</small><small>${when(v[1])}: ${esc(v[2])}</small></span></div>`).join('')):'')}},
map(){const F=S.fw,n=F.n;return{t:NCT+' 장',h:sec(`<p>한 장에 할 일이 네 개씩 있다. 셋을 마치면 시험을 보고, 통과하면 사무실에 물건이 늘고 다음 장이 열린다.</p>`)+FL.CH.map((C,i)=>i===n?`<section class="chp now"><div class="hd">${whoI(C.who)||`<i class="no">${i+1}</i>`}<span><small>지금 ${i+1}장</small><b>${C.n}</b></span><em>${FL.done(S)} / 4</em></div>${jobs(C,1)}${exBtn()}</section>`:`<div class="mp ${i<n?'ok':''}">${(i<n&&whoI(C.who))||`<i class="no">${i+1}</i>`}<span><b>${i+1}장. ${C.n}</b><small>${i<n?C.e:'아직 열리지 않았다'}</small></span>${i<n?star(F.st[i]||0):''}</div>`).join('')}}};
function negoHalf(c){show(`<span class="g">1월, 연봉 협상</span><h2>"그럼 ${(c.h*100).toFixed(1)}%까지는 해 보지"</h2><p>절반쯤 왔다. 한 번 더 밀면 다 받을 수도 있고, 처음 이야기마저 사라질 수도 있다.</p><div class="op"><button data-a="nego:half"><b>여기서 악수한다</b><small>확실한 절반</small></button><button data-a="nego:push"><b>한 번 더 민다</b><em>${Math.round(E.negoP(S,c.ask,c.arg)*55)}%<i>될 확률</i></em><small>안 되면 평판도 깎인다</small></button></div>`)}
// ------------------------------------------------ 지금 할 일 한 가지
function todo(){const L=E.living(S),em=(S.h.dep+S.td.reduce((t,d)=>t+d.a,0))/Math.max(1,L),iv=inv(),n=iv-(S.h.pn||0),sk=k=>S.sk2[k]!=null&&S.p-S.sk2[k]<14,T=[];const q=(k,c,i,t,l,a)=>{if(c&&!sk(k))T.push([k,i,t,l,a])};
 if(S.p<1)return['',0,'세모 단추를 누르면 시간이 흐른다. 한 달에 한 번 월급이 들어온다.','시작','play'];
 q('cl',S.cl>1&&S.h.dep>S.cl*.5&&S.h.dep>L*2,26,`신용대출 이자가 연 ${E.credRate(S).toFixed(1)}%다. 통장 돈으로 갚으면 그만큼 확실히 번다.`,'갚으러 가기','go:debt');
 q('jr',S.home.k==='jeonse'&&!S.home.ins&&BK.hrisk(S)>.8,3,`집값이 내려 전세금이 위험하다. 집주인 빚과 전세금이 집값의 ${Math.round(BK.hrisk(S)*100)}%다.`,'살펴보기','go:home');
 q('em',em<3&&iv>L,1,`바로 쓸 돈이 생활비 ${em.toFixed(1)}달치뿐이다. 급한 일이 생기면 투자한 것을 싼값에 팔아야 한다.`,'비율 바꾸기','go:plan');
 if(!S.day&&S.re){const rn=G.RE.rent(S)-G.RE.loan(S)*G.RE.rate(S)/1200,es=S.age>=60?G.LATE.est(S):null;q('ren',S.re.some(r=>r.t==='bld'||r.t==='apt')&&rn<-L*.1,9,`건물이 다달이 ${W(Math.round(-rn))}씩 까먹고 있다. 빈 칸을 채우거나 대출을 갚으면 줄어든다.`,'건물 보기','go:re');q('inh',es&&es.tax>S.wg&&es.fin<es.tax,24,es?`지금 떠나면 가족이 낼 상속세가 ${W(es.tax)}인데 바로 쓸 돈은 ${W(es.fin)}뿐이다.`:'','살펴보기','go:pass')}
 const top=held1().filter(co)[0];q('top',top&&n>L*3&&S.h[top]/n>.5,22,top?`투자한 돈의 ${Math.round(S.h[top]/n*100)}%가 ${A[top].n} 한 곳에 있다. 이 회사가 넘어지면 함께 넘어진다.`:'','나눠 담기','go:stock');
 q('cma',!S.acct&&BK.cmaOpen(S)&&S.p>2,8,`보통예금 이자는 연 ${BK.rate(S).toFixed(1)}%다. 증권사 CMA로 옮기면 하루만 맡겨도 연 ${(E.D.cd[E.J(S)]*.85).toFixed(1)}%를 준다.`,'은행 가기','go:bank');
 q('plan',S.plan.dep===100&&S.p>4&&!S.sv,2,'월급이 통장에만 쌓이고 있다. 매달 얼마씩 어디에 보낼지 정해 두면 저절로 모인다.','정하기','go:plan');
 q('td',S.h.dep>L*9,8,`통장에 ${W(S.h.dep)}이 쉬고 있다. 1년 정기예금은 연 ${BK.tdRate(S,12).toFixed(1)}%다.`,'맡기러 가기','go:td');
 const l=GM.due(S);q('le',l&&S.p>6&&(S.p-S.lp>3),4,l?`교과서에 새 과가 있다: ${GM.L[l][1]}`:'','1분 공부','les:'+l);
 const p=S.pk&&S.pk[0];q('pk',p&&S.h.dep>L*3&&S.p>6,p?aic('c'+p.i):2,p?`${CO.CO[p.i][0]}: ${p.t}.`:'','회사 보기',p?'go:co:'+p.i:'');
 if(!S.day&&S.fw){const L=T.filter(t=>S.fw.n>=NC||!['plan','td','le'].includes(t[0]));return L[0]||null}return T[0]||['',2,'급한 일이 없다. 그대로 두는 것도 실력이다.','','']}
const pcn=v=>v>=.1?Math.floor(v*100):(v*100).toFixed(1);
const goalBar=(g,k)=>`<div class="goal"><div class="lab"><b>다음 목표 ${E.won(g)}원</b><span>${pcn(k)}%</span></div><div class="ga"><i style="width:${Math.max(1,k*100)}%"></i></div><small class="dim">${GM.LV[GM.lv(S)]}${S.aim?' · 올해 다짐: '+GM.AIM[S.aim][0]:''}</small></div>`;
function MAIN(){const g=GM.GOAL[S.gl],n=E.net(S),p=S.gl?GM.GOAL[S.gl-1]*0:0,k=E.clamp(n/g,0,1),t=todo(),H=S.home,o=H.k==='own',iv=inv(),c=cost(),d=debt(),own=held1();
 return`${Q.length&&!cur?`<button class="held" data-a="play"><b>보던 카드 ${Q.length}장</b><span>이어서 보기</span></button>`:''}${S.day?goalBar(g,k):YEAR()+CHAP()}
 ${t?`<div class="todo">${ic(t[1])}<p>${t[2]}</p>${t[3]?`<div><button class="go" data-a="${t[4]}">${t[3]}</button>${t[0]?`<button class="sk" data-a="skip:${t[0]}">넘기기</button>`:''}</div>`:''}</div>`:''}
 <div class="row2 quickBook">${S.day?btn('go:log','도전 기록',0,'s'):btn('go:district','등대항 수첩')}${btn('vault','저장 · 화면 설정',0,'s')}</div>
 <nav class="menu" aria-label="둘러보기">
 ${nav('go:work',0,S.job?'월급':'일',`${role()}${S.job?', 다달이 '+W(E.takehome(S)):S.biz?', 이번 달 '+sg(S.biz.last):''}`,`<b class="${ud(S.flow.sv)}">${S.p<1?'':sg(S.flow.sv)}</b><small>${S.p<1?'':'쓰고 남은 돈'}</small>`)}
 ${nav('go:bank',1,'은행',`${S.td.length||S.sv?[S.td.length?'정기예금 '+S.td.length+'개':'',S.sv?'적금 붓는 중':''].filter(Boolean).join(', '):'정기예금 연 '+BK.tdRate(S,12).toFixed(1)+'%'}`,`<b>${W(cashy())}</b><small>통장과 예금</small>`)}
 ${nav('go:stock',2,'증권사',own.length?A[own[0]].n+(own.length>1?` 외 ${own.length-1}가지`:''):'주식, 묶음투자, 금, 코인',iv>1?`<b>${W(iv)}</b><small class="${ud(iv-c)}">${c?pc(iv/c-1):''}</small>`:'<b class="dim">없음</b>')}
 ${nav('go:home',3,'집',o?E.HOUSE[H.t].n+', 내 집':H.k==='jeonse'?E.HOUSE[H.t].n+' 전세':'월세 '+W(E.rentOf(S)),o?`<b>${W(E.house(S))}</b><small class="${ud(E.house(S)-H.paid)}">${pc(E.house(S)/H.paid-1)}</small>`:H.k==='jeonse'?`<b>${W(H.dep)}</b><small>전세금</small>`:'<b class="dim">없음</b>')}
 ${S.day?'':X3.reRow()}
 ${d>1?nav('go:debt',26,'빚',`${[S.cl>1?'신용대출':'',S.mg?'집 대출':'',S.mrg>1?'빚내서 주식':'',S.re&&G.RE.loan(S)>1?'건물 대출':''].filter(Boolean).join(', ')}`,`<b class="dn">−${W(d)}</b><small>벌이의 ${Math.min(999,Math.round(BK.dsr(S)*100))}%를 갚는 데 쓴다</small>`):''}</nav>
 <div class="cg" id="gr" role="img" aria-label="내 재산과 거북이 재산 비교"></div>${S.day?'':`<div class="gap">${goalBar(g,k)}</div>`}
 <div class="row3"><button data-a="go:book">${ic(4)}<b>교과서</b><small>${GM.right(S)} / ${GM.ORD.length}과</small></button><button data-a="go:log">${ic(9)}<b>기록</b><small>훈장 ${BADGE.filter(b=>S.bg?.[b[0]]).length}개</small></button><button data-a="go:deco">${ic(5)}<b>꾸미기</b><small>물건 ${S.bag.length}개</small></button>${S.day?'':X3.tiles()}</div>`}
const APX=!!E.D.apx,ABOUT=()=>`<details><summary><span>실제 사실과 출처</span></summary><ul class="log">${[...Object.values(G.SRC),...G.FACTS].map(f=>`<li style="grid-template-columns:1fr"><span><b>${esc(f.n)}</b><br>${esc(f.t)} ${f.src?src(f.src):''}</span></li>`).join('')}</ul></details><details><summary><span>게임으로 줄인 것</span></summary><p>${APX?'코스피, 코스닥, S&P500, 나스닥, 삼성전자, SK하이닉스, 네이버, 엔비디아, 비트코인은 실제를 본뜬 어림 시세다. 연말과 큰 사건 때의 값만 실제를 둥글려 맞추고, 그 사이 달은 게임이 만들었다. 그달의 실제 값과 다르니 투자 자료로 쓰면 안 된다. 환율, 금, 집값, 금리, 물가, 임금은 공개된 통계를 쓴다. 금은 2026년, 환율은 2026년 12월만 어림했다.':'코스피, S&P500, 금, 환율, 집값, 금리, 삼성전자 같은 이름난 것은 실제 자료다. 달마다 마지막 날 값을 쓴다. 1988~89년 코스피는 OECD 월평균을 이어 붙였다.'} S&P500은 배당을 포함하고 환율까지 곱했다. 코스피와 삼성전자 배당은 연 1.5%로 어림했다.</p><p>두루반도체 같은 회사 29곳은 모두 지어냈다. 시장, 금리, 환율, 실적, 소식에 따라 움직이게 만들었고, 실적을 읽는 사람이 실제보다 조금 더 잘 맞도록 했다. 실제 주식은 이보다 어렵다.</p><p>뒤섞기 판에서는 삼성전자, SK하이닉스, 네이버, 엔비디아, 비트코인의 오르내리는 폭만 ${APX?'실제와 비슷하게 맞췄다':'실제에서 가져왔다'}. 길게 오를지 내릴지는 판마다 다르게 정한다. 지나고 보니 크게 오른 것을 이미 알고 사면 공부가 되지 않아서다.</p><p>은행 금리는 그해 시장 금리에서 어림한 값이다. 신용점수, 매물, 직급별 월급, 생활비, 협상과 승진 확률, 사건의 금액은 게임으로 정했다. 창업은 실제 생존율에 맞췄다. 옛 집값은 그때 평당 가격에 25평을 곱해 맞췄고, 기준점 사이는 지수로 이은 추정이다.</p><p>세금은 실제 연도 판에서는 그해 기준에 되도록 맞추고, 2026년 뒤로는 2026년 법이 그대로 간다고 친다. 뒤섞기 판과 앞날에서는 공제 금액을 임금만큼 늘린다. 공시가격은 시세의 65~70%로 어림했고, 세놓는 아파트는 규제 지역에 있다고 본다. 집, 건물, 땅은 전국 평균을 따르는 가상의 것이고 건물 값, 임대료, 공사비, 차 값, 차 값이 내리는 빠르기는 게임이 정했다. 세무 자료나 투자 자료로 쓰면 안 된다.</p><p>2027년부터는 실제가 아니다. 2001~2026년의 시세, 금리, 임금을 두 해씩 잘라 섞어서 잇는다. 수명은 통계청 기대여명 둘레에서 판마다 다르게 정하고 미리 알려 주지 않는다. 앞날의 수익률이 지난 스물여섯 해와 같으리라는 뜻은 아니다.</p><p>통계 출처: 환율은 미국 연방준비제도(H.10), 집값은 국제결제은행(BIS), 금리와 물가와 임금은 OECD, 1991년 전 금리는 IMF. 환율과 집값과 옛 금리는 세인트루이스 연방준비은행 FRED에서 받았다.${APX?' 금은 The World Bank: Commodity Price Data (The Pink Sheet), CC BY 4.0.':''}</p><p>주인공과 이웃, 장면과 집 사진은 AI로 만든 그림이다. 실제 사람이나 장소가 아니다.</p><p>제도와 세금은 2026년 12월에 확인한 내용이다. 공부와 재미를 위한 게임이며 투자 권유가 아니다.</p></details>`;
const src=s=>{const a=Array.isArray(s)?s:[s];return a.map(x=>typeof x==='string'?(/^http/.test(x)?`<a href="${esc(x)}" target="_blank" rel="noopener">출처</a>`:`<small class="dim">${esc(x)}</small>`):`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n||'출처')}</a>`).join(', ')};
// ------------------------------------------------ 들어가서 보는 화면(한 번에 한 가지)
let hs=null,ln=null,tdv={p:50,n:12},svv={p:30,n:12},ht='md',cs='g',res=null,ask=null;
const h3=(t,s='')=>`<h3>${t}${s?`<small>${s}</small>`:''}</h3>`,sec=(h,c='')=>`<section class="${c}">${h}</section>`,kv=L=>`<dl class="kv">${L.filter(Boolean).map(([a,b,c])=>`<dt>${a}</dt><dd class="${c||''}">${b}</dd>`).join('')}</dl>`,chips=(L,on)=>`<div class="chips">${L.map(([a,t,s,no])=>`<button data-a="${a}" class="${a===on?'on':''}" ${no?'disabled':''}>${t}${s?`<br><small>${s}</small>`:''}</button>`).join('')}</div>`,btn=(a,t,no,c='')=>`<button class="go ${c}" data-a="${a}" ${no?'disabled':''}>${t}</button>`,note=t=>`<p class="dim gap"><small>${t}</small></p>`;
const chg=(a,n=12)=>{const l=S.hl[a]||[];return l.length>n?l.at(-1)/l.at(-1-n)-1:l.length>1?l.at(-1)/l[0]-1:0},openAt=a=>{const[y,m]=E.ym(E.OPEN[a]);return`${y}년 ${m}월에 열린다`};
const rowA=(a,sub)=>{const v=S.h[a]||0,c=S.cst[a]||0,y=chg(a);return`<button class="li" data-a="go:${co(a)?'co:'+A[a].co:'as:'+a}">${ic(aic(a),'s')}<span><b>${A[a].n}</b><small>${sub||A[a].s}</small></span><span class="r">${v?`<b>${W(v)}</b><small class="${ud(v-c)}">${c?pc(v/c-1):''}</small>`:`<b class="${ud(y)}">${pc(y,0)}</b><small>1년</small>`}</span></button>`};
const infl=()=>{const j=E.J(S),c=E.D.cp;return j>=12?c[j]/c[j-12]-1:0};
const stairs=(r,n)=>{const f=infl()*100,a=r*BK.TAX,b=a-f;return bars([[n,r,`${r.toFixed(1)}%`],['세금 15.4%를 떼면',a,`${a.toFixed(1)}%`],[`물가 ${f.toFixed(1)}%를 빼면`,b,`${b<0?'−':''}${Math.abs(b).toFixed(1)}%`,b<0?'dn':'up']])};
const buyBox=(a,x)=>{const d=S.h.dep,v=S.h[a]||0;return`${E.open(S,a)?`<p class="lab gap">사기<span class="dim">통장 ${W(d)}</span></p>${chips([10,25,50,100].map(p=>[`buy:${a}:${p}`,p===100?'전부':p+'%',E.won(d*p/100),d*p/100<1]))}`:''}${v?`<p class="lab gap">팔기<span class="dim">가진 것 ${W(v)}</span></p>${chips([25,50,100].map(p=>[`sell:${a}:${p}`,p===100?'전부':p+'%',E.won(v*p/100)]))}`:''}${x||''}`};
const lock=(k,t)=>{const id=GM.knows(S,k);return id===true?'':`<button class="lk" data-a="les:${id}"><b>${t}</b><small>교과서에서 '${GM.L[id][1]}' 편을 읽으면 보인다</small></button>`};
const gauge=(p)=>`<span class="gg"><i style="left:${E.clamp(p*100,2,98)}%"></i></span>`;
const X3=G.UI3({get S(){return S},rememberCar,W,pc,ud,sg,jo,esc,ic,bars,seg,h3,sec,kv,chips,btn,note,nav,beep,toast,when,show,fact:n=>fact(n),OK:t=>OK(t),back:()=>back(),re:()=>re(),hpicS:c=>PX.h.includes('md')?img('h_md','bp '+c):ic(3,c==='w'?'b':c),
 study:id=>S.le[id]==null?`<button class="go s gap" data-a="les:${id}">교과서에서 보기: ${GM.L[id][1]}</button>`:'',top(n){pg=pg.slice(0,n);mode()},sheet(k,h){sheet=[k,[]];if(h)show(h)},after(){paint(1);save()},later(){setTimeout(()=>{if(S)chk()},0)},
 clear(){sheet=null;cur=null;Q=[];modal(false);card.textContent='';paint(1);save(1);play(true)},end(){cur={t:'end'};endCard();save(1)},race:()=>race($('#ge')),stats:()=>statKv(),years:()=>yearF()});
// 항구의 길찾기와 바로 가기는 원래의 금융 화면을 함께 쓴다.
const PORT=G.PORT;
const quickPages=[['work','일터',0],['bank','은행',1],['stock','투자',2],['home','집',3],['ledger','전체',4]];
function dock(){
 $('#portNav').innerHTML=quickPages.map(([k,n,i])=>`<button data-a="go:${k}">${ic(i)}<b>${n}</b></button>`).join('')
}
function voyage(){
 const queue=Q.length&&!cur?`<button class="held" data-a="play"><b>보던 카드 ${Q.length}장</b><span>이어서 보기</span></button>`:'';
 if(S.day)return queue+`<button class="dailyGoal" data-a="go:log">${ic(25,'s')}<span><small>오늘의 도전</small><b>거북이를 이겨라</b></span></button>`;
 if(!S.fw)return queue||btn('go:ledger','전체 메뉴');
 const f=S.fw,C=FL.cur(S),over=f.n>=NC;
 if(over||!C)return queue+CHAP();
 const target=C.m.find(a=>f.ok[a[0]]==null),n=FL.done(S),exam=exBtn();
 const tip=exam||(target?`<button class="wayNext" data-a="${target[2]||'go:map'}">${target[1]}<i></i></button>`:'');
 return `<section class="chp"><button class="hd" data-a="go:map">${whoI(C.who)||ic(4,'s')}<span><small>인생 ${f.n+1}장</small><b>${C.n}</b></span><em>${n} / ${C.m.length}</em></button>${exam&&Q.every(c=>c.t==='ready')?exam:queue||tip}</section>`
}
// 3차원 장면은 현재 판을 비춰 준다. 창구에 들어가는 것만으로 계약하거나 시간이 흐르지 않는다.
function featureSpec(){
 if(!S||!PORT.enabled)return null;
 if(film&&!veil.hidden)return {type:'memory',id:film};
 const [name,a]=pg.at(-1)||[];
 if(name==='district')return {type:'district',id:a[0]||'day',variant:LT.district(S).style};
 if(name==='cabin'&&cabinBy(a[0]))return {type:'cabin',id:a[0],seat:a[1]||'main',theme:colorName(cabinBy(a[0])),variant:(a[1]||'main')+'-'+colorName(cabinBy(a[0]))};
 if(name==='firm')return {type:'visit',id:'work',variant:'firm'+(S.biz?.team?.length||0)+'-'+(S.biz?.stores?.length||0)};
 if(name==='lobby')return {type:'visit',id:a[0]};
 if(name==='front')return {type:name,id:a[0]};
 if(['garage','drive','motors'].includes(name)){
  const id=carKey(a[0]||(name==='motors'?collection().at(-1):'')),bay=name==='motors'?S.harbor?.bay||'shop':'pier';
  const paint=S.harbor?.paints?.[id]||'base',free=a[1]==='free';
  return {type:name,id,bay,paint,free,variant:[bay,paint,free,name==='motors'?collection().join('.'):''].join('/')}
 }
 if(name==='outing')return {type:'coast',id:'pier'};
 if(name==='journey')return {type:'coast',id:a[0],withDate:!!a[1]};
 return null
}
const houseInfo=()=>S.home.k==='own'?'자가 · '+E.HOUSE[S.home.t].n:S.home.k==='jeonse'?'전세 · '+E.HOUSE[S.home.t].n:'월세방';
const frontLink=id=>PORT.enabled?`<button class="viewLink" data-a="go:front:${id}">${ic(id==='home'?3:0,'s')}<span>${id==='home'?houseInfo():S.biz?E.BIZ[S.biz.k].n:'우리 회사'}<small>등대항에서 보기</small></span><i></i></button>`:'';
function lobby(id,q=''){
 const place=PORT.places.find(p=>p.id===id),name=id==='home'?'부동산':id==='work'&&S.biz?E.BIZ[S.biz.k].n:place.name;
 const account=S.acct?'증권사 통장':'보통예금',iv=inv(),c=cost(),b=S.biz,kids=S.fam.k.length;
 const H=S.home,hm=H.k==='own'?'이 집의 현재 값은 '+W(E.house(S))+'이에요.':H.k==='jeonse'?'맡긴 보증금은 '+W(H.dep)+'이에요.':'한 달에 '+W(E.rentOf(S))+'씩 내고 있어요.';
 const guide={
  bank:()=>[WHO.name('yun'),'은행 업무 보기','어서 오세요. 돈을 언제 꺼내 쓸지 정하면 맡길 곳을 고르기 쉬워져요.',
   '내 통장은?',`${account}에 ${W(S.h.dep)}이 있어요. 지금 이자는 연 ${BK.rate(S).toFixed(1)}%예요.`,
   '예금 이자는?',`지금 1년 정기예금은 연 ${BK.tdRate(S,12).toFixed(1)}%예요. 만기 전에 깨면 받을 이자가 줄어요.`],
  stock:()=>[WHO.name('choi'),'증권사 업무 보기','계좌를 같이 볼까요? 돈을 오래 맡길 수 있는 만큼만 투자하세요.',
   '얼마나 넣었죠?',iv>0?`투자한 자산의 현재 가치는 ${W(iv)}이에요.${c?' 산 값보다 '+sg(iv-c)+'이에요.':''}`:'아직 투자한 돈이 없어요. 관심 있는 종목부터 둘러보세요.',
   '뭘 갖고 있죠?',held1().length?'가장 많이 가진 자산은 '+A[held1()[0]].n+'예요. 업무 화면에서 자산별로 확인해 보세요.':'아직 가진 종목이 없어요. 종목을 누르면 지난 가격과 설명을 볼 수 있어요.'],
  home:()=>[WHO.name('oh'),'집 알아보기','어서 오세요. 집값도 중요하지만 매달 감당할 수 있는지도 살펴봐야죠.',
   '지금 사는 집은?',`${houseInfo()}에 살고 있어요. ${hm}`,
   '집 대출은?',S.mg?`${S.mg.k==='own'?'집':'전세'} 대출이 ${W(S.mg.bal)} 남았어요. 이자는 연 ${S.mg.rate.toFixed(1)}%예요.`:'갚고 있는 집 대출은 없어요. 집을 고를 땐 이자와 관리비까지 따져 보세요.'],
  work:()=>[b?'직장 동료':WHO.name('han'),b?'사업 관리하기':'일과 사업 보기',b?'대표님, 오늘도 잘 부탁해요. 궁금한 일이 있으세요?':'오셨어요? 일터와 월급에 대해 궁금한 걸 물어보세요.',
   b?'사업은 어때요?':'지금 하는 일은?',b?`${E.BIZ[b.k].n} 문을 연 지 ${Math.floor(b.age/12)}년 ${b.age%12}개월째예요. 지난 손익은 ${sg(b.last)}이에요.`:S.job?`지금은 ${role()}예요. 손에 쥐는 월급은 ${W(E.takehome(S))}이에요.`:S.ret?'은퇴한 뒤예요. 이제 연금과 자산이 어떻게 변하는지 살펴보세요.':'지금은 쉬고 있어요. 일 화면에서 다음 일을 알아보세요.',
   '생활비는?',`한 달 생활비는 ${W(E.living(S))}이에요. 통장에는 ${W(S.h.dep)}이 남았어요.`],
  book:()=>['사서','교과서 펼치기','무엇부터 볼지 막막하다면 지금 겪은 일부터 찾아 읽어 보세요.',
   '내 등급은?',GM.LV[GM.lv(S)]+'예요. 지금까지 모은 점수는 '+S.xp+'점이에요.',
   '공부한 내용은?',GM.right(S)+'과를 맞혔어요. 책 제목을 눌러 다시 읽을 수 있어요.'],
  log:()=>['기록관장','기록 펼치기','재산이 어느 달에 크게 바뀌었는지, 그때 무슨 일이 있었는지 남겨 뒀어요.',
   '지금 재산은?',`빚을 뺀 재산은 ${W(E.net(S))}이에요. 이번 달에 ${sg(S.dn||0)} 바뀌었어요.`,
   '가족 기록은?',`우리 집 ${generation()}대예요. ${kids?'자녀가 '+kids+'명이에요.':'아직 자녀가 없어요.'} 가족 기록에서 자세히 확인해 보세요.`]
 }[id]();
 const [person,cta,hello,a,one,bq,two]=guide;
 const foot=id==='home'||id==='work'?frontLink(id):id==='log'?btn('go:familyRecord','가족 기록 보기',0,'s gap'):'';
 return {t:name,h:`<div class="talk">
 <div class="speech"><strong>${person}</strong><p aria-live="polite">${q==='a'?one:q==='b'?two:hello}</p></div>
 <div class="reply">${[['a',a],['b',bq]].map(([v,t])=>`<button data-a="askPlace:${v}" aria-pressed="${v===q}">${t}</button>`).join('')}</div>
 ${btn('go:'+id,cta)}${foot}</div>`}
}
function front(id){
 const home=id==='home',b=S.biz,H=S.home;
 const t=home?'우리 집':b?'내 사업장':'일터',title=home?H.nm||houseInfo():b?E.BIZ[b.k].n:'등대항 회사';
 const own=H.k==='own',lease=H.k==='jeonse',m=S.mg,months=S.p-H.since;
 const rows=home?[
  own?['현재 집값',W(E.house(S))]:lease?['전세 보증금',W(H.dep)]:['한 달 월세',W(E.rentOf(S))],
  own&&H.paid?['산 값과 차이',sg(E.house(S)-H.paid),ud(E.house(S)-H.paid)]:
   lease?['보증보험',H.ins?'가입':'미가입']:['한 달 생활비',W(E.living(S))],
  m?['남은 대출',W(m.bal)]:lease&&Number.isFinite(months)?['다음 계약',24-months%24+'달 뒤']:null
 ]:b?[
  ['처음 넣은 돈',W(b.put)],['현재 규모','처음의 '+b.scale.toFixed(1)+'배'],
  ['지난 손익',sg(b.last),ud(b.last)]
 ]:S.job?[['직급',role()],['세전 월급',W(E.grade(S))],['실수령액',W(E.takehome(S))]]:
  [['현재',role()],['한 달 생활비',W(E.living(S))]];
 const office=b?b.k==='food'?'음식점':'사업장':'회사';
 return {t,h:sec(`<span class="g">등대항 · ${home&&H.nm?houseInfo():t}</span><h2>${esc(title)}</h2>`+kv(rows))+
 (!S.day&&(home||b)?btn(home?'go:cabin:home':'go:firm',home?'집 안으로 들어가기':'직원과 지점 관리',0,'gap'):'')+
 btn('go:lobby:'+id,home?'부동산에 들르기':office+' 들어가기')+
 btn('go:'+id,home?'집과 대출 살펴보기':b?'사업 관리하기':'일과 사업 보기',0,'s gap')}
}

// 같은 건물의 외관, 창구와 업무 화면을 오가도 방문 이력이 끝없이 쌓이지 않게 한다.
function revisit(n,a){
 if(cur||sheet||pg.length<2)return false;
 const isBuilding=(name,args)=>name==='front'||name==='lobby'?args[0]:name;
 const id=isBuilding(n,a);
 if(id!=='home'&&id!=='work')return false;
 for(let i=pg.length-1;i>=0;i--){
  const [page,args]=pg[i];
  if(isBuilding(page,args)!==id)break;
  if(n===page&&i!==pg.length-1){
   pg.length=i+2;back();return true
  }
 }
 return false
}


// 나들이 도장은 별도 기념 기록이다. 게임의 시세, 난수 및 재산 계산에 관여하지 않는다.
const marks={boat:'바닷길',tower:'등대섬',picnic:'솔숲',drive:'해안도로',date:'첫 약속',wedding:'결혼식',nursery:'아기방'};
const isStamped=id=>S.harbor?.marks?.some(m=>m.id===id);
function stampVisit(id){
 if(!S||S.day||!marks[id]||isStamped(id))return false;
 S.harbor=S.harbor||{};S.harbor.marks=S.harbor.marks||[];
 S.harbor.marks.push({id,p:S.p,age:S.age});
 return true
}
const badge=(k,on)=>`<span class="seal ${on?'signed':''}"><i aria-hidden="true"></i>${marks[k]}${on?'<small>완료</small>':''}</span>`;
function scrapbook(){
 if(S.day)return '';
 const keys=['boat','tower','picnic','drive'],a=S.harbor?.marks||[],n=keys.filter(isStamped).length;
 return sec(h3('등대항 여권',n+' / '+keys.length)+`<div class="stamps">${keys.map(k=>badge(k,isStamped(k))).join('')}</div>`+
 (n===keys.length?'<p class="signedAll">모든 길을 다녀왔어요. 등대항 탐험가!</p>':'')+
 (a.length?`<details><summary>간직한 순간 ${a.length}개</summary>${kv(a.map(m=>[marks[m.id],m.age+'살 · '+E.when(S,m.p).m+'월']))}</details>`:''))
}
const availableCars=()=>Object.keys(G.RE.CAR).filter(k=>G.RE.carOpen(S,k));
const carKey=k=>availableCars().includes(k)?k:(S.cx?.k||'used');
const invite=()=>S.fam.w||S.fam.k.length?'picnic':'date';
const carLabel=()=>S.cx?G.RE.CAR[S.cx.k].n:'차 고르기';
function outingIcon(id){
 const glyph={
  drive:'<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="3"/><path d="M4 12q12-6 24 0M3 15l10 2 1 11m15-13-10 2-1 11"/>',
  boat:'<path d="M16 3v17M13 6 4 18h9Zm6 2 7 10h-7M3 21h26l-4 5H8zM3 29l4-1 5 1 5-1 6 1 6-1"/>',
  love:'<path d="M16 27C7 20 3 16 3 10a7 7 0 0 1 13-2 7 7 0 0 1 13 2c0 6-5 11-13 17Z"/><path d="M7 12a3 3 0 0 1 3-4"/>',
  album:'<path d="M5 6q5-3 11 0 6-3 11 0v20q-6-3-11 0-5-3-11 0ZM16 6v20M8 12h5m6 0h5M8 16h5m6 0h5"/>',
  picnic:'<path d="M2 25h28M16 26v4M16 2l-7 9h3l-6 6h4l-6 7h24l-6-7h4l-6-6h3Z"/>'
 };
 return `<svg class="crest" viewBox="0 0 32 32" aria-hidden="true">${glyph[id]}</svg>`
}

function outing(){
 const f=invite()==='picnic',h=S.fam.k.length;
 const paths=[
  ['go:garage','drive','해안도로',carLabel()],
  ['go:journey:boat','boat','등대섬 여행','배를 타고 출발'],
  ['go:journey:'+invite(),'love',f?'가족 나들이':'바닷가 데이트',h?'자녀 '+h+'명과 함께':f?'둘만의 소풍':'찻집에서 만나기'],
  ['go:journey:picnic','picnic','솔숲 소풍','소나무 그늘에서']
 ];
 if(f)paths[3]=['go:familyRecord','album','가족 기록',generation()+'대 이야기'];
 return {t:'나들이',h:`<div class="events">${paths.map(([go,k,t,line])=>`<button data-a="${go}">${outingIcon(k)}<span>${t}<small>${line}</small></span></button>`).join('')}</div>
 ${!S.day?btn('go:district','등대항 수첩 · 마을과 가족',0,'s gap'):''}
 <p class="aside">걸음을 멈추고 쉬어 가요. 여행과 시승에는 돈이 들지 않아요.</p>`+scrapbook()+
 `<div class="row2">${btn('go:front:home','우리 집',0,'s')}${btn('go:front:work',S.biz?'사업장 보기':'일터 보기',0,'s')}</div>`}
}
function familyInvite(){
 if(!S||S.day||S.end||cur||sheet||Q.some(c=>c.t==='life'))return '';
 const id=S.fam.w?'baby':'wed',e=G.LIFE.L[id],since=S.ev[id];
 return e.c(S)&&(since==null||S.p-since>=e.cool)?id:''
}
function changeTrip(id){
 if(!['date','boat','tower','picnic'].includes(id)||!S)return;
 const current=pg.at(-1);
 if(current?.[0]==='journey'){
  current[1]=[id,current[1][0]==='date'||!!current[1][1]];paint(1);pane.scrollTop=0
 }else go('journey',id)
}
function journey(id){
 const n=S.fam.k.length,f=!!S.fam.w,option=familyInvite(),marked=isStamped(id);
 const leader=n?'온 가족이':f||pg.at(-1)?.[1][1]?'둘이서':'혼자서';
 const ages=S.fam.k.map((_,i)=>G.LATE.ord(i)+' '+Math.floor(G.LATE.kAge(S,i))+'살').join(' · ');
 const [title,location,line,next,cta]={
  date:['바닷가 데이트','노을 찻집','“다음에 우리 어디로 갈까요? 배를 타고 저기 불 켜진 등대까지 가 봐요.”','boat','같이 배 타기'],
  boat:['등대섬 여행','바닷길','물보라 너머로 빨간 지붕이 보여요. 등대 아래 작은 선착장에 배를 댈까요?','tower','등대섬에 내리기'],
  tower:['등대섬 여행','바람 등대','난간 너머로 마을의 지붕들이 보여요. 산책로를 따라가면 솔숲에 닿아요.','picnic','솔숲으로 걷기'],
  picnic:[n||f?'가족 나들이':'솔숲 소풍','솔바람 언덕',leader+' 소나무 아래 돗자리를 펼쳤어요. '+(ages?'어느새 이렇게 자랐네요.':'잠깐 쉬었다가 배를 타러 갈까요?'),'boat','다시 배 타기']
 }[id];
 const inviteNow=(id==='date'||id==='picnic'&&(f||pg.at(-1)?.[1][1]))&&option;
 let primary=inviteNow?btn('familyTalk',option==='wed'?'결혼 이야기 꺼내기':'아이 이야기 꺼내기'):'';
 const bookmark=S.day?'':btn('keepView:'+id,marked?'도장 찍음':'도장 찍기',marked,'s');
 const hint=id==='date'&&!option&&!S.day&&!S.end?(S.age<28?'결혼 이야기는 스물여덟 살부터 꺼낼 수 있어요.':S.age>41?'지금은 데이트를 즐겨요.':'다음 만남까지 조금 기다려요.'):'';
 return {t:title,h:`<div class="speech"><strong>${location}</strong><p>${line}</p>${ages&&id==='picnic'?`<small>${ages}</small>`:''}</div>${primary}
 ${n&&!S.day&&id!=='date'?btn('fieldTrip:'+id,S.fam.k.every((_,i)=>LT.pupil(S,i).trips.includes(id))?'가족 체험 완료':'자녀와 체험하기',S.end||S.fam.k.every((_,i)=>LT.pupil(S,i).trips.includes(id)),'s gap'):''}
 <div class="${bookmark?'row2 ':''}gap">${btn('trip:'+next,cta,0,inviteNow?'s':'')}${bookmark}</div>
 ${hint?`<p class="aside">${hint}</p>`:''}
 ${btn('back',pg.at(-2)?.[0]==='kin'?'자녀와 진로로 돌아가기':'나들이로 돌아가기',0,'s gap')}`}
}
function garage(k){
 k=carKey(k);
 const RE=G.RE,car=RE.CAR[k],mine=S.cx?.k===k,all=availableCars();
 const actions=all.map(a=>`<button aria-pressed="${k===a}" data-a="carView:${a}">${({used:'중고',lt:'경차',sm:'준중형',md:'중형',ev:'전기',lux:'대형'})[a]}</button>`).join('');
 return {t:'자동차',h:`<div class="carLine"><div><small>${mine?'내 차 · 현재 가치':'전시장 · 차값'}</small><h2>${car.n}</h2></div><b>${W(mine?RE.carV(S):RE.carP(S,k))}</b></div>
 <div class="selectors">${actions}</div>
 ${btn('go:drive:'+k,mine?'내 차로 해안도로 달리기':'해안도로 무료 시승')}
 ${!S.day?'<div class="row2 gap">'+btn('go:drive:'+k+':free','자유 주행',0,'s')+btn('go:motors:'+k,'차고 꾸미기',0,'s')+'</div>':''}
 ${!S.day?btn(mine?'go:car':'go:cb:'+k,mine?'유지비와 중고 시세 보기':'구매 비용 알아보기',0,'s gap'):''}
 <p class="aside">${mine?'소유 중인 차로 달려요.':'시승만으로 차를 사거나 돈이 나가지 않아요.'}</p>`}
}
function drive(){
 return {t:'해안도로',h:PORT.enabled?'':'<p>이 기기에서는 자동차 그림을 열 수 없어요. 뒤로 가면 게임을 계속할 수 있어요.</p>'}
}
function lifeScene(c,index){
 if(!PORT.enabled||!c)return '';
 if(c.id==='wed')return index!==undefined&&S.fam.w?'wedding':'date';
 if(c.id==='baby')return index===undefined?'picnic':+index===0?'nursery':'boat';
 if(['kd1','kd2','kd3','kd4','college','kidmar'].includes(c.id))return 'picnic';
 return ''
}
const PORTACT={
 arrive(id){if(PORT.places.some(p=>p.id===id))go(PORT.enabled?'lobby':id,id)},
 askPlace(q){
  const page=pg.at(-1);if(page?.[0]!=='lobby')return;
  beep('tap');page[1][1]=q;paint(1);pane.scrollTop=0
 },
 carView(k){
  const page=pg.at(-1);if(page?.[0]!=='garage')return;
  beep('tap');page[1][0]=carKey(k);paint(1);pane.scrollTop=0
 },
 trip(id){beep('tap');changeTrip(id)},
 keepView(id){if(pg.at(-1)?.[0]!=='journey'||pg.at(-1)[1][0]!==id)return;
  if(stampVisit(id)){beep('stamp');paint(1);save()}
 },
 driveCmd(a){PORT.driveAction(a)},
 familyTalk(){
  if(pg.at(-1)?.[0]!=='journey')return;
  const id=familyInvite();if(!id)return;
  back(1,true);cur={t:'life',id};CARD.life(cur);save()
 }
};

function portMap(){
 const loc=PORT.position;
 const at=PORT.places.find(p=>Math.hypot(loc.x-p.door[0],loc.z-p.door[1])<1.18);
 const cards=PORT.places.map(p=>`<button data-a="walk:${p.id}" class="${p===at?'here':''}">${ic(p.icon)}<b>${p.name}</b><small>${p===at?'들어가기':({bank:'예금과 적금',stock:'투자와 주식',work:'월급과 사업',home:'전세와 매매',book:'교과서',log:'재산과 기록'})[p.id]}</small></button>`).join('');
 return {t:'등대항 길찾기',h:`<p class="dim">갈 곳을 누르면 걸어가서 문을 엽니다.</p>
 <div class="portMap">${cards}<span class="myDot" role="img" aria-label="내 위치" style="left:${50+loc.x*2.2}%;top:${Math.max(4,Math.min(95,19+loc.z*7))}%"></span></div>
 <p class="dim">길을 누르거나 왼쪽 손잡이로 걸어요. 거리를 옆으로 밀면 시점이 돌아갑니다. 한눈에 보기에서 간판 여섯 개를 볼 수 있어요. 가까이를 누르면 다시 등대를 바라봅니다.</p>
 <div class="row2 gap">${btn('go:outing','나들이')}${btn('go:ledger','전체 메뉴',0,'s')}</div>`};
}
function ledger(){
 return {t:'전체 메뉴',h:`<div class="row2 quickBook">${S.day?btn('go:log','오늘의 기록',0,'s'):btn('go:map','인생 지도',0,'s')}${btn('go:me','내 모습',0,'s')}</div>`+(PORT.enabled?`<div class="row2 quickBook">${btn('go:outing','나들이',0,'s')}${btn('go:garage',S.cx?'내 차 타기':'자동차 시승',0,'s')}</div>`:'')+MAIN(),f:()=>duel($('#gr'))}
}

// 상속 결산과 다음 세대. 미리 보기는 난수나 저장된 판을 건드리지 않는다.
const generation=()=>1+(S?.lineage?.length||0);
function heirChoice(slot='0',gender='m',keys=''){
 const i=+slot,g=gender==='f'?'f':'m',next=G.LATE.successor(S,i,g,keys);
 if(!next)return;
 const a=next.lineage.at(-1),owner=G.LATE.ord(i),chosen=keys?keys.split(','):[];
 const children=Array.from({length:a.count},(_,k)=>['heir:'+k+':'+g,G.LATE.ord(k)]);
 const part=keys?':'+keys:'',work=G.LATE.careers[a.career];
 const list=G.LATE.heirAssets(S,i).map(o=>{
  const on=chosen.includes(o.id),ids=(on?chosen.filter(v=>v!==o.id):chosen.concat(o.id)).join(',');
  const block=on?'':o.why||(o.v*next.wg/S.wg>a.cash+1e-7?'물려받을 몫 부족':'');
  return `<button class="passItem" aria-pressed="${on}" data-a="heir:${i}:${g}${ids?':'+ids:''}" ${block?'disabled':''}>
   <span>${esc(o.n)}<small>${block||'부모 판의 순가치 '+W(o.v)}</small></span><b>${on?'선택함':block?'제외':'받기'}</b></button>`
 }).join('');
 const detail=kv([[owner+' 세후 상속 몫',W(a.share)],['증여 잔액',W(a.gift)],['합계',W(a.capital)],['새 판의 출발 재산',W(a.initial),'on'],
  ...(a.moving||[]).map(x=>[esc(x.n),W(x.v)]),['시작할 때 통장',W(a.cash)]]);
 show(`<span class="g">가족 기록 · ${generation()+1}대</span>
 <h2>누가 다음 이야기를 쓸까요?</h2>
 <p>스물여섯 살에 새로 출발하는 가상의 뒤섞기판입니다. 선택한 자녀의 몫만 잇습니다.</p>
 <div class="gap">${chips(children,'heir:'+i+':'+g)}</div>
 <div class="choose heirFace">${['m','f'].map(k=>`<button data-a="heir:${i}:${k}${part}" class="${k===g?'on':''}" aria-pressed="${k===g}">${img('me_'+k+'0','')}${k==='f'?'여자':'남자'}</button>`).join('')}</div>
 ${work?note(owner+'의 꿈은 '+work.n+'입니다. 새 판의 목표로 남습니다.'):''}
 ${list?`<h3 class="gap">직접 물려받을 것</h3>${list}${note('고르지 않으면 전액을 현금으로 받습니다. 고른 건물의 대출과 전세금도 함께 넘어갑니다.')}`:''}
 ${detail}
 <p class="dim">두 판의 평균 임금 비율로 환산합니다. 직접 받은 자산의 순가치를 뺀 나머지만 통장에 넣고 기본 시작금은 더하지 않습니다.</p>
 <p>부모의 결산은 가족 기록에 남고 이어하기는 ${owner}의 판으로 바뀝니다.</p>
 <button class="go gap" data-a="inheritGame:${i}:${g}${part}">${owner}로 시작하기</button>
 <button class="go s gap" data-a="heirCancel">부모의 결산으로</button>`,'inheritCard')
}
function startHeir(slot,gender,keys=''){
 if(otherWindow){vault();return}
 if(veil.hidden||!card.classList.contains('inheritCard')||!S?.fin)return;
 const next=G.LATE.successor(S,+slot,gender,keys);
 if(!next)return;
 const before=KEY+'-선대-'+S.seed;
 // 자리를 확인한 뒤 바꾼다. 저장 용량이 모자라면 부모 판에서 멈춘다.
 next.pend=[{t:'chap',n:0},{t:'first'}];next.at=Date.now();next.snd=snd;
 try{
  const j=JSON.stringify(S);
  localStorage.setItem(before,j);
  localStorage.setItem(KEY,JSON.stringify(next))
 }catch(e){toast('저장할 공간이 부족해 부모의 판을 그대로 두었습니다.');return}
 stopRun();cur=null;sheet=null;Q=[];card.textContent='';modal(false);
 S=next;G.S=S;S.lk=[lkn()];S.fw.f0=WHO.face(S);sp=1;was=false;
 enter();Q=[{t:'first'}];cur={t:'chap',n:0};CARD.chap(cur);save(1)
}
function familyRecord(){
 const L=S.lineage||[];
 const trace=L.map((a,n)=>{
  const story=parentStory(a);
  const detail=story?`<details><summary>선대의 삶 돌아보기</summary>${kv([['살았던 나이',a.age+'살'],['맞힌 교과서',story.right+'과'],['마친 장',story.chapter+'장'],['평생 낸 세금',W(story.taxes)],['도장',(a.stories||0)+'개']])}
  <ul class="log">${story.log.map(([y,k,v])=>`<li><small>${esc(y)}</small><span><b>${esc(k)}</b> ${esc(v)}</span></li>`).join('')}</ul></details>`:'';
  return sec(h3(n+1+'대의 유산',G.LATE.ord(a.child)+'에게')+kv([['상속 전 재산',W(a.estate)],['상속세',W(a.tax)],['가족에게 남긴 돈',W(a.rest)],['내가 받은 몫',W(a.share)],['증여 잔액',W(a.gift)],['다음 세대 출발 재산',W(a.initial)],a.ending&&['남긴 이야기',esc(a.ending)],...(a.moving||[]).map(x=>['직접 물려준 '+esc(x.n),W(x.v)])])+detail)
 }).reverse().join('');
 return {t:'가족 기록',h:sec(`<div class="hero">${meI(WHO.face(S))}<div><span class="g">우리 집 ${generation()}대</span><h2>${S.age}살, ${role()}</h2></div></div>
 ${kv([['재산',W(E.net(S))],['자녀',S.fam.k.length+'명']])}
 <p>상속 결산을 마치면 자녀 중 한 명으로 이어갈 수 있어요. 각 세대는 뒤섞기판의 첫 출근부터 시작합니다.</p>
 <div class="row2 gap">${btn('go:kin','자녀와 진로',0,'s')}${btn('go:ending','인생 기록',0,'s')}</div>
 <button class="go gap" data-a="go:pass">증여와 상속 살펴보기</button>`)+dreamNote()+trace}
}

// 항구 수첩. 금융 거래는 본편의 계약과 월말 계산을 그대로 사용한다.
const LT=G.LATE,REA=G.RE;
const suiteBy=id=>S.re?.find(r=>r.id===+id&&r.u&&!r.bu);
const decorNames={walnut:'호두나무',leaf:'솔숲',sea:'바다'};
const cabinBy=id=>id==='home'?S.home:suiteBy(id);
const colorName=obj=>Object.hasOwnProperty.call(decorNames,obj?.theme)?obj.theme:'walnut';
function dreamNote(){
 const c=LT.careers[S.vocation];if(!c)return '';
 const met=S.dreamMonth!=null;
 return sec(h3('어릴 적 꿈',c.n)+`<p>${c.goal}</p>`+
  (met?`<p class="signedAll">${when(S.dreamMonth)} · 목표 달성</p>`+btn('go:ending','기록 보기',0,'s gap'):
  note('한 달을 마칠 때 확인해요. 이뤄도 재산과 소득은 그대로예요.')+btn('go:'+c.path,c.button,0,'s gap')))
}
function district(time='day'){
 const m=LT.district(S),income=LT.net1(S),b=S.biz,kin=S.fam.k.length,cs=collection().length;
 const cells=[
  ['suites',3,'집과 건물',m.blocks?'임대 건물 '+m.blocks+'채':'우리 집 꾸미기'],
  ['firm',0,'사업 경영',b?E.BIZ[b.k].n+' · 직원 '+(b.team?.length||0)+'명':'창업과 직원 채용'],
  ['kin',4,'자녀와 진로',kin?'자녀 '+kin+'명과 함께':'가족 이야기'],
  ['motors',7,'내 차고',cs?'모형 '+cs+'대 수집':PORT.enabled?'시승과 자유 주행':'수집과 차량 관리'],
  ['repeat',2,'다른 투자',S.p?'지난 '+S.p+'개월':'한 달 뒤부터'],
  ['ending',17,'인생 기록',generation()+'대의 발자취']
 ];
 const next=m.goals[m.wealth],night=time==='night';
 const cards=cells.map(([k,icon,n,t])=>`<button data-a="go:${k}">${ic(icon)}<span><b>${n}</b><small>${t}</small></span></button>`).join('');
 return {t:'등대항 수첩',h:`<div class="portName"><div><small>${S.p?when():'첫 출근'} · ${m.lights[m.wealth]}</small>
  <h2>${m.name}</h2></div>${PORT.enabled?btn('sunset:'+(night?'day':'night'),night?'낮 풍경':'밤 풍경',false,'s'):''}</div>
 <div class="events townBook">${cards}</div>
 ${dreamNote()}
 ${sec(h3('자라나는 항구')+kv([['우리 집',houseInfo()],b?.stores?.length&&['우리 지점',b.stores.map(o=>o.site).join(' · ')],['보유 건물',m.blocks+'채'],m.blocks&&['임대 순수입',sg(income),ud(income)],['내 재산',W(E.net(S))],next&&['다음 풍경',m.lights[m.wealth+1]+' · '+W(next)]])+
 note('가상의 마을입니다. 지나온 시대와 보유 재산에 따라 풍경이 달라져요. 뒤섞기판은 인생 장을 따라갑니다.'))}
 ${btn('vault','저장 · 화면 설정',0,'s gap')}`}
}
function suites(){
 const all=S.re||[],letOut=all.filter(r=>r.u&&!r.bu),r=REA.rent(S),net=LT.net1(S);
 const rows=all.map(o=>{
  const can=o.u&&!o.bu,x=REA.rentNow(S,o)-REA.cost(S,o)-(o.ln||0)*REA.rate(S)/1200;
  return nav(can?'go:cabin:'+o.id:'go:rb:'+o.id,can?3:9,esc(o.n),
   o.bu?'공사 중':o.je?'전세 계약':can?'사용 '+o.o+' / '+o.u+'칸 · '+decorNames[colorName(o)]:REA.KIND[o.k].n,
   `<b class="${ud(x)}">${sg(x)}</b><small>월 순수입</small>`)
 }).join('');
 return {t:'집과 건물',h:sec(h3('사는 곳')+nav('go:cabin:home',3,houseInfo(),decorNames[colorName(S.home)]+' · 실내 꾸미기')+
  btn('go:home','이사와 집 대출',false,'s gap')+btn('go:roofTrial','매입과 전세 비교하기',0,'s gap'))+
  sec(h3('임대 수첩',letOut.length+'채')+(all.length?`<div class="menu">${rows}</div>`+kv([['관리비 뺀 수입',sg(r)],['대출 이자',W(REA.loan(S)*REA.rate(S)/1200)],['한 달 순수입',sg(net),ud(net)]])+note('땅과 농사도 포함합니다. 세금과 일회성 수리비를 빼기 전입니다.'):
  '<p>건물을 사면 실내에 들어가 빈 곳과 월 임대료를 확인할 수 있어요.</p>')+
   (S.fl?.re||all.length?btn('go:re','건물과 땅 보기',0,'gap'):note('본편에서 건물과 땅이 열리면 매물을 볼 수 있어요.')))}
}
function cabin(id='home',place='main'){
 const h=cabinBy(id),own=id==='home';
 if(!h)return {t:'건물',h:note('보유 중인 건물이 없습니다.')};
 const apt=own||h.k==='apt',rent=own?0:REA.rentNow(S,h),exp=own?0:REA.cost(S,h),it=own?0:(h.ln||0)*REA.rate(S)/1200;
 const rooms=apt?['거실','서재','식탁']:['입구','사무실','상담석'];
 const tabs=['main','desk','tea'].map((k,i)=>['seat:'+k,rooms[i]]);
 const view=chips(tabs,'seat:'+place);
 const looks=Object.keys(decorNames).map(key=>`<button data-a="recolor:${key}" aria-pressed="${colorName(h)===key}">
  <i class="tone ${key}"></i>${decorNames[key]}</button>`).join('');
 const pricing=!own&&!h.je?`<h3>새 계약 희망 임대료</h3>
  <div class="listing">${REA.LV.map((mult,k)=>`<button aria-pressed="${h.lv===k}" data-a="lease:${k}">${['싸게','보통','비싸게'][k]}<b>${W(REA.mkt(S,h)*mult)}</b></button>`).join('')}</div>
  ${note('한 칸 기준입니다. 새 세입자가 들어올 때 임대료가 차츰 바뀝니다. 비싸게 내놓을수록 빈 곳이 늘기 쉬워요.')}`:'';
 const detail=own?note('사는 집의 분위기를 바꿔 보세요. 이사하면 새 집에서 다시 꾸밀 수 있어요.'):
  sec(h3(h.je?'전세 계약':'임대 현황',h.je?'보증금 '+W(h.d):h.o+' / '+h.u+'칸')+
   kv([['지금 한 달 임대료',W(rent)],['관리비와 이자',W(exp+it)],['세금 전 순수입',sg(rent-exp-it),ud(rent-exp-it)]])+pricing);
 return {t:own?'우리 집':esc(h.n),h:sec(view+`<div class="swatches">${looks}</div>`+note('꾸미기는 무료입니다. 집값과 임대료에는 영향이 없어요.'))+
  detail+btn(own?'go:home':'go:rb:'+h.id,own?'집 계약 보기':'수리와 대출 · 매도',0,'s gap')}
}
function firm(){
 const b=S.biz;
 if(!b)return {t:'사업 경영',h:sec(`<div class="speech"><strong>첫 가게를 여는 날</strong><p>내 사업을 시작하면 직원을 뽑고 지점을 열 수 있어요. 맞은편 가게와 성과도 겨뤄 보세요.</p></div>`+
  btn('go:work','일과 창업 알아보기')+note('창업 비용과 대출은 기존 일터에서 확인해 주세요.'))};
 const r=b.peer,team=b.team||[],sites=b.stores||[],name=E.BIZ[b.k].n;
 const cost=E.firmCost(S),branch=E.firmBlock(S,'branch');
 const texts={host:'손님을 모아 지금 형편을 12 올립니다.',maker:'여섯 달 동안 다달이 형편을 2씩 올립니다.',keeper:'형편이 30 밑으로 떨어질 때 한 번 12를 보탭니다.'};
 const people=Object.entries(E.teamJobs).map(([id,title])=>{
  const hired=team.find(x=>x.job===id),post=sites.find(x=>x.job===id);
  const line=hired?(post?post.site:'본점')+' 근무'+(hired.reserve>0?' · 남은 지원 '+hired.reserve:' · 지원 완료'):texts[id];
  return `<div class="crew"><div><b>${title}</b><small>${line}</small></div>${hired?'<span>채용함</span>':btn('recruit:'+id,'채용',!!E.firmBlock(S,id),'s')}</div>`
 }).join('');
 const reason=E.firmBlock(S,'put');
 const score=r?r.ours-r.paid-r.total:0;
 const contest=r?sec(h3('맞은편 가게',r.closed?'영업 종료':r.months+'개월 대결')+
   bars([['우리 가게',r.ours-r.paid,sg(r.ours-r.paid),'up'],['맞은편',r.total,sg(r.total),'dn']])+
   kv([['투입한 돈',W(r.paid)],['우리 가게의 차이',sg(score),ud(score)],['해마다 앞선 횟수',r.won+'번']])+
   note('첫 채용 때의 내 가게와 같은 조건으로 출발합니다. 매달 같은 경기와 운을 적용하고 누적 실수입에서 추가 투자비를 빼고 겨룹니다.')):'';
 return {t:'사업 경영',h:sec(`<div class="portName"><div><small>직원 ${team.length}명 · 지점 ${sites.length}곳</small><h2>${name}</h2></div>
   <strong class="${ud(b.last)}">${sg(b.last)}</strong></div>`+
  kv([['형편',Math.round(b.h)+' / 100'],['규모','창업 때의 '+b.scale.toFixed(2)+'배']])+
  h3('직원 채용',W(cost))+(reason?note(reason):'')+people+
  note('가상 경영입니다. 채용·개점은 ‘돈 더 넣기’와 비용 및 여섯 달 간격을 공유합니다. 별도 월급은 빼지 않습니다.'))+
  sec(h3('지점 열기',sites.map(p=>p.site).join(' · '))+(branch?note(branch):'')+
  (sites.length<E.stores.length?btn('recruit:branch',E.stores[sites.length]+' 열기 · '+W(cost),!!branch,'gap')+note('직원 한 명이 지점을 맡아요. 기존 투자와 같이 형편이 12 오릅니다.'):''))+
  contest+btn('go:work','사업 관리로 이동',0,'s')}
}
function kin(slot='0'){
 const n=S.fam.k.length,i=E.clamp(Math.floor(+slot)||0,0,Math.max(0,n-1)),y=LT.pupil(S,i);
 const choices=Object.keys(LT.careers);
 if(!y)return {t:'자녀와 진로',h:sec(`<div class="speech"><strong>가족 이야기</strong><p>${S.fam.w?'둘이 함께 솔숲을 걸어요.':'바닷가에서 둘만의 시간을 보내요.'} 자녀가 생기면 함께 공부하고 여행하며 진로를 찾을 수 있어요.</p></div>`+
  btn('go:journey:'+invite(),S.fam.w?'가족 소풍':'바닷가 데이트')+btn('go:familyRecord','가족 기록',0,'s gap'))};
 const names=chips(S.fam.k.map((b,j)=>['sibling:'+j,LT.ord(j),Math.floor(LT.kAge(S,j))+'살']),'sibling:'+i);
 const c=y.c,job=y.career?LT.careers[y.career]:null,trip=c?.trip;
 const routes=chips(choices.map(k=>['major:'+k,LT.careers[k].n,'',!!job]),'major:'+y.path);
 const homework=!c?'':sec(h3(c.n+' 체험',y.lessons.filter(id=>c.study.includes(id)).length+' / '+c.study.length+'과')+
  (job?`<p class="signedAll">${LT.ord(i)}의 꿈은 ${job.n}입니다. 다음 세대에 목표가 이어져요.</p>`:`<p>${c.txt}</p>`)+
  (y.todo.length?btn('go:tutor:'+i+':'+y.todo[0],'함께 풀기 · '+GM.L[y.todo[0]][1],0,'gap'):'<p class="aside">수업을 모두 마쳤어요.</p>')+
  btn('go:journey:'+trip,marks[trip]+(y.trips.includes(trip)?' · 현장 체험 완료':' 가족 여행'),0,'s gap')+
  (job?'':btn('dream','진로 정하기',!y.ready,'gap')+note('수업과 현장 체험을 마치고 19살부터 진로를 정합니다. 자녀의 꿈은 게임 속 목표로만 남아요.')));
 return {t:'자녀와 진로',h:sec(names+'<div class="gap"></div>'+h3('관심 있는 일')+routes+(!c?note('관심사를 골라 아이와 교과서 문제를 풀어 보세요.'):''))+homework+
  (y.trips.length?sec(h3('함께한 여행')+`<div class="stamps">${y.trips.map(k=>badge(k,true)).join('')}</div>`):'')+
  btn('go:familyRecord','가족 기록',0,'s gap')}
}
function tutor(slot,id,response=''){
 const i=+slot,y=LT.pupil(S,i),l=GM.L[id];
 if(!y||!l||!y.c||!y.c.study.includes(id))return {t:'함께 공부하기',h:btn('back','뒤로')};
 const won=y.lessons.includes(id),wrong=response==='retry';
 const choices=l[5].map((v,j)=>btn('teach:'+j,v,false,'s gap')).join('');
 return {t:LT.ord(i)+'와 함께',h:sec(`<div class="speech"><strong>${l[1]}</strong><p>${l[4]}</p></div>`+
  (won?`<p class="signedAll">맞혔어요!</p><p>${l[7]}</p>${btn('back','다음 수업 보기',0,'gap')}`:
   (wrong?'<p role="status" class="cabWarn">다시 한번 생각해 볼까요?</p>':'')+choices)+note('본편 교과서로 함께 공부합니다. 부모의 점수는 그대로예요.'))}
}
function ending(){
 const titles=LT.lifeTitles(S),lines=titles.map((t,i)=>`<div class="keepsake">${ic([9,4,3,25][i%4])}<span><b>${esc(t.n)}</b><small>${esc(t.why)}</small></span></div>`).join('');
 const inherited=S.lineage?.at(-1);
 return {t:'인생 기록',h:sec(`<div class="hero">${meI(WHO.face(S))}<div><span class="g">우리 집 ${generation()}대 · ${S.age}살</span><h2>${S.fin?'나의 마지막 장':'지금까지의 발자취'}</h2></div></div>`+
  lines+note('결산을 마치면 대표 이야기를 가족 기록에 남깁니다.'))+
  sec(h3('이 판의 발자취')+kv([['재산',W(E.net(S))],['교과서',GM.right(S)+'과'],['매매',S.trade+'번'],['평생 낸 세금',W(G.TAX.total(S))],inherited?.ending&&['선대의 이야기',esc(inherited.ending)]])+
  btn('go:familyRecord','우리 집 가족 기록',0,'s gap'))+scrapbook()}

}
// 들어간 돈이 같은 두 선택을 비교한다. 원판에서 이미 보낸 달만 고를 수 있다.
const shortName=k=>k==='dep'?'통장':A[k].n;
function moments(){
 const list=[{name:'첫 출근',p:0,v:S.sp0}];
 for(const o of [...(S.rem||[])].reverse()){
  if(o.p>=S.p||!(o.v>0)||!['buy','sell','own','jeonse','car'].includes(o.k))continue;
  const name=({buy:'매수',sell:'매도',own:'집 매입',jeonse:'전세',car:'자동차'})[o.k];
  list.push({name:(o.a?shortName(o.a)+' ':'')+name,p:o.p,v:o.v,a:o.a})
 }
 return list.filter(o=>o.v>0)
}
// 그래프를 짚으면 그 시점까지의 금액과 최대 낙폭을 읽는다. 현재 판에는 쓰지 않는다.
const wonDetail=v=>Math.round(v*10000).toLocaleString('ko-KR')+'원';
function homeReport(q,i,stamp,delta){
 const a=q.left,b=q.right,x=a.rows[i],y=b.rows[i];
 const line=(name,v,w)=>`<tr><th scope="row">${name}</th><td>${wonDetail(v)}</td><td>${wonDetail(w)}</td></tr>`;
 return kv([['같은 출발 자금',wonDetail(q.amount)],['각각 더 넣은 돈',wonDetail(x.funds-q.amount)],['정리 후 차이',wonDetail(Math.abs(delta)/1e4)]])+
 `<table class="homeCost"><caption>${stamp}까지의 내역</caption>
 <thead><tr><th scope="col">계약할 때</th><th scope="col" class="up">매입</th><th scope="col" class="dn">전세</th></tr></thead>
 <tbody>${line('계약가',a.price,b.price)+line('받은 대출',a.loan,b.loan)+line('중개료',a.fee,b.fee)+line('취득세',a.tax,b.tax)+line('처음 낸 돈',a.need,b.need)}
 <tr><th colspan="3">살면서 낸 돈과 이자</th></tr>
 ${line('이달 지출',x.due,y.due)+line('갚은 원금',a.loan-x.bal,b.loan-y.bal)+line('대출 이자',x.interest,y.interest)+line('보유세 등',x.hold,y.hold)+line('지출 누계',x.paid,y.paid)+line('통장 이자',x.bank,y.bank)}
 <tr><th colspan="3">이달에 계약을 정리하면</th></tr>
 ${line('통장 잔액',x.deposit,y.deposit)+line('집값·전세금',x.house,b.price)+line('남은 대출',x.bal,y.bal)+line('매도 비용',x.exit,y.exit)+line('양도세',x.cgt,y.cgt)+line('손에 남는 돈',x.value,y.value)}
 </tbody></table>`
}
function roofTrial(t='md',debt='1',from=''){
 const title='매입과 전세';
 if(!S.p||S.day)return {t:title,h:sec(h3('지난 계약 비교')+note('일반 판에서 첫 달을 마치면 지나온 시세로 비교할 수 있어요.'))};
 const start=from===''?Math.max(0,S.p-24):+from;
 const q=G.THEN.housing(S,start,t,+debt);
 if(!q)return {t:title,h:sec(note('이 기간의 시세는 미확인입니다.'))};
 const date=start?when(start):'첫 출근',end=start+q.n;
 const houseTypes=Object.entries(E.HOUSE).map(([id,h])=>`<option value="${id}" ${id===t?'selected':''}>${h.n}</option>`).join('');
 const card=(r,c)=>`<div><small class="${c}">${r.label}</small><b></b><span></span></div>`;
 return {t:title,h:sec(`<div class="portName"><div><small>${date}부터 ${q.n}개월 · 모의 계약</small><h2>같은 집, 다른 계약</h2></div></div>
 <div class="trialFunds">
  <select id="trialType" aria-label="비교할 집">${houseTypes}</select>
  <label for="trialLease"><b>계약 시작</b><span id="leaseDate">${date}</span></label>
  <input type="range" id="trialLease" min="0" max="${S.p-1}" value="${start}" ${S.p===1?'disabled':''}>
 </div>`+seg('loanTest',+debt,[['대출 없이'],['매입만 대출'],['둘 다 대출']])+
 `<div class="leaseCap"><span>출발 자금 <b>${W(q.amount)}</b></span><span>정리 후 남는 돈</span></div>
 <div id="whatGraph" class="cg" tabindex="0" role="slider" aria-label="집을 정리할 달" aria-valuemin="0" aria-valuemax="${q.n}"></div>
 <div class="trialTools"><span><b id="trialAt"></b><small>그래프를 좌우로 밀어 보세요</small></span><button id="trialNow">${end===S.p?'지금':'마지막'}</button></div>
 <div id="trialRead"><div class="pairMoney">${card(q.left,'up')+card(q.right,'dn')}</div><p class="signedAll"></p></div>
 <details class="exactMoney"><summary>이자와 세금까지 원 단위로 보기</summary><div id="trialExact"></div></details>`+
 note('같은 돈으로 출발하고 매달 같은 돈을 더 넣습니다. 대출 원리금과 세금을 내고 남는 돈은 보통예금에 둡니다. 실제 판은 바뀌지 않아요.'))+
 sec(h3('비교 조건')+
 note('이미 지나온 달 중 최대 24개월을 비교합니다. 해당 시점의 기본 집값과 전세금으로 계약하고, 고른 달에 팔거나 전세금을 전액 돌려받는다고 가정합니다.')+
 note('대출은 혼자 사는 신입 사원이 다른 빚 없이 게임 속 한도까지 빌린다고 가정합니다. 금리는 변동됩니다. 매입은 매달 원금과 이자를 함께 갚고, 전세는 이자만 내다가 만기에 원금을 갚습니다. 실제 대출 가능액은 미확인입니다.')+
 note('중개료와 취득세, 보유세, 통장 이자와 세금, 매도 비용과 양도세를 반영합니다. 중간에 이사하거나 계약을 갱신하지 않습니다.')),
 f:()=>trialChart(q,date)}
}
function updateRoof(v){
 const page=pg.at(-1);
 if(page?.[0]!=='roofTrial'||!$('#trialLease'))return;
 replaceBook('roofTrial',[$('#trialType').value,v??page[1][1]??'1',$('#trialLease').value])
}
function trialChart(q,date){
 const graph=$('#whatGraph'),pair=[q.left,q.right];
 const name=r=>r.label||shortName(r.k);
 const geom=lines(graph,[{v:q.left.points,c:'--up',b:1},{v:q.right.points,c:'--dn'}],{lab:false,x:[date,when(q.start+q.n)],all:true});
 if(!geom)return;
 const {X,Y,T,B}=geom,svg=graph.querySelector('svg'),ns='http://www.w3.org/2000/svg';
 function shape(name,fields){
  const node=document.createElementNS(ns,name);
  for(const [k,v] of Object.entries(fields))node.setAttribute(k,v);
  svg.appendChild(node);return node
 }
 const mark=shape('path',{stroke:'#ffd587','stroke-width':1.4,'stroke-dasharray':'3 3'});
 const dots=pair.map((_,i)=>shape('circle',{r:4.1,fill:i?'var(--dn)':'var(--up)',stroke:'#201620','stroke-width':1}));
 const loss=pair.map(r=>{
  let hi=q.amount,dip=0;
  return r.points.map(v=>{hi=Math.max(hi,v);dip=Math.max(dip,1-v/hi);return dip})
 });
 const reads=$('#trialRead'),money=$('#trialExact'),at=$('#trialAt'),now=$('#trialNow');
 let pos=-1,drag=null;
 function choose(n){
  n=E.clamp(Math.round(n),0,q.n);if(pos===n)return;
  pos=n;
  const x=X(n),stamp=n===0?date:when(q.start+n);
  at.textContent=stamp;now.disabled=n===q.n;
  const [l,r]=pair.map(o=>o.points[n]),delta=Math.round(l*1e4)-Math.round(r*1e4);
  const diff=!delta?'두 선택의 금액이 같아요.':name(pair[delta>0?0:1])+' 쪽이 '+(Math.abs(delta)>=100000?'약 '+W(Math.abs(delta)/10000):Math.abs(delta).toLocaleString('ko-KR')+'원')+' 더 많아요.';
  mark.setAttribute('d',`M${x},${T}V${B}`);
  graph.setAttribute('aria-valuenow',n);graph.setAttribute('aria-valuetext',stamp+' · '+diff);
  const boxes=reads.querySelectorAll('.pairMoney div');
  pair.forEach((o,i)=>{
   const v=o.points[n];dots[i].setAttribute('cx',x);dots[i].setAttribute('cy',Y(v));
   boxes[i].querySelector('b').textContent=W(v);
   boxes[i].querySelector('span').textContent=q.home?(n?'이달 지출 '+W(o.rows[n].due):'처음 낸 돈 '+W(o.need)):pc(v/q.amount-1)+' · 낙폭 '+(100*loss[i][n]).toFixed(1)+'%'
  });
  reads.querySelector('p').textContent=diff;
  money.innerHTML=q.home?homeReport(q,n,stamp,delta):kv([['비교 원금',wonDetail(q.amount)],[shortName(q.left.k),wonDetail(l)],[shortName(q.right.k),wonDetail(r)],['두 금액의 차이',wonDetail(Math.abs(delta)/1e4)]])
 }
 const read=e=>{
  const box=graph.getBoundingClientRect();choose((e.clientX-box.left-X(0))*q.n/Math.max(1,X(q.n)-X(0)))
 };
 graph.onpointerdown=e=>{
  if(e.button!==0||drag!=null)return;
  drag=e.pointerId;graph.setPointerCapture(e.pointerId);read(e)
 };
 graph.onpointermove=e=>{if(e.pointerId===drag)read(e)};
 graph.onlostpointercapture=graph.onpointercancel=graph.onpointerup=e=>{if(drag===e.pointerId)drag=null};
 graph.onkeydown=e=>{
  const keys={ArrowLeft:pos-1,ArrowRight:pos+1,ArrowUp:pos+1,ArrowDown:pos-1,Home:0,End:q.n};
  if(Object.prototype.hasOwnProperty.call(keys,e.key)){e.preventDefault();choose(keys[e.key])}
 };
 now.onclick=()=>choose(q.n);choose(q.n)
}
function repeat(item='0',from='',left='',right='dep',spread='0'){
 const options=moments(),alt=options[+item]||options[0];
 if(!S.p||!alt)return {t:'다른 투자',h:sec(h3('그때 다른 선택을 했다면')+
  '<p>한 달 뒤부터 지나온 시세로 비교할 수 있어요. 지금 판을 보관해 두면 같은 달에서 다른 선택으로 다시 시작할 수도 있어요.</p>'+btn('vault','이 판 따로 보관하기',0,'gap'))};
 const start=E.clamp(from===''?alt.p:Math.floor(+from),0,S.p-1);
 const kinds=G.THEN.trials(S,start),a=kinds.includes(left)?left:kinds.includes(alt.a)?alt.a:'ks',b=kinds.includes(right)?right:'dep';
 const q=G.THEN.replay(S,start,alt.v,a,b,spread==='1');
 if(!q)return {t:'다른 투자',h:note('이 기간은 비교할 수 없습니다.')};
 const box=(k,list,sel)=>`<select id="${k}" aria-label="${({entry:'비교할 금액',aFund:'첫 번째 상품',bFund:'두 번째 상품'})[k]}">${list.map(([id,t])=>`<option value="${id}" ${String(id)===String(sel)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
 const pick=kinds.map(k=>[k,shortName(k)]),date=start===0?'첫 출근':when(start);
 const branch=[1,2,3].map(i=>[i,fit(get(slotKey(i)))]).filter(([i,s])=>s?.seed===S.seed&&s.p<S.p);
 const cell=(r,color)=>`<div><small class="${color}">${shortName(r.k)}</small><b>${W(r.value)}</b><span>${pc(r.value/q.amount-1)} · 낙폭 ${(100*r.worst).toFixed(1)}%</span></div>`;
 return {t:'다른 투자',h:sec(`<div class="portName"><div><small>${date}부터 지금까지 · ${q.n}개월</small><h2>같은 돈, 다른 선택</h2></div></div>
  <div class="trialFunds">${box('entry',options.map((o,i)=>[i,o.name+' · '+W(o.v)]),item)}
  <label for="thenMonth"><b>시작</b><span id="thenDate">${date}</span></label>
  <input type="range" id="thenMonth" aria-label="비교 시작 월" min="0" max="${S.p-1}" value="${start}">
  <div class="row2">${box('aFund',pick,a)}${box('bFund',pick,b)}</div></div>`+
  seg('divide',+spread,[['한 번에','첫 달에 매수'],['나눠서','매달 같은 원금']])+
  `<div id="whatGraph" class="cg" tabindex="0" role="slider" aria-label="투자 결과를 확인할 달" aria-valuemin="0" aria-valuemax="${q.n}"></div>
  <div class="trialTools"><span><b id="trialAt"></b><small>그래프를 좌우로 밀어 보세요</small></span><button id="trialNow">지금</button></div>
  <div id="trialRead"><div class="pairMoney">${cell(q.left,'up')}${cell(q.right,'dn')}</div><p class="signedAll"></p></div>
  <details class="exactMoney"><summary>원 단위로 보기</summary><div id="trialExact"></div></details>`+
  note('고른 금액을 시작 시점에 갖고 있었다고 가정합니다. 매수 비용과 보통예금 세후 이자를 반영한 평가액입니다. 매도 비용과 매도 시 세금은 빼지 않았습니다. 낙폭은 고점에서 가장 크게 줄어든 비율입니다.')+
  note('나눠서 살 때는 아직 넣지 않은 원금을 보통예금에 둡니다. 현재 판의 돈과 시간은 변하지 않습니다.'))+
  sec(h3('집을 사거나 전세로 살았다면')+btn('go:roofTrial','매입과 전세 비교하기',0,'s gap'))+
  sec(h3('내 선택에서 다시 시작')+
   (branch.length?branch.map(([i,s])=>btn('recover:'+i,i+'번 · '+stateLabel(s),false,'s gap')).join(''):
    note('이 판을 따로 보관하면 나중에 이 달로 돌아와 직접 다른 선택을 해 볼 수 있어요.'))+
   btn('vault','판 보관함',0,'s gap')),
  f:()=>trialChart(q,date)}
}
function replaceBook(k,args,top=false){
 const page=pg.at(-1);
 if(!page||page[0]!==k)return;
 page[1]=args;paint(1);if(top)pane.scrollTop=0
}
function updateTrial(change={}){
 if(pg.at(-1)?.[0]!=='repeat'||!$('#entry'))return;
 const split=pg.at(-1)[1][4]||'0';
 const v={item:$('#entry').value,from:$('#thenMonth').value,a:$('#aFund').value,b:$('#bFund').value,split,...change};
 replaceBook('repeat',[v.item,v.from,v.a,v.b,v.split])
}
document.addEventListener('input',e=>{
 if(e.target.id==='trialLease')$('#leaseDate').textContent=+e.target.value?when(+e.target.value):'첫 출근';
 if(e.target.id==='thenMonth')$('#thenDate').textContent=+e.target.value?when(+e.target.value):'첫 출근'
});
document.addEventListener('change',e=>{
 const id=e.target.id;
 if(id==='trialLease'||id==='trialType')updateRoof();
 if(['aFund','bFund','thenMonth'].includes(id))updateTrial();
 if(id==='entry')replaceBook('repeat',[e.target.value])
});
function manageFirm(k){
 if(pg.at(-1)?.[0]!=='firm')return;
 const err=E.firmBlock(S,k);if(err){toast(err);return}
 sheet=['team',[k]];
 const title=k==='branch'?E.stores[S.biz.stores?.length||0]+' 개점':E.teamJobs[k]+' 담당 채용';
 show(`${X}<span class="g">${E.BIZ[S.biz.k].n}</span><h2>${title}</h2>
 ${kv([['통장 잔액',wonDetail(S.h.dep)],['추가 투자비',wonDetail(E.firmCost(S))],['남는 돈',wonDetail(S.h.dep-E.firmCost(S))]])}
 <p>다음 투자와 채용, 지점 개설은 여섯 달 뒤부터 할 수 있습니다.</p>
 ${btn('signHire:'+k,'확정하기',0,'gap')}${btn('shut','취소',0,'s gap')}`)
}
// 전시대에는 실물과 구분한 모형만 모은다. 원래 차의 가격과 감가는 그대로다.
const collection=()=>[...new Set([...(S.harbor?.collection||[]),S.cx?.k].filter(k=>REA.CAR[k]))];
const bayThemes={pier:'바닷가',shop:'작업실',night:'야간 전시'};
const carCoats={base:'기본',cherry:'체리',mint:'민트',milk:'크림',blue:'남색'};
function rememberCar(k){
 if(S.day||!REA.CAR[k])return false;
 const h=S.harbor=S.harbor||{};
 h.collection=h.collection||[];
 if(h.collection.includes(k))return false;
 h.collection.push(k);return true
}
function motors(k){
 const models=collection(),all=Object.keys(REA.CAR),selected=carKey(k||models.at(-1));
 const color=S.harbor?.paints?.[selected]||'base',theme=S.harbor?.bay||'shop';
 const have=models.includes(selected),car=REA.CAR[selected];
 const details=all.map(id=>{
  const on=models.includes(id),open=REA.carOpen(S,id);
  return `<button data-a="exhibit:${id}" aria-pressed="${selected===id}" ${open?'':'disabled'}><b>${REA.CAR[id].n}</b>
   <small>${S.cx?.k===id?'내 차':on?'모형 보유':open?'시승 가능':'아직 미출시'}</small></button>`
 }).join('');
 const looks=chips(Object.entries(bayThemes).map(([id,t])=>['bay:'+id,t]),'bay:'+theme);
 const paint=Object.entries(carCoats).map(([id,n])=>`<button data-a="coat:${id}" aria-pressed="${id===color}"><i class="paint ${id}"></i>${n}</button>`).join('');
 return {t:'내 차고',h:sec(`<div class="portName"><div><small>${have?'수집한 차':'전시차'} · 모형 ${models.length} / ${all.length}</small>
  <h2>${car.n}</h2></div>${S.cx?.k===selected?'<strong>내 차</strong>':''}</div>`+
  (PORT.enabled?`<div class="row2">${btn('go:drive:'+selected+':free','자유 주행')}${btn('go:drive:'+selected,'깃발 모으기',false,'s')}</div>`:'')+
  `<div class="models">${details}</div>`+
  note(PORT.enabled?'구매한 차와 경주를 완주하거나 순환도로를 한 바퀴 돈 차는 모형으로 남아요. 모형은 재산에 포함되지 않아요.':'입체 항구에서 시승하고 모형을 돌려 볼 수 있어요.'))+
  (PORT.enabled?sec(h3('차고 꾸미기')+looks+h3('차체 색상')+`<div class="paints">${paint}</div>`+note('꾸미기와 시승은 무료예요. 화면에서 차를 옆으로 돌려 보세요.')):'')+
  btn(S.cx?.k===selected?'go:car':'go:cb:'+selected,S.cx?.k===selected?'내 차 유지비 보기':'구매 비용 살펴보기',false,'s')}
}
function showModel(id){
 if(pg.at(-1)?.[0]!=='motors'||!availableCars().includes(id))return;
 replaceBook('motors',[id],true)
}
function changeBay(key,value){
 const p=pg.at(-1);if(p?.[0]!=='motors'||S.day)return;
 const h=S.harbor=S.harbor||{};
 if(key==='bay'&&Object.hasOwnProperty.call(bayThemes,value))h.bay=value;
 if(key==='coat'&&Object.hasOwnProperty.call(carCoats,value)){
  const car=carKey(p[1][0]||collection().at(-1));(h.paints=h.paints||{})[car]=value
 }
 beep('tap');save();paint(1)
}
const BOOK={
 exhibit:showModel,bay(k){changeBay('bay',k)},coat(k){changeBay('coat',k)},
 sunset(v){replaceBook('district',[v])},
 seat(v){replaceBook('cabin',[pg.at(-1)[1][0],v])},
 recolor(v){
  if(pg.at(-1)?.[0]!=='cabin'||!Object.prototype.hasOwnProperty.call(decorNames,v))return;
  const o=cabinBy(pg.at(-1)[1][0]);if(!o)return;
  o.theme=v;beep('page');save();paint(1)
 },
 lease(v){
  if(pg.at(-1)?.[0]!=='cabin'||!['0','1','2'].includes(v))return;
  const r=suiteBy(pg.at(-1)[1][0]);if(!r||r.je||S.end)return;
  r.lv=+v;beep('stamp');save();paint(1)
 },
 recruit:manageFirm,
 signHire(k){
  if(sheet?.[0]!=='team'||sheet[1][0]!==k||!E.fundFirm(S,k))return;
  close();beep('stamp');toast(k==='branch'?'새 지점을 열었어요.':'새 직원이 출근했어요.',true)
 },
 sibling(i){replaceBook('kin',[i],true)},
 major(path){
  if(pg.at(-1)?.[0]!=='kin')return;
  const i=+(pg.at(-1)[1][0]||0);
  if(LT.school(S,i,'path',path)){save();paint(1)}
 },
 teach(j){
  if(pg.at(-1)?.[0]!=='tutor')return;
  const [i,id]=pg.at(-1)[1];
  const ok=LT.school(S,+i,'class',id,+j);
  if(ok)save();beep(ok?'good':'bad');replaceBook('tutor',[i,id,ok?'won':'retry'])
 },
 dream(){
  if(pg.at(-1)?.[0]!=='kin')return;
  const i=+(pg.at(-1)[1][0]||0);
  if(LT.school(S,i,'career')){save();paint(1);beep('stamp')}
 },
 fieldTrip(k){
  const p=pg.at(-1);if(p?.[0]!=='journey'||p[1][0]!==k||S.day)return;
  let changed=false;
  S.fam.k.forEach((_,i)=>{if(LT.school(S,i,'trip',k))changed=true});
  if(changed){stampVisit(k);beep('stamp');save();paint(1)}
 },
 loanTest(k){updateRoof(k)},
 divide(k){updateTrial({split:k})}
};

const PAGE={...X3.PAGE,...PAGE2,motors,district,suites,cabin,firm,kin,tutor,ending,repeat,roofTrial,town:portMap,ledger,familyRecord,lobby,front,outing,journey,garage,drive,
bank(){const c=BK.cmaOpen(S),sv=S.sv;return{t:'은행',h:sec(`<div class="top">${ic(8,'b')}<div><p class="dim">통장과 예금</p><p class="big">${W(cashy())}</p></div></div>`)+
 sec(h3(S.acct?'증권사 CMA':'보통예금',W(S.h.dep))+`<p>언제든 꺼낼 수 있다. 이자는 연 ${BK.rate(S).toFixed(1)}%.</p>${!S.acct?(c?btn('cma','이자 더 주는 CMA로 옮기기',0,'s gap')+note('증권사가 짧은 채권으로 굴리는 통장이다. 이자가 매일 붙는 대신 보통 예금자보호를 받지 못한다.'):note('2004년 무렵 CMA라는 이자 더 주는 통장이 나온다.')):''}`)+
 (S.td.length||sv?sec(h3('맡긴 돈')+S.td.map((d,k)=>{const l=d.n-(S.p-d.p);return`<div class="li dep"><span><b>정기예금 ${W(d.a)}</b><small>연 ${d.r.toFixed(1)}%, ${l}달 남음. 지금까지 이자 ${W(d.i*BK.TAX)}</small><span class="ga"><i style="width:${(1-l/d.n)*100}%"></i></span></span><button class="go s" data-a="brk:${k}">깨기</button></div>`}).join('')+(sv?`<div class="li dep"><span><b>적금 ${W(sv.paid)}</b><small>연 ${sv.r.toFixed(1)}%, 매달 ${W(sv.m)}. ${sv.n-sv.k}번 남음</small><span class="ga"><i style="width:${sv.k/sv.n*100}%"></i></span></span><button class="go s" data-a="brk:sv">깨기</button></div>`:'')+note('기한 전에 깨면 그때까지 붙은 이자의 30%만 받는다.')):'')+
 `<nav class="menu">${nav('go:td',1,'정기예금 들기','목돈을 맡기고 기한까지 둔다',`<b>연 ${BK.tdRate(S,12).toFixed(1)}%</b><small>1년</small>`)}${nav('go:sv',19,'적금 들기',sv?'이미 하나 붓고 있다':'매달 부어 목돈을 만든다',`<b>연 ${BK.svRate(S).toFixed(1)}%</b><small>적힌 금리</small>`)}${nav('go:debt',26,'대출 상담',S.cl>1?'빌린 돈 '+W(S.cl):`신용점수 ${Math.round(S.cr)}점`,`<b>연 ${E.credRate(S).toFixed(1)}%</b><small>신용대출</small>`)}</nav>`+
 sec(h3('1년 맡기면 진짜 남는 이자')+stairs(BK.tdRate(S,12),'은행이 말한 금리')+note(`지난 1년 물가 기준이다. 지금까지 받은 이자는 모두 ${W(S.intr)}이다.`))}},
td(){const a=S.h.dep*tdv.p/100,r=BK.tdRate(S,tdv.n),g=a*r/100*tdv.n/12;return{t:'정기예금',h:sec(`<p class="lab">얼마를<span>${W(a)}</span></p>${chips([25,50,75,100].map(p=>['tdp:'+p,p===100?'전부':p+'%',E.won(S.h.dep*p/100)]),'tdp:'+tdv.p)}<p class="lab gap">얼마 동안</p>${chips([6,12,24,36].map(n=>['tdn:'+n,n<12?n+'달':n/12+'년','연 '+BK.tdRate(S,n).toFixed(1)+'%']),'tdn:'+tdv.n)}`)+sec(h3('기한이 되면')+kv([['붙는 이자',W(g)],['세금 15.4%','−'+W(g*.154),'dn'],['손에 쥐는 돈',W(a+g*BK.TAX),'up']])+btn('tdgo','맡긴다',a<1,'gap')+note(`생활비 ${(S.h.dep*(1-tdv.p/100)/Math.max(1,E.living(S))).toFixed(1)}달치가 통장에 남는다. 기한 전에 깨면 이자의 30%만 받는다. 기한이 되면 저절로 다시 맡긴다.`))+sec(h3('진짜 이자')+stairs(r,'은행이 말한 금리'))}},
sv(){const m=Math.max(1,Math.round(Math.max(0,S.flow.sv)*svv.p/100)),n=svv.n,r=BK.svRate(S),g=m*r/1200*n*(n+1)/2,no=S.sv||S.flow.sv<3;return{t:'적금',h:sec(S.sv?(v=>`<div class="top">${ic(19,'b')}<div><p class="dim">지금까지 부은 돈</p><p class="big">${W(v.paid)}</p></div></div><div class="ga gap"><i style="width:${v.k/v.n*100}%"></i></div>${kv([['부은 횟수',`${v.n}번 가운데 ${v.k}번`],['매달',W(v.m)],['적힌 금리','연 '+v.r.toFixed(1)+'%'],['기한에 받을 돈',W(v.m*v.n+v.m*v.r/1200*v.n*(v.n+1)/2*BK.TAX),'up'],v.miss&&['못 부은 달',v.miss+'번','dn']])}${note('기한이 되면 새로 들 수 있다. 세 번 못 부으면 깨진다.')}${btn('brk:sv','지금 깨기',0,'s gap')}`)(S.sv):no?'<p>매달 남는 돈이 있어야 적금을 든다. 한 달을 지내 보고 다시 오면 된다.</p>':`<p class="lab">매달 얼마씩<span>${W(m)}</span></p>${chips([20,30,50,80].map(p=>['svp:'+p,'남는 돈의 '+p+'%',E.won(Math.max(1,Math.round(S.flow.sv*p/100)))]),'svp:'+svv.p)}<p class="lab gap">얼마 동안</p>${chips([12,24,36].map(n=>['svn:'+n,n/12+'년']),'svn:'+n)}`)+(no?'':sec(h3('기한이 되면')+kv([['넣은 돈',W(m*n)],['붙는 이자',W(g)],['세금 뗀 이자',W(g*BK.TAX),'up'],['적힌 금리','연 '+r.toFixed(1)+'%'],['넣은 돈에 견준 이자',(g/(m*n)*100).toFixed(1)+'%']])+btn('svgo','붓기 시작한다',0,'gap')+note('먼저 넣은 돈만 이자를 오래 받아서 실제 이자는 적힌 금리의 절반쯤이다. 세 번 못 부으면 깨진다.')))}},
debt(){const l=E.credLimit(S),r=Math.max(0,l-S.cl),rt=E.credRate(S);if(!ln||ln.x>r)ln={x:Math.round(r/2),k:'eq',n:36};const x=ln.x,n=ln.n,t=k=>BK.total(x||100,rt,n,k),T=t(ln.k),d0=BK.dsr(S),inc=BK.inc(S)*12,d1=inc>0?d0+T.first*12/inc:9,cr=Math.round(S.cr),cut=S.rcp==null||S.p-S.rcp>=12,K=[['bul','만기에 한꺼번에'],['eq','다달이 똑같이'],['pr','원금을 똑같이']];
 return{t:'대출 상담',h:sec(h3('신용점수 '+cr+'점',cr>=900?'아주 좋다':cr>=750?'좋다':cr>=600?'보통':'낮다')+`<div class="ga"><i style="width:${cr/10}%;background:${cr<600?'var(--dn)':'var(--act)'}"></i></div>`+note('제때 갚는 기록이 쌓이면 오르고, 한도를 꽉 채우거나 급하게 메우면 깎인다.'))+
 (S.cl>1?sec(h3('지금 빌린 돈',W(S.cl))+kv([['금리','연 '+rt.toFixed(1)+'%'],['갚는 방법',{bul:'만기에 한꺼번에',eq:'다달이 똑같이',pr:'원금을 똑같이'}[S.clk.k]],['이번 달 이자',W(S.cl*rt/1200)]])+`<div class="row2">${btn('cred:50','절반 갚기',S.h.dep<1,'s')}${btn('cred:100','전부 갚기',S.h.dep<1,'s')}</div>${btn('askcut','금리 내려 달라고 하기',!cut,'s gap')}`+(cut?'':note('한 해에 한 번 물어볼 수 있다.'))):'')+
 (S.mg?sec(h3(S.mg.k==='own'?'집 대출':'전세 대출',W(S.mg.bal))+kv([['금리('+(S.mg.fix?'고정':'변동')+')','연 '+S.mg.rate.toFixed(1)+'%'],['이번 달 이자',W(S.mg.bal*S.mg.rate/1200)]])+chips([25,50,100].map(p=>['repay:'+p,'통장의 '+p+'%로 갚기',E.won(Math.min(S.mg.bal,S.h.dep*p/100)),S.h.dep<1]))):'')+
 (S.mrg>1?`<nav class="menu">${nav('go:margin',26,'빚내서 산 주식','떨어지면 강제로 팔린다',`<b class="dn">−${W(S.mrg)}</b>`)}</nav>`:'')+(S.re&&G.RE.loan(S)>1?`<nav class="menu">${nav('go:re',9,'건물 대출',`연 ${G.RE.rate(S).toFixed(1)}%. 건물마다 들어가서 갚는다`,`<b class="dn">−${W(G.RE.loan(S))}</b>`)}</nav>`:'')+
 sec(h3('새로 빌리기',`한도 ${W(r)}`)+(r<10?`<p>${S.bankrupt&&S.p-S.bankrupt<60?'파산한 뒤 다섯 해 동안은 빌릴 수 없다.':'더 빌릴 수 있는 돈이 없다.'}</p>`:`<p class="lab">빌릴 돈<span>${W(x)}</span></p><input type="range" id="lx" min="0" max="${r}" step="${Math.max(1,Math.round(r/50))}" value="${x}" aria-label="빌릴 돈"><p class="lab">기간</p>${chips([12,36,60].map(q=>['lnn:'+q,q/12+'년']),'lnn:'+n)}<p class="lab gap">갚는 방법에 따른 이자 합계</p>${bars(K.map(([k,m])=>{const y=t(k);return[m,y.int,W(y.int),k===ln.k?'up':'']}))}${chips(K.map(([k,m])=>['lnk:'+k,m]),'lnk:'+ln.k)}${kv([['금리','연 '+rt.toFixed(1)+'%'],['첫 달에 낼 돈',W(T.first)],['마지막 달에 낼 돈',W(T.last)],['벌이 가운데 갚는 데 쓰는 돈(DSR)',Math.min(999,Math.round(d1*100))+'%',d1>.4?'dn':'']])}<div class="ga lim"><i style="width:${Math.min(100,d1*100)}%;background:${d1>.4?'var(--dn)':'var(--act)'}"></i></div>${btn('lngo',d1>.4?'벌이의 40%를 넘어 안 된다':W(x)+' 빌린다',d1>.4||x<1,'gap')}`))}},
stock(){const o=held1(),iv=inv(),c=cost(),P=S.pk||[];return{t:'증권사',h:(!S.day&&S.p?btn('go:repeat','그때 다른 투자를 했다면',0,'s goClub'):'')+sec(`<div class="top">${ic(2,'b')}<div><p class="dim">투자한 돈</p><p class="big">${iv>1?W(iv):'0원'}</p>${c?`<p class="${ud(iv-c)}">${sg(iv-c)} (${pc(iv/c-1)})</p>`:''}</div></div>`)+
 (o.length?sec(h3('내가 가진 것')+o.map(a=>rowA(a)).join('')):'')+
 sec(h3('이번 분기 볼 만한 회사','사라는 뜻은 아니다')+P.map(q=>`<button class="li pk" data-a="go:co:${q.i}">${ic(aic('c'+q.i),'s')}<span><b>${CO.CO[q.i][0]}</b><small>${esc(q.t)}</small></span></button>`).join(''))+
 `<nav class="menu">${nav('go:funds',22,'묶음, 금, 달러, 코인','S&P500, 코스피, 비트코인 등',`<b>${FU.filter(a=>E.open(S,a)).length}가지</b>`)}${nav('go:cos',6,'회사 전부 보기','이익, 값, 배당으로 줄 세우기',`<b>${CO.live(S).length}곳</b>`)}${nav('go:plan',0,'월급날 자동으로 사기',Object.keys(S.plan).filter(a=>a!=='dep'&&S.plan[a]).map(a=>A[a].n+' '+S.plan[a]+'%').join(', ')||'지금은 전부 통장으로',``)}${nav('go:danger',26,'위험한 곳','빚내서 주식, 로또, 카지노','')}</nav>`+note('회사는 모두 지어낸 것이다. 같은 이름의 실제 회사와 관계없다.')}},
danger(){return{t:'위험한 곳',h:`<nav class="menu">${nav('go:margin',26,'빚내서 주식','주식을 맡기고 돈을 빌려 더 산다',S.mrg>1?`<b class="dn">−${W(S.mrg)}</b>`:'')}${luckOpen('lotto')?nav('go:lotto',25,'로또','파는 돈의 절반만 돌아온다',''):''}${luckOpen('casino')?nav('go:casino',12,'카지노 룰렛','오래 할수록 잃는다',''):''}</nav>${S.gam.n?sec(kv([['도박에 쓴 돈',W(S.gam.in)],['돌아온 돈',W(S.gam.out)],['남은 결과',sg(S.gam.out-S.gam.in),ud(S.gam.out-S.gam.in)]])):''}`}},
funds(){const on=FU.filter(a=>E.open(S,a)||S.h[a]>0),off=S.day?[]:FU.filter(a=>!on.includes(a)).sort((a,b)=>E.OPEN[a]-E.OPEN[b]);return{t:'묶음, 금, 코인',h:sec(on.map(a=>rowA(a)).join(''))+(off.length?sec(h3('아직 못 사는 것')+off.map(a=>`<div class="li off">${ic(aic(a),'s')}<span><b>${A[a].n}</b><small>${openAt(a)}</small></span></div>`).join('')):'')+(S.day?note('이름난 회사와 비트코인은 결말을 다 아는 것이라 오늘의 도전에서는 뺐다.'):'')}},
cos(){const L=CO.live(S).map(i=>CO.read(S,i)),K={g:['이익 는 순',(a,b)=>b.g-a.g],v:['싼 순',(a,b)=>(a.rel??9)-(b.rel??9)],d:['배당 순',(a,b)=>b.dy-a.dy],m:['오른 순',(a,b)=>b.m12-a.m12]},kp=GM.knows(S,'per')===true;L.sort(K[cs][1]);
 const val=r=>cs==='g'?[r.eps<=0?'적자':r.turn===1?'흑자로':pc(r.g,0),'1년 이익',r.eps<=0?'dn':ud(r.g)]:cs==='v'?[r.per?CO.B(r.per):'적자',`업종 ${CO.B(r.sp)}`,'']:cs==='d'?[(r.dy*100).toFixed(1)+'%','배당','']:[pc(r.m12,0),'1년',ud(r.m12)];
 return{t:'회사 '+L.length+'곳',h:`<div class="cat">${Object.entries(K).map(([k,x])=>`<button class="${k===cs?'on':''}" data-a="${k==='v'&&!kp?'les:s2':'cs:'+k}">${x[0]}</button>`).join('')}</div>`+sec(L.map(r=>{const v=val(r),h=S.h['c'+r.i]||0;return`<button class="li" data-a="go:co:${r.i}">${ic(r.ic,'s')}<span><b>${r.n}${r.c.st===1?' <em class="tag">관리종목</em>':''}</b><small>${r.sn}${h>1?', 가진 것 '+W(h):''}</small></span><span class="r"><b class="${v[2]}">${v[0]}</b><small>${v[1]}</small></span></button>`}).join(''))}},
co(i){i=+i;const r=CO.read(S,i),c=r.c,a='c'+i,v=S.h[a]||0,cs0=S.cst[a]||0;if(c.on!==1)return{t:r.n,h:sec(`<p>거래소에서 사라진 회사다.</p>`)};
 const T=c.q.slice(-12),mx=Math.max(...T.map(Math.abs))||1,dep=E.depRate(S),l24=r.h.slice(-25),mv=l24.slice(1).map((x,k)=>Math.log(x/l24[k])),sd=mv.length>5?Math.sqrt(mv.reduce((t,x)=>t+x*x,0)/mv.length)*Math.sqrt(12):null,won1=t=>W(t*c.sh/1e4),w=[0,1,2,3,4].map(k=>c.w.slice(-3).reduce((t,x)=>t+x[k],0)),wm=Math.max(...w.map(Math.abs),.02);
 const hr=(n,t,s,cl,g)=>`<div class="hr"><span>${n}</span><b class="${cl||''}">${t}</b><small>${s}</small>${g!=null?gauge(g):''}</div>`;
 const H=[hr('벌이',r.eps<=0?'적자':r.turn===1?'흑자로 돌아섬':r.g>.1?'늘고 있다':r.g<-.1?'줄고 있다':'비슷하다',`최근 1년 이익 ${r.eps<=0?'−':''}${won1(Math.abs(r.eps))}${r.eps>0&&r.pe>0?`, 한 해 전보다 ${pc(r.g,0)}`:''}`,r.eps<=0||r.g<-.1?'dn':r.g>.1?'up':'',E.clamp(.5+r.g,0,1)),
  lock('per','값: 비싼가 싼가')||hr('값',!r.per?'잴 수 없다':r.rel<.8?'업종보다 싸다':r.rel>1.25?'업종보다 비싸다':'보통이다',r.per?`PER ${CO.B(r.per)}, 업종 보통 ${CO.B(r.sp)}`:'이익이 없어 PER이 나오지 않는다','',r.per?r.rel/2:null),
  lock('pbr','재산에 견준 값')||hr('재산에 견준 값',r.pbr<.7?'재산보다 싸다':r.pbr>3?'기대가 크다':'보통이다',`PBR ${CO.B(r.pbr)}, 재산으로 번 비율(ROE) ${(r.roe*100).toFixed(0)}%`,'',r.pbr/4),
  lock('debt','빚: 버틸 수 있나')||hr('빚',r.s.bank?'은행은 빼고 본다':r.d<100?'가볍다':r.d<200?'보통이다':r.d<320?'많다':'위험하다',`부채비율 ${Math.round(r.d)}%${r.s.bank?'. 예금도 빚으로 잡힌다':''}`,!r.s.bank&&r.d>=320?'dn':'',r.s.bank?null:r.d/500),
  hr('배당',r.dy*100>dep?'예금보다 많다':r.dy>.02?'준다':r.dy>0?'조금 준다':'없다',`연 ${(r.dy*100).toFixed(1)}%, 예금은 ${dep.toFixed(1)}%`,'',Math.min(1,r.dy*100/dep/2)),
  sd?hr('출렁임',sd>.5?'아주 크다':sd>.3?'크다':'작은 편이다',`한 해에 보통 ${Math.round(sd*100)}% 안팎으로 오르내린다`,'',sd):''].join('');
 return{t:r.n,h:sec(`<div class="top">${ic(r.ic,'b')}<div><p class="dim">${r.sn}${c.st===1?', <em class="tag">관리종목</em>':''}</p><p class="big">${Math.round(c.pr).toLocaleString()}원</p><p class="${ud(r.m1)}">이번 달 ${pc(r.m1)}</p></div></div><p>${r.s.s}</p><div class="cg gap" id="gt"></div>${v?kv([['가진 돈',W(v)],['넣은 돈보다',`${sg(v-cs0)} (${pc(v/cs0-1)})`,ud(v-cs0)],S.why[a]&&['산 이유',CO.WHY[S.why[a].k]]]):''}${ask===a?`<div class="ask"><b>왜 샀나?</b><small>적어 두면 팔 때 맞았는지 알려 준다.</small>${chips(Object.entries(CO.WHY).map(([k,t])=>[`why:${k}`,t]))}</div>`:''}${buyBox(a)}`)+
 sec(h3('석 달마다 번 돈',`${T.length}번`)+`<div class="qb">${T.map((q,k)=>`<i class="${q<0?'n':''} ${k>=T.length-4?'on':''}" style="height:${Math.max(3,Math.abs(q)/mx*100)}%"></i>`).join('')}</div>`+note(`진한 막대 네 개가 최근 1년이다.${T.some(q=>q<0)?' 파란 막대는 적자다.':''}`))+sec(h3('건강검진')+H)+
 sec(h3('최근 석 달, 왜 움직였나')+(lock('why','다섯 가지로 나눠 보기')||(c.w.length?`<div class="dv">${['시장 전체','금리와 환율','실적','회사 소식','그냥 흔들림'].map((n,k)=>`<div><span>${n}</span><em><i class="${w[k]<0?'dn':'up'}" style="width:${Math.abs(w[k])/wm*50}%"></i></em><b class="${ud(Math.round(w[k]*100))}">${pc(w[k],0)}</b></div>`).join('')}</div>`:'<p class="dim">한 달이 지나면 나온다.</p>')))+
 (c.nw.length?sec(h3('소식')+`<ul class="log">${c.nw.slice().reverse().map(n=>`<li><time>${when(n[0])}</time><span class="${ud(n[2])==='dim'?'':ud(n[2])}">${esc(n[1])}</span></li>`).join('')}</ul>`):'')+note('지어낸 회사다. 한 번 사고팔 때 0.3%가 든다.'),f(){lines($('#gt'),[{v:r.h.length>1?r.h:[1,1],c:r.h.at(-1)>=r.h[0]?'--up':'--dn',f:1,b:1}],{lab:false,x:[when(Math.max(0,S.p-r.h.length+1)),'지금']})}}},
as(a){const t=A[a],v=S.h[a]||0,c=S.cst[a]||0,I=GM.INFO[a],q=GM.risk(S,a);let h=S.hl[a]||[];if(S.mode!=='mix')h=E.D[t.src].slice(Math.max(0,E.J(S)-120),E.J(S)+1).filter(x=>x!=null);else h=h.slice(-120);const yr=n=>n<12?n+'달':(n/12).toFixed(n%12?1:0)+'년';
 return{t:t.n,h:sec(`<div class="top">${ic(aic(a),'b')}<div><p class="dim">${t.s}</p><p class="big">${v?W(v):'없음'}</p>${c?`<p class="${ud(v-c)}">${sg(v-c)} (${pc(v/c-1)})</p>`:''}</div></div><div class="cg gap" id="gt"></div><p class="lab"><span class="dim">최근 1년${t.us?' (달러 기준)':''}</span><span class="${ud(q.y1)}">${pc(q.y1)}</span></p>${E.open(S,a)?buyBox(a,a==='pn'&&v?note(S.age>=55?'55살이 넘어 세금은 5.5%만 뗀다.':'55살 전에 깨면 16.5%를 뗀다.'):''):`<p class="warn gap">${openAt(a)}.</p>`}`)+
 sec(h3('무엇에 움직이나')+`<p>${esc(t.m)}</p>`)+sec(`<div class="gb"><div><h3>장점</h3><ul>${I.g.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>단점</h3><ul>${I.b.map(x=>`<li>${x}</li>`).join('')}</ul></div></div><p class="warn gap">${I.r}</p>`)+
 (q.n>11?sec(h3('지금까지의 기록',yr(q.n)+'치'+(t.us?', 달러 기준':''))+kv([['가장 크게 빠졌을 때','−'+Math.round(q.md*100)+'%','dn'],['본전까지 가장 오래 걸린 때',yr(q.wm)],q.win!=null&&['1년 들고 있어 올랐던 비율',Math.round(q.win*100)+'%'],['꼭대기에서 지난 때',q.wait?yr(q.wait):'지금이 꼭대기']])+note('지금까지의 자료로만 쟀다. 앞날도 이렇다는 뜻은 아니다.')):'')+
 btn('les:'+I.l,`교과서: ${GM.L[I.l][1]}`,0,'s')+(S.mode==='mix'&&E.HYP[a]?note('뒤섞기 판에서는 오르내리는 폭만 '+(APX?'실제와 비슷하게 맞췄다':'실제에서 가져왔다')+'. 길게 오를지 내릴지는 판마다 다르다.'):'')+note(`한 번 사고팔 때 ${(t.fee*100).toFixed(1)}%가 든다.`),f(){lines($('#gt'),[{v:h.length>1?h:[1,1],c:h.at(-1)>=h[0]?'--up':'--dn',f:1,b:1}],{lab:false,x:[S.mode==='mix'?when(Math.max(0,S.p-h.length+1)):E.ym(E.J(S)-h.length+1)[0]+'년','지금']})}}},
plan(){const P=S.plan,L=FU.filter(a=>E.open(S,a)),u=L.reduce((t,a)=>t+(P[a]||0),0);P.dep=100-u;return{t:'자동으로 사기',h:sec(`<p>쓰고 남은 돈을 이 비율로 나눈다. 나머지는 통장에 쌓인다.${S.p?` 지난달 남은 돈은 ${W(S.flow.sv)}이다.`:''}</p><div class="gap">${planBar()}</div>${L.map(a=>`<div class="li pl">${ic(aic(a),'s')}<span><b>${A[a].n}</b><small>${A[a].s}</small></span><span class="st"><button data-a="pl:${a}:-10" aria-label="${A[a].n} 줄이기" ${P[a]?'':'disabled'}>−</button><b>${P[a]||0}%</b><button data-a="pl:${a}:10" aria-label="${A[a].n} 늘리기" ${u<100?'':'disabled'}>+</button></span></div>`).join('')}<div class="lab gap"><b>통장</b><b>${P.dep}%</b></div>`)}},
margin(){const s=E.stock(S),r=Math.max(0,s-2*S.mrg);return{t:'빚내서 주식',h:sec(`<p>가진 한국 주식을 맡기고 돈을 빌려 코스피를 더 산다. 오르면 더 벌지만, 맡긴 주식이 빚의 1.4배 아래로 내려가면 증권사가 전부 판다.</p>${kv([['가진 한국 주식',W(s)],['빌린 돈',W(S.mrg)],S.mrg&&['지금 비율',(s/S.mrg).toFixed(2)+'배',s/S.mrg<1.7?'dn':''],['금리','연 '+E.mrgRate(S).toFixed(1)+'%']])}${chips([...[50,100].map(p=>['mrg:'+p,p===100?'한도까지 빌려 사기':'한도의 절반만',E.won(r*p/100),r<1]),...(S.mrg?[['mrg:-100','통장 돈으로 갚기',E.won(Math.min(S.h.dep,S.mrg)),S.h.dep<1]]:[])])}${r<1&&!S.mrg?'<p class="warn gap">맡길 한국 주식이 있어야 빌릴 수 있다.</p>':''}${btn('les:p8','교과서: 빚내서 사면',0,'s gap')}${fact('빚내서 산 주식의 강제 매도')}`)}},
lotto(){const r=res&&res.k==='l'?res:null;return{t:'로또',h:sec(`${r?`<p class="big ${r.win>r.c?'up':'dn'}">${r.win>r.c?'+':'−'}${W(Math.abs(r.win-r.c))}</p><p>${r.top?r.top+'등이 나왔다. ':'맞은 것이 없다. '}${W(r.c)} 어치를 사서 ${r.win?W(r.win)+'을 받았다.':'한 푼도 못 받았다.'}</p>`:'<p>숫자 여섯 개를 다 맞힐 확률은 814만 5,060분의 1이다. 파는 돈의 절반만 당첨금으로 돌아온다.</p>'}<div class="gap">${chips([10,100,1000].map(n=>['lotto:'+n,n.toLocaleString()+'장']))}</div>${kv([['지금까지 쓴 돈',W(S.gam.in)],['돌아온 돈',W(S.gam.out)]])}${fact('로또 1등 확률')}`)}},
casino(){const r=res&&res.k==='w'?res:null;return{t:'카지노 룰렛',h:sec(`${r?`<p class="big ${r.red?'up':'dn'}">${r.n}${r.n===0?'':r.red?' 빨강':' 검정'}</p><p>${r.red?W(r.x)+'을 땄다. 한 판만 더 하고 싶어진다.':W(r.x)+'을 잃었다. 다음 판에는 될 것 같다.'}</p>`:'<p>빨강에 건다. 빨강 18칸, 검정 18칸, 그리고 0이 한 칸이다. 그 한 칸 때문에 오래 할수록 잃는다.</p>'}<div class="gap">${chips([5,20,50].map(p=>['wheel:'+p,'통장의 '+p+'%',E.won(S.h.dep*p/100),S.h.dep*p/100<1]))}</div>${note('빨강이 나올 확률은 48.6%다. 1만원을 걸 때마다 평균 270원씩 카지노가 가져간다.')}${btn('back','일어난다',0,'s gap')}`)}},
home(){const H=S.home,o=H.k==='own',v=o?E.house(S):0,m=S.mg,k=H.k==='jeonse'?BK.hrisk(S):0,C=BK.compare(S,ht),hp=E.hprice(S,ht),HN=S.hist.hn||[],y=HN.length>12?HN.at(-1)/HN.at(-13)-1:0;
 return{t:'집',h:frontLink('home')+(!S.day?btn('go:suites','집 꾸미기와 임대 수첩',0,'s goClub'):'')+sec(`${hpic(hkey())}<div class="top">${ic(3,'b')}<div><p class="dim">${H.nm||(Math.floor((S.p-H.since)/12)?Math.floor((S.p-H.since)/12)+'년째 산다':'지금 사는 곳')}</p><p class="big">${o?W(v):H.k==='jeonse'?'전세 '+W(H.dep):'월세 '+W(E.rentOf(S))}</p>${o?`<p class="${ud(v-H.paid)}">산 값보다 ${sg(v-H.paid)}</p>`:''}</div></div>${H.k==='jeonse'?kv([['보증보험',H.ins?'들었다':'없다'],['집주인 빚과 내 전세금',`집값의 ${Math.round(k*100)}%`,k>.8?'dn':''],['다음 계약',24-(S.p-H.since)%24+'달 뒤']])+`<div class="ga lim8"><i style="width:${Math.min(100,k*100)}%;background:${k>.8?'var(--dn)':'var(--act)'}"></i></div>`+(k>.8&&!H.ins?'<p class="warn gap">집값의 80%를 넘었다. 지금 나가면 전세금을 다 못 받을 수 있다.</p>':''):''}${m?kv([['남은 대출',W(m.bal)],['금리('+(m.fix?'고정':'변동')+')','연 '+m.rate.toFixed(1)+'%']]):''}${H.k!=='rent'?`<div class="row2 gap">${m?btn('go:debt','대출 갚기',0,'s'):'<span></span>'}${btn('go:leave',o?'집 팔고 월세로':'전세금 빼고 월세로',0,'s')}</div>`:''}${o&&S.age>=55&&!S.day?btn('go:pass',S.hp?`주택연금 다달이 ${W(S.hp.m)} 받는 중`:'주택연금 알아보기',0,'s gap'):''}`)+
 sec(h3('집 알아보기')+seg('ht',['sm','md','sl'].indexOf(ht),[['작은 아파트'],['보통 아파트'],['서울 아파트']])+kv([['지금 집값',W(hp)],['전세',W(E.jeonse(S,ht))],['전국 집값 1년',pc(y),ud(y)]])+`<p class="lab gap">여기 살면 한 달에 드는 돈</p>${bars(C.map((c,i)=>[`${c[0]} <small>${c[2]}</small>`,c[1],W(Math.round(c[1]*10)/10),c[1]===Math.min(...C.map(x=>x[1]))?'up':'']))}${note('집값이 오르내리는 것은 빼고 견준 값이다. 사기는 집값의 40%를 빌렸을 때다.')}<div class="row2 gap">${btn('go:ls:jeonse:'+ht,'전세 집 보러 가기')}${btn('go:ls:own:'+ht,'살 집 보러 가기')}</div>`)+sec(h3('집값 흐름','전국 가운데 값')+'<div class="cg" id="gh"></div>'),f(){lines($('#gh'),[{v:HN.length>1?HN.slice(-240):[1,1],c:'--act',f:1,b:1,n:'전국'}],{x:[when(Math.max(0,HN.length-239)),when()]})}}},
ls(k,t){const o=k==='own',L=BK.listings(S,k,t);return{t:E.HOUSE[t].n+(o?' 사기':' 전세'),h:sec(`${hpic({sm:'sm',md:'md',sl:'sl'}[t])}<p>부동산에서 세 집을 보여 줬다. 싼 집은 싼 까닭이 있다.</p>`)+`<nav class="menu">${L.a.map((l,i)=>nav(`go:hv:${k}:${t}:${i}`,3,l.n,`역까지 걸어서 ${l.w}분, 지은 지 ${l.y}년, ${l.s}`,`<b>${W(BK.lprice(S,k,t,l))}</b><small>${o?'':l.see?`집값의 ${Math.round(BK.risk(S,l,BK.lprice(S,k,t,l),E.hprice(S,t)*l.f)*100)}%`:'등기부 안 봄'}</small>`)).join('')}</nav>${note(o?'역이 가깝거나 새로 지은 집은 비싼 대신 값이 덜 빠지는 편이다. 오래된 집은 다시 짓기로 정해지면 크게 오르기도 한다.':'전세는 싼 것보다 돌려받을 수 있는 것이 먼저다. 등기부를 떼 보면 집주인이 진 빚이 나온다.')}`}},
hv(k,t,i){const L=BK.listings(S,k,t),l=L.a[+i],o=k==='own',full=E.hprice(S,t)*l.f,price=BK.lprice(S,k,t,l),mx=E.maxLoan(S,k,t,price);if(!hs||hs.k!==k||hs.t!==t||hs.i!==+i)hs={k,t,i:+i,loan:Math.round(E.clamp(price*1.04-E.hand(S)*.9,0,mx)),fix:0,ins:0,cut:0,rk:0};hs.loan=Math.min(hs.loan,mx);const kk=BK.risk(S,l,price,full),q=calc();
 return{t:l.n,h:sec(`<div class="top">${ic(3,'b')}<div><p class="dim">${E.HOUSE[t].n} ${o?'사기':'전세'}</p><p class="big">${W(price)}</p></div></div>${kv([['역까지','걸어서 '+l.w+'분'],['지은 지',l.y+'년'],['방향과 층',l.s],!o&&['이 집의 집값',W(full)]])}`)+
 sec(h3('등기부')+(l.see?(o?`<p>${l.li>.01?`집주인이 은행에 ${W(l.li*full)}을 빚졌다. 잔금 치르는 날 갚고 지우는 조건으로 계약한다.`:'빚이 없는 깨끗한 집이다.'}</p>`:`${kv([['집주인이 은행에 진 빚',W(l.li*full)],['내 전세금',W(price)],['둘을 더하면',`집값의 ${Math.round(kk*100)}%`,kk>.8?'dn':'up']])}<div class="ga lim8"><i style="width:${Math.min(100,kk*100)}%;background:${kk>.8?'var(--dn)':'var(--act)'}"></i></div>${kk>.8?`<p class="warn gap">집값의 80%를 넘는다. 경매로 넘어가면 은행이 먼저 받고 내 전세금은 남은 돈에서 받는다.</p>`:note('80% 아래면 집값이 조금 빠져도 돌려받을 수 있다.')}`):`<p>이 집에 빚이 얼마나 잡혀 있는지 아직 모른다.</p>${btn('reg','700원 내고 등기부 떼 보기',0,'gap')}`))+
 sec(h3('돈 마련')+`<p class="lab">빌리는 돈<span id="hx">${W(hs.loan)}</span></p><input type="range" id="hl" min="0" max="${Math.max(1,mx)}" step="${Math.max(1,Math.round(mx/100))}" value="${hs.loan}" aria-label="빌리는 돈" ${mx<1?'disabled':''}><dl class="kv"><dt>필요한 내 돈${o?'(세금과 중개료 포함)':'(중개료 포함)'}</dt><dd id="hn">${W(q.need)}</dd><dt>쓸 수 있는 돈</dt><dd>${W(q.hv)}</dd><dt>첫 달에 낼 ${o?'이자와 원금':'이자'}</dt><dd id="hm">${W(q.m)}</dd><dt>한 달 벌이 가운데</dt><dd id="hp">${q.p}%</dd></dl>${o?`<p class="lab gap">금리</p>${seg('fix',hs.fix,[['변동','연 '+E.mortRate(S).toFixed(1)+'%'],['고정','연 '+(E.mortRate(S)+.4).toFixed(1)+'%']])}<p class="lab gap">갚는 방법, 30년</p>${seg('rk',hs.rk,[['다달이 똑같이','이자 합계 '+E.won(BK.total(hs.loan||1,E.mortRate(S)+hs.fix*.4,360,'eq').int)],['원금을 똑같이',E.won(BK.total(hs.loan||1,E.mortRate(S)+hs.fix*.4,360,'pr').int)]])}`:`<p class="lab gap">전세 보증보험</p>${kk>.9&&l.see?'<p class="warn">빚이 집값의 90%를 넘어 보증보험에 들 수 없는 집이다.</p>':seg('hins',hs.ins,[['안 든다','돈을 아낀다'],['든다','떼여도 돌려받는다']])}`}<p class="lab gap">값 깎기</p><div class="seg">${[0,3,6,10].map(c=>`<button class="${hs.cut===c?'on':''}" data-a="cut:${c}">${c?c+'%':'그대로'}<small>${Math.round(E.haggleP(S,c)*100)}%</small></button>`).join('')}</div>${note('아래 숫자는 집주인이 받아들일 확률이다. 집값이 오를 때는 잘 안 깎아 준다.')}${q.ok?'':`<p class="warn gap">${W(q.need-q.hv)}이 모자란다. 주식과 금은 먼저 팔아야 쓸 수 있다.</p>`}${btn('sign',l.see?'계약하러 간다':'등기부를 안 보고 계약한다',!q.ok,'gap')}`)}},
leave(){const o=S.home.k==='own',k=BK.hrisk(S);return{t:o?'집 팔기':'전세금 빼기',h:sec(`<p>${o?`지금 팔면 ${W(E.house(S)*.99-G.TAX.homeTax(S)-(S.mg?S.mg.bal:0)-(S.hp?S.hp.b:0))}이 손에 들어온다.${G.TAX.homeTax(S)>1?` 양도세 ${W(G.TAX.homeTax(S))}을 뺀 돈이다.`:''} 그다음부터는 월세를 낸다.`:`${W(S.home.dep-(S.mg?S.mg.bal:0))}이 통장으로 돌아온다. 그다음부터는 월세를 낸다.`}</p>${!o&&k>.8&&!S.home.ins?'<p class="warn gap">집주인 빚과 전세금이 집값의 80%를 넘었다. 다 못 받을 수도 있다.</p>':''}<div class="row2 gap">${btn('back','그만둔다',0,'s')}${btn('moveout',o?'판다':'뺀다')}</div>`)}},
work(){const j=S.job,b=S.biz,fam=[S.fam.w?'결혼했다':'혼자 산다',S.fam.k.length?'아이 '+S.fam.k.length+'명':'',carT()].filter(Boolean).join(', '),f=S.flow,biz=Object.keys(E.BIZ).filter(k=>S.mode==='mix'||E.J(S)>=E.BIZ[k].from),mood=(n,v,t)=>`<p class="lab gap">${n}<span>${t}</span></p><div class="ga"><i style="width:${E.clamp(v,2,100)}%;background:${v<30?'var(--dn)':'var(--act)'}"></i></div>`;
 return{t:'일',h:frontLink('work')+(!S.day&&b?btn('go:firm','직원 채용과 지점 관리',0,'goClub'):'' )+(j?sec(`<div class="top">${ic(0,'b')}<div><p class="dim">${E.RANK[j.rank]}, 손에 쥐는 월급</p><p class="big">${W(E.takehome(S))}</p></div></div>${kv([['세전 월급',W(E.grade(S))],['다음 자리',j.rank<5?`${E.RANK[j.rank+1]}, 보통 ${E.RYEAR[j.rank]}년`:'가장 높은 자리'],['연봉 협상',cnt(S.nego,'성공')]])}${note(`연봉 협상은 1월, 승진 발표는 3월에 있다.${S.offer?' 다른 회사 제안을 손에 쥐고 있다.':''}`)}<p class="lab gap">일하는 방식</p>${seg('work',S.work,[['칼퇴','마음이 편하다'],['보통','그대로'],['야근','평판이 오른다']])}`)
 :b?sec(`<div class="top">${ic(0,'b')}<div><p class="dim">${E.BIZ[b.k].n} 대표, ${Math.floor(b.age/12)}년 ${b.age%12}달째</p><p class="big ${ud(b.last)}">${sg(b.last)}</p></div></div>${mood('가게 형편',b.h,b.h>66?'잘된다':b.h>42?'그럭저럭':b.h>28?'빠듯하다':'위험하다')}${kv([['처음 넣은 돈',W(b.put)],['회사 크기','처음의 '+b.scale.toFixed(1)+'배']])}<div class="row2"> ${btn('bizput','돈 더 넣기<br><small class="dim">'+W(E.w(S,.25))+'</small>',!!E.firmBlock(S,'put'),'s')}${btn('go:fold','사업 접기',0,'s')}</div>`):sec(S.ret?`<p>은퇴했다. 매달 국민연금 ${W(S.wg/12*S.pens*(S.age>=62?1:.5))}과 모아 둔 돈으로 산다.</p>`:'<p>쉬는 중이다. 곧 다음 일을 정해야 한다.</p>'))+
 (S.p?sec(h3('지난달 돈의 흐름')+bars([['들어온 돈',f.in,W(f.in)],['쓴 돈',f.out,W(f.out),'dn'],['남은 돈',Math.max(0,f.sv),sg(f.sv),ud(f.sv)]])):'')+
 sec(h3('나')+mood('마음',S.mind,S.mind>66?'든든하다':S.mind>40?'괜찮다':S.mind>24?'지쳤다':'쓰러지기 직전')+(j?mood('회사 평판',S.rep,S.rep>66?'믿고 맡긴다':S.rep>40?'보통':'찍혔다'):'')+`<p class="lab gap">씀씀이<span>한 달 ${W(E.living(S))}</span></p>${seg('style',S.style,[['아낀다','마음이 닳는다'],['보통','그대로'],['넉넉히','마음이 찬다']])}<div class="lab gap" style="align-items:center"><span class="dim">${fam}. 보험 ${S.ins?'있음':'없음'}</span><button class="go s" style="width:auto;min-height:44px;padding:6px 18px" data-a="ins">보험 ${S.ins?'해지':'들기'}</button></div>`)+
 (j?sec(h3('내 사업',`준비 ${S.prep||0}번`)+`<p class="dim">새 회사 열 곳 가운데 다섯 해를 버티는 곳은 네 곳이 안 된다. 준비하고 나가면 덜 망한다.</p>${biz.map(k=>{const B=E.BIZ[k];return`<button class="li" data-a="go:start:${k}">${ic({food:10,sign:18,shop:19,app:13}[k],'s')}<span><b>${B.n}</b><small>${B.s}</small></span><span class="r"><b>${W(E.w(S,B.cost))}</b><small>드는 돈</small></span></button>`}).join('')}`):'')}},
start(k){const B=E.BIZ[k],c=E.w(S,B.cost),h=46+Math.min(16,(S.prep||0)*8)+(S.rep-50)*.12,av=E.liquid(S)-(S.h.pn||0)-S.mrg,ok=av>=c;return{t:B.n,h:sec(`<p>${B.s}</p>${kv([['드는 돈',W(c)],['지금 가진 돈',W(av)],['처음 형편',`100점 가운데 ${Math.round(h)}점`],['끊기는 월급',W(E.grade(S)),'dn']])}${fact(k==='food'?'음식점 5년 생존율':'창업 5년 생존율')}${ok?'':'<p class="warn gap">돈이 모자란다.</p>'}<div class="op"><button data-a="back"><b>참는다</b><small>월급날은 매달 온다</small></button><button data-a="found:${k}" ${ok?'':'disabled'}><b>사표를 내고 차린다</b><small>명패부터 새로 판다</small></button></div>`)}},
fold(){return{t:'사업 접기',h:sec(`<p>보증금과 집기를 정리하면 ${W(S.biz.put*.35)}쯤 건진다. 그다음 일을 다시 정해야 한다.</p><div class="row2 gap">${btn('back','더 해 본다',0,'s')}${btn('fold','접는다')}</div>`)}},
deco(){const C=DECO[cat],I=S.items,L=G.LAY[S.room];return{t:'꾸미기',h:`<div class="cat">${Object.entries(DECO).map(([k,c])=>`<button class="${k===cat?'on':''}" data-a="cat:${k}">${c.n}</button>`).join('')}</div>`+sec(`<div class="deco">${C.i.filter(x=>L[x[0]]&&!(x[0]==='lamp3'&&S.room===1)).map(([n,t,k])=>{const has=S.bag.includes(n),on=C.many?I.props.includes(n):I[cat]===n,p=Math.max(1,E.w(S,k));return`<button class="${on?'on':''}" data-a="deco:${n}" ${!has&&S.h.dep<p?'disabled':''}>${pic(n,cat)}${t}<small>${on?(C.must?'쓰는 중':'눌러서 치우기'):has?'가진 것':W(p)}</small></button>`}).join('')}</div>`)+sec(h3('방 옮기기','승진하거나 회사가 크면 열린다')+chips(['칸막이 자리','창가 자리','개인 방'].map((n,i)=>['room:'+(i+1),n,'',i+1>S.roomMax]),'room:'+S.room)+note('꾸민 자리는 마음이 덜 닳는다. 목표를 이루면 물건을 선물로 받는다.'))}},
book(){const n=GM.right(S),l=GM.lv(S),nx=GM.LX[l+1];return{t:'교과서',h:sec(`<div class="top">${ic(4,'b')}<div><p class="dim">${GM.LV[l]}${nx?`, 다음 등급까지 ${nx-S.xp}점`:''}</p><p class="big">${n} / ${GM.ORD.length}과</p></div></div><div class="ga"><i style="width:${nx?(S.xp-GM.LX[l])/(nx-GM.LX[l])*100:100}%"></i></div>`)+GM.CH.map(([t,i],c)=>{const L=Object.keys(GM.L).filter(k=>GM.L[k][0]===c),d=L.filter(k=>S.le[k]>0).length;return`<details><summary>${ic(i,'s')}<span>${t}</span><small>${d} / ${L.length}</small></summary>${L.map(k=>`<button class="les ${S.le[k]>0?'ok':S.le[k]===0?'no':''}" data-a="les:${k}"><span>${GM.L[k][1]}</span><small>${S.le[k]>0?'맞힘':S.le[k]===0?'다시':'새 과'}</small></button>`).join('')}</details>`}).join('')+sec(ABOUT(),'gap')}},
log(){const R=ranks(),J=Object.entries(S.jr);return{t:'기록',h:sec(h3('넷이 달리는 중')+`<div class="cg" id="gr2"></div>`+kv(R.map((r,i)=>[`${i+1}등 ${r[1]}${RN[r[0]]?` <small>${RN[r[0]][1]}</small>`:''}`,W(r[2])])))+
 (S.yrs.length?sec(h3('해마다 받은 성적')+`<div class="gr">${S.yrs.slice(-20).map(y=>`<span class="g${y[1]}"><b>${y[1]}</b>${mixed()?Math.ceil(y[0]/12)+'년째':String(E.when(S,y[0]).y).replace(/\D/g,'')}</span>`).join('')}</div>`):'')+
 (J.length?sec(h3('산 이유별 성적','다 판 회사만')+J.sort((a,b)=>b[1][0]-a[1][0]).map(([k,q])=>`<div class="hr"><span>${CO.WHY[k]}</span><b class="${ud(q[2])}">평균 ${pc(q[2]/q[0],0)}</b><small>${q[0]}번 가운데 ${q[1]}번 벌었다</small></div>`).join('')):'')+
 sec(h3('내 성적')+kv([['뉴스 읽기',cnt(S.nq,'맞힘')],['연봉 협상',cnt(S.nego,'성공')],['가장 크게 줄었을 때','−'+(S.mdd*100).toFixed(0)+'%','dn'],['받은 이자',W(S.intr)],['받은 배당',W(S.dvs||0)],['돌려받은 세금',W(S.tax)]]))+
 sec(h3('훈장',`${BADGE.filter(b=>S.bg?.[b[0]]).length} / ${BADGE.length}`)+`<div class="bad">${BADGE.map(b=>`<div class="${S.bg?.[b[0]]?'ok':''}"><b>${b[1]}</b>${b[2]}</div>`).join('')}</div>`)+
 sec(h3('지나온 선택')+`<ul class="log">${S.log.slice(-40).reverse().map(l=>`<li><time>${when(l[0])}</time><span>${esc(l[1])}: ${esc(l[2])}</span></li>`).join('')||''}</ul>${S.log.length?'':'<p class="dim">아직 없다. 시간을 흐르게 하면 쌓인다.</p>'}`)+`${S.day?'':'<p class="lab">카드를 다 본 뒤</p>'+seg('hq',S.hq?1:0,[['이어서 흐른다'],['멈춰 있는다']])}<div class="row2 gap">${btn('sound','소리 '+(snd?'끄기':'켜기'),0,'s')}${btn('title','처음 화면으로',0,'s')}</div>`,f(){race($('#gr2'))}}}};
function calc(){const l=BK.listings(S,hs.k,hs.t).a[hs.i],o=hs.k==='own',price=BK.lprice(S,hs.k,hs.t,l),need=price*(1+(o?E.buyRate(S,price):.004)+(hs.ins?.003:0))-hs.loan,hv=E.hand(S),x=BK.mpay(hs.loan,E.mortRate(S)+(hs.fix?.4:0),360,o?(hs.rk?'pr':'eq'):'bul'),m=x.i+x.p,inc=BK.inc(S);return{l,o,price,need,hv,m,p:inc?Math.round(m/inc*100):0,ok:hv>=need}}
const pic=(n,cat)=>{const u=ST.url(`r${S.room}_${n}.webp`),b=G.LAY[S.room][n];if(cat==='wall'||cat==='floor')return`<span class="pic" style="background-image:url('${u}');background-size:${cat==='wall'?'520%;background-position:96% 30%':'300%;background-position:50% 92%'}"></span>`;const[x,y,w,h,ox=x,oy=y,ow=w,oh=h]=b,p=(o,s,q,l)=>l-q<1?50:(o-s)/(l-q)*100;return`<span class="pic"><i style="aspect-ratio:${ow}/${oh};${ow/oh>1.18?'width:92%':'height:92%'};background:url('${u}') ${p(ox,x,ow,w).toFixed(2)}% ${p(oy,y,oh,h).toFixed(2)}%/${(w/ow*100).toFixed(1)}% ${(h/oh*100).toFixed(1)}% no-repeat"></i></span>`};
// ------------------------------------------------ 꾸미기 목록 [그림, 이름, 값(그해 연봉의 몇 배)]
const DECO={wall:{n:'벽',must:1,full:1,i:[['w1','흰 벽',0],['w2','밤색',.012],['w3','짙은 초록',.02],['w4','노출 콘크리트',.03],['w5','월넛 나무판',.06]]},floor:{n:'바닥',must:1,full:1,i:[['f1','회색 타일',0],['f2','회색 카펫',.012],['f3','원목 마루',.035],['f5','짙은 월넛',.05],['f4','대리석',.09]]},
desk:{n:'책상',must:1,i:[['desk1','철제 책상',0],['desk2','원목 책상',.025],['desk3','높이 조절 책상',.04],['desk4','중역 책상',.12]]},chair:{n:'의자',must:1,i:[['chair1','사무용 의자',0],['chair2','그물 의자',.03],['chair3','가죽 의자',.05],['chair4','중역 의자',.09]]},
store:{n:'수납',must:1,i:[['store1','철제 캐비닛',0],['store2','책장',.02],['store3','금고',.06],['store4','장식장',.07]]},art:{n:'벽 장식',i:[['art1','코스피 그래프',.006],['art2','산 그림',.012],['art3','색면 그림',.02],['art4','세계 시계',.015]]},plant:{n:'식물',i:[['plant1','선인장',.0015],['plant2','벤자민 나무',.006],['plant3','칼라테아',.005],['plant4','고사리',.005]]},
lamp:{n:'조명',i:[['lamp1','작업등',.003],['lamp2','초록 은행등',.008],['lamp3','황동 스탠드',.03]]},rug:{n:'깔개',i:[['rug1','회색 깔개',.005],['rug3','둥근 깔개',.01],['rug2','무늬 양탄자',.04]]},corner:{n:'구석',i:[['corner1','정수기',.008],['corner2','커피 자리',.025],['corner3','가죽 소파',.05],['corner4','어항',.07]]},
props:{n:'책상 위',many:1,i:[['p_mug','빨간 머그',.0005],['p_photo','가족 사진',.001],['p_pig','돼지 저금통',.001],['p_turtle','거북이',.002],['p_globe','지구본',.004],['p_gold','금괴',.35]]}};
const BADGE=[['house','첫 내 집','집을 사 봤다',S=>S.home.k==='own'],['sp','1억짜리 습관','S&P500을 1억 넘게 가졌다',S=>(S.h.sp||0)>=10000],['ten','두 자리 억','재산 10억을 넘겼다',S=>E.net(S)>=1e5],['nego','말 잘하는 사람','연봉 협상을 다섯 번 이겼다',S=>S.nego[0]>=5],['news','신문 읽는 사람','뉴스를 스무 번 맞혔다',S=>S.nq[0]>=20],['biz','다섯 해 버틴 가게','사업을 5년 넘게 했다',S=>S.biz&&S.biz.age>=60],['boss','임원','이사가 됐다',S=>S.job&&S.job.rank>=5],['turtle','거북이 추월','20년 뒤에도 거북이보다 많다',S=>S.p>=240&&E.net(S)>E.rivNet(S).t],['deep','바닥을 본 사람','재산이 반 토막 난 뒤 다시 최고를 찍었다',S=>S.mdd>.5&&S.p>24&&E.net(S)>=S.max],['back','다시 일어난 사람','파산하고도 1억을 다시 모았다',S=>S.bankrupt&&S.p-S.bankrupt>60&&E.net(S)>1e4],['room','내 방','통유리 개인 방을 얻었다',S=>S.roomMax>=3],['book','교과서 스무 과','스무 과를 맞혔다',S=>GM.right(S)>=20],['stk','다섯 번 이어서','문제를 다섯 번 이어서 맞혔다',S=>S.stk>=5],['aaa','A를 세 번','연말 결산에서 A를 세 번 받았다',S=>S.yrs.filter(y=>y[1]==='A').length>=3],['div','배당으로 치킨','배당을 100만원 넘게 받았다',S=>(S.dvs||0)>=100],['why','공부한 이유','이익을 보고 산 회사로 세 번 벌었다',S=>(S.jr.grow?.[1]||0)>=3],['deco','꾸미기 장인','물건을 스물다섯 가지 모았다',S=>S.bag.length>=25]];
function badges(){S.bg=S.bg||{};for(const b of BADGE)if(!S.bg[b[0]]&&b[3](S)){S.bg[b[0]]=S.p;toast('훈장: '+b[1]);beep('good')}}
// ------------------------------------------------ 시간이 멈추고 뜨는 카드
const dl=d=>`<div class="dl">${d.n?`<span class="${ud(d.n)}">재산 ${sg(d.n)}</span>`:''}${d.g?`<span class="${ud(d.g)}">월급 ${pc(d.g,0)}</span>`:''}${d.m?`<span>마음 ${d.m>0?'+':'−'}${Math.abs(d.m)}</span>`:''}${d.r?`<span>평판 ${d.r>0?'+':'−'}${Math.abs(d.r)}</span>`:''}</div>`;
const OK=t=>`<div class="row2 gap"><button class="go s" data-a="stop">여기서 멈추기</button><button class="go" data-a="next">${t||(Q.length?'다음 카드':'계속')}</button></div>`,fact=n=>{const f=G.FACTS.find(x=>x.n===n)||Object.values(G.SRC).find(x=>x.n===n);return f?`<div class="fact"><b>실제로는: ${esc(f.n)}</b>${esc(f.t)} ${f.src?src(f.src):''}</div>`:''};
const NM={ks:'코스피',kq:'코스닥',se:'삼성전자',hy:'SK하이닉스',na:'네이버',nv:'엔비디아',sp:'S&P500',nd:'나스닥',gd:'금',us:'달러 값',fx:'달러 값',bt:'비트코인',hs:'집값',cd:'금리'},can=a=>a==='fx'?'us':A[a]?a:null;
const mast=(q,x)=>`<div class="mast">재테크왕 신문<span>${x||(S.mode==='mix'?'날짜는 답과 함께 나온다':q.d.replace(/(\d+)-(\d+)-(\d+)/,(_,a,b,c)=>`${a}년 ${+b}월 ${+c}일`))}</span></div>`;
const CARD={
quiz(c){const q=NQ[c.i];beep('page');show(`${mast(q)}<h2>${esc(q.t)}</h2><p class="bd">${esc(q.b)}</p><p class="q">${q.h}달 뒤 ${jo(NM[q.ask]||q.ask,'은','는')} 지금보다 어떨까?</p><div class="pick"><button class="u" data-a="guess:1">오른다</button><button class="d" data-a="guess:-1">내린다</button></div>`,'np')},
ans(c){const q=NQ[c.i];beep(c.ok?'good':'bad');show(`${mast(q,when())}<p class="bd">${esc(q.t)}</p><p class="big ${ud(q.r)}">${APX&&q.ask!=='gd'&&q.ask!=='hs'&&q.ask!=='fx'?'약 '+pc(q.r,0):pc(q.r)}</p><p class="bd">${q.h}달 동안 ${jo(NM[q.ask]||'시세','이','가')} 이렇게 움직였다. ${c.ok?'맞혔다.':'틀렸다.'}</p><ul>${q.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul><p class="les">${esc(q.les)}</p><p class="src">${S.mode==='mix'?esc(q.d)+'의 실제 뉴스. ':''}${src(q.src)}</p>${OK()}`,'np')},
life(c){const v=G.LIFE.view(S,c),scene=lifeScene(c);show(`${scene?'':lifeTop(v)}<span class="g">${v.g}${v.who&&WHO.name(v.who)?', '+WHO.name(v.who):''}</span><h2>${esc(v.t)}</h2><p>${esc(v.b)}</p><div class="op">${v.o.map((o,i)=>`<button data-a="pick:${i}" ${o.no?'disabled':''}><b>${esc(o.l)}</b>${o.p!=null?`<em>${Math.round(o.p*100)}%<i>될 확률</i></em>`:''}<small>${esc(o.no||o.s)}</small></button>`).join('')}</div>`,'',scene)},
nego(c){if(c.h!=null){negoHalf(c);return}if(!c.o)c.o=E.negoOpen(S);c.ask=c.ask??7;c.arg=c.arg||'result';const o=c.o,b=o.g+o.r0,p=E.negoP(S,c.ask,c.arg);const L=[['result','올해 해낸 일을 보여 준다',S.rep>=58?'평판이 좋아 잘 먹힌다':'내세울 것이 약하다'],['offer','다른 회사 이야기를 꺼낸다',S.offer?'진짜 제안을 쥐고 있다':'허풍이다. 들키면 평판이 크게 깎인다'],['avg','남들 월급표를 꺼낸다',S.wY>.05?'올해는 다들 많이 올랐다':'올해는 별로 힘이 없다'],['plead','사정을 솔직히 말한다','크게 먹히지는 않는다']];
 show(`<span class="g">1월, 연봉 협상</span><h2>"올해는 ${b>=0?(b*100).toFixed(1)+'% 올려 주겠네':(-b*100).toFixed(1)+'% 깎아야겠네'}"</h2><p>${S.k12<-.2?'회사 형편이 어렵다고 한다.':S.rep>62?'부장이 웃으며 의자를 권한다.':S.rep<38?'부장은 서류에서 눈을 떼지 않는다.':'부장이 서류를 한 장 밀어 놓는다.'} 올해 평균은 ${pc(o.g)}이다. 받아들이면 세전 월급은 ${W(E.grade(S)/(1+o.g))}에서 ${W(E.grade(S)*(1+o.r0))}이 된다.</p><p class="lab gap">얼마를 더 부를까</p><div class="seg">${[3,7,12,20].map(a=>`<button class="${c.ask===a?'on':''}" data-a="ask:${a}">${a}% 더</button>`).join('')}</div><div class="op">${L.map(l=>`<button data-a="arg:${l[0]}" style="${c.arg===l[0]?'outline:3px solid var(--act);outline-offset:-3px':''}"><b>${l[1]}</b><small>${l[2]}</small></button>`).join('')}</div><p class="lab gap">될 확률<span>${Math.round(p*100)}%</span></p><div class="ga"><i style="width:${p*100}%"></i></div><div class="row2 gap"><button class="go s" data-a="nego:take">그냥 받는다</button><button class="go" data-a="nego:say">${c.ask}% 더 부른다</button></div>`)},
promo(c){beep(c.ok?'good':'bad');show(c.ok?`<span class="g">3월, 인사 발표</span><h2>${jo(E.RANK[c.r],'이','가')} 됐다</h2>${c.a?cmp(c.a):''}<p>게시판에 내 이름이 붙었다. 세전 월급은 이제 ${W(E.grade(S))}이다.</p>${OK()}<b class="stamp">승진</b>`:`<span class="g">3월, 인사 발표</span><h2>이번에도 이름이 없다</h2><p>${E.RANK[c.r]} 명단을 두 번 읽었다. 평판이 높을수록, 기다린 해가 길수록 다음 기회가 커진다.</p>${OK()}`)},
room(c){show(`<span class="g">자리가 바뀌었다</span><h2>${c.r===2?'창가 자리로 옮겼다':'통유리 개인 방이 생겼다'}</h2><p>벽과 바닥, 가구를 내 마음대로 바꿀 수 있다. 쓰던 물건은 그대로 따라왔다.</p><div class="row2 gap"><button class="go s" data-a="next">그대로 쓴다</button><button class="go" data-a="godeco">꾸미러 간다</button></div>`)},
open(c){const a=A[c.a],T={sp:'이제 미국 주식을 살 수 있다',bt:'비트코인을 사고팔 수 있게 됐다',pn:'연금저축이 나왔다'};show(`<span class="g">새로 열린 것</span><h2>${T[c.a]}</h2><p>${c.a==='sp'?'해외 주식을 직접 살 수 있게 됐다. S&P500은 미국 큰 회사 500곳을 한꺼번에 사는 것이다. 한 회사가 망해도 나머지가 버틴다. 이때는 아직 환율과 수수료를 치르는 사람이 드물었다.':esc(a.m)}</p>${c.w.length>1?`<p class="dim gap">함께 열린 것: ${c.w.filter(x=>x!==c.a).map(x=>A[x].n).join(', ')}</p>`:''}<div class="op"><button data-a="auto:${c.a}:30"><b>월급날마다 30%씩 산다</b><small>값이 어떻든 매달 같은 비율로</small></button><button data-a="auto:${c.a}:10"><b>10%씩만 산다</b><small>조금 맛만 본다</small></button><button data-a="next"><b>지켜본다</b><small>증권사에서 언제든 살 수 있다</small></button></div>${c.a==='sp'?fact('국내 첫 S&P500 ETF'):c.a==='pn'?fact('연금저축 세액공제'):''}`)},
call(c){beep('bad');show(`<span class="g">증권사에서 온 전화</span><h2>주식이 전부 강제로 팔렸다</h2><p>빌린 돈에 견줘 주식 값이 너무 내려갔다. 증권사가 내 허락 없이 전부 팔아 ${W(c.owe)}을 가져갔다. ${c.left?`${W(c.left)}이 남았다.`:'남은 것은 없고 모자란 돈은 내 빚이 됐다.'}</p>${fact('빚내서 산 주식의 강제 매도')}${OK()}`)},
forced(c){show(`<span class="g">돈이 모자랐다</span><h2>급하게 돈을 마련했다</h2><p>통장이 비어서 이렇게 메웠다: ${c.d.map(esc).join(', ')}. 급할 때 파는 값은 언제나 싸다. 바로 쓸 예금을 넉넉히 두면 막을 수 있다.</p>${OK()}`)},
broke(c){beep('bad');show(`<span class="g">법원에서 온 서류</span><h2>파산했다</h2><p>갚을 돈 ${W(c.x)}을 끝내 구하지 못했다. 가진 것을 모두 정리하고 빚은 지워졌다. 다섯 해 동안 돈을 빌릴 수 없다. 그래도 다음 달 25일은 온다.</p>${OK('다시 시작한다')}`)},
learn(c){lesCard(c.id)},
goal(c){beep('good');const w=E.when(S),pool=[];for(const k in DECO)for(const x of DECO[k].i)if(!S.bag.includes(x[0])&&G.LAY[S.room][x[0]]&&x[2]>0&&x[2]<.15)pool.push([k,...x]);c.of=c.of||pool.sort(()=>Math.random()-.5).slice(0,3).map(x=>[x[0],x[1],x[2]]);show(`<div class="rain" aria-hidden="true">${Array.from({length:14},(_,i)=>`<span style="left:${(i*37+9)%100}%;animation-delay:${(i%7)*.11}s">${ic(i%3?25:23)}</span>`).join('')}</div><span class="g">${w.y} ${w.m}월, 목표를 이뤘다</span><h2>재산 ${E.won(c.g)}원을 넘겼다</h2><p class="big up">${W(E.net(S))}</p><p>일을 시작한 지 ${S.p<12?S.p+'달':Math.floor(S.p/12)+'년 '+(S.p%12?S.p%12+'달':'')} 만이다. 다음 목표는 ${E.won(GM.GOAL[S.gl])}원이다.</p>${c.of.length?`<p class="lab gap">사무실 선물 하나 고르기</p><div class="deco">${c.of.map(x=>`<button data-a="gift:${x[0]}:${x[1]}">${pic(x[1],x[0])}${x[2]}</button>`).join('')}</div>`:OK()}`)},
year(c){const w=E.when(S),d='●',L=c.iv?[['내 투자',c.me],['코스피',c.ks],['S&P500(원화)',c.sp],['정기예금',c.dep/100]]:[['코스피',c.ks],['S&P500(원화)',c.sp],['정기예금',c.dep/100]];beep(c.g<'C'?'good':'page');show(`<b class="gd g${c.g}">${c.g}</b><span class="g">${w.y} 연말 결산</span><h2>한 해 동안 재산이 ${c.dn>=0?E.won(c.dn)+'원 늘었다':E.won(-c.dn)+'원 줄었다'}</h2>${c.br?`<div class="wy">${bars(c.br.L.map(x=>[x[0],Math.max(.001,Math.abs(x[1])),sg(x[1]),x[1]<0?'dn':'up']))}</div><p>${c.br.s}</p>`:''}<div class="ck">${c.k.map(k=>`<div><b>${k[0]}</b><span>${k[2]}</span><em class="s${k[1]}" aria-label="${['부족','보통','좋다'][k[1]]}">${['부족','보통','좋다'][k[1]]}</em></div>`).join('')}</div><details class="mr"><summary><span>올해 수익률 견주기</span></summary>${bars(L.map(x=>[x[0],Math.max(.001,Math.abs(x[1])),pc(x[1],1),x[1]<0?'dn':'up']))}${c.up||c.dw?`<p class="gap">${c.up?`가장 많이 번 것은 ${A[c.up[0]].n}(${sg(c.up[1])})`:''}${c.up&&c.dw?', ':''}${c.dw?`가장 많이 잃은 것은 ${A[c.dw[0]].n}(${sg(c.dw[1])})`:''}이다.</p>`:''}</details>${c.aim?`<p class="fact"><b>${c.ok?'다짐을 지켰다':'다짐을 못 지켰다'}</b>${GM.AIM[c.aim][0]}. ${c.ok?'마음이 든든해지고 경험이 5점 올랐다.':'내년에 다시 해 볼 수 있다.'}</p>`:''}${(()=>{const k=c.k.find(k=>k[1]===0)||c.k.find(k=>k[1]===1);return k&&S.le[k[3]]==null?`<button class="go s gap" data-a="ylo:${k[3]}">약한 곳 공부하기: ${GM.L[k[3]][1]}</button>`:''})()}<p class="lab gap">내년 다짐 하나</p><div class="op">${c.of.map(k=>`<button data-a="aim:${k}"><b>${GM.AIM[k][0]}</b><small>${GM.AIM[k][1]}</small></button>`).join('')}</div>`)},
mat(c){beep('good');show(`<span class="g">은행</span><h2>적금 기한이 됐다</h2><p class="big up">${W(c.a+c.i)}</p><p>매달 ${W(c.m)}씩 ${c.n}번 부었다. 넣은 돈 ${W(c.a)}에 세금 뗀 이자 ${W(c.i)}이 붙었다. 적힌 금리는 연 ${c.r.toFixed(1)}%였지만 넣은 돈에 견주면 ${(c.i/c.a*100).toFixed(1)}%다.</p><div class="op"><button data-a="remat"><b>그대로 정기예금에 넣는다</b><small>1년, 연 ${BK.tdRate(S,12).toFixed(1)}%</small></button><button data-a="next"><b>통장에 둔다</b><small>쓸 곳을 생각해 본다</small></button></div>`)},
end(){endCard()},...CARD2,...X3.CARD};
const again=()=>CARD[cur.t](cur),mix=a=>a.map((o,i)=>[o,i]).sort(()=>Math.random()-.5);
// ------------------------------------------------ 교과서 한 과
const srcs=k=>[].concat(k||[]).map(s=>s[0]==='#'?fact(s.slice(1)):(f=>`<div class="fact"><b>실제로는: ${esc(f.n)}</b>${esc(f.t)} ${src(f.src)}</div>`)(G.SRC[s])).join('');
function lesCard(id){les=id;const l=GM.L[id],f=l[3],v=f.b?(typeof f.b==='function'?f.b(S):f.b):0;if(!cur){clearTimeout(tm);sheet=['les',[id]]}beep('page');show(`${cur?'':X}<span class="g">교과서, ${GM.CH[l[0]][0]}</span><h2>${l[1]}</h2><p>${l[2]}</p><div class="fig">${v?bars(v):'<div class="cg" id="lf"></div>'}${f.s?`<small class="dim">${f.s}</small>`:''}</div><p class="qq">${l[4]}</p><div class="op">${mix(l[5]).map(([o,i])=>`<button data-a="ans:${i}"><b>${o}</b></button>`).join('')}</div>${cur?'<button class="sk wide" data-a="next">나중에 읽기</button>':''}`);if(f.l)lines($('#lf'),f.l(S),{x:f.x})}
function lesEnd(i){const l=GM.L[les],nw=S.le[les]==null,ok=GM.answer(S,les,i);beep(ok?'good':'bad');const nx=GM.ORD.find(k=>S.le[k]==null);show(`${ok?'<b class="stamp">정답</b>':''}<span class="g">교과서, ${GM.CH[l[0]][0]}</span><h2>${ok?(S.stk>2?`맞혔다. ${S.stk}번 이어서 정답`:'맞혔다'):'아쉽다'}</h2>${ok?'':`<p>답은 "${l[5][l[6]]}"이다.</p>`}<p>${l[7]}</p>${l[10]&&nw?`<p class="new">이제 회사 화면의 건강검진에서 ${{per:'값(PER)',pbr:'재산에 견준 값(PBR)',debt:'빚(부채비율)',why:'주가가 움직인 까닭'}[l[10]]}이 보인다.</p>`:''}${srcs(l[8])}${cur?OK():`<div class="row2 gap"><button class="go s" data-a="shut">그만 보기</button>${nx&&nx!==les?`<button class="go" data-a="les:${nx}">다음 과</button>`:'<span></span>'}</div>`}`);if(S.lvup){toast('등급이 올랐다: '+GM.LV[S.lvup]);S.lvup=0}if(cur)cur={t:'done'};paint(1);save()}
// ------------------------------------------------ 마지막 화면
const statKv=()=>`<dl class="kv"><dt>교과서</dt><dd>${GM.right(S)}과</dd><dt>연말 결산 A</dt><dd>${S.yrs.filter(y=>y[1]==='A').length}번</dd><dt>뉴스 읽기</dt><dd>${cnt(S.nq,'맞힘')}</dd><dt>연봉 협상</dt><dd>${cnt(S.nego,'성공')}</dd><dt>도박</dt><dd>${S.gam.n?sg(S.gam.out-S.gam.in):'안 했다'}</dd><dt>훈장</dt><dd>${BADGE.filter(b=>S.bg?.[b[0]]).length}개</dd><dt>가장 크게 줄었을 때</dt><dd>−${(S.mdd*100).toFixed(0)}%</dd></dl>`,yearF=()=>S.mode!=='mix'?'':`<p class="fact"><b>${mixed()?'섞여 있던 진짜 연도':'앞날에 섞여 있던 진짜 연도'}</b>${[...new Set(S.seq.slice(mixed()?1:S.fut+1).map(j=>E.ym(j)[0]))].reduce((a,y,k,l)=>k%2?a:[...a,y+'~'+String(l[k+1]??y+1).slice(2)],[]).join(', ')}</p>`;
function endCard(){if(S.fin){if(!cur)sheet=['end',[]];X3.final();return}if(S.fut&&S.end){cur={t:'last'};X3.CARD.last(cur);return}if(!cur)sheet=['end',[]];const R=ranks(),i=R.findIndex(r=>r[0]==='me'),n=E.net(S),t=E.rivNet(S).t;beep('good');if(S.day){dayEnd(n,t,R,i);return}
const real=n/S.cpl,T=i===0&&n>t*1.6?'재테크왕':i===0?'거북이를 이긴 사람':S.bankrupt?'넘어졌다 일어난 사람':i===1?'꾸준한 저축가':i===2?'월급을 지킨 사람':'경험이 재산인 사람';const L=E.liquid(S),parts=[['예금',cashy(),'--dim'],['투자',L-cashy(),'--up'],['집',E.house(S)+(S.home.k==='jeonse'?S.home.dep:0),'--dn'],['사업',E.bizVal(S),'--gold'],['건물과 땅',S.re?G.RE.eq(S):0,'--act'],['차',S.re?G.RE.carV(S):0,'--line']].filter(p=>p[1]>1),sum=parts.reduce((a,p)=>a+p[1],0)||1,debt=S.cl+S.mrg+(S.mg?S.mg.bal:0);
 show(`<span class="g">${when()}, ${S.age}살. ${mixed()?'서른 해가 지났다':'오늘까지 왔다'}</span><h2>${T}</h2><p class="big">${W(n)}</p><p>시작할 때 돈으로 치면 ${W(real)}이다. 그동안 물가가 ${S.cpl.toFixed(1)}배가 됐다. 월급에서 남겨 넣은 돈은 모두 ${W(S.put)}이었다.</p><div class="cg gap" id="ge" style="height:190px"></div><dl class="kv gap">${R.map((r,k)=>`<dt>${k+1}등 ${r[1]}</dt><dd>${W(r[2])}</dd>`).join('')}</dl><div class="bar gap">${parts.map(p=>`<i style="width:${p[1]/sum*100}%;background:var(${p[2]})"></i>`).join('')}</div><div class="key">${parts.map(p=>`<span style="--c:var(${p[2]})">${p[0]} ${W(p[1])}</span>`).join('')}${debt>1?`<span style="--c:var(--ink)">빚 ${W(debt)}</span>`:''}</div>${statKv()}<p class="fact"><b>이 판에서 볼 것</b>${lesson()}</p>${yearF()}<button class="go gap" data-a="live">${mixed()?'끝까지 이어 살기':'2027년부터 끝까지 이어 살기'}</button><p class="dim gap"><small>노후, 건물과 땅, 증여, 상속까지 간다. 여기서부터는 실제가 아니라 지난 시세를 섞은 앞날이다.</small></p><div class="row2 gap"><button class="go s" data-a="stay">내 사무실 보기</button><button class="go" data-a="title">새 판 시작</button></div>`);race($('#ge'))}
function lesson(){const t=E.rivNet(S).t,n=E.net(S),q=S.nq[1]?S.nq[0]/S.nq[1]:0;if(n<t)return`뉴스를 ${Math.round(q*100)}% 맞혔어도 매달 같은 비율로 산 거북이를 따라잡지 못했다. 맞히는 것보다 빠지지 않고 계속 사는 쪽이 컸다. 다만 거북이의 S&P500이 이 기간에 유난히 좋았던 것도 사실이다. 앞으로도 그렇다는 보장은 없다.`;return`거북이보다 ${W(n-t)} 더 모았다. ${S.nego[0]>3?'협상으로 월급을 키운 것이 큰 몫을 했다. ':''}${S.mdd>.4?'재산이 크게 줄었을 때 버틴 것도 컸다. ':''}같은 선택도 시작한 해가 다르면 결과가 달라진다. 다른 해나 뒤섞기판으로 확인해 볼 만하다.`}
function dayEnd(n,t,R,i){const st=stat(),ys=S.seq.slice(1).map(j=>E.ym(j)[0]);if(!S.scored){S.scored=1;const y=new Date();y.setDate(y.getDate()-1);const yd=y.getFullYear()*1e4+(y.getMonth()+1)*100+y.getDate();if(st.last!==S.day){st.stk=st.last===yd?(st.stk||0)+1:1;st.n=(st.n||0)+1;st.last=S.day}st.win=(st.win||0)+(n>t?1:0);st.sc=Math.round(n/t*100);put(KEY+'s',st);push();save()}
 show(`${n>t?`<b class="stamp">승리</b>`:''}<span class="g">오늘의 도전</span><h2>${n>t?'거북이를 이겼다':'거북이가 앞섰다'}</h2><p class="big">${W(n)}</p><p>실제로는 ${ys[0]}년 1월부터 ${ys.at(-1)}년 12월까지였다. 거북이는 ${W(t)}을 모았다.</p><div class="cg gap" id="ge" style="height:170px"></div>${kv(R.map((r,k)=>[`${k+1}등 ${r[1]}`,W(r[2])]))}<div class="dl"><span>${st.stk}일 이어서 도전</span><span>모두 ${st.n}번, ${st.win||0}번 이김</span></div><p class="fact"><b>이 판에서 볼 것</b>${lesson()}</p><p class="gap">내일은 다른 다섯 해가 나온다.</p><button class="go gap" data-a="title">처음 화면으로</button>`);race($('#ge'))}
const re=()=>{paint(1);save()};
// 예전 자동 저장은 그대로 열되, 외부에서 고른 파일은 새 복사본으로 검사한다.
function playable(s){
 try{
  return !!s&&(s.v===4||s.v===3)&&['mix','real'].includes(s.mode)&&Number.isInteger(s.p)&&s.p>=0&&
   Array.isArray(s.seq)&&s.p<s.seq.length&&Number.isFinite(s.h?.dep)&&Number.isFinite(s.age)&&
   Array.isArray(s.fam?.k)&&Array.isArray(s.hist?.me)&&Array.isArray(s.log)&&!!s.items&&!!s.riv&&!!s.plan&&
   (!s.biz||!!E.BIZ[s.biz.k])&&Number.isFinite(E.net(s))
 }catch(e){return false}
}
function checkFile(doc){
 // 진행 자료에는 동작 코드나 화면 태그가 들어가지 않는다.
 let n=0;
 function visit(v,depth=0,quoted=false){
  if(++n>550000||depth>28)throw Error();
  if(typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&(/[<>`\x00-\x08]/.test(v)||!quoted&&v.includes('"')||v.length>32000))throw Error();
  if(!v||typeof v!=='object')return;
  for(const k of Object.keys(v)){
   if(['__proto__','prototype','constructor'].includes(k)||/[<>"'`]/.test(k))throw Error();
   // 원본 대사와 사건 제목에는 인용 부호가 있다. 기록의 본문은 출력 때도 이스케이프한다.
   if(v===doc&&k==='photos')continue;
   visit(v[k],depth+1,quoted||v===doc.game&&(k==='log'||k==='met')||k==='log'&&doc.game?.lineage?.some(a=>a?.story===v))
  }
 }
 visit(doc);
 const s=doc.game;
 if(doc.kind!=='재테크왕 등대항'||doc.format!==1||!playable(s)||s.day)throw Error();
 if(doc.apx!==APX)throw Error('시세판');
 if(!s.seq.every(j=>Number.isInteger(j)&&j>=0&&j<E.N)||!Number.isInteger(s.seed)||
    !Number.isInteger(s.r)||!Number.isFinite(s.wg)||!(s.wg>0)||!Array.isArray(s.bag)||
    !(s.pend||[]).every(c=>c&&(c.t==='done'||Object.prototype.hasOwnProperty.call(CARD,c.t)))||
    !['rent','own','jeonse'].includes(s.home.k)||s.home.k!=='rent'&&!E.HOUSE[s.home.t]||
    ![...Object.keys(s.h),...Object.keys(s.plan)].every(a=>Object.hasOwnProperty.call(A,a)))throw Error();
 // 제목·선대의 이야기와 기기 사진은 별도 형식으로 검사한다.
 const photos=doc.photos||[];
 if(!Array.isArray(photos)||photos.length>16||s.portPhotos!=null)throw Error();
 for(const row of photos){
  if(!Array.isArray(row)||row.length!==3)throw Error();
  const [p,t,d]=row;
  if(!Number.isInteger(p)||p<0||p>s.p||typeof t!=='string'||t.length>180||/[<>\x00-\x08]/.test(t)||
     typeof d!=='string'||d.length>512*1024||!/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+={0,2}$/i.test(d))throw Error()
 }
 const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
 const list=(o,fn)=>Array.isArray(o)&&o.every(fn);
 const validShop=b=>!b||has(E.BIZ,b.k)&&[b.h,b.scale,b.age,b.put,b.base,b.last].every(Number.isFinite)&&
  (!b.team||b.team.length<=Object.keys(E.teamJobs).length&&list(b.team,m=>has(E.teamJobs,m.job)&&Number.isFinite(m.reserve)))&&
  (!b.stores||b.stores.length<=E.stores.length&&list(b.stores,m=>E.stores.includes(m.site)&&has(E.teamJobs,m.job)))&&
  (!b.peer||[b.peer.months,b.peer.ours,b.peer.h,b.peer.total,b.peer.paid].every(Number.isFinite));
 const LT=G.LATE;
 if(!validShop(s.biz)||s.job&&(!Number.isInteger(s.job.rank)||!E.RANK[s.job.rank])||
    !list(s.hist.me,Number.isFinite)||!list(s.log,Array.isArray)||!list(s.fam.k,Number.isFinite)||
    !Object.values(s.h).every(Number.isFinite)||!Object.values(s.plan).every(Number.isFinite)||
    s.vocation&&!has(LT.careers,s.vocation)||s.cx&&!has(G.RE.CAR,s.cx.k)||
    s.harbor?.collection&&!list(s.harbor.collection,k=>has(G.RE.CAR,k))||
    s.harbor?.marks&&!list(s.harbor.marks,m=>typeof m.id==='string')||
    s.harbor?.paints&&typeof s.harbor.paints!=='object')throw Error();
 for(const a of s.lineage||[]){
  if(!a||!Number.isFinite(a.initial)||a.moving&&!list(a.moving,o=>typeof o.n==='string'&&Number.isFinite(o.v)))throw Error();
  if(a.story&&(![a.story.right,a.story.chapter,a.story.taxes].every(Number.isFinite)||!list(a.story.log,Array.isArray)))throw Error()
 }
 for(const k of s.kd||[]){
  if(!k||!validShop(k.shop)||!Number.isFinite(k.v))throw Error();
  const t=k.school;
  if(t&&(t.path&&!has(LT.careers,t.path)||t.career&&!has(LT.careers,t.career)||
      !list(t.lessons,id=>has(G.GM.L,id))||!list(t.trips,id=>['tower','boat','picnic'].includes(id))))throw Error()
 }
 const x=E.migrate(JSON.parse(JSON.stringify(s)));
 if(!Array.isArray(x.re)||!Array.isArray(x.td)||!x.flow||!x.fw?.d||!x.riv.t||!x.riv.h||!x.riv.m||
    !x.hl||!x.look||!x.hist.t||!x.cr||!x.gam||!x.lv||!x.co||!x.le||!x.later||!x.ev||
    !Number.isFinite(E.takehome(x))||!Number.isFinite(E.living(x))||!Number.isFinite(E.debt(x))||
    x.re.some(r=>!r||!has(G.RE.KIND,r.k)||!Number.isFinite(G.RE.value(x,r)))||
    !Number.isFinite(G.WHO.face(x))||!Number.isFinite(E.net(x)))throw Error();
 return s
}
let incoming=null,pendingSlot=null,returnFocus=null;
const clockLabel=t=>t?new Date(t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'시간 미확인';
const vaultSource=()=>S||load();
function stateLabel(s){
 if(!s)return '비어 있음';
 const m=E.when(s);
 return esc((s.p===0?'첫 출근':m.y+' '+m.m+'월')+' · '+s.age+'살'+(s.lineage?.length?' · '+(s.lineage.length+1)+'대':''))
}
function openChest(title,h){
 if(chest.hidden){
  returnFocus=document.activeElement;stopRun();was=false;PORT.stop();
  chest.hidden=false;app.inert=true;veil.inert=true
 }
 warning.hidden=true;
 chestBody.innerHTML=`<div class="guideHead"><h2 id="chestTitle">${title}</h2><button data-a="closeVault">닫기</button></div>${h}`;
 chestBody.scrollTop=0;chestBody.focus({preventScroll:true})
}
function vault(msg=''){
 incoming=pendingSlot=null;
 if(S&&chest.hidden&&!otherWindow)save(true);
 const s=vaultSource(),day=!!s?.day,allow=s&&!day;
 const last=S?lastGood:s?.at,pics=allow?album(s).length:0;
 const rows=[1,2,3,'prev'].map(i=>{
  const b=fit(get(slotKey(i))),auto=i==='prev';
  return `<div class="chestRow"><div><small>${auto?'이전 판':i+'번'}${b?' · '+clockLabel(b.at):''}</small>
    <b>${stateLabel(b)}</b>${b?' <span>'+W(E.net(b))+'</span>':''}</div>
    ${!auto&&allow?btn('stash:'+i,b?'바꾸기':'보관',false,'s'):''}
    ${b&&!day?btn('recover:'+i,'열기'):''}</div>`
 }).join('');
 openChest('저장 · 화면 설정',`
 ${msg?'<p class="cabMsg" role="status">'+esc(msg)+'</p>':''}
 ${unsaved?`<p class="cabWarn" role="alert">${otherWindow?'다른 창의 판을 보호하려고 자동 저장이 멈췄어요. 지금 판을 따로 보관하고 다시 열어 주세요.':'기기에 저장할 수 없어요. 창을 닫으면 마지막 저장 뒤의 진행이 사라질 수 있어요.'}</p>`:''}
 <div class="safeLine"><small>${day?'오늘의 도전':'이어하기'} · ${s&&last?'마지막 저장 '+clockLabel(last):'이 기기'}</small>
 <b>${stateLabel(s)}</b>${s?W(E.net(s)):''}${pics?' · 사진 '+pics+'장':''}</div>
 ${s&&looseAlbum?.id===s.seed?'<p class="cabWarn">사진을 기기에 모두 저장하지 못했어요. 지금 파일로 보관해 주세요.</p>':''}
 <div class="row2 gap">${btn('writeNow','지금 저장',!S||otherWindow)}${btn('fileOut','파일로 보관',!allow,'s')}</div>
 ${day?note('오늘의 도전은 정해진 날에만 이어 하며 일반 판과 따로 저장합니다.'):`
 <h3>판 보관함</h3>${rows}${btn('fileIn','파일에서 불러오기',false,'s gap')}
 ${note('판을 바꾸기 전에 지금 판을 ‘이전 판’에 한 번 보관합니다. 다른 기기에서는 같은 시세판에서 내 파일을 불러오세요. 사진첩과 가족 기록도 함께 담습니다. 브라우저 자료를 지우면 기기에 보관한 판이 사라집니다.')}`}
 <h3>화면 설정</h3>${btn('screenSwap',PORT.enabled?'가벼운 사무실로 열기':'입체 항구로 다시 열기',unsaved,'s')}
 ${note('화면을 바꾸면 첫 화면이 열립니다. 같은 브라우저에서 이어 하세요. 입체 화면을 지원하지 않으면 사무실로 열립니다.')}
 ${S&&!unsaved?btn('toCover','첫 화면으로',0,'s gap'):''}`)
}
function recovery(s,label,photos){
 if(!playable(s)||s.day||S?.day){vault('읽을 수 있는 일반 판이 없습니다.');return}
 incoming={s,photos};
 const old=vaultSource();
 openChest('판 불러오기',`<p>${label}에서 이 판을 이어 합니다.</p>
 <h3>${stateLabel(s)}</h3>
 ${kv([['재산',W(E.net(s))],['통장',W(s.h.dep)],['자녀',s.fam.k.length+'명'],photos?.length&&['사진첩',photos.length+'장'],['저장 시각',clockLabel(s.at)]])}
 ${note(old?'지금 판을 ‘이전 판’에 보관하고 이어하기를 바꿉니다. 예전 ‘이전 판’은 바뀝니다.':'이 기기에서 이 판을 이어 합니다.')}
 ${btn('applyGame','이 판으로 이어하기',otherWindow,'gap')}${btn('vault','취소',false,'s gap')}`)
}
const VAULT={
 vault:()=>vault(),
 closeVault(){
  incoming=pendingSlot=null;chest.hidden=true;app.inert=!veil.hidden;veil.inert=false;warning.hidden=!unsaved;
  chestBody.replaceChildren();returnFocus?.focus({preventScroll:true});
  if(S&&!app.classList.contains('start'))paint(1)
 },
 writeNow(){if(S)vault(save(true)?'이 기기에 저장했습니다.':'저장 공간과 브라우저 설정을 확인해 주세요.')},
 stash(i){
  if(!['1','2','3'].includes(i)||!vaultSource()||vaultSource().day)return;
  pendingSlot=i;const prior=fit(get(slotKey(i)));
  if(!prior){VAULT.stashOK();return}
  openChest(i+'번 판 바꾸기',`<h3>${stateLabel(prior)}</h3><p>이 자리에 있던 판이 사라집니다. 지금 판으로 바꿀까요?</p>
    ${btn('stashOK','지금 판으로 바꾸기',false,'gap')}${btn('vault','취소',false,'s gap')}`)
 },
 stashOK(){
  if(!pendingSlot)return;
  const ok=stashCopy(pendingSlot,vaultSource());vault(ok?pendingSlot+'번에 따로 보관했습니다.':'공간이 모자랍니다. 파일로 보관해 주세요.')
 },
 recover(i){
  if(!['1','2','3','prev'].includes(i))return;
  const {portPhotos,...s}=get(slotKey(i))||{};
  recovery(fit(s),i==='prev'?'이전 판':i+'번 보관함',portPhotos)
 },
 applyGame(){
  if(!incoming||otherWindow)return;
  const {s:x,photos}=incoming,old=vaultSource(),prev=get(slotKey('prev'));
  x.at=Date.now();
  const undo=()=>{if(!old)return;try{if(prev)put(slotKey('prev'),prev);else localStorage.removeItem(slotKey('prev'))}catch{}};
  if(old&&!stashCopy('prev',old)){vault('이전 판을 보관할 공간이 부족해요. 파일로 먼저 보관해 주세요.');return}
  if(!put(KEY,x)){undo();vault('공간이 부족합니다. 지금 판을 그대로 둡니다.');return}
  stopRun();cur=sheet=null;Q=[];modal(false);film='';card.textContent='';sp=1;was=false;
  chest.hidden=true;chestBody.replaceChildren();app.inert=veil.inert=false;incoming=null;
  try{
   resume(x);save(1);
   if(photos&&!keepAlbum(S,photos))vault('판을 불러왔지만 사진을 저장할 공간이 부족합니다. 파일로 보관해 주세요.');
   else toast('저장한 판을 불러왔어요.',true)
  }catch(e){
   undo();
   if(old){put(KEY,old);resume(JSON.parse(JSON.stringify(old)))}else{try{localStorage.removeItem(KEY)}catch{}home()}
   vault('진행 자료를 읽지 못했습니다. 기존 판을 유지합니다.')
  }
 },
 fileOut(){
  const s=vaultSource();if(!s||s.day)return;
  const doc={kind:'재테크왕 등대항',format:1,apx:APX,game:withStories(s),photos:album(s)};
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'}));
  a.href=url;a.download='재테크왕_'+(APX?'어림':'본편')+'_'+s.age+'살_'+Date.now()+'.json';a.hidden=true;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  vault('저장한 파일을 확인해 주세요. 아이폰에서는 공유 메뉴의 ‘파일에 저장’을 쓸 수 있어요.')
 },
 fileIn(){const e=$('#restoreFile');e.value='';e.click()},
 screenSwap(){if(S&&!save(1)){vault();return}const u=new URL(location.href);u.searchParams.set('lite',PORT.enabled?1:0);location.assign(u.href)},
 toCover(){if(!save(1)){vault();return}VAULT.closeVault();home()}
};
$('#restoreFile').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f||chest.hidden)return;
 try{
  if(f.size>8*1024*1024)throw Error();
  const doc=JSON.parse(await f.text()),s=checkFile(doc);
  if(!chest.hidden)recovery(s,'내 파일',doc.photos)
 }catch(error){
  if(!chest.hidden)vault(error.message==='시세판'?'시세판이 다릅니다. 보관할 때 쓴 판에서 열어 주세요.':'재테크왕 보관 파일을 읽을 수 없어요. 지금 판은 그대로입니다.')
 }
});
const ACT={...PORTACT,...VAULT,...BOOK,
 heir:heirChoice,inheritGame:startHeir,heirCancel(){if(S?.fin)X3.final()},
 setup(k){configuring=k==='1';home(1)},about(k){aboutOpen=k==='1';home(1)},
 desk(){dismissTip();PORT.desk()},zoom(){dismissTip();PORT.zoom()},visit(id){dismissTip();PORT.visit(id)},walk(id){PORT.visit(id)},cancelWalk(){PORT.stop()},
 play(){if(pg.at(-1)?.[0]==='ledger'){was=false;back(1)}if(S.end){endCard();return}play(!run)},spd(){sp={1:2,2:4,4:1}[sp];paint();if(!run)toast(`${sp}배로 바꿨다. 재생을 누르면 흐른다`,true)},go(n,...a){beep('tap');if(pg.length&&pg.at(-1)[0]===n&&pg.at(-1)[1].join()===a.join())return;res=null;ask=null;if(revisit(n,a))return;if(S.day&&['district','cabin','suites','firm','kin','ending','tutor','repeat','motors'].includes(n))return;if(n==='hv')hs=null;if(n==='debt')ln=null;go(n,...a)},back(){beep('tap');back()},near(){const on=ST.near();if(on)play(false)},shut(){beep('tap');close()},next(){beep('tap');next()},skip(k){S.sk2[k]=S.p;paint(1)},les(id){lesCard(id)},ans(i){lesEnd(+i)},ylo(id){Q.unshift(cur);cur={t:'learn',id};lesCard(id)},
 aim(k){S.aim=k;S.log.push([S.p,'내년 다짐',GM.AIM[k][0]]);toast('다짐: '+GM.AIM[k][0]);next()},gift(k,n){if(!S.bag.includes(n))S.bag.push(n);const I=S.items;if(DECO[k].many){if(!I.props.includes(n))I.props.push(n)}else I[k]=n;ST.set(S,1);beep('pay');next()},remat(){const x=BK.open(S,cur.a+cur.i,12);toast('정기예금에 '+W(x)+'을 맡겼다');next()},
 cma(){S.acct=1;beep('stamp');toast('CMA로 옮겼다');re()},tdp(v){tdv.p=+v;re()},tdn(v){tdv.n=+v;re()},svp(v){svv.p=+v;re()},svn(v){svv.n=+v;re()},stop(){beep('tap');stopRun();cur=null;close();toast('멈췄다. 재생을 누르면 다시 흐른다',true)},hold(){beep('tap');if(cur&&cur.t!=='done')Q.unshift(cur);stopRun();close();toast(Q.length?'멈췄다. 재생을 누르면 보던 카드부터 나온다':'멈췄다. 재생을 누르면 다시 흐른다',true)},hq(v){S.hq=+v;re()},...ACT2,...X3.ACT,tdgo(){const x=BK.open(S,S.h.dep*tdv.p/100,tdv.n);beep('stamp');toast(W(x)+'을 맡겼다');back()},svgo(){BK.save(S,Math.max(1,Math.round(S.flow.sv*svv.p/100)),svv.n);S.fw.d.sv=1;beep('stamp');toast('다음 달부터 붓는다');back()},brk(k){const x=BK.brk(S,k==='sv'?k:+k);beep('pay');toast('깨고 '+W(x)+'을 받았다');re()},
 lnn(v){ln.n=+v;re()},lnk(v){ln.k=v;re()},lngo(){const x=E.credit(S,ln.x);S.clk={k:ln.k,n:ln.n};S.clcr=S.cr;S.clp=S.p;S.log.push([S.p,'은행','신용대출 '+E.won(x)]);beep('stamp');toast(W(x)+'을 빌렸다');ln=null;re()},askcut(){const r=BK.askCut(S);beep(r.ok?'good':'bad');toast(r.ok?`금리를 ${r.x.toFixed(1)}%p 내려 줬다`:'이번에는 받아들여지지 않았다. 점수가 오르거나 승진하면 다시 물어본다');re()},
 cs(k){cs=k;paint(1);pane.scrollTop=0},ht(i){ht=['sm','md','sl'][i];re()},why(k){S.fw.d.why=1;CO.why(S,ask,k);ask=null;toast('적어 뒀다: '+CO.WHY[k]);re()},rk(v){hs.rk=+v;re()},reg(){const l=BK.listings(S,hs.k,hs.t).a[hs.i];l.see=1;S.fw.d.reg=1;S.h.dep=Math.max(0,S.h.dep-.07);beep('page');re()},
 stay(){sheet=null;cur=null;stopRun();close();if(S.end&&PORT.outside)PORT.desk()},title(){if(!save(1)){vault();return}home()},sound(){snd=!snd;paint(1)},
 guess(g){const q=NQ[cur.i];g=+g;S.qp={i:cur.i,due:S.p+q.h,g};const a=can(q.ask),v=a&&(S.h[a]||0),d=S.h.dep,o=[];if(a&&E.open(S,a)){if(g>0&&d>5)o.push([`buy2:${a}:50`,`예금 절반으로 ${A[a].n} 사기`,W(d/2)]);if(g<0&&v>1)o.push([`sell2:${a}:50`,`가진 ${A[a].n} 절반 팔기`,W(v/2)],[`sell2:${a}:100`,`${A[a].n} 전부 팔기`,W(v)])}if(!o.length){toast(`답은 ${q.h}달 뒤에 나온다`);next();return}beep('tap');show(`${mast(q,when())}<h2>${g>0?'오른다':'내린다'}에 걸었다</h2><p class="bd">말로만 맞힐 수도 있고 진짜 돈을 움직일 수도 있다. 답은 ${q.h}달 뒤에 나온다.</p><div class="op">${o.map(x=>`<button data-a="${x[0]}" style="background:#dcd9cf;color:#1b1a18;font-family:var(--b)"><b>${x[1]}</b><small style="color:#55524b">${x[2]}</small></button>`).join('')}</div><button class="go gap" data-a="next">돈은 그대로 둔다</button>`,'np');cur={t:'done'}},
 buy2(a,p){const x=E.buy(S,a,S.h.dep*p/100);toast(`${A[a].n} ${W(x)} 샀다`);beep('pay');S.log.push([S.p,'뉴스를 보고',`${A[a].n} ${E.won(x)} 삼`]);next()},sell2(a,p){const x=E.sell(S,a,(S.h[a]||0)*p/100);toast(`${jo(A[a].n,'을','를')} 팔아 ${W(x)}을 받았다`);beep('pay');S.log.push([S.p,'뉴스를 보고',`${A[a].n} ${E.won(x)} 팖`]);next()},
 pick(i){const c=cur,v=G.LIFE.view(S,c),r=G.LIFE.run(S,c,+i),scene=lifeScene(c,i),gw=grew();if(scene==='wedding'||scene==='nursery')stampVisit(scene);if(gw)Q.unshift({t:'look',a:gw});beep(r.p==null?'tap':r.ok?'good':'bad');show(`${v.who&&!scene?hero(v.who,`<span class="g">${v.g}</span><h2>${esc(v.o[i].l)}</h2>`):`<span class="g">${v.g}</span><h2>${esc(v.o[i].l)}</h2>`}<p>${esc(r.t)}</p>${dl(r.d)}${r.broke?`<p class="warn">갚을 돈을 구하지 못해 파산했다. 빚은 지워졌고 다섯 해 동안 돈을 빌릴 수 없다.</p>`:''}${v.fact?fact(v.fact):''}${(s=>s&&S.le[s]==null?`<button class="go s gap" data-a="les:${s}">교과서에서 보기: ${GM.L[s][1]}</button>`:'')(GM.STUDY[G.LIFE.L[c.id].study])}${OK()}`,'',scene);paint(1);cur={t:'done'};save()},
 ask(a){cur.ask=+a;again()},arg(a){cur.arg=a;again()},
 nego(k){const o=cur.o,b0=E.grade(S)/(1+o.g),done=(t,h)=>{const r=E.negoEnd(S,o.r0,cur.r||0);S.log.push([S.p,'연봉 협상',t]);show(`<span class="g">1월, 연봉 협상</span><h2>${t}</h2><p>${h}</p><p class="big">${W(E.grade(S))}</p><p>작년 세전 월급 ${W(b0)}에서 ${(x=>Math.abs(x)<.0005?'그대로다':(Math.abs(x)*100).toFixed(1)+'% '+(x>0?'올랐다':'깎였다'))(E.grade(S)/b0-1)}.</p>${OK()}${cur.r>0?'<b class="stamp">합의</b>':''}`);beep(cur.r>0?'good':'tap');if(cur.r>0)setTimeout(()=>beep('stamp'),120);cur={t:'done'};paint(1);save()};
  if(k==='take'){cur.r=0;return done('그냥 받았다','부장이 도장을 찍었다. 3분 만에 끝났다.')}
  if(k==='half')return done('절반에서 만났다','서로 조금씩 물러섰다.');
  const z=E.negoTry(S,cur.ask,cur.arg,k==='push');cur.r=z.r;
  if(z.k==='win')return done(`${cur.ask}%를 더 받았다`,{result:'정리해 간 한 장짜리 종이를 부장이 끝까지 읽었다.',offer:S.offer?'"그 회사가 그렇게까지 준다고?" 부장이 전화를 한 통 하고 돌아왔다.':'부장이 한참 쳐다보더니 고개를 끄덕였다. 식은땀이 났다.',avg:'월급표를 본 부장이 인사팀에 전화를 걸었다.',plead:'"진작 말하지." 뜻밖에 부장이 서랍에서 다른 서류를 꺼냈다.'}[cur.arg]);
  if(z.k==='half'){cur.h=z.r;negoHalf(cur);save();return}
  done('안 된다고 한다',cur.arg==='offer'&&!S.offer?'"어느 회사인지 말해 보게." 대답을 못 했다. 소문이 하루 만에 돌았다.':'부장이 시계를 봤다. 다음 사람이 문밖에서 기다리고 있다.')},
 godeco(){S.goDeco=1;next()},auto(a,p){const P=S.plan;let need=+p-(P[a]||0);P.dep=P.dep||0;const t=Math.min(P.dep,need);P.dep-=t;need-=t;for(const k in P)if(need>0&&k!==a&&k!=='dep'){const q=Math.min(P[k],need);P[k]-=q;need-=q}P[a]=+p-Math.max(0,need);toast(`월급날마다 ${A[a].n} ${P[a]}%`);next()},
 pl(a,d){const P=S.plan;S.fw.d.plan=1;P[a]=E.clamp((P[a]||0)+ +d,0,100);if(!P[a])delete P[a];re();beep('tap')},buy(a,p){const h0=S.h[a]||0,x=E.buy(S,a,S.h.dep*p/100);if(x<1)return;if(co(a)&&h0<1)CO.first(S,a);beep('pay');toast(`${A[a].n} ${W(x)} 샀다`);if(co(a)&&!S.why[a])ask=a;re()},
 sell(a,p){const v=S.h[a]||0,c=S.cst[a]||v,g=E.sell(S,a,v*p/100);beep('pay');if(+p<100||!co(a)){toast(`팔아서 ${W(g)}을 받았다`);re();return}const y=S.why[a],r=CO.read(S,A[a].co),k=v/c-1;CO.jr(S,a,k);ask=null;S.log.push([S.p,A[a].n,`전부 팔아 ${pc(k,0)}`]);const eg=y&&y.e>0?r.eps/y.e-1:null;sheet=['rv',[]];beep(k>0?'good':'bad');show(`<span class="g">되돌아보기</span><h2>${A[a].n}, ${pc(k,0)}</h2><p>${W(c)}을 넣어 ${W(g)}을 받았다.</p>${y?`${kv([['산 이유',CO.WHY[y.k]],['들고 있던 때',S.p===y.p?'같은 달에 팔았다':S.p-y.p<12?S.p-y.p+'달':Math.floor((S.p-y.p)/12)+'년 '+(S.p-y.p)%12+'달'],['그동안 주가',pc(r.pr/y.pr-1,0),ud(r.pr-y.pr)],['그동안 한 해 이익',eg==null?'적자에서 시작':r.eps<=0?'적자가 됐다':pc(eg,0),eg==null?'':ud(eg)]])}<p class="fact"><b>맞았나</b>${S.p-y.p<3?'석 달이 안 지나 새 실적이 나오지 않았다. 맞았는지 아직 알 수 없다. 사고팔 때마다 비용만 나간다.':{grow:eg>0?'생각대로 이익이 늘었다. '+(k>0?'주가도 따라왔다.':'그런데 주가는 따라오지 않았다. 산 값이 이미 비쌌거나 시장이 나빴다.'):'이익이 늘 것이라 봤지만 그러지 않았다. 이유가 사라지면 파는 것이 맞다.',val:k>0?'싼 값이 제자리를 찾았다.':eg<0?'싼 데는 이유가 있었다. 이익이 줄고 있었다.':'아직 제 값을 못 받았다. 싼 주식은 오래 싸기도 하다.',div:'배당은 이익에서 나온다. '+(eg<0?'이익이 줄어 배당도 줄었다.':'이익이 버텨 배당도 버텼다.'),hot:k>0?'이번에는 먹혔다. 많이 오른 것을 쫓는 방법은 되는 때보다 안 되는 때가 많다.':'많이 오른 뒤에 샀고 그 뒤로 빠졌다. 꼭대기는 지나고 나서야 보인다.',feel:'이유 없이 샀으니 배울 것도 적다. 다음에는 한 줄이라도 이유를 적어 본다.'}[y.k]}</p>`:''}<button class="go gap" data-a="shut">알겠다</button>`);paint(1)},
 cred(p){p=+p;p>0?E.credit(S,Math.max(0,E.credLimit(S)-S.cl)*p/100):E.credit(S,S.cl*p/100);re()},mrg(p){p=+p;p>0?E.margin(S,Math.max(0,E.stock(S)-2*S.mrg)*p/100):E.margin(S,-S.mrg);re()},
 lotto(n){const r=E.lotto(S,+n);if(!r){toast('돈이 모자란다');return}beep(r.win>r.c?'good':'bad');res={k:'l',...r};re()},wheel(p){const r=E.wheel(S,S.h.dep*p/100);if(!r)return;beep(r.red?'good':'bad');res={k:'w',...r};re()},
 fix(v){hs.fix=+v;re()},hins(v){hs.ins=+v;re()},cut(v){hs.cut=+v;re()},
 sign(full){const q=calc(),{k,t}=hs,o=q.o,base=q.price,ok=full||E.rnd(S)<E.haggleP(S,hs.cut),cut=full?0:hs.cut;sheet=['sign',[]];if(!ok){beep('bad');show(`<span class="g">부동산</span><h2>"그 값에는 못 ${o?'팔아요':'드려요'}"</h2><p>집주인이 전화를 끊었다. 부르는 값이라면 다시 이야기해 보겠다고 한다.</p><div class="row2 gap"><button class="go s" data-a="shut">돌아선다</button><button class="go" data-a="sign:1">부르는 값에 한다</button></div>`);return}
  const price=Math.round(base*(1-cut/100)),r=E.contract(S,{k,t,price,l:q.l,rk:hs.rk?'pr':'eq',loan:Math.min(hs.loan,price),fix:!!hs.fix,ins:!!hs.ins}),lost=S.lost||0;S.lost=0;if(!r){toast('돈이 모자라 계약이 깨졌다');close();return}if(hs.ins)E.cash(S,-price*.003);const seen=q.l.see;pg=pg.slice(0,1);mode();beep('stamp');S.log.push([S.p,E.HOUSE[t].n,(o?'샀다 ':'전세 ')+E.won(price)]);show(`${hpic(hkey())}<b class="stamp">계약</b><span class="g">부동산</span><h2>${o?'내 집이 생겼다':'전세 계약을 했다'}</h2><p class="big">${W(price)}</p><p>${cut?`부르는 값에서 ${W(base-price)}을 깎았다. `:''}${lost?`살던 집 전세금 가운데 ${W(lost)}을 끝내 못 받았다. `:''}${hs.loan?`${W(hs.loan)}을 빌렸다. `:''}${o?'이제 집값이 오르면 내 것이고, 내리면 그것도 내 것이다.':hs.ins?'보증보험이 있어 전세금을 떼여도 돌려받을 수 있다.':seen?'집값이 크게 빠지지 않는지 가끔 살펴야 한다.':'등기부를 안 봤으니 집주인 빚이 얼마인지 모른 채 들어간다.'}</p><button class="go gap" data-a="shut">짐을 푼다</button>`);paint(1)},
 moveout(){E.moveOut(S);const x=S.lost||0;S.lost=0;S.log.push([S.p,'집','월세로 옮겼다'+(x?', 전세금 '+E.won(x)+' 떼임':'')]);if(x){beep('bad');toast('집주인이 돈이 없다. 전세금 '+W(x)+'을 못 받았다')}back()},repay(p){const x=Math.min(S.mg.bal,S.h.dep*p/100);S.h.dep-=x;S.mg.bal-=x;if(S.mg.bal<1){S.mg=null;toast('집 대출을 다 갚았다');beep('good')}re()},
 work(v){S.work=+v;paint(1)},style(v){S.style=+v;paint(1)},ins(){S.ins=S.ins?0:1;paint(1)},
 found(k){sheet=['found',[]];pg=pg.slice(0,1);mode();S.wasRank=S.job.rank;S.wasMult=S.job.mult;const c=E.startBiz(S,k);S.log.push([S.p,'사표','내고 '+E.BIZ[k].n+' 차림']);beep('stamp');const gw=grew();show(`<b class="stamp">개업</b><span class="g">첫날</span><h2>${E.BIZ[k].n}, 대표는 나</h2>${gw?cmp(gw):''}<p>${W(c)}이 들었다. 이제 월급날은 내가 만드는 날이다. 첫 화면의 '일'을 누르면 가게 형편이 나온다.</p><button class="go gap" data-a="shut">문을 연다</button>`);if(S.broke){S.broke=0}paint(1)},
 bizput(){const why=E.firmBlock(S,'put');if(why){toast(why);return}if(E.fundFirm(S,'put')){beep('pay');save();paint(1)}},fold(){S.wasMult=S.biz.base;E.closeBiz(S,.35);S.log.push([S.p,'사업','접었다']);pg=[];mode();sheet=null;Q.unshift({t:'life',id:'afterjob'});next()},
 cat(k){cat=k;paint(1)},room(r){S.room=+r;paint(1)},deco(n){const c=DECO[cat],x=c.i.find(i=>i[0]===n),I=S.items;if(!S.bag.includes(n)){const p=Math.max(1,E.w(S,x[2]));if(S.h.dep<p)return;S.h.dep-=p;S.bag.push(n);E.mind(S,Math.min(9,2+x[2]*60));beep('pay')}else beep('tap');if(c.many)I.props=I.props.includes(n)?I.props.filter(y=>y!==n):[...I.props,n];else I[cat]=I[cat]===n&&!c.must?'':n;ST.set(S,1);paint(1);save()},
 yr(y){opt.year=+y;opt.mode='real';home(1)},mix(){opt.mode='mix';home(1)},pace(v){opt.fast=!+v;home(1)},begin(){begin()},day(){const s=dayGame();if(s)resume(s);else begin(1)},cont(x){const s=load();if(!s)return;resume(s);if(x&&S.end&&!S.fut)X3.ACT.live()},plan0(k){S.plan=k==='ks'?{ks:30,dep:70}:k==='sp'?{sp:50,dep:50}:{dep:100};if(k==='sv'){BK.save(S,sv0(),12);S.fw.d.sv=1}S.fw.d.plan=1;G.THEN.add(S,{k:'first',c:k,q:{},sp:E.open(S,'sp')?1:0});run=true;app.classList.add('run');next()},sex(g){opt.g=g;home(1)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||app.inert&&app.contains(b)||!chest.hidden&&!chest.contains(b))return;const[k,...a]=b.dataset.a.split(':');if(ACT[k])ACT[k](...a)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='lx'){ln.x=+t.value;t.previousElementSibling.lastChild.textContent=W(ln.x);return}if(t.id!=='hl')return;hs.loan=+t.value;const q=calc();$('#hx').textContent=W(hs.loan);$('#hn').textContent=W(q.need);$('#hm').textContent=W(q.m);$('#hp').textContent=q.p+'%'});
document.addEventListener('change',e=>{if(e.target.id==='hl'||e.target.id==='lx')paint(1)});
pane.addEventListener('pointerdown',()=>held=1);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>setTimeout(()=>held=0,80));
addEventListener('keydown',e=>{if(!chest.hidden){if(e.key==='Escape')VAULT.closeVault();return}if(app.classList.contains('start')&&e.key==='Escape'&&(aboutOpen||configuring)){if(aboutOpen)ACT.about('0');else ACT.setup('0');return}if(!S||app.classList.contains('start'))return;if(e.key==='Escape'){if(cur&&!vt.hidden&&!veil.hidden)ACT.hold();else if(sheet&&card.querySelector('.x'))close();else if(!cur&&!sheet&&pg.length)back()}if(e.code==='Space'&&!busy()&&!/BUTTON|INPUT|SUMMARY|A/.test(document.activeElement.tagName)){e.preventDefault();ACT.play()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save(1);if(run)play(false)}});addEventListener('resize',()=>{clearTimeout(last);last=setTimeout(()=>S&&!app.classList.contains('start')&&paint(1),150)});new MutationObserver(()=>S&&paint(1)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
// ------------------------------------------------ 시작
const YEARS=[[1988,'올림픽의 해. 정기예금 이자가 연 10%이고 S&P500은 아직 살 수 없다. 38년 뒤, 그리고 그다음까지 간다.'],[1997,'외환위기가 열 달 앞으로 왔다. 첫 월급부터 흔들린다.'],[2008,'금융위기 한복판에 입사했다. 곧 스마트폰이 나온다.'],[2020,'코로나, 코인, 인공지능. 여섯 해를 살고 나서 앞날로 이어 간다.']];
const SHOW={room:G.LAY[3]?3:1,items:{wall:'w1',floor:'f4',desk:'desk4',chair:'chair4',store:'store4',art:'art2',plant:'plant4',lamp:'lamp3',rug:'rug2',corner:'corner3',props:['p_gold','p_turtle']}};
let configuring=false,aboutOpen=false;
const crest=`<svg class="crown" viewBox="0 0 244 39" aria-hidden="true">
 <path d="M1 24h82l8 4 9-4M144 24l9 4 8-4h82M43 21l36-2 9 2M156 21l9-2 36 2" fill="none" stroke="currentColor"/>
 <path d="m103 11 12 7 7-14 7 14 12-7-6 18h-26zM109 31h26v3h-26zM81 24l6-4 6 4-6 4zm70 0 6-4 6 4-6 4z" fill="currentColor"/>
 <circle cx="122" cy="4" r="3" fill="currentColor"/><circle cx="103" cy="11" r="2.6" fill="currentColor"/><circle cx="141" cy="11" r="2.6" fill="currentColor"/>
 <path d="m122 15 4 6-4 5-4-5z" fill="#146462"/></svg>`;
function home(keep){
 dismissTip();play(false);cur=null;sheet=null;Q=[];pg=[];modal(false);app.className='start';
 const s=load();
 if(!keep){
  configuring=false;aboutOpen=false;
  if(!PORT.enabled){
   const d=E.newGame({year:2020,seed:3});for(let i=0;i<24;i++)E.step(d);
   Object.assign(d,JSON.parse(JSON.stringify(SHOW)));d.k1=.03;d.k6=.1;d.work=1;d.p=22;
   S=d;ST.scene('');ST.set(d);ST.weather(d,1);ST.screen(d);ST.pan(.42)
  }
  S=null
 }
 const resume=s&&!configuring;
 PORT.title(resume?s.g:opt.g,resume?WHO.face(s):0);
 const H=$('#home'),q=stat(),dg=dayGame();
 const ds=dg&&dg.end?`오늘은 마쳤다. ${q.stk||1}일 이어서 도전하는 중. 내일 새 문제가 나온다`:(dg?'하던 도전을 잇는다. ':'숨겨진 '+(APX?'':'실제 ')+'다섯 해에서 거북이를 이겨라. 5분쯤. ')+(q.stk&& !dg?`지금까지 ${q.n}번 도전`:'');
 const month=s?E.when(s):null;
 const options=YEARS.map(([y,t])=>`<button class="${opt.mode==='real'&&opt.year===y?'on':''}" aria-pressed="${opt.mode==='real'&&opt.year===y}" data-a="yr:${y}">${y}</button>`).join('');
 const desc=opt.mode==='mix'?'두 해씩 섞은 서른 해. 위기가 언제 올지 모른다.':YEARS.find(([y])=>y===opt.year)[1];
 const choose=`<div class="arrival">
 <div class="yr" role="group" aria-label="입사 연도">${options}<button class="mix ${opt.mode==='mix'?'on':''}" aria-pressed="${opt.mode==='mix'}" data-a="mix">뒤섞기</button></div>
 <p class="whenStart">${desc}</p>
 <div class="choose">${PX.me.m&&PX.me.f?`<div class="who2" role="group" aria-label="주인공">${['m','f'].map(g=>`<button class="${opt.g===g?'on':''}" aria-pressed="${opt.g===g}" data-a="sex:${g}">${img('me_'+g+'0','')}<b>${g==='m'?'남자':'여자'}</b></button>`).join('')}</div>`:''}
 ${seg('pace',opt.fast?0:1,[['빠르게'],['자세히']])}</div>
 ${s?'<p class="replace">첫 출근을 누르면 지금 판을 이전 판에 보관하고 새로 시작합니다.</p>':''}
 </div>`;
 const continueText=s&&s.end?(s.fut?'지난 판 결산 보기':'끝까지 이어 살기'):s&&!portSave()?'옛 판 이어하기':'이어하기';
 H.innerHTML=`<div class="in">
 <div class="brand">${crest}<h1>재테크왕</h1><p><i></i>등대항 이야기<i></i></p></div>
 <div class="launch${resume?' saved':''}">
 ${resume?`<div class="saveLine">${img('me_'+(s.g==='f'?'f':'m')+WHO.face(s),'','내 모습')}<div><small>${s.p===0?(s.mode==='real'?s.y0+'년 입사':'첫 출근'):month.y+' '+month.m+'월'} · ${s.age}살${s.lineage?.length?' · '+(s.lineage.length+1)+'대':''}</small><b>${W(E.net(s))}</b></div><button data-a="setup:1">새 판</button></div>`:choose}
 <div class="launchRow">
 ${resume?`<button class="go embark" data-a="cont${s.end?':'+(s.fut?'':1):''}">${continueText}</button>`:'<button class="go embark" data-a="begin">첫 출근</button>'}
 ${s&&configuring?'<button class="today" data-a="setup:0">취소</button>':`<button class="today" data-a="day" title="${ds}">${ic(25,'s')}<b>${dg&&!dg.end?'도전 잇기':'오늘의 도전'}</b></button>`}
 </div><div class="titleLinks"><button class="guideLink" data-a="vault">저장 · 화면 설정</button><button class="guideLink" data-a="about:1">게임 안내 · 어림 시세와 출처</button></div>
 </div></div>
 ${aboutOpen?`<section class="guidePage" role="dialog" aria-label="게임 안내"><div class="guideHead"><h2>게임 안내</h2><button data-a="about:0">닫기</button></div>
 <p>스물여섯 살, 첫 월급을 받는다. ${APX?'실제를 본뜬 시세':'실제 시세'}와 실제 뉴스 속에서 은행, 주식, 집, 빚을 하나씩 배운다. 2026년을 지나 건물을 사고 세금을 내며 물려주는 날까지 살 수 있다.</p>
 ${PORT.enabled?'<h3>등대항을 걷는 법</h3><p>가상의 항구 마을이다. 간판을 누르면 해당 건물로 걸어간다. 바닥을 누르거나 왼쪽 손잡이와 방향키로 걸을 수 있다. 화면을 옆으로 밀면 주위를 둘러본다.</p><p>아래 단추로 바로 들어가도 된다. 전체 메뉴에서 월급 관리, 건물과 땅, 자동차, 세금, 상속까지 볼 수 있다. 사무실에서 물건을 꾸미고 모니터의 시세를 살펴본다.</p><h3>창구와 거리</h3><p>건물 안에서 직원에게 묻거나 바로 일을 볼 수 있다. 전세를 얻거나 집을 사면 집이 달라진다. 사업을 하면 일터에 간판이 걸리고, 가게가 커지면 건물도 자란다.</p><h3>나들이와 운전</h3><p>나들이에서 배를 타고 등대섬을 보거나 바닷가에서 데이트를 즐긴다. 해당 시기가 되면 결혼과 자녀 이야기를 꺼낼 수 있다. 나들이와 시승 중에는 시간이 멈춘다. 가족 이야기에서 고른 결정은 실제 판에 반영된다.</p><p>내 차고에서 깃발 모으기는 방향과 감속으로 달린다. 자유 주행은 가속을 꾹 누르고 방향을 잡는다. 해안도로를 완주하면 차고에 모형이 남는다.</p>':'<p>이 기기에서는 사무실 화면으로 플레이합니다. 모든 금융 메뉴와 저장 기능은 그대로 쓸 수 있습니다.</p>'}
 <h3>등대항 수첩</h3><p>첫 출근 뒤 수첩을 열어 집을 꾸미고 임대 건물을 둘러보자. 창업한 뒤에는 직원을 뽑고 지점을 열 수 있다. 맞은편 가게와 우리 가게의 손익 차이도 확인해 보자.</p>
 <p>‘다른 투자’에서는 지나온 달을 골라 두 투자 결과를 비교한다. 집과 건물에서는 같은 집에 전세로 살 때와 샀을 때를 비교한다. 비교 중에는 돈과 시간이 그대로다.</p>
 <h3>우리 가족의 다음 세대</h3><p>자녀와 교과서 문제를 풀고 여행하며 진로를 찾아 주자. 자녀의 꿈은 다음 판에서 이룰 수 있는 목표가 된다.</p>
 <p>상속 결산에서 자녀를 고르면 스물여섯 살의 가상 뒤섞기판을 연다. 세후 몫과 증여 잔액은 새 판의 임금 수준으로 환산한다. 가게나 임대 건물을 고르면 빚과 보증금도 이어받고, 나머지만 통장에 들어간다.</p>
 <h3>옛 판 이어하기</h3><p>같은 브라우저에 기존 재테크왕의 저장만 있으면 등대항에서도 이어 할 수 있다. 기존 게임의 기록은 그대로 두고 이후 진행은 등대항에 따로 저장한다.</p><h3>다른 기기에서 이어하기</h3><p>첫 화면이나 수첩에서 ‘저장 · 화면 설정’을 연다. ‘파일로 보관’한 뒤 다른 기기에서 같은 시세판을 열고 ‘파일에서 불러오기’를 누른다. 아이폰은 파일 앱에서 보관한 파일을 고르면 된다. 이곳에서 사무실과 입체 항구도 바꿀 수 있다.</p>
 <h3>빠르게 또는 자세히</h3><p>빠르게는 큰 순간만 골라 본다. 자세히는 뉴스와 협상을 다 겪는다. 재생을 누르면 달이 바뀐다. 멈추기를 눌러 보던 카드를 나중에 이어 볼 수 있다.</p>
 <h3>오늘의 도전</h3><p>${ds}</p><p>입사 연도를 고르는 판과 따로 저장된다.</p>
 ${ABOUT()}<claude-share></claude-share></section>`:''}`;
 H.classList.toggle('reading',aboutOpen);
 if(aboutOpen){H.querySelector('.guideHead button').focus({preventScroll:true})}
}
function enter(){app.className='';pg=[];mode();PORT.enter(S);ST.pan(.5);ST.set(S);ST.weather(S,1);paint(1);requestAnimationFrame(()=>paint(1))}
function begin(day){
 const old=!day&&load();
 if(old&&!stashCopy('prev',old)){vault('이전 판을 보관할 공간이 부족합니다. 파일에 따로 보관한 뒤 기기 공간을 확보해 주세요.');return}
 otherWindow=false;lastGood=0;S=E.newGame(day?{day:TODAY,seed:TODAY*7+3}:{mode:opt.mode,year:opt.year,fast:opt.fast,g:PX.me[opt.g]?opt.g:'m',seed:(Math.random()*2**31)|0});G.S=S;S.lk=[lkn()];if(!day){S.fw.n0=E.net(S);S.fw.f0=WHO.face(S)}enter();Q=[{t:'first'}];if(day)next();else{cur={t:'chap',n:0};CARD.chap(cur)}save()}
const sv0=()=>Math.max(1,Math.round((E.takehome(S)-E.living(S)-E.rentOf(S))*.5));
function firstCard(){const day=S.day,us=E.open(S,'sp');show(`<span class="g">${day?'오늘의 도전':'첫 출근'}</span><h2>${day?'다섯 해가 주어진다':S.biz?'가업을 이어받았다':'첫 월급이 들어온다'}</h2>${day?'<p>어느 해인지는 끝나면 알려 준다. 오늘 하루, 누구에게나 같은 다섯 해가 나온다.</p>':''}<p>${S.biz?E.BIZ[S.biz.k].n+' 대표로 출발한다. 가게 손익은 달마다 달라진다.':'세전 '+W(E.grade(S))+', 손에 쥐는 돈은 '+W(E.takehome(S))+'이다.'} 쓰고 남은 돈을 매달 어디로 보낼까? 언제든 바꿀 수 있다.</p>${day?'':`<p class="dim"><small>통장에 모은 돈은 은행에 가서 정기예금(1년, 연 ${BK.tdRate(S,12).toFixed(1)}%)으로 옮길 수 있다.</small></p>`}<div class="op"><button data-a="plan0:dep"><b>통장에 모은다</b><small>이자는 연 ${BK.rate(S).toFixed(1)}%뿐이다. 언제든 꺼내 쓴다</small></button><button data-a="plan0:sv"><b>${S.biz?'적금에 붓는다':'절반은 적금에 붓는다'}</b><small>달마다 ${W(sv0())}씩 1년, 연 ${BK.svRate(S).toFixed(1)}%. 세 번 못 부으면 깨진다</small></button><button data-a="plan0:ks"><b>코스피 30%, 통장 70%</b><small>한국 회사 전체를 조금씩 산다</small></button>${us?`<button data-a="plan0:sp"><b>S&P500 50%, 통장 50%</b><small>미국 큰 회사 500곳을 매달 산다</small></button>`:''}</div>${us?'':'<p class="dim gap"><small>S&P500은 1994년 7월에 열린다. 그때부터 한국 사람도 해외 주식을 직접 살 수 있었다.</small></p>'}`)}
function resume(s){otherWindow=false;signal(false);lastGood=s.at||0;S=E.migrate(s);G.S=S;snd=s.snd!==false;Q=(s.pend||[]).filter(c=>c.t!=='done');S.pend=null;enter();if(S.end){Q=[];endCard()}else paint(1)}
G.UI={get feature(){return featureSpec()},completeLap(id){
 if(pg.at(-1)?.[0]!=='drive'||pg.at(-1)?.[1][1]!=='free'||S.day)return;
 rememberCar(id);stampVisit('drive');beep('stamp');save()
},finishDrive(hit,all){
 if(pg.at(-1)?.[0]!=='drive'||S.day||!Number.isInteger(hit)||hit<0||hit>all)return;
 rememberCar(carKey(pg.at(-1)[1][0]));stampVisit('drive');S.harbor.flags=Math.max(hit,S.harbor.flags||0);beep('stamp');save()
},repaint(){paint(1)},get S(){return S},get pg(){return pg},go,back,lesCard,show1(c){Q=[];cur=c;CARD[c.t](c)},play,tick,next,get busy(){return busy()},get cur(){return cur},ACT};
let up=0;const boot=d=>{if(up)return;up=1;document.documentElement.style.setProperty('--ic',`url("${new URL(ST.url('ic.webp'),document.baseURI).href}")`);for(const[k,n]of[['re','--bre'],['late','--blt']])if((PX.b||[]).includes(k))document.documentElement.style.setProperty(n,`url("${new URL(ST.url('b_'+k+'.webp'),document.baseURI).href}")`);ST.init();PORT.init(lightMode);dock();if(window.ResizeObserver)new ResizeObserver(()=>{if(S){hk='';fitHud($('#net'))}}).observe($('#hud'));home();$('#wake')?.remove();let s=null;try{s=d&&d.s?JSON.parse(d.s):null}catch(e){}if(fit(s))resume(s)},hot=null;
if(hot&&hot.ready){hot.snapshot(()=>{if(S)save(1);return{s:S?JSON.stringify(S):''}});hot.ready(boot);setTimeout(boot,2500)}else boot();
})(window);

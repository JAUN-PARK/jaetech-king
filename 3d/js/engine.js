// 재테크왕 계산부. 화면과 상관없이 돌아간다. 돈 단위는 만원.
(function(G){'use strict';
const D=G.MARKET,N=D.ks.length,B=1987*12+11;
const ym=i=>[Math.floor((B+i)/12),(B+i)%12+1],ix=(y,m)=>y*12+m-1-B,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wageY=y=>D.wage[clamp(y,1987,2026)-1987];
const A={ // 살 수 있는 것
 dep:{n:'예금',s:'가장 안전. 금리만큼만 는다',c:'#8c8f86'},
 sp:{n:'S&P500',s:'미국 큰 회사 500곳을 한 번에',us:1,src:'sp',fee:.004,c:'#1f6f5c',m:'미국 경기와 금리, 그리고 환율. 원화가 약해지면 더 벌고 강해지면 깎인다. 배당 포함.'},
 nd:{n:'나스닥',s:'미국 기술주 묶음',us:1,src:'nd',fee:.004,c:'#4d8f3a',m:'금리에 특히 예민하다. 금리가 오르면 크게 빠지고 내리면 크게 오른다.'},
 ks:{n:'코스피',s:'한국 대표 회사 전체',src:'ks',fee:.003,c:'#c24a32',m:'수출과 반도체, 환율, 외국인 돈. 배당은 연 1.5%로 어림해 더했다.'},
 kq:{n:'코스닥',s:'작은 회사와 기술주 묶음',src:'kq',fee:.003,c:'#d98032',m:'유행과 기대감. 코스피보다 오르내림이 훨씬 크다.'},
 se:{n:'삼성전자',s:'한 회사에 거는 돈',src:'se',fee:.003,c:'#2d5fa8',m:'메모리 반도체 값과 스마트폰. 배당은 연 1.5%로 어림해 더했다.'},
 hy:{n:'SK하이닉스',s:'옛 현대전자. 롤러코스터',src:'hy',fee:.003,c:'#7a4fa0',m:'메모리 값이 거의 전부. 망할 뻔한 적도 있고 수백 배 오른 적도 있다.'},
 na:{n:'네이버',s:'인터넷 회사',src:'na',fee:.003,c:'#2f9a55',m:'광고와 인터넷 경기, 금리.'},
 nv:{n:'엔비디아',s:'미국 그래픽칩 회사',us:1,src:'nv',fee:.004,c:'#6a9a1f',m:'게임, 코인 채굴, 인공지능 투자. 반 토막이 여러 번 났다.'},
 gd:{n:'금',s:'불안할 때 찾는 돈',us:1,src:'gd',fee:.02,c:'#b98a1e',m:'전쟁, 물가, 달러 값. 이자가 없어서 금리가 오르면 약해진다. 사고팔 때 비용이 크다.'},
 us:{n:'달러',s:'나라가 흔들릴 때 오르는 돈',src:'fx',fee:.01,c:'#5d7f8c',m:'한국이 불안하면 오르고 잘나가면 내린다.'},
 bt:{n:'비트코인',s:'가장 크게 뛰고 가장 크게 꺼진다',us:1,src:'bt',fee:.003,c:'#e08a1a',m:'돈이 풀리면 뛰고 조이면 꺼진다. 70% 넘게 빠진 적이 여러 번이다.'},
 pn:{n:'연금저축',s:'S&P500을 담고 세금 돌려받기',us:1,src:'sp',fee:.002,c:'#355e8d',lock:1,m:'S&P500에 투자하고 해마다 넣은 돈의 13.2%를 돌려받는다. 중간에 깨면 16.5%를 뗀다.'}};
const OPEN={dep:0,ks:0,gd:0,se:ix(1990,1),kq:ix(1996,7),hy:ix(1996,12),sp:ix(1994,7),nd:ix(1994,7),us:ix(1994,7),nv:ix(1999,1),pn:ix(2001,1),na:ix(2002,10),bt:ix(2013,9)};
const KRST=['ks','kq','se','hy','na'],LIQ=['us','gd','bt','kq','na','hy','nv','nd','se','ks','sp'],DIV={ks:.015,se:.015};
const HOUSE={sm:{n:'작은 아파트',k:.65,b:'n'},md:{n:'보통 아파트',k:1,b:'n'},sl:{n:'서울 아파트',k:1,b:'s'}};
const RANK=['사원','대리','과장','차장','부장','이사'],RCAP=[1.25,1.55,2.0,2.45,3.1,5.5],RYEAR=[3,4,4,5,6,99],RUP=[0,.14,.2,.2,.28,.6];
const BIZ={food:{n:'음식점',cost:1.7,from:0,vol:17,dr:-.45,up:1.0,s:'목이 좋으면 바로 돈이 돈다. 문 닫는 집도 제일 많다.'},sign:{n:'안내사인 제작소',cost:1.3,from:0,vol:15.5,dr:.1,up:1.12,s:'지하철역 사인을 만든다. 큰 공사를 따면 한 해가 편하다.'},shop:{n:'온라인 쇼핑몰',cost:.6,from:ix(2000,1),vol:15.5,dr:-.4,up:.95,s:'작게 시작한다. 경쟁이 심하다.'},app:{n:'앱 회사',cost:1.0,from:ix(2009,12),vol:16.5,dr:-.3,up:1.7,s:'열에 아홉은 조용하고 하나가 크게 터진다.'}};
// ---------------------------------------------------- 주사위(저장해도 이어지게)
function rnd(S){S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const nrm=S=>Math.sqrt(-2*Math.log(1-rnd(S)))*Math.cos(6.2831853*rnd(S)),pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];
// ---------------------------------------------------- 시세
const J=S=>S.seq[S.p];
// 뒤섞기판의 이름난 회사와 비트코인: 다 아는 결말(수만 배)을 그대로 두면 공부가 안 된다. 오르내리는 폭은 실제에서 가져오고, 길게 오를지 내릴지는 판마다 다르게 정한다
const HYP={se:[-.05,.17],hy:[-.08,.17],na:[-.07,.17],nv:[-.07,.19],bt:[-.12,.18]},HP={};
function hyp(S,a){let P=HP[a];if(!P){const v=D[A[a].src],L=[];for(let k=a==='bt'?ix(2018,1):1;k<N;k++)if(v[k]!=null&&v[k-1]!=null)L.push(Math.log(v[k]/v[k-1]));const m=L.reduce((x,y)=>x+y,0)/L.length;P=HP[a]=L.map(x=>x-m)}
 const c=a.charCodeAt(0)*31+a.charCodeAt(1),h=Math.sin((S.alt+1)*12.9898+c*78.233+(S.seq[13]||0)*37.719+(S.seq[40]||0)*4.581)*43758.5453,u=h-Math.floor(h),[lo,hi]=HYP[a];return Math.exp(P[(S.p+S.alt*3+c)%P.length]+(lo+(hi-lo)*u)/12)*(A[a].us?D.fx[J(S)]/D.fx[J(S)-1]:1)}
function ret(S,a){if(A[a].co!=null)return S.co[A[a].co]?.r||1;if(S.mode==='mix'&&HYP[a])return hyp(S,a);const s=A[a].src,j=J(S);let q=j,v=D[s];
 if(v[j]==null||v[j-1]==null){if(S.mode!=='mix')return 1;let f=v.findIndex(x=>x!=null)+1;q=f+(S.p+S.alt)%(N-f)}   // 뒤섞기판: 자료가 없던 때는 그 자산의 다른 실제 시기에서 가져온다
 let r=v[q]/v[q-1];if(A[a].us)r*=D.fx[j]/D.fx[j-1];if(DIV[a])r*=1+DIV[a]/12;return r}
const open=(S,a)=>A[a].co!=null?S.co[A[a].co]?.on===1:S.day&&HYP[a]?false:S.mode==='mix'||J(S)>=OPEN[a];
const hprice=(S,t)=>HOUSE[t].k*(HOUSE[t].b==='n'?S.hn:S.hs);
const depRate=S=>{const[y]=ym(J(S));return y<1996?(+D.dep[y]||+D.dep[y+1]||9):D.cd[J(S)]*.94};
const mortRate=S=>{const[y]=ym(J(S));return D.mort[y]||D.cd[J(S)]+1.6},credRate=S=>Math.max(1.5,D.cd[J(S)]+clamp(2.2+(1000-S.cr)*.0095,2.3,9)-(S.main?.2:0)-(S.rc||0)),mrgRate=S=>D.cd[J(S)]+4.5;
function ltv(S){const j=J(S);if(S.mode==='mix')return .6;return j<ix(2002,9)?.65:j<ix(2009,7)?.6:j<ix(2014,7)?.5:j<ix(2017,8)?.7:.5}
// ---------------------------------------------------- 새 판
function newGame(o){const seed=(o.seed>>>0)||1,S={v:4,mode:o.mode||'real',fast:o.fast!==false,r:seed|0,seed,p:0,alt:0,look:{},own:{},ev:{},later:[],hist:{},nq:[0,0],nego:[0,0],log:[],best:[],trade:0};
 if(o.day){const y=1990+Math.floor(rnd(S)*31);S.mode='mix';S.day=o.day;S.seq=[];for(let k=-1;k<60;k++)S.seq.push(ix(y,1)+k);S.alt=Math.floor(rnd(S)*200)}
 else if(S.mode==='mix'){const yrs=[];for(let y=1988;y<=2025;y+=2)yrs.push(y);for(let i=yrs.length-1;i>0;i--){const k=Math.floor(rnd(S)*(i+1));[yrs[i],yrs[k]]=[yrs[k],yrs[i]]}
  const seq=[ix(yrs[0],1)-1];for(const y of yrs.slice(0,o.years?o.years/2:15))for(let k=0;k<24;k++)seq.push(ix(y,1)+k);S.seq=seq;S.alt=Math.floor(rnd(S)*200)}
 else{const s=ix(o.year||1997,1)-1;S.seq=[];for(let i=s;i<N;i++)S.seq.push(i)}
 const y0=S.mode==='mix'?1997:(o.year||1997),i0=ix(y0,1)-1;S.y0=y0;S.age=26;S.wg=wageY(y0);S.wY=0;S.hn=D.na_h[i0];S.hs=D.sl_h[i0];S.cpl=1;
 // 상속 결산으로 시작하는 뒤섞기에서는 선택한 자녀의 몫만 새 출발 자금으로 쓴다.
 const child=S.mode==='mix'&&!S.day&&Number.isFinite(o.legacy)&&o.legacy>=0;
 const c=child?o.legacy*S.wg:Math.round(S.wg*(S.day?1.8:.45));S.h={dep:c};S.plan={dep:100};S.style=1;S.work=1;S.mind=70;S.rep=50;S.job={rank:0,mult:.9,since:0,neg:0};S.biz=null;S.sp0=c;S.put=c;
 S.home={k:'rent',since:0};S.cl=0;S.mrg=0;S.mg=null;S.fam={w:0,k:[]};S.car=0;S.ins=0;S.cb=.02;S.gam={in:0,out:0,n:0};S.items={wall:'w1',floor:'f1',desk:'desk1',chair:'chair1',store:'store1',art:'',plant:'',lamp:'',rug:'',corner:'',props:[]};S.bag=['w1','f1','desk1','chair1','store1'];S.roomMax=1;S.room=1;S.pn1=0;S.tax=0;S.flow={in:0,out:0,sv:0};
 S.riv={t:{dep:c,sp:0},h:{dep:c,ks:0,ln:0,on:0,pk:1},m:{dep:c,ln:0,has:0}};S.lv={};S.cst={};S.hl={};S.max=c;S.mdd=0;S.shock=0;
 for(const a in A)if(a!=='dep'&&A[a].co==null)S.lv[a]=S.mode==='mix'?1000:(D[A[a].src][J(S)]||null);
G.BK.init(S);G.CO.init(S);if(G.GM)G.GM.init(S);if(G.RE)G.RE.init(S);S.g=o.g||'m';if(G.FLOW)G.FLOW.init(S);rec(S);return S}
function migrate(S){if(G.RE&&S.v>=3&&!S.re)G.RE.init(S);if(S.v===3){S.v=4;G.BK.init(S,1);G.CO.init(S);if(G.GM)G.GM.init(S)}if(!S.fw&&G.FLOW)G.FLOW.init(S);if(S.fw&&S.p>0)S.fw.d.plan=1;return S}
// ---------------------------------------------------- 재산
const RE=()=>G.RE,TX=(S,k,v)=>{if(G.TAX)G.TAX.add(S,k,v)},debt=S=>S.cl+S.mrg+(S.mg?S.mg.bal:0)+(S.re?RE().loan(S):0),US3=a=>a==='sp'||a==='nd'||a==='nv';
const house=S=>S.home.k==='own'?hprice(S,S.home.t)*(S.home.f||1):0;
const bizVal=S=>S.biz?Math.max(0,S.biz.put*.4*S.biz.h/60):0;
function liquid(S){let t=S.td?G.BK.val(S):0;for(const a in S.h)t+=S.h[a];return t}
function net(S){return liquid(S)+house(S)+(S.home.k==='jeonse'?S.home.dep:0)-(S.mg?S.mg.bal:0)-S.cl-S.mrg+bizVal(S)+(S.re?RE().eq(S)+RE().carV(S):0)-(S.hp?S.hp.b:0)}
const rivNet=S=>({t:S.riv.t.dep+S.riv.t.sp,h:S.riv.h.dep+S.riv.h.ks-S.riv.h.ln,m:S.riv.m.dep+(S.riv.m.has?hprice(S,'md'):0)-S.riv.m.ln});
function rec(S){const h=S.hist,R=rivNet(S),P=(k,v)=>(h[k]=h[k]||[]).push(Math.round(v));P('me',net(S));P('t',R.t);P('h',R.h);P('m',R.m);const n=net(S);if(n>S.max)S.max=n;if(S.max>0)S.mdd=Math.max(S.mdd,1-n/S.max)}
const mind=(S,d)=>{S.mind=clamp(S.mind+d,0,100)},rep=(S,d)=>{S.rep=clamp(S.rep+d,0,100)};
const w=(S,k)=>Math.max(1,Math.round(S.wg*k));                 // 그해 평균 연봉의 k배
const grade=S=>S.job?S.wg/12*S.job.mult:0;                     // 세전 월급
const takehome=S=>{const m=S.job?S.job.mult:0,t=m<1?.10:m<1.5?.14:m<2?.18:m<3?.23:.30;return grade(S)*(1-t)};
function cover(S,need){ // 돈이 모자랄 때: 예금 → 있는 것 팔기 → 신용대출 → 연금 깨기 → 집·전세 정리
 const did=S.h.dep<need?G.BK.need(S,need):[];let t=Math.min(S.h.dep,need);S.h.dep-=t;need-=t;
 for(const a of LIQ){if(need<=.5)break;const v=S.h[a]||0;if(v<=0)continue;let q=Math.min(v,need/(1-A[a].fee));if(US3(a)&&S.tx)S.tx.a.ovs+=q*(1-A[a].fee)-(S.cst[a]||0)*q/v;S.cst[a]=(S.cst[a]||0)*(1-q/v);S.h[a]-=q;need-=q*(1-A[a].fee);did.push(A[a].n);if(S.h[a]<1){delete S.h[a];delete S.cst[a]}}
 if(need>.5){const lim=Math.max(0,credLimit(S)-S.cl),q=Math.min(lim,need);if(q>0){S.cl+=q;need-=q;did.push('신용대출')}}
 if(need>.5&&S.h.pn){const q=Math.min(S.h.pn,need/.835);S.h.pn-=q;need-=q*.835;TX(S,'pen',q*.165);did.push('연금저축 해지');if(S.h.pn<1)delete S.h.pn}
 if(need>.5&&S.re&&S.re.length){did.push(...RE().fire(S,need));const q=Math.min(Math.max(0,S.h.dep),need);S.h.dep-=q;need-=q}
 if(need>.5&&S.home.k==='jeonse'){S.h.dep+=S.home.dep;if(S.mg){S.h.dep-=S.mg.bal;S.mg=null}S.home={k:'rent',since:S.p};did.push('전세금 빼기');const q=Math.min(Math.max(0,S.h.dep),need);S.h.dep-=q;need-=q}
 if(need>.5&&S.home.k==='own'){const v=house(S)*.95-(S.mg?S.mg.bal:0);S.mg=null;S.h.dep+=v;S.home={k:'rent',since:S.p};did.push('집 급하게 팔기');const q=Math.min(Math.max(0,S.h.dep),need);S.h.dep-=q;need-=q}
 if(S.h.dep<0){need-=S.h.dep;S.h.dep=0}
 if(need>.5){if(S.bankrupt&&S.p-S.bankrupt<60){S.help=(S.help||0)+need;mind(S,-1.5);if(S.biz)S.biz.h-=5}else{S.broke=(S.broke||0)+need;S.cl+=need}}
 if(did.length){S.forced=did;if(did.some(d=>/신용|연금|전세|집|급하게/.test(d)))S.cr=Math.max(300,S.cr-14)}return did}
function cash(S,x){if(x>=0)S.h.dep+=x;else cover(S,-x)}
const credLimit=S=>S.bankrupt&&S.p-S.bankrupt<60?0:Math.round(S.wg*(S.job?S.job.mult:S.biz?.6:.15)*.9*clamp((S.cr-420)/300,.15,1.25));
// ---------------------------------------------------- 사고팔기
function buy(S,a,x){x=Math.min(x,S.h.dep);if(x<1||!open(S,a))return 0;if(!(S.h[a]>=1)&&G.THEN)G.THEN.buy(S,a,x);S.h.dep-=x;S.h[a]=(S.h[a]||0)+x*(1-A[a].fee);S.cst[a]=(S.cst[a]||0)+x;S.trade++;if(a==='pn')S.pn1+=x;return x}
function sell(S,a,x){const v=S.h[a]||0;x=Math.min(x,v);if(x<=0)return 0;if(S.tx){if(US3(a))S.tx.a.ovs+=x*(1-A[a].fee)-(S.cst[a]||0)*x/v;if(KRST.includes(a)||A[a].co!=null)TX(S,'stk',x*G.TAX.stk(S));if(a==='pn')TX(S,'pen',x*(S.age>=55?.055:.165))}S.h[a]=v-x;S.cst[a]=(S.cst[a]||0)*(1-x/v);if(S.h[a]<1){delete S.h[a];delete S.cst[a]}const g=x*(1-A[a].fee)*(a==='pn'?(S.age>=55?.945:.835):1);S.h.dep+=g;S.trade++;if(S.h[a]==null&&G.THEN)G.THEN.sell(S,a,g);return g}
const stock=S=>KRST.reduce((t,a)=>t+(S.h[a]||0),0);
function margin(S,x){ // 빚내서 코스피 사기(+) / 갚기(-)
 if(x>0){x=Math.min(x,Math.max(0,stock(S)-2*S.mrg));if(x<1)return 0;S.mrg+=x;S.h.ks=(S.h.ks||0)+x*.997;S.cst.ks=(S.cst.ks||0)+x;return x}
 x=Math.min(-x,S.mrg,S.h.dep);S.h.dep-=x;S.mrg-=x;return x}
function credit(S,x){if(x>0){x=Math.min(x,Math.max(0,credLimit(S)-S.cl));S.cl+=x;S.h.dep+=x;return x}x=Math.min(-x,S.cl,S.h.dep);S.h.dep-=x;S.cl-=x;return x}
// ---------------------------------------------------- 집
const jeonse=(S,t)=>Math.round(hprice(S,t)*.6);
const rentOf=S=>Math.round(hprice(S,'sm')*.0026*10)/10;
function moveOut(S){ // 지금 집 정리해서 현금으로
 S.lost=G.BK.moveRisk(S);
 if(S.home.k==='own'){const v=house(S);if(G.THEN)G.THEN.home(S,'sold',S.home.t,v);const t=G.TAX?G.TAX.homeTax(S):0;TX(S,'cgt',t);S.h.dep+=v*.99-t;if(S.mg)S.h.dep-=S.mg.bal;S.mg=null;if(S.hp){S.h.dep-=S.hp.b;S.hp=null}}
 if(S.home.k==='jeonse'){S.h.dep+=S.home.dep;if(S.mg)S.h.dep-=S.mg.bal;S.mg=null}
 if(S.h.dep<0){const n=-S.h.dep;S.h.dep=0;cover(S,n)}S.home={k:'rent',since:S.p}}
const hand=S=>{let c=S.h.dep+(S.td||[]).reduce((t,d)=>t+d.a,0)+(S.sv?S.sv.paid:0);if(S.home.k==='own')c+=house(S)*.99-(G.TAX?G.TAX.homeTax(S):0)-(S.mg?S.mg.bal:0)-(S.hp?S.hp.b:0);if(S.home.k==='jeonse')c+=S.home.dep-(S.mg?S.mg.bal:0);return c};
function maxLoan(S,k,t,price){if(S.bankrupt&&S.p-S.bankrupt<60)return 0;const inc=(takehome(S)+(S.biz?Math.max(0,S.biz.last||0):0)+spouse(S))*12,r=mortRate(S)/100;const dsr=Math.max(0,inc*.4-S.cl*credRate(S)/100)/(r+.02);return Math.max(0,Math.round(Math.min(price*(k==='own'?ltv(S):.7),dsr)))}
const buyRate=(S,p)=>(G.TAX?G.TAX.acqRate(S,'home',p):.031)+.004;
function contract(S,o){ // {k:'jeonse'|'own'|'rent',t,price,loan,fix,ins}
 moveOut(S);if(o.k==='rent')return true;const cost=o.k==='own'?o.price*buyRate(S,o.price):o.price*.004,need=o.price+cost-o.loan;if(S.h.dep<need)G.BK.need(S,need);if(S.h.dep<need-1)return false;if(o.k==='own')TX(S,'acq',cost-o.price*.004);
 S.h.dep-=need;S.mg=o.loan>0?{bal:o.loan,rate:mortRate(S)+(o.fix?.4:0),fix:!!o.fix,k:o.k,n:o.k==='own'?360:24,rk:o.k==='own'?(o.rk||'eq'):'bul',p:S.p}:null;S.home={k:o.k,t:o.t,dep:o.k==='jeonse'?o.price:0,since:S.p,ins:!!o.ins,paid:o.price,f:o.l?o.l.f:1,dr:o.l?o.l.dr:0,jr:o.l?o.l.jr:.6,lien:o.l&&o.k==='jeonse'?Math.round(o.l.li*o.price/o.l.jr):0,nm:o.l?o.l.n:''};S.ls=null;mind(S,o.k==='own'?14:6);if(G.THEN)G.THEN.home(S,o.k,o.t,o.k==='own'?o.price:hprice(S,o.t));return true}
// 본편과 주거비 비교가 같은 약정 원금과 월 이자를 쓴다.
function mortgageDue(S){
 const d=S.mg;
 if(!d)return {i:0,p:0};
 if(!d.fix)d.rate=mortRate(S);
 const q=G.BK.mpay(d.bal,d.rate,Math.max(1,d.n),d.rk||(d.k==='own'?'pr':'bul'));
 const p=d.k==='own'?Math.min(d.bal,q.p):0;
 if(d.k==='own'){d.n--;d.bal-=p}
 if(d.bal<1)S.mg=null;
 return {i:q.i,p}
}
function haggleP(S,cut){if(!cut)return 1;const h=S.hist.hn||[],n=h.length,ch=n>6?h[n-1]/h[n-7]-1:0;return clamp({0:1,3:.72,6:.45,10:.2}[cut]-ch*4,.04,.95)}
const spouse=S=>S.fam.w===2&&!(S.fut&&S.age>=62)?S.wg/12*.5*.9:0;
function living(S){let k=.43+(S.fam.w?.13:0);for(const b of S.fam.k){const a=(S.p-b)/12;k+=a<7?.06:a<19?.10:a<23?.17:0}if(S.fut&&S.age>=65)k+=S.age>=80?.09:S.age>=73?.04:-.03;const mu=S.job?S.job.mult:S.biz?clamp((S.biz.last||0)/(S.wg/12),.7,3):.7;return S.wg/12*k*(.42+.58*mu)*[.84,1,1.22][S.style]*(S.bankrupt&&S.p-S.bankrupt<60?.72:1)+(S.ins?S.wg/12*.035:0)+(S.car?(G.RE&&S.cx?RE().carM(S):S.wg/12*.05):0)}
// ---------------------------------------------------- 한 달
function step(S){if(S.end)return[];if(S.gate)return[{t:'gate'}];if(G.RE&&!S.re)RE().init(S);S.p++;const j=J(S),[y,m]=ym(j),C=[],n0=net(S),h0={...S.h},yd=S.yd;let nv=n0,li=0;const T=k=>{if(!yd)return;const x=net(S);yd[k]=(yd[k]||0)+x-nv;nv=x};S.forced=null;
 for(const a in A){if(a==='dep'||A[a].co!=null)continue;if(!open(S,a)&&!(S.h[a]>0)){if(S.mode!=="mix")S.lv[a]=D[A[a].src][j];continue}const r=ret(S,a);if(S.h[a])S.h[a]*=r;if(S.mode==='mix')S.lv[a]*=r;else S.lv[a]=D[A[a].src][j];if(S.lv[a]!=null)(S.hl[a]=S.hl[a]||[]).push(+S.lv[a].toPrecision(5))}
 T('inv');const ptx=G.BK.month(S,C,m);T('int');const rv=S.re?RE().val(S):0,hr=D.na_h[j]/D.na_h[j-1],sr=D.sl_h[j]/D.sl_h[j-1];S.hn*=hr;S.hs*=sr;S.cpl*=D.cp[j]/D.cp[j-1];(S.hist.hn=S.hist.hn||[]).push(Math.round(S.hn));(S.hist.ks=S.hist.ks||[]).push(+S.lv.ks.toFixed(1));
 const K=S.hist.ks,k12=K.length>12?K[K.length-1]/K[K.length-13]-1:0,k6=K.length>6?K[K.length-1]/K[K.length-7]-1:0;S.k12=k12;S.k6=k6;S.k1=K.length>1?K[K.length-1]/K[K.length-2]-1:0;
 if(m===1){const g=wageY(y)/wageY(y-1);S.wg*=g;S.wY=g-1;S.age++}
 if(S.re){RE().index(S);if(yd){const d=RE().val(S)-rv;T('home');yd.home-=d;yd.re=(yd.re||0)+d}RE().wear(S);T('car');RE().step(S,C,y,m);T('re')}else T('home');G.CO.step(S,C,y,m);if(G.GM)G.GM.post(S,h0);T('inv');if(G.THEN)G.THEN.step(S);
 // 빚내서 산 주식
 if(S.mrg>0){S.mrg*=1+mrgRate(S)/1200;const s=stock(S);if(s/S.mrg<1.4){const lost=S.mrg;let v=0;for(const a of KRST)if(S.h[a]){v+=S.h[a]*.99;delete S.h[a];delete S.cst[a]}S.mrg=0;if(v>=lost)S.h.dep+=v-lost;else cover(S,lost-v);mind(S,-25);C.push({t:'call',left:Math.round(Math.max(0,v-lost)),owe:Math.round(lost)})}}T('loan');
 // 들어오고 나가는 돈
 let inn=0,out=living(S)+ptx;const rf=S.re?RE().flow(S,m):null;TX(S,'hold',ptx);TX(S,'inc',grade(S)-takehome(S));if(rf){inn+=rf.inn;out+=rf.out+rf.i+rf.tx}if(S.hp){const x=S.hp.m;S.hp.b=S.hp.b*(1+(D.cd[j]+1.1)/1200)+x;inn+=x}
 if(S.job)inn+=takehome(S);inn+=spouse(S);if(S.pens)inn+=S.wg/12*S.pens*(S.age>=62?1:.5);
 if(S.biz)inn+=bizStep(S,C,k12);
 if(S.home.k==='rent')out+=rentOf(S);
 if(S.cl>0){const q=G.BK.mpay(S.cl,credRate(S),S.clk.n,S.clk.k);li+=q.i;out+=q.i+q.p;S.cl-=q.p;if(S.clk.k!=='bul'){S.clk.n--;if(S.clk.n<1||S.cl<1){S.cl=0;S.clk={k:'bul',n:12};S.note='신용대출을 다 갚았다'}}}
 if(S.mg){const q=mortgageDue(S);li+=q.i;out+=q.i+q.p}
 if(m===2&&S.pn1>0){const lim=S.mode==='mix'?600:y<2014?300:y<2023?400:600,b=Math.min(S.pn1,lim)*.132;S.tax+=b;S.h.dep+=b;S.pn1=0;S.note='연말정산으로 '+won(b)+'원을 돌려받았다'}
 const sv=inn-out;S.flow={in:inn,out,sv};
 const s2=S.sv?G.BK.pay(S,sv,C):sv;if(s2>=0)invest(S,s2);else cover(S,-s2);T('sal');if(yd){yd.sal+=li;yd.loan-=li;if(rf){const q=rf.inn-rf.out-rf.i,t=rf.tx+ptx;yd.sal-=q-t;yd.re=(yd.re||0)+q;yd.tax=(yd.tax||0)-t}}if(rf)G.TAX.first(S,C);if(G.LATE)G.LATE.month(S,C,y,m);
 if(S.forced)C.push({t:'forced',d:S.forced});
 if(S.broke>0){const b=S.broke;S.broke=0;S.bankrupt=S.p;S.cl=0;S.mrg=0;S.cr=350;mind(S,-30);C.push({t:'broke',x:Math.round(b)})}
 // 마음과 평판
 const cozy=Math.min(14,S.bag.length*.55);mind(S,(58+cozy-S.mind)*.035+(S.style-1)*.35-(S.job?[-.35,.1,.85][S.work]:S.biz?.35:-.2));
 if(S.job)rep(S,(50-S.rep)*.012+[-.35,.06,.55][S.work]);
 rivals(S,k12);
 // 회사 달력
 if(S.job){const yr=(S.p-S.job.since)/12;if(m===3&&yr>=RYEAR[S.job.rank]&&S.job.rank<5)promo(S,yr,C);if(m===1&&S.p-S.job.neg>=(S.fast?22:11)){S.job.neg=S.p;C.push({t:'nego'})}}
 // 뉴스
 if(!S.fut)for(const t of(G.TICKS[j]||[]))S.tick={d:t[1],t:t[2],u:t[3],p:S.p};
 if(S.qp&&S.p>=S.qp.due){const q=G.NEWS.q[S.qp.i],up=q.r>0,ok=(S.qp.g>0)===up;S.nq[1]++;if(ok){S.nq[0]++;mind(S,2)}C.push({t:'ans',i:S.qp.i,g:S.qp.g,ok});S.qp=null}
 const qi=G.QAT[j];if(qi!=null&&!S.qp&&!S.fut){const q=G.NEWS.q[qi],same=S.p+q.h<S.seq.length&&S.seq[S.p+q.h]===j+q.h;if(same&&(!S.fast||S.p-(S.lastQ||-99)>=9||Math.abs(q.r)>.3)){S.lastQ=S.p;C.push({t:'quiz',i:qi})}}
 // 예약된 일, 살면서 생기는 일
 for(const e of S.later.filter(e=>e.p<=S.p))C.push({t:'life',id:e.id,x:e.x});S.later=S.later.filter(e=>e.p>S.p);
 if(!C.length&&S.p>2){const E=G.LIFE.pick(S,j,y,m);if(E)C.push({t:'life',id:E})}
 if(G.FLOW&&S.fw)G.FLOW.month(S);
 T('etc');if(!C.length&&G.THEN){const t=G.THEN.pick(S,m);if(t)C.push(t)}if(G.GM)G.GM.month(S,C,y,m)
 const R=S.job?(S.job.rank>=4?3:S.job.rank>=2?2:1):S.biz?(S.biz.scale>2.2?3:S.biz.scale>1.2?2:1):1;if(R>S.roomMax){S.roomMax=R;S.room=R;C.push({t:'room',r:R})}
 rec(S);S.dn=net(S)-n0;if(S.p>=S.seq.length-1){if(S.day||!G.LATE){S.end=1;C.push({t:'end'})}else if(!S.fut){S.gate=1;C.push({t:'gate'})}else{S.end=1;C.push({t:'last'})}}return C}
function invest(S,x){let used=0;const P=S.plan;for(const a in P){if(a==='dep'||!P[a]||!open(S,a))continue;const q=x*P[a]/100;S.h[a]=(S.h[a]||0)+q*(1-A[a].fee);S.cst[a]=(S.cst[a]||0)+q;used+=q;if(a==='pn')S.pn1+=q}S.h.dep+=x-used;S.put+=x}
function promo(S,yr,C){const p=clamp(.34+(S.rep-50)/90+(yr-RYEAR[S.job.rank])*.14+(S.k12<-.25?-.15:0),.04,.95);if(rnd(S)<p){S.job.rank++;S.job.since=S.p;S.job.mult+=RUP[S.job.rank];mind(S,12);C.push({t:'promo',ok:1,r:S.job.rank})}else{mind(S,-7);if(yr-RYEAR[S.job.rank]>=1||!S.fast)C.push({t:'promo',ok:0,r:S.job.rank+1})}}
// ---------------------------------------------------- 연봉 협상
function negoOpen(S){const g=S.wY,p=(S.rep-50)/50*.025,cr=S.k12<-.3?-.05:S.k12<-.15?-.02:0;let r0=clamp(p+cr+(rnd(S)-.5)*.012,-.08,.05);if(S.job.mult>RCAP[S.job.rank])r0=Math.min(r0,-.01);return{r0,g}}
function negoP(S,ask,arg){let p={3:.70,7:.46,12:.26,20:.11}[ask]+(S.rep-50)/110;if(S.k12>.2)p+=.07;if(S.k12<-.2)p-=.2;if(arg==='result')p+=S.rep>=58?.16:-.06;if(arg==='offer')p+=S.offer?.28:.10;if(arg==='avg')p+=S.wY>.05?.11:.02;if(arg==='plead')p+=S.mind<45?.07:0;if(S.job.mult*(1+ask/100)>RCAP[S.job.rank]*1.02)p-=.22;return clamp(p,.03,.95)}
function negoTry(S,ask,arg,push){let p=negoP(S,ask,arg)*(push?.55:1),x=rnd(S);if(x<p)return{k:'win',r:ask/100};if(!push&&x<p+.24)return{k:'half',r:Math.round(ask/2*10)/1000};rep(S,-(ask>=12?7:3)-(arg==='offer'&&!S.offer?9:0));mind(S,-5);return{k:'lose',r:push?-.005:0}}
function negoEnd(S,base,r){const b=S.job.mult;S.job.mult=clamp(b*(1+base+r),.55,RCAP[S.job.rank]*1.12);S.nego[1]++;if(r>0){S.nego[0]++;mind(S,6)}S.offer=0;return S.job.mult/b-1}
// ---------------------------------------------------- 사업
function startBiz(S,k,loan){const b=BIZ[k],c=w(S,b.cost);cash(S,-c);S.biz={k,h:46+Math.min(16,(S.prep||0)*8)+(S.rep-50)*.12,age:0,scale:1,put:c,last:0,base:Math.max(.9,S.job?S.job.mult*.95:.9),bad:0};S.job=null;mind(S,10);return c}
// 사업에 직접 참여할 때만 열리는 가상 모의 경영. 원래의 추가 투자 한도와
// 형편 개선분을 공유한다. 맞은편 가게에는 같은 달, 같은 업종, 같은 충격을 준다.
const teamJobs={host:'손님맞이',maker:'제작과 품질',keeper:'위기 대응'};
const stores=['시장점','선착장점'];
const firmLimit=b=>!b?0:b.scale>2.2?2:b.scale>1.2?1:0;
const firmCost=S=>w(S,.25);
const firmWait=S=>Math.max(0,6-(S.p-(S.lastPut??-9)));
function firmBlock(S,k){
 const b=S.biz;
 if(!b||S.day&&k!=='put'||S.end||b.h<=0)return '진행 중인 사업에서만 쓸 수 있어요.';
 const t=b.team||[],n=b.stores?.length||0;
 if(k==='branch'){
  if(n>=stores.length)return '모든 지점을 열었어요.';
  if(t.length<=n)return '지점을 맡을 직원을 먼저 뽑으세요.';
  if(firmLimit(b)<=n)return '회사 규모가 처음의 '+(n?'2.2':'1.2')+'배를 넘어야 해요.';
  if(b.h<=68)return '사업이 성장할 때 열 수 있어요. 형편을 68보다 높이세요.'
 }else if(k!=='put'&&(!Object.prototype.hasOwnProperty.call(teamJobs,k)||t.some(p=>p.job===k)))return '이미 이 일을 맡는 직원이 있어요.';
 if(firmWait(S))return firmWait(S)+'달 뒤에 다시 투자할 수 있어요.';
 if(S.h.dep<firmCost(S))return '통장 잔액이 부족해요.';
 return ''
}
function fundFirm(S,k){
 if(firmBlock(S,k))return false;
 const b=S.biz,cost=firmCost(S);
 if(k!=='put'&&!b.peer){
  b.peer={age:b.age,scale:b.scale,h:b.h,base:b.base,last:b.last,months:0,total:0,ours:0,paid:0,won:0};
  b.team=[];b.stores=[]
 }
 cash(S,-cost);S.lastPut=S.p;
 if(b.peer)b.peer.paid+=cost;
 if(k==='put'||k==='host'||k==='branch')b.h=Math.min(100,b.h+12);
 if(k==='branch'){
  const i=b.stores.length,site=stores[i];
  b.stores.push({site,since:b.age,job:b.team[i].job});
  S.log.push([S.p,'지점 개점',BIZ[b.k].n+' '+site+'의 문을 열었다.'])
 }else if(k!=='put'){
  b.team.push({job:k,since:b.age,reserve:k==='host'?0:12});
  S.log.push([S.p,'직원 채용',teamJobs[k]+' 담당과 함께 일하기 시작했다.'])
 }
 return true
}
function bizStep(S,C,k12){
 const b=S.biz,B=BIZ[b.k],e=clamp(k12,-.5,.5),shock=nrm(S)*B.vol*.62;
 function trade(x){
  x.age++;
  x.h+=B.dr+e*2.6+shock+(x.age>24?.55:0)+(x.h>75?-.6:0)+(S.mind<30?-.6:0);
  // 한 번에 올리던 형편 12를 여섯 달에 나누거나 위기까지 보류한다.
  if(x===b&&b.team)for(const f of b.team){
   const used=f.job==='maker'?Math.min(2,f.reserve):f.job==='keeper'&&x.h<30?f.reserve:0;
   if(used>0){x.h+=used;f.reserve-=used}
  }
  x.h=Math.min(100,x.h);
  if(x.h>68&&x.scale<4)x.scale*=1+.010*B.up;
  x.scale=Math.min(4.5,x.scale);if(x.h<30)x.scale=Math.max(.7,x.scale*.985);
  x.last=S.wg/12*x.base*x.scale*clamp((x.h-30)/26,-1.3,1.6)*(B.up>1.5?1.15:1);
  return x.last>0?x.last*.82:x.last
 }
 const income=trade(b),r=b.peer;
 b.bad=b.last<0?b.bad+1:0;
 if(r){
  r.months++;r.ours+=income;
  if(!r.closed){r.total+=trade(r);if(r.h<=0)r.closed=1}
  if(r.months%12===0&&r.ours-r.paid>r.total)r.won++
 }
 if(b.h<=0){C.push({t:'life',id:'bizfail'})}else if(b.bad===4||b.bad===9)C.push({t:'life',id:'bizbad'});
 return income
}
function closeBiz(S,k){const b=S.biz;if(!b)return 0;const v=Math.round(b.put*k);S.biz=null;S.lastBiz=b;if(v)cash(S,v);return v}
function hire(S,mult,rank){S.job={rank:rank??Math.min(2,(S.wasRank||0)),mult,since:S.p,neg:S.p};S.rep=50}
// ---------------------------------------------------- 상대 셋
function rivals(S,k12){const sv=S.fut&&S.age>=61?-S.wg/12*.2:S.wg/12*.34*Math.min(1.9,.9+Math.min(S.p,S.fut||9999)/190),j=J(S),R=S.riv,dr=1+depRate(S)/1200*.846;
 R.t.dep*=dr;R.t.sp*=ret(S,'sp');if(sv<0){const x=Math.min(R.t.dep,-sv);R.t.dep-=x;R.t.sp=Math.max(0,R.t.sp-(-sv-x))}else if(open(S,'sp')){R.t.sp+=sv*.996}else R.t.dep+=sv;
 const h=R.h;h.dep*=dr;h.ks*=ret(S,'ks');h.ln*=1+credRate(S)/1200;const K=S.hist.ks,n=K.length,k3=n>4?K[n-1]/K[n-4]-1:0;
 if(sv<0&&h.on){h.ks=Math.max(0,h.ks+sv)}else if(sv<0){h.dep=Math.max(0,h.dep+sv)}else if(h.on){h.ks+=sv;h.pk=Math.max(h.pk,K[n-1]);if(K[n-1]/h.pk<.86||h.ks<h.ln*1.4){h.dep+=h.ks*.997-h.ln;h.ks=0;h.ln=0;h.on=0;if(h.dep<0)h.dep=0}}else{h.dep+=sv;if(k3>.12){h.ln=h.dep*.5;h.ks=(h.dep+h.ln)*.997;h.dep=0;h.on=1;h.pk=K[n-1]}}
 const o=R.m;o.dep*=dr;let s=sv;if(o.has){s+=rentOf(S);const i=o.ln*mortRate(S)/1200,pr=Math.min(o.ln,o.ln/240);o.ln-=pr;s-=i+pr}o.dep+=s;if(o.dep<0){o.ln-=o.dep;o.dep=0}if(!o.has&&o.dep>hprice(S,'md')*.44){const pz=hprice(S,'md');o.ln=pz*1.035-o.dep*.95;o.dep*=.05;o.has=1}}
// ---------------------------------------------------- 도박
function lotto(S,n){const price=(S.mode!=='mix'&&J(S)<ix(2004,8)?.2:.1),c=n*price;if(S.h.dep<c)return null;S.h.dep-=c;let win=0,top=0;for(let i=0;i<n;i++){const x=rnd(S)*8145060;if(x<1){win+=200000;top=Math.max(top,1)}else if(x<7){win+=5000;top=Math.max(top,2)||2}else if(x<235){win+=150;top=top||3}else if(x<11350){win+=5;top=top||4}else if(x<192350){win+=.5;top=top||5}}{const t=!G.TAX?0:top===1?Math.min(win,3e4)*.22+Math.max(0,win-3e4)*.33:top===2||(top===3&&S.mode!=='mix'&&J(S)<ix(2023,1))?win*.22:0;TX(S,'luck',t);win-=t}S.h.dep+=win;S.gam.in+=c;S.gam.out+=win;S.gam.n+=n;return{c,win,top}}
function wheel(S,x){x=Math.min(x,S.h.dep);if(x<1)return null;const n=Math.floor(rnd(S)*37),red=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n);S.h.dep+=red?x:-x;S.gam.in+=x;S.gam.out+=red?2*x:0;S.gam.n++;mind(S,red?1:-1.5);return{n,red,x}}
// ---------------------------------------------------- 글자
function won(v){const s=v<0?'−':'';v=Math.abs(v);if(v>=10)v=Math.round(v);if(v>=10000){const e=Math.floor(v/10000),r=Math.round(v-e*10000);return s+e.toLocaleString()+'억'+(r>0&&e<100?' '+r.toLocaleString()+'만':'')}if(v<10&&v>0)return s+(Math.round(v*10)/10)+'만';return s+Math.round(v).toLocaleString()+'만'}
function when(S,p){p=p??S.p;const[y,m]=ym(S.seq[p]);if(S.fut&&S.m0==='real')return p<=S.fut?{y:y+'년',m}:{y:2026+Math.ceil((p-S.fut)/12)+'년',m};return S.mode==='mix'?{y:Math.floor(((p??S.p)-1)/12)+1+'년째',m}:{y:y+'년',m}}
G.TICKS={};for(const t of G.NEWS.t)(G.TICKS[t[0]]=G.TICKS[t[0]]||[]).push(t);G.QAT={};G.NEWS.q.forEach((q,i)=>{const[a,b]=q.ym.split('-').map(Number);G.QAT[ix(a,b)]=i});
G.E={wageY,mortgageDue,teamJobs,stores,firmLimit,firmCost,firmWait,firmBlock,fundFirm,debt,buyRate,HYP,migrate,D,N,A,OPEN,HOUSE,RANK,BIZ,RYEAR,RCAP,LIQ,KRST,ym,ix,J,rnd,pick,ret,open,newGame,step,net,house,liquid,rivNet,buy,sell,margin,credit,credLimit,stock,cover,cash,mind,rep,w,takehome,grade,living,rentOf,spouse,hprice,jeonse,moveOut,hand,maxLoan,contract,haggleP,depRate,mortRate,credRate,mrgRate,ltv,negoOpen,negoP,negoTry,negoEnd,startBiz,closeBiz,hire,lotto,wheel,won,when,clamp,bizVal}
})(typeof window!=='undefined'?window:globalThis);

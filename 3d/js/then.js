// 그때 그 선택, 지금은: 판 것, 산 것, 멈춘 것, 차, 집, 첫 월급날의 선택을 적어 두었다가 몇 해 뒤 결과를 보여 준다.
// 스무 달에 한 번까지만 나오고, 같은 종류는 이어서 잘 나오지 않는다. 난수를 쓰지 않으니 같은 판은 같은 흐름 그대로다.
(function(G){'use strict';
const E=G.E,A=E.A,BK=G.BK,won=v=>E.won(v)+'원',FUND=['ks','kq','sp','nd'],isCo=a=>A[a].co!=null,KEEP=14;
const big=(S,v)=>v>=S.wg*.03;
function add(S,o){if(S.day||S.end||!S.wg)return;const L=S.rem=S.rem||[];o.p=S.p;o.m=1;o.d=1;L.push(o);while(L.length>KEEP){const i=L.findIndex(x=>x.k==='buy');L.splice(i<0?0:i,1)}}
const drop=(S,f)=>{if(S.rem)S.rem=S.rem.filter(o=>!f(o))};
// 사고판 것: 처음 산 때와 다 판 때만 적는다
function buy(S,a,x){if(a!=='pn'&&big(S,x)){drop(S,o=>o.k==='sell'&&o.a===a&&S.p-o.p<12);add(S,{k:'buy',a,v:x,hi:1,dd:0})}}
function sell(S,a,g){drop(S,o=>o.k==='buy'&&o.a===a);if(a!=='pn'&&big(S,g))add(S,{k:'sell',a,v:g})}
function home(S,k,t,v){if(k!=='jeonse')drop(S,o=>o.k==='own');add(S,{k,t,v,h:E.hprice(S,t)})}
// 달마다 그 뒤의 등락을 곱해 둔다
function step(S){const rd=1+BK.tdRate(S,12)/1200*BK.TAX,rb=1+BK.rate(S)/1200*BK.TAX;
 for(const o of S.rem||[]){if(o.p>=S.p)continue;o.d*=rd;
  if(o.k==='first'){const q=o.q,f=(k,r)=>{q[k]=((q[k]||0)+1)*r};f('dep',rb);f('td',rd);f('ks',E.ret(S,'ks'));if(o.sp)f('sp',E.ret(S,'sp'));continue}
  if(!o.a)continue;const c=isCo(o.a)?S.co[A[o.a].co]:null;if(c&&c.on!==1){if(!o.g){o.m*=.05;o.g=1}continue}
  const r=E.ret(S,o.a);o.m*=r;if(o.k==='stop'){o.n=(o.n||0)+1;o.x=((o.x||0)+o.v)*r;o.y=((o.y||0)+o.v)*rd}if(o.k==='buy'){o.hi=Math.max(o.hi,o.m);o.dd=Math.max(o.dd,1-o.m/o.hi)}}
 // 자동으로 사던 것을 멈추면 적어 두고, 다시 켜면 지운다
 const P=S.plan,L=S.rl||{};for(const a of FUND){const n=P[a]||0;if(L[a]&&!n&&L[a][1]>=6){const v=Math.max(0,S.flow.sv)*L[a][0]/100;if(v>=3)add(S,{k:'stop',a,v})}if(n)drop(S,o=>o.k==='stop'&&o.a===a);if(n)L[a]=[n,L[a]?L[a][1]+1:1];else delete L[a]}S.rl=L}
const DUE={first:36,sell:30,buy:36,stop:30,car:42,own:42,jeonse:36,sold:36};
const now=(S,o)=>o.t?E.hprice(S,o.t)/o.h:o.m;
function pick(S,m){if(S.day||!S.rem||m===12||m===1||m===3||S.p-(S.rp||0)<(S.rp?20:30))return null;let b=null,bs=0;
 S.rem=S.rem.filter(o=>S.p-o.p<=132);
 for(const o of S.rem){const t=S.p-o.p;if(t<DUE[o.k])continue;if(o.k==='own'&&S.home.k!=='own')continue;if(o.k==='buy'&&(!(S.h[o.a]>0)||o.g))continue;
  const s=o.k==='first'?9:Math.abs(Math.log(Math.max(.02,o.k==='stop'?o.x/Math.max(.01,o.y):now(S,o)/(o.t?1:o.d))))+(o.k==='sell'||o.k==='stop'?.3:0)+(o.t?.25:0)-(S.rk===o.k?.45:0);if(s>.2&&s>bs){bs=s;b=o}}
 if(!b)return null;S.rp=S.p;S.rk=b.k;S.rem=S.rem.filter(o=>o!==b);return{t:'then',o:{...b,m:now(S,b),n:S.p-b.p}}}
const yr=n=>n<18?n+'달':Math.floor(n/12)+'년'+(n%12>=6?' 반':''),pct=v=>Math.abs(v)>=3?(v+1).toFixed(1)+'배':Math.round(Math.abs(v)*100)+'%';
// 카드에 적을 글
function view(S,c){const o=c.o,[y,m]=E.ym(S.seq[o.p]),at=S.m0==='real'?`${E.when(S,o.p).y} ${E.when(S,o.p).m}월`:S.mode==='mix'?`${Math.floor(o.p/12)+1}년째 되던 해`:`${y}년 ${m}월`,g=`${yr(o.n)} 전의 선택`,n=o.a?A[o.a].n:'',w=!o.a?'':isCo(o.a)?'choi':'hm',nw=o.v*o.m,td=o.v*o.d,j=(s,a,b)=>{const q=s.charCodeAt(s.length-1);return s+(q>=0xac00&&q<=0xd7a3?((q-0xac00)%28?a:b):/[013678LMNR]$/.test(s)?a:b)};
 if(o.k==='first'){const N={dep:'통장',td:'정기예금',ks:'코스피',sp:'S&P500'},q=o.q,B=Object.keys(N).filter(k=>q[k]).map(k=>[k,q[k]*10]),put=o.n*10,b=[...B].sort((a,b)=>b[1]-a[1])[0],lo=[...B].sort((a,b)=>a[1]-b[1])[0],mine={dep:'통장에 모으기로',sv:'절반을 적금에 붓기로',ks:'코스피를 섞기로',sp:'S&P500을 섞기로'}[o.c]||'월급을 나누기로';
  return{g:'첫 월급날의 선택',w:'han',h:`${yr(o.n)}이 지났다`,p:`그날 나는 ${mine} 했다. 그 뒤로 ${o.n}달 동안 똑같이 달마다 10만원씩, 모두 ${won(put)}을 넣었다면 지금 이렇게 됐다.`,b:B.map(([k,v])=>[N[k],v,won(v),v>put?'up':'dn']),l:`${yr(o.n)} 동안은 ${j(N[b[0]],'이','가')} 앞섰고 ${j(N[lo[0]],'이','가')} 뒤졌다. ${b[0]==='ks'||b[0]==='sp'?'오를 때는 이렇게 벌어지지만, 시작한 해가 다르면 순서가 뒤집힌다.':'주식이 늘 이기는 것은 아니다. 기간이 짧을수록 더 그렇다.'} 지금 비율이 마음에 안 들면 '투자'에서 바꾸면 된다.`}}
 if(o.k==='sell'){const up=o.m>o.d*1.15,dn=o.m<o.d*.85;return{g,w,h:o.g?`그때 판 ${j(n,'은','는')} 사라졌다`:o.m>=1.03?`그때 판 ${j(n,'이','가')} ${pct(o.m-1)}${o.m>=4?'가 됐다':' 올랐다'}`:o.m<=.97?`그때 판 ${j(n,'이','가')} ${pct(o.m-1)} 내렸다`:`그때 판 ${j(n,'은','는')} 제자리다`,p:`${at}에 ${j(n,'을','를')} 모두 팔아 ${won(o.v)}을 받았다. ${o.g?'그 회사는 상장폐지됐다. 그대로 두었다면 거의 다 잃었다.':`그대로 두었다면 지금 ${won(nw)}이다.`}`,b:[['그때 받은 돈',o.v,won(o.v)],['그대로 두었다면',nw,won(nw),nw>o.v?'up':'dn'],['정기예금에 넣었다면',td,won(td)]],
   l:up?'판 뒤에 오른 것은 누구에게나 있는 일이다. 아쉬움보다 그때 왜 팔았는지를 떠올리는 편이 낫다. 값이 내려서 무서웠던 것이라면 다음에도 같은 일이 생긴다.':dn?'이번에는 잘 피했다. 한 번 맞았다고 다음에도 맞는 것은 아니니, 판 까닭이 맞았는지 운이 좋았는지는 따로 봐야 한다.':'정기예금과 비슷하게 갔다. 사고팔 때 드는 비용까지 치면 큰 차이가 아니다.'}}
 if(o.k==='buy')return{g,w,h:`${j(n,'을','를')} 여태 들고 있다`,p:`${at}에 ${won(o.v)}어치를 샀다. 그 몫이 지금 ${won(nw)}이다.${o.dd>.12?` 그사이 가장 높던 때에서 ${Math.round(o.dd*100)}%까지 빠진 적도 있다.`:''}`,b:[['그때 넣은 돈',o.v,won(o.v)],['지금',nw,won(nw),nw>o.v?'up':'dn'],['정기예금에 넣었다면',td,won(td)]],
   l:o.m>o.d*1.1?(o.dd>.12?'빠졌을 때 팔았다면 이 숫자는 없었다. 버틴 값이다.':'아직 크게 빠진 적이 없다. 진짜 시험은 그때 온다.'):o.m<o.d*.9?(isCo(o.a)?'오래 들고 있다고 꼭 오르는 것은 아니다. 산 까닭이 아직 맞는지 실적을 다시 볼 때다.':'시장도 몇 해씩 쉰다. 쓸 날이 가까운 돈이 아니라면 기다릴 수 있다.'):'정기예금과 비슷하다. 마음고생까지 치면 아직은 손해다.'};
 if(o.k==='stop'){const up=o.x>o.y*1.05,dn=o.x<o.y*.95;return{g,w:'hm',h:`자동으로 사던 ${j(n,'을','를')} 멈춘 뒤`,p:`${at}에 달마다 사던 것을 멈췄다. 그때처럼 달마다 ${won(o.v)}씩 계속 샀다면 지금 ${won(o.x)}이다.`,b:[['넣었을 돈',o.v*o.n,won(o.v*o.n)],['계속 샀다면',o.x,won(o.x),o.x>o.v*o.n?'up':'dn'],['정기예금에 넣었다면',o.y,won(o.y)]],l:up?'멈춘 것보다 다시 켜는 것이 어렵다. 멈출 때 언제 다시 켤지도 함께 정해 두면 낫다.':dn?'이 기간에는 멈춘 쪽이 나았다. 다만 싸게 살 달을 함께 건너뛰었다는 것도 기억할 만하다.':'이 기간에는 큰 차이가 없었다.'}}
 if(o.k==='car'){const s=A[o.a].n;return{g,w:'han',h:o.c?'그때 산 차':'그때 안 산 차',p:o.c?`${at}에 찻값으로 ${won(o.v)}을 썼다. 그날 ${s} 묶음에 넣었다면 지금 ${won(nw)}이다. 달마다 나간 보험료와 기름값은 넣지 않은 숫자다.`:`${at}에 새 차값 ${won(o.v)}을 쓰지 않았다. 그 돈을 그날 ${s} 묶음에 넣었다면 지금 ${won(nw)}이다.`,b:[['찻값',o.v,won(o.v)],[s+'에 넣었다면',nw,won(nw),nw>o.v?'up':'dn'],['정기예금에 넣었다면',td,won(td)]],l:o.c?'잘못 샀다는 말이 아니다. 차가 준 시간과 이 숫자를 나란히 놓아 보면 다음에 고르기가 쉬워진다.':'아낀 돈은 어디에 두느냐에 따라 달라진다. 안 쓴 것만으로는 반만 한 셈이다.'}}
 const H=E.HOUSE[o.t].n,up=o.m>=1.03,dn=o.m<=.97,mv=up?`${pct(o.m-1)} 올랐다`:dn?`${pct(o.m-1)} 내렸다`:'그대로다';
 return{g,w:'oh',h:{own:`그때 산 집이 ${mv}`,jeonse:`전세로 간 뒤 집값이 ${mv}`,sold:`판 뒤에 집값이 ${mv}`}[o.k],p:{own:`${at}에 ${won(o.v)}을 주고 ${j(H,'을','를')} 샀다. 같은 비율로 치면 지금 ${won(nw)}이다.`,jeonse:`${at}에 ${H} 전세를 골랐다. 그때 집값은 ${won(o.v)}, 지금은 ${won(nw)}이다.`,sold:`${at}에 ${j(H,'을','를')} ${won(o.v)}에 팔았다. 그 집은 지금 ${won(nw)}쯤 한다.`}[o.k],b:[['그때 집값',o.v,won(o.v)],['지금 집값',nw,won(nw),nw>o.v?'up':'dn'],['정기예금에 넣었다면',td,won(td)]],
  l:{own:up?'대출 이자와 세금을 빼기 전 숫자다. 집값이 올라도 팔기 전에는 쓸 수 없는 돈이다.':dn?'값이 내려도 사는 데는 지장이 없다. 다만 빚이 크면 내 몫이 먼저 줄어든다.':'집은 값이 그대로여도 이자와 세금이 나간다. 대신 월세가 나가지 않는다.',jeonse:up?'전세금은 그대로 돌아오지만 그 집은 그만큼 멀어졌다. 전세는 집값이 오르는 몫을 집주인에게 주는 약속이다.':dn?'사지 않은 쪽이 나았다. 대신 집값이 내리면 전세금을 돌려받기 어려워지니 보증보험을 살펴야 한다.':'집값이 그대로라면 전세가 돈이 덜 든다.',sold:up?'판 돈을 어디에 두었는지가 중요하다. 그 돈이 집값보다 더 불었다면 잘 판 것이다.':dn?'떨어지기 전에 판 셈이다. 언제 다시 살지는 또 다른 문제다.':'사고팔 때 드는 비용만큼은 손해였다.'}[o.k]}}
// 이미 보낸 달만 다시 본다. 실제 거래, 보유액, 다음 사건의 난수와 분리한다.
const trialList=['dep','ks','sp','nd','gd','kq','us','se','hy','na','nv','bt'];
function contextAt(S,p){
 const early=S.fut&&p<=S.fut;
 return {p,seq:S.seq,mode:early?(S.m0||'real'):S.mode,alt:early?S.pastAlt:S.alt,acct:0}
}
function trials(S,start){
 if(!S||S.day||!Number.isInteger(start)||start<0||start>=S.p)return [];
 const x=contextAt(S,start);
 return trialList.filter(k=>E.open(x,k)&&!(x.mode==='mix'&&x.alt==null&&E.HYP[k]))
}
function replay(S,start,amount,a,b,spread=false){
 const choices=trials(S,start);
 if(!choices.includes(a)||!choices.includes(b)||!Number.isFinite(amount)||amount<=0)return null;
 const n=S.p-start;
 function route(k){
  const fee=E.A[k].fee||0,due=spread?amount/n:amount;
  let cash=amount,hold=0,peak=amount,worst=0;
  const points=[];
  for(let i=0;i<=n;i++){
   if(i>0){
    const x=contextAt(S,start+i);
    cash*=1+BK.rate(x)/1200*BK.TAX;
    if(hold)hold*=E.ret(x,k)
   }
   if(k!=='dep'&&(i===0||spread&&i<n)){
    const pay=Math.min(cash,due);cash-=pay;hold+=pay*(1-fee)
   }
   const v=hold+cash;
   if(!Number.isFinite(v))return null;
   peak=Math.max(peak,v);worst=Math.max(worst,1-v/peak);
   points.push(v)
  }
  return {k,points,fee,worst,value:points.at(-1)}
 }
 const left=route(a),right=route(b);
 if(!left||!right)return null;
 return {left,right,start,n,amount,spread,diff:left.value-right.value}
}
// 한 번의 전세 계약 기간(최장 24개월) 안에서 사후 비교한다.
// 본편과 동일한 대출 한도·상환·세금·은행·집값을 사용하고, 비교용 가계만 갱신한다.
function housing(S,start,t='md',debt=1){
 if(!S||S.day||!Number.isInteger(start)||start<0||start>=S.p||
    !Object.prototype.hasOwnProperty.call(E.HOUSE,t)||![0,1,2].includes(debt))return null;
 const n=Math.min(24,S.p-start),D=E.D;
 const mixed=(S.m0||S.mode)==='mix',year=S.y0??E.ym(S.seq[1])[0];
 if(!mixed&&(!Number.isInteger(year)||E.ix(year,1)<1||E.ix(year,1)>=E.N))return null;
 function prices(x,p){
  const j=S.seq[p],[y,m]=E.ym(j);
  x.hn*=D.na_h[j]/D.na_h[j-1];x.hs*=D.sl_h[j]/D.sl_h[j-1];
  if(m===1)x.wg*=E.wageY(y)/E.wageY(y-1)
 }
 // 사원 한 사람, 다른 부채와 소득이 없는 동일 가구 두 곳을 가정한다.
 function prepare(k){
  const x=E.newGame({mode:mixed?'mix':'real',year,seed:S.seed});
  for(let p=1;p<=start;p++)prices(x,p);
  Object.assign(x,contextAt(S,start));
  const buy=k==='own',price=buy?E.hprice(x,t):E.jeonse(x,t);
  const loan=(buy?debt>=1:debt===2)?E.maxLoan(x,k,t,price):0;
  const fee=G.TAX.broke('home',price),tax=buy?G.TAX.acqRate(x,'home',price)*price:0;
  const need=price+(buy?E.buyRate(x,price)*price:fee)-loan;
  return {x,k,label:buy?'매입':'전세',price,loan,fee,tax,need,interest:0,hold:0,paid:0,points:[],rows:[]}
 }
 const left=prepare('own'),right=prepare('jeonse'),both=[left,right];
 const amount=Math.max(left.need,right.need);
 if(!(amount>0)||!Number.isFinite(amount))return null;
 for(const a of both){
  const {x,k,price,loan}=a;
  x.h.dep=amount;
  if(!E.contract(x,{k,t,price,loan,rk:'eq'}))return null
 }
 let funds=amount;
 for(let i=0;i<=n;i++){
  const p=start+i;
  for(const a of both){
   const x=a.x;
   a.due=0;
   if(!i)continue;
   Object.assign(x,contextAt(S,p));
   const m=E.ym(E.J(x))[1];
   // 보유세 과표와 집값 갱신, 대출 상환은 본편에서 처리하는 순서를 지킨다.
   const local=BK.month(x,[],m);
   prices(x,p);
   const bills=G.RE.flow(x,m).tx;
   const {i:interest,p:principal}=E.mortgageDue(x);
   a.hold+=local+bills;a.interest+=interest;
   a.due=local+bills+interest+principal
  }
  const budget=Math.max(left.due,right.due);
  funds+=budget;
  for(const a of both){
   const x=a.x;
   x.h.dep+=budget-a.due;
   a.paid+=a.due;
   const value=E.hand(x),house=E.house(x),bal=x.mg?.bal||0,cgt=G.TAX.homeTax(x);
   if(!Number.isFinite(value)||!Number.isFinite(funds))return null;
   a.points.push(value);
   a.rows.push({value,funds,house,bal,deposit:x.h.dep,interest:a.interest,hold:a.hold,
    paid:a.paid,due:a.due,bank:x.intr,cgt,exit:house?Math.max(0,x.h.dep+house-bal-cgt-value):0})
  }
 }
 for(const a of both){delete a.x;a.value=a.points.at(-1)}
 return {home:t,debt,start,n,amount,left,right,diff:left.value-right.value}
}
G.THEN={housing,trials,replay,add,buy,sell,home,step,pick,view};
})(typeof window!=='undefined'?window:globalThis);

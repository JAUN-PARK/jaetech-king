// 세금, 건물과 땅, 자동차. 돈 단위는 만원. 세율과 금액 기준의 출처는 late.js의 G.SRC에 있다.
// 2026년 법을 바탕으로 하고, 실제 연도로 가는 판에서는 해마다 달랐던 기준을 표에서 꺼내 쓴다.
(function(G){'use strict';
const E=G.E,BK=G.BK,{D,N,J,ix,ym,clamp,rnd,won,cash,mind,hprice}=E,W26=D.wage[39];
const real=S=>S.mode!=='mix',yr=S=>real(S)?ym(J(S))[0]:2026,k1=S=>S.wg/W26,        // 그해 임금이 2026년의 몇 배인가
 kk=S=>real(S)?1:k1(S);                                                            // 금액 기준: 실제 연도 판은 법에 적힌 그대로, 뒤섞기와 앞날은 임금에 맞춰 늘린다
const at=(T,y)=>{let v=T[0][1];for(const[a,b]of T)if(y>=a)v=b;return v};
// ---------------------------------------------------- 세율
const INF=1e15,INC=[[1400,.06],[5000,.15],[8800,.24],[15000,.35],[30000,.38],[50000,.40],[100000,.42],[INF,.45]],INH=[[1e4,.1],[5e4,.2],[1e5,.3],[3e5,.4],[INF,.5]];
function prog(x,T,k=1){let t=0,a=0;if(!(x>0))return 0;for(const[b,r]of T){const c=b*k;if(x<=c)return t+(x-a)*r;t+=(c-a)*r;a=c}return t}
const inc=(S,x)=>prog(x,INC,real(S)&&yr(S)>=2023?1:k1(S)),wb=S=>Math.max(0,(S.job?E.grade(S)*12*.68:0)+(S.biz?Math.max(0,S.biz.last||0)*12*.6:0));   // 월급에서 공제를 뺀 어림값
// 해마다 달랐던 기준(만원)
const FIN=[[1987,INF],[1996,4000],[1998,INF],[2001,4000],[2013,2000]],HI1=[[1987,INF],[1990,50000],[1999,60000],[2008,90000],[2021,120000]],JB1=[[1987,INF],[2005,90000],[2006,60000],[2009,90000],[2021,110000],[2023,120000]];
const fin0=S=>at(FIN,yr(S))*kk(S),hi1=S=>{const y=yr(S);if(real(S)){const j=J(S);if(y===2008&&j<ix(2008,10))return 6e4;if(y===2021&&j<ix(2021,12))return 9e4}return at(HI1,y)*kk(S)},jb1=S=>at(JB1,yr(S))*kk(S);
const ovs=S=>!real(S)||yr(S)>=1999;                                                // 해외 주식 양도세
const STK=[[1987,.005],[1990,.002],[1994,.0035],[1995,.0045],[1996,.003],[2019,.0025],[2021,.0023],[2023,.002],[2024,.0018],[2025,.0015],[2026,.002]],stk=S=>at(STK,yr(S));   // 증권거래세(농어촌특별세까지)
// ---------------------------------------------------- 세금 장부
const KEY={inc:['월급에서 뗀 것','근로소득세, 국민연금, 건강보험'],int:['이자와 배당','15.4%를 미리 뗀다'],ovs:['해외 주식 양도세','한 해 250만원 넘게 번 돈의 22%'],stk:['증권거래세','팔 때마다. 손해를 봐도 낸다'],acq:['취득세','집, 건물, 땅, 차를 살 때'],hold:['재산세','집, 건물, 땅을 가진 사람이 7월과 9월에'],jb:['종합부동산세','비싼 땅과 집에 12월에 한 번 더'],cgt:['양도소득세','집, 건물, 땅을 팔아 남긴 돈에'],rent:['종합소득세','임대료와 많은 이자에, 5월에'],car:['자동차세','6월과 12월에'],gift:['증여세','살아서 물려줄 때'],inh:['상속세','떠난 뒤에 남은 것에'],luck:['복권세','당첨금에서 뗀다'],pen:['연금에서 뗀 세금','받을 때나 깰 때']};
const blank=()=>({t:{},y:{},l:{},h:[],a:{rent:0,ovs:0,i0:0,d0:0},b:null,seen:{}});
function add(S,k,v){if(!(v>0))return 0;const x=S.tx||(S.tx=blank());x.t[k]=(x.t[k]||0)+v;x.y[k]=(x.y[k]||0)+v;return v}
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),total=S=>sum(S.tx&&S.tx.t),noInc=S=>total(S)-((S.tx&&S.tx.t.inc)||0);
function roll(S){const x=S.tx,g=((S.intr||0)-x.a.i0)/BK.TAX,d=((S.dvs||0)-x.a.d0)/BK.TAX;x.b={rent:x.a.rent,ovs:x.a.ovs,fin:Math.max(0,g)+Math.max(0,d)};x.a={rent:0,ovs:0,i0:S.intr||0,d0:S.dvs||0};x.l=x.y;x.y={};x.h.push([S.p,Math.round(sum(x.l))])}
// 5월: 지난해 임대료와 많은 이자, 해외 주식으로 번 돈
function may(S){const b=S.tx.b;if(!b)return{rent:0,fin:0,ovs:0,over:0};const w=wb(S),r=Math.max(0,b.rent),t1=inc(S,w+r)-inc(S,w),lim=fin0(S),ov=Math.max(0,b.fin-lim),t2=ov>0?Math.max(0,inc(S,w+r+ov)-inc(S,w+r)-ov*.14):0,o=ovs(S)?Math.max(0,b.ovs-250*kk(S))*.22:0;return{rent:t1*1.1,fin:t2*1.1,ovs:o,over:ov,base:r}}
// 양도세. t: bld 건물, land 빈 땅, farm 농지, apt 세놓는 집, home 사는 집
function cgt(S,o){const g=o.gain-250*kk(S);if(o.gain<=0||g<=0)return{tax:0,rate:0,cut:0,why:'남은 돈이 없으면 세금도 없다'};const m=o.months,y=Math.floor(m/12),n=yr(S);
 if(o.t==='home'){const lim=hi1(S),need=n>=2012?24:36;if(m>=need){if(o.price<=lim)return{tax:0,rate:0,cut:0,free:1,why:'한 채뿐인 집을 '+need/12+'년 넘게 가졌다. 비과세다'};const part=o.gain*(o.price-lim)/o.price,c=y>=3?Math.min(.8,y*.08):0,x=Math.max(0,part*(1-c)-250*kk(S)),t=inc(S,x)*1.1;return{tax:t,rate:t/o.gain,cut:c,why:won(lim)+'원이 넘는 만큼에만 매긴다'}}}
 const mul=o.t==='apt'&&S.home.k==='own'&&(!real(S)||J(S)>=ix(2026,5));let c=y<3||mul?0:n>=2019?Math.min(.3,y*.02):n>=2008?Math.min(.3,.1+(y-3)*.03):y>=10?.3:y>=5?.15:.1,x=Math.max(0,o.gain*(1-c)-250*kk(S)),t=inc(S,x),why=c?`${y}년 가져서 남긴 돈의 ${Math.round(c*100)}%를 빼 준다`:'3년을 채우면 조금씩 깎아 준다';
 const hs=o.t==='apt'||o.t==='home',s1=hs?(n>=2021?.7:n>=2014?.4:.5):.5,s2=hs?(n>=2021?.6:n>=2014?0:.4):.4;if(mul){t+=x*.2;why='집이 두 채째라 세율에 20%p를 더하고, 오래 가진 몫도 깎아 주지 않는다'}
 if(m<12){t=Math.max(t,x*s1);why=`한 해 안에 팔아 ${Math.round(s1*100)}%를 매긴다`}else if(m<24&&s2){t=Math.max(t,x*s2);why=`두 해 안에 팔아 ${Math.round(s2*100)}%를 매긴다`}
 else if((o.t==='land'||(o.t==='farm'&&!o.self))&&n>=2016){t+=x*.1;why='놀리던 땅이라 세율에 10%p를 더한다'}
 if(o.t==='farm'&&o.self&&m>=96){const f=Math.min(t,1e4*kk(S));t-=f;why='8년 넘게 직접 농사지은 땅이라 세금을 깎아 준다'}
 return{tax:t*1.1,rate:t*1.1/o.gain,cut:c,why}}
// 취득세율(지방교육세, 농어촌특별세까지)
function acqRate(S,t,price){const y=yr(S),k=kk(S);if(t==='farm')return .034;if(real(S)&&y<2005)return .058;if(t==='home'||t==='apt'){if(real(S)&&y<2006)return .046;if(real(S)&&y<2011)return .027;if(t==='apt'&&(!real(S)||y>=2020)&&S.home.k==='own')return .084;const p=price/k;return p<=6e4?.011:p<=9e4?.011+(p-6e4)/3e4*.022:.035}return .046}
const broke=(t,p)=>t==='home'||t==='apt'?p*.004:p*.009;                            // 중개료
// 재산세(한 해치): 시가의 65%를 공시가격으로 본다
const urb=(b)=>b*.0014;
function ptax(S,t,v){const k=kk(S),o=v*.65;if(t==='farm')return o*.7*.0007*1.2;if(t==='land'){const b=o*.7;return prog(b,[[5e3,.002],[1e4,.003],[INF,.005]],k)*1.2+urb(b)}if(t==='apt'){const b=o*.6;return prog(b,[[6e3,.001],[15e3,.0015],[3e4,.0025],[INF,.004]],k)*1.2+urb(b)}
 const b=o*.4*.7,l=o*.6*.7;return(b*.0025+prog(l,[[2e4,.002],[1e5,.003],[INF,.004]],k))*1.2+urb(b+l)}
// 종합부동산세: 빈 땅은 공시가 5억, 건물 땅은 80억, 집은 9억(한 채면 12억)이 넘을 때
const JH=[[3e4,.005],[6e4,.007],[12e4,.01],[25e4,.013],[5e5,.015],[94e4,.02],[INF,.027]];
function jongbu(S){if(real(S)&&yr(S)<2005)return 0;const k=kk(S),q=S.re||[];let land=0,site=0,ho=S.home.k==='own'?E.house(S)*.68:0,apt=0;for(const r of q){const v=G.RE.value(S,r);if(r.t==='land')land+=v*.65;else if(r.t==='apt')apt+=v*.68;else if(r.t==='bld')site+=v*.6*.65}
 let t=prog(Math.max(0,land-5e4*k),[[15e4,.01],[45e4,.02],[INF,.03]],k)+prog(Math.max(0,site-8e5*k),[[2e6,.005],[4e6,.006],[INF,.007]],k);
 const h=ho+apt,free=apt?(real(S)&&yr(S)<2023?6e4:9e4*k):jb1(S);if(h>free)t+=prog((h-free)*.6,JH,k);return t*1.2}
// 자동차세(한 해치): 배기량으로 매기고 3년째부터 해마다 5%씩 깎아 준다
const carTax=(cc,y,ev)=>ev?13:cc*(cc<=1000?80:cc<=1600?140:200)*1.3*(1-Math.min(.5,Math.max(0,y-1)*.05))/1e4;
// ---------------------------------------------------- 증여와 상속
const giftFree=(S,rel)=>({sp:6e4,kid:5e3,minor:2e3}[rel])*kk(S);
function gift(S,x,prior,free){const k=kk(S),a=Math.max(0,prior-free),b=Math.max(0,prior+x-free);return Math.max(0,prog(b,INH,k)-prog(a,INH,k))*.97}
// n 순재산, fin 금융재산(빚 뺀 것), gifts 열 해 안에 준 것, gt 그때 낸 증여세, kids 자녀 수, sp 배우자가 있나
function inherit(S,o){const k=kk(S),all=Math.max(0,o.n)+o.gifts,share=o.sp?(o.kids?1.5/(1.5+o.kids):1):0,L=[['장례비',Math.min(1e3*k,all)]];
 if(o.sp&&!o.kids)L.push(['기초 공제',2e4*k]);else L.push(['일괄 공제',5e4*k]);
 if(o.sp)L.push(['배우자 공제',clamp(all*share,5e4*k,3e5*k)]);const f=Math.max(0,o.fin);if(f>0)L.push(['금융재산 공제',f<=2e3*k?f:clamp(f*.2,2e3*k,2e4*k)]);
 const ded=L.reduce((a,x)=>a+x[1],0),base=Math.max(0,all-ded),t0=prog(base,INH,k),tax=Math.max(0,t0-Math.min(o.gt||0,t0))*.97;let top=0;for(const[b,r]of INH){top=r;if(base<=b*k)break}return{all,ded:L,sub:ded,base,tax,top:base>0?top:0}}
// ==================================================== 건물과 땅
// p: 2026년 무렵 값(만원), u: 세놓는 칸, y: 한 해 임대료(값의 몇 배). 값과 임대료는 게임이 정했고, 오르내림은 전국 지가변동률을 따른다
const KIND={
shop:{n:'상가 한 칸',sn:'',p:3e4,u:1,y:.047,t:'bld',i:0,s:'아파트 단지 앞 1층. 나가면 임대료가 0이 된다'},
apt:{n:'세놓는 아파트',sn:' 아파트',p:0,u:1,y:.031,t:'apt',i:3,s:'전세를 끼면 적은 돈으로 산다. 전셋값이 내리면 돌려줄 돈이 문제다'},
bld:{n:'4층 건물',sn:' 4층 건물',p:22e4,u:4,y:.038,t:'bld',i:1,s:'동네 길가 건물. 네 칸이 한꺼번에 비는 일은 드물다'},
off:{n:'오피스 빌딩',sn:' 빌딩',p:18e5,u:12,y:.043,t:'bld',i:2,s:'큰길가 15층. 회사들이 세 든다. 관리하는 사람을 따로 둔다'},
farm:{n:'논밭',sn:' 논밭',p:12e3,u:0,y:.008,t:'farm',i:3,s:'농사짓는 사람만 살 수 있다. 오래 가꾸면 세금을 깎아 준다'},
lot:{n:'집 지을 땅',sn:' 땅',p:38e3,u:0,y:0,t:'land',i:4,s:'비워 두면 세금만 나간다. 건물을 지을 수 있다'},
stn:{n:'새 역 예정지 땅',sn:' 땅',p:26e3,u:0,y:0,t:'land',i:5,s:'역이 생기면 뛰고, 계획이 없어지면 주저앉는다'}};
// 전국 지가변동률(한 해 %). 출처는 facts3.js
const LAND={1987:14.67,1988:27.47,1989:31.97,1990:20.58,1991:12.78,1992:-1.27,1993:-7.38,1994:-.57,1995:.55,1996:.95,1997:.31,1998:-13.6,1999:2.94,2000:.67,2001:1.32,2002:8.98,2003:3.43,2004:3.86,2005:4.99,2006:5.62,2007:3.87,2008:-.32,2009:.96,2010:1.05,2011:1.17,2012:.96,2013:1.14,2014:1.96,2015:2.4,2016:2.7,2017:3.88,2018:4.58,2019:3.92,2020:3.68,2021:4.17,2022:2.73,2023:.82,2024:2.15,2025:2.25,2026:2.46};
const lr=j=>Math.pow(1+(LAND[ym(j)[0]]??2)/100,1/12),LI=[1];for(let j=1;j<N;j++)LI.push(LI[j-1]*lr(j));const L1=LI[N-1];for(let j=0;j<N;j++)LI[j]/=L1;
const cft=S=>clamp(1.07-D.cd[J(S)]*.014,.82,1.07);                                 // 금리가 오르면 건물 값이 눌린다
function init(S){if(S.re)return S;S.re=[];S.rn=0;S.tx=S.tx||blank();S.tx.a.i0=S.intr||0;S.tx.a.d0=S.dvs||0;
 if(real(S))S.lx=LI[J(S)];else{S.lx=LI[ix(1997,1)-1];for(let p=1;p<=S.p;p++)S.lx*=lr(S.seq[p])}S.cf=cft(S);if(S.car&&!S.cx)S.cx=mk(S,'sm',.35);return S}
const cur=S=>S.re||[],base=(S,r)=>r.k==='apt'?hprice(S,r.ht||'md'):KIND[r.k].p*S.lx*(r.t==='bld'?S.cf:1);
const full=(S,r)=>base(S,r)*r.f*(r.up||1),occ=r=>r.u?r.o/r.u:1;
const value=(S,r)=>r.bu?full(S,r)+r.bu.sp:full(S,r)*(r.u&&r.k!=='apt'?(.88+.12*occ(r))*(.9+.1*r.c/100):1)*(r.bad==='ill'?.94:1);
const val=S=>{let t=0;for(const r of cur(S))t+=value(S,r);return t},loan=S=>{let t=0;for(const r of cur(S))t+=r.ln||0;return t},dep=S=>{let t=0;for(const r of cur(S))t+=r.d||0;return t},eq=S=>val(S)-loan(S)-dep(S);
const rate=S=>E.mortRate(S)+.5,yl=(S,k)=>KIND[k].y?KIND[k].y+(k==='apt'?0:clamp((S.wcd??D.cd[J(S)])-3,-1,9)*.0016):0,LV=[.9,1,1.12],mkt=(S,r)=>full(S,r)*yl(S,r.k)/12/Math.max(1,r.u);   // 한 칸의 한 달 임대료
const rentNow=(S,r)=>r.k==='farm'?full(S,r)*KIND.farm.y*(r.self?1.6:1)/12:r.je?0:(r.q||0)*(r.o||0),cost=(S,r)=>r.bu?0:r.t==='bld'?full(S,r)*(r.k==='off'?.0095:.0065)/12:r.k==='apt'?full(S,r)*.002/12:full(S,r)*(r.self?.004:0)/12;
const rent=S=>cur(S).reduce((t,r)=>t+rentNow(S,r)-cost(S,r),0);
// 세 곳을 보여 준다. 서류를 떼어 봐야 흠이 보인다
const NAME={shop:['햇살상가','역앞상가','한마당상가','학교앞상가'],apt:['푸른숲','한들','별빛','호숫가'],bld:['은행나무길','우체국길','시장길','도서관길'],off:['중앙로','강변로','시청앞','대학로'],farm:['윗말','아랫말','샘골','버들골'],lot:['새말지구','언덕마을','솔내지구','물빛지구'],stn:['장터 앞','다리 건너','읍내 끝','철길 옆']};
function look(S,k){const Q=S.rs;if(Q&&Q.k===k&&S.p-Q.p<3)return Q;const K=KIND[k],nm=[...NAME[k]].sort(()=>rnd(S)-.5),a=[];
 for(let i=0;i<3;i++){const w=[4,9,18][Math.floor(rnd(S)*3)],y=[3,14,31][Math.floor(rnd(S)*3)];let f=1+({4:.09,9:0,18:-.08}[w])+(K.t==='bld'?{3:.06,14:0,31:-.08}[y]:0),dr={4:.0003,9:0,18:-.0002}[w],o=K.u,bad='';
  if(K.t==='bld'){for(let q=0;q<K.u;q++)if(rnd(S)<.14)o--}if(i===2&&rnd(S)<.75)bad=K.t==='bld'?'ill':K.t==='land'||K.t==='farm'?'blind':'';
  const ask=f*(bad?.9:1)*(.98+rnd(S)*.05);if(bad==='blind')f*=.45;a.push({n:nm[i],w,y,f,ask,dr,o:Math.max(0,o),bad,see:0,sz:.85+Math.round(rnd(S)*8)/20,ht:k==='apt'?(i===1?'sl':'md'):undefined})}
 if(K.t!=='apt'&&!a.some(l=>!l.bad)){a[0].bad='';a[0].f=a[0].ask}return S.rs={k,p:S.p,a}}
const ghost=(k,l)=>({k,t:KIND[k].t,ht:l.ht,f:l.f*(k==='apt'?1:l.sz),u:KIND[k].u,o:l.o,c:clamp(100-l.y*1.6,45,96),bad:l.bad});
const ask=(S,k,l)=>Math.round(base(S,{k,t:KIND[k].t,ht:l.ht})*(k==='apt'?1:l.sz)*l.ask*(KIND[k].t==='bld'?.9+.1*l.o/KIND[k].u:1));
// 빌릴 수 있는 돈: 값의 60%(땅은 50%)까지, 임대료가 이자의 1.5배는 되어야 한다
function lim(S,k,l,price){if(S.bankrupt&&S.p-S.bankrupt<60)return 0;const g=ghost(k,l),r=rate(S)/100,t=KIND[k].t,ry=mkt(S,g)*Math.max(1,l.o)*12;if(k==='apt')return Math.max(0,Math.round(Math.min(price*Math.min(.5,E.ltv(S)),Math.max(0,BK.inc(S)*12*.4-(BK.dsr(S)<9?BK.dsr(S)*BK.inc(S)*12:0))/(r+.02))));
 if(t==='bld')return Math.round(Math.min(price*.6,ry/(r*(!real(S)||J(S)>=ix(2018,3)?1.5:1.15))));return Math.max(0,Math.round(Math.min(price*.5,Math.max(0,BK.inc(S)*12*.4-(BK.dsr(S)<9?BK.dsr(S)*BK.inc(S)*12:0))/r)))}
const need=(S,k,price,ln,je)=>price*(1+acqRate(S,KIND[k].t==='bld'?'bld':KIND[k].t,price))+broke(KIND[k].t,price)-ln-(je?price*.6:0);
const have=S=>S.h.dep+(S.td||[]).reduce((t,d)=>t+d.a,0)+(S.sv?S.sv.paid:0);
function buy(S,k,l,o){const K=KIND[k],price=o.price,ln=Math.min(o.ln||0,lim(S,k,l,price)),a=price*acqRate(S,K.t,price),b=broke(K.t,price),nd=price+a+b-ln-(o.je?Math.round(price*.6):0);if(S.h.dep<nd)BK.need(S,nd);if(S.h.dep<nd-1)return null;S.h.dep-=nd;add(S,'acq',a);
 const g=ghost(k,l),r={...g,id:++S.rn,n:l.n+K.sn,dr:l.dr,w:l.w,p:S.p,p0:price,ac:a+b,ln,d:o.je?Math.round(price*.6):0,je:o.je?S.p:0,lv:1,q:0,in:0,ex:0,self:o.self?1:0,up:1};
 if(r.u&&!r.je)r.q=mkt(S,r)*(.94+rnd(S)*.1);if(k==='apt'&&!o.je)r.o=1;if(k==='stn')r.fate=[rnd(S)<.52?1:0,S.p+36+Math.floor(rnd(S)*72)];cur(S).push(r);S.rs=null;mind(S,k==='off'?12:6);return r}
// 팔 때 남는 돈
function quote(S,r,q=1){const v=value(S,r)*q,b=broke(r.t,v),gain=v-b-r.p0-r.ac-(r.cx||0),c=cgt(S,{t:r.t,gain,months:S.p-(r.np??r.p),self:r.self,price:v});return{v,b,gain,tax:c.tax,c,net:v-b-c.tax-(r.ln||0)-(r.d||0)}}
function sell(S,r,q=1){const o=quote(S,r,q);S.re=cur(S).filter(x=>x!==r);add(S,'cgt',o.tax);S.sold=(S.sold||0)+1;S.h.dep+=o.net;if(S.h.dep<0){const x=-S.h.dep;S.h.dep=0;E.cover(S,x)}return o}
// 돈이 모자라 급하게 팔 때: 남는 돈이 많은 것부터
function fire(S,x){const did=[];while(S.h.dep<x&&cur(S).length){const L=cur(S).map(r=>[r,quote(S,r,.85).net]).filter(a=>a[1]>0).sort((a,b)=>a[1]-b[1]),p=L.find(a=>a[1]>=x)||L.at(-1);if(!p)break;const o=quote(S,p[0],.85);S.re=cur(S).filter(y=>y!==p[0]);add(S,'cgt',o.tax);S.h.dep+=o.net;did.push(p[0].n+' 급하게 팔기')}return did}
const repay=(S,r,x)=>{x=Math.min(x,r.ln,S.h.dep);S.h.dep-=x;r.ln-=x;return x};
const fixCost=(S,r)=>Math.round(full(S,r)*(r.k==='off'?.02:.03)*(1.25-r.c/100)),fix=(S,r)=>{const c=fixCost(S,r);cash(S,-c);r.ex+=c;r.cx=(r.cx||0)+c*.6;r.c=100;r.q*=1.03;return c};
const buildCost=(S,r)=>Math.round(full(S,r)*1.2);
function build(S,r,ln){const c=buildCost(S,r);ln=Math.min(ln||0,Math.round(c*.6));if(S.h.dep<c-ln)BK.need(S,c-ln);if(S.h.dep<c-ln-1)return 0;S.h.dep-=c-ln;r.ln+=ln;r.bu={p:S.p+12,sp:c,c};return c}
// ---------------------------------------------------- 자동차
// k: 2026년 평균 연봉의 몇 배, cc 배기량, m: 기름값과 보험료(준중형이 1)
const CAR={used:{n:'중고 소형차',k:.16,cc:1500,m:1,i:5,s:'굴러가면 된다'},lt:{n:'경차',k:.28,cc:998,m:.75,i:0,s:'세금과 주차비가 가장 싸다'},sm:{n:'준중형차',k:.43,cc:1598,m:1,i:1,s:'가장 많이 타는 크기'},md:{n:'중형차',k:.6,cc:1999,m:1.15,i:2,s:'식구가 넷이면 넉넉하다'},ev:{n:'전기차',k:.86,cc:0,ev:1,m:.7,i:4,from:ix(2017,1),s:'기름값이 적게 들고 세금도 싸다'},lux:{n:'고급 대형차',k:1.5,cc:2999,m:1.8,i:3,s:'남들이 문을 열어 준다'}};
const CX=[[1988,3.2],[1992,2],[1997,1.25],[2008,1.05],[2026,1]],carX=S=>{if(!real(S))return 1;const y=yr(S);for(let i=1;i<CX.length;i++)if(y<=CX[i][0]){const[a,b]=CX[i-1],[c,d]=CX[i];return b+(d-b)*clamp((y-a)/(c-a),0,1)}return 1},carP=(S,k)=>Math.round(S.wg*CAR[k].k*carX(S)),carOpen=(S,k)=>!CAR[k].from||!real(S)||J(S)>=CAR[k].from;
const mk=(S,k,q=1)=>{const v=carP(S,k);return{k,p0:v,v:v*q,p:S.p-(q<1?48:0)}},carV=S=>S.cx?S.cx.v:0,carAge=S=>S.cx?(S.p-S.cx.p)/12+(S.cx.k==='used'?8:0):0,carSell=S=>carV(S)*.93;
function carBuy(S,k,hal){const p=carP(S,k),t=k==='lt'?0:CAR[k].ev?Math.max(0,p*.07-140*kk(S)):p*.07,g=S.cx?carSell(S):0;S.cx=null;const ln=hal?Math.round(p*.8):0;if(ln){if(S.cl<1)S.clk={k:'eq',n:60};S.cl+=ln}cash(S,g-p-t+ln);add(S,'acq',t);S.car=1;S.cx=mk(S,k);S.cx.v=p*(k==='used'?.95:.93);return{p,t,g,ln}}
function carOut(S){const g=carSell(S);S.cx=null;S.car=0;S.h.dep+=g;return g}
const carM=S=>S.car?S.wg/12*.05*(S.cx?CAR[S.cx.k].m:1)*(carAge(S)>10?1.25:1):0,carYear=S=>S.cx?carTax(CAR[S.cx.k].cc,carAge(S),CAR[S.cx.k].ev)*(real(S)?1:kk(S)):0;
// ==================================================== 한 달
function index(S){const j=J(S);S.lx*=lr(j);S.cf+=(cft(S)-S.cf)*.07;S.wcd=S.wcd==null?D.cd[j]:S.wcd+(D.cd[j]-S.wcd)*.05}
// 건물 안에서 생기는 일(값, 세입자). 카드로 보여 줄 일은 C에 넣는다
function step(S,C,y,m){const e=clamp(S.k12||0,-.4,.4),quiet=()=>!C.length&&S.p-(S.rec||-99)>=(S.fast?11:7);
 for(const r of cur(S)){r.f*=1+(r.dr||0);
  if(r.bu){if(S.p>=r.bu.p){const over=rnd(S)<.35?r.bu.c*(.12+rnd(S)*.12):0;if(over){E.cover(S,over);r.ex+=over}const v=r.bu.c;delete r.bu;const lot=KIND.lot.p*S.lx*r.f;r.k='bld';r.t='bld';r.u=4;r.o=1;r.c=100;r.cx=(r.cx||0)+v+over;r.np=S.p;r.n=r.n.replace(/ 땅$/,' 새 건물');r.f=(lot+v*1.12)/(KIND.bld.p*S.lx*S.cf)/.91;r.q=mkt(S,r)*1.05;C.push({t:'re',e:'built',id:r.id,x:Math.round(over)});S.rec=S.p}continue}
  if(r.sale&&S.p>=r.sale.p){const n=r.n,o=sell(S,r,r.sale.q);C.push({t:'re',e:'sold',n,o:{v:o.v,b:o.b,gain:o.gain,tax:o.tax,net:o.net,why:o.c.why,ln:r.ln,d:r.d}});S.log.push([S.p,n,won(o.v)+'원에 팔았다']);continue}
  if(r.k==='apt'){if(r.je){if(S.p-r.je>=24){const nd=Math.round(full(S,r)*.6),x=nd-r.d;r.je=S.p;const o=r.d;r.d=nd;if(x>=0)S.h.dep+=x;else E.cover(S,-x);if(Math.abs(x)>o*.03&&quiet()){C.push({t:'re',e:'je',id:r.id,x:Math.round(x),o:Math.round(o)});S.rec=S.p}}continue}}
  if(r.u){r.c=Math.max(5,r.c-(r.k==='apt'?.12:.22));let go=0,inn=0;const lv=[.6,1,1.8][r.lv],pl=.012*lv*(1-e*1.6)*(r.c<45?1.6:1),pf=clamp(.17*[1.5,1,.5][r.lv]*(1+e*1.4)*(r.c<45?.6:1)*(r.w>15?.8:1),.02,.6);
   for(let i=0,n=r.o;i<n;i++)if(rnd(S)<pl){r.o--;go++}for(let i=0,n=r.u-r.o-go;i<n;i++)if(rnd(S)<pf){r.o++;inn++}
   const q=mkt(S,r)*LV[r.lv];if(inn)r.q+=(q-r.q)*inn/r.u;if(m===1&&r.q<q)r.q=Math.min(q,r.q*(1+(real(S)&&yr(S)<2002?.2:real(S)&&J(S)<ix(2018,1)?.09:.05)));if(m===1&&r.q>q*1.05)r.q*=.97;
   if(r.k!=='apt')r.em=r.o?0:(r.em||0)+1;if(go&&r.o===0&&r.k!=='off'&&quiet()){C.push({t:'re',e:'empty',id:r.id});S.rec=S.p}}
  if(r.fate&&S.p>=r.fate[1]){const ok=r.fate[0];r.fate=null;r.up=(r.up||1)*(ok?1.7+rnd(S)*.6:.62);r.dr=ok?.0008:-.0004;C.push({t:'re',e:ok?'stn1':'stn0',id:r.id});S.rec=S.p}
  if(quiet()&&S.p-r.p>8&&rnd(S)<.05){const L=G.REV?Object.keys(G.REV).filter(k=>G.REV[k].c(S,r)&&S.p-((S.rv=S.rv||{})[k]??-999)>70):[];if(L.length){const k=L[Math.floor(rnd(S)*L.length)];S.rv[k]=S.p;S.rec=S.p;C.push({t:'life',id:'rv_'+k,x:r.id})}}}
 }
function wear(S){const c=S.cx;if(!c)return;const a=(S.p-c.p)/12;c.v*=c.k==='used'?.989:a<1?.983:a<5?.9885:.991;c.v=Math.max(c.v,c.p0*.03)}
// 들어오고 나가는 돈. 세금은 달마다 다르다
function flow(S,m){let inn=0,out=0,i=0;for(const r of cur(S)){const a=rentNow(S,r),b=cost(S,r),n=(r.ln||0)*rate(S)/1200;inn+=a;out+=b;i+=n;r.in+=a;r.ex+=b+n;S.tx.a.rent+=a-b-n-(r.t==='bld'?r.p0*.4/40/12:0);if(r.bad==='ill'&&r.kn&&m===10){const f=full(S,r)*.004;out+=f;r.ex+=f}}
 const T={};if(m===1)roll(S);if(m===5){const t=may(S);if(t.rent+t.fin>.05)T.rent=t.rent+t.fin;if(t.ovs>.05)T.ovs=t.ovs}
 if(m===6||m===12){const t=carYear(S)/2;if(t>0)T.car=t}
 if(m===7||m===9){let t=0;for(const r of cur(S)){const x=ptax(S,r.t,value(S,r))/2;t+=x;r.ex+=x;S.tx.a.rent-=r.t==='bld'?x:0}if(t>0)T.hold=t}
 if(m===12){const t=jongbu(S);if(t>.5)T.jb=t}let tx=0;for(const k in T){add(S,k,T[k]);tx+=T[k]}S.txm=T;return{inn,out,i,tx}}
// 처음 내는 큰 세금은 한 번씩 카드로 설명한다
function first(S,C){const s=S.tx.seen;for(const k of['jb','rent','ovs'])if(S.txm&&S.txm[k]>S.wg*.0015&&!s[k]){s[k]=S.p;C.push({t:'tax1',k,x:Math.round(S.txm[k]*10)/10});return}}
// 사는 집을 팔 때 내는 양도세
const homeTax=S=>S.home.k!=='own'?0:cgt(S,{t:'home',gain:E.house(S)*.996-S.home.paid*1.015,months:S.p-S.home.since,price:E.house(S)}).tax;
G.TAX={KEY,INC,INH,prog,inc,wb,add,sum,total,noInc,may,cgt,acqRate,broke,ptax,jongbu,carTax,giftFree,gift,inherit,kk,k1,yr,real,fin0,hi1,jb1,ovs,stk,homeTax,first,blank,W26};
G.RE={KIND,CAR,LAND,LI,init,value,full,val,loan,dep,eq,rate,yl,mkt,LV,rentNow,cost,rent,look,ghost,ask,lim,need,have,buy,quote,sell,fire,repay,fixCost,fix,buildCost,build,occ,carP,carOpen,carV,carAge,carSell,carBuy,carOut,carM,carYear,index,step,wear,flow};
})(typeof window!=='undefined'?window:globalThis);

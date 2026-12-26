// 회사 주식. 회사는 지어냈지만 움직이는 원리는 실제 주식 공부 내용 그대로: 시장, 금리·환율, 실적, 소식, 그 밖의 흔들림.
(function(G){'use strict';
const E=G.E,{A,D,J,rnd,pick,clamp,ix,ym,won,mind,cash,KRST,LIQ}=E,ln=Math.log,ex=Math.exp,nrm=S=>Math.sqrt(-2*ln(1-rnd(S)))*Math.cos(6.2831853*rnd(S));
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+(c>=0xac00&&c<=0xd7a3?((c-0xac00)%28?a:b):b)};
// b 시장 따라 움직이는 정도, per·pbr 보통 값, cyc 경기 타는 정도, d 부채비율, po 배당 성향, fx 환율, rt 금리(1%p마다), us 미국 기술주, h 집값, gr 자라는 회사
const SEC={
chip:{n:'반도체',ic:6,b:1.3,per:13,pbr:1.5,cyc:.5,d:90,po:.15,fx:.25,rt:-.008,us:.2,h:0,s:'반도체를 만들어 수출한다. 경기에 따라 크게 벌고 크게 준다.',g:['큰 전자회사와 3년 납품 계약을 했다','새 공정이 예정보다 빨리 자리 잡았다'],x:['공장 정전으로 한 달 물량을 버렸다','주문이 줄어 창고에 재고가 쌓였다']},
car:{n:'자동차',ic:7,b:1.05,per:9,pbr:.8,cyc:.35,d:150,po:.22,fx:.3,rt:-.008,us:0,h:0,s:'차를 만들어 절반 넘게 수출한다. 환율이 오르면 남는 돈이 커진다.',g:['새 차 예약이 두 달 치 밀렸다','해외 공장이 돌아가기 시작했다'],x:['브레이크 문제로 차를 거둬들인다','파업으로 공장이 3주 멈췄다']},
bank:{n:'은행',ic:8,b:1.1,per:7,pbr:.5,cyc:.25,d:900,po:.3,fx:-.05,rt:.012,us:0,h:.2,bank:1,s:'예금을 받아 빌려주고 이자 차이로 번다. 금리가 오르면 유리하지만 경기가 나쁘면 떼인다.',g:['떼일 뻔한 대출이 돌아왔다','자기 주식을 사서 없애기로 했다'],x:['큰 건설사에 빌려준 돈이 묶였다','직원이 고객 돈을 빼돌린 것이 드러났다']},
build:{n:'건설',ic:9,b:1.25,per:8,pbr:.6,cyc:.45,d:280,po:.15,fx:0,rt:-.018,us:0,h:.9,s:'아파트와 길을 짓는다. 집값과 금리에 매여 있고 빚이 많다.',g:['큰 재개발 공사를 따냈다','해외에서 플랜트를 수주했다'],x:['다 지은 아파트가 안 팔린다','현장 사고로 공사가 멈췄다']},
food:{n:'식품',ic:10,b:.55,per:13,pbr:1.1,cyc:.08,d:90,po:.3,fx:-.12,rt:-.004,us:0,h:0,s:'매일 먹는 것을 판다. 경기가 나빠도 덜 줄지만 밀과 설탕을 달러로 산다.',g:['새 라면이 품절됐다','해외 매장에서 주문이 늘었다'],x:['밀값이 올라 남는 돈이 줄었다','이물질이 나와 제품을 거둬들였다']},
drug:{n:'제약',ic:11,b:.7,per:18,pbr:1.7,cyc:.08,d:70,po:.2,fx:-.05,rt:-.01,us:0,h:0,s:'병원과 약국에 약을 판다. 경기를 덜 탄다.',g:['새 약이 건강보험에 올랐다','다른 나라에 약 기술을 팔았다'],x:['약값이 한꺼번에 깎였다','부작용 신고로 판매를 멈췄다']},
bio:{n:'신약 개발',ic:11,b:.95,per:60,pbr:5,cyc:.1,d:40,po:0,fx:0,rt:-.022,us:.2,h:0,gr:1,loss:1,s:'아직 파는 약이 없다. 임상 결과 하나에 값이 몇 배가 되거나 반의반이 된다.',g:['해외 학회에서 중간 결과를 발표했다'],x:['개발비가 떨어져 간다']},
net:{n:'인터넷·게임',ic:12,b:1.15,per:26,pbr:3.6,cyc:.15,d:40,po:.06,fx:0,rt:-.02,us:.25,h:0,gr:1,s:'이용자가 늘면 비용은 그대로인데 이익만 는다. 앞날을 미리 당겨 온 값이라 금리에 약하다.',g:['새 서비스 이용자가 천만 명을 넘었다','새 게임이 매출 1위에 올랐다'],x:['기대하던 새 게임이 두 해 늦어진다','개인정보가 새어 나가 벌금을 맞았다']},
tel:{n:'통신',ic:13,b:.5,per:10,pbr:.9,cyc:.05,d:120,po:.5,fx:0,rt:-.006,us:0,h:0,s:'매달 요금이 들어온다. 크게 자라지 않는 대신 배당을 많이 준다.',g:['새 통신망 가입자가 빠르게 늘었다','배당을 늘리기로 했다'],x:['정부가 요금을 내리라고 했다','전국 통신이 하루 끊겼다']},
air:{n:'항공',ic:14,b:1.2,per:9,pbr:.9,cyc:.55,d:420,po:.05,fx:-.45,rt:-.015,us:0,h:0,s:'비행기를 빚으로 산다. 기름값과 빚을 달러로 내서 환율이 오르면 힘들다.',g:['휴가철 좌석이 모두 팔렸다','새 하늘길을 배정받았다'],x:['기름값이 크게 올랐다','비행기 고장으로 한 달 결항했다']},
steel:{n:'철강',ic:15,b:1.05,per:8,pbr:.6,cyc:.45,d:110,po:.28,fx:.08,rt:-.005,us:0,h:.1,s:'철을 만든다. 온 세계 경기를 따라 몇 해씩 좋고 몇 해씩 나쁘다.',g:['조선사들이 철판을 앞다퉈 샀다','원료값이 내려 남는 돈이 커졌다'],x:['싼 수입 철이 밀려 들어왔다','용광로 수리로 물량이 줄었다']},
ship:{n:'조선',ic:16,b:1.15,per:10,pbr:.8,cyc:.6,d:300,po:.08,fx:.25,rt:-.01,us:0,h:0,s:'배를 주문받아 2~3년 걸려 짓는다. 좋을 때와 나쁠 때가 아주 길다.',g:['큰 배 열 척을 한꺼번에 주문받았다','비싼 가스 운반선을 따냈다'],x:['싸게 받은 옛 주문에서 손해가 났다','배를 주문한 회사가 부도났다']},
power:{n:'전력',ic:17,b:.5,per:9,pbr:.5,cyc:.2,d:180,po:.33,fx:-.25,rt:-.006,us:0,h:0,s:'전기를 판다. 요금은 정부가 정하고 연료는 달러로 산다.',g:['전기 요금을 올릴 수 있게 됐다','연료값이 크게 내렸다'],x:['요금은 묶이고 연료값만 올랐다','발전소 한 곳이 멈췄다']},
sign:{n:'안내사인',ic:18,b:.75,per:9,pbr:.9,cyc:.3,d:130,po:.15,fx:0,rt:-.006,us:0,h:.15,s:'지하철역 안내사인을 만든다. 새 노선 공사를 따는 해에 이익이 몰린다.',g:['새 지하철 노선 사인을 통째로 맡았다','공항 안내사인 교체를 따냈다'],x:['노선 개통이 한 해 밀렸다','알루미늄 값이 올랐다']},
mart:{n:'마트',ic:19,b:.8,per:12,pbr:1,cyc:.15,d:130,po:.2,fx:-.05,rt:-.006,us:0,h:.1,s:'전국에 큰 마트를 열었다. 사람들 지갑 사정을 그대로 탄다.',g:['새 점포가 첫 달부터 남겼다','자기 상표 물건이 잘 팔린다'],x:['온라인으로 손님이 빠져나간다','한 달에 두 번 문을 닫게 됐다']},
batt:{n:'배터리',ic:20,b:1.3,per:32,pbr:3.5,cyc:.35,d:130,po:.03,fx:.12,rt:-.02,us:.25,h:0,gr:1,s:'전기차에 들어가는 배터리를 만든다. 기대가 값에 많이 들어 있다.',g:['자동차 회사와 5년 납품 계약을 했다','새 공장을 짓기로 했다'],x:['불이 나 제품을 거둬들인다','전기차가 덜 팔려 주문이 줄었다']},
ai:{n:'인공지능',ic:21,b:1.4,per:40,pbr:5,cyc:.2,d:50,po:0,fx:.05,rt:-.022,us:.4,h:0,gr:1,s:'회사들에 인공지능을 빌려준다. 다들 미래라고 하는데 아직 많이 벌지는 못한다.',g:['큰 은행이 이 회사 것을 쓰기로 했다','사용량이 석 달 만에 두 배가 됐다'],x:['더 싼 경쟁사가 나왔다','서버 값이 버는 돈보다 많다']}};
// [이름, 업종, 크기 0작다 1보통 2크다, 상장 해(실제판), 예비]
const CO=[['두루반도체','chip',2,0],['새길칩스','chip',0,0],['온누리자동차','car',2,0],['든든부품','car',0,0],['다온은행','bank',2,0],['마루은행','bank',1,0],['높은집건설','build',1,0],['터전건설','build',1,0],['밥심식품','food',1,0],['단짠제과','food',0,0],['늘봄제약','drug',1,0],['이음통신','tel',2,0],['하늘길항공','air',1,0],['무쇠제철','steel',2,0],['큰배조선','ship',2,0],['등불전력','power',2,0],['길잡이사인','sign',0,0],['장날마트','mart',1,1993],['모아넷','net',1,1999],['새싹바이오','bio',0,2000],['놀이터게임즈','net',0,2002],['번개배터리','batt',1,2011],['곰곰에이아이','ai',0,2017],['새벽전자','chip',1,0,1],['푸른언덕건설','build',1,0,1],['구름항공','air',0,0,1],['두손식품','food',1,0,1],['한결은행','bank',1,0,1],['빛고리바이오','bio',0,0,1]];
const COL=['#2d5fa8','#5b8bd0','#8a5a2b','#b98a5a','#1f6f5c','#4f9a86','#a8622a','#c98a52','#d0a02a','#e0bc5c','#8a4fa0','#2a8a9a','#5a7fb8','#6a6f78','#345a8a','#c9a227','#1d2f55','#b0483a','#3f9a4a','#b05a90','#7fb04a','#6a9a1f','#5a4fb0','#4a6fa0','#9a7a4a','#7a9ac0','#c0a050','#3a7a6a','#a070b0'];
CO.forEach((c,i)=>{const a='c'+i;A[a]={n:c[0],s:SEC[c[1]].n,c:COL[i],fee:.003,co:i,m:SEC[c[1]].s};KRST.push(a);LIQ.splice(3,0,a)});
const sec=i=>SEC[CO[i][1]],eraD=S=>{if(S.mode==='mix')return 1.1;const y=ym(J(S))[0];return y<1998?1.9:y<2002?1.9-(y-1997)*.18:1},VOL=[.066,.05,.038];
// ---------------------------------------------------- 상장
function list(S,i,o={}){const s=sec(i),z=CO[i][2],K=S.mk,per=s.per*ex(nrm(S)*.16),pr=Math.round(ex(ln([7000,16000,34000][z])+nrm(S)*.45)/50)*50,cap=[450,3200,16000][z]*ex(nrm(S)*.35)*Math.pow(S.wg/520,.8),e0=pr/per/ex(s.b*(K.m-K.ms)),d=Math.round((s.bank?900:s.d*eraD(S))*ex(nrm(S)*.28)),
 c={on:1,t0:S.p,pr,sh:cap*1e8/pr,e0,ms0:K.ms,bps:pr/(s.pbr*ex(nrm(S)*.2)),x:0,e:0,c:nrm(S)*.7,g:nrm(S)*.085+(s.gr?.06:0),d,d0:d,po:s.po*(.7+rnd(S)*.6),q:[],bk:0,pu:0,ph:0,st:0,nw:[],w:[],r:1,T:0};
 let cc=c.c;for(let k=0;k<8;k++){c.q.unshift(prof(S,s,c,cc,-(k)*c.g/4));cc=cc*.75+nrm(S)*.5}
 c.T=.15*s.cyc*c.c;c.x=c.T;S.co[i]=c;S.hl['c'+i]=[pr];if(o.ipo){const u=clamp(.13+nrm(S)*.26,-.4,.9);c.x+=u;c.pr*=ex(u);c.ip=u}return c}
const prof=(S,s,c,cy,lag=0)=>{const base=c.e0*ex(s.b*(S.mk.ms-c.ms0)+c.e+lag)/4,cd=D.cd[J(S)],intr=s.bank?0:clamp((cd-5)/100*c.d/100*1.1,0,1.3);let v=base*(1+s.cyc*cy*1.15-intr);if(s.loss&&!c.ok)v=-Math.abs(base)*(1.6+cy*.3);return v};
function init(S){S.co=S.co||{};S.sec=S.sec||{};S.hl=S.hl||{};S.why={};S.jr={};S.sk={};S.pk=null;S.fxh=[];S.cdh=[];const j=J(S);
 if(S.mode==='mix')S.mk={m:0,ms:-.08};else{let ms=ln(D.ks[0])-.1,m=ms;for(let k=0;k<=j;k++){m=ln(D.ks[k]);ms+=(m-ms)/20}S.mk={m,ms}}
 for(const k in SEC)S.sec[k]=nrm(S)*.6;const y=S.mode==='mix'?9999:ym(j)[0];CO.forEach((c,i)=>{if(!c[4]&&c[3]<=(S.mode==='mix'?0:y))list(S,i)});
 S.ipoq=CO.map((c,i)=>c[3]&&!S.co[i]&&!c[4]?[i,S.mode==='mix'?20+Math.floor(rnd(S)*250):Math.max(S.p+3,ix(c[3],2+Math.floor(rnd(S)*9))-S.seq[0])]:0).filter(Boolean)}
// ---------------------------------------------------- 숫자 읽기
const sum=a=>a.reduce((x,y)=>x+y,0),ttm=c=>sum(c.q.slice(-4)),prev=c=>sum(c.q.slice(-8,-4)),live=S=>CO.map((_,i)=>i).filter(i=>S.co[i]&&S.co[i].on===1);
function read(S,i){const c=S.co[i],s=sec(i),t=ttm(c),p=prev(c),h=S.hl['c'+i]||[],ch=n=>h.length>n?h.at(-1)/h.at(-1-n)-1:h.length>1?h.at(-1)/h[0]-1:0,per=t>0?c.pr/t:null,sp=s.per*ex(s.b*(S.mk.m-S.mk.ms)*.8),g=p>0&&t>0?t/p-1:t>p?.99:-.99,dy=t>0?c.po*t/c.pr:0;
 return{c,s,i,n:CO[i][0],sn:s.n,ic:s.ic,pr:c.pr,cap:c.pr*c.sh/1e8,eps:t,pe:p,per,sp,rel:per?per/sp:null,pbr:c.pr/Math.max(1,c.bps),g,turn:t>0&&p<=0?1:t<=0&&p>0?-1:0,dy,d:c.d,roe:t/Math.max(1,c.bps),m1:ch(1),m3:ch(3),m6:ch(6),m12:ch(12),vol:VOL[CO[i][2]]*3.5+s.b*.2,size:CO[i][2],h,down2:c.q.length>5&&c.q.at(-1)<c.q.at(-5)&&c.q.at(-2)<c.q.at(-6)}}
const CG=['증권사들이 이익 예상을 올려 잡았다','큰손이 주식을 5% 넘게 샀다고 신고했다','자기 주식을 사들이기 시작했다','비용을 줄여 남는 돈이 늘었다','경쟁 회사 하나가 사업을 접었다','나라 지원 대상에 뽑혔다','신용등급이 한 단계 올랐다','외국인이 석 주 내리 사들였다','사장이 자기 돈으로 회사 주식을 샀다'],CX=['증권사들이 이익 예상을 내려 잡았다','큰손이 가진 주식을 팔고 나갔다','세무조사를 받았다','소송에서 져 돈을 물어 준다','대주주 집안이 자리를 두고 다툰다','핵심 직원들이 한꺼번에 그만뒀다','신용등급이 한 단계 내려갔다','외국인이 석 주 내리 팔았다','담합으로 큰 벌금을 맞았다'];
const news=(S,c,s,g)=>{const u=new Set(c.nw.map(n=>n[1])),f=a=>a.filter(t=>!u.has(t)),a=f(g?s.g:s.x),b=f(g?CG:CX);return pick(S,a.length&&rnd(S)<.5?a:b.length?b:g?s.g:s.x)};
const say=(S,c,t,k)=>{c.nw.push([S.p,t,k]);if(c.nw.length>5)c.nw.shift()};
// ---------------------------------------------------- 한 달
function step(S,C,y,m){const j=J(S),K=S.mk,f=(v,a,b)=>clamp(v,a,b),rm=ln(E.ret(S,'ks')/(1+.015/12)),dfx=f(ln(D.fx[j]/D.fx[j-1]),-.2,.2),dcd=f(D.cd[j]-D.cd[j-1],-1.5,1.5),us=f(ln(D.nd[j]/D.nd[j-1]),-.25,.25)-.01,dh=f(ln(D.na_h[j]/D.na_h[j-1]),-.05,.05)-.003,rep=m===3||m===5||m===8||m===11;
 S.fxh.push(+ln(D.fx[j]/D.fx[j-1]).toFixed(4));S.cdh.push(+(D.cd[j]-D.cd[j-1]).toFixed(2));if(S.fxh.length>6){S.fxh.shift();S.cdh.shift()}K.m+=rm;K.ms+=(K.m-K.ms)/20;
 if(rep)for(const k in SEC)S.sec[k]=S.sec[k]*.8+nrm(S)*.5;const L=live(S),nl=L.length;let paid=0;S.qr=rep?[]:null;
 for(const i of L){const c=S.co[i],s=sec(i),v=VOL[CO[i][2]],a='c'+i,held=S.h[a]>0,w=[s.b*rm-(s.b*s.b-s.b)*.003,0,0,0,0],x0=c.x;let n;
  const mac=s.fx*dfx+s.rt*dcd+s.us*us+s.h*dh;c.bk+=mac;w[1]=mac*.5;                                  // 금리·환율: 값에는 절반만 바로, 실적에는 나중에 다
  const pe=nrm(S)*v,tr=nrm(S)*v*.4;c.e+=pe*.95-v*v*.6-.001;w[3]=pe;w[4]=tr-v*v*.6-.001;                              // 진짜 소식과 그냥 흔들림
  if(Math.abs(pe)>v*1.75){n=pe>0;say(S,c,news(S,c,s,n),n?1:-1)}
  if(rep){const e0=c.e,T0=c.T;if(rnd(S)<.055)c.g=nrm(S)*.085+(s.gr&&S.p-c.t0<120?.06:0);c.e+=c.g/4+c.bk*.55+nrm(S)*.03;c.bk*=.45;c.c=c.c*.74+S.sec[CO[i][1]]*.28+f(S.k12||0,-.5,.5)*.5+nrm(S)*.26;
   const q=prof(S,s,c,c.c);c.q.push(q);if(c.q.length>16)c.q.shift();c.bps=Math.max(c.bps*.3,c.bps+q*(1-(q>0?c.po:0)));const base=s.bank?900:c.d0/eraD({mode:S.mode,seq:S.seq,p:Math.max(c.t0,0)})*eraD(S);c.d=clamp(c.d+(q<0?c.d*.09+8:(base-c.d)*.09),15,1600);
   c.T=c.e+.15*s.cyc*c.c;const su=(c.e-e0)*.45+(c.T-T0-(c.e-e0));w[2]+=su;S.qr.push(i);
   const R=c.q.at(-1),P=c.q.at(-5);c.ls=R<0?(P<0?0:-1):P<=0?1:R/P-1;if(held&&Math.abs(su)>.075)c.sho=su}
  c.T=c.e+.15*s.cyc*c.c;w[2]+=(c.T-c.x)*.015;                                                                 // 실적을 뒤늦게 따라가기
  if(m===4&&c.po&&held){const dy=Math.max(0,ttm(c))*c.po/c.pr,g=S.h[a]*dy*.846;S.h.dep+=g;paid+=g;S.dvs=(S.dvs||0)+g;if(G.TAX&&S.tx)G.TAX.add(S,'int',g/.846*.154)}
  // 특별한 일
  if(c.tr===S.p){const ok=rnd(S)<.58;const u=ok?.75+rnd(S)*.35:-1.0-rnd(S)*.4;w[3]+=u;c.e+=u*.9;c.ok=ok?1:c.ok;c.tr=0;say(S,c,ok?'마지막 임상에 성공했다. 이제 약을 팔 수 있다':'마지막 임상에 실패했다. 약효를 증명하지 못했다',ok?1:-1);if(held)C.push({t:'life',id:'c_trialr',x:{i,ok}})}
  if(s.loss&&!c.tr&&!c.ok&&S.p-c.t0>8&&rnd(S)<.035){c.tr=S.p+3;say(S,c,'석 달 뒤 마지막 임상 결과가 나온다',0);if(held)C.push({t:'life',id:'c_trial',x:{i}})}
  if(c.ph>0){c.ph--;const u=c.ph>=2?.24+rnd(S)*.2:c.ph===1?-c.pu*.6:-c.pu*.85;c.pu+=u;w[4]+=u;if(c.ph===3)say(S,c,"거래소가 급등 이유를 묻자 '중요한 공시 없음'이라고 답했다",0);if(c.ph===1)say(S,c,'이유 없이 오르던 주가가 하한가로 돌아섰다',-1)}
  else if(!c.st&&CO[i][2]===0&&!c.tr&&S.p>14&&S.p-(S.lpu||-60)>26&&rnd(S)<.02){c.ph=6;S.lpu=S.p;if(!held&&S.p-(S.lastE||0)>2&&S.h.dep>20)S.pq={i,p:S.p+2}}
  if(c.st===1&&S.p>=c.due){if(rnd(S)<.5&&nl>11){c.on=2;c.off=S.p;const b=S.h[a]||0;c.r=.05;c.pr*=.05;c.lz=1;say(S,c,'상장폐지. 거래소에서 사라졌다',-1);if(b>0){const g=b*.05;S.h.dep+=g;delete S.h[a];delete S.cst[a];mind(S,-10);jr(S,a,g/Math.max(1,b)-1);C.push({t:'life',id:'c_gone',x:{i,b:Math.round(b),g:Math.round(g)}})}S.rq=(S.rq||0)+1;const nx=CO.findIndex((q,k)=>q[4]&&!S.co[k]);if(nx>=0&&!S.ipoq.some(q=>q[0]===nx))S.ipoq.push([nx,S.p+18+Math.floor(rnd(S)*24)]);continue}c.st=0;c.d*=.55;w[3]+=.25;c.e+=.1;c.d0=Math.min(c.d0,220);say(S,c,'새 돈을 받아 관리종목에서 벗어났다',1)}
  else if(!c.st&&!c.ph){const bad=c.q.slice(-3).filter(q=>q<0).length,cd=D.cd[j],z=s.bank?(cd>15?1.6:0)+(S.k12<-.4?.6:0):(c.d-330)/240+(s.loss?0:bad*.55)+(cd>14?.6:0)-1.1;if(z>0&&rnd(S)<Math.min(3,z)*.011&&nl>11){c.st=1;c.due=S.p+3+Math.floor(rnd(S)*3);w[3]-=.45;c.e-=.35;say(S,c,s.bank?'나라에서 정한 안전 기준에 못 미쳐 관리종목이 됐다':'회계사가 의견을 거절해 관리종목이 됐다',-1);if(held)C.push({t:'life',id:'c_warn',x:{i}})}
   else if(!s.bank&&c.d>260&&rnd(S)<.012){w[3]-=.14;c.e-=.09;c.d*=.68;c.d0*=.8;c.sh*=1.15;say(S,c,'새 주식을 찍어 빚을 갚기로 했다(유상증자)',-1)}}
  const t=sum(w),r=clamp(ex(t),.12,4);c.x+=w[1]+w[2]+w[3]+w[4]-(c.ph||c.pu?0:0);if(c.pu&&!c.ph)c.pu=0;c.r=r;c.pr*=r;c.w.push(w.map(z=>+z.toFixed(3)));if(c.w.length>12)c.w.shift();
  if(c.pr>600000){c.pr/=10;c.sh*=10;c.e0/=10;c.bps/=10;c.q=c.q.map(z=>z/10);S.hl[a]=S.hl[a].map(z=>z/10);say(S,c,'주식 하나를 열로 쪼갰다(액면분할). 회사 값은 그대로다',0);S.spl=1}
  const h=S.hl[a];h.push(+c.pr.toPrecision(4));if(h.length>121)h.shift();if(held)S.h[a]*=r;else if(S.why[a])delete S.why[a];
  if(held&&c.sho&&S.p-(S.lsh||-9)>=(S.fast?7:4)&&!C.some(q=>q.id)){S.lsh=S.p;C.push({t:'life',id:'c_shock',x:{i,u:c.sho}})}c.sho=0}
 if(paid>1)S.note='배당 '+won(paid)+'원이 들어왔다';
 for(const q of S.ipoq.filter(q=>q[1]<=S.p)){list(S,q[0],{ipo:1});if(S.h.dep>30)C.push({t:'life',id:'c_ipo',x:{i:q[0]}})}S.ipoq=S.ipoq.filter(q=>q[1]>S.p);
 if(S.pq&&S.p>=S.pq.p){const i=S.pq.i;S.pq=null;if(S.co[i].on===1&&S.co[i].ph>2&&!C.length)C.push({t:'life',id:'c_pump',x:{i}})}
 if(!S.pk||rep)S.pk=picks(S)}
// ---------------------------------------------------- 볼 만한 셋: 좋은 신호와 나쁜 신호를 섞어 보여 주고 판단은 맡긴다
const P=v=>Math.round(Math.abs(v)*100)+'%',B=v=>(v<10?v.toFixed(1):Math.round(v))+'배';
function sig(S,i){const r=read(S,i),o=[],fx=sum(S.fxh),cd=sum(S.cdh),dep=E.depRate(S),Q=(k,w,t)=>o.push([k,w+rnd(S)*2,t]);
 if(r.c.st===1)Q('warn',9,'관리종목이다. 상장폐지될 수 있다');if(r.c.ph&&r.m3>.35)Q('pump',9,`석 달 만에 ${B(1+r.m3)}가 됐다. 회사는 이유가 없다고 답했다`);if(r.c.tr)Q('trial',7,`${r.c.tr-S.p}달 뒤 임상 결과가 나온다. 되면 두 배, 안 되면 반의반이다`);
 if(r.per&&r.g>.1&&r.g<.9&&r.rel<.88)Q('cheap',7,`1년 이익이 ${P(r.g)} 늘었는데 PER은 ${B(r.per)}, 업종 보통은 ${B(r.sp)}다`);
 if(r.per&&r.g<-.15&&r.g>-.9&&r.rel<.75)Q('trap',6,`PER ${B(r.per)}로 싸 보인다. 그런데 1년 이익이 ${P(r.g)} 줄었다`);
 if(r.eps<0&&!r.s.loss)Q('loss',5,`1년 합쳐 적자다. ${r.s.bank?'떼인 대출이 많다':`빚이 자기 돈의 ${B(r.d/100)}다`}`);
 if(r.per&&r.m12>.6&&r.rel>1.4)Q('hot',6,`1년 새 ${P(r.m12)} 올라 PER ${B(r.per)}다. 기대가 이미 값에 들어 있다`);
 if(r.m6<-.28&&r.g>-.03)Q('drop',6,`반년 새 ${P(r.m6)} 빠졌는데 이익은 ${r.g>.03?P(r.g)+' 늘었다':'그대로다'}`);
 if(r.dy*100>dep*.9&&r.dy>.025&&r.g>-.3)Q('div',5,`배당이 연 ${(r.dy*100).toFixed(1)}%다. 예금 금리는 ${dep.toFixed(1)}%`);
 if(Math.abs(fx)>.07&&Math.abs(r.s.fx)>.2)Q('fx',5,`환율이 반년 새 ${P(fx)} ${fx>0?'올랐다':'내렸다'}. ${r.s.fx>0?'수출하는':'달러로 사 오는'} 회사라 다음 실적이 ${fx*r.s.fx>0?'좋아질':'나빠질'} 자리다`);
 if(Math.abs(cd)>.6&&Math.abs(r.s.rt)>.011)Q('rate',4,`금리가 반년 새 ${Math.abs(cd).toFixed(1)}%p ${cd>0?'올랐다':'내렸다'}. ${r.s.bank?'은행은 이자 차이로 번다':r.d>250?'빚이 많은 회사다':'먼 앞날을 보고 사는 회사다'}`);
 if(!o.length&&r.s.cyc<.12&&r.per)Q('calm',2,'경기가 나쁜 해에도 이익이 거의 안 변했다');if(!o.length)Q('plain',.5,r.per?`PER ${B(r.per)}, 1년 이익 ${r.g>=0?'+':'−'}${P(r.g)}`:'아직 돈을 못 번다');return o.sort((a,b)=>b[1]-a[1])[0]}
function picks(S){const L=live(S).map(i=>[i,...sig(S,i)]).sort((a,b)=>b[2]-a[2]+(S.sk[b[0]]&&S.p-S.sk[b[0]]<7?-4:0)-(S.sk[a[0]]&&S.p-S.sk[a[0]]<7?-4:0)),o=[],k={};for(const q of L){if(k[q[1]])continue;k[q[1]]=1;o.push({i:q[0],k:q[1],t:q[3]});if(o.length===3)break}o.forEach(q=>S.sk[q.i]=S.p);return o}
// ---------------------------------------------------- 산 이유 적어 두기와 복기
const WHY={grow:'이익이 늘어서',val:'값이 싸 보여서',div:'배당이 좋아서',hot:'많이 올라서',feel:'그냥 느낌으로'};
function why(S,a,k){const r=read(S,A[a].co),q=S.wp&&S.wp[a];S.why[a]=q?{k,...q}:{k,p:S.p,e:r.eps,pr:r.pr}}
function first(S,a){const r=read(S,A[a].co);(S.wp=S.wp||{})[a]={p:S.p,e:r.eps,pr:r.pr}}   // 처음 산 때를 적어 둔다
function jr(S,a,g){const y=S.why[a],k=y?y.k:'feel',q=S.jr[k]=S.jr[k]||[0,0,0];q[0]++;if(g>0)q[1]++;q[2]+=g;delete S.why[a]}
// ---------------------------------------------------- 고르는 순간(생활 사건과 같은 틀)
const nm=x=>CO[x.i][0],sellK=(S,x,k)=>{const a='c'+x.i,v=S.h[a]||0,c=S.cst[a]||v;if(!v)return 0;const g=E.sell(S,a,v*k);if(k>=1)jr(S,a,v/c-1);return g},buyK=(S,x,k,y)=>{const v=E.buy(S,'c'+x.i,S.h.dep*k);if(v)why(S,'c'+x.i,y);return v};
const ALL=(x,l)=>[['전부 판다',l||'여기서 끝낸다',null,S=>`${won(sellK(S,x,1))}원을 받고 정리했다.`],['절반만 판다','어느 쪽이든 절반은 맞는다',null,S=>`${won(sellK(S,x,.5))}원을 받았다. 나머지 절반은 지켜본다.`]];
Object.assign(G.LIFE.L,{
c_warn:{g:'주식',w:0,t:(S,x)=>`${jo(nm(x),'이','가')} 관리종목이 됐다`,b:(S,x)=>`${S.co[x.i].nw.at(-1)?.[1]||''}. 몇 달 안에 상장폐지될지 살아날지 정해진다. 지금 팔면 많이 깎인 값이다.`,o:(S,x)=>[...ALL(x,'손해를 여기서 멈춘다'),['그대로 둔다','살아나는 회사도 있다. 아닌 회사도 있다',null,S=>'아무것도 하지 않기로 했다. 매일 공시를 들여다보게 됐다.']]},
c_gone:{g:'주식',w:0,study:'risk',t:(S,x)=>`${jo(nm(x),'이','가')} 거래소에서 사라졌다`,b:(S,x)=>`상장폐지다. ${won(x.b)}원어치가 마지막 정리매매에서 ${won(x.g)}원이 됐다.`,o:[['받아들인다','한 회사에 다 넣지 않는 이유다',null,S=>'증권 계좌에서 이름 하나가 지워졌다.']]},
c_trial:{g:'주식',w:0,study:'trial',t:(S,x)=>`${nm(x)}, 석 달 뒤 결과가 나온다`,b:'마지막 단계 임상이다. 성공하면 두 배가 넘고 실패하면 반의반이 된다. 회사도 결과를 미리 모른다.',o:(S,x)=>[...ALL(x,'결과를 안 보고 나온다'),['다 들고 간다','동전 던지기보다 조금 낫다',null,S=>'결과 날짜를 달력에 적었다.']]},
c_trialr:{g:'주식',w:0,t:(S,x)=>x.ok?`${nm(x)}, 임상 성공`:`${nm(x)}, 임상 실패`,b:(S,x)=>x.ok?'하루 만에 상한가다. 이제부터는 약이 실제로 얼마나 팔리는지가 값을 정한다.':'며칠째 하한가라 팔고 싶어도 사 주는 사람이 없었다. 남은 것은 다음 후보 물질뿐이다.',o:(S,x)=>S.h['c'+x.i]>1?[...ALL(x),['그대로 둔다','',null,S=>'그대로 두기로 했다.']]:[['알겠다','',null,S=>'한 가지 결과에 걸린 주식이 어떤 것인지 알게 됐다.']]},
c_shock:{g:'주식',w:0,t:(S,x)=>`${nm(x)}, ${x.u>0?'이익이 기대보다 좋았다':'이익이 기대보다 나빴다'}`,b:(S,x)=>{const r=read(S,x.i);return`분기 실적이 나온 달에 주가가 ${P(r.m1)} ${r.m1>=0?'올랐다':'빠졌다'}. 최근 1년 이익은 ${r.eps<=0?'적자다':Math.abs(r.g)<.01?'한 해 전과 비슷하다':`한 해 전보다 ${P(r.g)} ${r.g>=0?'늘었다':'줄었다'}`}. ${r.c.nw.length&&S.p-r.c.nw.at(-1)[0]<4?r.c.nw.at(-1)[1]+'.':''}`},o:(S,x)=>[...ALL(x,x.u>0?'오른 값에 챙긴다':'더 나빠지기 전에 나온다'),['그대로 둔다','실적이 한 번인지 흐름인지 더 본다',null,S=>'다음 실적까지 보기로 했다.'],['더 산다','예금의 10%',null,S=>`${won(buyK(S,x,.1,x.u>0?'grow':'val'))}원어치를 더 샀다.`,10]]},
c_ipo:{g:'주식',w:0,study:'ipo',t:(S,x)=>`${jo(nm(x),'이','가')} 새로 상장한다`,b:(S,x)=>{const r=read(S,x.i);return`${r.s.s} 공모주는 첫날 오르는 일이 많지만 늘 그런 것은 아니다. ${r.per?`PER은 ${B(r.per)}다.`:'아직 이익이 없다.'}`},o:(S,x)=>{const u=S.co[x.i].ip,go=k=>S=>{const d=S.h.dep*k,g=d*(ex(u)-1);S.h.dep-=d;const a='c'+x.i;S.h[a]=(S.h[a]||0)+(d+g)*.99;S.cst[a]=(S.cst[a]||0)+d;why(S,a,'hot');return`첫 달에 ${g>=0?won(g)+'원이 붙었다':won(-g)+'원이 깎였다'}. ${g>=0?'언제 팔지는 스스로 정해야 한다.':'공모가가 처음부터 비쌌다.'}`};return[['예금의 10%만 넣는다','조금만 받는다',null,go(.1),10],['예금의 30%를 넣는다','경쟁이 세도 해 본다',null,go(.3),30],['지켜본다','실적이 몇 번 나온 뒤에 본다',null,S=>'첫날 소란이 가라앉기를 기다리기로 했다.']]}},
c_pump:{g:'유혹',w:0,study:'pump',t:(S,x)=>`단체방이 ${nm(x)} 이야기뿐이다`,b:(S,x)=>`두 달 새 ${P(read(S,x.i).m3)} 올랐다. "아직 반도 안 왔다"고 한다. 무엇 때문에 오르는지 말하는 사람은 없다.`,o:(S,x)=>[['예금의 30%로 산다','다들 벌고 있다',null,S=>`${won(buyK(S,x,.3,'hot'))}원어치를 샀다. 살 때부터 손이 떨렸다.`,10],['회사 공시를 찾아본다','5분이면 된다',null,S=>{mind(S,2);const r=read(S,x.i);return`거래소가 이유를 물었고 회사는 '중요한 공시 없음'이라고 답했다. 이익은 1년 전보다 ${r.eps<=0?'나빠져 적자다':P(r.g)+(r.g>=0?' 늘었을 뿐이다':' 줄었다')}. 창을 닫았다.`}],['방을 나온다','',null,S=>{mind(S,1);return'알림을 껐다. 조용해졌다.'}]]}});
G.CO={CO,SEC,WHY,first,init,step,read,picks,live,ttm,why,jr,sec,P,B,list};
})(typeof window!=='undefined'?window:globalThis);

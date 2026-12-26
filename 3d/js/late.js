// 끝까지 살아 보기: 건물에서 생기는 일, 노년, 증여와 상속, 새 교과서 열다섯 과, 인생 9장과 10장, 세금 자료의 출처
(function(G){'use strict';
const E=G.E,TAX=G.TAX,RE=G.RE,GM=G.GM,BK=G.BK,FL=G.FLOW,{D,J,rnd,cash,mind,w,won,clamp}=E,LL=G.LIFE.L,{later,in_}=G.LIFE.h,kk=TAX.kk,W=v=>won(v)+'원';
const jo=(s,a,b)=>{const q=s.charCodeAt(s.length-1);return s+(q>=0xac00&&q<=0xd7a3?((q-0xac00)%28?a:b):/[013678LMNR]$/.test(s)?a:b)};
const xp=(S,n)=>GM.xp(S,n),mate=S=>S.g==='f'?'hb':'wf',mt=S=>S.g==='f'?'남편':'아내',ord=i=>['첫째','둘째','셋째','넷째'][i]||(i+1)+'째',fl=(S,k,v=1)=>{(S.fl=S.fl||{})[k]=v},F=(S,k)=>(S.fl||{})[k];
// ================================================= 출처
const LAW=n=>'https://www.law.go.kr/법령/'+n,ck='2026-12-25 확인',src=(n,t,...u)=>({n,t,src:u.map(([a,b])=>({n:a,u:b}))}),EL=(c,a,b,d,p='')=>`https://easylaw.go.kr/CSP/CnpClsMain.laf?${p}csmSeq=${c}&ccfNo=${a}&cciNo=${b}&cnpClsNo=${d}`;
Object.assign(G.SRC,{
inctax:src('종합소득세 세율','과세표준 1,400만원까지 6%, 5,000만원까지 15%, 8,800만원까지 24%, 1억 5,000만원까지 35%, 3억원까지 38%, 5억원까지 40%, 10억원까지 42%, 넘는 돈은 45%다. 지방소득세가 10분의 1 더 붙는다.',['소득세법 제55조, '+ck,LAW('소득세법')]),
acqtax:src('취득세','상가, 건물, 땅은 붙는 세금까지 합쳐 산 값의 4.6%, 농지는 3.4%다. 집은 6억원까지 1%, 9억원을 넘으면 3%이고, 2020년 8월부터 규제 지역의 두 번째 집은 8%다.',['지방세법 제11조·제13조의2, '+ck,LAW('지방세법')]),
cgttax:src('양도소득세','건물과 땅을 한 해 안에 팔면 50%, 두 해 안에 팔면 40%를 매긴다. 그 뒤에는 종합소득세와 같은 세율이고, 세 해부터 해마다 2%씩, 열다섯 해면 남긴 돈의 30%를 빼 준다. 농사도 짓지 않고 건물도 없는 땅은 10%p를 더 매긴다.',['소득세법 제95조·제104조, '+ck,LAW('소득세법')]),
hometax:src('한 채뿐인 집의 양도세','한 채뿐인 집을 두 해 넘게 가졌으면 12억원까지는 양도세가 없다. 이 기준은 2008년 10월에 9억원, 2021년 12월에 12억원이 됐다.',['소득세법 제89조, '+ck,LAW('소득세법')]),
ptaxlaw:src('재산세','건물은 0.25%, 건물이 선 땅은 0.2~0.4%, 빈 땅은 0.2~0.5%, 논밭은 0.07%다. 시세가 아니라 나라가 정한 값에 매긴다. 건물 몫은 7월, 땅 몫은 9월에 낸다.',['지방세법 제111조·제115조, '+ck,LAW('지방세법')]),
jbtax:src('종합부동산세','집은 공시가격 9억원(한 채뿐이면 12억원), 빈 땅은 5억원, 건물이 선 땅은 80억원이 넘는 만큼에 매긴다. 2005년에 생겼고 12월에 낸다.',['종합부동산세법, '+ck,LAW('종합부동산세법')]),
ovstax:src('해외 주식 양도세','한 해에 번 돈에서 잃은 돈을 빼고, 250만원을 더 뺀 나머지의 22%를 다음 해 5월에 낸다.',['소득세법 제103조·제118조의2, '+ck,LAW('소득세법')]),
stktax:src('팔 때마다 내는 거래세','2026년에는 팔 때마다 0.2%를 뗀다. 손해를 보고 팔아도 낸다. 1996년부터 오랫동안 0.3%였고 2025년에 0.15%까지 내렸다가 다시 올랐다.',['증권거래세법 시행령, '+ck,LAW('증권거래세법시행령')]),
cointax:src('가상자산 세금','비트코인 같은 가상자산으로 번 돈에 매기는 세금은 2029년 1월로 미뤄졌다. 한 해 250만원을 뺀 나머지의 22%다.',['국회예산정책처, 2026년 개정세법 심의 결과','https://www.nabo.go.kr/board/file/down.do?fid=33319791']),
cartax:src('자동차세','비영업용 승용차는 배기량 1cc마다 1,000cc까지 80원, 1,600cc까지 140원, 그보다 크면 200원이고 지방교육세 30%가 더 붙는다. 세 해째부터 해마다 5%씩, 많게는 절반까지 깎아 준다. 전기차는 붙는 세금까지 한 해 13만원이다.',['지방세법 제127조·제151조, '+ck,LAW('지방세법')]),
carprice:src('자동차 값','2024년에 새로 산 승용차의 평균값은 5,050만원이다. 1988년에 처음 나온 쏘나타는 906만원부터였고, 그해 평균 연봉은 520만원이었다.',['세계일보, 2025-01-27','https://www.segye.com/newsView/20250127503625'],['이투데이, 2008-01-11','https://www.etoday.co.kr/news/view/152381']),
gifttax:src('증여세','부모가 성인 자녀에게 주는 돈은 열 해를 합쳐 5,000만원, 미성년은 2,000만원까지 세금이 없다. 혼인신고 앞뒤 두 해, 아이가 태어난 뒤 두 해 안에 주면 1억원을 더 뺀다. 넘는 돈에는 10~50%를 매긴다.',['상속세 및 증여세법 제53조·제53조의2·제56조, '+ck,LAW('상속세및증여세법')]),
inhtax:src('상속세','1억원까지 10%, 5억원까지 20%, 10억원까지 30%, 30억원까지 40%, 넘는 돈은 50%다. 자녀가 있으면 5억원, 배우자가 있으면 적어도 5억원을 더 뺀다. 그래서 배우자와 자녀가 있으면 10억원까지는 대개 세금이 없다.',['상속세 및 증여세법 제19조·제21조·제26조, '+ck,LAW('상속세및증여세법')],['국세청','https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6528&cntntsId=7960']),
inhpay:src('상속세 나눠 내기','상속세가 2,000만원을 넘으면 담보를 맡기고 열 해에 걸쳐 나눠 낼 수 있다. 이자 비슷한 돈이 더 붙는다.',['국세청','https://nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2343&cntntsId=7724']),
inhwho:src('상속세를 내는 사람','2024년에 세상을 떠난 사람 가운데 상속세를 낸 집은 100명에 6명쯤이다.',['머니투데이, 2025-07-08','https://www.mt.co.kr/economy/2025/07/08/2025070717372766036']),
landidx:src('땅값','전국 땅값은 1989년 한 해에 32% 올랐고 1998년에 13.6% 내렸다. 2025년에는 2.25% 올랐다. 이 게임의 건물과 땅은 이 지가변동률을 따라 움직인다.',['국토교통부·한국부동산원 지가변동률','https://www.index.go.kr/unity/potal/main/EachDtlPageDetail.do?idx_cd=1244'],['한국부동산연구원','https://kreri.re.kr/42/?bmode=view&idx=13267024']),
bldyield:src('건물의 수익률','2025년에 상가와 오피스를 가진 사람은 임대료와 오른 값을 합쳐 오피스 6.2%, 작은 상가 2.8%를 벌었다.',['시사저널','https://www.sisajournal.com/news/articleView.html?idxno=361237']),
bldempty:src('빈 상가','2026년 3분기에 큰 상가는 100칸 가운데 15칸, 오피스는 8칸이 비어 있었다.',['국제뉴스','https://www.gukjenews.com/news/articleView.html?idxno=3736953']),
farmlaw:src('농지는 농사짓는 사람만','농지를 사려면 농지취득자격증명을 받아야 한다. 농사를 짓지 않으면 팔라는 명령이 나오고, 따르지 않으면 해마다 땅값의 25%를 물린다.',['찾기쉬운 생활법령',EL(1765,2,1,1,'popMenu=ov&')],['농림축산식품부','https://www.mafra.go.kr/bbs/mafra/68/327823/artclView.do']),
blindland:src('길이 없는 땅','건물을 지으려면 땅이 너비 4m 길에 2m 넘게 닿아 있어야 한다. 길에 닿지 않은 땅을 맹지라고 한다.',['법제처 법령해석','https://www.moleg.go.kr/lawinfo/nwLwAnInfo.mo?mid=a10106020000&cs_seq=396876']),
splitland:src('쪼개 파는 땅','개발된다는 소문으로 쓸모없는 땅을 잘게 나눠 파는 것을 기획부동산이라고 한다. 경기도는 산 하나를 수십 명이 나눠 가진 거래를 골라내 조사한다.',['경기도 뉴스포털','https://gnews.gg.go.kr/news/news_view.do?number=202211171522473506C052&s_code=C052&type_m=main']),
shoplaw:src('상가 세입자를 지키는 법','2018년 10월부터 세입자는 열 해까지 계약을 이어 달라고 할 수 있다. 2015년부터는 다음 세입자에게 권리금을 받을 기회를 막으면 물어 줘야 한다.',['찾기쉬운 생활법령',EL(627,3,4,3,'popMenu=ov&')]),
shopcap:src('임대료를 올리는 한도','2018년 1월부터 계약을 이어 갈 때 임대료는 5%까지만 올릴 수 있다. 그전에는 9%였다.',['매일신문, 2018-01-19','https://www.imaeil.com/page/view/2018011900513767642']),
rtilaw:src('건물 대출의 잣대','2018년 3월부터 상가와 건물은 한 해 임대료가 이자의 1.5배는 되어야 은행이 빌려준다.',['한국경제, 2018-03-25','https://www.hankyung.com/article/2018032562721']),
illbld:src('허가 없이 늘린 건물','허가 없이 늘린 곳이 드러나면 고치라는 명령이 나온다. 그대로 두면 고칠 때까지 해마다 돈을 물린다. 건축물대장을 떼면 "위반건축물"이라고 적혀 있다.',['찾기쉬운 생활법령',EL(1406,3,2,1)]),
oldlife:src('예순다섯 뒤의 시간','2024년에 65살이 된 사람은 남자가 19.8년, 여자가 23.9년을 더 산다고 본다.',['아이뉴스24','https://m.inews24.com/v/2035466']),
oldcost:src('노후에 드는 돈','부부가 넉넉하게 살려면 한 달에 298만원이 든다고 답했다.',['농민신문, 2026-01-02','https://www.nongmin.com/article/20260102500494']),
carecost:src('간병비','간병인을 하루 종일 쓰면 한 달에 370만원쯤 든다.',['오마이뉴스','https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0003294177'])});
// ================================================= 자녀에게 준 돈
const kids=S=>S.fam.k.length,kid=S=>{const L=S.kd=S.kd||[];while(L.length<S.fam.k.length)L.push({g:[],v:0,tx:0});return L},kAge=(S,i)=>(S.p-S.fam.k[i])/12;
const recent=(S,i)=>kid(S)[i].g.filter(g=>S.p-g[0]<120).reduce((t,g)=>t+g[1],0);
// 세금 없이 줄 수 있는 돈: 열 해 주머니와 혼인·출산 주머니
const free=(S,i)=>TAX.giftFree(S,kAge(S,i)>=19?'kid':'minor')+(kid(S)[i].bn||0),left=(S,i)=>Math.max(0,free(S,i)-recent(S,i)),gtax=(S,i,x)=>TAX.gift(S,x,recent(S,i),free(S,i));
function give(S,i,x){x=Math.min(x,S.h.dep);if(x<1)return null;const t=gtax(S,i,x),K=kid(S)[i];S.h.dep-=x;K.v+=x-t;K.tx+=t;K.g.push([S.p,Math.round(x),Math.round(t)]);TAX.add(S,'gift',t);if(S.yd)S.yd.give=(S.yd.give||0)-x;S.fw&&(S.fw.d.gift=1);S.log.push([S.p,ord(i)+'에게',W(x)+' 미리 줌'+(t>.5?', 증여세 '+W(t):'')]);return{x,t}}
// ================================================= 상속
function est(S){const n=E.net(S),fin=Math.max(0,E.liquid(S)-S.cl-S.mrg);let g=0,gt=0;kid(S).forEach((K,i)=>{for(const x of K.g)if(S.p-x[0]<120){g+=x[1];gt+=x[2]}});const sp=S.fam.w?1:0,k=kids(S),o=TAX.inherit(S,{n,fin,gifts:g,gt,kids:k,sp}),ss=sp?(k?1.5/(1.5+k):1):0;return{...o,n,fin,g,gt,sp,k,ss,left:Math.max(0,n-o.tax)}}
const fight=S=>kids(S)>=2&&!F(S,'will')&&(S.home.k==='own'||(S.re||[]).length>0);
function ways(S){const e=est(S),L=[];if(e.tax<1)return L;if(e.fin>=e.tax)L.push(['cash','모아 둔 돈으로 바로 낸다','통장과 주식에서 낸다. 건물과 집은 그대로 남는다',0]);
 if(e.tax>2e3*kk(S))L.push(['split','열 해에 걸쳐 나눠 낸다','담보를 맡긴다. 이자 비슷한 돈이 더 붙는다',e.tax*E.D.cd[J(S)]/100*5]);
 if(e.fin<e.tax)L.push(['fire','건물이나 집을 급하게 판다','석 달 안에 팔려면 15%를 깎아 줘야 한다',(e.tax-e.fin)*.18]);return L}
function settle(S,k){const e=est(S),q=ways(S).find(x=>x[0]===k),ex=q?q[3]:0,fg=fight(S)?e.left*.03:0,rest=Math.max(0,e.left-ex-fg),R=E.rivNet(S),tt=TAX.inherit(S,{n:R.t,fin:R.t,gifts:0,gt:0,kids:e.k,sp:e.sp}).tax,K=kid(S);TAX.add(S,'inh',e.tax);
 let sv=0;if(e.k&&e.tax>0&&!e.g){const x=e.k*15e3*kk(S);if(e.n>x*1.5){const b=TAX.inherit(S,{n:e.n-x,fin:Math.max(0,e.fin-x),gifts:0,gt:0,kids:e.k,sp:e.sp});sv=Math.max(0,e.tax-b.tax-e.k*TAX.gift(S,15e3*kk(S),0,5e3*kk(S)))}}
 return S.fin={how:k||'',n:e.n,tax:e.tax,sub:e.sub,top:e.top,g:e.g,ex,fg,rest,sp:e.sp,k:e.k,ss:e.ss,each:e.k?rest*(1-e.ss)/e.k:0,kv:K.map(x=>Math.round(x.v)),gv:K.reduce((t,x)=>t+x.v,0),gg:K.reduce((t,x)=>t+x.g.reduce((a,b)=>a+b[1],0),0),gx:K.reduce((t,x)=>t+x.tx,0),tt:R.t-tt,sv}}
// ================================================= 끝까지 이어 살기
function extend(S){S.pastAlt=S.alt;S.m0=S.m0||S.mode;S.mode='mix';S.alt=Math.floor(rnd(S)*200);S.fut=S.p;S.gate=0;S.end=0;S.scored=0;S.tick=null;if(GM.mark)GM.mark(S);
 const z=Math.sqrt(-2*Math.log(1-rnd(S)))*Math.cos(6.2831853*rnd(S)),L=Math.round(clamp((S.g==='f'?88.9:84.8)+z*7,Math.max(74,S.age+9),99)),n=(L-S.age-1)*12+1+Math.floor(rnd(S)*12);
 const Y=[];let last=0;while(Y.length*24<n){const a=[];for(let y=2001;y<=2025;y+=2)a.push(y);for(let i=a.length-1;i>0;i--){const k=Math.floor(rnd(S)*(i+1));[a[i],a[k]]=[a[k],a[i]]}if(a[0]===last)a.push(a.shift());last=a.at(-1);Y.push(...a)}
 for(let i=0;i<n;i++)S.seq.push(E.ix(Y[Math.floor(i/24)],1)+i%24);if(S.fw)S.fw.hi=1;return S}
// 달마다: 준 돈은 따로 불어나고, 정해 두면 열 해마다 저절로 준다
function month(S,C,y,m){if(S.day)return;const K=kid(S);if(K.length){const r=1+.5*(E.ret(S,'sp')-1)+.5*E.depRate(S)/1200*.846;for(const k of K)k.v*=r}
 if(S.ag&&m===1)K.forEach((k,i)=>{const x=left(S,i);if(kAge(S,i)<29||k.mar)k.bn=k.bn&&S.p-(k.mar||0)>60?0:k.bn||0;if(x>=1e3*kk(S)&&S.h.dep-x>E.living(S)*18){give(S,i,x);S.note=`${ord(i)}에게 ${W(x)}을 미리 줬다. 세금은 없다`}})}
// 주택연금: 나이가 많을수록 다달이 더 받는다
const HP=[[55,.0015],[60,.0020],[65,.0025],[70,.0031],[75,.0038],[80,.0048],[90,.007]],hpm=S=>{const v=Math.min(E.house(S),12e4*kk(S)),a=S.age;let r=HP[0][1];for(let i=1;i<HP.length;i++)if(a>=HP[i-1][0])r=HP[i-1][1]+(HP[i][1]-HP[i-1][1])*clamp((a-HP[i-1][0])/(HP[i][0]-HP[i-1][0]),0,1);return Math.round(v*r*10)/10},hpOk=S=>S.home.k==='own'&&S.age>=55&&!S.hp&&!S.mg&&E.house(S)*.68<=12e4*kk(S)&&(S.fut||J(S)>=E.ix(2007,7)),hpGo=S=>{S.hp={m:hpm(S),b:0,p:S.p};S.log.push([S.p,'주택연금','다달이 '+W(S.hp.m)]);return S.hp.m};
// ================================================= 건물에서 생기는 일. x는 건물 번호
const B0={n:'건물',q:0,o:0,u:1,c:80,k:'shop',t:'bld',f:0,p0:0},bd=(S,x)=>(S.re||[]).find(r=>r.id===x)||B0,fv=(S,r)=>r===B0?0:RE.full(S,r),law=(S,y,m=1)=>!TAX.real(S)||J(S)>=E.ix(y,m);
const V={
leak:{c:(S,r)=>r.t==='bld'&&r.o>0,sc:'b_fix',t:(S,x)=>`${bd(S,x).n}, 비 오는 날 전화`,b:'세입자가 천장에서 물이 샌다고 한다. 양동이를 받쳐 놓고 장사하는 사진이 왔다.',study:'t4',o:(S,x)=>{const r=bd(S,x),c=fv(S,r)*.005;return[
 ['사람을 보내 제대로 고친다',W(c)+'쯤 든다',null,S=>{cash(S,-c);r.c=Math.min(100,r.c+10);return`옥상 방수까지 다시 했다. ${W(c)}이 들었다. 세입자가 비 오는 날 사진을 다시 보냈다. 이번에는 마른 바닥이었다.`}],
 ['세입자에게 알아서 고치라고 한다','돈은 아낀다',S=>.35,(S,k)=>{if(k)return'세입자가 실리콘으로 막았다. 올여름은 넘길 것 같다.';r.o=Math.max(0,r.o-1);r.c=Math.max(5,r.c-12);return'건물의 큰 고장은 주인이 고치는 것이 맞다. 세입자는 계약이 끝나자 나갔고, 물 자국은 남았다.'}]]}},
ill:{c:(S,r)=>r.bad==='ill'&&!r.kn,who:'oh',t:'구청에서 노란 종이가 왔다',b:(S,x)=>`${bd(S,x).n} 뒤쪽에 덧댄 창고가 허가 없이 지은 것이라고 한다. 고치라는 명령이다. 살 때 서류에 다 적혀 있던 이야기다.`,fact:'허가 없이 늘린 건물',o:(S,x)=>{const r=bd(S,x),c=fv(S,r)*.012;return[
 ['뜯어내고 되돌린다',W(c)+'쯤 든다',null,S=>{cash(S,-c);r.bad='';r.cx=(r.cx||0)+c*.5;return`이틀 동안 뜯어냈다. ${W(c)}이 들었다. 서류에서 빨간 글씨가 지워지자 건물 값이 제자리를 찾았다.`}],
 ['그대로 둔다','해마다 돈을 물어야 한다',null,S=>{r.kn=1;mind(S,-4);return'임대료가 나오니 버티기로 했다. 가을마다 구청에서 고지서가 온다. 나중에 팔 때도 이 줄이 따라다닌다.'}]]}},
late:{c:(S,r)=>r.u&&r.o>0&&!r.je&&r.q>0,sc:'b_shut',t:'석 달째 임대료가 안 들어온다',b:(S,x)=>`${bd(S,x).n} 세입자가 전화를 받지 않는다. 찾아가 보니 손님 없는 가게에 혼자 앉아 있다. "다음 달에는 꼭 드릴게요."`,study:'t4',o:(S,x)=>{const r=bd(S,x);return[
 ['반년만 기다려 준다','사람을 믿어 본다',S=>clamp(.58+S.k12*.5,.2,.85),(S,k)=>{if(k){mind(S,8);r.sl=(r.sl||0)+1;return'가을에 밀린 것을 모두 냈다. 그 뒤로 하루도 늦지 않는다. 명절에는 떡이 온다.'}cash(S,-r.q*6);r.o=Math.max(0,r.o-1);mind(S,-6);return`반년 뒤 짐을 두고 사라졌다. ${W(r.q*6)}을 못 받았고 치우는 데도 돈이 들었다. 보증금이 있어 그나마 줄었다.`}],
 ['법대로 내보낸다','넉 달쯤 걸린다',null,S=>{cash(S,-r.q*4);r.o=Math.max(0,r.o-1);mind(S,-5);return`서류가 오가는 넉 달 동안 임대료는 없었다. ${W(r.q*4)}이 날아갔다. 빈 가게를 다시 내놓았다.`}],
 ['임대료를 조금 깎아 준다','비는 것보다 낫다',null,S=>{r.q*=.92;mind(S,4);return'8%를 깎아 주자 세입자가 한참 고개를 숙였다. 받는 돈은 줄었지만 불은 꺼지지 않았다.'}]]}},
prem:{c:(S,r)=>(r.k==='shop'||r.k==='bld')&&r.o>0&&law(S,2015,6),who:'rest',t:'"다음 사람한테 권리금 받게 해 주세요"',b:(S,x)=>`${bd(S,x).n}에서 일곱 해 장사한 사장님이 가게를 넘기려고 한다. 새로 들어올 사람도 이미 데려왔다. 내가 새 계약을 해 줘야 권리금을 받는다.`,fact:'상가 세입자를 지키는 법',o:(S,x)=>{const r=bd(S,x);return[
 ['새 사람과 계약해 준다','가게가 하루도 안 빈다',null,S=>{r.q*=1.02;mind(S,5);xp(S,2);return'사장님이 열쇠를 넘기며 허리를 숙였다. 새 사장님은 간판만 바꿔 달고 이튿날 문을 열었다.'}],
 ['안 된다고 한다','내가 아는 사람을 들이고 싶다',S=>.25,(S,k)=>{if(k)return'사장님은 한숨만 쉬고 나갔다. 동네에 말이 돌았다.';cash(S,-r.q*8);r.o=Math.max(0,r.o-1);mind(S,-8);return`법원에서 서류가 왔다. 권리금 받을 기회를 막으면 물어 줘야 한다. ${W(r.q*8)}이 나갔다.`}]]}},
brand:{c:(S,r)=>(r.k==='shop'||r.k==='bld')&&r.c>40,who:'oh',t:'커피 체인점이 1층을 보고 갔다',b:(S,x)=>`다섯 해 계약에 임대료를 시세보다 더 주겠다고 한다. 대신 공사비를 보태 달란다. ${bd(S,x).n} 앞을 지나는 사람을 이틀 동안 세고 간 사람들이다.`,o:(S,x)=>{const r=bd(S,x),c=RE.mkt(S,r)*8;return[
 ['공사비를 보태고 계약한다',W(c)+' 먼저 나간다',null,S=>{cash(S,-c);r.o=Math.min(r.u,r.o+1);r.q=Math.max(r.q,RE.mkt(S,r)*1.1);r.c=Math.min(100,r.c+12);return'초록 간판이 걸리자 옆 가게도 손님이 늘었다. 보탠 돈을 거두려면 두 해쯤 걸린다.'}],
 ['지금 세입자를 지킨다','오래 본 사이다',null,S=>{mind(S,5);r.c=Math.min(100,r.c+3);return'그 이야기를 어디서 들었는지 세입자가 가게 앞을 새로 칠했다.'}]]}},
renew:{c:(S,r)=>(r.k==='shop'||r.k==='bld')&&r.o>0&&law(S,2018,10),t:'20% 더 주겠다는 사람이 나타났다',b:'지금 세입자는 계약을 이어 달라고 하고, 새 사람은 임대료를 20% 더 주겠다고 한다.',fact:'상가 세입자를 지키는 법',study:'t4',o:(S,x)=>{const r=bd(S,x);return[
 ['5%만 올리고 이어 간다','법이 정한 한도 안에서',null,S=>{r.q*=1.05;xp(S,3);return'세입자가 고맙다며 화분을 하나 들고 왔다. 빈 달이 하루도 없는 것도 버는 것이다.'}],
 ['나가 달라고 한다','20%가 아깝다',S=>.15,(S,k)=>{if(k){r.q*=1.2;return'이사 비용을 쥐여 주고 내보냈다. 임대료는 올랐다.'}cash(S,-r.q*5);mind(S,-8);return`세입자는 열 해까지 이어 달라고 할 수 있다. 법원에서 졌고 ${W(r.q*5)}이 들었다. 새 사람은 이미 다른 곳에 들어갔다.`}]]}},
dig:{c:(S,r)=>(r.k==='shop'||r.k==='bld')&&r.o>0,sc:'b_shut',t:'건물 앞길을 파헤친다',b:'하수관 공사가 넉 달 걸린다고 한다. 가림막이 가게 문을 가렸고 손님이 반으로 줄었다.',o:(S,x)=>{const r=bd(S,x),c=r.q*r.o*1.6;return[
 ['공사하는 동안 임대료를 깎아 준다','함께 버틴다',null,S=>{cash(S,-c);mind(S,4);return`넉 달 동안 ${W(c)}을 덜 받았다. 가림막이 걷히는 날 가게마다 불이 켜져 있었다.`}],
 ['계약서대로 받는다','공사는 내 탓이 아니다',S=>.45,(S,k)=>{if(k)return'모두 이를 악물고 버텼다. 인사는 짧아졌다.';r.o=Math.max(0,r.o-1);return'한 집이 문을 닫았다. 공사가 끝난 뒤에도 그 자리는 한참 비어 있었다.'}]]}},
offer:{c:(S,r)=>r.t==='bld'&&!r.bad&&S.p-r.p>30,who:'oh',t:'건물을 팔라는 사람이 왔다',b:(S,x)=>{const q=RE.quote(S,bd(S,x)===B0?S.re[0]||B0:bd(S,x),1.1);return`오 사장이 봉투를 내민다. ${bd(S,x).n}을 시세보다 10% 더 주고 사겠다고 한다. 세금과 빚을 빼면 ${W(q.net)}이 손에 남는다.`},study:'t9',o:(S,x)=>[
 ['판다','오른 값은 팔아야 돈이다',null,S=>{const r=bd(S,x);if(r===B0)return'이미 팔린 건물이다.';const o=RE.sell(S,r,1.1);return`${W(o.v)}에 넘겼다. 양도세로 ${W(o.tax)}을 냈고 ${W(o.net)}이 통장에 들어왔다. 열쇠를 건네는데 손이 허전했다.`}],
 ['안 판다','다달이 나오는 돈이 낫다',null,S=>'오 사장이 봉투를 도로 넣었다. "사장님, 이제 진짜 건물주 같으시네."']]},
take:{c:(S,r)=>(r.k==='farm'||r.k==='lot')&&!r.bu&&S.p-r.p>24,t:'내 땅으로 길이 난다',b:(S,x)=>`나라에서 ${bd(S,x).n}을 사겠다는 서류가 왔다. 도로가 지나간다고 한다. 거절할 수는 없고 값만 다툴 수 있다.`,study:'t9',o:(S,x)=>{const go=(S,q)=>{const r=bd(S,x);if(r===B0)return{v:0,tax:0,net:0};return RE.sell(S,r,q)};return[
 ['주는 대로 받는다','시세보다 조금 더 쳐 준다',null,S=>{const o=go(S,1.12);return`${W(o.v)}을 받았다. 세금 ${W(o.tax)}을 내고 ${W(o.net)}이 남았다.`}],
 ['값이 적다고 다툰다','반년이 걸린다',S=>.5,(S,k)=>{const o=go(S,k?1.3:1.1);return k?`다시 매긴 값은 ${W(o.v)}이었다. 세금을 내고 ${W(o.net)}이 남았다.`:`값은 거의 그대로였고 사람을 쓴 돈만 나갔다. ${W(o.net)}이 남았다.`}]]}},
farm0:{c:(S,r)=>r.k==='farm'&&!r.self,t:'농지를 조사하러 나왔다',b:(S,x)=>`${bd(S,x).n}에 농사를 누가 짓느냐고 묻는다. 농지는 농사짓는 사람만 가질 수 있다. 내 신발에는 흙이 없다.`,fact:'농지는 농사짓는 사람만',study:'t8',o:(S,x)=>{const r=bd(S,x);return[
 ['이제부터 직접 짓는다','주말이 사라진다',null,S=>{r.self=1;mind(S,-4);S.fl=S.fl||{};S.fl.farm=1;return'토요일마다 새벽차를 탔다. 첫해 고추는 병이 들어 다 버렸고, 이듬해에는 상추를 이웃에 나눠 줬다.'}],
 ['판다','땅이 짐이 됐다',null,S=>{const o=r===B0?{v:0,net:0}:RE.sell(S,r,.95);return`${W(o.v)}에 넘겼다. 세금을 내고 ${W(o.net)}이 남았다.`}],
 ['버틴다','설마 또 오겠나',S=>.3,(S,k)=>{if(k)return'올해는 더 묻지 않았다. 내년에 또 온다고 한다.';const c=fv(S,r)*.25;cash(S,-c);mind(S,-10);return`팔라는 명령을 어겼다고 땅값의 4분의 1을 물렸다. ${W(c)}이다.`}]]}},
good:{c:(S,r)=>r.sl>0&&r.o>0,who:'rest',t:'그때 기다려 준 세입자가 왔다',b:'가게가 잘돼서 옆 칸까지 쓰고 싶다고 한다. 임대료도 먼저 올려 주겠단다. "그때 안 쫓아내셔서 여기까지 왔어요."',o:(S,x)=>{const r=bd(S,x);return[
 ['그러라고 한다','서로 좋은 일이다',null,S=>{r.sl=0;r.o=Math.min(r.u,r.o+1);r.q*=1.06;mind(S,12);xp(S,4);return'벽을 트는 날 떡을 돌렸다. 건물은 벽돌이 아니라 사람으로 버틴다는 말을 이제 알겠다.'}]]}}};
G.REV={};for(const k in V){const e=V[k];G.REV[k]={c:e.c};LL['rv_'+k]={g:'건물과 땅',w:0,cool:0,...e,c:()=>0}}
// ================================================= 살면서 생기는 일(건물, 노년)
const unm=S=>S.fam.k.findIndex((b,i)=>kAge(S,i)>=29&&!kid(S)[i].mar),mard=S=>kid(S).findIndex((k,i)=>k.mar&&S.p-k.mar>=18&&!k.bb),old=(S,a)=>S.fut&&S.age>=a;
Object.assign(LL,{
reopen:{g:'부동산',who:'oh',w:99,once:1,c:S=>!S.day&&!F(S,'re')&&S.p>12&&E.net(S)>=S.wg*4,t:'오 사장이 지도를 펼친다',b:S=>`"이제 아파트 말고 이런 것도 볼 때가 됐어요." 상가 한 칸이 ${W(RE.KIND.shop.p*S.lx)}쯤이라고 한다. "임대료가 나오는 대신 비면 이자만 나갑니다. 땅은 말이 없고요."`,study:'t1',o:[
 ['같이 가서 둘러본다','건물과 땅을 볼 수 있다',null,S=>{fl(S,'re');S.goTo='re';xp(S,3);return'오 사장은 건물 앞에서 말이 없다. 대신 우편함을 본다. "우편물이 쌓인 칸이 몇 개인지 세 보세요. 빈 칸입니다."'}],
 ['명함만 받아 둔다','첫 화면의 건물과 땅에서 언제든 볼 수 있다',null,S=>{fl(S,'re');return'명함 뒤에 적혀 있다. "급한 사람한테 사고, 급할 때 팔지 말 것."'}]]},
gipl:{g:'유혹',w:9,once:1,c:S=>S.p>40&&S.h.dep>w(S,.3)&&in_(S,[2003,1]),t:'"여기 신도시 들어옵니다"',b:'넓은 사무실에서 여자가 지도를 짚는다. 산 하나를 여럿이 나눠 갖는 것이라 적은 돈으로도 된다고 한다. 벌써 마흔 명이 샀단다.',fact:'쪼개 파는 땅',study:'t7',o:[
 ['평균 연봉의 30%만 넣는다','지금 아니면 못 산다고 한다',null,S=>{const c=Math.min(S.h.dep,w(S,.3));cash(S,-c);mind(S,-10);return`석 해 뒤 등기를 떼 보니 길도 없는 산비탈의 91분의 1이 내 것이었다. 팔 수도, 지을 수도 없다. ${W(c)}을 배운 값으로 치렀다.`}],
 ['그 땅을 직접 보러 간다','주소를 적어 간다',null,S=>{xp(S,5);mind(S,3);return'차로 두 시간을 가서 산을 삼십 분 올랐다. 나무밖에 없었다. 내려오는 길에 사무실에 전화하니 없는 번호였다.'}],
 ['나온다','커피만 마셨다',null,S=>'문 앞까지 따라 나와 붙잡았다. 좋은 물건은 그렇게 팔지 않는다.']]},
kidmar:{g:'가족',who:'kid2',sc:'b_kid',w:60,cool:20,c:S=>unm(S)>=0,t:S=>`${ord(Math.max(0,unm(S)))}가 결혼하고 싶은 사람이 있단다`,b:S=>`둘이 나란히 앉아 있다. 집 이야기가 나오자 아이가 말을 돌린다. 결혼할 때 주는 돈은 1억원까지 세금을 더 빼 준다. 지금 세금 없이 줄 수 있는 돈은 ${W(TAX.giftFree(S,'kid')+1e4*kk(S)-recent(S,Math.max(0,unm(S))))}이다.`,fact:'증여세',study:'t12',o:S=>{const i=Math.max(0,unm(S)),K=kid(S)[i],x=Math.max(0,TAX.giftFree(S,'kid')+1e4*kk(S)-recent(S,i)),go=(S,x,t)=>{K.mar=S.p;K.bn=1e4*kk(S);if(x>1){BK.need(S,x);give(S,i,x)}return t};return[
 ['세금 없는 만큼 다 보태 준다',W(x),null,S=>go(S,x,'이체한 날 바로 신고했다. 세금은 없다. 아이가 밤에 문자를 보냈다. "아빠 엄마처럼 살게요."'),x],
 ['3,000만원쯤 보태 준다','나머지는 둘이 벌면 된다',null,S=>go(S,3e3*kk(S),'작은 집에서 시작한단다. 나도 그랬다.'),3e3*kk(S)],
 ['축하만 해 준다','내 노후도 걸려 있다',null,S=>{mind(S,-3);return go(S,0,'"괜찮아요." 아이는 정말 괜찮은 얼굴이었다. 내가 늙어서 손을 벌리지 않는 것도 물려주는 일이다.')}]]}},
grand:{g:'가족',sc:'b_fam',w:50,cool:20,c:S=>mard(S)>=0,t:'손주가 태어났다',b:S=>`작은 주먹이 내 손가락을 꽉 잡는다. ${S.age}살에 새 이름이 하나 더 생겼다.`,o:S=>{const i=Math.max(0,mard(S)),K=kid(S)[i],x=2e3*kk(S);return[
 ['손주 이름으로 통장을 만든다',W(x)+'. 미성년은 열 해에 2,000만원까지 세금이 없다',null,S=>{K.bb=S.p;cash(S,-x);if(S.yd)S.yd.give=(S.yd.give||0)-x;K.v+=x;mind(S,16);S.fw&&(S.fw.d.gift=1);return'통장 첫 장에 이름을 적었다. 스무 살이 되는 날까지 손대지 않기로 했다. 시간이 가장 큰 선물이다.'},x],
 ['안아 주기만 한다','오늘은 돈 이야기를 하지 않는다',null,S=>{K.bb=S.p;mind(S,18);return'기저귀 가는 법을 다 잊었다. 다시 배우면 된다.'}]]}},
taxman:{g:'세금',who:'yun',sc:'b_tax',w:40,cool:110,c:S=>S.age>=58&&est(S).tax>1e3*kk(S),t:'세무사가 계산기를 돌려 보여 준다',b:S=>{const e=est(S);return`"오늘 떠나시면 세금이 ${W(e.tax)}입니다." 가장 높은 구간은 ${Math.round(e.top*100)}%다. ${e.fin<e.tax?'통장과 주식을 다 합쳐도 모자란다. 가족이 건물이나 집을 급하게 팔아야 한다.':'다행히 낼 현금은 있다.'} 떠나기 열 해 안에 준 돈은 다시 합쳐서 셈한다고 한다.`},fact:'상속세',study:'t13',o:[
 ['열 해마다 세금 없는 만큼 저절로 주게 해 둔다','일찍 시작할수록 많이 준다',null,S=>{S.ag=1;S.fw&&(S.fw.d.ag=1);xp(S,5);return kids(S)?'서류 한 장에 이름을 적었다. 해마다 1월에 줄 수 있는 만큼 저절로 건너간다. 물려주기 화면에서 끌 수 있다.':'아직 줄 사람은 없지만 적어 두었다. 세금은 미리 아는 만큼 줄어든다.'}],
 ['낼 현금부터 모아 두기로 한다','건물을 급하게 팔지 않게',null,S=>{fl(S,'cash');xp(S,4);return'건물이 많고 현금이 없는 집이 가장 힘들어한다고 했다. 통장 하나에 세금이라고 적었다.'}],
 ['나 죽은 뒤 일이다','오늘을 산다',null,S=>{mind(S,4);return'세무사가 명함을 두고 갔다. 뒤집어 보니 "나중은 비쌉니다"라고 적혀 있다.'}]]},
will:{g:'가족',who:'mh',w:36,once:1,c:S=>S.age>=60&&!F(S,'will')&&kids(S)>=1&&E.net(S)>S.wg*3,t:'민호네 형제가 법원에서 만났다',b:'아버지가 남긴 건물 하나를 두고 삼 남매가 두 해째 말을 하지 않는다. "아버지가 종이 한 장만 써 놨어도." 민호가 술잔을 내려놓는다.',study:'t15',o:[
 ['유언장을 써서 공증받는다','누구에게 무엇을 줄지 적는다',null,S=>{cash(S,-w(S,.02));fl(S,'will');mind(S,8);xp(S,5);return'한 줄 쓰는 데 한나절이 걸렸다. 마지막 줄에는 돈 이야기가 아닌 것을 적었다.'}],
 ['아이들을 불러 말로 일러둔다','종이까지는 아니다',null,S=>{mind(S,3);return'모두 고개를 끄덕였다. 저마다 다르게 기억할 것이다. 말은 법에서 힘이 없다.'}],
 ['우리 애들은 안 그런다','다들 그렇게 말한다',null,S=>'민호가 말했다. "우리 아버지도 그랬어."']]},
jupen:{g:'집',who:'yun',w:22,once:1,c:S=>S.ret&&S.age>=60&&hpOk(S)&&E.liquid(S)<E.living(S)*200,t:'"집에서 월급이 나오게 해 드릴게요"',b:S=>`집은 ${W(E.house(S))}인데 통장은 해마다 준다. 집을 맡기면 그대로 살면서 다달이 ${W(hpm(S))}을 받는다고 한다. 대신 떠난 뒤에는 받은 돈과 이자를 집값에서 뺀다.`,study:'c3',o:[
 ['주택연금에 든다','다달이 들어온다. 물려줄 집은 줄어든다',null,S=>{const m=hpGo(S);mind(S,12);return`첫 달에 ${W(m)}이 들어왔다. 아이들에게 말하니 "진작 하시지" 한다.`}],
 ['집은 물려주고 싶다','아껴서 산다',null,S=>'윤 계장이 고개를 끄덕인다. "집 화면에서 언제든 하실 수 있어요."']]},
ret70:{g:'회사',w:99,once:1,c:S=>old(S,67)&&!!S.job,sc:'b_walk',t:'마지막 출근 도장',b:'젊은 사장이 고맙다며 고개를 숙인다. 이제 정말 그만 나와도 된다고 한다. 도장 찍힌 카드를 기념으로 받았다.',o:[
 ['집으로 간다','연금과 모은 돈으로 산다',null,S=>{G.LIFE.h.quit(S);S.ret=1;S.pens=Math.max(S.pens||0,.24);mind(S,12);return'지하철이 한낮에는 이렇게 조용한 줄 몰랐다. 내릴 역을 지나쳐 강을 한 번 더 건넜다.'}]]},
bizgive:{g:'사업',who:'seo',w:40,cool:70,c:S=>old(S,68)&&!!S.biz,t:'"이제 누구한테 맡길 거야?"',b:'서 사장이 은퇴한 지 두 해째다. 내 가게 불은 아직 내가 켜고 끈다. 무릎이 먼저 물어본다.',o:S=>[
 ...(kids(S)?[['아이에게 물려준다','가게 값만큼 준 것으로 친다',null,S=>{const v=S.biz.put*Math.max(.3,S.biz.h/90),K=kid(S)[0];K.shop=JSON.parse(JSON.stringify(S.biz));E.closeBiz(S,0);K.v+=v;K.g.push([S.p,Math.round(v),0]);S.ret=1;S.pens=Math.max(S.pens||0,.2);mind(S,10);S.fw&&(S.fw.d.gift=1);return'첫날 아이가 간판을 바꾸자고 했다. 그러라고 했다. 이튿날 아이가 말했다. "그냥 두는 게 낫겠어요."'}]]:[]),
 ['오래 일한 직원에게 넘긴다','제값보다 조금 싸게',null,S=>{const v=E.closeBiz(S,Math.max(.4,S.biz.h/110));S.ret=1;S.pens=Math.max(S.pens||0,.2);mind(S,8);return`${W(v)}을 받고 열쇠를 넘겼다. 직원은 다음 날도 나보다 먼저 와 있었다.`}],
 ['아직은 내가 한다','일이 있어야 하루가 선다',null,S=>{mind(S,3);return'서 사장이 웃었다. "그 말 나도 네 번 했어."'}]]},
care:{g:'건강',sc:'hosp',w:16,cool:64,c:S=>old(S,74),t:'계단에서 넘어졌다',b:S=>`수술은 잘됐지만 반년은 누가 옆에 있어야 한다. 간병인을 쓰면 한 달에 ${W(370*kk(S))}이 든다고 한다.`,fact:'간병비',o:S=>[
 ['간병인을 쓴다',W(370*kk(S)*6)+'쯤 든다',null,S=>{cash(S,-370*kk(S)*6);mind(S,-3);return'낯선 사람 손에 몸을 맡기는 일에 돈이 이렇게 드는 줄 몰랐다. 돈이 있어서 다행이라고 처음으로 소리 내어 말했다.'}],
 ...(S.fam.w?[[mt(S)+'이 돌본다','돈은 덜 든다',null,S=>{cash(S,-40*kk(S)*6);mind(S,-14);return`반년 뒤 ${mt(S)}의 허리가 먼저 나갔다. 아낀 돈은 둘이 나눠 앓는 데 썼다.`}]]:[]),
 ...(kids(S)?[['아이가 번갈아 온다','미안한 일이 늘어난다',null,S=>{cash(S,-80*kk(S)*6);mind(S,-8);return'아이가 회사에 휴가를 냈다. 내가 어머니에게 했던 일을 아이가 내게 한다.'}]]:[])]},
walk:{g:'나',sc:'b_walk',w:14,cool:70,c:S=>old(S,69)&&S.mind<88,t:S=>S.fam.w?`${mt(S)}이 먼저 신발을 신었다`:'강변에 해가 길다',b:S=>S.fam.w?'"오늘은 아무 데도 전화하지 말고 걷기만 해." 강바람이 차지 않다. 앞서가던 사람이 돌아보고 손을 내민다.':'벤치에 앉아 강을 본다. 옆자리 노인이 말을 건다. "뭐 하던 분이셨소?" 한참 생각했다.',o:[
 ['끝까지 걷는다','돈으로는 못 사는 오후',null,S=>{mind(S,18);return'돌아오는 길에 붕어빵을 샀다. 셋에 2천원이던 것이 이제 하나에 2천원이다. 그래도 맛은 그대로다.'}],
 ['시세부터 확인한다','버릇이다',null,S=>{mind(S,5);return'화면을 끄고 고개를 드니 해가 졌다. 값은 어제와 비슷했다.'}]]},
gone:{g:'가족',sc:'b_gone',w:12,once:1,c:S=>old(S,79)&&!!S.fam.w,t:'빈자리',b:S=>`봄이 오기 전에 ${mt(S)}이 먼저 떠났다. 식탁 맞은편 의자를 치우지 못했다. 며칠 동안 통장도 시세도 열어 보지 않았다.`,o:S=>[
 ['의자를 그대로 둔다','국화 한 송이를 놓는다',null,S=>{S.fam.w=0;mind(S,-26);return'달이 바뀌고 나서야 서류를 떼러 갔다. 배우자가 있을 때 빼 주던 5억원은 이제 내 상속세에서 사라진다고 한다. 그런 것까지 적혀 있는 종이가 야속했다.'}]]},
late80:{g:'나',sc:'b_give',w:26,once:1,c:S=>old(S,78)&&kids(S)>0,t:'서랍을 정리했다',b:'통장, 도장, 등기 서류, 비밀번호를 적은 종이. 아이가 하나씩 꺼내 본다. "이건 뭐예요?" 첫 월급 봉투였다.',o:[
 ['무엇이 어디 있는지 다 일러 준다','남은 사람이 헤매지 않게',null,S=>{fl(S,'box');mind(S,14);xp(S,4);return'옥상 할머니의 공구함이 생각났다. 아이에게 그 이야기를 해 주었다. 아이는 받아 적었다.'}],
 ['첫 월급 봉투만 준다','나머지는 나중에',null,S=>{mind(S,10);return'봉투 안쪽에는 내 글씨가 있었다. "떼고 남은 돈을 쓰기." 아이가 웃었다.'}]]}});
// 고향 땅: 돈으로 받을지 땅으로 받을지 고른다
if(LL.inherit)Object.assign(LL.inherit,{t:'고향 땅을 나누는 날',b:'부모님이 남긴 논을 형제들이 나누기로 했다. 돈으로 받을 수도 있고 땅으로 받을 수도 있다.',study:'t8',o:S=>[
 ['돈으로 받는다','바로 쓸 수 있다',null,S=>{const x=w(S,1.1);cash(S,x);mind(S,5);return`${W(x)}이 들어왔다. 이 돈을 어떻게 하느냐가 다음 이야기다.`}],
 ...(S.re?[['땅으로 받는다','팔기 어렵지만 오래 두면 세금이 줄어든다',null,S=>{const v=w(S,1.25),K=RE.KIND.farm;S.re.push({k:'farm',t:'farm',f:v/(K.p*S.lx),u:0,o:0,c:90,bad:'',id:++S.rn,n:'고향 논밭',dr:.0001,w:9,p:S.p,p0:v,ac:0,ln:0,d:0,je:0,lv:1,q:0,in:0,ex:0,self:1,up:1});fl(S,'re');mind(S,8);return`${W(v)}쯤 하는 논이 내 이름이 됐다. 주말마다 내려가 풀을 뽑는다. 어릴 때 뛰던 둑이 이렇게 낮았나 싶다.`}]]:[])]});
// ================================================= 교과서: 세금과 물려주기
GM.CH.push(['건물, 세금, 물려주기',9]);const C9=GM.CH.length-1,see=S=>F(S,'re')||E.net(S)>S.wg*3,m4=n=>S=>S.age>=n;
const N={
t2:[C9,'세율은 넘는 만큼만','많이 벌면 세율이 높아진다. 하지만 번 돈 전부가 아니라 선을 넘은 만큼에만 높은 세율을 매긴다. 그래서 더 벌어서 손에 쥐는 돈이 줄어드는 일은 없다. 아래는 공제를 뺀 소득이 6,000만원인 사람이다.',{b:[['1,400만원까지 6%',84,'84만원'],['그다음 3,600만원에 15%',540,'540만원'],['마지막 1,000만원에 24%',240,'240만원','dn']],s:'모두 864만원, 전체의 14.4%'},'소득이 5,000만원에서 5,001만원이 됐다. 24%를 매기는 돈은?',['5,001만원 전부','넘은 1만원'],1,'세금은 2,400원 늘고 손에는 7,600원이 더 남는다. 구간이 바뀐다고 일을 덜 할 까닭은 없다.','inctax',S=>S.p>70],
t14:[C9,'차는 타는 순간 값이 내린다','차는 살 때 취득세 7%, 탈 때 기름값과 보험료와 자동차세가 든다. 그리고 해마다 값이 내린다. 드는 돈 가운데 가장 큰 것은 대개 눈에 안 보이는 "내린 값"이다.',{b:[['3,000만원짜리 새 차',3000,'3,000만원'],['다섯 해 뒤의 값',1300,'약 1,300만원','dn'],['다섯 해 동안 낸 세금과 보험료',690,'약 690만원','dn']],s:'값이 내리는 빠르기는 게임이 어림했다'},'차에 드는 돈을 가장 크게 줄이는 방법은?',['세차를 직접 한다','새 차를 사서 오래 타거나 값이 이미 내린 차를 산다'],1,'첫 몇 해에 값이 가장 많이 내린다. 그 구간을 피하거나 길게 나누면 된다.',['cartax','carprice'],S=>S.car||S.p>50],
t11:[C9,'해외 주식 세금은 250만원부터','미국 주식으로 번 돈은 팔 때 셈한다. 한 해에 번 돈에서 잃은 돈을 빼고, 250만원을 더 뺀 나머지에 22%를 매긴다. 해마다 250만원씩 이익을 확정하면 그만큼은 세금이 없다.',{b:[['1,000만원을 한 해에 다 팔면',165,'165만원','dn'],['네 해에 나눠 250만원씩 팔면',0,'0원','up']]},'올해 미국 주식으로 500만원을 벌고 다른 미국 주식으로 300만원을 잃고 팔았다. 세금은?',['55만원','없다'],1,'500에서 300을 빼면 200만원이다. 250만원이 안 되니 세금이 없다.',['ovstax','stktax'],S=>(S.h.sp||0)+(S.h.nd||0)+(S.h.nv||0)>S.wg*.3],
t1:[C9,'부동산 세금은 네 번 온다','살 때 취득세, 가지고 있을 때 재산세, 임대료를 받을 때 소득세, 팔아서 남으면 양도세다. 값만 보고 사면 네 번 놀란다. 아래는 3억원짜리 상가를 사서 열 해 뒤 4억원에 판 보기다.',{b:()=>[['살 때 취득세 4.6%',1380,'1,380만원'],['열 해 재산세(어림)',600,'약 600만원'],['팔 때 양도세(어림)',980,'약 980만원','dn']],s:'임대료에 매기는 소득세는 다른 벌이에 따라 달라 뺐다'},'3억원짜리 상가를 살 때 통장에 더 있어야 할 돈은?',['취득세와 중개료까지 1,600만원쯤','등기 비용 몇십만원'],0,'취득세 1,380만원에 중개료 0.9%까지 붙는다. 집보다 상가의 취득세가 훨씬 높다.',['acqtax','ptaxlaw'],see],
t3:[C9,'건물 값은 임대료로 잰다','집은 살고 싶은 마음이 값을 정하지만 건물은 임대료가 정한다. 한 해 임대료에서 비용을 뺀 돈을 값으로 나눈 것이 수익률이다. 예금 이자보다 얼마나 높은지부터 본다.',{b:[['한 해 임대료',1410,'1,410만원'],['비용(수리, 관리)',195,'−195만원','dn'],['남는 돈',1215,'1,215만원','up']],s:'값이 3억원이면 수익률은 4.05%'},'임대료는 그대로인데 예금 이자가 2%에서 5%로 올랐다. 건물 값은?',['내리는 쪽으로 눌린다','상관없다'],0,'가만히 둬도 5%를 주는데 4%짜리 건물을 비싸게 살 사람은 없다. 금리가 오르면 건물 값이 무거워진다.',['bldyield','landidx'],see],
t4:[C9,'비어 있어도 이자는 나간다','세입자가 나가면 임대료는 그날로 멈추지만 이자와 관리비는 멈추지 않는다. 한 칸짜리는 전부 아니면 전무다. 여러 칸이면 한 칸이 비어도 버틴다.',{b:[['상가 한 칸이 비면',100,'임대료 0원','dn'],['네 칸 가운데 하나가 비면',25,'4분의 1만 준다'],['열두 칸 가운데 하나가 비면',8,'12분의 1만 준다','up']]},'상가를 사기 전에 가장 먼저 할 일은?',['옆 가게들이 얼마나 비어 있는지 걸어서 세 본다','외벽 색을 본다'],0,'비어 있는 가게가 많은 거리에서는 내 가게도 오래 빈다. 낮과 밤, 평일과 주말에 가 본다.',['bldempty','shoplaw','shopcap'],see],
t5:[C9,'빌려서 사면 더 버는가','임대 수익률이 대출 금리보다 높으면 빌릴수록 내 돈의 수익률이 오른다. 낮으면 거꾸로다. 빌릴수록 더 빨리 가난해진다.',{b:[['수익률 5%, 금리 3%로 절반 빌리면',7,'내 돈의 7%','up'],['빌리지 않으면',5,'5%'],['수익률 4%, 금리 5%로 절반 빌리면',3,'내 돈의 3%','dn']]},'수익률 4%짜리 상가를 금리 5%로 빌려 사도 된다면, 무엇을 믿는 것일까?',['임대료가 꼬박꼬박 나온다는 것','값이 오르거나 임대료가 오른다는 것'],1,'지금 숫자로는 손해다. 앞으로 오를 것에 거는 것이니 안 오르면 어떻게 버틸지 정해 두어야 한다.','rtilaw',S=>see(S)&&S.p>60],
t6:[C9,'전세 끼고 사는 집','세입자의 전세금을 안고 집을 사면 적은 돈으로 살 수 있다. 하지만 그 돈은 갚아야 할 빚이다. 두 해 뒤 전셋값이 내리면 차액을 내 돈으로 돌려줘야 한다.',{b:[['5억원짜리 집의 전세금',30,'3억원'],['내 돈',20,'2억원'],['전셋값이 20% 내리면 돌려줄 돈',6,'6,000만원','dn']]},'집값이 10% 내렸다. 내 돈 2억원은?',['1억 8천만원이 된다','1억 5천만원이 된다'],1,'집값 5억이 4억 5천이 됐고 전세금 3억은 그대로다. 집은 10% 내렸는데 내 돈은 25% 줄었다.','jbtax',S=>see(S)&&S.p>80],
t7:[C9,'땅은 길부터 본다','땅은 모양보다 길이 먼저다. 길에 닿지 않은 땅에는 집을 지을 수 없고, 지을 수 없는 땅은 팔기도 어렵다. 서류 석 장이면 대부분 안다. 토지대장, 지적도, 토지이용계획.',{b:[['길에 붙은 땅',100,'100'],['길이 없는 땅',45,'45쯤','dn']],s:'같은 동네 땅값을 100으로 봤을 때. 게임이 어림한 값'},'"곧 개발된다"며 산 하나를 마흔 명이 나눠 사자고 한다. 맞는 대답은?',['주소를 받아 서류를 떼 보고 직접 가 본다','적은 돈이니 넣어 본다'],0,'나눠 가진 땅은 나 혼자 팔 수도 지을 수도 없다. 정말 좋은 땅이면 전화로 팔지 않는다.',['blindland','splitland'],see],
t8:[C9,'논밭은 농사짓는 사람의 것','농지를 사려면 농사를 짓겠다는 증명을 받아야 한다. 이름만 올리고 놀리면 해마다 땅값의 4분의 1을 물 수도 있다. 대신 여덟 해를 직접 지으면 양도세를 한 해 1억원까지 깎아 준다.',{b:[['그냥 가진 논을 팔 때 세금',100,'100%','dn'],['여덟 해 직접 지은 논',0,'1억원까지 0원','up']]},'농지가 싸다고 사려는 회사원에게 할 말은?',['값보다 농사지을 수 있는지가 먼저다','싸니까 사 두면 언젠가 오른다'],0,'주말농장으로 쓸 수 있는 넓이는 따로 정해져 있다. 사기 전에 읍·면사무소에 물어본다.','farmlaw',S=>see(S)&&S.p>90],
t9:[C9,'팔 때는 남긴 돈에 세금','양도세는 판 값이 아니라 남긴 돈에 매긴다. 산 값, 취득세, 중개료, 큰 수리비를 빼 준다. 영수증이 곧 돈이다. 오래 가질수록 더 빼 주고 한두 해 만에 팔면 세율이 확 오른다.',{b:[['한 해 안에 팔면',55,'남긴 돈의 55%','dn'],['두 해 안에 팔면',44,'44%','dn'],['열 해 뒤에 팔면(1억원 남김)',14.1,'약 14%','up']],s:'지방소득세까지. 건물과 땅'},'한 채뿐인 집을 다섯 해 살고 8억원에 팔았다. 양도세는?',['남긴 돈의 절반','없다'],1,'한 채뿐이고 두 해를 넘겼고 12억원이 안 된다. 그래서 집 한 채를 오래 가진 사람은 대개 양도세를 내지 않는다.',['cgttax','hometax'],see],
t10:[C9,'12월에 한 번 더','비싼 집과 넓은 땅을 가지면 재산세에 더해 12월에 종합부동산세를 낸다. 팔지 않아도, 벌지 않아도 나온다. 그래서 땅 부자 가운데 현금이 없는 사람이 많다.',{b:[['한 채뿐인 집',12,'공시가 12억원 넘을 때'],['집이 여러 채',9,'합쳐서 9억원 넘을 때'],['빈 땅',5,'합쳐서 5억원 넘을 때','dn']]},'노는 땅만 많고 버는 돈이 적은 사람이 12월을 버티는 방법은?',['땅 일부를 팔거나 쓸모 있게 바꾼다','고지서를 무시한다'],0,'가지고만 있어도 나가는 돈이 있다. 재산이 많다는 것과 쓸 돈이 있다는 것은 다르다.','jbtax',S=>(S.re||[]).length>0||E.net(S)>S.wg*8],
t12:[C9,'물려주는 주머니는 열 해마다 찬다','성인 자녀에게는 열 해에 5,000만원까지 세금 없이 줄 수 있다. 결혼하거나 아이를 낳은 때에는 1억원이 더 열린다. 넘는 돈도 1억원까지는 10%라, 나중에 한꺼번에 물려주는 것보다 싸다.',{b:[['결혼할 때 1억 5,000만원을 주면',0,'세금 0원','up'],['아무 때나 1억 5,000만원을 주면',970,'970만원'],['상속으로 40% 구간에서 주면',5820,'5,820만원','dn']]},'돈을 준 뒤 다섯 해 만에 세상을 떠났다. 그 돈은?',['상속 재산에 다시 합쳐서 셈한다','이미 준 것이니 상관없다'],0,'떠나기 전 열 해 안에 자녀에게 준 돈은 합친다. 그래서 미리 주는 일은 건강할 때 시작한다.','gifttax',S=>S.fam.k.length>0||S.age>=48],
t13:[C9,'상속세는 누가 낼까','배우자와 자녀가 있으면 10억원까지는 대개 세금이 없다. 넘는 만큼에 10%부터 50%까지 매긴다. 문제는 크기보다 현금이다. 여섯 달 안에 내야 하는데 재산이 건물뿐이면 급하게 팔게 된다.',{b:[['남긴 재산 10억원',0,'0원','up'],['15억원',5959,'약 6,000만원'],['30억원',31594,'약 3억 1,600만원','dn']],s:'배우자와 자녀 둘이 법에 정한 몫대로 나눌 때. 장례비 같은 다른 공제는 뺐다'},'건물 20억원과 예금 5,000만원을 남겼다. 가족에게 가장 큰 걱정은?',['세금 낼 현금이 없다','세금이 하나도 없다'],0,'나눠 내는 방법도 있지만 이자가 붙는다. 낼 돈을 미리 모아 두는 것도 물려주는 일이다.',['inhtax','inhpay','inhwho'],S=>S.age>=50||E.net(S)>S.wg*12],
t15:[C9,'종이 한 장','유언이 없으면 법이 정한 대로 나눈다. 배우자가 1.5, 자녀가 저마다 1이다. 현금은 나누기 쉽지만 집과 건물은 쪼갤 수 없어 다툼이 된다.',{b:[['배우자',42.9,'1.5'],['첫째',28.6,'1'],['둘째',28.6,'1']]},'말로 한 유언은?',['가족이 모두 들었으면 힘이 있다','정해진 방식으로 남겨야 힘이 있다'],1,'직접 손으로 쓰고 날짜, 주소, 이름, 도장을 갖추거나 공증을 받는다. 하나라도 빠지면 힘이 없다.','inhtax',m4(52)]};
Object.assign(GM.L,N);GM.STUDY=GM.STUDY||{};for(const k in N)GM.STUDY[k]=k;GM.STUDY.c3='c3';
const put=(id,af)=>{const i=GM.ORD.indexOf(af);GM.ORD.splice(i<0?GM.ORD.length:i+1,0,id)};
put('t2','c6');put('t14','t2');put('t11','t14');put('t1','t11');put('t3','t1');put('t4','t3');put('t7','t4');put('t9','t7');put('t5','t9');put('t6','t5');put('t8','t6');put('t10','t8');put('t12','t10');put('t13','t12');put('t15','t13');
if(GM.CAT)GM.CAT.push([C9],[C9,8]);
// ================================================= 인생 9장, 10장
const net1=S=>RE.rent(S)-RE.loan(S)*RE.rate(S)/1200;
FL.CH.push(
{n:'건물주',who:'oh',t:'오 사장이 건물 앞에 차를 세운다. "사람들은 임대료만 봅니다. 저는 빈 칸을 봅니다." 우편함 네 개 가운데 하나에 전단이 쌓여 있다. 집을 사는 일과 건물을 사는 일은 다르다.',
 m:[['re1','건물이나 땅 하나 가져 보기','go:re',S=>(S.re||[]).length>0||S.sold>0,S=>F(S,'re')?'서류부터 떼어 본다':`재산이 ${W(S.wg*4)}을 넘으면 볼 수 있다`],['rp','임대료로 이자와 관리비를 내고 열두 달 이어서 남기기','go:re',S=>(S.fw.c.rp||0)>=12,S=>`${S.fw.c.rp||0}달째`],['rl','임대료로 생활비의 4분의 1 벌기','go:re',S=>net1(S)>=E.living(S)*.25,S=>`${Math.max(0,Math.round(net1(S)/Math.max(1,E.living(S))*100))}%`],['t5','건물과 세금 다섯 과 맞히기','go:book',S=>FL.inCh(S,[C9])>=5,S=>`${FL.inCh(S,[C9])}과`]],
 e:'오 사장이 우편함을 가리킨다. 네 칸 모두 비어 있다. 사람이 산다는 뜻이다. "이제 저한테 안 물어보셔도 되겠네."',
 q:[['4억원짜리 상가의 한 달 임대료가 150만원, 한 해 비용이 200만원이다. 수익률은?',['4.5%','4%','3.75%'],1,'한 해 1,800만원에서 200만원을 빼면 1,600만원이다. 4억원으로 나누면 4%다.'],['임대 수익률 4%, 대출 금리 5%다. 더 많이 빌리면 다달이 남는 돈은?',['늘어난다','줄어든다'],1,'빌린 1억원이 400만원을 벌고 500만원을 낸다. 빌릴수록 준다.'],['산 값 3억원, 판 값 4억원, 취득세와 중개료와 수리비 영수증이 2,000만원이다. 양도세를 매기는 바탕은?',['4억원','1억원','8,000만원에서 시작한다'],2,'남긴 돈에서 든 돈을 빼 준다. 거기서 오래 가진 몫과 250만원을 더 뺀다.']]},
{n:'물려주는 날',who:'kid2',t:S=>kids(S)?'다 큰 아이가 귤을 까며 묻는다. "나중에 저희는 뭘 하면 돼요?" 대답을 하려고 서랍을 열었더니 종이가 뒤섞여 있다. 모으는 일만 배웠지 넘기는 일은 배운 적이 없다.':'서랍을 열었더니 종이가 뒤섞여 있다. 내가 없으면 이 종이들을 누가 읽을까. 모으는 일만 배웠지 넘기는 일은 배운 적이 없다.',
 m:[['tx','평생 낸 세금 들여다보기','go:tax',S=>!!S.fw.d.tax,S=>'세금 화면에서'],['cash','상속세를 낼 현금 마련하기','go:pass',S=>S.age>=55&&est(S).fin>=est(S).tax,S=>S.age<55?'쉰다섯 살부터 잰다':`세금 ${W(est(S).tax)}, 현금 ${W(est(S).fin)}`],['gw','미리 물려주거나 유언장 쓰기','go:pass',S=>!!S.fw.d.gift||!!F(S,'will'),S=>'물려주기 화면에서'],['r60','교과서 예순 과 맞히기','go:book',S=>GM.right(S)>=60,S=>`${GM.right(S)}과`]],
 e:'서랍이 가벼워졌다. 봉투마다 이름이 적혀 있다. 마지막 봉투에는 첫 월급날에 배운 한 줄을 넣었다.',
 q:[['배우자와 자녀 둘을 두고 9억원을 남겼다. 상속세는?',['1억 8천만원쯤','대개 없다'],1,'배우자 몫 5억원과 일괄 공제 5억원을 빼면 남는 것이 없다.'],['과세표준이 3억원이다. 상속세는? (1억원까지 10%, 5억원까지 20%)',['3,000만원','5,000만원','6,000만원'],1,'1억원의 10%인 1,000만원과 나머지 2억원의 20%인 4,000만원을 더한다.'],['자녀에게 세금을 가장 적게 내고 물려주는 방법은?',['떠나기 전 해에 한꺼번에','일찍부터 열 해마다 나눠서'],1,'열 해마다 주머니가 새로 차고, 준 뒤에 불어난 돈은 아이 것이 된다.']]});
const fm=FL.month;FL.month=S=>{
 fm(S);const c=S.fw.c;c.rp=(S.re||[]).some(r=>r.u&&r.in>0)&&net1(S)>0?(c.rp||0)+1:0;
 // 기존 월말 결산을 읽어 자녀가 선택했던 목표를 한 번만 가족 일지에 남긴다.
 if(!S.day&&S.vocation&&S.dreamMonth==null&&dreamMet(S)){
  S.dreamMonth=S.p;S.log.push([S.p,'어릴 적 꿈',careers[S.vocation].n+'의 목표를 이뤘다.'])
 }
};
// 등대항 생활 수첩. 건물 모양과 개인 기록은 실제 연표나 시세와 구별한다.
function district(S){
 // 항구의 배경은 게임에서 해외 투자ㆍ통신 판매ㆍ앱이 열리는 순서를 따른다.
 // 뒤섞기는 섞인 실제 연도가 아닌 지나온 인생 장으로 앞뒤를 정한다.
 const era=S.mode==='mix'?(S.m0==='real'?3:Math.min(3,Math.floor((S.fw?.n||0)/3))):
    J(S)>=E.BIZ.app.from?3:J(S)>=E.BIZ.shop.from?2:J(S)>=E.OPEN.sp?1:0;
 const goals=[GM.GOAL[2],GM.GOAL[4],GM.GOAL[8]],n=E.net(S),wealth=goals.filter(v=>n>=v).length;
 const blocks=(S.re||[]).filter(r=>r.u&&!r.bu).length;
 const name=['등대 포구','돛배 거리','바다 시장','별빛 만'][era];
 const lights=['산책로','정원 조명','시계탑','관람차'];
 return {era,wealth,name,lights,goals,blocks,style:[era,wealth,Math.min(3,blocks),S.biz?.k||'',S.biz?.stores?.length||0,S.home.k].join('-')}
}
const careers={
 build:{n:'건축가',study:['h3','t3','t4'],txt:'빈 건물에 어떤 가게가 어울릴까요?',trip:'tower',goal:'건물 한 채에서 관리비와 대출 이자를 빼고도 임대료를 남겨 보자.',path:'suites',button:'집과 건물 보기',title:'골목을 살린 건축가'},
 market:{n:'상인',study:['b5','s2','s6'],txt:'가게에 손님이 줄면 무엇부터 확인할까요?',trip:'boat',goal:'내 사업을 운영하며 한 달을 마쳐 보자.',path:'firm',button:'사업 경영 보기',title:'가게 문을 연 상인'},
 finance:{n:'자산 관리사',study:['b1','w1','w4'],txt:'돈을 언제 쓸지부터 생각해 볼까요?',trip:'picnic',goal:'통장과 예금에 생활비 여섯 달치를 모아 보자.',path:'bank',button:'통장과 예금 보기',title:'내일을 준비한 자산 관리사'}
};
function dreamMet(S){
 if(S.vocation==='finance')return GM.AIM.em[2](S);
 if(S.vocation==='market')return !!S.biz&&S.biz.h>0;
 if(S.vocation==='build')return (S.re||[]).some(r=>r.u&&!r.bu&&!r.je&&RE.rentNow(S,r)>RE.cost(S,r)+(r.ln||0)*RE.rate(S)/1200);
 return false
}
function pupil(S,i){
 if(!Number.isInteger(i)||i<0||i>=kids(S))return null;
 const entry=S.kd?.[i]?.school||{};
 const path=Object.prototype.hasOwnProperty.call(careers,entry.path)?entry.path:'';
 const c=careers[path],lessons=entry.lessons||[],trips=entry.trips||[];
 const todo=c?.study.filter(id=>!lessons.includes(id))||[];
 return {path,c,lessons,trips,todo,career:entry.career||'',age:Math.max(0,Math.floor(kAge(S,i))),
   ready:!!c&&!todo.length&&trips.includes(c.trip)&&kAge(S,i)>=19}
}
function school(S,i,act,v,answer){
 const y=pupil(S,i);
 if(!y||S.day||S.end)return false;
 if(act==='path'&&(!Object.prototype.hasOwnProperty.call(careers,v)||y.career||v===y.path))return false;
 if(act==='trip'&&(!['tower','boat','picnic'].includes(v)||y.trips.includes(v)))return false;
 if(act==='class'&&(!v||v!==y.todo[0]||GM.L[v][6]!==answer))return false;
 if(act==='career'&&(!y.ready||y.career))return false;
 if(!['path','trip','class','career'].includes(act))return false;
 const k=kid(S)[i],d=k.school=k.school||{lessons:[],trips:[]};
 if(act==='path')d.path=v;
 if(act==='trip')d.trips.push(v);
 if(act==='class')d.lessons.push(v);
 if(act==='career'){
  d.career=y.path;S.log.push([S.p,ord(i)+'의 진로',y.c.n+'의 길을 걷기로 했다.'])
 }
 return true
}
// 새 기기에서도 읽을 수 있도록 결산 요약과 마지막 여섯 줄만 남긴다.
function story(S){
 return {right:GM.right(S),chapter:S.fw?.n||0,taxes:TAX.total(S),
  log:S.log.slice(-6).reverse().map(([p,k,v])=>[E.when(S,p).y,k,v])}
}
function lifeTitles(S){
 const f=S.fin,out=[],r=S.biz?.peer,car=S.harbor?.collection||[],child=S.kd?.filter(k=>k.school?.career).length||0;
 const add=(n,why)=>out.push({n,why});
 if(S.dreamMonth!=null&&careers[S.vocation])add(careers[S.vocation].title,'어릴 적 꿈을 이뤘어요. '+E.when(S,S.dreamMonth).y+'에 첫 목표를 마쳤어요.');
 if(S.inherited?.length)add('다시 불을 켠 사람','선대의 '+S.inherited.map(x=>x.n).join(' · ')+'을 이어받았어요.');
 if(S.biz?.stores?.length)add('항구의 개척자',E.BIZ[S.biz.k].n+'에서 지점 '+S.biz.stores.length+'곳을 열었어요.');
 else if(S.biz&&r?.won)add('골목에서 이긴 사장님','투자비를 빼고도 이웃 가게를 앞선 연간 결산이 '+r.won+'번이에요.');
 if(child)add('꿈을 키운 부모','자녀 '+child+'명과 공부하고 여행하며 진로를 찾았어요.');
 if((S.re||[]).some(x=>x.u)&&net1(S)>0)add('불 켜진 건물의 주인','임대료에서 관리비와 대출 이자를 빼고도 돈이 남아요.');
 if(car.length===Object.keys(RE.CAR).length)add('해안도로 수집가','전시장 차종을 모두 모형으로 남겼어요.');
 if(['tower','boat','picnic','drive'].every(id=>S.harbor?.marks?.some(m=>m.id===id)))add('등대항 탐험가','모든 여행길에 도장을 남겼어요.');
 if(GM.right(S)>=60)add('마을의 선생님','교과서 '+GM.right(S)+'과를 맞혔어요.');
 if(f?.gg>0)add('먼저 나눈 사람','살아 있을 때 자녀에게 증여했어요.');
 if(f&&f.rest+f.gv>f.tt)add('거북이보다 멀리 간 사람','물려준 재산의 합이 거북이를 앞섰어요.');
 if(!out.length)add(S.home.k==='own'?'내 집의 불빛':'나만의 항로',S.home.k==='own'?'마지막까지 내 집을 지켰어요.':'첫 월급부터 '+S.age+'살까지 내 손으로 살림을 꾸렸어요.');
 return out
}
// 상속은 기존 결산의 몫을 나누는 연출이다. 부모의 자산을 현금에 중복해서 더하지 않는다.
function heirAssets(S,i){
 if(!S?.fin||S.day||!S.end||!Number.isInteger(i)||i<0||i>=kids(S))return [];
 const entries=[];
 if(S.biz)entries.push({id:'biz',n:E.BIZ[S.biz.k].n,v:E.bizVal(S),why:S.biz.h<=0?'폐업 중':''});
 // 생전에 첫째에게 준 가업은 당시 증여 잔액 안에서만 되살린다.
 if(i===0&&S.kd?.[i]?.shop&&!S.biz){
  const k=S.kd[i],v=E.bizVal({biz:k.shop});
  entries.push({id:'gift',n:'증여한 '+E.BIZ[k.shop.k].n,v,why:k.v<v?'증여 잔액 부족':''})
 }
 for(const r of S.re||[])if(r.u||r.bu){
  const v=RE.value(S,r)-(r.ln||0)-(r.d||0);
  const why=r.bu?'공사 중':r.sale?'매도 중':S.fin.how==='fire'?'급매 결산':v<=0?'순가치 없음':'';
  entries.push({id:'r'+r.id,n:r.n,v,why})
 }
 return entries
}
function transfer(S,x,id,ratio){
 if(id==='biz'||id==='gift'){
  const b=x.biz=JSON.parse(JSON.stringify(id==='gift'?S.kd[0].shop:S.biz));
  b.put*=ratio;b.last=0;b.bad=0;x.job=null;
  if(b.peer)b.peer={age:b.age,scale:b.scale,h:b.h,base:b.base,last:0,months:0,total:0,ours:0,paid:0,won:0};
  if(S.lastPut!=null)x.lastPut=Math.min(0,S.lastPut-S.p);
  return E.bizVal(x)
 }
 const r=S.re.find(o=>'r'+o.id===id);
 const b=JSON.parse(JSON.stringify(r));
 // 새 시세에서 등기 시점의 가치와 대출, 돌려줄 보증금을 각각 같은 비율로 맞춘다.
 const market=RE.value(S,r)*ratio;
 b.f*=market/RE.value(x,b);b.p0=market;b.p=b.ac=b.ex=b.in=0;
 b.id=++x.rn;b.ln=(r.ln||0)*ratio;b.d=(r.d||0)*ratio;b.q=(r.q||0)*ratio;
 // 기존 전세의 계약 월을 자녀 판의 기준으로 환산한다. 0은 월세를 뜻하므로 당월 계약만 0 바로 아래를 쓴다.
 if(r.je)b.je=-Math.max(Number.EPSILON,Math.min(23,S.p-r.je));
 delete b.np;delete b.cx;delete b.sale;
 x.re.push(b);x.fl.re=1;
 return RE.value(x,b)-b.ln-b.d
}
// 부모가 낸 세금과 증여를 중복 계산하지 않는다. 자녀의 새 판은 첫 출근 때로 되돌려 보는 가상의 이야기다.
function successor(S,i,g,assets=''){
 const f=S&&S.fin;
 if(!f||S.day||!S.end||!Number.isInteger(i)||i<0||i>=f.k||i>=kids(S)||!(S.wg>0))return null;
 const gift=S.kd?.[i]?.v??f.kv?.[i]??0,share=f.each,capital=share+gift;
 if(![share,gift,capital,capital/S.wg].every(v=>Number.isFinite(v)&&v>=0))return null;
 // 이전 판을 바꾸지 않고 같은 자녀를 고르면 같은 초기 시세가 나온다.
 const seed=(Math.imul(S.seed|0,1664525)+1013904223+i)>>>0;
 const child=E.newGame({mode:'mix',fast:S.fast,g:g==='f'?'f':'m',seed,legacy:capital/S.wg});
 const initial=child.h.dep,ratio=child.wg/S.wg,chosen=assets?String(assets).split(','):[];
 const available=heirAssets(S,i),moving=[],career=pupil(S,i)?.career||'';
 if(new Set(chosen).size!==chosen.length)return null;
 for(const key of chosen){
  const item=available.find(a=>a.id===key);
  if(!item||item.why||!(item.v>0)||item.v*ratio>child.h.dep+1e-7)return null;
  const value=transfer(S,child,key,ratio);
  if(!Number.isFinite(value)||Math.abs(item.v*ratio-value)>Math.max(1e-7,initial*1e-10))return null;
  child.h.dep=Math.max(0,child.h.dep-value);moving.push({n:item.n,v:value,id:key})
 }
 if(Math.abs(E.net(child)-initial)>Math.max(1e-7,initial*1e-10))return null;
 if(moving.length){
  child.inherited=moving;child.hist.me[0]=Math.round(initial);
  GM.mark(child)
 }
 if(career&&careers[career])child.vocation=career;
 const past=Array.isArray(S.lineage)?S.lineage:[];
 child.lineage=[...past,{parent:S.seed,child:i,age:S.age,who:S.g,when:E.when(S),
   wage:S.wg,estate:f.n,tax:f.tax,rest:f.rest,gift,share,capital,initial,cash:child.h.dep,moving,career,ending:lifeTitles(S)[0].n,
   story:story(S),count:f.k,place:S.home.k,trade:S.trade,work:S.biz?.k||'',stories:S.harbor?.marks?.length||0}];
 child.log.push([0,'가족 기록',ord(i)+'의 첫 출근. 물려받은 몫과 증여 잔액을 새 판의 임금 수준으로 환산했다.']);
 if(moving.length)child.log.push([0,'직접 물려받음',moving.map(a=>a.n).join(' · ')]);
 child.fw.n0=initial;
 return child
}

G.LATE={story,district,careers,pupil,school,lifeTitles,heirAssets,successor,month,extend,give,gtax,left,free,recent,kid,kids,kAge,est,ways,settle,fight,hpm,hpOk,hpGo,ord,net1,jo};
})(typeof window!=='undefined'?window:globalThis);

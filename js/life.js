// 살면서 생기는 일. o:[보이는 말, 덧붙임, 확률(없으면 확정), 결과(S,성공여부)=>글]
(function(G){'use strict';
const E=G.E,{ix,J,rnd,cash,mind,rep,w,won,clamp,hprice,ym}=E;
const R=S=>S.mode!=='mix',yr=S=>ym(J(S))[0],in_=(S,a,b)=>!R(S)||(J(S)>=ix(...a)&&(!b||J(S)<=ix(...b)));
const job=S=>!!S.job,rk=(S,a,b=9)=>S.job&&S.job.rank>=a&&S.job.rank<=b,later=(S,m,id,x)=>S.later.push({p:S.p+m,id,x});
const pr=(S,b,k=.006)=>clamp(b+(S.rep-50)*k,.05,.95),pay=S=>Math.round(E.grade(S)),raise=(S,r)=>{if(S.job)S.job.mult*=1+r};
const quit=S=>{S.wasRank=S.job?S.job.rank:0;S.wasMult=S.job?S.job.mult:.8;S.job=null};
const bizOpts=S=>Object.keys(E.BIZ).filter(k=>!R(S)||J(S)>=E.BIZ[k].from).map(k=>{const b=E.BIZ[k];return[b.n+' 차리기',`${won(w(S,b.cost))} 필요. ${b.s}`,null,S=>{const c=E.startBiz(S,k);return`명패를 새로 팠다. ${b.n}, 대표는 나다. 통장에서 ${won(c)}원이 빠져나갔다.`},w(S,b.cost)]});
const L={
// ================================================= 회사
steal:{g:'회사',w:5,c:S=>rk(S,0,3),cool:70,t:'내 기획안이 팀장 이름으로 올라갔다',b:'임원 회의에서 팀장이 내가 밤새 만든 기획안을 자기가 한 것처럼 발표했다. 옆자리 동기가 내 얼굴을 본다.',o:[
 ['참는다','마음은 상하지만 찍히지 않는다',null,S=>{mind(S,-9);rep(S,3);return'웃으며 넘겼다. 팀장이 그날 저녁을 샀다. 밥맛은 없었다.'}],
 ['따로 찾아가 말한다','조용히, 증거를 들고',S=>pr(S,.55),(S,k)=>k?(rep(S,8),mind(S,6),'팀장이 다음 회의에서 내 이름을 불렀다. 해 보길 잘했다.'):(rep(S,-6),mind(S,-6),'"서운했구나"로 끝났다. 다음 주부터 일이 두 배가 됐다.')],
 ['회의에서 바로 말한다','통쾌하지만 위험하다',S=>pr(S,.26),(S,k)=>k?(rep(S,13),mind(S,14),'회의실이 조용해졌다. 임원이 원본 파일을 보자고 했고, 그 자리에서 정리가 끝났다.'):(rep(S,-17),mind(S,4),'속은 시원했다. 그 뒤로 내 자리에는 아무도 결재를 올리지 않는다.')]]},
scout:{g:'회사',w:6,c:S=>job(S)&&S.rep>42&&S.p-S.job.since>14,cool:46,t:'다른 회사에서 전화가 왔다',b:S=>`경쟁사 인사팀이다. 지금 월급 ${won(pay(S))}원보다 20% 더 주겠다고 한다. 답은 이번 주까지 달라고 한다.`,o:[
 ['옮긴다','월급 20% 오름. 가 봐야 아는 것도 있다',S=>.76,(S,k)=>{S.job.neg=S.p;if(k){raise(S,.2);S.rep=50;mind(S,5);return'첫 달부터 찍히는 숫자가 다르다. 평판은 처음부터 다시 쌓아야 한다.'}raise(S,.08);S.rep=44;mind(S,-12);cash(S,-pay(S)*2);return'가 보니 월급이 밀리는 회사였다. 두 달 치를 못 받고, 약속한 돈도 깎였다.'}],
 ['이 제안을 들고 지금 회사와 이야기한다','성공하면 남아서 오른다',S=>pr(S,.45,.009),(S,k)=>k?(raise(S,.12),S.job.neg=S.p,mind(S,8),'"자네가 나가면 곤란하지." 월급이 12% 올랐다.'):(rep(S,-10),mind(S,-6),'"그럼 가 보게." 가지도 못하고 눈치만 보게 됐다.')],
 ['남는다','다음 협상 때 이 제안을 써먹을 수 있다',null,S=>{S.offer=1;rep(S,3);return'정중히 거절하고 받은 명함은 버리지 않았다. 다음 연봉 협상 때 꺼낼 카드가 하나 생겼다.'}]]},
night:{g:'회사',w:4,c:S=>rk(S,0,4),cool:50,t:'석 달짜리 급한 일',b:'잘되면 이름이 남고, 안되면 몸만 상한다. 팀장이 "해 볼 사람" 하고 둘러본다.',o:[
 ['손을 든다','평판을 걸고 몸을 쓴다',S=>pr(S,.62),(S,k)=>{mind(S,-14);return k?(rep(S,15),cash(S,pay(S)*1.2),'납품 날 새벽, 다 같이 국밥을 먹었다. 특별 상여가 나왔다.'):(rep(S,-3),'마지막 주에 발주처가 방향을 바꿨다. 남은 것은 피로뿐이다.')}],
 ['눈을 피한다','몸은 편하다',null,S=>{rep(S,-4);mind(S,3);return'동기가 손을 들었다. 고맙기도 하고 조금 찜찜하기도 하다.'}]]},
imfcut:{g:'회사',w:99,once:1,c:S=>job(S)&&R(S)&&J(S)>=ix(1998,1)&&J(S)<=ix(1998,4),t:'상여금 반납 동의서',b:'회사가 어렵다며 종이 한 장을 돌린다. 올해 상여금을 내놓고 고용은 지키자는 내용이다. 먼저 쓴 이름이 벌써 스무 개다.',fact:'1998년 월급',o:[
 ['서명한다','월급이 준다. 자리는 지키기 쉽다',null,S=>{raise(S,-.07);rep(S,6);mind(S,-6);return'이름을 적었다. 그해 겨울 회사 난방은 18도였다.'}],
 ['서명하지 않는다','돈은 지킨다. 자리는 모른다',S=>pr(S,.55),(S,k)=>k?(rep(S,-5),'서명하지 않은 사람이 생각보다 많았다. 회사는 없던 일로 했다.'):(quit(S),cash(S,w(S,.25)),mind(S,-22),'두 달 뒤 정리 명단에 이름이 있었다. 석 달 치 월급을 받고 상자를 쌌다.')]]},
goldgive:{g:'나라',w:99,once:1,c:S=>R(S)&&J(S)===ix(1998,1)+1,t:'금 모으기 줄이 길다',b:'은행 앞에 장롱에서 꺼낸 반지와 돌반지를 든 사람들이 줄을 섰다. 나라 빚을 갚자는 운동이다. 금값은 나중에 쳐준다고 한다.',o:[
 ['작은 금반지를 낸다','마음이 뿌듯하다',null,S=>{cash(S,w(S,.01));mind(S,8);return'금값을 원화로 받았다. 돌아오는 길에 이상하게 어깨가 펴졌다.'}],
 ['그냥 지나간다','금은 비쌀 때 파는 물건이다',null,S=>{return'환율이 높을 때라 금값도 원화로는 비쌌다. 계산은 맞는데 발걸음이 빨라졌다.'}]]},
retire:{g:'회사',w:26,c:S=>job(S)&&(S.job.rank>=2||S.age>=45)&&(!R(S)?S.k12<-.2:(in_(S,[1998,1],[1998,12])||in_(S,[2009,1],[2009,9])||in_(S,[2020,1],[2021,2])||(S.age>=50&&rnd(S)<.25))),cool:80,t:'희망퇴직 신청을 받습니다',b:S=>`위로금은 월급 ${pkg(S)}개월 치, ${won(pay(S)*pkg(S))}원이다. 이번에 안 나가면 다음에는 이 조건이 없다고 한다.`,fact:'1998년 은행 명예퇴직',o:[
 ['신청한다','큰돈을 받고 회사를 떠난다',null,S=>{const x=pay(S)*pkg(S);quit(S);cash(S,x);mind(S,-6);S.job0=1;later(S,1,'afterjob');return`통장에 ${won(x)}원이 찍혔다. 다음 날 아침, 갈 곳이 없다는 것이 이상했다.`}],
 ['버틴다','못 버티면 빈손에 가깝다',S=>pr(S,.66,.009),(S,k)=>k?(rep(S,4),mind(S,-7),'자리는 지켰다. 옆 책상 세 개가 비었다.'):(quit(S),cash(S,w(S,.25)),mind(S,-20),later(S,1,'afterjob'),'석 달 뒤 대기 발령이 났다. 위로금은 석 달 치가 전부였다.')]]},
old60:{g:'회사',w:99,once:1,c:S=>job(S)&&S.age>=60,t:'정년퇴직 하는 날',b:S=>`서른 해 넘게 찍은 출근 도장이 오늘로 끝이다. 퇴직금 ${won(pay(S)*8)}원이 들어온다. 후배들이 꽃다발을 들고 서 있다.`,o:S=>[
 ['촉탁으로 더 다닌다','월급은 절반 조금 넘게. 갈 곳이 있다',null,S=>{cash(S,pay(S)*8);S.job.mult*=.55;S.job.neg=S.p+999;S.work=0;mind(S,4);return'같은 책상, 다른 명함이다. 이제 야근은 하지 않는다.'}],
 ['쉰다. 연금으로 산다','국민연금이 매달 조금 나온다',null,S=>{cash(S,pay(S)*8);quit(S);S.ret=1;S.pens=.22;mind(S,16);return'아침에 눈이 떠졌는데 갈 곳이 없었다. 산에 갔다. 다음 날도 갔다.'}],
 ...bizOpts(S).slice(0,2).map(o=>[o[0],o[1]+' 퇴직금이 걸려 있다',null,S=>{cash(S,pay(S)*8);return o[3](S)},o[4]])]},
afterjob:{g:'회사',w:0,c:()=>0,t:'이제 무엇을 할까',b:'출근하지 않는 월요일이다. 통장에는 당분간 버틸 돈이 있고, 전화는 울리지 않는다.',o:S=>[
 ['다시 취직한다','예전보다 덜 받는다',null,S=>{E.hire(S,Math.max(.75,(S.wasMult||.9)*.84),Math.min(4,S.wasRank||0));mind(S,5);return'이력서를 스무 군데 넣고 한 곳에서 연락이 왔다. 예전 월급의 84%다. 그래도 아침에 갈 곳이 생겼다.'}],
 ...(S.biz?[]:bizOpts(S)),
 ...(S.age>=55?[['이제 그만 일한다','모은 돈과 연금으로 산다',null,S=>{S.ret=1;S.pens=.2;mind(S,12);return'명함을 서랍에 넣었다. 이제부터는 모아 둔 돈이 일할 차례다.'}]]:[]),
 ['석 달 쉰다','벌이가 없다. 마음은 돌아온다',null,S=>{mind(S,22);later(S,3,'afterjob');return'늦잠을 자고 산에 다녔다. 석 달은 금방 갔다.'}]]},
venture:{g:'회사',w:30,once:1,c:S=>job(S)&&in_(S,[1999,6],[2000,6])&&R(S),t:'선배가 벤처를 차렸다',b:'"월급은 조금 덜 주지만 주식을 줄게. 코스닥에 올리면 집 한 채다." 사무실에는 소파와 게임기가 있다.',o:[
 ['간다','월급 15% 깎고 주식을 받는다',S=>.14,(S,k)=>{raise(S,-.15);S.job.neg=S.p;mind(S,10);if(k){later(S,9,'ventwin');return'명함에 이사라고 적혀 있다. 밤 열한 시에도 사무실 불이 환하다.'}later(S,13,'ventlose');return'명함에 이사라고 적혀 있다. 밤 열한 시에도 사무실 불이 환하다.'}],
 ['안 간다','주변에서 답답하다고 한다',null,S=>{mind(S,-3);return'"너는 그래서 안 돼." 선배가 웃으며 술값을 냈다.'}]]},
ventwin:{g:'회사',w:0,c:()=>0,t:'회사가 코스닥에 올라갔다',b:'묶여 있던 주식을 팔 수 있는 날이 왔다. 동료들은 더 오른다고 한다.',o:[
 ['오늘 다 판다','확실한 돈',null,S=>{cash(S,w(S,3));mind(S,16);return`${won(w(S,3))}원이 들어왔다. 석 달 뒤 주가는 반의 반이 됐다.`}],
 ['더 기다린다','모두가 그렇게 말한다',null,S=>{cash(S,w(S,.3));mind(S,-14);return'한 달 만에 반, 반년 만에 10분의 1. 겨우 남은 것을 팔았다.'}]]},
ventlose:{g:'회사',w:0,c:()=>0,t:'벤처가 문을 닫았다',b:'게임기는 채권자가 가져갔다. 받은 주식은 종이가 됐다.',o:[['다시 일자리를 찾는다','경험은 남았다',null,S=>{quit(S);E.hire(S,Math.max(.8,S.wasMult*.98),S.wasRank);mind(S,-14);S.prep=(S.prep||0)+1;return'한 달 만에 새 회사에 들어갔다. 회사를 어떻게 하면 안 되는지는 확실히 배웠다.'}]]},
study:{g:'회사',w:4,c:S=>rk(S,0,3),cool:60,t:'퇴근 뒤에 공부를 더 할까',b:S=>`자격증 과정이다. 여섯 달, ${won(w(S,.05))}원. 붙으면 수당이 붙는다.`,o:[
 ['다닌다','돈과 저녁 시간을 쓴다',S=>.68,(S,k)=>{cash(S,-w(S,.05));mind(S,-8);return k?(raise(S,.05),rep(S,7),'합격자 명단에 이름이 있었다. 월급에 수당이 붙었다.'):(rep(S,2),'두 문제 차이로 떨어졌다. 책은 책장에 꽂아 두었다.')}],
 ['쉰다','저녁은 저녁답게',null,S=>{mind(S,5);return'일찍 집에 가서 밥을 해 먹었다.'}]]},
abroad:{g:'회사',w:3,once:1,c:S=>rk(S,1,3)&&S.rep>50,t:'해외 현장에 2년 갈 사람',b:'수당이 월급만큼 나온다. 대신 2년 동안 명절에만 온다.',o:[
 ['간다','돈은 확실하다. 마음이 문제다',null,S=>{cash(S,w(S,.9));rep(S,12);mind(S,-16);return'더운 나라에서 두 번의 여름을 보냈다. 통장과 평판이 같이 두꺼워졌다.'}],
 ['남는다','가까운 사람이 먼저다',null,S=>{mind(S,5);return'자리를 양보한 후배가 고맙다고 했다.'}]]},
junior:{g:'회사',w:4,c:S=>rk(S,1,4)&&S.rep<56,cool:90,t:'후배가 먼저 승진했다',b:'내가 일을 가르친 후배다. 오늘부터 결재 줄에서 내 위에 앉는다.',o:[
 ['축하한다고 말한다','배 속은 쓰리다',null,S=>{mind(S,-8);rep(S,7);return'진심 반, 연습 반이었다. 후배가 고개를 숙였다. 다음 차례에 내 이름이 먼저 나왔다고 들었다.'}],
 ['사표를 쓴다','한번 써 보면 안다',null,S=>{quit(S);cash(S,w(S,.35));mind(S,4);later(S,1,'afterjob');return'퇴직금이 들어왔다. 문을 나설 때는 후련했다.'}],
 ['일에 매달린다','다음에는 내 차례다',null,S=>{mind(S,-14);rep(S,13);S.work=2;return'그날부터 불이 제일 늦게 꺼지는 자리는 내 자리였다.'}]]},
burn:{g:'마음',w:60,c:S=>S.mind<24&&(S.job||S.biz),cool:20,t:'아침에 몸이 일어나지지 않는다',b:'병원에서는 쉬라고 한다. 할 일은 그대로 쌓여 있다.',o:[
 ['석 달 쉰다','벌이가 줄지만 돌아올 수 있다',null,S=>{cash(S,-w(S,.18));mind(S,40);rep(S,-5);return'연락을 끊고 바다에 갔다. 석 달 뒤에는 밥이 맛있었다.'}],
 ['참는다','이 정도는 다들 한다',S=>.35,(S,k)=>k?(mind(S,8),'며칠 지나니 조금 나아졌다. 운이 좋았다.'):(cash(S,-w(S,S.ins?.08:.35)),mind(S,18),rep(S,-8),S.ins?'결국 쓰러졌다. 보험이 병원비 대부분을 냈다.':'결국 쓰러졌다. 입원비와 못 번 돈이 한꺼번에 나갔다.')]]},
// ================================================= 나갈까, 참을까
leave:{g:'갈림길',w:7,c:S=>job(S)&&S.p>30&&(S.mind<58||S.rep>62),cool:44,t:'나갈까, 참을까',b:S=>`점심을 먹다 동료가 말한다. "우리 둘이면 회사 하나 차리겠다." 돌아와 앉은 책상이 작아 보인다. 통장에는 바로 쓸 돈이 ${won(S.h.dep)}원 있다.`,fact:'창업 5년 생존율',o:S=>[
 ['참는다','월급날은 매달 온다',null,S=>{mind(S,-4);rep(S,3);return'"나중에." 그 말을 몇 번째 하는지 모르겠다. 그래도 이번 달 월급은 들어온다.'}],
 ['나갈 준비를 한다','다니면서 배운다. 창업할 때 덜 망한다',null,S=>{S.prep=(S.prep||0)+1;mind(S,-3);cash(S,-w(S,.03));return`주말마다 거래처를 만나고 장부 쓰는 법을 배웠다. 준비 ${S.prep}번째. 준비한 만큼 첫해가 편하다.`}],
 ...bizOpts(S)]},
bizfail:{g:'사업',w:0,c:()=>0,t:'문을 닫는 날',b:'간판을 내렸다. 직원에게 마지막 월급을 주고, 집기는 고물값에 넘겼다.',fact:'창업 5년 생존율',o:S=>[
 ['다시 취직한다','예전보다 덜 받는다',null,S=>{const c=E.closeBiz(S,.06);cash(S,-w(S,.25));E.hire(S,.88,Math.min(3,S.wasRank||1));mind(S,-20);return'밀린 돈을 정리하니 남은 것이 없었다. 아는 사장님이 자리를 하나 내주었다.'}],
 ['작게 다시 시작한다','한 번 망해 본 사람은 다르다',null,S=>{const k=S.biz.k;E.closeBiz(S,.06);cash(S,-w(S,.2));S.prep=(S.prep||0)+1.5;S.job=null;E.startBiz(S,k);S.biz.h+=6;mind(S,-8);return'이번에는 월세가 싼 곳을 골랐고, 외상은 주지 않기로 했다.'}]]},
bizbad:{g:'사업',w:0,c:()=>0,t:'넉 달째 적자다',b:'월세와 월급을 내고 나면 내 통장에서 돈이 나간다. 단골은 아직 있다.',o:[
 ['내 돈을 더 넣고 버틴다','다시 일어설 시간을 산다',null,S=>{const c=w(S,.35);cash(S,-c);S.biz.h+=17;S.biz.bad=0;mind(S,-6);return`${won(c)}원을 더 넣었다. 이번 고비만 넘기면 된다고, 매번 그렇게 말하게 된다.`}],
 ['사람을 줄인다','비용은 준다. 일이 느려진다',null,S=>{S.biz.h+=10;S.biz.scale*=.78;S.biz.bad=0;mind(S,-10);return'둘을 내보냈다. 그날 저녁은 아무도 말이 없었다.'}],
 ['지금 접는다','조금이라도 남을 때',null,S=>{const v=E.closeBiz(S,.35);quit(S);S.wasMult=S.lastBiz.base;later(S,1,'afterjob');mind(S,-8);return`보증금과 집기값으로 ${won(v)}원을 건졌다. 접는 것도 실력이라고들 한다.`}]]},
deal:{g:'사업',w:26,c:S=>S.biz&&S.biz.age>3,cool:15,t:S=>S.biz.k==='sign'?'역 안내사인 공사가 나왔다':S.biz.k==='food'?'큰 회사가 점심을 통째로 맡기겠다고 한다':'큰 거래처가 견적을 달라고 한다',b:S=>S.biz.k==='sign'?'역 여섯 곳의 안내사인을 한꺼번에 바꾸는 일이다. 경쟁사 세 곳이 같은 도면을 들고 있다.':'이 일을 따면 올해는 걱정이 없다. 얼마를 적어 낼지가 문제다.',o:[
 ['싸게 적는다','따기는 쉽다. 남는 게 적다',S=>.74,(S,k)=>k?(S.biz.h+=7,S.biz.scale*=1.06,cash(S,w(S,.06)),mind(S,-3),'일은 땄다. 밤새 만들어 납품하고 보니 남은 돈이 얇다.'):(mind(S,-4),'더 싸게 적은 곳이 있었다.')],
 ['제값을 적는다','실력대로',S=>clamp(.44+(S.biz.h-50)/160,.2,.75),(S,k)=>k?(S.biz.h+=15,S.biz.scale*=1.16,cash(S,w(S,.25)),mind(S,8),'"가격보다 도면이 마음에 들었습니다." 선금이 들어왔다.'):(S.biz.h-=3,mind(S,-4),'한 끗 차이로 떨어졌다고 한다.')],
 ['비싸게 적고 품질을 설명한다','되면 크다',S=>clamp(.22+(S.biz.h-50)/180,.08,.5),(S,k)=>k?(S.biz.h+=22,S.biz.scale*=1.26,cash(S,w(S,.55)),mind(S,14),'견본을 직접 들고 갔다. 담당자가 손으로 만져 보고 고개를 끄덕였다.'):(S.biz.h-=5,mind(S,-6),'견본은 칭찬받았다. 계약은 다른 회사가 했다.')]]},
unpaid:{g:'사업',w:15,c:S=>S.biz&&S.biz.age>6,cool:30,t:'거래처가 돈을 안 준다',b:S=>`석 달 밀린 돈이 ${won(w(S,.4))}원이다. 전화를 받지 않는다. 우리도 이달 월급을 줘야 한다.`,o:[
 ['찾아가 기다린다','끈기로',S=>.5,(S,k)=>k?(mind(S,-6),S.biz.h+=3,'사흘째 되던 날 사장이 나와 절반을 먼저 주었다. 나머지도 두 달 뒤 들어왔다.'):(cash(S,-w(S,.4)),S.biz.h-=9,mind(S,-10),'문은 잠겼고 공장은 비어 있었다. 고스란히 떼였다.')],
 ['절반만 받고 끝낸다','확실한 손해, 빠른 정리',null,S=>{cash(S,-w(S,.2));S.biz.h-=3;return'종이에 도장을 찍고 절반을 받았다. 다음부터는 선금을 받기로 했다.'}]]},
sellco:{g:'사업',w:10,once:1,c:S=>S.biz&&S.biz.scale>1.7&&S.biz.h>58,t:'회사를 사겠다는 사람이 왔다',b:S=>`${won(w(S,S.biz.scale*2.1))}원을 부른다. 직원은 그대로 두겠다고 한다.`,o:[
 ['판다','한 번에 큰돈',null,S=>{const x=w(S,S.biz.scale*2.1);E.closeBiz(S,0);cash(S,x);mind(S,10);S.wasMult=1.6;S.wasRank=4;later(S,2,'afterjob');return`${won(x)}원. 열쇠를 건네는데 손이 조금 떨렸다.`}],
 ['더 부른다','30% 더',S=>.36,(S,k)=>{const x=w(S,S.biz.scale*2.73);if(k){E.closeBiz(S,0);cash(S,x);mind(S,14);S.wasMult=1.6;S.wasRank=4;later(S,2,'afterjob');return`상대가 한참 계산기를 두드리더니 손을 내밀었다. ${won(x)}원.`}return'상대가 웃으며 일어났다. 다시 전화는 오지 않았다.'}],
 ['안 판다','내가 만든 회사다',null,S=>{S.biz.h+=5;mind(S,4);return'돌아오는 길에 간판을 올려다봤다. 아직 할 일이 많다.'}]]},
rentup:{g:'사업',w:9,c:S=>S.biz&&S.biz.k!=='app'&&S.biz.age>18,cool:40,t:'건물주가 월세를 올리겠다고 한다',b:'"요즘 이 동네 시세가 그래요." 옮기자니 단골이 걸린다.',o:[
 ['깎아 달라고 한다','오래 있을 테니',S=>.5,(S,k)=>k?(mind(S,3),'절반만 올리기로 했다. 커피를 두 잔 얻어 마셨다.'):(S.biz.h-=8,'"그럼 비워 주세요." 결국 부르는 대로 냈다.')],
 ['옮긴다','돈이 들고 단골이 준다',null,S=>{cash(S,-w(S,.15));S.biz.h-=3;return'골목 하나 안쪽으로 옮겼다. 월세는 싸졌고 찾아오는 사람은 조금 줄었다.'}]]},
// ================================================= 집
renew:{g:'집',w:99,c:S=>S.home.k==='jeonse'&&S.p-S.home.since>=24&&(S.p-S.home.since)%24<2,cool:20,t:S=>G.BK.hj(S)>=S.home.dep?'집주인이 전세금을 올려 달라고 한다':'전세 시세가 내렸다',b:S=>{const n=G.BK.hj(S),d=n-S.home.dep;return d>=0?`두 해가 지났다. 시세대로면 ${won(d)}원을 더 줘야 한다.`:`지금 시세는 ${won(n)}원으로, 맡긴 돈보다 ${won(-d)}원 낮다. 집주인은 돌려줄 돈이 없다고 한다.`},o:S=>{const n=G.BK.hj(S),d=n-S.home.dep;return d>=0?[
 ['시세대로 올려 준다',won(d)+'원',null,S=>{cash(S,-d);if(S.home.k==='jeonse')S.home.dep=n;return'도장을 찍고 돈을 보냈다. 또 두 해가 생겼다.'}],
 ['절반만 올리자고 한다','조용히 오래 산 세입자라고',S=>.52,(S,k)=>{if(k){cash(S,-d/2);if(S.home.k==='jeonse')S.home.dep+=d/2;return'"그래요, 깨끗하게 쓰셨으니." 절반으로 끝났다.'}cash(S,-d-w(S,.01));if(S.home.k==='jeonse')S.home.dep=n;mind(S,-4);return'"다른 사람 많아요." 결국 다 올려 주었다.'}],
 ['월세로 옮긴다','전세금을 빼서 다른 데 쓴다',null,S=>{E.moveOut(S);mind(S,-6);return'전세금이 통장으로 돌아왔다. 이제 매달 월세가 나간다.'}]]:[
 ['차액을 돌려 달라고 한다','집에 걸린 빚이 많을수록 못 받기 쉽다',S=>S.home.ins?.97:G.BK.hrisk(S)>.8?.38:.82,(S,k)=>{if(k){S.h.dep+=-d;S.home.dep=n;return S.home.ins?'보증보험이 먼저 내주었다. 가입비가 아깝지 않았다.':'석 달을 졸라 차액을 받았다.'}const lost=Math.round(S.home.dep*.3);S.home.dep-=lost;mind(S,-24);return`집이 경매로 넘어갔다. 순서에서 밀려 ${won(lost)}원을 잃었다. 보증보험을 들지 않은 것이 두고두고 생각난다.`}],
 ['그냥 산다','서로 모른 척한다',null,S=>'집주인 목소리가 그 뒤로 부쩍 친절해졌다.']]}},
fomo:{g:'집',w:9,c:S=>S.home.k!=='own'&&S.hist.hn.length>14&&S.hist.hn.at(-1)/S.hist.hn.at(-13)>1.05,cool:40,t:'동창이 집을 샀다고 한다',b:'"작년에 샀는데 벌써 올랐어." 모임에서 집 이야기만 두 시간 했다. 돌아오는 길에 부동산 앞에서 걸음이 느려졌다.',o:[
 ['집 화면을 열어 본다','집 메뉴에서 살 수 있는지 따져 본다',null,S=>{S.goHome=1;return'살 수 있는지, 이자를 감당할 수 있는지부터 따져 보자.'}],
 ['내 속도로 간다','남의 집값은 남의 것',null,S=>{mind(S,-3);return'이어폰을 끼고 눈을 감았다.'}]]},
lottohouse:{g:'집',w:4,once:1,c:S=>S.home.k!=='own'&&in_(S,[2009,6])&&S.p>40,t:'청약에 당첨됐다',b:S=>`넣어 두고 잊었던 청약이다. 시세 ${won(hprice(S,'md'))}원짜리를 20% 싸게 살 수 있다. 계약금은 이번 주까지다.`,o:S=>[
 ['계약한다','집 메뉴보다 싸다. 대출이 붙는다',null,S=>{const p=Math.round(hprice(S,'md')*.8),l=Math.min(Math.round(p*.6),E.maxLoan(S,'own','md',p));if(E.contract(S,{k:'own',t:'md',price:p,loan:l,fix:false})){return`${won(p)}원에 내 집이 생겼다. 빌린 돈은 ${won(l)}원이다.`}mind(S,-14);return'계약금을 맞추지 못했다. 당첨은 다음 사람에게 넘어갔다. 통장에 바로 쓸 돈이 없던 것이 뼈아프다.'}],
 ['포기한다','빚이 무섭다',null,S=>{mind(S,-3);return'문자를 지웠다. 한동안 그 동네를 피해 다녔다.'}]]},
fixhome:{g:'집',w:4,c:S=>S.home.k==='own'&&S.p-S.home.since>24,cool:80,t:'윗집에서 물이 샌다',b:S=>`천장에 얼룩이 번진다. 공사비가 ${won(w(S,.08))}원 나왔다.`,o:[
 ['윗집과 이야기한다','반씩 내자고',S=>.6,(S,k)=>k?(cash(S,-w(S,.04)),'반씩 내기로 했다. 위아래 집이 처음으로 인사를 했다.'):(cash(S,-w(S,.08)),mind(S,-6),'"우리 집은 안 새요." 결국 혼자 고쳤다.')],
 ['얼른 고친다','돈으로 평화를 산다',null,S=>{cash(S,-w(S,.08));return'이틀 만에 끝났다.'}]]},
// ================================================= 가족과 친구
wed:{g:'가족',w:22,c:S=>!S.fam.w&&S.age>=28&&S.age<=41,cool:26,t:'결혼하자고 한다',b:S=>`오래 만난 사람이다. 식장과 살림을 다 합치면 ${won(w(S,.55))}원쯤 든다고 한다.`,o:[
 ['남들만큼 한다','둘이 벌면 형편이 핀다',null,S=>{cash(S,-w(S,.55));S.fam.w=2;mind(S,18);return'하객 이백 명 앞에서 목소리가 떨렸다. 이제 벌이가 둘이다.'}],
 ['작게 한다','남는 돈은 집에 보탠다',null,S=>{cash(S,-w(S,.18));S.fam.w=2;mind(S,15);return'가까운 사람만 모여 밥을 먹었다. 아낀 돈은 통장에 남았다.'}],
 ['아직은 아니다','혼자가 편하다',null,S=>{mind(S,-5);return'그 사람은 고개를 끄덕였다. 돌아오는 길이 길었다.'}]]},
baby:{g:'가족',w:16,c:S=>S.fam.w&&S.fam.k.length<2&&S.age<43,cool:30,t:S=>S.fam.k.length?'둘째 이야기가 나왔다':'아이 이야기가 나왔다',b:'기쁜 만큼 돈도 든다. 대학까지 보내려면 스무 해가 넘는다.',o:[
 ['낳는다','생활비가 는다. 집에 웃을 일도 는다',null,S=>{S.fam.k.push(S.p);cash(S,-w(S,.05));mind(S,15);return'새벽 네 시에 안아 본 무게를 잊지 못한다.'}],
 ['지금이 좋다','둘이서 단출하게',null,S=>'둘이 여행을 다녀왔다.']]},
college:{g:'가족',w:80,c:S=>S.fam.k.some(b=>S.p-b>=227&&S.p-b<240),cool:14,t:'아이가 대학에 붙었다',b:S=>`합격 화면을 같이 봤다. 첫 등록금과 방값이 ${won(w(S,.16))}원이다.`,o:[
 ['다 내준다','부모 마음',null,S=>{cash(S,-w(S,.16));mind(S,10);return'기숙사 앞에서 짐을 내려 주고 돌아왔다. 차 안이 조용했다.'}],
 ['반은 스스로 벌라고 한다','돈 공부도 공부다',null,S=>{cash(S,-w(S,.08));mind(S,2);return'아이가 첫 월급으로 양말을 사 왔다.'}]]},
parent:{g:'가족',w:8,c:S=>S.age>=33,cool:90,t:'부모님이 수술을 받아야 한다',b:S=>`병원비가 ${won(w(S,.32))}원이라고 한다. 형제들은 서로 눈치만 본다.`,o:[
 ['내가 낸다','나중에 후회하지 않으려고',null,S=>{cash(S,-w(S,.32));mind(S,4);return'수술은 잘 끝났다. 어머니가 손을 오래 잡고 있었다.'}],
 ['형제와 나눈다','말을 꺼내기가 어렵다',S=>.7,(S,k)=>k?(cash(S,-w(S,.13)),'똑같이 나눠 냈다. 오랜만에 다 같이 밥을 먹었다.'):(cash(S,-w(S,.27)),mind(S,-8),'다들 사정이 있다고 했다. 말만 꺼내고 거의 다 냈다.')]]},
insure:{g:'친구',w:7,once:1,c:S=>!S.ins&&S.p>14,t:'보험 하는 친구가 찾아왔다',b:'"너니까 말하는데, 큰일은 꼭 돈 없을 때 와." 매달 월급의 조금이 나간다. 아플 때 병원비를 대신 내 준다.',o:[
 ['필요한 것 하나만 든다','매달 조금씩 나간다',null,S=>{S.ins=1;return'서류를 끝까지 읽고 하나만 들었다. 친구가 커피를 샀다.'}],
 ['안 든다','그 돈을 투자한다',null,S=>'친구가 달력만 두고 갔다.']]},
guarantee:{g:'친구',w:12,c:S=>S.p>10&&in_(S,[1988,1],[2012,4]),cool:70,t:'친한 친구가 보증을 서 달라고 한다',b:S=>`"은행에서 서류 한 장만 있으면 된대. 절대 피해 안 가게 할게." 금액은 ${won(w(S,.9))}원이다.`,fact:'은행 연대보증 폐지',o:[
 ['서 준다','친구니까',S=>S.k12<-.2?.45:.68,(S,k)=>{if(k){mind(S,2);return'한참 뒤 친구가 다 갚았다며 밥을 샀다. 그동안 잠은 잘 못 잤다.'}later(S,7,'guarhit',w(S,.9));return'도장을 찍었다. 친구가 여러 번 고맙다고 했다.'}],
 ['거절하고 조금 빌려준다','못 받아도 되는 돈만',null,S=>{cash(S,-w(S,.06));mind(S,-3);return'"보증은 못 서. 대신 이건 안 갚아도 돼." 친구는 한참 말이 없다가 고맙다고 했다.'}],
 ['거절한다','집안 어른이 그랬다. 보증은 서지 말라고',null,S=>{mind(S,-5);return'친구가 먼저 일어났다. 그 뒤로 연락이 뜸해졌다.'}]]},
guarhit:{g:'친구',w:0,c:()=>0,t:'은행에서 등기가 왔다',b:'친구가 사라졌다. 도장을 찍은 사람이 대신 갚아야 한다고 적혀 있다.',o:[
 ['갚는다','다른 길이 없다',null,(S,k,x)=>{cash(S,-(x||w(S,.9)));mind(S,-22);return`${won(x||w(S,.9))}원을 물어냈다. 친구 번호는 없는 번호가 됐다.`}],
 ['은행과 나눠 갚기로 한다','조금 깎아 달라고 사정한다',S=>.45,(S,k,x)=>{x=x||w(S,.9);const v=k?x*.65:x*1.05;cash(S,-v);mind(S,-16);return k?`담당자가 이자를 빼 주었다. ${won(v)}원으로 끝났다.`:`사정만 듣고 끝이었다. 연체 이자까지 ${won(v)}원.`}]]},
car:{g:'나',w:9,c:S=>!S.car&&S.p>20,cool:40,t:'차를 살까',b:'주말마다 버스를 갈아타는 것도 지친다. 매장 직원이 "할부면 한 달에 얼마 안 해요"라고 한다.',o:S=>[
 ['새 차를 산다',G.RE?`준중형차 ${won(G.RE.carP(S,'sm'))}원. 타는 순간 값이 내린다`:'타는 순간 값이 내린다',null,S=>{if(G.RE)G.RE.carBuy(S,'sm');else{cash(S,-w(S,.65));S.car=1}mind(S,14);return'새 차 냄새가 석 달 갔다. 보험료와 기름값은 매달 간다.'},G.RE?G.RE.carP(S,'sm')*1.07:0],
 ['중고차를 산다',G.RE?`${won(G.RE.carP(S,'used'))}원. 굴러가면 된다`:'굴러가면 된다',S=>.8,(S,k)=>{if(G.RE)G.RE.carBuy(S,'used');else{cash(S,-w(S,.22));S.car=1}mind(S,k?9:-4);if(!k)cash(S,-w(S,.06));return k?'십만 킬로미터를 탄 차인데 아직 조용하다.':'한 달 만에 길에서 멈췄다. 수리비가 더 들었다.'}],
 ['안 산다','그 돈으로 다른 걸 산다',null,S=>'걸어 다니니 배가 들어갔다.']]},
inherit:{g:'가족',w:2,once:1,c:S=>S.age>=44,t:'고향 땅이 팔렸다',b:'도로가 난다고 한다. 형제들과 나눠도 적지 않은 돈이다.',o:[['받는다','생각지 못한 돈',null,S=>{const x=w(S,1.1);cash(S,x);mind(S,6);return`${won(x)}원이 들어왔다. 이 돈을 어떻게 하느냐가 다음 이야기다.`}]]},
// ================================================= 유혹과 함정
tip:{g:'유혹',w:9,c:S=>S.p>8,cool:46,t:'"너만 알고 있어"',b:'동창이 종목 이름 하나를 적어 준다. 다음 달에 큰 발표가 있다고 한다. 벌써 두 배가 됐는데 이제 시작이란다.',o:[
 ['연봉 10%만큼 산다','소문에 산다',S=>.24,(S,k)=>{const x=Math.min(S.h.dep,w(S,.1));if(k){cash(S,x*.8);mind(S,7);return`정말로 올랐다. ${won(x*.8)}원을 벌었다. 이런 날이 제일 위험하다.`}cash(S,-x*.75);mind(S,-9);return`발표는 없었다. 동창은 먼저 팔고 나갔다. ${won(x*.75)}원을 잃었다.`}],
 ['안 산다','좋은 이야기가 왜 나한테까지 왔을까',null,S=>{mind(S,1);return'석 달 뒤 그 회사 이름이 상장폐지 명단에 있었다.'}]]},
ponzi:{g:'유혹',w:12,once:1,c:S=>S.p>12&&in_(S,[2003,6],[2010,12]),t:'매달 3%, 원금 보장',b:'교회 다니는 이모가 소개한 사업이다. 의료기기를 사 두면 매달 돈이 들어온다. 이모는 벌써 여섯 달째 받고 있다.',fact:'고수익 보장 사기',o:[
 ['연봉 절반을 넣는다','정말 매달 들어온다',null,S=>{const x=Math.min(S.h.dep,w(S,.5));cash(S,-x);later(S,6,'ponzi2',x);mind(S,6);return'첫 달부터 약속한 돈이 들어왔다. 의심한 것이 미안해졌다.'}],
 ['넣지 않는다','원금 보장에 매달 3%면 은행이 왜 있나',null,S=>{mind(S,-1);return'이모가 서운해했다. 명절에 만난 이모는 말이 없었다. 회사가 하루아침에 사라졌다고 한다.'}],
 ['신고한다','이모도 말려 본다',null,S=>{mind(S,4);rep(S,3);return'금융감독원에 전화했다. 이모는 화를 냈지만 절반은 먼저 뺐다. 몇 달 뒤 이모가 고맙다고 했다.'}]]},
ponzi2:{g:'유혹',w:0,c:()=>0,t:'"더 넣으면 등급이 올라가요"',b:(S,x)=>`여섯 달 동안 꼬박꼬박 들어왔다. 넣은 돈은 ${won(x||0)}원이다. 이번에 두 배로 넣으면 5%를 준다고 한다.`,o:[
 ['다 뺀다','받을 만큼 받았다',S=>.4,(S,k,x)=>{x=x||0;if(k){cash(S,x*1.15);mind(S,5);return'한참 실랑이 끝에 원금을 뺐다. 석 달 뒤 회사가 사라졌다.'}cash(S,x*.18);mind(S,-22);return'"지금은 출금이 몰려서요." 그 말이 마지막이었다. 원금은 돌아오지 않았다.'}],
 ['더 넣는다','이번에는 진짜다',null,(S,k,x)=>{cash(S,-(x||0)*.6);mind(S,-28);return'다음 달 사무실에는 화분만 남아 있었다. 한꺼번에 다 잃었다.'}]]},
room:{g:'유혹',w:12,once:1,c:S=>S.p>12&&in_(S,[2018,1]),t:'수익 인증 방에 초대됐다',b:'하루에 다섯 번씩 수익 사진이 올라온다. 교수님이라는 사람이 오늘 밤 살 종목을 찍어 준다고 한다.',fact:'불법 리딩방 피해',o:[
 ['시키는 대로 입금한다','다들 벌었다고 한다',null,S=>{const x=Math.min(S.h.dep,w(S,.4));cash(S,-x);mind(S,-20);return`화면 속 숫자는 세 배가 됐다. 빼려고 하니 세금을 먼저 내라고 한다. ${won(x)}원은 돌아오지 않았다.`}],
 ['방을 나온다','벌면 왜 알려 주나',null,S=>'나가기를 눌렀다. 다음 날 다른 방에 또 초대됐다.']]},
phish:{g:'유혹',w:8,once:1,c:S=>S.p>10&&in_(S,[2016,1]),t:'"엄마, 나 폰 고장 났어"',b:'모르는 번호로 문자가 왔다. 급하게 돈을 보내 달라며 링크를 하나 준다.',o:[
 ['원래 번호로 전화해 본다','30초면 된다',null,S=>{mind(S,2);return'가족은 멀쩡히 밥을 먹고 있었다. 끊고 번호를 신고했다.'}],
 ['링크를 누른다','급하다니까',null,S=>{const x=Math.min(S.h.dep,w(S,.2));cash(S,-x);mind(S,-16);return`밤사이 통장에서 ${won(x)}원이 빠져나갔다.`}]]},
cards:{g:'유혹',w:40,once:1,c:S=>R(S)&&in_(S,[2001,1],[2002,9]),t:'길에서 카드를 만들어 준다',b:'지하철역 앞 천막에서 가입만 하면 선물을 준다. 소득은 묻지 않는다. 옆 사람은 벌써 네 장째다.',o:[
 ['세 장 만든다','당장은 넉넉하다',null,S=>{cash(S,w(S,.15));mind(S,8);later(S,15,'cards2');return'갖고 싶던 것을 샀다. 한 장으로 다른 한 장을 막으면 된다고 한다.'}],
 ['안 만든다','버는 만큼 쓴다',null,S=>'우산만 받고 돌아섰다.']]},
cards2:{g:'유혹',w:0,c:()=>0,t:'카드값이 돌아왔다',b:'현금서비스 이자가 연 20%를 넘는다. 돌려막던 카드 한 장이 갑자기 멈췄다.',o:[
 ['전부 갚고 자른다','쓰라리지만 오늘로 끝',null,S=>{cash(S,-w(S,.28));mind(S,-4);return'가위로 카드를 잘랐다. 쓴 돈의 두 배 가까이 나갔다.'}]]},
nextpc:{g:'나',w:5,c:S=>S.p>30&&S.items.props.length<1,cool:200,t:'책상이 너무 썰렁하다',b:'옆자리에는 화분도 있고 사진도 있다. 내 자리에는 서류뿐이다.',o:[
 ['꾸미기를 열어 본다','꾸민 자리는 마음이 덜 닳는다',null,S=>{S.goDeco=1;return'작은 것 하나만 바꿔도 앉는 기분이 다르다.'}],
 ['일이나 한다','책상은 책상이다',null,S=>'서류를 가지런히 맞춰 놓았다.']]},
worldcup:{g:'나라',w:99,once:1,c:S=>R(S)&&J(S)===ix(2002,6),t:'온 거리가 붉다',b:'회사도 일찍 문을 닫았다. 모르는 사람과 어깨를 걸고 소리를 지른다.',o:[['같이 소리 지른다','오늘만은',null,S=>{mind(S,18);return'목이 쉬었다. 그 여름은 오래 기억에 남았다.'}]]},
health:{g:'나',w:5,c:S=>S.age>=40,cool:60,t:'건강검진 결과가 나왔다',b:'다시 검사하라는 줄이 두 개다.',o:[
 ['바로 큰 병원에 간다','돈과 시간을 쓴다',null,S=>{cash(S,-w(S,S.ins?.01:.04));mind(S,5);return'일찍 발견해서 간단히 끝났다.'}],
 ['다음에 간다','바쁘다',S=>.6,(S,k)=>k?'별일은 없었다. 이번에는.':(cash(S,-w(S,S.ins?.1:.45)),mind(S,-16),S.ins?'키운 병이 컸다. 보험이 큰돈을 막아 주었다.':'키운 병이 컸다. 병원비가 한 해 저축을 삼켰다.')]]},
reunion:{g:'친구',w:6,c:S=>S.p>24,cool:60,t:'동창 모임에서 재산 이야기가 나왔다',b:S=>{const r=E.rivNet(S),n=E.net(S);return`꾸준히 모은 거북이는 ${won(r.t)}원, 뜨는 것만 쫓은 토끼는 ${won(r.h)}원, 집부터 산 두더지는 ${won(r.m)}원이란다. 내 차례가 왔다. 나는 ${won(n)}원.`},o:[
 ['있는 그대로 말한다','숫자는 숫자다',null,S=>{const r=E.rivNet(S),n=E.net(S),a=[r.t,r.h,r.m].filter(x=>x>n).length;mind(S,a<2?6:-6);return a===0?'잠깐 조용해졌다가 다들 비결을 물었다.':a===3?'괜히 물컵만 만지작거렸다.':'위에도 있고 아래에도 있다. 술맛은 괜찮았다.'}],
 ['계산만 하고 일어난다','밥값으로 기분을 낸다',null,S=>{cash(S,-w(S,.012));mind(S,3);return'"역시 너다." 그 말 한마디 값이었다.'}]]},
rest5:{g:'회사',w:99,once:1,c:S=>R(S)&&job(S)&&J(S)===ix(2004,7),t:'토요일이 쉬는 날이 됐다',b:'큰 회사부터 주 5일제가 시작됐다. 갑자기 생긴 토요일에 무엇을 할까.',o:[
 ['가족, 친구와 보낸다','마음이 돌아온다',null,S=>{mind(S,12);return'도시락을 싸서 강가에 갔다.'}],
 ['사업 준비를 한다','언젠가를 위해',null,S=>{S.prep=(S.prep||0)+1;mind(S,3);return'토요일마다 시장을 돌며 공책 한 권을 채웠다.'}],
 ['책을 읽는다','평판이 오른다',null,S=>{rep(S,7);return'회계 책을 한 권 끝냈다. 숫자가 조금 덜 무서워졌다.'}]]}
};
function pkg(S){if(!R(S))return 18;const y=yr(S);return y===1998?(S.job&&S.job.rank>=3?40:26):y>=2019?28:16}
L.retire.b=S=>`위로금은 월급 ${pkg(S)}개월 치, ${won(pay(S)*pkg(S))}원이다. 이번에 안 나가면 다음에는 이 조건이 없다고 한다.`;
const reach=S=>E.liquid(S)-(S.h.pn||0)-S.mrg+Math.max(0,E.credLimit(S)-S.cl)*.6;
const val=(f,S,x)=>typeof f==='function'?f(S,x):f;
G.LIFE={L,h:{R,yr,in_,job,rk,later,pr,pay,raise,quit,bizOpts},
 pick(S,j,y,m){if(!S.job&&!S.biz&&!S.ret&&!S.later.some(e=>e.id==='afterjob')&&S.p-(S.ev.afterjob||-9)>1)return'afterjob';const P=S.fast?.14:.2;const L2=[];let must=null;
  for(const id in L){const e=L[id],wt=typeof e.w==='function'?e.w(S):e.w;if(!wt)continue;const last=S.ev[id];if(e.once&&last!=null)continue;if(last!=null&&S.p-last<(e.cool||36))continue;let ok=false;try{ok=e.c(S)}catch(x){ok=false}if(!ok)continue;if(wt>=80)must=must||id;else L2.push([id,wt])}
  if(must)return must;if(S.p-(S.lastE||0)<3||rnd(S)>P||!L2.length)return null;let t=L2.reduce((a,b)=>a+b[1],0),r=rnd(S)*t;for(const[id,k]of L2){r-=k;if(r<=0)return id}return null},
 view(S,c){const e=L[c.id];return{id:c.id,who:val(e.who,S,c.x)||'',sc:val(e.sc,S,c.x)||'',g:e.g,t:val(e.t,S,c.x),b:val(e.b,S,c.x),fact:val(e.fact,S,c.x),o:val(e.o,S,c.x).map(o=>({l:o[0],s:o[1],p:o[2]?clamp(o[2](S),.02,.98):null,no:o[4]&&reach(S)<o[4]?'돈이 모자란다':''}))}},
 run(S,c,i){const e=L[c.id],T=val(e.t,S,c.x),o=val(e.o,S,c.x)[i],b={n:E.net(S),m:S.mind,r:S.rep,g:S.job?S.job.mult:0};S.ev[c.id]=S.p;S.lastE=S.p;const wh=val(e.who,S,c.x);if(wh&&S.met)S.met[wh]=[((S.met[wh]||[0])[0])+1,S.p,T];const p=o[2]?clamp(o[2](S),.02,.98):null,ok=p==null?true:rnd(S)<p,t=o[3](S,ok,c.x);S.log.push([S.p,T,o[0]]);if(S.yd)S.yd.life=(S.yd.life||0)+E.net(S)-b.n;
  if(c.id==='car'&&G.THEN)G.THEN.add(S,{k:'car',a:E.open(S,'sp')?'sp':'ks',v:i<2&&S.cx?S.cx.p0:w(S,i===1?.22:.65),c:i<2?1:0});
  if(S.broke>0){const q=S.broke;S.broke=0;S.bankrupt=S.p;S.cl=0;S.mrg=0;mind(S,-20);return{t,ok,p,d:delta(S,b),broke:Math.round(q)}}return{t,ok,p,d:delta(S,b)}}};
const delta=(S,b)=>({n:Math.round(E.net(S)-b.n),m:Math.round(S.mind-b.m),r:Math.round(S.rep-b.r),g:S.job&&b.g?S.job.mult/b.g-1:0});
})(typeof window!=='undefined'?window:globalThis);

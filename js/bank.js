// 은행(통장·정기예금·적금·신용점수·대출)과 부동산 매물. 비율은 시세 자료의 금리(CD)를 바탕으로 게임이 정한 값이다.
(function(G){'use strict';
const E=G.E,{D,J,rnd,clamp,ix,ym,won,hprice,rentOf,depRate}=E,TAX=.846;
function init(S,old){S.td=[];S.sv=null;S.acct=old?1:0;S.cr=690;S.main=0;S.rc=0;S.clk={k:'bul',n:12};S.dbg=0;S.intr=0;if(old&&S.home.k!=='rent'){S.home.f=1;S.home.dr=0;S.home.lien=0}}
const cmaOpen=S=>S.mode==='mix'?S.p>12:J(S)>=ix(2004,6);
const rate=S=>D.cd[J(S)]*(S.acct?.85:.2);                                             // 통장 이자
const tdRate=(S,n)=>Math.max(.3,depRate(S)+({6:-.25,12:0,24:.1,36:.2}[n]||0)),svRate=S=>Math.max(.5,depRate(S)+.6+(S.main?.3:0));
const val=S=>(S.td||[]).reduce((t,d)=>t+d.a+d.i*TAX,0)+(S.sv?S.sv.paid+S.sv.i*TAX:0);
function open(S,a,n,auto=1){a=Math.min(a,S.h.dep);if(a<1)return 0;S.h.dep-=a;S.td.push({a,r:tdRate(S,n),n,p:S.p,i:0,auto});return a}
function save(S,m,n){S.sv={m,n,r:svRate(S),paid:0,i:0,p:S.p,k:0,miss:0}}
function brk(S,k){if(k==='sv'){const v=S.sv;if(!v)return 0;const g=v.paid+v.i*.3*TAX;S.h.dep+=g;S.sv=null;return g}const d=S.td[k];if(!d)return 0;const g=d.a+d.i*.3*TAX;S.h.dep+=g;S.td.splice(k,1);return g}
function need(S,x){const o=[];while(S.h.dep<x&&S.td.length){brk(S,S.td.reduce((b,d,k)=>d.i<S.td[b].i?k:b,0));o.push('정기예금')}if(S.h.dep<x&&S.sv){brk(S,'sv');o.push('적금')}return o}
function month(S,C,m){const b=S.h.dep*rate(S)/1200*TAX;S.h.dep+=b;let g=b;
 for(let k=S.td.length-1;k>=0;k--){const d=S.td[k];d.i+=d.a*d.r/1200;if(S.p-d.p>=d.n){S.tdm=(S.tdm||0)+1;const w=d.a+d.i*TAX;g+=d.i*TAX;if(d.auto){d.a=w;d.r=tdRate(S,d.n);d.i=0;d.p=S.p;S.note=`정기예금을 다시 맡겼다. 이자가 붙어 ${won(w)}원, 새 금리 ${d.r.toFixed(1)}%`}else{S.h.dep+=w;S.td.splice(k,1);S.note=`정기예금 만기. ${won(w)}원이 통장에 들어왔다`}}}
 S.intr+=g;if(G.TAX&&S.tx)G.TAX.add(S,'int',g/TAX*.154);S.cr=clamp(S.cr+(S.cl>0||S.mg?.9:.45)-(S.cl>0&&S.cl>E.credLimit(S)*.7?1.6:0)-(S.cr>900?.5:0),300,985);
 if(S.home.k==='own'){S.home.f=clamp((S.home.f||1)*(1+(S.home.dr||0)),.6,1.8);if(m===7||m===9){const t=E.house(S)*.0008;S.ptax=t;return t}}return 0}
function pay(S,sv,C){const v=S.sv;if(!v)return sv;if(sv<v.m&&S.h.dep<v.m-sv){v.miss++;if(v.miss>2){brk(S,'sv');S.note='세 번 못 부어 적금이 깨졌다. 이자는 거의 없다'}return sv}
 v.k++;v.paid+=v.m;v.i+=v.paid*v.r/1200;S.put+=0;sv-=v.m;if(v.k>=v.n){S.tdm=(S.tdm||0)+1;const w=v.paid+v.i*TAX;S.h.dep+=w;S.sv=null;S.intr+=v.i*TAX;C.push({t:'mat',a:Math.round(v.paid),i:Math.round(v.i*TAX*10)/10,m:v.m,n:v.n,r:v.r})}return sv}
// ---------------------------------------------------- 대출: 갚는 방법 셋
function mpay(bal,r,n,k){const i=bal*r/1200;if(k==='bul'||n<1)return{i,p:0};if(k==='pr')return{i,p:bal/n};const q=r/1200;return{i,p:q<1e-6?bal/n:bal*q/(1-Math.pow(1+q,-n))-i}}
function total(bal,r,n,k){let b=bal,t=0,f=0,l=0;for(let m=0;m<n;m++){const x=mpay(b,r,n-m,k);t+=x.i;if(!m)f=x.i+x.p;l=x.i+x.p;b-=x.p}return{int:t,first:f,last:k==='bul'?bal+l:l}}
const inc=S=>E.takehome(S)+E.spouse(S)+(S.biz?Math.max(0,S.biz.last||0):0)+(S.re?Math.max(0,G.RE.rent(S)):0)+(S.pens?S.wg/12*S.pens:0);
const dsr=S=>{const y=inc(S)*12;let p=S.cl*E.credRate(S)/100+(S.cl>0&&S.clk.k!=='bul'?mpay(S.cl,E.credRate(S),S.clk.n,S.clk.k).p*12:0)+S.mrg*E.mrgRate(S)/100;if(S.mg){const x=mpay(S.mg.bal,S.mg.rate,S.mg.n,S.mg.rk||(S.mg.k==='own'?'pr':'bul'));p+=(x.i+x.p)*12}if(S.re)p+=G.RE.loan(S)*G.RE.rate(S)/100;return y>0?p/y:p>0?9.99:0};
function askCut(S){S.rcp=S.p;const p=clamp(.2+(S.cr-(S.clcr||690))/160+(S.job&&S.job.since>(S.clp||0)?.25:0),.08,.85),ok=rnd(S)<p;let x=0;if(ok){x=.3+Math.round(rnd(S)*4)/10;S.rc+=x;S.clcr=S.cr}return{ok,x,p}}
// ---------------------------------------------------- 집 보러 가기: 매물 셋
const AREA={sm:['다람쥐마을','솔밭','버들','참새골'],md:['푸른숲','한들','별빛','호숫가'],sl:['남산아래','강바람','느티나무','언덕위']};
function listings(S,k,t){const L=S.ls;if(L&&L.k===k&&L.t===t&&S.p-L.p<3)return L;const names=[...AREA[t]].sort(()=>rnd(S)-.5),a=[];
 for(let i=0;i<3;i++){const w=[[3,.06,.0004],[8,0,0],[17,-.07,-.0003]][Math.floor(rnd(S)*3)],y=[[2,.07,-.0006],[13,0,0],[29,-.09,rnd(S)<.35?.0022:-.0008]][Math.floor(rnd(S)*3)],s=[['남향 11층',.02],['동향 6층',0],['북향 2층',-.05]][Math.floor(rnd(S)*3)],q=i===2&&rnd(S)<.6?1:0,li=q?.36+rnd(S)*.14:[0,0,.12,.3][Math.floor(rnd(S)*4)],f=1+w[1]+y[1]+s[1]-(q?.1:0),jr=clamp(.6+(rnd(S)-.5)*.16+(y[0]>20?-.08:0)+(q?.03:0),.45,.76);a.push({n:names[i]+' '+(1+Math.floor(rnd(S)*9))+'단지',w:w[0],y:y[0],s:s[0],q,li,f,jr,dr:w[2]+y[2],see:0})}
 if(!a.some(l=>!l.q&&l.li<.01)){const l=a.find(l=>!l.q);l.li=0}return S.ls={k,t,p:S.p,a}}
const lprice=(S,k,t,l)=>Math.round(hprice(S,t)*l.f*(k==='own'?1:l.jr));
const risk=(S,l,dep,price)=>(l.li*price+dep)/price;
const hrisk=S=>S.home.k!=='jeonse'?0:((S.home.lien||0)+S.home.dep)/Math.max(1,hprice(S,S.home.t)*(S.home.f||1));
const hj=S=>Math.round(hprice(S,S.home.t)*(S.home.f||1)*(S.home.jr||.6));
function moveRisk(S){if(S.home.k!=='jeonse'||S.home.ins)return 0;const r=hrisk(S);if(r<=.8||rnd(S)>=clamp((r-.75)*1.6,.08,.7))return 0;const x=Math.round(S.home.dep*clamp(.25+(r-.8),.25,.6));S.home.dep-=x;E.mind(S,-20);return x}
// 같은 집을 월세·전세·매매로 살 때 한 달에 드는 돈(놓친 예금 이자까지)
function compare(S,t,lo){const p=hprice(S,t),j=p*.6,d=depRate(S)/100*TAX,m=E.mortRate(S)/100,l=p*.4;return[['월세',Math.round(p*.0026*10)/10,'매달 사라지는 돈'],['전세',(j*d)/12,'전세금을 예금했다면 받을 이자'],['사기',(l*m+(p-l)*d+p*.0016)/12,'대출 이자, 놓친 이자, 세금']]}
G.BK={init,cmaOpen,rate,tdRate,svRate,val,open,save,brk,need,month,pay,mpay,total,dsr,inc,askCut,listings,lprice,risk,hrisk,hj,moveRisk,compare,TAX};
})(typeof window!=='undefined'?window:globalThis);

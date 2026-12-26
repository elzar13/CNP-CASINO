// Hold My Brain: the rules of Texas Hold'em and the bots' brains. No drawing in here.
const SUITS=['Spades','Hearts','Diamonds','Clubs'],RANKS=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const RV=Object.fromEntries(RANKS.map((r,i)=>[r,i+2])),RN={11:'Jack',12:'Queen',13:'King',14:'Ace'},one=v=>RN[v]||''+v,many=v=>one(v)+'s';
const HANDS=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];

function freshDeck(rand=Math.random){const d=[];for(const s of SUITS)for(const r of RANKS)d.push({r,s});for(let i=51;i>0;i--){const j=rand()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d}

// the best five cards out of up to seven. A higher score wins, equal scores split
function evaluate(cards){
 const cs=cards.map(c=>({c,v:RV[c.r]})).sort((a,b)=>b.v-a.v),suit={},rank={};
 for(const x of cs){(suit[x.c.s]??=[]).push(x);(rank[x.v]??=[]).push(x)}
 const run=l=>{const u=l.filter((x,i)=>!i||x.v!=l[i-1].v);if(u[0]?.v==14)u.push({c:u[0].c,v:1});for(let i=0;i+4<u.length;i++)if(u[i].v-u[i+4].v==4)return u.slice(i,i+5)};
 const fl=Object.values(suit).find(l=>l.length>4),sf=fl&&run(fl),G=Object.values(rank).sort((a,b)=>b.length-a.length||b[0].v-a[0].v);
 const n=G[0]?.length||0,v=G[0]?.[0].v,w=G[1]?.[0].v,rest=used=>cs.filter(x=>!used.includes(x)).slice(0,5-used.length);
 let cat=0,best,name;const st=sf||n==4||(n==3&&G[1]?.length>1)||fl?null:run(cs);
 if(sf){cat=8;best=sf;name=sf[0].v==14?'Royal flush':`Straight flush, ${one(sf[0].v)} high`}
 else if(n==4){cat=7;best=[...G[0],...rest(G[0])];name=`Four ${many(v)}`}
 else if(n==3&&G[1]?.length>1){cat=6;best=[...G[0],...G[1].slice(0,2)];name=`Full house, ${many(v)} full of ${many(w)}`}
 else if(fl){cat=5;best=fl.slice(0,5);name=`Flush, ${one(best[0].v)} high`}
 else if(st){cat=4;best=st;name=`Straight, ${one(st[0].v)} high`}
 else if(n==3){cat=3;best=[...G[0],...rest(G[0])];name=`Three ${many(v)}`}
 else if(n==2&&G[1]?.length==2){cat=2;const p=[...G[0],...G[1]];best=[...p,...rest(p)];name=`Two pair, ${many(v)} and ${many(w)}`}
 else if(n==2){cat=1;best=[...G[0],...rest(G[0])];name=`Pair of ${many(v)}`}
 else{best=cs.slice(0,5);name=best[0]?`${one(best[0].v)} high`:''}
 let score=cat;for(let i=0;i<5;i++)score=score*15+(best[i]?.v||0);
 return{score,cat,name,best:best.map(x=>x.c)}}

// ---------- one hand, step by step. T is the table, T.seats go clockwise
const inHand=T=>T.seats.filter(p=>p.inn&&!p.folded),potOf=T=>T.seats.reduce((a,p)=>a+(p.put||0),0);
const after=(T,i,ok)=>{for(let n=1;n<=T.seats.length;n++){const j=(i+n+T.seats.length)%T.seats.length;if(ok(T.seats[j]))return j}return-1};
function pay(p,n){n=Math.min(n,p.bank);p.bank-=n;p.bet+=n;p.put+=n;return n}

function startHand(T,rand){
 const ready=p=>p.bank>0&&!p.sit&&!p.away&&!p.left;if(T.seats.filter(ready).length<2)return false;
 for(const p of T.seats)Object.assign(p,{inn:ready(p),hole:[],bet:0,put:0,folded:false,acted:false,act:'',shown:false,win:0,net:0,res:'',from:p.bank});
 let b=T.seats.findIndex(p=>p.k==T.btn);if(b<0)b=Math.min(T.btnAt??-1,T.seats.length-1);
 b=after(T,b,p=>p.inn);T.btn=T.seats[b].k;T.btnAt=b;
 Object.assign(T,{phase:'play',deck:freshDeck(rand),board:[],street:0,cur:T.bb,minRaise:T.bb,raises:0,result:null,open:false,turn:null,no:(T.no||0)+1});
 const two=inHand(T).length==2,s=two?b:after(T,b,p=>p.inn),g=after(T,s,p=>p.inn);
 T.sbK=T.seats[s].k;T.bbK=T.seats[g].k;pay(T.seats[s],T.sb);T.seats[s].act='Small blind';pay(T.seats[g],T.bb);T.seats[g].act='Big blind';T.pos=g;
 for(let r=0;r<2;r++)for(let i=1;i<=T.seats.length;i++){const p=T.seats[(b+i)%T.seats.length];if(p.inn)p.hole.push(deal(T))}
 return true}
const deal=T=>({...T.deck.pop(),id:T.id=(T.id||0)+1});

function nextActor(T){const L=inHand(T);if(L.length<2)return null;const can=L.filter(p=>p.bank>0);
 if(can.length==1&&can[0].bet>=Math.max(...L.filter(p=>p!=can[0]).map(p=>p.bet)))return null; // nobody left to bet against
 const i=after(T,T.pos,p=>p.inn&&!p.folded&&p.bank>0&&(!p.acted||p.bet<T.cur));return i<0?null:T.seats[i]}
function legal(T,p){const owe=Math.max(0,T.cur-p.bet),max=p.bet+p.bank;
 return{call:Math.min(owe,p.bank),max,min:Math.min(max,T.cur+T.minRaise),
  // a short all-in doesn't let people who already acted raise again
  raise:p.bank>owe&&(!p.acted||owe>=T.minRaise)&&inHand(T).some(q=>q!=p&&q.bank>0)}}
function act(T,p,a,to){const L=legal(T,p);T.pos=T.seats.indexOf(p);
 if(a=='raise'&&L.raise&&Number.isInteger(to)){to=Math.min(L.max,Math.max(L.min,to));if(to<L.max)to=Math.floor(to/5)*5;
  const was=T.cur;pay(p,to-p.bet);if(p.bet-was>=T.minRaise)T.minRaise=p.bet-was;T.cur=Math.max(was,p.bet);T.raises++;T.last=p.k;p.acted=true;p.act=!p.bank?'All in':was?'Raise':'Bet';return p.bank?'raise':'allin'}
 if(a=='fold'&&L.call){p.folded=true;p.acted=true;p.act='Fold';return'fold'}
 p.acted=true;if(!L.call){p.act='Check';return'check'}pay(p,L.call);p.act=p.bank?'Call':'All in';return p.bank?'call':'allin'}
function nextStreet(T){for(const p of T.seats){p.bet=0;p.acted=false;if(!p.folded&&p.bank)p.act=''}
 T.street++;T.cur=0;T.minRaise=T.bb;T.raises=0;T.pos=T.btnAt;for(let i=0;i<(T.street==1?3:1);i++)T.board.push(deal(T))}

// split everything that was bet into a main pot and side pots
function makePots(T){const L=inHand(T),caps=[...new Set(L.map(p=>p.put))].sort((a,b)=>a-b),pots=[];let prev=0;
 caps.forEach((cap,i)=>{const top=i==caps.length-1?Infinity:cap,amount=T.seats.reduce((a,p)=>a+Math.max(0,Math.min(p.put||0,top)-prev),0),who=L.filter(p=>p.put>=cap);prev=cap;
  const z=pots.at(-1);if(z&&z.who.length==who.length)z.amount+=amount;else if(amount)pots.push({amount,who})});return pots}
function finish(T){const L=inHand(T);
 {const S=[...T.seats].sort((a,b)=>(b.put||0)-(a.put||0)),x=(S[0].put||0)-(S[1].put||0);T.back=null;if(x>0&&L.includes(S[0])){T.back={k:S[0].k,n:x};S[0].bank+=x;S[0].put-=x}} // nobody called the extra
 const show=L.length>1,H=new Map(L.map(p=>[p,show?evaluate([...p.hole,...T.board]):null])),pots=[];
 for(const{amount,who}of makePots(T)){const top=show?Math.max(...who.map(p=>H.get(p).score)):0,W=who.filter(p=>!show||H.get(p).score==top);
  const order=T.seats.map((_,i)=>T.seats[(T.btnAt+1+i)%T.seats.length]).filter(p=>W.includes(p)),each=Math.floor(amount/W.length/5)*5;let odd=amount-each*W.length;
  for(const p of order){const e=Math.min(5,odd);odd-=e;p.win+=each+e;p.bank+=each+e}
  pots.push({amount,who:W.map(p=>p.k)})}
 for(const p of T.seats){if(!p.inn)continue;p.net=p.bank-p.from;p.bet=0;if(show&&!p.folded){p.shown=true;p.res=H.get(p).name}}
 const w=T.seats.find(p=>p.k==pots.at(-1)?.who[0])||L[0],main=T.seats.find(p=>p.k==pots[0]?.who[0]);
 T.result={show,back:T.back,pots,total:pots.reduce((a,p)=>a+p.amount,0),name:show?H.get(main).name:'',best:show?H.get(main).best.map(c=>c.id):[],bluff:!show&&T.last==w.k&&T.raises>0};
 T.phase='idle';T.turn=null;T.cur=0}

// ---------- the bots
// how often this hand wins if everyone else holds random cards
function odds(hole,board,foes,n=170){const seen=new Set([...hole,...board].map(c=>c.r+c.s)),D=[];for(const s of SUITS)for(const r of RANKS)if(!seen.has(r+s))D.push({r,s});
 let win=0;const need=5-board.length,use=need+foes*2;for(let t=0;t<n;t++){for(let i=0;i<use;i++){const j=i+(Math.random()*(D.length-i)|0);[D[i],D[j]]=[D[j],D[i]]}
  const b=[...board,...D.slice(0,need)],me=evaluate([...hole,...b]).score;let tie=1,ok=true;for(let f=0;f<foes&&ok;f++){const s=evaluate([D[need+f*2],D[need+f*2+1],...b]).score;if(s>me)ok=false;else if(s==me)tie++}if(ok)win+=1/tie}
 return win/n}
// noise: how badly they misread their cards. fear: how much big bets scare them. loose: how far below fair odds they'll still call.
// push: how often they bet good hands. bluff: how often they bet garbage. size: bets as a share of the pot
const BOTS={
 cortex:{name:'Prof. Cortex',ink:'#0b7f86',hue:230,about:'Does the maths. Out loud.',noise:.03,fear:.09,loose:.02,push:.75,bluff:.09,size:[.5,.8]},
 meatball:{name:'Meatball',ink:'#c4401f',hue:60,about:'Thinks a flush is a bathroom thing.',noise:.36,fear:.02,loose:.1,push:.35,bluff:.1,size:[.2,1.6]},
 biglobe:{name:'Big Lobe',ink:'#3f7d0c',hue:140,about:'Raises with anything. Bluffs his own mother.',noise:.1,fear:.03,loose:.05,push:.85,bluff:.27,size:[.6,1.3]},
 nelly:{name:'Nervous Nelly',ink:'#2f55c8',hue:280,about:'Folds a lot. If she raises, run.',noise:.04,fear:.24,loose:-.05,push:.4,bluff:.01,size:[.3,.55]}};
function decide(T,p){const b=BOTS[p.bot],L=legal(T,p),foes=inHand(T).length-1,pot=potOf(T),R=Math.random;
 const e=Math.max(0,Math.min(1,odds(p.hole,T.board,foes)+(R()-.5)*b.noise)),r=e*(foes+1),need=L.call/(pot+L.call);
 const scare=b.fear*Math.min(1.4,L.call/Math.max(pot-L.call,T.bb)+(T.raises>1?.35:0))*(T.street?1:.55);
 const raise=()=>{const f=b.size[0]+R()*(b.size[1]-b.size[0]);let to=Math.round((T.cur+f*(pot+L.call))/5)*5;if(!T.street)to=Math.min(to,Math.round((T.cur*(2.2+R())+T.bb)/5)*5);to=Math.max(to,L.min);
  if(to-p.bet>p.bank*.65){if(r<1.7&&e<.6&&R()>.1)return L.call?{a:e-need-scare+b.loose>0?'call':'fold'}:{a:'call'};to=L.max}return{a:'raise',to}};
 const cap=T.raises>=3&&e<.8,good=T.street?e>.52+foes*.02&&r>1.35:r>1.32;
 if(!L.call)return L.raise&&!cap&&((good&&R()<b.push)||R()<b.bluff*(foes>2?.5:1))?raise():{a:'call'};
 if(L.raise&&!cap&&good&&e>need+.12&&r>1.5+scare&&R()<b.push*.75)return raise();
 if(e-need-scare+b.loose>(T.street||L.call>T.bb?0:-.03)&&(T.street||r>.98-b.loose*3+scare))return{a:'call'};
 if(L.raise&&!cap&&T.raises<2&&L.call<p.bank*.2&&R()<b.bluff*.45)return raise();
 return{a:'fold'}}
if(typeof module!='undefined')module.exports={SUITS,RANKS,RV,evaluate,startHand,nextActor,legal,act,nextStreet,finish,makePots,inHand,potOf,decide,BOTS,odds,freshDeck};

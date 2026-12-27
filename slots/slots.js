/* Brain Fart: the rules and the odds. No drawing in here, so you can test it on its own.
   Every pay is in tenths of your bet, so a "5" pays half your bet back. */
const Slots=(()=>{
const COLS=5,ROWS=3,CELLS=15;
// W wild, T toilet, E eyeball, P whoopee cushion, S hot sauce, C gold can, L plunger
const PAYS={T:[9,35,200],E:[7,24,110],P:[5,18,80],S:[4,14,60],A:[2,7,28],K:[2,6,22],Q:[1,4,18],J:[1,4,15],N:[1,3,12]}; // 3, 4 and 5 reels
const JACKPOTS={toot:100,ripper:250,stinker:1000,bigone:10000};
const HOUSES={1:[[5,80],[10,32],[15,6],[20,2]],2:[[15,60],[20,32],[30,14],[40,6],[60,2]],3:[[70,62],[100,28],[150,11],[250,4.5],[400,1.5],['toot',2.5],['ripper',1.8],['stinker',.3],['bigone',.03]]};
const EXTRA=3; // this many cans in one free spin adds a spin
const WHEEL=['mega','mansions','run','ripper','mega','run','toot','mansions','stinker','run','mega','bigone']; // the slices, clockwise
const ODDS={mega:40,mansions:7,run:26,toot:21,ripper:4.8,stinker:1.1,bigone:.1}; // out of 100
// the reels, top to bottom. C runs in stacks, which is how six can land at once
const REELS=[
 'QEKANJQAJCCCQPKJNTPQSLKSNEKNQPSLJTKJANPSAC',
 'KSQJKQJWSNEQJCNPANSQAJWNPELKQAKPSKEATJQNCCC',
 'PNKTQSEPNCCCJNQAJQNSKJCKQJAKJPAQLJKPENSWTAL',
 'NWEKNAKNSKTQELAPNJAPEJQNJSLJPQSKWQPNASKJCCC',
 'NQKNEAJKAQETQSPAJPCCCJKSNKJASJPSTNKQTPQL'];
const COOL=[
 'JNSAPQKASPJKCSEANKQNPJQETC',
 'ESKAJQTSCJKNQPANEWCSQKJAPQNC',
 'JKNJKSQWKNQASCPAJPEJTAENQPC',
 'EKNQPNAJCSAJENKJNQCASPKWSTPC',
 'SQPEKAJPTSKNCJNQPTSKEAJQAC']; // free spins
const FEW=[
 'NPKSEASTANQKEJQKNAPJSPQJC',
 'JNKPAKJNQASEQSWJQSKQNPAETC',
 'NQEJAQPAKWJNPKQJEPTNSAJSKC',
 'ANKENPJSKPWAESNTQKJNQSPAJC',
 'PKTAJTEAQPSQNEKPSNJSKJAQC']; // Mansions: every can is a mansion, so there are fewer
const RUN=[
 'QKPJASEKASPNLPATKQENJQSNJE',
 'NAQTEKQSAQNSJLPJEWAKSNKPJQC',
 'PQENQKNPSAKJWSPJETAJQANKJC',
 'QPSANSKQNEKPNTSWPKJAEJNAJC',
 'KPNSJKANQEKSJTPJAEQPSAQTC']; // Plunger Run
const int=(r,n)=>Math.floor(r()*n);
function pick(r,list){let t=0;for(const x of list)t+=x[1];let k=r()*t;for(const x of list)if((k-=x[1])<0)return x[0];return list[0][0]}
function land(r,reels){const g=[],stops=[];for(let c=0;c<COLS;c++){const s=reels[c],k=int(r,s.length);stops.push(k);for(let y=0;y<ROWS;y++)g.push(s[(k+y)%s.length])}return{grid:g,stops}} // grid[c*3+row]
function wins(g){const out=[];for(const s in PAYS){let ways=1,n=0;const cells=[];
  for(let c=0;c<COLS;c++){const hit=[];for(let y=0;y<ROWS;y++){const v=g[c*3+y];if(v==s||v=='W')hit.push(c*3+y)}if(!hit.length)break;ways*=hit.length;n++;cells.push(...hit)}
  if(n>=3)out.push({s,n,ways,cells,pay:PAYS[s][n-3]*ways})}
 return out.sort((a,b)=>b.pay-a.pay)}
const where=(g,s)=>g.reduce((a,v,i)=>(v==s&&a.push(i),a),[]);
const sum=w=>w.reduce((a,x)=>a+x.pay,0);

// one of the four bonuses, worked out from start to finish before any of it is shown
function bonus(kind,start,r){
 const f=Array(CELLS).fill(0),steps=[];let left=6,pay=0;const up=(i,to)=>{f[i]=to??Math.min(3,f[i]+1)};
 if(kind=='street')start.forEach(i=>up(i));
 if(kind=='mansions')start.forEach(i=>up(i,3));
 let mega=null,begin=[];const run=i=>{const a=[];for(let c=Math.floor(i/3);c<COLS;c++)a.push(c*3+i%3);a.forEach(i=>up(i));return a};if(kind=='run')begin=start.map(run);
 if(kind=='mega'){const size=pick(r,[[2,46],[3,42],[5,12]]),h=Math.min(3,size),c0=int(r,COLS-size+1),y0=int(r,ROWS-h+1),cells=[];for(let c=c0;c<c0+size;c++)for(let y=y0;y<y0+h;y++)cells.push(c*3+y);cells.forEach(i=>up(i));mega={c:c0,y:y0,w:size,h,cells}}
 const first=f.slice(),reels=kind=='mansions'?FEW:kind=='run'?RUN:COOL;
 while(left>0&&steps.length<30){left--;const l=land(r,reels),w=wins(l.grid),cans=where(l.grid,'C'),pl=where(l.grid,'L'),slides=[],gifts=[],full=cans.filter(i=>f[i]==3);
  cans.forEach(i=>up(i,kind=='mansions'?3:undefined));
  // a can on a mansion can't build any higher, so it goes to another spot: a house that isn't a mansion yet, or a new outhouse if there are none. In Mansions it's always a new mansion
  for(const from of full){const at=k=>f.reduce((a,v,i)=>(k(v)&&a.push(i),a),[]);let to=at(v=>v==1||v==2);if(!to.length)to=at(v=>!v);if(!to.length)break;const i=to[int(r,to.length)];up(i,kind=='mansions'?3:undefined);gifts.push({from,to:i,lv:f[i]})}
  for(const i of pl)slides.push(run(i));
  const extra=cans.length>=EXTRA?1:0;left+=extra;const p=sum(w);pay+=p;steps.push({...l,wins:w,pay:p,cans,gifts,slides,frames:f.slice(),extra,left})}
 const homes=[];f.forEach((lv,i)=>{if(lv){const v=pick(r,HOUSES[lv]);homes.push({i,lv,jack:JACKPOTS[v]?v:'',pay:JACKPOTS[v]??v})}});
 const all=f.every(x=>x==3);const blow=sum(homes)+(all?JACKPOTS.bigone:0);
 return{kind,first,mega,begin,steps,homes,all,spins:pay,blow,pay:pay+blow}}

// one press of Spin. "todo" is what happens after the reels stop, in order: the wheel goes first
function spin(r=Math.random){const l=land(r,REELS),w=wins(l.grid),cans=where(l.grid,'C'),pl=where(l.grid,'L'),todo=[];
 if(pl.length>=3){const get=pick(r,Object.entries(ODDS)),at=WHEEL.map((k,i)=>k==get?i:-1).filter(i=>i>=0);
  const t={type:'wheel',get,slice:at[int(r,at.length)],from:pl};if(JACKPOTS[get])t.pay=JACKPOTS[get];else{t.bonus=bonus(get,pl,r);t.pay=t.bonus.pay}todo.push(t)}
 if(cans.length>=6){const b=bonus('street',cans,r);todo.push({type:'street',from:cans,bonus:b,pay:b.pay})}
 return{...l,wins:w,cans,plungers:pl,pay:sum(w),todo,total:sum(w)+sum(todo)}}
return{COLS,ROWS,PAYS,JACKPOTS,HOUSES,WHEEL,ODDS,REELS,COOL,RUN,FEW,land,wins,bonus,spin}})();
if(typeof module!='undefined')module.exports=Slots;

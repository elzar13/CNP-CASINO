{ // Brain Fart: everything you see and hear. The rules and odds are in slots.js
const START=1000,BETS=[1,2,5,10,20,50,100,200,500],BET0=10;
const $=i=>document.getElementById(i),cents=n=>Math.round(n*100)/100,whole=n=>Number.isInteger(cents(n)),money=(n,to=n)=>'$'+(whole(to)?Math.round(n).toLocaleString('en-US'):cents(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('brainfart_'+k))??d}catch{return d}},store=(k,v)=>{try{localStorage.setItem('brainfart_'+k,JSON.stringify(v))}catch{}};
const myName=()=>{try{return String(JSON.parse(localStorage.getItem('cnp_name'))??load('name','')).slice(0,12)}catch{return''}};
const calm=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- things you may want to edit: what he says
const LINES={
 idle:['Sit down. Feed it money. I just ate.','Pull it. The machine, not that.','Seat’s warm. Don’t ask.','Every spin’s a winner. For me.','I’ve smelled better odds.','That stain was there when I got here.','You gonna play or just breathe on it?'],
 spin:['Come on, you ugly thing.','Round and round. So’s my gut.','Somebody hold my beans.','If this hits I’m eating the receipt.'],
 lose:['Nothing. Like my dating life.','Gone. Smelled good, though.','That’s going toward my truck.','Ouch. Do it again.','I’ve passed stones easier than that.','House thanks you. House has a rash.'],
 win:['Look at that. Buy me a hot dog.','You won. Don’t make it weird.','Not bad for a guy with that haircut.','Take it before I sit on it.'],
 near:['Ooh, so close I felt it.','One more and I’d have ruined these pants.'],
 cans:['That’s a lot of beans…','I can feel it building.','Clear the row behind me.'],
 plung:['Two plungers. This toilet’s in trouble.','One more plunger. Come on, clog!'],
 street:['Six cans! Hide your curtains!','That’s a full load. Start building!'],
 build:['Fill up a mansion and the next can goes next door.','Nice place. Shame about the wind.','Same spot twice makes it fancier.','Build ’em up. I’m not done digesting.','Who’s got a permit? Nobody? Good.'],
 wheel:['Three plungers! Hit the button!','Wheel time. Wipe your hands.'],
 roll:['Round and round. I’m gonna be sick.'],
 mega:['That’s not a can. That’s a water tower.'],mansions:['Fancy! I’ll need a bigger lunch.'],run:['Plungers coming through! Lift your feet!'],
 strain:['Oh no. Oh no. OH NO.','Everybody down! It’s not a drill!'],
 nag:['Press it. I’m not your mother.','The button. The big pink one.','Take your time. I’m only aging.','I’m holding a lot in over here.'],
 more:['One more can and you get another spin!','Two cans. Come on, one more!'],
 creep:['Nobody breathe. Especially me.','Come on… come on…','Slow down, you big ugly plate.','I can’t look. Tell me what I smell.'],
 full:['That mansion’s stuffed. Pass it on!','No room! Shove it next door!','Mansion’s full. So am I.'],
 rip:['It’s ready. Stand back, champ.','I can’t hold this any longer.','Somebody open a window. Now.'],
 after:['Whole street’s gone. Crack a window.','I feel ten pounds lighter.','That one had corners.'],
 jack:['JACKPOT! I think I pulled something!'],
 poor:['You can’t cover that bet, champ.']};
let last='';const say=(k)=>{const l=LINES[k].filter(x=>x!=last);$('say').textContent=last=pick(l.length?l:LINES[k])},tell=t=>{$('msg').textContent=t};
const TIP='6 cans start the street. 3 plungers spin the wheel.';

// ---------- money. A win is written down the moment you press Spin, so closing the page never loses it
let M={bank:START,bet:10,owed:0,...load('state',{})};let ST={spins:0,best:0,...load('stats',{})};
if(M.owed){M.bank+=M.owed;M.owed=0}M.bank=cents(M.bank);if(!BETS.includes(M.bet))M.bet=BET0;
const save=()=>store('state',M);save();
let shown=M.bank,winShown=0,winTo=0,winFrom=0,winT=0,winD=1;
const setWin=(v,d=600)=>{winFrom=winShown;winTo=v;winT=now();winD=d};
function paint(){$('bet').textContent=money(M.bet);$('who').textContent=myName()?myName()+'’s cash':'Cash';for(const k in Slots.JACKPOTS)$('j-'+k).lastChild.textContent=money(Slots.JACKPOTS[k]*M.bet/10);const i=BETS.indexOf(M.bet);$('less').disabled=busy||!i;$('more').disabled=busy||i==BETS.length-1}

// ---------- sound
// how loud comes from the Sound menu, which every game shares (music.js)
let ac,out;const vol=()=>window.MUSIC?.fx()??1,AU=()=>{if(!vol())return null;try{if(!ac){ac=new AudioContext();out=ac.createGain();out.gain.value=.9*vol();const c=ac.createDynamicsCompressor();out.connect(c).connect(ac.destination)}if(ac.state=='suspended')ac.resume();return ac}catch{return null}};
function tone(f,t=0,d=.12,type='triangle',v=.12,to=f){const a=AU();if(!a)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(out);o.start(s);o.stop(s+d)}
let nbuf;function noise(t=0,d=.2,f=1000,q=1,v=.2,to=f,type='bandpass'){const a=AU();if(!a)return;if(!nbuf){nbuf=a.createBuffer(1,a.sampleRate,a.sampleRate);const b=nbuf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}
 const n=a.createBufferSource(),w=a.createBiquadFilter(),g=a.createGain(),s=a.currentTime+t;n.buffer=nbuf;n.loop=true;w.type=type;w.Q.value=q;w.frequency.setValueAtTime(f,s);w.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);n.connect(w).connect(g).connect(out);n.start(s,Math.random());n.stop(s+d)}
function fart(d=1.6,v=.5,base=85){const a=AU();if(!a)return;const o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain(),flap=a.createGain(),lp=a.createBiquadFilter(),s=a.currentTime;o.type='sawtooth';o2.type='square';lp.type='lowpass';lp.Q.value=4;
 let t=0;while(t<d){const k=t/d,f=base*(1+.5*Math.sin(k*5))*(1-.35*k)*rnd(.85,1.15);o.frequency.setValueAtTime(f,s+t);o2.frequency.setValueAtTime(f*.5,s+t);lp.frequency.setValueAtTime(rnd(350,900),s+t);const step=rnd(.018,.03)*(1+k*2.2);flap.gain.setValueAtTime(1,s+t);flap.gain.linearRampToValueAtTime(.12,s+t+step*.8);t+=step}
 g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.04);g.gain.setValueAtTime(v,s+d*.75);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(flap);o2.connect(flap);flap.connect(lp).connect(g).connect(out);o.start(s);o2.start(s);o.stop(s+d);o2.stop(s+d);noise(0,d,500,.7,v*.25,200)}
const sfx={thud:c=>{tone(150-c*6,0,.09,'square',.07,60);noise(0,.05,1800,1,.08)},can:n=>{const f=420*2**(Math.min(n,12)/12*1.6);tone(f,0,.3,'triangle',.2);tone(f*1.5,.05,.3,'sine',.12)},plunger:n=>{tone(260+n*90,0,.18,'sine',.3,90);noise(.12,.12,700,3,.2,1800)},click:()=>tone(900,0,.04,'square',.04,500),tick:v=>{tone(1300,0,.03,'square',v,700)},
 win:n=>{const s=[523,659,784,1047,1319,1568,2093];for(let i=0;i<Math.min(7,2+n);i++)tone(s[i],i*.08,.22,'triangle',.14)},coin:()=>{const f=rnd(1700,2300);tone(f,0,.05,'square',.025);tone(f*1.34,.05,.12,'square',.025)},up:l=>{[1,1.25,1.5].forEach((m,i)=>tone([330,440,587][l-1]*m,i*.06,.2,'triangle',.16))},pop:()=>{noise(0,.18,900,.8,.3,200);tone(200,0,.15,'sine',.25,70)},
 fan:()=>[[392,0],[523,.14],[659,.28],[784,.42],[659,.58],[784,.7],[1047,.84]].forEach(([f,t])=>{tone(f,t,.3,'sawtooth',.07);tone(f/2,t,.3,'square',.05);tone(f*1.5,t,.25,'triangle',.07)}),boom:()=>{tone(110,0,.7,'sine',.5,32);noise(0,.5,300,.6,.4,70)},whoosh:()=>noise(0,.45,300,1,.18,2500),rise:d=>{tone(180,0,d,'sawtooth',.045,900);tone(183,0,d,'sawtooth',.045,915)}};
// ---------- the two shapes of the machine: tall for phones and narrow windows, wide for monitors
const LAY={
 tall:{W:1000,H:1640,U:[50,366,900,454],L:[50,842,180,150],wheel:[500,1010,560],tube:[33,353,934,953,26],arc:[186,814,134,17],arch:[203,797,133,30],title:[500,86,92],park:[-20,900],brain:{idle:[500,458,208],strain:[225,812,318],cheer:[500,812,360]},mid:[500,590],big:[500,1010],left:[800,470],
  at:{'j-bigone':[36,160,456,96],'j-stinker':[508,160,456,96],'j-ripper':[36,268,300,66],'j-toot':[664,268,300,66],say:[64,384,340,0],wCash:[36,1362,282,86],wBet:[348,1362,304,86],less:[354,1366,80,78],more:[566,1366,80,78],wWin:[682,1362,282,86],msg:[28,1474,300,142],auto:[346,1482,176,126],spin:[552,1478,412,134]}},
 wide:{W:1600,H:940,U:[375,122,850,310],L:[375,452,170,120],wheel:[800,622,484],tube:[361,110,878,712,22],arc:[503,1097,107,12],arch:[519,1081,106,24],title:[800,68,74],park:[-60,850],brain:{idle:[172,818,330],strain:[520,430,290],cheer:[172,818,360]},mid:[800,275],big:[800,560],left:[800,196],
  at:{'j-bigone':[22,110,300,116],'j-stinker':[22,240,300,96],'j-ripper':[1278,110,300,100],'j-toot':[1278,224,300,92],say:[22,352,300,0],wCash:[350,856,204,64],wBet:[578,856,252,64],less:[584,860,58,56],more:[766,860,58,56],wWin:[854,856,180,64],msg:[1278,340,300,132],auto:[1050,852,80,72],spin:[1140,850,128,76]}}};
let Y=LAY.tall,kind='',dpr=1,sc=1;const bg=$('bg'),fx=$('fx'),b=bg.getContext('2d'),x=fx.getContext('2d');
function fit(){const m=document.querySelector('main').getBoundingClientRect(),z=k=>Math.min(m.width/LAY[k].W,m.height/LAY[k].H),k=z('wide')*120>=z('tall')*150*.92?'wide':'tall';if(!m.width)return;Y=LAY[k];const s=$('stage'),u=z(k);
 if(k!=kind){kind=k;s.classList.toggle('wide',k=='wide');$('cab').src='art/cab-'+k+'.webp';for(const i in Y.at){const e=$(i),[a,c,w,h]=Y.at[i];e.style.setProperty('--x',a);e.style.setProperty('--y',c);e.style.setProperty('--w',w);e.style.setProperty('--h',h)}for(const j of['j-ripper','j-toot'])$(j).classList.toggle('flat',k=='tall')}
 s.style.setProperty('--W',Y.W);s.style.setProperty('--H',Y.H);s.style.setProperty('--u',u+'px');dpr=Math.min(2,devicePixelRatio||1);sc=u*dpr;for(const c of[bg,fx]){c.width=Math.round(Y.W*sc);c.height=Math.round(Y.H*sc)}sprites()}
new ResizeObserver(fit).observe(document.querySelector('main'));

// ---------- pictures
const ART={W:'sW',T:'toilet',E:'eye',P:'sP',S:'sauce',A:'sA',K:'sK',Q:'sQ',J:'sJ',N:'sN',C:'can',L:'plunger'},I={},need=[...new Set([...Object.values(ART),'mascot','cheer','strain','outhouse','trailer','mansion','wheel','park','coin','toot','ripper','stinker','bigone'])];
const HOME=['','outhouse','trailer','mansion'],SP={},NAME={T:'gold toilets',E:'eyeballs',P:'whoopee cushions',S:'hot sauces',A:'aces',K:'kings',Q:'queens',J:'jacks',N:'tens'};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
const rr=(g,X,Z,w,h,r)=>{g.beginPath();g.roundRect(X,Z,w,h,r)};
function contain(g,im,X,Z,w,h){const s=Math.min(w/im.width,h/im.height);g.drawImage(im,X+(w-im.width*s)/2,Z+(h-im.height*s)/2,im.width*s,im.height*s)}
function sprites(){if(!I.wheel)return;const[,,cw,ch]=Y.L;for(const k in ART){const c=cv(cw*sc,ch*sc),g=c.getContext('2d');g.scale(sc,sc);
  if(k=='C'||k=='L')tile(g,k,0,0,cw,ch);
  const p='AKQJN'.includes(k)?.13:k=='C'||k=='L'?.07:.05;contain(g,I[ART[k]],cw*p,ch*p,cw*(1-2*p),ch*(1-2*p));
  const m=cv(c.width,c.height),h=m.getContext('2d');h.globalAlpha=.17;for(let i=-3;i<=3;i++)h.drawImage(c,0,i*ch*sc*.09);SP[k]={c,m}}
 {const s=Y.title[2];SP.title=[['#ff8fd8','#ff2fa8'],['#c8f76a','#7dff2e'],['#ffe04a','#ff8a1a','Press to spin',.74]].map(([c,e,say='Brain Fart',m=1])=>{const o={};for(const k of['g','n']){const q=o[k]=cv(s*7*sc,s*1.9*sc),g=q.getContext('2d');g.scale(sc,sc);if(k=='g'){g.shadowColor=e;g.shadowBlur=26*sc}text(g,say,s*3.5,s*.95,s*m,c,'"Sedgwick Ave Display"',.07)}return o})}
 SP.gas=[['#d6ff7a','#8fe02e','#4f9a1acc'],['#c8f76a','#76cc24','#3f8a16cc']].map(puff)}
function tile(g,k,X,Z,w,h){const q=g.createRadialGradient(X+w/2,Z+h/2,5,X+w/2,Z+h/2,w*.62);(k=='C'?['#fff7b0','#ff9a1a','#c22a00']:['#d8fff8','#19b8d8','#0a3a9a']).forEach((a,i)=>q.addColorStop(i/2,a));g.save();rr(g,X+5,Z+4,w-10,h-8,16);g.clip();g.fillStyle=q;g.fillRect(X,Z,w,h);g.fillStyle='#ffffff44';for(let i=0;i<14;i++){g.beginPath();g.moveTo(X+w/2,Z+h/2);g.arc(X+w/2,Z+h/2,w,i*TAU/14,(i+.45)*TAU/14);g.fill()}g.restore();g.lineWidth=4;g.strokeStyle='#000';rr(g,X+5,Z+4,w-10,h-8,16);g.stroke()}
function puff(c){const o=cv(160,160),g=o.getContext('2d'),P=[[80,84,44],[48,92,28],[112,94,30],[62,56,28],[100,54,30],[80,112,28]];for(const[r,f]of[[6,'#10260a'],[0,c[2]],[-5,c[1]],[-15,c[0]]]){g.fillStyle=f;for(const[a,z,s]of P){g.beginPath();g.arc(a-(r<0?4:0),z+(r<0?r*.5:0),s+r,0,TAU);g.fill()}}return o}

// ---------- what's on the machine right now
const now=()=>performance.now();let T0=now(),busy=false,mode='base',scene='wheel',mixA=0,auto=false,skip=false;
let tease=null,grid='TJCAWKSCEQPLNAT'.split(''),tapes=null,frames=Array(15).fill(0),popAt=Array(15).fill(0),homes=null,lit=null,wait4=-1,shakeT=0,shakeP=0,flash=0,flashC='#fff',wheel={a:0,v:.1,on:null},brain={pose:'idle',t:0,hop:0},big=null,mega=null,slide=null,left=null,label=null,wins=[],winAt=0;
const coins=[],gas=[],bits=[],XY=i=>{const[a,c,w,h]=Y.L;return[a+Math.floor(i/3)*w,c+i%3*h,w,h]},MID=i=>{const[a,c,w,h]=XY(i);return[a+w/2,c+h/2]};
const shake=p=>{if(!calm.matches){shakeT=now();shakeP=p}},pose=p=>{if(brain.pose!=p){brain.pose=p;brain.t=now()}},flashy=(c,v=.4)=>{if(!calm.matches){flash=v;flashC=c}};
const wait=ms=>new Promise(r=>{const t=now(),k=()=>{if(now()-t>=ms||(skip&&ms>60))r();else setTimeout(k,16)};k()});
// SPEED of the bonuses: bigger is slower. 1 is normal, 1.5 is half as slow again, 0.7 is quicker
const SLOW=1;
const hold=ms=>{const t=now();return frameWait(()=>now()-t>=ms*SLOW)}, // a pause that a press can't skip
 pause=ms=>wait(ms*SLOW);                                               // one that it can
const frameWait=f=>new Promise(r=>{const k=()=>f()?r():setTimeout(k,12);k()});
function rain(n,X,Z,p=1){if(calm.matches)n=Math.min(n,8);for(let i=0;i<n&&coins.length<260;i++)coins.push({x:X+rnd(-60,60),y:Z,vx:rnd(-520,520)*p,vy:rnd(-1250,-560)*p,s:rnd(40,78),r:rnd(0,TAU),w:rnd(5,13)})}
function spark(X,Z,n,c){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(80,460);bits.push({x:X,y:Z,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:now(),d:rnd(350,800),s:rnd(5,13),c:pick(c)})}}
const GOLD=['#fff3a0','#ffc928','#ff8a1a','#fff'];

// ---------- drawing
function text(g,t,X,Z,s,f='#fff',fam='"Lilita One"',st=.13,al='center'){g.font=`400 ${s}px ${fam},Impact,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=s*st*2;g.strokeStyle='#000';g.strokeText(t,X,Z);g.fillStyle=f;g.fillText(t,X,Z)}
const FR=[0,['#a85e2a','#5c2c0c'],['#d6eef8','#ff5fc8'],['#ffc928','#fffbd0']];
function frame(g,i,lv,t){const[X,Z,w,h]=XY(i),k=clamp((t-popAt[i])/260),s=k<1?1+.28*Math.sin(k*Math.PI):1;g.save();g.translate(X+w/2,Z+h/2);g.scale(s,s);const W=w-20,H=h-18;for(const[l,c]of[[20,'#000'],[13,FR[lv][0]]]){g.lineWidth=l;g.strokeStyle=c;rr(g,-W/2,-H/2,W,H,11);g.stroke()}
 g.lineWidth=lv==3?6:4;g.strokeStyle=FR[lv][1];g.setLineDash(lv==1?[24,7]:lv==2?[38,10]:[1,14]);g.lineCap=lv==3?'round':'butt';if(lv==3&&!calm.matches)g.lineDashOffset=-t/40;g.stroke();g.setLineDash([]);
 if(lv==3)for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.beginPath();const p=a*W/2,q=c*H/2;g.moveTo(p,q-13);g.lineTo(p+13,q);g.lineTo(p,q+13);g.lineTo(p-13,q);g.closePath();g.fillStyle='#b06aff';g.fill();g.lineWidth=4;g.strokeStyle='#000';g.stroke()}g.restore()}
function draw(){const t=now(),dt=Math.min(.05,(t-T0)/1000);T0=t;requestAnimationFrame(draw);if(!SP.title||document.hidden)return;
 let sx=0,sy=0;const q=(t-shakeT)/420;if(q<1){sx=rnd(-1,1)*shakeP*(1-q);sy=rnd(-1,1)*shakeP*(1-q)}
 for(const g of[b,x]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,bg.width,bg.height);g.setTransform(sc,0,0,sc,sx*sc,sy*sc)}
 top(t,dt);reels(t);
 // everything in front of the cabinet
 lights(t);cells(t);title(t);
 if(wait4>=0)hotReel(t);
 if(slide){const[X,Z,w,h]=XY(slide.r);contain(x,I.plunger,slide.x-w*.6,Z-h*.12,w*1.2,h*1.24)}
 if(mega){const k=clamp((t-mega.t)/650),[X,Z]=XY(mega.m.c*3+mega.m.y),[, ,w,h]=Y.L,W=w*mega.m.w,H=h*mega.m.h,e=k*k;x.save();x.globalAlpha=mega.out?clamp(1-(t-mega.out)/300):1;const U=Z-(1-e)*(Z+H+80);tile(x,'C',X,U,W,H);contain(x,I.can,X+W*.05,U+H*.06,W*.9,H*.88);x.restore()}
 if(fly){const s=Y.L[3]*.8;x.save();x.translate(fly.x,fly.y);x.rotate(fly.r);x.shadowColor='#ffc928';x.shadowBlur=30*sc;contain(x,I.can,-s/2,-s/2,s,s);x.restore()}
 gasses(t,dt);guy(t);if(big||tease)dim(t);if(tease)teaser(t);
 for(let i=coins.length;i--;){const c=coins[i];c.vy+=1900*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=c.w*dt;if(c.y>Y.H+90){coins.splice(i,1);continue}x.save();x.translate(c.x,c.y);x.scale(Math.cos(c.r),1);contain(x,I.coin,-c.s/2,-c.s/2,c.s,c.s);x.restore()}
 for(let i=bits.length;i--;){const p=bits[i],k=(t-p.t)/p.d;if(k>=1){bits.splice(i,1);continue}p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=1-k;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s*(1-k*.6),0,TAU);x.fill()}x.globalAlpha=1;celebrate(t);if(cue)prompt(t);
 if(flash>.01){x.globalAlpha=flash;x.fillStyle=flashC;x.fillRect(-50,-50,Y.W+100,Y.H+100);x.globalAlpha=1;flash*=.9**(dt*60)}
 const k=clamp((t-winT)/winD);winShown=winFrom+(winTo-winFrom)*k;$('win').textContent=money(winShown,winTo);shown+=(M.bank-shown)*Math.min(1,dt*9);if(Math.abs(shown-M.bank)<Math.min(1,M.bet/10))shown=M.bank;$('cash').textContent=money(shown,M.bank)}
function top(t,dt){const[X,Z,w,h]=Y.U;b.save();b.beginPath();b.rect(X-6,Z-6,w+12,h+12);b.clip();
 const ph=(w+40)/2,py=Z+h-ph+(kind=='tall'?0:105);b.fillStyle='#1b0a52';b.fillRect(X-6,Z-6,w+12,h+12);b.drawImage(I.park,X-20,Math.min(Z-4,py),w+40,ph+(Z-4<py?py-Z+4:0));
 mixA+=((scene=='wheel'?1:0)-mixA)*Math.min(1,dt*5);
 if(mixA<.98)street(t,1-mixA);
 if(mixA>.02){wheel.z=(wheel.z||1)+((wheel.zoom||1)-(wheel.z||1))*Math.min(1,dt*1.6);const[cx,cy0,r0]=Y.wheel,R0=r0*wheel.z,cy=cy0+r0*(wheel.z-1),R=560,z=R0/R;if(wheel.v&&!wheel.go)wheel.a+=(calm.matches?0:wheel.v)*dt;b.save();b.globalAlpha=mixA;b.translate(cx,cy+(1-mixA)*h);b.scale(z,z);b.save();b.shadowColor='#000a';b.beginPath();b.arc(0,8,R+8,0,TAU);b.fillStyle='#0006';b.fill();b.restore();b.rotate(wheel.a);b.drawImage(I.wheel,-R,-R,R*2,R*2);
  for(let i=0;i<96;i++){const a=i*TAU/96,on=wheel.go||wheel.on!=null?(i+Math.floor(t/60))%4<2:(i+Math.floor(t/260))%3==0;b.beginPath();b.arc(Math.sin(a)*(R-15),-Math.cos(a)*(R-15),8,0,TAU);b.fillStyle=on?'#fff7c8':'#b8691f';b.fill()}
  if(wheel.on!=null&&Math.floor(t/180)%2==0){b.beginPath();b.moveTo(0,0);b.arc(0,0,R-34,-Math.PI/2+wheel.on*TAU/12-TAU/24,-Math.PI/2+wheel.on*TAU/12+TAU/24);b.fillStyle='#fff8b066';b.fill()}b.restore();
  b.save();b.translate(cx,cy-R0+(1-mixA)*h);b.rotate(wheel.kick||0);wheel.kick=(wheel.kick||0)*.8;b.beginPath();b.moveTo(-24,-16);b.lineTo(24,-16);b.lineTo(0,46);b.closePath();b.lineWidth=8;b.lineJoin='round';b.strokeStyle='#000';b.stroke();b.fillStyle='#ff2d4f';b.fill();b.restore()}
 b.restore()}
// the street: how many of each house you've built so far
let aside=0;function street(t,al){aside+=((homes?1:0)-aside)*.09;const[X,Z,w,h]=Y.U,n=[0,0,0,0];(homes?homes.filter(o=>!o.gone).map(o=>o.lv):frames).forEach(l=>n[l]++);b.save();b.globalAlpha=al;const H=h*.5;[1,2,3].forEach((lv,i)=>{const cx=X+w*(.2+.3*i+aside*(.27-.105*i)),g=Z+h*(kind=='tall'?.8:.79),im=I[HOME[lv]],s=Math.min(H*(lv==3?1.12:lv==1?.92:.8)/im.height,w*(.29-.09*aside)/im.width);
  if(n[lv]){const k=n[lv]?1+.02*Math.sin(t/300+i):1;b.drawImage(im,cx-im.width*s/2,g-im.height*s*k,im.width*s,im.height*s*k);text(b,'×'+n[lv],cx,g+h*.075,h*.13,'#ffd84a')}else if(!big){b.globalAlpha=al*.8;text(b,homes&&homes.some(o=>o.lv==lv)?'Gone!':'Empty lot',cx,g-h*.06,h*(.07-.015*aside));b.globalAlpha=al}});
 if(left!=null){const[lx,ly]=Y.left;text(b,left,lx,ly-h*.02,h*.2,'#ffd84a');text(b,left==1?'spin left':'spins left',lx,ly+h*.13,h*.07)}b.restore()}
function reels(t){const[X,Z,w,h]=Y.L;b.save();b.beginPath();b.rect(X-4,Z-4,w*5+8,h*3+8);b.clip();const g=b.createLinearGradient(0,Z,0,Z+h*3),C=mode=='base'?['#12033a','#5a22b8','#7a3ade']:['#3a0438','#b3127e','#e0409a'];[[0,0],[.17,1],[.5,2],[.83,1],[1,0]].forEach(([k,c])=>g.addColorStop(k,C[c]));b.fillStyle=g;b.fillRect(X-4,Z-4,w*5+8,h*3+8);
 if(homes){for(const o of homes){const[a,c]=XY(o.i);if(!o.gone){const k=clamp((t-o.t)/300);b.save();b.translate(a+w/2,c+h/2);b.scale(k,k);contain(b,I[HOME[o.lv]],-w*.44,-h*.44,w*.88,h*.88);b.restore()}}b.restore();return}
 for(let c=0;c<5;c++){const s=tapes&&tapes[c];if(!s||s.done&&t-s.end>260){for(let y=0;y<3;y++){const i=c*3+y,on=lit&&lit.has(i);b.save();if(lit&&!on)b.globalAlpha=.32;let k=1;if(on)k=1+.06*Math.sin((t-winAt)/110);b.translate(X+c*w+w/2,Z+y*h+h/2);b.scale(k,k);b.drawImage(SP[grid[i]].c,-w/2,-h/2,w,h);b.restore()}continue}
  const u=clamp((t-s.t0)/s.T);let p=s.done?-.16*Math.sin((t-s.end)/260*Math.PI):s.n*(1-(u<.12?u*u/.24:(u-.06)/.94));const f=Math.floor(p),fast=!s.done&&u>.1;for(let j=-1;j<4;j++){const v=s.tape[f+j+1];if(v)b.drawImage(fast?SP[v].m:SP[v].c,X+c*w,Z+(j-(p-f))*h,w,h)}}
 b.restore()}
// ---------- the neon around the machine. Change these colours to change its mood: normal, a win, the wheel, a bonus
const NEON={base:['#ff2fa8','#ff2fa8','#a03bff','#19d8ff','#19d8ff','#a03bff'],win:['#ffd23a','#ff2fa8','#ffd23a','#ff2fa8','#ffd23a','#ff2fa8'],wheel:['#5ff2ff','#0b5c9a','#0b5c9a','#5ff2ff','#0b5c9a','#0b5c9a'],bonus:['#ff2d4f','#ffc928','#7dff2e','#19e0ff','#6a4bff','#ff2fa8']},TURN={base:9000,win:1500,wheel:1300,bonus:2600};
function arcPath(g,[a0,a1,yb,yt]){const cx=(a0+a1)/2,A=(a1-a0)/2;for(let i=0;i<=40;i++){const k=Math.PI*(1-i/40);g.lineTo(cx+A*Math.cos(k),yb-30-(yb-30-yt)*Math.max(0,Math.sin(k))**.72)}}
let turn=0,turnT=0;function lights(t){const m=mode=='bonus'||mode=='wheel'?mode:big||mode=='win'?'win':'base',C=NEON[m],[X,Z,w,h,r]=Y.tube,cx=X+w/2,cy=Z+h/2;if(!calm.matches)turn+=(t-turnT)/TURN[m]*TAU;turnT=t;
 const q=x.createConicGradient?x.createConicGradient(turn%TAU,cx,cy):x.createLinearGradient(X,Z,X+w,Z+h);for(let i=0;i<=C.length;i++)q.addColorStop(i/C.length,C[i%C.length]);
 const beat=calm.matches?.85:m=='base'?.86+.08*Math.sin(t/900):.8+.2*Math.sin(t/(m=='win'?150:240));x.save();x.lineJoin='round';x.lineCap='round';
 for(const k of[0,1]){x.beginPath();if(k)arcPath(x,Y.arc);else x.roundRect(X,Z,w,h,r);x.strokeStyle=q;x.globalCompositeOperation='lighter';for(const[l,a]of[[58,.07],[40,.12],[26,.24]]){x.lineWidth=l;x.globalAlpha=a*beat;x.stroke()}x.globalCompositeOperation='source-over';x.lineWidth=14;x.globalAlpha=1;x.stroke();x.strokeStyle='#fff';x.lineWidth=5;x.globalAlpha=.55+.4*beat;x.stroke()}x.restore()}
function title(t){const[X,Z,s]=Y.title;const[a0,a1,yb]=Y.arch;x.save();x.beginPath();x.moveTo(a0,yb);arcPath(x,Y.arch);x.lineTo(a1,yb);x.closePath();const q=x.createRadialGradient(X,Z,10,X,Z,s*3.2);q.addColorStop(0,mode=='bonus'?'#2f6a08':'#7a0a5e');q.addColorStop(1,'#1a0322');x.fillStyle=q;x.fill();x.restore();const T=SP.title[cue&&!big&&(t-cue.t)%1400<850?2:mode=='bonus'?1:0],G=T.g;x.globalAlpha=calm.matches?.8:.65+.35*Math.sin(t/420);x.drawImage(G,0,0,G.width,G.height,X-G.width/sc/2,Z-G.height/sc/2,G.width/sc,G.height/sc);x.globalAlpha=1;x.drawImage(T.n,X-G.width/sc/2,Z-G.height/sc/2,G.width/sc,G.height/sc)}
function ring(i,c,t){const[X,Z,w,h]=XY(i);x.strokeStyle=c;rr(x,X+5,Z+4,w-10,h-8,17);const k=.6+.4*Math.sin(t/110);for(const[l,a]of[[26,.13],[18,.2],[12,.35]]){x.lineWidth=l;x.globalAlpha=a*k;x.stroke()}x.globalAlpha=1;x.lineWidth=7;x.stroke();x.lineWidth=2.5;x.strokeStyle='#000';rr(x,X+9.5,Z+8.500,w-19,h-17,13);x.stroke()}
function cells(t){const stopped=c=>!tapes||!tapes[c]||tapes[c].done;
 if(!homes)frames.forEach((lv,i)=>{if(lv)frame(x,i,lv,t)});
 if(homes)for(const o of homes)if(o.gone){const k=clamp((t-o.gone)/300),[a,c]=MID(o.i),s=(o.jack?Y.L[3]*.29:Y.L[3]*.3)*(1+.5*Math.sin(k*Math.PI));if(o.jack){contain(x,I[o.jack],a-Y.L[2]*.4,c-Y.L[3]*.5,Y.L[2]*.8,Y.L[3]*.74);text(x,money(o.pay*M.bet/10),a,c+Y.L[3]*.33,s*.8,'#ffd84a')}else text(x,money(o.pay*M.bet/10),a,c,s,o.lv==3?'#ffd84a':'#fff')}
 if(lit&&!homes)for(const i of lit)ring(i,grid[i]=='C'?'#ffc928':grid[i]=='L'?'#5ff2ff':'#ff8fd8',t);
 else if(tapes&&!homes)grid.forEach((v,i)=>{if((v=='C'||v=='L')&&stopped(Math.floor(i/3)))ring(i,v=='C'?'#ffc928':'#5ff2ff',t)});
 if(label){const k=clamp((t-label.t)/200),[X,Z]=Y.big;text(x,label.s,X,Z+(1-k)*20,label.z||64,label.c||'#fff')}}
function hotReel(t){const[X,Z,w,h]=Y.L,a=X+wait4*w;x.save();const k=Math.floor(t/90)%2;x.strokeStyle=k?'#ffe04a':'#ff5fc8';rr(x,a+3,Z+2,w-6,h*3-4,14);for(const[l,q]of[[40,.15],[26,.25],[10,1]]){x.lineWidth=l;x.globalAlpha=q;x.stroke()}x.restore()}
function gasses(t){for(let i=gas.length;i--;){const p=gas[i],k=(t-p.t)/p.d;if(k<0)continue;if(k>=1){gas.splice(i,1);continue}const e=1-(1-k)**2,s=p.s*(.35+e*1.1);x.save();x.globalAlpha=k>.65?(1-k)/.35:.96;x.translate(p.x+p.dx*e,p.y+p.dy*e+p.c*Math.sin(k*3));x.rotate(p.r+k*p.w);x.drawImage(p.im,-s/2,-s/2,s,s);x.restore()}}
function guy(t){if(big&&big.pose!='cheer'&&kind=='tall'&&brain.pose=='idle')return;const[X,Z,h]=Y.brain[brain.pose],k=clamp((t-brain.t)/260),pop=1+.25*Math.sin(k*Math.PI)*(k<1),im=I[{idle:'mascot',strain:'strain',cheer:'cheer'}[brain.pose]],s=h/im.height;let sx=pop,sy=pop,dx=0,dy=0,r=0;
 if(!calm.matches){if(brain.pose=='idle'){const v=Math.sin(t/480);sx*=1+.018*v;sy*=1-.022*v;if(wheel.go)r=Math.sin(t/60)*.05;if(t<brain.hop)dy=-Math.abs(Math.sin((brain.hop-t)/120))*26}else if(brain.pose=='strain'){const q=clamp((t-brain.t)/2000);dx=rnd(-1,1)*(2+9*q);dy=rnd(-1,1)*3;sx*=1+.12*q;sy*=1-.05*q}else{dy=-Math.abs(Math.sin(t/190))*22;r=Math.sin(t/260)*.05}}
 x.save();x.translate(X+dx,Z+dy);x.rotate(r);x.scale(sx*s,sy*s);x.drawImage(im,-im.width/2,-im.height);x.restore()}
function dim(t){const[a,c,w,h]=Y.L;x.globalAlpha=.62*clamp((t-(big||tease).t)/300);x.fillStyle='#1a0330';x.fillRect(a+4,c+4,w*5-8,h*3-8);x.globalAlpha=1}
// while the wheel slows down: the name of the slice that's under the pointer right now
function teaser(t){const[a,c,w,h]=Y.L,H=h*3,k=clamp((t-tease.n)/170),z=1+.16*(1-k)+(calm.matches?0:.02*Math.sin(t/90)),j=Slots.JACKPOTS[tease.k];x.save();x.translate(Y.big[0],c+H*.5);text(x,tease.done?'':'Is it gonna be…',0,-H*.27,H*.1,'#5ff2ff');x.scale(z,z);text(x,SLICE[tease.k],0,0,Math.min(H*.27,w*5/(SLICE[tease.k].length*.46)),j?'#ffd84a':'#fff','"Sedgwick Ave Display"',.075);if(j)text(x,money(j*M.bet/10),0,H*.25,H*.14,'#ffd84a');x.restore()}
// the machine asks for the next press: right away on a bonus screen, and over the reels if you've been sitting there a moment
const TAP=matchMedia('(pointer:coarse)'),STALL=1800; // how long to leave the reels clear between free spins, in milliseconds
function prompt(t){const[a,c,w,h]=Y.L,H=h*3,W=w*5,late=big?250:STALL,k=clamp((t-cue.t-late)/220);if(k<=0)return;x.save();if(!big){x.globalAlpha=.6*k;x.fillStyle='#1a0330';x.fillRect(a+4,c+4,W-8,H-8);x.globalAlpha=1}
 const z=(.8+.2*k)*(calm.matches?1:1+.035*Math.sin(t/170)),f=Math.min(H*.135,W*.8/(cue.s.length*.52)),bw=f*cue.s.length*.52+f*1.5,bh=f*1.75;x.globalAlpha=k;x.translate(Y.big[0],c+H*(big?.735:.5));x.scale(z,z);
 if(!big&&left!=null)text(x,left==1?'Last free spin!':left+' free spins left',0,-bh*1.05,f*.92,'#ffd84a');
 const g=x.createLinearGradient(0,-bh/2,0,bh/2);g.addColorStop(0,'#ff7ad0');g.addColorStop(.55,'#e6007e');g.addColorStop(1,'#9a0052');x.shadowColor='#ff2fa8';x.shadowBlur=34*sc;rr(x,-bw/2,-bh/2,bw,bh,bh/2);x.lineWidth=f*.34;x.strokeStyle='#000';x.stroke();x.shadowBlur=0;x.lineWidth=f*.17;x.strokeStyle='#ffc928';x.stroke();x.fillStyle=g;x.fill();text(x,cue.s,0,f*.02,f);
 text(x,TAP.matches?'Tap anywhere':'Click anywhere or hit the space bar',0,bh*.86,f*.46);x.restore()}
function celebrate(t){if(!big)return;const k=clamp((t-big.t)/300),e=1+.35*Math.sin(k*Math.PI)*(k<1),[X,Z]=Y.big,[a,c,w,h]=Y.L;
 const H=h*3;x.save();x.translate(X,c+H/2);x.scale(k<1?k*e:1,k<1?k*e:1);if(big.badge){const s=H*.56;contain(x,I[big.badge],-s/2,-H*.47,s,s)}
 text(x,big.a,0,big.badge?H*.17:big.b?-H*(cue?.29:.2):-H*.06,Math.min(H*(big.badge?.17:.3),w*5/(big.a.length*.4)),big.c||'#b9f55a','"Sedgwick Ave Display"',.075);
 const v=big.n?money(big.from+(big.n-big.from)*clamp((t-big.t-200)/big.d),big.n):big.b;if(v)text(x,v,0,big.badge?H*.37:H*(cue?-.03:.16),big.n?Math.min(H*.27,w*5/(v.length*.62)):H*.095,big.n?'#ffd84a':'#fff');x.restore()}

// ---------- spinning the reels
function reel(res,strips,fast){const t=now(),hot=[];let T=fast?420:640,cans=0,pl=0;tapes=res.stops.map((k,c)=>{const s=strips[c],need=mode=='base'?((cans>=4&&cans<6)||pl==2)&&cans<6:mode=='bonus'&&cans==2;if(need)T+=1050;hot[c]=need;const n=Math.round(T/36),L=s.length,tape=[s[(k-1+L)%L]];for(let j=0;j<n+3;j++)tape.push(j<n?s[(k+j)%L]:'');for(let y=0;y<3;y++)tape[n+1+y]=grid[c*3+y];const o={t0:t+c*(fast?30:60),T,n,tape,done:false};T+=fast?130:210;for(let y=0;y<3;y++){if(res.grid[c*3+y]=='C')cans++;if(res.grid[c*3+y]=='L')pl++}return o});return hot}
async function roll(res,strips,fast){skip=false;lit=null;label=null;homes=null;const hot=reel(res,strips,fast);sfx.whoosh();let cans=0,pl=0;
 for(let c=0;c<5;c++){const s=tapes[c];if(hot[c]){wait4=c;sfx.rise(1.1);if(!hot[c-1])say(mode=='bonus'?'more':pl==2?'plung':'cans')}
  await frameWait(()=>{const t=now();if(skip&&!s.cut){s.cut=1;s.T=Math.min(s.T,t-s.t0+70)}return t>=s.t0+s.T});
  s.done=true;s.end=now();for(let y=0;y<3;y++)grid[c*3+y]=res.grid[c*3+y];wait4=-1;sfx.thud(c);
  for(let y=0;y<3;y++){const i=c*3+y;if(grid[i]=='C'){sfx.can(cans++);spark(...MID(i),8,GOLD)}if(grid[i]=='L'){sfx.plunger(pl++);spark(...MID(i),8,['#fff','#5ff2ff','#ff2d4f'])}}}
 await new Promise(r=>setTimeout(r,skip?80:240));skip=false}
let cyc=0;function showWins(w){clearInterval(cyc);wins=w;if(!w.length)return;winAt=now();lit=new Set(w.flatMap(q=>q.cells));let i=-1;const one=()=>{const q=w[i];lit=new Set(q.cells);tell(`${q.n} ${NAME[q.s]}${q.ways>1?` × ${q.ways} ways`:''} pay ${money(q.pay*M.bet/10)}`)};if(w.length==1){i=0;one()}else{tell(`${w.length} wins at once!`);cyc=setInterval(()=>{i=(i+1)%w.length;one()},1300)}}
const stopWins=()=>{clearInterval(cyc);lit=null;wins=[]};

async function party(amount,{badge,name,c}={}){const X=amount/M.bet,t=name?name:X>=60?'Disgusting win!':X>=25?'Huge win!':'Big win!',d=badge?6000:mode=='bonus'?Math.min(7000,3000+X*45):Math.min(5200,1500+X*45);mode=mode=='bonus'?'bonus':'win';skip=false;big={a:t,n:amount,from:0,d,t:now(),badge,c:c||(X>=60||badge?'#b9f55a':'#ff8fd8'),pose:'cheer'};$('live').textContent=t+' '+money(amount);pose('cheer');sfx.fan();sfx.boom();shake(12);flashy('#fff',.35);
 const end=now()+d+(badge||mode=='bonus'?2600:1500);let n=0;while(now()<end&&!(skip&&now()-big.t>1500)){const[a]=Y.big;if(now()-big.t<d+300){rain(calm.matches?1:X>=25||badge?7:4,rnd(a-300,a+300),Y.H*.75,1.05);sfx.coin()}if(badge&&n++%14==13)sfx.win(5);await new Promise(r=>setTimeout(r,110))}
 big.d=1;await new Promise(r=>setTimeout(r,skip?500:100));skip=false;big=null;pose('idle')}

// ---------- the wheel
const SLICE={mega:'Mega Can',mansions:'Mansions',run:'Plunger Run',toot:'Toot',ripper:'Ripper',stinker:'Stinker',bigone:'The Big One'};
async function theWheel(td){mode='wheel';stopWins();lit=new Set(td.from);say('wheel');sfx.fan();shake(8);flashy('#5ff2ff',.3);tell('3 plungers!');ask('');big={a:'3 plungers!',b:'You get a spin on the big wheel',t:now(),c:'#5ff2ff'};await hold(2600);
 big={a:'Spin the wheel!',b:'What’s it gonna be?',t:now(),c:'#5ff2ff'};tell('Press Spin it when you’re ready.');await ready('Spin it');big=null;lit=null;
 const S=TAU/12;wheel.go=true;wheel.on=null;let was;const tick=(v,f)=>{const s=Math.floor(wheel.a/S+.5);if(s==was)return false;was=s;wheel.kick=-.45;sfx.tick(v);tone(f,0,.05,'triangle',v);return true};
 // 1: he hauls it back
 tell('Hold on to something…');const a0=wheel.a,w0=now();was=Math.floor(a0/S+.5);sfx.rise(1.3);await frameWait(()=>{const k=clamp((now()-w0)/(1300*SLOW));wheel.a=a0-S*1.6*(1-(1-k)**2);tick(.06,300);return k>=1});await hold(260);
 // 2: full speed, then a long, slow crawl to the prize
 const a1=wheel.a,goal=-td.slice*S+rnd(-.4,.4)*S,to=a1+((goal-a1)%TAU+TAU)%TAU+TAU*5,T1=3200*SLOW,T2=10000*SLOW,v=(to-a1)/(T1+T2/3),t0=now();say('roll');sfx.whoosh();shake(6);tell('Round and round…');let beat=0,crawl=false;
 await frameWait(()=>{const t=now()-t0,u=clamp((t-T1)/T2);wheel.a=t<T1?a1+v*t:a1+v*T1+(to-a1-v*T1)*(1-(1-u)**3);const moved=tick(.05+.08*u,500+500*u);
  if(u>.3){if(!tease){tease={t:now(),n:0};wheel.zoom=1.22;tell('It’s slowing down…')}const k=Slots.WHEEL[((-Math.round(wheel.a/S))%12+12)%12];if(k!=tease.k||moved){tease.k=k;tease.n=now()}
   if(now()>beat){beat=now()+(820-330*u)*SLOW;tone(62,0,.16,'sine',.45,38);tone(56,.17,.18,'sine',.3,34)}
   if(u>.6&&!crawl){crawl=true;say('creep');tell('Nobody move…');sfx.rise(3.6*SLOW)}}
  return u>=1});
 // 3: dead quiet for a moment, then the prize
 wheel.a=to;wheel.v=0;tease.k=td.get;tease.done=true;await hold(1000);wheel.go=false;wheel.on=td.slice;const jp=td.pay&&Slots.JACKPOTS[td.get];tease=null;sfx.fan();sfx.win(5);sfx.boom();shake(16);flashy('#fff',.45);brain.hop=now()+1200;spark(...Y.big,40,GOLD);
 big={a:SLICE[td.get]+'!',b:jp?'That’s a jackpot!':'You won a bonus',t:now(),c:'#ffd84a'};tell('You got '+SLICE[td.get]+'!');for(let i=0;i<6;i++){rain(3,rnd(Y.big[0]-300,Y.big[0]+300),Y.H*.75);await hold(430)}big=null;wheel.zoom=1;await hold(350);
 if(jp){await jackpot(td.get,td.pay*M.bet/10);earned+=td.pay*M.bet/10;setWin(earned)}else await bonus(td.bonus,td.from);
 wheel.on=null;wheel.v=.1}
const JN={toot:'Toot jackpot',ripper:'Ripper jackpot',stinker:'Stinker jackpot',bigone:'The Big One!'};
async function jackpot(k,v){say('jack');$('j-'+k).classList.add('hit');fart(1.2,.4);await party(v,{badge:k,name:JN[k]});$('j-'+k).classList.remove('hit')}

// ---------- the free spins: build the street, then blow it down
const TELL={street:['The street!','Cans build houses. Then he blows them down'],mega:['Mega Can!','One giant can, then 6 free spins'],mansions:['Mansions!','Every can is a mansion'],run:['Plunger Run!','Plungers build on every spot they touch']};
const raise=(i,lv)=>{if(frames[i]!=lv){frames[i]=lv;popAt[i]=now();spark(...MID(i),9,lv==3?GOLD:lv==2?['#fff','#ff5fc8','#d6eef8']:['#a85e2a','#ffb457','#fff']);sfx.up(lv)}else{popAt[i]=now();sfx.can(6)}};
// a can on a mansion can't build any higher, so its upgrade flies off to another spot
let fly=null;async function gift(g,mans){const[X,Z]=MID(g.from),[a,c]=MID(g.to);popAt[g.from]=now();spark(X,Z,14,GOLD);sfx.can(9);tell(mans?'Mansion’s full! You get another mansion.':g.lv==1?'Mansion’s full! You get a new outhouse.':'Mansion’s full! The upgrade goes to another house.');say('full');await hold(520);sfx.whoosh();const t=now(),up=Math.min(150,60+Math.hypot(a-X,c-Z)*.25);
 await frameWait(()=>{const k=clamp((now()-t)/(620*SLOW)),e=k*k*(3-2*k);fly={x:X+(a-X)*e,y:Z+(c-Z)*e-up*Math.sin(Math.PI*k),r:k*TAU};if(!calm.matches)spark(fly.x,fly.y,1,GOLD);return k>=1});fly=null;raise(g.to,g.lv);shake(7);spark(a,c,20,GOLD);await hold(750)}
async function slides(list){for(const r of list){slide={r:r[0],x:MID(r[0])[0]};sfx.whoosh();await hold(260);for(const i of r){const X=MID(i)[0],x0=slide.x,t=now();await frameWait(()=>{const k=clamp((now()-t)/(300*SLOW));slide.x=x0+(X-x0)*k;return k>=1});raise(i,Math.min(3,frames[i]+1))}const t=now(),x0=slide.x;await frameWait(()=>{slide.x=x0+(now()-t)*1.6;return now()-t>260});slide=null;await hold(250)}}
async function bonus(B,from){mode='bonus';stopWins();frames=Array(15).fill(0);const base=earned;let sum=0;say(B.kind);lit=new Set(from);ask('');big={a:TELL[B.kind][0],b:TELL[B.kind][1],t:now(),c:'#ffd84a'};sfx.fan();fart(.7,.35,120);flashy('#c8f76a',.3);tell('You get 6 free spins!');await hold(2200);tell('6 free spins. Press Start when you’re ready.');await ready('Start');big=null;lit=null;scene='street';left=6;await hold(500);
 if(B.mega){tapes=null;say('mega');tell('Look up…');sfx.rise(1.4);for(let i=0;i<4;i++){shake(2+i*2);await hold(350)}mega={m:B.mega,t:now()};await hold(650/SLOW);sfx.boom();shake(24);flashy('#ffd84a',.3);rain(14,...MID(B.mega.cells[0]));await hold(1500);mega.out=now();for(const i of B.mega.cells){raise(i,1);await hold(170)}await hold(300);mega=null}
 else if(B.kind=='run')await slides(B.begin);else for(const i of from){raise(i,B.first[i]);await hold(380)}
 await hold(700);const strips=B.kind=='mansions'?Slots.FEW:B.kind=='run'?Slots.RUN:Slots.COOL;let n=0;
 for(const s of B.steps){tell(left==1?'Last free spin. Press Spin.':left+' free spins left. Press Spin.');await ready('Spin');left=Math.max(0,left-1);tell(left?'':'This is the last one…');ask('Stop');if(n++%2)say('build');await roll(s,strips,false);ask('');
  const full=new Set((s.gifts||[]).map(g=>g.from));for(const i of s.cans)if(!full.has(i)){raise(i,B.kind=='mansions'?3:Math.min(3,frames[i]+1));await hold(430)}
  for(const g of s.gifts||[])await gift(g,B.kind=='mansions');
  await slides(s.slides);
  frames=s.frames.slice();
  if(s.extra){await hold(250);left+=s.extra;tell(s.cans.length+' cans! You get another spin.');label={s:'+1 spin!',c:'#b9f55a',z:Y.L[3]*.8,t:now()};sfx.win(5);shake(8);flashy('#b9f55a',.25);await hold(1900);label=null}
  if(s.pay){sum+=s.pay*M.bet/10;setWin(base+sum,800);showWins(s.wins);sfx.win(2);await pause(s.wins.length>1?2300:1700);stopWins()}await hold(300)}
 // here it comes
 left=null;tell('That’s all your spins…');await hold(900);homes=B.homes.map((h,i)=>({...h,t:now()+i*130*SLOW,gone:0}));frames=Array(15).fill(0);tapes=null;for(let i=0;i<homes.length;i++){sfx.click();await hold(130)}await hold(600);
 say('rip');tell(homes.length+(homes.length==1?' house':' houses')+' to blow down. Hold your nose!');await hold(1700);tell('Here it comes…');say('strain');pose('strain');sfx.rise(3.6*SLOW);for(let i=0;i<11;i++){shake(2+i*1.500);if(i%2)fart(.12,.08+i*.012,150);await hold(330)}
 skip=false;blast();const order=homes.slice().sort((p,q)=>p.lv-q.lv||p.i-q.i);await hold(1000);pose('idle');let m=0;
 for(const o of order){if(o.lv==3)await pause(350);o.gone=now();const[X,Z]=MID(o.i),v=o.pay*M.bet/10;sum+=v;sfx.pop();tone(330*2**(m++/12),0,.25,'triangle',.18);spark(X,Z,16,o.lv==3?GOLD:['#c8f76a','#fff','#8fe02e','#a85e2a']);for(let j=0;j<3;j++)gas.push(cloud(X,Z,rnd(-90,90),rnd(-120,20),110,900));if(o.lv==3){shake(8);rain(8,X,Z,.8)}tell((o.lv==3?'Mansion':o.lv==2?'Trailer':'Outhouse')+' pays '+money(v));setWin(base+sum,350);
  if(o.jack){await hold(900);const keep=homes;await jackpot(o.jack,v);homes=keep}else await pause(o.lv==3?1100:o.lv==2?700:500)}
 skip=false;if(B.all){sum+=Slots.JACKPOTS.bigone*M.bet/10;await hold(700);await jackpot('bigone',Slots.JACKPOTS.bigone*M.bet/10);setWin(base+sum)}
 say('after');tell('Adding it all up…');await hold(1500);await party(sum,sum/M.bet<10?{name:'Down it goes!',c:'#b9f55a'}:{});homes=null;scene='wheel';mode='base';earned=base+sum;setWin(earned,1);ask('')}
const cloud=(X,Z,dx,dy,s,d,w=0)=>({x:X,y:Z,dx,dy,c:rnd(-30,30),s:s*rnd(.7,1.3),d:d*rnd(.8,1.2),t:now()+w,r:rnd(0,TAU),w:rnd(-1,1),im:pick(SP.gas)});
function blast(){fart(2.4,.75,78);sfx.boom();shake(26);flashy('#a6ff3a',.3);const[X,Z,h]=Y.brain.strain,bx=X+h*.27,by=Z-h*.27,[a,c,w,H]=Y.L,n=calm.matches?26:110;for(let i=0;i<n;i++)gas.push(cloud(bx,by,rnd(.35,1)*(Y.U[0]+Y.U[2]-bx+80),rnd(-190,150),200,1500,i*11));for(let i=0;i<n;i++){const k=i/n;gas.push(cloud(a+k*w*5,Y.U[1]+Y.U[3]-40,rnd(-60,120),rnd(.2,1)*H*3,200,1300,250+k*650))}}

// ---------- one turn
let press=null,cue=null,earned=0;const ask=t=>{$('spin').textContent=t||'…';$('spin').classList.toggle('go',!!press)};
// waits for the player, as long as it takes. If they wander off he complains
async function ready(t,line='nag'){ask('');await hold(300);skip=false;if(t=='Spin'&&now()-early<450){early=-1e9;sfx.click();return}const z=setInterval(()=>{if(!document.hidden)say(line)},9000);await new Promise(r=>{press=()=>{press=cue=null;r()};cue={s:{Spin:'Press to spin','Spin it':'Press to spin the wheel',Start:'Press to start'}[t]||t,t:now()};ask(t)});clearInterval(z);skip=false;sfx.click();ask('')}
async function spin(){if(busy)return;if(document.querySelector('dialog[open]'))return;if(M.bank<M.bet){setAuto(false);if(M.bank<BETS[0])return broke();say('poor');tell('Not enough cash for that bet. Try a smaller one.');return}
 busy=true;stopWins();label=null;homes=null;frames=Array(15).fill(0);mode='base';M.bank=cents(M.bank-M.bet);const res=(window.BF_TEST?.shift?.())||Slots.spin();M.owed=cents(res.total*M.bet/10);save();shown=M.bank;earned=0;setWin(0,1);paint();ask('Stop');tell(TIP);if(Math.random()<.18)say('spin');
 try{await roll(res,Slots.REELS,auto);
 const pay=res.pay*M.bet/10;if(pay){earned=pay;setWin(pay,Math.min(900,250+pay/M.bet*150));showWins(res.wins);sfx.win(Math.min(5,Math.ceil(pay/M.bet)));if(pay>=M.bet*2){brain.hop=now()+700;rain(Math.min(24,3+pay/M.bet*2),...MID([...lit][0]),.8);say('win')}if(pay>=M.bet*10){await wait(700);await party(pay);mode='base';showWins(res.wins)}else if(res.todo.length||auto)await wait(900)}
 else if(!res.todo.length){if(res.cans.length==5||res.plungers.length==2){say('near');fart(.25,.16,130)}else if(Math.random()<.3)say('lose')}
 if(res.todo.length)setAuto(false);for(const td of res.todo){if(td.type=='wheel')await theWheel(td);else{ask('');say('street');sfx.win(5);tell(td.from.length+' gold cans!');lit=new Set(td.from);await hold(1700);await bonus(td.bonus,td.from)}mode='base'}
 }catch(e){console.error(e)}
 M.bank=cents(M.bank+M.owed);const total=M.owed;M.owed=0;save();ST.spins++;ST.best=Math.max(ST.best,total);store('stats',ST);mode='base';scene='wheel';homes=null;frames=Array(15).fill(0);big=mega=slide=tease=press=cue=null;wheel.go=false;wheel.zoom=1;left=null;pose('idle');winShown=total;setWin(total,1);if(res.todo.length)tell('You won '+money(total)+'!');$('live').textContent=total?'You won '+money(total):'No win';
 busy=false;rested=now();ask('Spin');paint();if(res.todo.length)setAuto(false);if(M.bank<BETS[0]){setAuto(false);setTimeout(broke,900)}else if(M.bank<M.bet){setAuto(false);while(M.bank<M.bet)M.bet=BETS[BETS.indexOf(M.bet)-1];save();paint();tell('Bet lowered to '+money(M.bet))}
 if(auto)setTimeout(()=>auto&&spin(),res.pay?250:120)}
const setAuto=v=>{auto=v;$('auto').classList.toggle('on',v);$('auto').textContent=v?'Stop':'Auto';$('auto').setAttribute('aria-pressed',v)};
let rested=-1e9,early=-1e9;const hit=()=>{AU();if(press)press();else if(busy){skip=true;early=now()}else spin()};
$('spin').onclick=hit;
// the reels are a button too: pressing them always does what the Spin button does. The room around them doesn't, so a stray click never costs a bet
const onReels=e=>{const r=$('bg').getBoundingClientRect(),x=(e.clientX-r.left)*Y.W/r.width,y=(e.clientY-r.top)*Y.H/r.height,[a,c,w,h]=Y.L;return x>=a&&x<=a+w*5&&y>=c&&y<=c+h*3};
$('bg').onclick=e=>{if(busy)hit();else if(onReels(e)&&now()-rested>300)hit()};$('bg').onpointermove=e=>{$('bg').style.cursor=onReels(e)?'pointer':''};
$('auto').onclick=()=>{AU();setAuto(!auto);if(auto&&!busy)spin()};
const bet=d=>{if(busy)return;M.bet=BETS[clamp(BETS.indexOf(M.bet)+d,0,BETS.length-1)];save();sfx.click();paint()};$('less').onclick=()=>bet(-1);$('more').onclick=()=>bet(1);
addEventListener('keydown',e=>{if((e.code!='Space'&&e.code!='Enter')||e.repeat||e.target.closest?.('button,input,dialog'))return;e.preventDefault();hit()});

// ---------- windows
document.querySelectorAll('[data-x]').forEach(q=>q.onclick=()=>q.closest('dialog').close());
$('bPays').onclick=()=>{$('ptBet').textContent=money(M.bet);$('pt').innerHTML=Object.entries(Slots.PAYS).map(([k,p])=>`<div><img src="art/${ART[k]}.webp" alt="${NAME[k]}"><span>5 pays <b>${money(p[2]*M.bet/10)}</b><br>4 pays <b>${money(p[1]*M.bet/10)}</b><br>3 pays <b>${money(p[0]*M.bet/10)}</b></span></div>`).join('');$('odds').textContent=Object.entries(Slots.ODDS).map(([k,v])=>`${{mega:'Mega Can',mansions:'Mansions',run:'Plunger Run',toot:'Toot',ripper:'Ripper',stinker:'Stinker',bigone:'The Big One'}[k]} ${v}%`).join(', ');$('dPays').showModal()};
function scores(){BOARD.show('slots',()=>{const L=$('list'),a=BOARD.list('slots');L.textContent='';(a.length?a:[{n:'Nobody yet. Cash out to claim the top spot.',v:0}]).forEach((s,i)=>{const l=document.createElement('li');for(const[g,t]of[['span',a.length?i+1+'.':''],['span',s.n],['b',a.length?money(s.v):'']]){const e=document.createElement(g);e.textContent=t;l.append(e)}L.append(l)})});if(!$('dScores').open)$('dScores').showModal()}
$('bScores').onclick=scores;window.CASHOUT={now:()=>({v:M.bank,ok:!busy&&!auto&&ST.spins>0&&M.bank>=BETS[0],why:busy||auto?'Let this spin finish and turn Auto off, then you can cash out.':'Play a spin first, then you can cash out.'}),open(){$('cashAmt').textContent=money(M.bank);$('name').value=myName();$('dCash').showModal()}};$('fCash').onsubmit=e=>{e.preventDefault();const n=$('name').value.trim().slice(0,12);if(!n||busy)return;$('dCash').close();BOARD.add('slots',n,M.bank);if(!myName())try{localStorage.setItem('cnp_name',JSON.stringify(n))}catch{}M.bank=START;M.bet=BET0;save();paint();sfx.fan();scores()};
const broke=()=>{if(!$('dBroke').open&&!busy)$('dBroke').showModal()};$('dBroke').onclose=()=>{if(M.bank<BETS[0]){M.bank=START;M.bet=BET0;save();paint();sfx.win(4)}};$('again').onclick=()=>$('dBroke').close();
SELF($('stage')); // you, beside the machine
// ---------- the way back to the lobby, the same as the other games
let inLobby=false;addEventListener('message',e=>{if(e.source==parent&&e.data=='cnp:hello')inLobby=true});$('bLobby').onclick=()=>{if(inLobby)parent.postMessage('cnp:lobby','*');else if(window.claude||/claude/.test(location.hostname))tell('This takes you to the casino lobby once the game is added to it.');else location.href='../index.html'};
addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend();else ac?.resume()});addEventListener('cnp:fx',()=>{if(ac)out.gain.value=.9*vol()});

Promise.all([...need.map(n=>new Promise((ok,no)=>{const i=I['_'+n]=new Image;i.onload=()=>{I[n]=i;ok()};i.onerror=()=>no(Error(n));i.src='art/'+n+'.webp'})),...['40px "Lilita One"','40px "Sedgwick Ave Display"'].map(f=>document.fonts.load(f).catch(()=>{}))]).then(()=>{fit();sprites();paint();tell(TIP);$('load').remove();$('stage').classList.add('ready');draw()}).catch(e=>{$('load').textContent='A picture is missing: art/'+e.message+'.webp'});
window.BF={M,Slots,get busy(){return busy},get waiting(){return press?$('spin').textContent:''},set pose(p){pose(p)}};
}

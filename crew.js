// ======================================================================
//  THE CREW: one code for the whole night. Whoever starts it, their
//  browser keeps the list of who's here, what they look like and where
//  they're sitting. The lobby does the rest.
// ======================================================================
window.CREW=(()=>{
const DOOR='cnpcrew-cnp-',SEATS=5,QUIET=15000,HOLD=45000; // five people, 15 seconds of silence means the connection is gone, and a spot is saved for 45
const wait=ms=>new Promise(r=>setTimeout(r,ms)),word=(s,n)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n),letters=s=>String(s??'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
const newCode=()=>Array.from({length:4},()=>[...'ABCDEFGHJKMNPQRSTUVWXYZ'][Math.random()*23|0]).join('');
const tok=(()=>{let t;try{t=sessionStorage.cnpcrew_tok||=Math.random().toString(36).slice(2)+Date.now().toString(36)}catch{t=Math.random().toString(36).slice(2)}return t})();
let C=null,me={name:'',look:null,at:'',table:'',lead:false};const on={change(){},news(){},over(){}};
const PLACES=['','blackjack','poker','roulette','slots'],spot=m=>({at:PLACES.includes(m?.at)?m.at:'',table:letters(m?.table),lead:!!m?.lead}); // anything a friend sends gets checked first
const send=(c,m)=>{try{c?.send(m)}catch{}};
// ----- the one who started it
const list=()=>[C.self,...C.pals].map(p=>({k:p.k,name:p.name,look:p.look,at:p.at,table:p.table,lead:p.lead,gone:!!p.away}));
function share(){if(!C?.host)return;C.members=list();for(const p of C.pals)if(!p.away)send(p.conn,{t:'crew',m:C.members,you:p.k});on.change()}
const tell=(text,skip)=>{for(const p of C.pals)if(p!=skip&&!p.away)send(p.conn,{t:'news',m:text});on.news(text)};
function lost(p,forGood){if(!C||!C.pals.includes(p))return;if(forGood){C.pals=C.pals.filter(q=>q!=p);tell(p.name+' went home.')}else if(!p.away)p.away=Date.now();p.conn=null;share()}
function greet(conn){let p=null;const c=C;
 conn.on('data',m=>{if(C!=c||!m)return;if(p){if(p.conn!=conn)return;p.heard=Date.now();if(m.t=='st'){Object.assign(p,spot(m));share()}else if(m.t=='look'){p.look=BRAIN.clean(m.l);share()}else if(m.t=='bye')lost(p,true);return}
  if(m.t!='hi')return;const t=word(m.tok,40);p=c.pals.find(q=>q.tok==t);
  if(p){const old=p.conn;p.conn=conn;p.away=0;if(old&&old!=conn)try{old.close()}catch{}}
  else{if(c.pals.length>=SEATS-1){send(conn,{t:'no',why:'That crew is full. Five people is the limit.'});setTimeout(()=>conn.close(),500);return}
   let n=word(m.name,12)||'Friend',i=2;const base=n;while([c.self,...c.pals].some(q=>q.name.toLowerCase()==n.toLowerCase()))n=base.slice(0,10)+' '+i++;
   p={k:'c'+ ++c.n,name:n,tok:t,conn};c.pals.push(p);tell(n+' showed up!',p)}
  p.look=BRAIN.clean(m.look);p.heard=Date.now();Object.assign(p,spot(m));share()});
 const bye=()=>{if(p&&p.conn==conn)lost(p)};conn.on('close',bye);conn.on('error',bye)}
const opened=(peer,ms=12000)=>new Promise(ok=>{const t=setTimeout(()=>ok('timeout'),ms);peer.on('open',()=>{clearTimeout(t);ok('')});peer.on('error',e=>{clearTimeout(t);ok(e.type||'error')})});
// a refresh shouldn't cost you your crew, so the code is remembered until this tab closes
const keep=(code,host)=>{try{code?sessionStorage.cnpcrew=JSON.stringify({code,host}):sessionStorage.removeItem('cnpcrew')}catch{}},kept=()=>{try{const k=JSON.parse(sessionStorage.cnpcrew);return letters(k.code).length==4?{code:letters(k.code),host:!!k.host}:null}catch{return null}};
async function start(again){if(C)return C.code;
 for(let i=0;i<(again?8:4);i++){if(again&&i)await wait(1500);const code=again||newCode(),peer=new Peer(DOOR+code,window.CASINO_PEER||{}),err=await opened(peer);if(err=='unavailable-id'){peer.destroy();continue}if(err){peer.destroy();throw Error(err)}
  keep(code,true);const c=C={code,peer,host:true,n:0,you:'c0',pals:[],members:[]};c.self={k:'c0',...me,name:me.name||'Host'};
  peer.on('connection',greet);peer.on('disconnected',()=>{if(C==c)setTimeout(()=>{try{peer.reconnect()}catch{}},1500)});
  c.beat=setInterval(()=>{const now=Date.now();for(const p of[...c.pals]){if(p.away){if(now-p.away>HOLD)lost(p,true)}else if(now-p.heard>QUIET){const x=p.conn;lost(p);try{x.close()}catch{}}else send(p.conn,{t:'p'})}},4000);share();return code}
 throw Error('busy')}
// ----- everybody else
function reach(code){return new Promise((ok,no)=>{const peer=new Peer(window.CASINO_PEER||{});let done=false;const fail=w=>{if(done)return;done=true;clearTimeout(t);peer.destroy();no(Error(w))},t=setTimeout(()=>fail('timeout'),15000);
 peer.on('error',e=>fail(e.type||'error'));peer.on('open',()=>{const conn=peer.connect(DOOR+code,{reliable:true,serialization:'json'});conn.on('open',()=>conn.send({t:'hi',tok,...me}));conn.on('close',()=>fail('closed'));
  conn.on('data',m=>{if(done)return;if(m?.t=='no')fail('no:'+word(m.why,80));else if(m?.t=='crew'){done=true;clearTimeout(t);ok({peer,conn,first:m})}})})})}
function take(m){C.you=String(m.you);C.members=(Array.isArray(m.m)?m.m:[]).slice(0,SEATS).map(p=>({k:String(p.k).replace(/\W/g,''),name:word(p.name,12)||'Friend',look:BRAIN.clean(p.look),gone:!!p.gone,...spot(p)}));on.change()}
function listen(c,{peer,conn,first}){c.peer=peer;c.conn=conn;c.heard=Date.now();c.lost=false;clearInterval(c.beat);
 conn.on('data',m=>{if(C!=c||c.conn!=conn||!m)return;c.heard=Date.now();if(m.t=='crew')take(m);else if(m.t=='news')on.news(word(m.m,80));else if(m.t=='p')send(conn,{t:'p'});else if(m.t=='end')over('Whoever started the crew went home.')});
 const drop=()=>{if(C==c&&c.conn==conn&&!c.lost)retry(c)};conn.on('close',drop);conn.on('error',drop);c.beat=setInterval(()=>{if(Date.now()-c.heard>QUIET)drop()},3000);take(first)}
async function retry(c){c.lost=true;clearInterval(c.beat);for(let i=0;i<5;i++){await wait(1500+i*1500);if(C!=c)return;try{c.peer.destroy()}catch{}try{const l=await reach(c.code);if(C!=c)return l.peer.destroy();listen(c,l);return}catch{}}if(C==c)over('Lost your crew. Whoever started it may have gone home.')}
async function join(code){if(C)leave();const l=await reach(code).catch(e=>{if(!/^(timeout|closed|network|server-error|disconnected)/.test(e.message))throw e;return reach(code)});const c=C={code,host:false,members:[]};keep(code,false);listen(c,l)}
function over(why){const c=C;if(!c)return;C=null;keep('');clearInterval(c.beat);setTimeout(()=>{try{c.peer.destroy()}catch{}},400);on.change();on.over(why)}
function leave(){const c=C;if(!c)return;if(c.host)for(const p of c.pals)send(p.conn,{t:'end'});else send(c.conn,{t:'bye'});over('')}
return{DOOR,on,start,join,leave,kept,forget:()=>keep(''),get code(){return C?.code||''},get host(){return!!C?.host},get members(){return C?.members||[]},get you(){return C?.you},
 // who you are and where you are. The lobby calls this whenever something changes
 set(o){const was=JSON.stringify(me);Object.assign(me,o);if(!C||JSON.stringify(me)==was)return;if(C.host){Object.assign(C.self,me,{name:C.pals.length?C.self.name:me.name||'Host'});share()}else{if(o.look)send(C.conn,{t:'look',l:me.look});send(C.conn,{t:'st',at:me.at,table:me.table,lead:me.lead})}}}})();

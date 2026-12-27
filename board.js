// ---------- the shared Top 10. Everybody's scores live in one free Firebase database, and every game and the lobby read from it.
// If it can't be reached, the list falls back to the scores saved in this browser, and new scores wait here until they can be sent
const BOARD=(()=>{
const HOME=window.BOARD_URL||'https://cnp-casino-default-rtdb.europe-west1.firebasedatabase.app'; // your database's address. This isn't a secret
const KEYS={blackjack:'brainjack_',poker:'holdmybrain_',roulette:'braindrain_',slots:'brainfart_'};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let gain=0;const up={}; // true once a list came from the database, false if it couldn't be reached
const tidy=s=>String(s??'').replace(/\s+/g,' ').trim().slice(0,14);
function best(rows){const m=new Map;for(const r of rows){const n=tidy(r?.n),v=Math.round(Number(r?.v)*100)/100;if(!n||!(v>0))continue;const k=n.toLowerCase(),o=m.get(k);if(!o||v>o.v)m.set(k,{n,v})}return[...m.values()].sort((a,b)=>b.v-a.v).slice(0,10)} // one spot each: your best run
const ask=(g,q,o)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),9000);return fetch(HOME+'/scores/'+g+'.json'+q,{...o,signal:c.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).finally(()=>clearTimeout(t))};
const waiting=()=>read('cnp_unsent',[]).filter(p=>KEYS[p.g]&&Date.now()-p.at<12096e5); // two weeks
let busy=null;const flush=()=>busy??=(async()=>{for(const p of waiting()){await ask(p.g,'',{method:'POST',body:JSON.stringify({n:p.n,v:p.v,t:{'.sv':'timestamp'}})});save('cnp_unsent',waiting().filter(q=>q.id!=p.id))}})().catch(()=>{}).finally(()=>{busy=null});
return{
 list:g=>up[g]===false?best(read(KEYS[g]+'scores',[])):best([...read('cnp_top_'+g,up[g]?[]:read(KEYS[g]+'scores',[])),...waiting().filter(p=>p.g==g)]),
 note:g=>up[g]===false?'Can’t reach the shared list right now. These scores are from this browser.':up[g]?'Everybody who plays the casino is on this list.':'Getting everybody’s scores…',
 async refresh(g){await flush();try{const d=await ask(g,'?orderBy=%22v%22&limitToLast=80');save('cnp_top_'+g,best(Object.values(d||{})));up[g]=true}catch{up[g]=false}},
 // puts a run on the board: here first, so it's never lost, then on the shared list. Gives back the name as it shows
 add(g,n,v){if(typeof PRIZE!='undefined')gain=PRIZE.earn(v);n=tidy(n);v=Math.round(v*100)/100;save(KEYS[g]+'scores',best([...read(KEYS[g]+'scores',[]),{n,v}]));save('cnp_unsent',[...waiting(),{id:Date.now()+'-'+Math.random(),g,n,v,at:Date.now()}].slice(-30));return n},
 // draws the list now with what's known, then again when the real one arrives
 show(g,draw){const won=gain;gain=0;draw();const L=document.getElementById('list');let p=document.getElementById('listNote');if(L&&!p){p=document.createElement('p');p.id='listNote';p.style.cssText='margin:8px 0 0;font-size:15px;opacity:.85';L.after(p)}const say=()=>{if(p){p.textContent=BOARD.note(g);if(won){const b=document.createElement('b');b.style.cssText='display:block;margin-bottom:5px;color:#ffc928;font-size:17px;opacity:1';b.textContent='+$'+won.toLocaleString('en-US')+' in your prize bank! Spend it on your brain.';p.prepend(b)}}};say();BOARD.refresh(g).then(()=>{draw();say()})}
}})();

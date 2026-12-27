// ---------- the music. One song per room. The lobby plays them all, and they carry on while you sit at a table.
// To swap a song: put the new mp3 in the music folder under the same name, then delete that song's from, to and long numbers
// here. It'll then repeat from start to finish. from and to are where it jumps back, in seconds, picked so the beat never trips
const MUSIC=(()=>{
const SONGS={ // db evens out the loudness between songs
 lobby:{from:25.496,to:168.5753,long:177.5,db:0},
 blackjack:{from:28.793,to:175.726,long:183.75,db:0},
 poker:{from:65.991,to:132.4546,long:140.02,db:-1},
 roulette:{from:53.034,to:130.9971,long:163.66,db:-.5},
 slots:{from:10.124,to:41.6004,long:48.33,db:1}};
const LOUD=.5; // how loud the music is with the slider all the way up. 1 is as loud as the mp3
const HOME=document.currentScript.src.replace(/music\.js.*/,''),VER=(document.currentScript.src.match(/\?.*/)||[''])[0],GAME=document.currentScript.dataset.game||'',KEYS=document.currentScript.dataset.keys||'';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let set={on:true,vol:.5,...read('cnp_music',{})},fxs={on:KEYS?read(KEYS+'sound',true):true,vol:1,...read('cnp_fx',{})},room='',want=false,tapped=false,cur=null,ac=null,run=0,inside=false;const left={},ready={};
const level=()=>set.on?set.vol*LOUD:0,gain=s=>10**(SONGS[s].db/20);

// on a website the song is loaded whole, so the repeat is exact. From a folder on your computer browsers won't allow that, so two players hand over to each other
async function whole(s){if(ready[s])return ready[s];const r=await fetch(HOME+'music/'+s+'.mp3'+VER);if(!r.ok)throw Error('missing');const b=await ac.decodeAudioData(await r.arrayBuffer());
 const o=SONGS[s],fits=o.long&&Math.abs(b.duration-o.long)<.5,a=fits?o.from:0,z=fits?o.to:b.duration;
 if(fits){const n=Math.round(b.sampleRate*.04),A=Math.round(a*b.sampleRate),Z=Math.round(z*b.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++){const w=i/n;d[Z-n+i]=d[Z-n+i]*(1-w)+d[A-n+i]*w}}} // a tiny blend so the join can't click
 for(const k in ready)delete ready[k];return ready[s]={b,a,z}}
function startWhole(s,p){const g=ac.createGain(),n=ac.createBufferSource(),at0=Math.min(left[s]||0,p.z-1);n.buffer=p.b;n.loop=true;n.loopStart=p.a;n.loopEnd=p.z;n.connect(g).connect(ac.destination);g.gain.value=0;n.start(0,at0);const t0=ac.currentTime;
 return{s,fade(v,t){const now=ac.currentTime;g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(g.gain.value,now);g.gain.linearRampToValueAtTime(v*gain(s),now+t)},where(){const t=at0+ac.currentTime-t0;return t<p.z?t:p.a+(t-p.a)%(p.z-p.a)},stop(){try{n.stop()}catch{}g.disconnect()},pause(){},play(){}}}
function startPair(s){const o=SONGS[s],url=HOME+'music/'+s+'.mp3',E=[new Audio(url),new Audio(url)];let i=0,vol=0,from=0,goal=0,t0=0,len=1,dead=false,held=false;const now=()=>performance.now()/1000,loop=()=>o.long&&Math.abs((E[0].duration||E[1].duration)-o.long)<.5?[o.from,o.to]:[0,(E[0].duration||E[1].duration||1e9)-.05];
 for(const e of E){e.preload='auto';e.volume=0}E[1].addEventListener('loadedmetadata',()=>{E[1].currentTime=loop()[0]},{once:true});E[0].currentTime=left[s]||0;E[0].play().catch(()=>{});
 const step=()=>{if(dead||held)return;const e=E[i],n=E[1-i],[a,z]=loop(),u=Math.min(1,(now()-t0)/len);vol=from+(goal-from)*u;e.volume=Math.max(0,Math.min(1,vol));if(e.currentTime>=z-.012){const over=e.currentTime-z;if(over>.03||Math.abs(n.currentTime-a)>.05)n.currentTime=a+Math.max(0,over);n.volume=e.volume;n.play().catch(()=>{});i=1-i;setTimeout(()=>{e.pause();e.currentTime=a},30)}},T=setInterval(step,8);
 return{s,fade(v,t){from=vol;goal=v*gain(s);t0=now();len=t},where:()=>E[i].currentTime,stop(){dead=true;clearInterval(T);for(const e of E){e.pause();e.removeAttribute('src');e.load()}},pause(){held=true;E[i].pause()},play(){held=false;E[i].play().catch(()=>{})}}}

async function sync(){ // make what's playing match the room, the switch and the slider
 if(!tapped||inside)return;const s=want&&set.on&&set.vol>0&&SONGS[room]?room:'';if(cur?.s==s){cur.fade(level(),.15);return}
 const id=++run;if(cur){const c=cur;cur=null;left[c.s]=c.where();c.fade(0,.7);setTimeout(()=>c.stop(),800)}if(!s)return;
 try{let c;if(location.protocol=='file:')c=startPair(s);else{ac??=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});if(ac.state=='suspended')ac.resume();let p;try{p=await whole(s)}catch(x){if(x.message=='missing')return;c=startPair(s)}if(id!=run)return c?.stop();c??=startWhole(s,p)}cur=c;c.fade(level(),1.4)}catch{}}
const tap=()=>{if(inside)return parent.postMessage('cnp:tap','*');if(ac?.state=='suspended'&&!document.hidden)ac.resume();if(!tapped){tapped=true;sync()}}; // browsers keep quiet until you click something
for(const t of['pointerup','keydown','touchend'])addEventListener(t,tap,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){ac?.suspend();cur?.pause()}else if(tapped){ac?.resume();cur?.play()}});
const change=o=>{Object.assign(set,o);save('cnp_music',set);if(inside)parent.postMessage({cnp:'music',on:set.on,vol:set.vol},'*');else sync()};

// sound effects: one setting for every game
const fx=()=>fxs.on?fxs.vol:0;let pa=null;const blip=()=>{const v=fx()*.07;if(v<.0003)return;try{pa??=new AudioContext();if(pa.state=='suspended')pa.resume();const o=pa.createOscillator(),g=pa.createGain(),t=pa.currentTime;o.type='triangle';o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(1320,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(pa.destination);o.start(t);o.stop(t+.17)}catch{}};
const changeFx=(o,play)=>{Object.assign(fxs,o);save('cnp_fx',fxs);dispatchEvent(new Event('cnp:fx'));if(play)blip()};

// ---------- the Sound menu
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path class="w" d="M16.500 8.500q3 3.500 0 7M19 5.500q5.500 6.500 0 13"/><path class="m" d="m17 9 5 6M22 9l-5 6"/></g></svg>';
const css=document.createElement('style');css.textContent=`.mBtn{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;white-space:nowrap}.mBtn svg{width:1.35em;height:1.35em;flex:none}.mBtn .m,.mBtn.off .w{display:none}.mBtn.off .m{display:inline}@media(max-width:899px){.mBtn b{display:none}}.mBtn b{font:inherit}
#mPanel{position:fixed;inset:auto;margin:0;width:min(310px,94vw);padding:15px 17px 17px;border:3px solid #000;border-radius:18px;background:linear-gradient(#4a1440,#1d0720);color:#fff;box-shadow:0 0 0 2.5px var(--gold),0 14px 40px #000}#mPanel h2{margin:0 0 10px;font:400 26px/1 var(--fat,"Lilita One",Impact,sans-serif);color:var(--gold)}#mPanel div{display:flex;align-items:center;justify-content:space-between;gap:12px}#mPanel section+section{margin-top:12px;padding-top:12px;border-top:2px solid #ffffff22}#mPanel span{font:400 20px/1.1 var(--fat,"Lilita One",Impact,sans-serif)!important;color:#fff}#mPanel button{min-width:74px;min-height:42px;padding:4px 14px;font:400 18px var(--fat,"Lilita One",Impact,sans-serif);border:3px solid #000;border-radius:13px;background:#fff2;color:#fff;box-shadow:0 3px 0 #000}#mPanel button[aria-pressed=true]{background:var(--gold);color:#1a0716}#mPanel input{display:block;width:100%;height:34px;min-height:0;margin:5px 0 0;padding:0;border:0;background:none;box-shadow:none;accent-color:var(--gold);cursor:pointer}#mPanel input:disabled{opacity:.35}`;
function wire(btn){document.head.append(css);const P=document.createElement('div');P.id='mPanel';P.setAttribute('popover','auto');const row=(n,b,v)=>`<section><div><span>${n}</span><button type="button" id="${b}" aria-label="${n}"></button></div><input type="range" id="${v}" min="5" max="100" step="5" aria-label="${n} volume"></section>`;P.innerHTML='<h2>Sound</h2>'+row('Music','mOn','mVol')+row('Sound effects','mFx','mFv');document.body.append(P);btn.classList.add('mBtn');btn.innerHTML=ICON+'<b>Sound</b>';btn.setAttribute('aria-label','Sound');btn.removeAttribute('aria-pressed');
 const q=i=>P.querySelector(i),one=(b,v,o)=>{q(b).textContent=o.on?'On':'Off';q(b).setAttribute('aria-pressed',o.on);q(v).value=o.vol*100;q(v).disabled=!o.on};
 const show=()=>{one('#mOn','#mVol',set);one('#mFx','#mFv',fxs);btn.classList.toggle('off',!set.on&&!fxs.on)};
 let was=false;btn.addEventListener('pointerdown',()=>{was=P.matches(':popover-open')});
 btn.onclick=()=>{if(was||P.matches(':popover-open')){was=false;if(P.matches(':popover-open'))P.hidePopover();return}Object.assign(set,read('cnp_music',{}));Object.assign(fxs,read('cnp_fx',{}));show();P.showPopover();const r=btn.getBoundingClientRect(),w=P.offsetWidth;P.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';P.style.top=Math.max(8,Math.min(innerHeight-P.offsetHeight-8,r.bottom+10))+'px'};
 q('#mOn').onclick=()=>{change({on:!set.on});show()};q('#mVol').oninput=e=>change({vol:e.target.value/100});q('#mFx').onclick=()=>{changeFx({on:!fxs.on},true);show()};q('#mFv').oninput=e=>changeFx({vol:e.target.value/100});q('#mFv').onchange=blip;
 addEventListener('storage',()=>{Object.assign(fxs,read('cnp_fx',{}));dispatchEvent(new Event('cnp:fx'));show()});addEventListener('pageshow',show);show()}

addEventListener('message',e=>{if(GAME){if(e.source==parent&&parent!=window&&e.data=='cnp:hello'){inside=true;run++;cur?.stop();cur=null}}else if(e.source!=window&&e.source&&[...document.querySelectorAll('iframe')].some(f=>f.contentWindow==e.source)){if(e.data=='cnp:tap')tap();else if(e.data?.cnp=='music')change({on:!!e.data.on,vol:Math.max(.05,Math.min(1,+e.data.vol||.5))})}});
return{fx,ding:blip,room(r){room=r;want=true;sync()},wire,get now(){return{room,on:set.on,vol:set.vol,playing:cur?.s||'',at:cur?.where(),inside,tapped}}}})();
if(document.currentScript.dataset.game){const s=document.currentScript;window.MUSIC=MUSIC;MUSIC.wire(document.getElementById('bSound'));
 // sitting at a table without the lobby around it, like from a friend's link: the table plays its own song
 MUSIC.room(s.dataset.game)}

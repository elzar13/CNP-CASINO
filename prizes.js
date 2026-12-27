// ---------- the prizes. Cash out over $1,000 and the extra turns into prize money, which buys the good stuff for your brain.
// Anything not on this list is free. Change a price here and it changes everywhere
const PRIZE=(()=>{
const START=1000,PRICE={
 c:{zombie:500,sunset:1000,candy:1000,toxic:2500,galaxy:5000,chrome:10000,goldbar:25000,npink:2500,norange:2500,nyellow:2500,ngreen:2500,nblue:2500,npurple:2500,ice:2500,vapor:5000,fire:5000,lava:5000,rainbow:10000,ruby:10000,emerald:10000,rosegold:10000},
 hair:{mullet:250,mohawk:500,comb:250,space:500,fire:5000},
 hat:{rain:250,cat:500,bunny:500,headphones:500,helmet:500,viking:2500,tiara:5000,crown:10000,dealer:500,horns:1000,pirate:1000,tophat:2500,wizard:2500,halo:5000},
 face:{hearts:250,cateye:250,visor:500,threed:250,patch:500,goggles:500,stars:500,monocle:1000,pixel:1000,iced:10000},
 beard:{fuman:250,braidb:500,wizard:1000},
 ink:{tribal:500,mandala:1000,face:1000,japanese:2500,neon:5000,web:500,cosmos:500,tiger:500,flames:1000,cards:1000,skulls:2500},
 body:{silk:500,varsity:500,puffer:1000,leather:1000,dress:1000,suit:2500,viking:5000,princess:5000,queen:10000,jersey:500,vest:500,trench:1000,corset:1000,flapper:2500,fur:5000,space:10000,armor:10000},
 neck:{pearls:1000,drops:1000,chain:2500,spiked:250,dogtags:500,medal:1000,iced:10000},
 hold:{maracas:250,rod:250,cigar:500,pillow:500,mic:1000,axe:2500,rose:250,martini:500,dice:500,cards:1000,cane:2500,cash:2500,sword:5000}};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};let kept=null;const shown=[];
const base=(k,n)=>PRICE[k]&&Object.hasOwn(PRICE[k],n)?PRICE[k][n]:0;
function get(){let p=read('cnp_prizes',kept);if(!p||!Array.isArray(p.own)){const l=read('cnp_look',{})||{};p={cash:0,own:Object.keys(PRICE).filter(k=>base(k,l[k])).map(k=>k+':'+l[k])};put(p)}return p} // whatever you had on before there was a shop is yours to keep
function put(p){kept=p;try{localStorage.setItem('cnp_prizes',JSON.stringify(p))}catch{}for(const f of shown)f()}
return{START,base,watch:f=>shown.push(f),cash:()=>Math.max(0,Math.floor(get().cash)||0),
 price:(k,n)=>base(k,n)&&!get().own.includes(k+':'+n)?base(k,n):0, // what it still costs you: 0 if it's free or already yours
 earn(v){const g=Math.max(0,Math.floor(v-START));if(g){const p=get();p.cash=(+p.cash||0)+g;put(p)}return g},
 buy(L){const p=get(),N=L.filter(([k,n])=>base(k,n)&&!p.own.includes(k+':'+n)),t=N.reduce((a,[k,n])=>a+base(k,n),0);if(t>p.cash)return false;p.cash-=t;p.own.push(...N.map(([k,n])=>k+':'+n));put(p);return true}}
})();

// ---------- your prize bank, always on screen: in the lobby's corner, and along the top of every game. Press it to go shopping
{const css=document.createElement('style');css.textContent=`#bankPill#bankPill{display:inline-flex;align-items:center;gap:7px;flex:none;width:auto;min-width:0;min-height:0;margin:0;padding:5px 14px 6px 8px;border:0;border-radius:99px;background:linear-gradient(#3a2606,#1a0f02);color:#ffd76a;box-shadow:0 0 0 2px #ffc928,0 3px 9px #0009;font:400 18px/1.1 "Lilita One",Impact,sans-serif;white-space:nowrap;cursor:pointer;text-shadow:none}#bankPill span{color:#fff;font-size:.8em}#bankPill svg{width:1.45em;height:1.45em;flex:none}#bankPill#bankPill:hover{filter:brightness(1.2)}#bankPill.up{animation:bankup .5s 3}@keyframes bankup{50%{box-shadow:0 0 0 4px #fff3a0,0 0 26px 6px #ffc928;scale:1.07}}
#bankPill.lob#bankPill{position:absolute;z-index:4;left:14px;top:14px;min-height:46px;font-size:20px;padding-right:17px}@media(max-width:899px){#bankPill.lob#bankPill{left:8px;top:8px;min-height:36px;font-size:16px;padding:3px 11px 4px 6px}#bankPill.lob span{display:none}}@media(max-height:539px) and (max-width:600px){#bankPill.lob#bankPill{top:calc((100vw - 66px)/4.6 + 16px);min-height:30px}}
@media(max-width:1179px){#bankPill:not(.lob)#bankPill{background:none;padding:3px 8px 4px;font-size:15px;min-height:30px;box-shadow:none}}
#bankBar{display:contents}#bankCash#bankCash{flex:none;width:auto;min-width:0;min-height:40px;margin:0;padding:5px 15px 6px;border:0;border-radius:99px;background:linear-gradient(#8cf05a,#2f9e2a);color:#062b05;box-shadow:0 0 0 2px #0b3a08,0 3px 9px #0009;font:400 17px/1.1 "Lilita One",Impact,sans-serif;white-space:nowrap;cursor:pointer;text-shadow:none}#bankCash#bankCash.no{background:#4a4150;color:#cfc6d6;box-shadow:0 0 0 2px #0006}#bankCash#bankCash:hover{filter:brightness(1.12)}.net #bankCash#bankCash{display:none}
@media(max-width:1179px){#bankBar{display:flex;align-items:center;justify-content:center;gap:12px;padding:4px 8px;flex:none;position:relative;z-index:5;background:linear-gradient(#3a2606,#1a0f02);box-shadow:inset 0 -2px 0 #ffc92866}#bankCash#bankCash{min-height:30px;padding:3px 14px 4px;font-size:15px}}
#dWhy{text-align:center}#dWhy p{font-size:19px;margin:0 0 14px}#cashGain{display:block;margin-top:8px}@media(prefers-reduced-motion:reduce){#bankPill.up{animation:none}}`;
 const go=()=>{const lob=document.getElementById('bTune'),h=document.querySelector('body>header');if(!lob&&!h)return;document.head.append(css);const b=document.createElement('button');b.id='bankPill';b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#000"/><circle cx="12" cy="12" r="9" fill="#ffc928"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#9a5a08" stroke-width="1.500"/><path d="M12 6.500C14.500 9.500 17 10.500 16 13C15.300 14.500 13.500 14 12.800 13.200Q13 15 14 16H10Q11 15 11.200 13.200C10.500 14 8.700 14.500 8 13C7 10.500 9.500 9.500 12 6.500Z" fill="#7a3d00"/></svg><span>Prize bank</span><b style="font-weight:400"></b>';
  const n=b.querySelector('b');let v=PRIZE.cash(),run=0;const put=x=>{n.textContent='$'+Math.round(x).toLocaleString('en-US')};put(v);b.setAttribute('aria-label','Prize bank. Press to dress your brain');b.title='Cash out over $1,000 at any game to fill it. Press to dress your brain';
  const draw=()=>{const to=PRIZE.cash();if(to==v)return;const from=v,t0=performance.now(),id=++run;v=to;if(to>from){b.classList.remove('up');void b.offsetWidth;b.classList.add('up')}const f=()=>{if(id!=run)return;const k=Math.min(1,(performance.now()-t0)/900);put(from+(to-from)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};document.hidden?put(to):f()};
  PRIZE.watch(draw);addEventListener('storage',draw);addEventListener('pageshow',draw);addEventListener('focus',draw);
  b.onclick=()=>(document.getElementById('self')||document.getElementById('bMe'))?.click();
  if(lob){b.className='lob';lob.after(b)}else{const bar=document.createElement('div'),c=document.createElement('button');bar.id='bankBar';c.id='bankCash';c.type='button';c.textContent='Cash out';bar.append(b,c);
   // cashing out: always the same button in the same spot. It goes grey in the middle of a hand, and tells you why if you press it anyway
   const usd=x=>'$'+Math.floor(x).toLocaleString('en-US'),tint=()=>{const s=window.CASHOUT?.now();c.classList.toggle('no',!s?.ok);c.title=!s?'':s.ok?'Take your '+usd(s.v)+' and start a new run':s.why};setInterval(()=>document.hidden||tint(),400);setTimeout(tint);
   c.onclick=()=>{const s=window.CASHOUT?.now();if(!s||document.querySelector('dialog[open]'))return;if(s.ok){const g=Math.floor(s.v-PRIZE.START),e=document.getElementById('cashGain');if(e)e.textContent=g>0?usd(g)+' goes in your prize bank.':'You’re not over $1,000, so nothing goes in your prize bank.';return CASHOUT.open()}
    let d=document.getElementById('dWhy');if(!d){d=document.createElement('dialog');d.id='dWhy';d.innerHTML='<p></p><button type="button" class="go gold">OK</button>';d.querySelector('button').onclick=()=>d.close();document.body.append(d)}d.querySelector('p').textContent=s.why;d.showModal()};
   const wide=matchMedia('(min-width:1180px)'),place=()=>{wide.matches?h.querySelector('h1').after(bar):h.after(bar)};place();wide.addEventListener('change',place)}};
 document.readyState=='loading'?addEventListener('DOMContentLoaded',go):go()}

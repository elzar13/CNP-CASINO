// ======================================================================
//  The chat box at friends tables. Blackjack, poker and roulette all use
//  this one file. On a big screen it sits in the bottom right corner. On a
//  phone the messages are behind the Talk button, which counts new ones.
// ======================================================================
{
const KEEP=20, NOTICE=6000; // how many messages it remembers, and how long a notice stays up (6000 is 6 seconds)

const $=i=>document.getElementById(i),css=document.createElement('style');css.textContent=`
#talk{display:none;position:fixed;z-index:13;right:12px;bottom:12px;width:min(340px,50vw - 344px);height:min(270px,30vh);flex-direction:column;border-radius:14px;background:#120616f2;box-shadow:0 0 0 2px #c9851f,0 0 0 4px #000,0 10px 24px #000a;overflow:hidden}
.net #talk{display:flex}@media(max-width:1179px),(max-height:619px){.net #talk{display:none}}
.tlog{list-style:none;margin:0;padding:8px 12px;overflow-y:auto;overscroll-behavior:contain;font:700 15px/1.3 Nunito,system-ui,sans-serif;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}
#talk .tlog{flex:1;color:#fff;scrollbar-width:thin;scrollbar-color:#c9851f transparent}.tlog li{display:block!important;padding:2px 0;margin:0;background:none!important}.tlog li>*{display:inline!important}
.tlog b{font:400 1em/1.3 "Lilita One",sans-serif;margin-right:6px}#talk .tlog b{color:var(--c)}.tlog .n{font-style:normal;color:#ffc928}.tlog .e{opacity:.7}
#talk form{display:flex;gap:6px;padding:7px;border-top:2px solid #000;background:#0006}#talk input{flex:1;min-width:0;height:36px;padding:2px 10px;border:2px solid #000;border-radius:9px;background:#fff;color:#000;font:700 15px Nunito,system-ui,sans-serif}#talk button{min-height:36px;height:36px;padding:2px 13px;font-size:15px;box-shadow:none;border-radius:9px;border-width:2px}
#dChat .tlog{max-height:32dvh;padding:8px 12px;margin:0 0 12px;border-radius:12px;background:#0003;box-shadow:inset 0 0 0 1.5px #c9851f88}#dChat .tlog .n{color:inherit;opacity:.8}
#bChat{position:relative}#bChat[data-n]::after{content:attr(data-n);position:absolute;right:-7px;top:-7px;min-width:21px;height:21px;padding:0 5px;border-radius:11px;background:#ff2f6d;color:#fff;font:400 13px/21px "Lilita One",sans-serif;text-align:center}
#notice{position:fixed;inset:auto;left:50%;top:86px;translate:-50% 0;margin:0;max-width:92vw;padding:11px 22px 12px;border:3px solid #000;border-radius:16px;background:#ffc928;color:#1a0716;font:400 22px/1.2 "Lilita One",sans-serif;text-align:center;box-shadow:0 0 0 2px #fff6,0 10px 26px #000b;pointer-events:none}
@media(max-width:480px){#notice{font-size:18px;top:70px;padding:8px 15px}}
@media(prefers-reduced-motion:no-preference){#notice:popover-open{animation:notice .35s cubic-bezier(.2,1.5,.5,1)}}@keyframes notice{from{translate:-50% -30px;opacity:0}}`;
document.head.append(css);

const box=document.createElement('section');box.id='talk';box.setAttribute('aria-label','Table talk');
box.innerHTML='<ol class="tlog" role="log" tabindex="0" aria-label="Messages"></ol><form><input maxlength="80" autocomplete="off" aria-label="Message" placeholder="Say something"><button class="go">Send</button></form>';
const note=document.createElement('div');note.id='notice';note.setAttribute('role','status');if('popover' in note)note.popover='manual';else note.hidden=true;
document.body.append(box,note);
{const l=document.createElement('ol');l.className='tlog';$('quick').before(l)}

let log=[],unread=0,send=null,off;const input=box.querySelector('input'),big=()=>getComputedStyle(box).display!='none';
function paint(){for(const l of document.querySelectorAll('.tlog')){l.textContent='';
  if(!log.length){const e=document.createElement('li');e.className='e';e.textContent='Nobody’s said anything yet.';l.append(e)}
  for(const m of log){const e=document.createElement('li');if(m.who){const b=document.createElement('b');b.textContent=m.who+':';b.style.setProperty('--c',m.color);const s=document.createElement('span');s.textContent=m.text;e.append(b,s)}else{const s=document.createElement('span');s.className='n';s.textContent=m.text;e.append(s)}l.append(e)}
  l.scrollTop=l.scrollHeight}
 if(unread&&!big())$('bChat').dataset.n=unread;else delete $('bChat').dataset.n}
function put(m){log.push(m);log=log.slice(-KEEP);paint()}

window.TALK={
 open(f){send=f;log=[];unread=0;paint()},
 close(){send=null;log=[];unread=0;input.value='';paint()},
 add(who,color,text,mine){if(!mine&&!$('dChat').open)unread++;put({who,color,text})},
 read(){unread=0;paint()},
 big, // is the box on the screen? Then your own words don't need a bubble on the table as well
 // somebody sat down or left: a notice at the top, over any open window, and a line in the chat
 news(text){put({text});note.textContent=text;clearTimeout(off);if(note.popover){if(note.matches(':popover-open'))note.hidePopover();note.showPopover()}else note.hidden=false;off=setTimeout(()=>note.popover?note.hidePopover():note.hidden=true,NOTICE)}};

// ---------- the crew. The lobby keeps the crew and its code; a table only has to say when it opens or closes
{const Q=new URLSearchParams(location.search),up=m=>{if(parent!=window)parent.postMessage(m,'*')};
TALK.crew=(Q.get('crew')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);TALK.quiet=false; // quiet: the table opens without its own friends window popping up
TALK.table=(code,lead)=>up({cnp:'table',code:code||'',lead:!!lead});
TALK.home=why=>up({cnp:'home',why:why||''});
TALK.link=()=>new URL('../index.html?crew='+TALK.crew,location.href.split(/[?#]/)[0]).href;
let inLobby=false;TALK.hub=()=>inLobby;
// o: free() is true between hands, busy says what to finish first, sit() opens the table, net() is true once you're sitting at one
TALK.setup=o=>{let w=0;const open=()=>{clearInterval(w);if(o.net())return;const go=async()=>{clearInterval(w);TALK.quiet=true;try{await o.sit()}finally{TALK.quiet=false}if(!o.net()&&TALK.crew)o.fail()};
  if(o.free())return go();TALK.news(o.busy);w=setInterval(()=>{if(o.net()||!TALK.crew)return clearInterval(w);if(o.free()&&!document.querySelector('dialog[open]'))go()},300)};
 addEventListener('message',e=>{if(e.source!=parent)return;const d=e.data;if(d=='cnp:hello'){inLobby=true;if(Q.get('open')&&TALK.crew){Q.delete('open');open()}}else if(d=='cnp:newlook')o.look();else if(d?.cnp=='crew'){TALK.crew=String(d.code||'').slice(0,4);if(d.open)open()}});
 // Invite and Play with friends both open the crew window when the lobby is around this game
 return()=>{if(!inLobby||(o.net()&&!TALK.crew))return false;up('cnp:invite');return true}}}

box.querySelector('form').onsubmit=e=>{e.preventDefault();const t=input.value.trim();if(t&&send){send(t);input.value=''}};
input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')input.blur()}); // so typing an F doesn't fold your hand
}

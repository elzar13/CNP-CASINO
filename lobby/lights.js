// The room's light show. The room was rendered once per lighting circuit, and this adds the circuits back together
// with the brightness of each one changing over time, so walls, carpet and gold trim react to the lights.
// If the browser has no graphics card to use, a short loop is drawn once and replayed instead (see LITE), so the processor can rest.
// Everything you may want to tune is in MOOD. If the browser can't do it, the still picture stays up instead.
{const MOOD={speed:1,chase:1,neon:1,sunburst:1,slots:1,spotlights:1,mirrorball:1};
const box=document.getElementById('lobby'),cv=document.getElementById('glow'),calm=matchMedia('(prefers-reduced-motion:reduce)'),tall=matchMedia('(max-aspect-ratio:4/5)');
const NAMES=['amb','neon','burst','slots','bulbs','chand','mask','map','games'];
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D amb,neon,burst,slots,bulbs,chand,mask,map,games;uniform vec4 PS[28];uniform float N;uniform float t,A;uniform vec2 C;uniform float R;uniform float Mc,Mn,Mb,Ms,Mp,Mm;
vec3 L(sampler2D s){vec3 x=pow(texture2D(s,v).rgb,vec3(2.2));return x/(1.-min(x,vec3(.985)));}
float h(float n){return fract(sin(n*91.345)*47453.5);}
vec3 tone(vec3 x){float l=max(max(x.r,x.g),max(x.b,1e-5));float n=1.-exp(-l*1.25),w=clamp((l-1.6)/7.,0.,.75);vec3 y=(x/l*(1.-w)+w)*n;return mix(1.055*pow(max(y,vec3(1e-5)),vec3(1./2.4))-.055,y*12.92,step(y,vec3(.0031308)));}
// one slot machine screen: id says which game, s is the spot on the glass
vec3 pix(vec2 p){return pow(texture2D(games,p/vec2(512.,976.)).rgb,vec3(2.2));}
vec3 reel(float id,float col,vec2 n,vec2 w,float y){float row=floor(y),k=floor(h(mod(row,997.)*.371+col*13.7+id*29.3)*8.);vec2 p=vec2(fract(w.x*n.x),fract(y))-.5;float a=1.642*n.y/n.x;if(a>1.)p.x*=a;else p.y/=a;p*=1.12;
 return max(abs(p.x),abs(p.y))<.48?pix(vec2((k+p.x+.5)*64.,896.+(p.y+.5)*64.)):vec3(1.,.96,.87);}
vec3 screen(float id,vec2 s,float win){if(win>.5)id=14.;vec3 cf=floor(texture2D(games,vec2((id*16.+8.)/512.,968./976.)).rgb*255./40.+.5);vec2 o=vec2(mod(id,4.),floor(id/4.))*128.,u=s;
 float P=5.+4.*h(id+.3),z=t/P+h(id+9.),n=floor(z),f=fract(z)*P;
 if(cf.x>.5){vec3 k=pix(o+clamp(u,.01,.99)*128.);vec2 w=(s-vec2(.07,.305))/vec2(.86,.523);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float col=floor(w.x*cf.x),e=clamp(f/(1.1+.42*col),0.,1.),v=1.-e,y=w.y*cf.y-(n+1.-v*v*v)*24.;
   k=(reel(id,col,cf.xy,w,y)+reel(id,col,cf.xy,w,y+.5*v*v)+reel(id,col,cf.xy,w,y-.5*v*v))/3.;float x=fract(w.x*cf.x);k*=(.5+.5*smoothstep(0.,.05,min(x,1.-x)))*(.5+.5*sin(3.1416*w.y));
   if(e>=1.&&h(n+id*3.)>.55&&floor(w.y*cf.y)==floor(cf.y*.5))k*=1.25+.55*sin(t*9.);}return k;}
 if(cf.z>.5&&cf.z<1.5){vec2 g=clamp(u,.01,.99)*128.;return mix(pix(vec2(384.,0.)+g),pix(vec2(256.,384.)+g),smoothstep(-.3,.3,sin(t*4.)))*(1.1+.35*sin(t*8.));}
 if(cf.z>1.5&&cf.z<2.5){vec2 d=s-vec2(.5,.547);if(length(d)<.385&&!(s.y<.26&&abs(d.x)<.1)){float e=1.-pow(1.-f/P,3.),a=(n*2.3+e*(14.+3.*h(n)));d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;u=d+vec2(.5,.547);}}
 else if(cf.z>2.5&&cf.z<3.5){vec2 d=(s-vec2(.5,.547)),g=vec2(.13*sin(t*.9)+.04*sin(t*2.3),.05*cos(t*.7));if(length(d/vec2(.42,.265))<1.){if(length(d-g)<.22)u=s-g;else if(length(d)<.24)return vec3(1.);}}
 else if(cf.z<.5&&s.y>.27)u=clamp(vec2(.5)+(s-.5)*vec2(1.,1.)+vec2(.012*sin(t*1.9+id),.025*sin(t*2.6+id*2.)),vec2(.01,.25),vec2(.99));
 return pix(o+clamp(u,.01,.99)*128.);}
void main(){vec2 q=vec2((v.x-.5)*A,v.y-.5);
 // bulbs: three circuits. They chase for a while, then breathe in waves, then chase again
 float m=smoothstep(-.25,.25,sin(t*.42));vec3 ph=vec3(0.,1.,2.)/3.;
 vec3 run=.22+1.55*smoothstep(-.35,.75,cos(6.2832*(ph-t*.62)));float wave=1.+.62*sin(abs(q.x)*7.-t*2.3);
 vec3 W=mix(vec3(1.),mix(vec3(wave),run,m),Mc);vec3 k=texture2D(mask,v).rgb;k*=k;float s=k.r+k.g+k.b,mean=(W.r+W.g+W.b)/3.;
 vec3 c=L(bulbs)*(dot(k,W)+.03*mean)/(s+.03);
 // neon columns: light climbs the tubes
 c+=L(neon)*(1.+Mn*(.62*sin(v.y*34.+t*2.7)+.18*sin(t*.9)));
 // the sunburst turns and pulses outward; its spill on the carpet follows
 vec2 d=vec2((v.x-C.x)*A,v.y-C.y);float r=length(d),a=atan(d.y,d.x),in_=1.-smoothstep(R,R*1.25,r);
 float ray=.55+.75*smoothstep(-.4,.8,cos(a*5.-t*1.5))+.3*sin(r/R*9.-t*3.6);
 c+=L(burst)*mix(1.,mix(1.+.2*sin(t*1.5),ray,in_),Mb);
 // slot machines: every one on its own rhythm, and now and then somebody hits a jackpot
 float sl=.9+.2*sin(t*1.7+q.x*19.)+.16*sin(t*1.1-q.x*31.+2.)+.08*sin(v.y*60.-t*3.);
 float n=floor(t/6.5),f=fract(t/6.5)*6.5,pick=floor(h(n+.7)*N);vec4 W0=vec4(0.);for(int i=0;i<28;i++)if(float(i)==pick)W0=PS[i];
 float on=smoothstep(.2,.5,f)*(1.-smoothstep(3.6,4.2,f)),J=on*exp(-dot((v-W0.xy)*vec2(A,1.)*7.,(v-W0.xy)*vec2(A,1.)*7.));
 sl+=J*(1.+.7*sin(t*8.));vec3 rest=c;c+=L(slots)*mix(1.,max(sl,.1),Ms);
 vec3 mp=texture2D(map,v).rgb;float b8=floor(mp.b*255.+.5),gid=floor(b8/8.)-1.,cov=(b8-(gid+1.)*8.)/7.;
 float glass=0.;vec3 scr=vec3(0.);if(gid>-.5){glass=cov;scr=screen(gid,vec2(mp.r,1.-mp.g),on>.5&&abs(gid-W0.z)<.5?1.:0.)*2.2;}
 // chandeliers glitter
 c+=L(chand)*(1.+.16*sin(v.x*700.+t*2.1)*sin(v.y*620.-t*1.7)+.08*sin(t*.8+q.x*3.));
 // coloured spotlights and mirror ball dots drift over the room itself
 vec3 b=L(amb);vec2 p1=vec2(A*.36*sin(t*.31),.16*sin(t*.47)+.1),p2=vec2(A*.38*sin(t*.27+2.4),.17*cos(t*.39)+.08);
 float e1=exp(-dot((q-p1)*vec2(5.,7.),(q-p1)*vec2(5.,7.))),e2=exp(-dot((q-p2)*vec2(5.,7.),(q-p2)*vec2(5.,7.)));
 vec3 lit=vec3(.93)+Mp*(e1*vec3(1.5,.35,1.1)+e2*vec3(.25,1.1,1.25));
 float g=t*.045;vec2 u=q*9.*(1.+.35*q.y);u+=vec2(g*9.,.6*sin(floor(u.y)*1.7));vec2 id=floor(u),w=fract(u)-.5;float dot_=smoothstep(.17,.07,length(w-.22*vec2(h(id.x+id.y*7.)-.5,h(id.y+id.x*3.)-.5)))*step(.42,h(id.x*3.1+id.y*5.7));
 lit+=Mm*dot_*(.55+.45*sin(t*1.3+h(id.x+id.y)*6.28))*vec3(1.1,.95,1.25);
 c+=b*lit;c=mix(c,scr+rest*.12+b*.1,glass);vec2 vg=(v-.5)*vec2(1.5,1.25);c=tone(c)*(1.-.5*pow(clamp(length(vg)-.3,0.,1.),1.3));
 gl_FragColor=vec4(c+(h(v.x*431.+v.y*917.)-.5)/255.,1.);}`;
const LITE={frames:24,gap:1.6129*3/24,from:2,blend:5};let lite=false,film=[],show,timer=0,at=0;
let gl,U,kind='',tex=[],raf=0,last=0,slow=0,scale=1,step=33,T0=performance.now();
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
function setup(){const O={alpha:false,antialias:false};gl=cv.getContext('webgl',{...O,failIfMajorPerformanceCaveat:true});if(!gl){goLite();gl=cv.getContext('webgl',O)}if(!gl||gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<9)return false;gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 const P=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return false}gl.attachShader(P,o)}
 gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return false;gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 U=n=>gl.getUniformLocation(P,n);NAMES.forEach((n,i)=>gl.uniform1i(U(n),i));for(const[n,k]of Object.entries({Mc:'chase',Mn:'neon',Mb:'sunburst',Ms:'slots',Mp:'spotlights',Mm:'mirrorball'}))gl.uniform1f(U(n),MOOD[k]);const t=U('t');U.t=t;return true}
async function load(){const k=tall.matches?'tall':'wide';if(k==kind)return;kind=k;cv.classList.remove('on');
 if(!window.ROOM?.[k])await script('lobby/lights-'+k+'.js');const D=window.ROOM[k],I=await Promise.all(NAMES.map(n=>pic(D[n])));if(kind!=k)return;if(!gl&&!setup())throw 0;
 const F=i=>NAMES[i]=='map'?gl.NEAREST:gl.LINEAR;I.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);tex[i]&&gl.deleteTexture(tex[i]);gl.bindTexture(gl.TEXTURE_2D,tex[i]=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,F(i)],[gl.TEXTURE_MAG_FILTER,F(i)]])gl.texParameteri(gl.TEXTURE_2D,a,b)});
 load.w=I[0].width;load.h=I[0].height;gl.uniform1f(U('A'),load.w/load.h);gl.uniform2f(U('C'),D.sun[0],D.sun[1]);gl.uniform1f(U('R'),D.sun[2]);gl.uniform4fv(U('PS'),new Float32Array(112).map((_,i)=>D.at[i>>2]?.[i&3]??0));gl.uniform1f(U('N'),D.at.length);size();if(!lite&&faked())goLite();if(lite)return record(k);size();draw(performance.now());cv.classList.add('on');go()}
function size(){cv.width=Math.round(load.w*scale);cv.height=Math.round(load.h*scale);gl.viewport(0,0,cv.width,cv.height)}
function draw(now){gl.uniform1f(U.t,(now-T0)/1000*MOOD.speed%3600);gl.drawArrays(gl.TRIANGLES,0,3)}
// --- the light version ---
function faked(){ // is the processor pretending to be a graphics card? Ask, and if the browser won't say, time a few frames
 let n='';try{const x=gl.getExtension('WEBGL_debug_renderer_info');n=gl.getParameter(gl.RENDERER)+' '+(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'')}catch{}
 if(/swiftshader|llvmpipe|softpipe|software|basic render|warp/i.test(n))return true;if(!matchMedia('(pointer:fine)').matches)return false;
 const px=new Uint8Array(4),T=[];for(let i=0;i<5;i++){const a=performance.now();gl.uniform1f(U.t,2+i);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);T.push(performance.now()-a)}
 return Math.min(...T)>18}
function goLite(){lite=true;document.documentElement.dataset.lights='lite';play()}
async function record(k){ // one frame at a time with a rest in between, so nothing freezes while it is made
 const N=LITE.frames,B=LITE.blend,F=[],shot=i=>{gl.uniform1f(U.t,LITE.from+i*LITE.gap);gl.drawArrays(gl.TRIANGLES,0,3)};scale=.85;size();show?.classList.remove('on');film=[];
 for(let i=0;i<N;i++){while(box.classList.contains('away')||document.hidden)await new Promise(r=>setTimeout(r,500));await new Promise(r=>setTimeout(r,110));if(kind!=k)return;
  const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d',{alpha:false});shot(i);x.drawImage(cv,0,0);
  if(i>=N-B){shot(i-N);x.globalAlpha=(i-N+B+1)/(B+1);x.drawImage(cv,0,0)}F.push(c)} // the end melts into the start
 if(!show){show=cv.cloneNode();show.removeAttribute('id');show.className='glow';cv.after(show)}show.width=cv.width;show.height=cv.height;film=F;cv.width=cv.height=1;flip();show.classList.add('on')}
function flip(){at=(at+1)%LITE.frames;if(film.length)show.getContext('2d',{alpha:false}).drawImage(film[at],0,0);box.dataset.beat=(at>>1)%4==3?0:(at>>1)%4;box.classList.toggle('bright',at>6&&at<17)}
function play(){const on=lite&&!document.hidden&&!box.classList.contains('away')&&!calm.matches;if(on&&!timer)timer=setInterval(flip,LITE.gap*1000/MOOD.speed);if(!on&&timer){clearInterval(timer);timer=0}}
const awake=()=>!lite&&gl&&cv.classList.contains('on')&&!document.hidden&&!box.classList.contains('away')&&!calm.matches;
function tick(now){raf=0;if(!awake())return;raf=requestAnimationFrame(tick);const gap=now-last;if(gap<step-3)return;last=now;draw(now);
 if(gap<400){slow=slow*.95+gap*.05;if(slow>step*1.7){if(scale>.6)scale*=.8,size(),draw(now);else if(step<60)step*=1.4;else{cv.classList.remove('on');goLite();record(kind)}slow=step}}} // a slow device gets a softer picture, not a choppy one
function go(){play();if(!raf&&awake()){last=0;slow=step;raf=requestAnimationFrame(tick)}}
cv.still=s=>{scale=1;size();gl.uniform1f(U.t,s);gl.drawArrays(gl.TRIANGLES,0,3);return cv.toDataURL('image/jpeg',.9)}; // for making the still picture
const start=()=>{if(!calm.matches)load().catch(()=>cv.classList.remove('on'))};
addEventListener('visibilitychange',go);new MutationObserver(go).observe(box,{attributes:true,attributeFilter:['class']});calm.addEventListener('change',()=>calm.matches?cv.classList.remove('on'):(kind='',start()));tall.addEventListener('change',start);cv.addEventListener('webglcontextlost',()=>{cv.classList.remove('on')});
document.readyState=='complete'?start():addEventListener('load',start)}

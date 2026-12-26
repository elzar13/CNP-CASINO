// ---------- the rules of roulette: the wheel, every bet on the board, and what each one pays. 37 stands for 00
const ORDER=[0,28,9,26,30,11,7,20,32,17,5,22,34,15,3,24,36,13,1,37,27,10,25,29,12,8,19,31,18,6,21,33,16,4,23,35,14,2]; // clockwise, American wheel
const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const colour=n=>n==0||n==37?'green':REDS.has(n)?'red':'black',label=n=>n==37?'00':String(n);
const PAYS={straight:35,split:17,street:11,trio:11,corner:8,five:6,six:5,dozen:2,column:2,even:1};
// The board lies on its side: 12 columns across, 3 rows down (3, 6, 9... on top). Sizes: z zero, cw/ch a number, co the 2 to 1 boxes, dz dozens, ev red/black
const all=f=>Array.from({length:36},(_,i)=>i+1).filter(f);
function makeSpots({z,cw,ch,co,dz,ev}){const S=[],at=(c,r)=>c*3+3-r,add=(id,kind,name,nums,x,y,w,h,line)=>S.push({id,kind,name,nums,pays:PAYS[kind],x,y,w,h,line:!!line});
 const cell=(x,y,w,h)=>[x,y,w,h],mark=(x,y)=>[x-cw*.2,y-ch*.19,cw*.4,ch*.38,true],L=a=>a.map(label).join(', ');
 // big boxes first, thin spots on the lines after, so the lines win when they overlap
 add('n37','straight','00',[37],...cell(0,0,z,ch*1.5));add('n0','straight','0',[0],...cell(0,ch*1.5,z,ch*1.5));
 for(let c=0;c<12;c++)for(let r=0;r<3;r++)add('n'+at(c,r),'straight',String(at(c,r)),[at(c,r)],...cell(z+c*cw,r*ch,cw,ch));
 for(let r=0;r<3;r++)add('col'+(3-r),'column',['3rd','2nd','1st'][r]+' column',all(n=>n%3==(3-r)%3),...cell(z+12*cw,r*ch,co,ch));
 for(let d=0;d<3;d++)add('doz'+(d+1),'dozen',['1st','2nd','3rd'][d]+' 12',all(n=>n>d*12&&n<=d*12+12),...cell(z+d*4*cw,3*ch,4*cw,dz));
 [['low','1 to 18',n=>n<19],['even','Even',n=>n%2==0],['red','Red',n=>REDS.has(n)],['black','Black',n=>!REDS.has(n)],['odd','Odd',n=>n%2==1],['high','19 to 36',n=>n>18]].forEach(([id,t,f],i)=>add(id,'even',t,all(f),...cell(z+i*2*cw,3*ch+dz,2*cw,ev)));
 for(let c=0;c<12;c++){const x=z+(c+.5)*cw;for(let r=0;r<2;r++){const a=[at(c,r+1),at(c,r)];add('v'+a.join('_'),'split','Split '+L(a),a,...mark(x,(r+1)*ch))}
  const s=[at(c,2),at(c,1),at(c,0)];add('st'+s[0],'street','Street '+L(s),s,...mark(x,3*ch));
  if(c<11){const X=z+(c+1)*cw;for(let r=0;r<3;r++){const a=[at(c,r),at(c+1,r)];add('h'+a.join('_'),'split','Split '+L(a),a,...mark(X,(r+.5)*ch))}
   for(let r=0;r<2;r++){const a=[at(c,r+1),at(c,r),at(c+1,r+1),at(c+1,r)].sort((p,q)=>p-q);add('c'+a[0],'corner','Corner '+L(a),a,...mark(X,(r+1)*ch))}
   const a=[...s,at(c+1,2),at(c+1,1),at(c+1,0)];add('six'+s[0],'six','Six numbers, '+a[0]+' to '+a[5],a,...mark(X,3*ch))}}
 add('v0_37','split','Split 0, 00',[0,37],...mark(z*.5,ch*1.5));add('v37_3','split','Split 00, 3',[37,3],...mark(z,ch*.5));add('v0_1','split','Split 0, 1',[0,1],...mark(z,ch*2.5));
 add('t37_2_3','trio','Three numbers, 00, 2, 3',[37,2,3],...mark(z,ch));add('t0_37_2','trio','Three numbers, 0, 00, 2',[0,37,2],...mark(z,ch*1.5));add('t0_1_2','trio','Three numbers, 0, 1, 2',[0,1,2],...mark(z,ch*2));
 add('five','five','First five, 0, 00, 1, 2, 3',[0,37,1,2,3],...mark(z,3*ch));return S}
const BETS=Object.fromEntries(makeSpots({z:1,cw:1,ch:1,co:1,dz:1,ev:1}).map(s=>[s.id,s])); // the same bets, for the maths
const total=b=>Object.values(b).reduce((a,v)=>a+v,0);
const payout=(b,n)=>Object.entries(b).reduce((a,[id,v])=>a+(BETS[id].nums.includes(n)?v*(BETS[id].pays+1):0),0); // what comes back, your chips included
const okBets=(b,bank)=>!!b&&typeof b=='object'&&Object.entries(b).every(([k,v])=>Object.hasOwn(BETS,k)&&Number.isInteger(v)&&v>=5&&v%5==0)&&total(b)<=bank;
const spinNumber=()=>{const a=new Uint32Array(1),m=4294967296-4294967296%38;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%38};
if(typeof module!='undefined')module.exports={ORDER,BETS,payout,okBets,total,makeSpots,spinNumber,colour};

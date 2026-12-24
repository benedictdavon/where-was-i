'use strict';
/* The office crew: little machines, drawn in code on a 24 x 24 pixel grid.
   Who made the agent sets the body, the project sets the hat, and the thread sets the hat's colour and one extra.
   Poses: work, think, side (watching its helpers), hail (needs you), idle, stuck, done, shut (asleep). */
const rect=(x,y,w,h,f,c='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${c?` class="${c}"`:''}/>`;
/* Faces and add-ons below are lists of [x, y, width, height, colour, class], counted from the body's corner. */
const draw=(list,X,Y)=>(list||[]).map(([x,y,w,h,f,c])=>rect(X+x,Y+y,w,h,f,c)).join('');
const GOLD='var(--gold)',RED='#ff7a6b',MINT='#6ee7b7',SKY='#7cc4ff',DIM='#4b5563';
const dots=(y,c)=>[3,5,8].map((x,i)=>[x,y,1,1,c,`dot n${i}`]);
/* What a screen shows. Codex and unknown agents share it, each in its own colour. */
const terminal=(pose,c)=>({
 work:[[3,3,1,1,c],[4,4,1,1,c],[3,5,1,1,c],[6,5,3,1,c,'cursor']],
 think:dots(4,c),
 hail:[[5,2,2,1,c],[4,3,1,1,c],[7,3,1,1,c],[6,4,1,1,c],[5,6,1,1,c]],
 stuck:[[3,3,2,1,RED],[7,3,2,1,RED],[3,4,1,1,RED],[8,4,1,1,RED],[4,6,4,1,RED]],
 done:[[2,3,3,1,c],[2,4,1,1,c],[4,4,1,1,c],[7,3,3,1,c],[7,4,1,1,c],[9,4,1,1,c],[4,5,4,1,c],[5,6,2,1,c]],
 shut:[[3,4,2,1,DIM],[7,4,2,1,DIM]]})[pose]||[[3,2,1,2,c,'eye'],[8,2,1,2,c,'eye'],[4,5,1,1,c],[7,5,1,1,c],[5,6,2,1,c]];
const tv=pose=>{const c='#ffb84d';return({
 work:[[2,2,2,1,c],[6,2,2,1,c],[3,4,1,1,c,'eye'],[6,4,1,1,c,'eye'],[4,5,2,1,c]],
 think:[...['#f2cf5b',MINT,SKY,'#e28fd0',RED,'#8f84e8','#f2cf5b',MINT].map((k,i)=>[1+i,2,1,5,k]),[2,3,6,3,'#1a1510'],...[3,5,6].map((x,i)=>[x,4,1,1,c,`dot n${i}`])],
 hail:[[2,3,2,3,c],[2,3,1,1,'#fff'],[6,3,2,3,c],[6,3,1,1,'#fff'],[4,5,2,2,c],[4,6,2,1,RED]],
 stuck:[[2,3,2,1,c],[6,3,2,1,c],[2,4,2,3,SKY,'tear'],[6,4,2,3,SKY,'tear'],[4,5,2,2,RED]],
 done:[[2,3,2,1,c],[6,3,2,1,c],[2,5,6,1,c],[3,6,4,1,RED],[1,2,1,1,MINT,'spark n0'],[8,2,1,1,SKY,'spark n1']],
 shut:[[4,4,2,1,'#6b5a35']]})[pose]||[[2,2,1,2,c,'eye'],[7,2,1,2,c,'eye'],[3,5,1,1,c],[6,5,1,1,c],[4,6,2,1,c]]};
const drone=pose=>{const k='#131a3d',c='#2f6fe0',w='#f2f6ff',lid='#5674da',ball=[[3,1,6,7,w],[2,2,8,5,w]],
  iris=(x,y,m)=>[[x,y,4,3,c,m],[x+1,y,2,3,k,m],[x+1,y,1,1,'#fff',m]];return({
 work:[...ball,...iris(4,4,'look'),[3,1,6,1,lid],[2,2,8,1,lid]],
 think:[...ball,...iris(6,2)],
 hail:[[3,1,6,8,w],[2,2,8,6,w],[4,2,4,5,c],[5,3,2,3,k],[5,3,1,1,'#fff']],
 stuck:[...ball,[4,5,3,2,c],[5,5,1,2,k],[3,1,6,1,lid],[2,2,8,2,lid],[2,4,3,1,lid]],
 done:[...ball,[5,2,2,5,'#f5b82e'],[4,3,4,3,'#f5b82e'],[3,4,6,1,'#f5b82e']],
 shut:[[2,4,1,1,k],[3,5,6,1,k],[9,4,1,1,k]]})[pose]||[...ball,...iris(4,3,'look')]};
const many=(n,s)=>Array(n).fill(s);
/* rows: the body. feet: below it, hidden by a desk. top: what a hat covers. over: drawn on the body. neck: the row a scarf goes on. */
const bodies={
 claude:{name:'Claude',pal:{w:'#eadcc0',k:'#1a1510',x:'#b99a68'},arm:'#b99a68',neck:7,face:tv,
  rows:['.wwwwwwwwww.','wwwwwwwwwwww',...many(5,'wkkkkkkkkwww'),'wwwwwwwwwwww','xxxxxxxxxxxx'],feet:[[2,9,2,2,'#8d7145'],[8,9,2,2,'#8d7145']],
  top:()=>[[4,-2,1,2,'#8a8f98'],[3,-4,1,2,'#8a8f98'],[7,-2,1,2,'#8a8f98'],[8,-4,1,2,'#8a8f98'],[2,-5,1,1,'#c8553d'],[9,-5,1,1,'#c8553d']],
  over:pose=>[[10,3,1,1,'#c8553d'],pose==='work'?[10,5,1,1,MINT,'caret']:[10,5,1,1,'#8d7145']]},
 codex:{name:'Codex',pal:{w:'#c3c8d1',x:'#9aa1ad',k:'#14161b'},arm:'#9aa1ad',neck:7,face:pose=>terminal(pose,MINT),
  rows:['.wwwwwwwwww.','wwwwwwwwwwww',...many(5,'wwkkkkkkkkww'),'wwwwwwwwwwww','.xxxxxxxxxx.'],feet:[[3,9,2,1,'#9aa1ad'],[7,9,2,1,'#9aa1ad'],[2,10,3,1,'#9aa1ad'],[7,10,3,1,'#9aa1ad']],
  top:pose=>[[5,-3,1,3,'#9aa1ad'],[4,-5,3,2,{hail:GOLD,stuck:RED,shut:DIM}[pose]||MINT,pose==='hail'||pose==='stuck'?'caret':'']]},
 antigravity:{name:'Antigravity',pal:{b:'#6f8df0',c:'#4f6bd0'},neck:8,face:drone,flies:1,
  rows:['...bbbbbb...','.bbbbbbbbbb.',...many(6,'bbbbbbbbbbbb'),'.bbbbbbbbbb.','...cccccc...'],feet:[],
  over:()=>[[-1,1,1,3,'#4f6bd0'],[12,1,1,3,'#4f6bd0'],[-3,0,5,1,'#a9b8f0','rotor'],[10,0,5,1,'#a9b8f0','rotor']]},
 other:{name:'Other agent',pal:{w:'#8f8f8f',k:'#171717',x:'#6f6f6f'},arm:'#6f6f6f',neck:7,face:pose=>terminal(pose,'#e5e5e5'),
  rows:['wwwwwwwwwwww',...many(6,'wkkkkkkkkkkw'),'wwwwwwwwwwww','..xxxxxxxx..'],feet:[[3,9,2,2,'#6f6f6f'],[7,9,2,2,'#6f6f6f']]}};
/* A = hat colour, B = its shade, C = trim. "sink" is how many rows sit over the head. */
const hats=[
 {sink:1,rows:['..AAAAAA....','.AAAAAAAA...','.AAAAAAAABBB']},                                   // cap
 {sink:1,rows:['.....CC.....','...AAAAAA...','..AAAAAAAA..','.BBBBBBBBBB.']},                    // beanie
 {sink:1,rows:['.....BB.....','..AAAAAAAA..','AAAAAAAAAAAA','...BBBBBB..C','...........C']},       // graduation cap
 {sink:1,rows:['....ABBA....','...AABBAA...','..AAABBAAA..','.AAAAAAAAAA.']},                    // hard hat
 {sink:0,rows:['...AAAAAA...','...AAAAAA...','...AAAAAA...','...CCCCCC...','.AAAAAAAAAA.']},     // top hat
 {sink:0,rows:['.......AA...','.....AAA....','....AAAA....','...AAACAA...','..AACAAAAA..','BBBBBBBBBBBB']}, // wizard
 {sink:1,rows:['....AAAA....','...AAAAAA...','...CCCCCC...','AAAAAAAAAAAA']},                    // ranger
 {sink:0,rows:['.....CC.....','.....AA.....','....ACCA....','....AAAA....','...ACCAAC...']},     // party
 {sink:1,rows:['..AAAAAAAA..','.A........A.'],pads:1},                                              // headphones
 {sink:0,rows:['..AA...AA...','..AAABAAA...','..AA...AA...']},                                   // bow
 {sink:0,rows:['..A..AA..A..','..A.AAAA.A..','..AAAAAAAA..','..ABAABABA..']},                    // crown
 {sink:0,rows:['...AA...AA..','...AAA.AA...','.....AAA....','.....B......']},                     // sprout
 {sink:1,rows:['..CCCCCCCC..','.CCCCCCCCCC.','..CCCCCCCC..','..BBBBBBBB..']}];                   // chef
const dyes=[['#34507e','#263c60','#e8c15a'],['#b8443a','#8d3029','#f1e3cf'],['#3d8a5c','#2c6844','#f0d98c'],['#d8a127','#ab7c14','#7a3b2e'],['#7a4d93','#5b376f','#f2d06b'],['#3b3f47','#26292f','#e07a5f'],['#4f9fcc','#3879a1','#fff4d6'],['#e28fa8','#bf6a85','#fff4e6']];
const extras=['','scarf','bowtie','patch'];

/* Outfits stay the same between visits, and two visible threads of one project never share one. */
let present=new Set; // threads on the board right now
const closet={hats:new Map,looks:new Map};
try{const c=JSON.parse(localStorage.boardCloset||'{}'),whole=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
  for(const [k,n] of Object.entries(c?.hats||{}))if(whole(n,hats.length))closet.hats.set(k,n);
  for(const [k,l] of Object.entries(c?.looks||{}))if(l&&typeof l.p==='string'&&whole(l.n,dyes.length*extras.length))closet.looks.set(k,{p:l.p,n:l.n})}catch{}
const saveCloset=()=>{try{localStorage.boardCloset=JSON.stringify({hats:Object.fromEntries(closet.hats),looks:Object.fromEntries(closet.looks)})}catch{}};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return (h^h>>>13)>>>0};
function outfit(x){let dirty=false;const project=String(x.project||'No project'),max=dyes.length*extras.length;
  if(!closet.hats.has(project)){const used=new Set(closet.hats.values()),free=hats.map((_,i)=>i).filter(i=>!used.has(i));closet.hats.set(project,free.length?free[hash(project)%free.length]:hash(project)%hats.length);dirty=true}
  if(!closet.looks.has(x.id)){const same=()=>[...closet.looks].filter(([,l])=>l.p===project);
    if(same().length>=max-4)for(const [id] of same().filter(([id])=>!present.has(id)).slice(0,12))closet.looks.delete(id); // make room, but never undress someone who is here
    const taken=new Set(same().map(([,l])=>l.n));let n=hash(x.id)%max;for(let i=0;i<max&&taken.has(n);i++)n=(n+11)%max;closet.looks.set(x.id,{p:project,n});
    if(closet.looks.size>400)for(const id of [...closet.looks.keys()].filter(id=>!present.has(id)).slice(0,100))closet.looks.delete(id);dirty=true}
  if(dirty)saveCloset();
  const {n}=closet.looks.get(x.id);return{hat:hats[closet.hats.get(project)],dye:dyes[n%dyes.length],extra:extras[Math.floor(n/dyes.length)]}}

function pixels(rows,x0,y0,pal){let out='';rows.forEach((r,y)=>{for(let x=0;x<r.length;){const c=r[x];let n=1;while(r[x+n]===c)n++;if(pal[c])out+=rect(x0+x,y0+y,n,1,pal[c]);x+=n}});return out}
const hands=(pose,c)=>({
 work:[[-1,6,2,2,c,'arm l'],[11,6,2,2,c,'arm r']],
 think:[[-2,5,2,2,c],[12,5,1,2,c],[9,4,3,2,c]],
 stuck:[[-2,2,1,4,c],[-1,1,2,2,c],[13,2,1,4,c],[11,1,2,2,c]],
 done:[[-2,4,2,2,c],[-3,1,2,3,c],[12,4,2,2,c],[13,1,2,3,c]],
 hail:[[-2,5,2,2,c]],
 shut:[[-1,6,2,2,c],[11,6,2,2,c]]})[pose]||[[-2,5,2,2,c,'arm l'],[12,5,2,2,c,'arm r']];
/* The little signs beside a head. "t" is the row just above it. */
const plus=(x,y,n)=>[[x,y-1,1,3,GOLD,`spark n${n}`],[x-1,y,3,1,GOLD,`spark n${n}`]];
const signs=(pose,t)=>({hail:[[-4,t-3,2,3,GOLD],[-4,t+1,2,1,GOLD]],stuck:[[13,t,1,1,SKY,'drip'],[12,t+1,2,2,SKY,'drip']],done:[...plus(-3,t-1,0),...plus(14,t-3,1),...plus(6,t-5,2)]})[pose];
function sprite(x,pose='idle',{legs=true,sign=false}={}){const b=bodies[x.by]||bodies.other,o=x.plain?null:outfit(x),air=b.flies&&pose!=='shut'&&pose!=='stuck',X=6,
    Y=(b.flies&&legs&&!air?22:20)-b.rows.length; // a flyer lands when it sleeps or is stuck
  let wear='';if(o){const [A,B,C]=o.dye,n=b.neck;wear=pixels(o.hat.rows,X,Y-o.hat.rows.length+o.hat.sink,{A,B,C})+draw([...(o.hat.pads?[[-1,1,2,3,B],[11,1,2,3,B]]:[]),
    ...({scarf:[[0,n,12,1,C],[8,n+1,2,2,C]],bowtie:[[4,n,1,2,C],[5,n,2,1,B],[7,n,1,2,C]],patch:[[1,n,2,2,A],[1,n,1,1,C]]}[o.extra]||[])],X,Y)}
  const wave=pose==='hail'&&b.arm?`<g class="wave">${draw([[12,4,2,2,b.arm],[13,1,2,3,b.arm]],X,Y)}</g>`:'';
  return `${air&&legs?rect(9,22,6,1,'var(--shade)','shadow'):''}<g class="${air?'floats':'stands'}">${pixels(b.rows,X,Y,b.pal)}${legs?draw(b.feet,X,Y):''}${b.arm?draw(hands(pose,b.arm),X,Y):''}${wave}${draw(b.face(pose),X,Y)}${draw(b.over?.(pose),X,Y)}${o?'':draw(b.top?.(pose),X,Y)}<g class="wear">${wear}</g></g>${sign?draw(signs(pose,o||b.top?-3:-2),X,Y):''}`}
const SVG=(box,cls,inner)=>`<svg class="px ${cls}" viewBox="${box}" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;
/* An agent that needs you waves. One whose last run failed is stuck. */
const mood=a=>a.failed?'stuck':'hail';
const avatar=x=>SVG('4 6 16 16','avatar',sprite(x,x.failed?'stuck':'idle'));
const figure=(x,pose)=>SVG('2 3 20 20',`figure ${pose}`,sprite(x,pose,{sign:true}));
const makers=['claude','codex','antigravity'];

/* Furniture uses the page's greys, so the crew carries the colour. */
const F1='var(--f1)',F2='var(--f2)',F3='var(--f3)';
/* What's on the monitor follows the agent's last step. Each kind of work moves in its own way (see "motion" in clean.css). */
const lines=(...l)=>l.map(([x,y,w,c],i)=>rect(x,y,w,1,c,`ln n${i}`)).join('');
const screens={
 edit:()=>lines([27,15,4,'#7dd3a8'],[28,17,6,'#8fb7f5'],[28,19,3,'#e6b566'])+rect(32,19,1,1,'#fff','caret'),
 write:()=>lines([27,15,7,'#e5e7eb'],[27,17,5,'#e5e7eb'],[27,19,6,'#e5e7eb'])+rect(34,19,1,1,'#fff','caret'),
 read:()=>lines([27,15,7,'#e5e7eb'],[27,17,7,'#e5e7eb'],[27,19,5,'#e5e7eb']),
 run:()=>rect(27,15,1,1,'#6ee7b7')+rect(28,16,1,1,'#6ee7b7')+rect(27,17,1,1,'#6ee7b7')+lines([30,16,4,'#6ee7b7'],[27,19,6,'#9aa1ad'])+rect(35,16,1,1,'#fff','caret'),
 web:()=>rect(29,15,4,5,'#5f8ede')+rect(28,16,6,3,'#5f8ede')+`<g class="spin">${rect(28,16,2,2,'#a9c8ff')}${rect(31,17,2,1,'#a9c8ff')}</g>`,
 think:()=>[0,1,2].map(i=>rect(28+i*3,17,1,1,'#e5e7eb',`dot n${i}`)).join(''),
 team:()=>[[28,15,'#eadcc0'],[32,15,'#c3c8d1'],[28,18,'#6f8df0'],[32,18,'#eadcc0']].map(([x,y,c],i)=>rect(x,y,2,2,c,`dot n${i%3}`)).join('')};
const table=kind=>`${rect(1,24,38,2,F2)}${rect(1,26,38,4,F1)}${rect(2,30,2,1,F3)}${rect(36,30,2,1,F3)}${rect(25,13,12,9,F3)}${rect(26,14,10,7,'#15171c')}${rect(30,22,2,2,F3)}${rect(21,21,3,3,'var(--cup)')}${rect(24,22,1,1,'var(--cup)')}
  <g class="lit">${screens[kind]?.()||''}</g>`;
const thought=()=>`<g class="thought">${rect(18,14,1,1,F3)}${rect(17,7,8,5,F3)}${rect(18,6,6,7,F3)}${rect(18,7,6,5,'var(--bg)')}${[0,1,2].map(i=>rect(19+i*2-(i>1?0:0),9,1,1,'var(--ink)',`dot n${i}`)).join('')}</g>`;
const snore=(x,y)=>[0,1,2].map(i=>`<g class="zzz n${i}">${rect(x+i*3,y-i*4,3,1,F3)}${rect(x+i*3+1,y-i*4+1,1,1,F3)}${rect(x+i*3,y-i*4+2,3,1,F3)}</g>`).join('');
function station(x,pose,helpers=[]){return SVG('0 6 40 25',`station ${pose} k-${pose==='shut'?'none':x.activity?.kind||'think'}`,`<g transform="translate(-2 4)">${sprite(x,pose,{legs:false})}</g>${table(pose==='shut'?'':x.activity?.kind)}${pose==='think'?thought():pose==='shut'?snore(18,10):''}`)+
  helpers.slice(0,3).map(h=>SVG('4 6 16 17','mini work',sprite({...h,plain:1},'work'))).join('')}
const emptyDesk=()=>SVG('0 6 40 25','station',table(''));
const seat=(x,pose)=>SVG('0 0 32 30',`seat ${pose}`,`${rect(4,10,24,14,F1)}${rect(5,9,22,1,F1)}<g transform="translate(4 1)">${sprite(x,pose,{legs:false})}</g>${rect(4,21,24,5,F2)}${rect(2,17,4,9,F2)}${rect(26,17,4,9,F2)}${rect(4,26,2,2,F3)}${rect(26,26,2,2,F3)}${pose==='shut'?snore(24,7):''}`);
function windowPane(){const h=new Date().getHours(),night=h<6||h>=18,sky=night?'#1f2a44':h<8||h>=16?'#f0c9a0':'#bfe0f5';
  return SVG('0 0 26 16','decor',`${rect(0,0,26,16,F2)}${rect(1,1,11,14,sky)}${rect(14,1,11,14,sky)}${night?rect(18,3,3,3,'#f5ecc8')+rect(4,4,1,1,'#f5ecc8','star')+rect(8,9,1,1,'#f5ecc8')+rect(22,10,1,1,'#f5ecc8'):rect(3,5,5,2,'#fff')+rect(5,4,3,1,'#fff')+rect(17,9,6,2,'#fff')}`)}
const plant=()=>SVG('0 0 12 18','decor',`${rect(5,5,2,7,'#5f8f66')}${rect(2,3,3,4,'#6fa577')}${rect(7,1,3,5,'#6fa577')}${rect(1,7,4,3,'#5f8f66')}${rect(7,7,4,3,'#7fb487')}${rect(3,12,6,6,F3)}${rect(2,12,8,1,F2)}`);
const machine=()=>SVG('0 0 14 18','decor',`${rect(1,0,12,18,F3)}${rect(3,2,8,4,F1)}${rect(4,9,6,6,F2)}${rect(6,11,2,3,'var(--bg)')}${rect(10,7,1,1,RED,'caret')}${rect(6,-2,1,2,F2,'steam n0')}${rect(8,-3,1,2,F2,'steam n1')}`);
const doorway=()=>SVG('0 0 14 20','decor',`${rect(0,0,14,20,F3)}${rect(1,1,12,19,F1)}${rect(3,3,8,6,F2)}${rect(10,12,1,2,F3)}`);

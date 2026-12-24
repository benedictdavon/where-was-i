'use strict';
const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
/* Lucide icons, ISC licence, lucide.dev */
const I=Object.fromEntries(Object.entries({"models": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>", "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>", "save": "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>", "find": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", "chats": "<path d=\"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/><path d=\"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1\"/>", "you": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M12 8v4\"/><path d=\"M12 16h.01\"/>", "backup": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M12 8v4\"/><path d=\"M12 16h.01\"/>", "running": "<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>", "waiting": "<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>", "finished": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", "panel": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>", "keys": "<path d=\"M10 8h.01\"/><path d=\"M12 12h.01\"/><path d=\"M14 8h.01\"/><path d=\"M16 12h.01\"/><path d=\"M18 8h.01\"/><path d=\"M6 8h.01\"/><path d=\"M7 16h10\"/><path d=\"M8 12h.01\"/><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/>", "trash": "<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>", "lock": "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>", "alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>", "link": "<path d=\"m15 10 5 5-5 5\"/><path d=\"M4 4v7a4 4 0 0 0 4 4h12\"/>", "chevron": "<path d=\"m9 18 6-6-6-6\"/>", "read": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>", "tomorrow": "<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v4\"/><path d=\"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5\"/><path d=\"M3 10h5\"/><path d=\"M8 2v4\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>", "open": "<path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>", "pause": "<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>", "hand": "<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\"/><path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\"/><path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\"/><path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\"/><path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\"/><path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\"/><path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\"/><path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\"/>", "edit": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>", "run": "<path d=\"M12 19h8\"/><path d=\"m4 17 6-6-6-6\"/>", "look": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", "think": "<path d=\"M12 18V5\"/><path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\"/><path d=\"M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5\"/><path d=\"M17.997 5.125a4 4 0 0 1 2.526 5.77\"/><path d=\"M18 18a4 4 0 0 0 2-7.464\"/><path d=\"M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517\"/><path d=\"M6 18a4 4 0 0 1-2-7.464\"/><path d=\"M6.003 5.125a4 4 0 0 0-2.526 5.77\"/>", "web": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>", "team": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>", "write": "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/><path d=\"M7 11h10\"/><path d=\"M7 15h6\"/><path d=\"M7 7h8\"/>"}).map(([k,v])=>[k,svg(v)]));
/* One plain rule per level. The server applies exactly these rules. */
const levels={1:['Do first','Due soon, at risk, or holding up other work'],2:['Next','An agent can’t finish without you'],3:['Can wait','Extras, or quiet for days']};
const views={working:['Office','blue'],waiting:['Waiting','violet'],backup:['No backup','mag'],finished:['Finished','green'],chats:['Chats','blue'],models:['Models','blue']};
const $=s=>document.querySelector(s),app=$('#app'),grid=$('#grid'),rail=$('#rail'),sheet=$('#sheet'),slot=$('#toast'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const token=$('meta[name=board-token]').content;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`,words=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'],count=(n,w)=>`${words[n]||n} ${w}${n===1?'':'s'}`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let S=null,offline=false,cur=null,view='ask',confirming=null,undos=[],info=null,infoTimer,busy=false,shownAt=0,shownFor='',shownKey='',navKey='',moreLater=false,unticked=new Set,unlocked=new Set,reading=null,jobSeen=new Map,jobName=new Map,switched=new Set,deaf=false;

async function api(path,body){const r=await fetch(path,{method:body?'POST':'GET',headers:{'X-Board-Token':token,...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));if(!r.ok){const e=Error(d.error||'The board didn’t respond.');e.status=r.status;throw e}return d}

/* ---------- drafts ----------
   Half-finished answers survive a reload. Each thread has its own entry, so two tabs can't overwrite each other's.
   Picks belong to one version of a question. Notes are only removed once they were sent. */
const kept=new Map,DRAFT='boardDraft:';try{delete localStorage.boardDrafts}catch{}
const mine=a=>{let k=kept.get(a.id);if(!k){try{const v=JSON.parse(localStorage.getItem(DRAFT+a.id));if(v&&typeof v==='object')k={rev:String(v.rev),picks:v.picks&&typeof v.picks==='object'?v.picks:{},note:typeof v.note==='string'?v.note:''}}catch{}
    k??={rev:a.rev,picks:{},note:''};kept.set(a.id,k)}
  if(k.rev!==a.rev){k.rev=a.rev;k.picks={}}return k};
const keep=id=>{const k=kept.get(id);try{if(k&&(k.note||Object.keys(k.picks).length))localStorage.setItem(DRAFT+id,JSON.stringify(k));else localStorage.removeItem(DRAFT+id)}catch{}};
const forget=(id,rev)=>{let k=kept.get(id);if(!k)try{k=JSON.parse(localStorage.getItem(DRAFT+id))}catch{}if(k&&k.rev===rev){kept.delete(id);try{localStorage.removeItem(DRAFT+id)}catch{}return true}};

/* ---------- what is open ----------
   What you did here counts at once, on top of what the server last said. Nothing in S is ever edited,
   because the next update replaces it. */
const key=a=>`${a.id}|${a.rev}`,gone=new Set,undone=new Set,laterNow=new Map;
const get=id=>S?.asks.find(a=>a.id===id);
const jobOf=a=>a.job&&!undone.has(a.job.id)?a.job:null,badJob=a=>['failed','moved'].includes(jobOf(a)?.state)?a.job:null;
const isLater=a=>laterNow.get(key(a))??a.later;
const isOpen=a=>!isLater(a)&&!gone.has(key(a))&&!['queued','sending','sent'].includes(jobOf(a)?.state);
const openAsks=()=>S.asks.filter(isOpen),laterAsks=()=>S.asks.filter(a=>isLater(a)&&!gone.has(key(a)));
const lockOf=(a,x)=>x.lock&&!unlocked.has(key(a)+(x===a?'':x.title))&&S.asks.some(b=>b.id===x.lock.on&&(isOpen(b)||isLater(b)))?x.lock:null;
const wholeLock=a=>a.lock?lockOf(a,a):null;
const chosen=a=>Object.entries(mine(a).picks).filter(([i])=>a.parts[i]&&!lockOf(a,a.parts[i])).map(([i,v])=>({x:a.parts[i],v})),dels=a=>chosen(a).filter(c=>c.x.deletes&&c.v);
const sizes=d=>{const known=d.map(x=>x.size).filter(Boolean),rest=d.length-known.length;return known.length?known.join(' + ')+(rest?` and ${plural(rest,'more item')}`:''):''};
const span=m=>m<90?`${Math.round(m)} min`:m<36*60?plural(Math.round(m/60),'hour'):plural(Math.round(m/1440),'day');
const ago=at=>{if(!at)return'';const m=Math.max(0,(Date.now()/1000-at)/60);return m<2?'just now':`${span(m)} ago`},lasted=s=>{const m=s?Math.max(0,(Date.now()/1000-s)/60):0;return m<1?'just started':`${span(m)} so far`};
const why=(w,cls='')=>`<span class="why ${cls}">${I[w[0]]||''}<span>${esc(w[1])}</span></span>`;

/* Exactly this text goes to the thread. A chosen option stands alone: the box below it says "or". */
function replyText(a,option){if(option)return `${a.question}\n${option.label}`;
  const note=mine(a).note.trim(),c=chosen(a),picked=new Set(c.map(({x})=>x)),rest=a.parts.filter(x=>!picked.has(x));
  const text=[c.length?`${a.question}\n${c.map(({x,v})=>`- ${x.title}: ${x.deletes?(v?'yes, delete it':'no, keep it'):v?'yes':'no'}`).join('\n')}`:'',
    c.length&&rest.length?`Leave these for now: ${rest.map(x=>x.title).join('; ')}.`:'',note].filter(Boolean).join('\n\n');
  return text.startsWith('/')?`Answer: ${text}`:text}

function agentState(x){const a=x.activity||{kind:'think',text:'Working',helpers:[]},idle=a.last?(Date.now()/1000-a.last)/60:0;
  if(a.helpers.length&&(!a.busy||a.kind==='team'))return{pose:'side',text:`Waiting for ${plural(a.helpers.length,'helper')}`,note:a.helpers.map(h=>h.title).join(', ')};
  if(idle>=6)return{pose:'shut',text:`Quiet for ${span(idle)}`,note:`Last step: ${a.text.toLowerCase()}`,flag:true};
  return{pose:a.kind==='think'?'think':'work',text:a.text,note:''}}

/* ---------- chats ---------- */
const chat={q:'',helpers:false,work:false,form:'md',list:[],total:0,asked:0,timer:0,pending:false},forms={md:'Markdown',txt:'Text',json:'JSON'};
try{const c=JSON.parse(localStorage.boardChat||'{}');chat.helpers=c?.helpers===true;chat.work=c?.work===true;if(Object.hasOwn(forms,c?.form))chat.form=c.form}catch{}
function drawChats(){sheet.innerHTML=`<div class="lhead"><h2 tabindex="-1">Chats</h2></div><p class="lead">Copy or save any conversation in T3, including finished ones.</p>
   <label class="find">${I.find}<input type="search" id="find" placeholder="Search titles, projects and messages" aria-label="Search chats" value="${esc(chat.q)}" autocomplete="off" spellcheck="false" maxlength="200"></label>
   <div class="opts"><div class="seg" role="group" aria-label="Format">${Object.entries(forms).map(([k,n])=>`<button data-form="${k}" aria-pressed="${chat.form===k}">${n}</button>`).join('')}</div>
    <label><input type="checkbox" data-opt="work" ${chat.work?'checked':''}>Include commands and file changes</label><label><input type="checkbox" data-opt="helpers" ${chat.helpers?'checked':''}>Show helper threads</label></div>
   <p class="hint" ${chat.work?'':'hidden'}>Commands and files can contain passwords or private data. Check before you share.</p><div id="found"><p class="lead">Loading…</p></div>`;findChats()}
async function findChats(more=false){if(more&&chat.pending)return;const turn=++chat.asked,from=more?chat.list.length:0;clearTimeout(chat.timer);chat.pending=!more;
  try{const d=await api(`/api/chats?${new URLSearchParams({q:chat.q,helpers:chat.helpers?1:0,offset:from})}`);if(turn!==chat.asked||view!=='chats')return;chat.pending=false;
    const known=new Set(more?chat.list.map(c=>c.id):[]),fresh=d.chats.filter(c=>!known.has(c.id));chat.list=more?[...chat.list,...fresh]:fresh;chat.total=d.chats.length?d.total:chat.list.length;
    if(more&&!fresh.length&&d.chats.length&&chat.list.length<d.total)chat.total=chat.list.length;showChats();if(more&&document.activeElement===document.body)$('#found')?.querySelectorAll('[data-copychat]')[from]?.focus()}
  catch(e){if(turn!==chat.asked)return;chat.pending=false;if(more){say(e.message,6000);showChats()}else if($('#found'))$('#found').innerHTML=`<p class="lead">${esc(e.message)}</p>`}}
function showChats(){const box=$('#found');if(!box)return;box.innerHTML=chat.list.length?`<p class="tally" role="status">${plural(chat.total,'chat')}</p><ul class="rows">${chat.list.map(c=>`<li>${SVG('4 6 16 16','avatar',sprite({by:c.by,plain:1}))}<span class="t"><b>${esc(c.title)}</b><small>${esc(c.project)}, ${ago(c.at)}, ${plural(c.count,'message')}${c.helper?', helper':''}${c.inside?'. Found in its messages':''}</small></span>
    <span class="acts"><button class="quiet" data-copychat="${esc(c.id)}" data-picked aria-label="Copy ${esc(c.title)}">${I.copy}Copy</button><button class="quiet" data-savechat="${esc(c.id)}" aria-label="Save ${esc(c.title)}">${I.save}Save</button></span></li>`).join('')}</ul>${chat.list.length<chat.total?`<button class="quiet tall" data-morechats>Show more</button>`:''}`:`<p class="lead" role="status">No chat matches “${esc(chat.q)}”.${chat.helpers?'':' Helper threads are hidden.'}</p>`}
const keepChat=()=>{try{localStorage.boardChat=JSON.stringify({helpers:chat.helpers,work:chat.work,form:chat.form})}catch{}};
const getChat=(id,form,work)=>api(`/api/chat?${new URLSearchParams({id,form,work:work?1:0})}`);
async function putClipboard(textPromise){
  if(navigator.clipboard?.write&&window.ClipboardItem)try{await navigator.clipboard.write([new ClipboardItem({'text/plain':textPromise.then(t=>new Blob([t],{type:'text/plain'}))})]);return}catch{}
  const text=await textPromise;try{await navigator.clipboard.writeText(text);return}catch{}
  const t=document.createElement('textarea'),was=document.activeElement;t.value=text;t.className='offscreen';document.body.append(t);t.select();const done=document.execCommand('copy');t.remove();was?.focus();if(!done)throw Error('The browser blocked copying. Use Save instead.')}
async function takeChat(b,save){const id=save?b.dataset.savechat:b.dataset.copychat,own='picked' in b.dataset||save,form=own?chat.form:'md',work=own&&chat.work;if(b.disabled)return;b.disabled=true;
  try{const got=getChat(id,form,work);got.catch(()=>{});if(save){const d=await got,a=document.createElement('a'),url=URL.createObjectURL(new Blob([d.text],{type:{md:'text/markdown',txt:'text/plain',json:'application/json'}[form]+';charset=utf-8'}));a.href=url;a.download=d.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);say(`Saved to Downloads: ${d.name}`,5000)}
    else{await putClipboard(got.then(d=>d.text));const d=await got;say(`Copied ${plural(d.messages,'message')} as ${forms[form]}`)}}
  catch(e){say(e.message,6000)}finally{b.disabled=false;if(document.activeElement===document.body)b.focus()}}

/* ---------- the office ---------- */
/* With ?view=office the page is only the office: no questions, and Claude reads nothing. An agent that has stopped since the
   board last read its thread stands at the door with "New message". */
const only=new URLSearchParams(location.search).get('view')==='office';
let picked=null,everyone=false;
const doorList=()=>[...openAsks().filter(a=>a.id!=='backup'),...(S.stopped||[])];
const officeKey=()=>[S.working.map(x=>[x.id,agentState(x),(x.activity?.helpers||[]).length]),S.waiting.map(x=>[x.id,x.short]),doorList().map(a=>[a.id,a.level,a.failed]),picked,everyone,new Date().getHours()];
function drawOffice(){const before=new Map([...sheet.querySelectorAll('[data-person]')].map(b=>[b.dataset.person,b.closest('li').getBoundingClientRect()]));const crew=S.working.map(x=>({x,s:agentState(x)})).sort((a,b)=>!!b.s.flag-!!a.s.flag),door=doorList(),rest=S.waiting,most=n=>only&&everyone?Infinity:n,odd=crew.filter(c=>c.s.flag).length;
  const person=(x,art,name,line,cls='')=>`<li class="${cls}"><button data-person="${esc(x.id)}" aria-pressed="${picked===x.id}" title="${esc(name)}">${art}<b>${esc(name)}</b><span>${esc(line)}</span></button></li>`;
  const room=(cls,title,n,decor,people)=>`<section class="room ${cls}"><div class="wall"><h3>${title}<span>${n}</span></h3><div class="hang">${decor}</div></div><ul class="floor">${people}</ul></section>`;
  const more=(n,to)=>n>0?`<li class="extra"><button ${only?'data-everyone':`data-view="${to}"`}>${n} more</button></li>`:'';
  const head=odd?`${count(odd,'agent')} ${odd===1?'has':'have'} gone quiet`:crew.length?`${count(crew.length,'agent')} at work`:'Nobody is at work right now';
  sheet.innerHTML=`<div class="lhead"><h2 tabindex="-1">${head}</h2></div><p class="lead">${door.length?`${count(door.length,'agent')} ${door.length===1?'is':'are'} ${only?'at the door':'waiting at the door for you'}.`:'Nobody is waiting for you.'}</p>
   <div class="office">${room('desks','At work',crew.length,windowPane()+windowPane()+plant(),crew.map(({x,s})=>person(x,`<span class="art">${station(x,s.pose,x.activity?.helpers||[])}</span>`,x.title,s.text,`${s.flag?'flag':''} ${x.activity?.helpers.length?'team':''}`)).join('')+(crew.length<3?`<li class="empty">${emptyDesk()}</li>`.repeat(3-crew.length):''))}
   ${room('door',only?'At the door':'Waiting for you',door.length,doorway(),door.slice(0,most(8)).map(a=>person(a,`<span class="art">${figure(a,a.level<3||a.failed?mood(a):'idle')}</span>`,a.topic||a.title,a.level?levels[a.level][0]:'New message',`lv${a.level||3}`)).join('')+more(door.length-most(8),'ask')||'<li class="hush">All clear</li>')}
   ${room('lounge','Break room',rest.length,machine()+plant(),rest.slice(0,most(6)).map(x=>person(x,`<span class="art">${seat(x,x.limit?'shut':'idle')}</span>`,x.topic||x.title,x.short||'Waiting on others')).join('')+more(rest.length-most(6),'waiting')||'<li class="hush">Empty</li>')}</div>
   <div id="person"></div>
   <p class="who">${makers.map(by=>`<span>${SVG('4 6 16 16','avatar',sprite({by,plain:1}))}${bodies[by].name}</span>`).join('')}<span>Same hat, same project</span></p>`;
  drawPerson();
  /* When an agent's state changes, it walks to its new room. */
  if(before.size)sheet.querySelectorAll('[data-person]').forEach(b=>{const li=b.closest('li'),o=before.get(b.dataset.person),r=li.getBoundingClientRect();if(!o){move(li,[{opacity:0},{opacity:1}],300);return}
    const x=o.left+o.width/2-r.left-r.width/2,y=o.top-r.top,far=Math.hypot(x,y);if(far<30)return;li.classList.add('walking');li.style.zIndex=2;move(li,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}],Math.min(1600,500+far*1.6),'ease-in-out').then(()=>{li.classList.remove('walking');li.style.zIndex=''})})}
function drawPerson(){const box=$('#person'),x=picked&&[...S.working,...S.waiting,...(only?doorList():[])].find(x=>x.id===picked);if(!box)return;if(!x){box.innerHTML='';return}
  const s=x.activity?agentState(x):x.why?{text:x.why[1],note:x.question}:S.stopped?.includes(x)?{text:`New message, ${ago(x.at)}`}:{text:x.short||'Waiting on others',note:x.note};
  box.innerHTML=`<div class="pcard">${figure(x,'idle')}<div class="t"><b>${esc(x.title)}</b><p>${esc(s.text)}${x.activity?.since?`, ${lasted(x.activity.since)}`:''}</p><p>${esc([(bodies[x.by]||bodies.other).name,x.project].join(' on '))}</p>${s.note?`<p>${esc(s.note)}</p>`:''}</div><div class="pbtns"><button class="quiet" data-readperson>Read message</button><button class="quiet" data-copychat="${esc(x.id)}">Copy chat</button><button class="quiet" data-open="${esc(x.id)}">Open in T3</button></div></div><div id="message"></div>`}
function pickPerson(id){const a=get(id);if(!only&&a&&isOpen(a))return go(()=>{view='ask';cur=id},-1);picked=picked===id?null:id;reading=null;sheet.querySelectorAll('[data-person]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.person===picked));shownKey=sheetKey();drawPerson();$('#person').scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}

/* ---------- drawing ---------- */
const backAt=list=>{const u=list.map(a=>a.until).filter(Boolean)[0];return u&&new Date(u*1000).toDateString()===new Date().toDateString()?'today at 9:00':'tomorrow at 9:00'};
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* The same button after a redraw, so the keyboard never loses its place. */
const mark=el=>{if(!el||el===document.body)return null;if(el.id)return `#${CSS.escape(el.id)}`;if(el.matches('[tabindex="-1"]'))return '[tabindex="-1"]';if(el.matches('summary'))return 'summary';if(el.classList.contains('read'))return '.read';if(el.tagName==='TEXTAREA')return 'textarea';
  const d=[...el.attributes].filter(a=>a.name.startsWith('data-'));return d.length?d.map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join(''):null};
function drawNav(){if(!S)return;const open=openAsks(),later=laterAsks(),n={backup:S.backup.length,working:S.working.length,waiting:S.waiting.length,finished:S.finished.length};
  const crumb=view==='ask'&&open.length?get(cur)?.topic:'';$('#crumb').innerHTML=`<span class="${crumb?'dim':''}">${view==='ask'?'Needs you':views[view][0]}</span>${crumb?`${I.chevron}<span>${esc(crumb)}</span>`:''}`;
  const state=JSON.stringify([open.map(a=>[a.id,a.topic,a.level,a.why,chosen(a).length,!!badJob(a)]),later.map(a=>[a.id,a.until]),n,S.working.map(w=>w.id),view,cur,moreLater,S.scanning]);
  if(state===navKey)return;navKey=state;const side=$('#side'),was=side.contains(document.activeElement)?mark(document.activeElement):null;
  const tab=(k,icon,name,end)=>`<button class="tab ${k==='ask'?'you':''}" data-view="${k}" aria-current="${view===k&&(k!=='ask'||!open.length)}">${icon}<span>${name}</span>${end}</button>`;
  $('#tabs').innerHTML=tab('ask',I.you,'Needs you',`<strong>${open.length}</strong>`);
  $('#more').innerHTML=Object.entries(views).map(([k,[name]])=>tab(k,I[k==='working'?'team':k],name,(k==='working'&&n.working?`<span class="stack">${S.working.slice(0,3).map(avatar).join('')}</span>`:'')+(k==='chats'||k==='models'?'':`<strong>${k==='backup'&&S.scanning?'…':n[k]}</strong>`))).join('');
  const item=a=>{const p=chosen(a).length;return `<button class="item" data-ask="${esc(a.id)}" aria-current="${view==='ask'&&a.id===cur}">${a.id==='backup'?`<span class="avatar">${I.shield}</span>`:avatar(a)}<span class="t"><b>${esc(a.topic)}</b>${badJob(a)?why(['alert','Not sent, try again']):a.level===1?why(a.why):''}${p?why(['check',`${p} of ${a.parts.length} picked`],'picked'):''}</span></button>`};
  rail.innerHTML=[1,2,3].map(l=>{const all=open.filter(a=>a.level===l);if(!all.length)return'';const folds=l===3&&open.length>all.length,shown=!folds||moreLater||(view==='ask'&&all.some(a=>a.id===cur));
    return `<section class="lvl l${l}"><h2>${folds?`<button data-more aria-expanded="${shown}"><span class="badge b${l}">${levels[l][0]}</span><span>${all.length}</span>${I.chevron}</button>`:`<span class="badge b${l}">${levels[l][0]}</span><span>${all.length}</span>`}</h2>${shown?all.map(item).join(''):''}</section>`}).join('')+
   (later.length?`<section class="lvl l3"><h2><span class="badge b3">${cap(backAt(later))}</span><span>${later.length}</span></h2>${later.map(a=>`<button class="item" data-back="${esc(a.id)}" title="Bring back now">${avatar(a)}<span class="t"><b>${esc(a.topic)}</b></span></button>`).join('')}</section>`:'');
  if(was&&document.activeElement===document.body)side.querySelector(was)?.focus({preventScroll:true})}

const sheetKey=()=>{if(view==='chats')return'chats';if(view==='models')return JSON.stringify(['models',S.models]);const a=view==='ask'&&get(cur);return JSON.stringify(view==='ask'?[a&&isOpen(a)?[key(a),a.level,a.why,badJob(a),wholeLock(a),a.parts.map(x=>!!lockOf(a,x)),openAsks().length>1,a.switch]:[openAsks().length,laterAsks().length,S.unread,!!S.error,S.working.length]]:[view,view==='working'?officeKey():S[view],view==='backup'&&S.scanning])};
function message(head,text,buttons='',art=''){sheet.innerHTML=`<div class="done">${art?`<div class="cheer">${art}</div>`:''}<h2 class="ask" tabindex="-1">${head}</h2><p class="where">${text}</p>${buttons?`<div class="sendrow">${buttons}</div>`:''}</div>`}
function drawSheet(){if(!S)return;shownKey=sheetKey();reading=null;grid.classList.toggle('roomy',view==='working');
  const a=view==='ask'?get(cur):null,on=view==='ask'?(a?key(a):''):view;if(on!==shownFor){shownFor=on;shownAt=performance.now()}
  if(view!=='ask')return drawList();
  const open=openAsks(),lateList=laterAsks(),later=lateList.length;
  if(!open.length||!a){
    if(S.unread&&!open.length)return message('Reading your threads…',`${count(S.unread,'thread')} to go. The first read takes about half a minute.`);
    const risk=S.backup.some(r=>r.group==='first'&&!r.plan);
    return message(later?'That’s it for now.':'You’re all caught up.',`${later?`${count(later,'question')} will come back ${backAt(lateList)}.`:'Every question has an answer.'} ${S.working.length?`${count(S.working.length,'thread')} still working.`:'No agents are running.'}`,
      (risk?'<button class="main" data-view="backup">Back up your work</button>':'')+(S.finished.length?`<button class="${risk?'quiet tall':'main'}" data-view="finished">Clear ${plural(S.finished.length,'finished thread')}</button>`:''),
      makers.map(by=>figure({by,plain:1},later?'idle':'done')).join(''))}
  const k=mine(a),lk=wholeLock(a),bad=badJob(a);
  const wait=(l,text)=>`<div class="note">${I.lock}<span>${text} ${esc(l.why)}.</span><button data-ask="${esc(l.on)}">Answer that first</button><button data-unlock>Answer anyway</button></div>`;
  let locked=0;
  const body=a.options.length?`<div class="answers">${a.options.map((o,i)=>`<button class="answer ${o.recommended?'best':''}" data-answer="${i}" ${lk?'disabled':''}><kbd>${i+1}</kbd><b>${esc(o.label)}${o.recommended?`<span class="badge b2">Recommended</span>`:''}${o.deletes?`<span class="badge bred">Deletes</span>`:''}</b><span class="because">${esc(o.detail)}</span></button>`).join('')}</div>`:
   a.parts.length?`<div class="answers">${a.parts.map((x,i)=>{const l=lockOf(a,x),shut=l||lk,del=x.deletes;return (l&&!lk&&!locked++?wait(l,'Locked rows wait for another answer:'):'')+
     `<div class="part ${shut?'locked':''}" role="group" aria-label="${esc(x.title)}"><kbd>${i+1}</kbd><div><b>${esc(x.title)}${x.recommended?`<span class="badge b2">Recommended</span>`:''}</b>${del?why(['trash',`Permanently deletes${x.size?` ${x.size}`:' this'}`],'t-red'):''}<span class="why"><span>${esc(x.detail)}</span></span></div>${shut?`<span class="lockmark">${I.lock}Locked</span>`:`<div class="yn"><button class="${del?'del':''}" data-part="${i}" data-v="1">${del?'Delete':'Yes'}</button><button data-part="${i}" data-v="0">${del?'Keep':'No'}</button></div>`}</div>`}).join('')}</div>`:'';
  sheet.innerHTML=`<header class="qhead"><div><h2 class="ask" tabindex="-1">${esc(a.question)}</h2><div class="meta"><span class="badge b${a.level}">${levels[a.level][0]}</span>${why(a.why)}<span>${esc(a.project)}${a.at?`, ${ago(a.at)}`:''}</span></div></div>${a.id==='backup'?'':figure(a,mood(a))}</header>
   ${bad?`<div class="note plainnote">${I.alert}<span><b>Your answer wasn’t sent.</b> ${esc(bad.error)}</span><button data-dismiss="${esc(bad.id)}">OK, answer again</button></div>`:''}<p class="where">${esc(a.context)}</p>${lk?wait(lk,'This one waits for another answer:'):''}${a.switch?`<label class="switch"><input type="checkbox" data-switch ${switches(a)?'checked':''}><span><b>Switch to ${esc(a.switch.name)} for this</b><span>${a.switch.why?`${esc(a.switch.why)}. `:''}Now on ${esc(a.switch.now)}. The chat stays on it afterwards.</span></span></label>`:''}${body}
   ${a.local?'':`<div class="own" id="own"><textarea rows="1" maxlength="6000" aria-label="${a.parts.length?'Add a note':'Write your own answer'}" placeholder="${a.parts.length?'Add a note (optional)':a.options.length?'Or write your own answer':'Write your answer'}"></textarea>${a.parts.length?'':'<button class="main" data-own>Send</button>'}</div>`}
   <div id="send" class="sendrow"></div><div id="message"></div>
   <div class="foot">${a.local?'':`<button data-act="message" title="M">${I.read}Read message</button><button data-copychat="${esc(a.id)}">${I.copy}Copy chat</button><button data-act="later" title="L">${I.tomorrow}Tomorrow</button>`}${a.id==='backup'?'':`<button data-act="open" title="O">${I.open}Open in T3</button>`}${open.length>1?'<button class="next" data-act="next">Skip</button>':''}</div>`;
  const t=sheet.querySelector('textarea');if(t){t.value=k.note;grow(t)}drawSend()}

function drawSend(){const a=get(cur),box=$('#send');if(!a||!box)return;const p=mine(a).picks,note=!!mine(a).note.trim();
  sheet.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',p[b.dataset.part]===(b.dataset.v==='1')));
  if(confirming){const {items,size}=confirming;box.hidden=false;box.className='confirm';box.setAttribute('role','alertdialog');box.setAttribute('aria-labelledby','ct');box.setAttribute('aria-describedby','cd');
    box.innerHTML=`<div><b id="ct">Permanently delete${size?` ${esc(size)}`:' this'}?</b><p id="cd">${esc(items.map(x=>x.title||x.label).join('. '))}. You get ${S.undo_delete||20} seconds to undo, then the agent is told to go ahead.</p></div><div class="cbtns"><button class="quiet tall" data-cancel>Go back</button><button class="main danger" data-confirm>${I.trash}Delete${size?` ${esc(size)}`:''}</button></div>`;return}
  for(const n of ['role','aria-labelledby','aria-describedby'])box.removeAttribute(n);
  box.className='sendrow';box.hidden=!a.parts.length;if(!a.parts.length)return;
  const n=chosen(a).length,d=dels(a).map(c=>c.x),size=sizes(d),ready=(n||note)&&!wholeLock(a);
  box.innerHTML=`<button class="main ${d.length?'danger':''}" data-send ${ready?'':'disabled'}>${d.length?`${I.trash}Delete ${esc(size||plural(d.length,'item'))}${n>d.length?` and send ${n-d.length} more`:''}`:n?`Send ${plural(n,'answer')}`:note?'Send note':'Send answers'}</button><span class="preview">${n||note?`Sends:<span class="exact">${esc(replyText(a))}</span>`:'Answer as many as you like.'}</span>`}

/* Which model does the board's own work. It only ever changes when you pick one here. */
const jobs3=[['read','Summaries and questions','Reads your threads while the board is open. Haiku uses the least of your limit, but it can misjudge what is urgent.'],
  ['suggest','Suggest button in T3','Judges the message you are writing and suggests a model for it. One small call each time you click it.'],
  ['plan','Backup plans','Runs the planning thread that “Plan backup” starts.']];
function drawModels(){const {tiers,picked}=S.models;sheet.innerHTML=`<div class="lhead"><h2 tabindex="-1">Models</h2></div><p class="lead">Which Claude model does the board’s own work. Your chats keep the model you picked in T3.</p>
   <ul class="rows models">${jobs3.map(([role,name,text])=>`<li><span class="t"><b id="m-${role}">${name}</b><small>${text}</small></span><div class="seg" role="group" aria-labelledby="m-${role}">${[...tiers,...(role==='plan'?[{id:'default',name:'T3’s default'}]:[])].map(t=>`<button data-role="${role}" data-model="${t.id}" aria-pressed="${picked[role]===t.id}">${esc(t.name)}</button>`).join('')}</div></li>`).join('')}</ul>`}
async function pickModel(role,model){if(S.models.picked[role]===model)return;const now=await act1(async()=>{try{return await api('/api/models',{role,model})}catch(e){say(e.message,6000);return null}});
  if(!now)return;S={...S,models:now};redraw();sheet.querySelector(`[data-role="${role}"][data-model="${model}"]`)?.focus({preventScroll:true})}
const switchKey=a=>key(a)+a.switch.tier,switches=a=>!!a.switch&&switched.has(switchKey(a));
function drawList(){if(view==='chats')return drawChats();if(view==='models')return drawModels();const [,c]=views[view],list=S[view];sheet.style.setProperty('--c',`var(--${c})`);const n=list.length;
  const head=(t,l)=>`<div class="lhead"><h2 tabindex="-1">${t}</h2></div><p class="lead">${l}</p>`;
  const row=(t,s,end='',hot='')=>`<li class="${hot}"><span class="t"><b>${esc(t)}</b><small>${esc(s)}</small></span>${end}</li>`;
  const openBtn=x=>`<button class="quiet" data-open="${esc(x.id)}" aria-label="Open the project of ${esc(x.title)} in T3">Open project</button>`;
  if(view==='backup'){if(S.scanning)return message('Checking your projects…','Looking for work that exists only on this PC.');if(!n)return message('Nothing stands out.','No project has unpushed commits or a pile of uncommitted changes.');
    const names={first:'Protect first',soon:'Next'};
    sheet.innerHTML=head(`${count(n,'project')} ${n===1?'has':'have'} work only on this PC`,'If this drive fails, that work is gone. Planning a backup starts a T3 thread that proposes a plan. Nothing is committed or pushed until you approve it there.')+
     ['first','soon','older'].map(g=>{const some=list.filter(r=>r.group===g);if(!some.length)return'';const ul=`<ul class="rows">${some.map(r=>row(r.name,r.detail,r.plan?`<span class="planned">${I.check}Plan started</span>`:`<button class="quiet ${g==='first'?'strong':''}" data-plan="${esc(r.path)}" aria-label="Plan a backup of ${esc(r.name)}">Plan backup</button>`,g==='first'?'hot':'')).join('')}</ul>`;return g==='older'?`<details><summary><span></span>${plural(some.length,'less urgent project')}</summary>${ul}</details>`:`<h3 class="group">${names[g]}</h3>${ul}`}).join('')}
  else if(view==='working')drawOffice();
  else if(view==='waiting'){if(!n)return message('Nothing is waiting on others.','Threads that wait for a review, a person or a usage limit show up here.');
    sheet.innerHTML=head(`${count(n,'thread')} waiting on something else`,'You can’t move these along from here, unless a row says so.')+`<ul class="rows">${list.map(x=>row(x.title,`${x.project}, ${ago(x.at)}. ${x.note}`,x.on&&get(x.on)?`<button class="quiet strong" data-ask="${esc(x.on)}">Answer what it needs</button>`:openBtn(x))).join('')}</ul>`}
  else{if(!n)return message('Nothing to clear.','Finished threads collect here as agents complete them.');
    const over=list.filter(x=>x.outdated),rest=list.filter(x=>!x.outdated),li=x=>`<li><label><input type="checkbox" data-tick="${esc(x.id)}" data-rev="${esc(x.rev)}" ${unticked.has(x.id)?'':'checked'}><span class="t"><b>${esc(x.title)}</b><small>${esc(x.project)}, ${ago(x.at)}. ${esc(x.note)}</small></span></label></li>`;
    sheet.innerHTML=`<div class="cheer aside">${rest.concat(over).slice(0,3).map(x=>figure(x,'done')).join('')}</div>`+head(`${count(n,'thread')} look${n===1?'s':''} finished`,'Clearing hides them from this board only. They stay in T3, and come back here if they get a new message.')+
     `<ul class="rows">${over.length?`<li class="group">Overtaken by newer work</li>${over.map(li).join('')}`:''}${rest.length?`<li class="group">Done, with nothing left to answer</li>${rest.map(li).join('')}`:''}</ul><div class="sticky"><button class="main" id="clear"></button></div>`;drawClear()}}
const ticked=()=>[...sheet.querySelectorAll('[data-tick]:checked')].map(b=>({id:b.dataset.tick,rev:b.dataset.rev}));
function drawClear(){const b=$('#clear'),n=ticked().length;if(b){b.textContent=`Clear ${plural(n,'thread')}`;b.disabled=!n}}
function drawFoot(){const f=$('#foot'),bits=[];
  if(offline)bits.push(`${I.alert}<span>The board’s server has stopped. Start it again and this page will continue.</span>`);
  else if(S?.error)bits.push(`${I.alert}<span>Couldn’t read the newest messages: ${esc(S.error)}</span><button data-reread>Try again</button>`);
  else if(S?.unread)bits.push(`<span>Reading ${plural(S.unread,'thread')}…</span>`);
  if(S?.unreadable)bits.push(`<span>${plural(S.unreadable,'thread')} couldn’t be read, so ${S.unreadable===1?'it isn’t':'they aren’t'} shown here.</span>`);
  const html=bits.join('');if(f.dataset.html!==html){f.dataset.html=html;f.innerHTML=html}drawNotices()}
/* Anything that didn't go out stays here until you've seen it. */
function drawNotices(){const box=$('#notices'),on=view==='ask'&&get(cur)&&badJob(get(cur))?.id,list=(S?.jobs||[]).filter(j=>['failed','moved'].includes(j.state)&&!undone.has(j.id)&&j.id!==on);
  const html=list.map(j=>`<div class="note plainnote">${I.alert}<span><b>Not sent: ${esc(j.text)}.</b> ${esc(j.error)}</span><button data-dismiss="${esc(j.id)}">Dismiss</button></div>`).join('');if(box.dataset.html!==html){box.dataset.html=html;box.innerHTML=html}}

/* A redraw that keeps your place: focus, cursor, scroll, open message, open confirmation. */
function redraw(){const el=document.activeElement,inside=sheet.contains(el),was=inside?mark(el):null,sel=el?.tagName==='TEXTAREA'?[el.selectionStart,el.selectionEnd,el.scrollTop]:null,same=shownFor;
  const msg=reading&&$('#message'),old=msg&&{id:reading,html:msg.innerHTML,top:msg.firstChild?.scrollTop||0},open=!!sheet.querySelector('details[open]'),y=scrollY,ask=confirming;
  drawSheet();
  if(shownFor!==same){if(ask){confirming=null;drawSend();sheet.querySelector('.ask')?.focus({preventScroll:true});say('The agent wrote again, so nothing was sent. Read the new question first.',6000)}return}
  if(ask&&confirming!==ask)confirming=ask;
  if(open)sheet.querySelector('details')?.setAttribute('open','');
  if(old&&$('#message')){reading=old.id;$('#message').innerHTML=old.html;if($('#message').firstChild)$('#message').firstChild.scrollTop=old.top}
  if(scrollY!==y)scrollTo(0,y);
  if(was&&!sheet.contains(document.activeElement)){const now=sheet.querySelector(was)||sheet.querySelector('[tabindex="-1"]');now?.focus({preventScroll:true});if(sel&&now?.tagName==='TEXTAREA'){now.setSelectionRange(sel[0],sel[1]);now.scrollTop=sel[2]}}}

/* ---------- moving around ---------- */
const move=(e,f,ms,ease='cubic-bezier(.2,.8,.2,1)')=>calm.matches?Promise.resolve():e.animate(f,{duration:ms,easing:ease}).finished.catch(()=>{});
/* One thing at a time: while busy, other actions are ignored or wait. */
const settled=()=>!busy&&performance.now()-shownAt>600;
const idle=async()=>{while(busy)await sleep(25)};
async function go(change,dir=1){if(busy)return;busy=true;confirming=null;
  try{await Promise.all([...sheet.children].map(e=>move(e,[{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-28*dir}px)`}],110,'ease-in')));
    change();fix();shownFor='';drawNav();drawSheet();drawNotices();if(scrollY>0)scrollTo(0,0);sheet.querySelector('[tabindex="-1"]')?.focus({preventScroll:true})}
  finally{busy=false}
  [...sheet.children].forEach(e=>move(e,[{opacity:0,transform:`translateX(${36*dir}px)`},{opacity:1,transform:'none'}],240))}
/* Keep the current question valid. */
function fix(){const o=openAsks();if(!o.some(a=>a.id===cur))cur=o[0]?.id??null}
function nextAfter(id){const o=openAsks(),i=o.findIndex(a=>a.id===id),rest=o.filter(a=>a.id!==id);return rest[Math.min(Math.max(i,0),rest.length-1)]?.id??null}

/* Corner messages: news on top, and below it the newest action that can still be undone. */
function drawSlot(){const p=undos.at(-1);
  slot.innerHTML=(info?`<div class="toast plain"><span title="${esc(info)}">${esc(info)}</span></div>`:'')+(p?`<div class="toast"><span title="${esc(p.text)}">${esc(p.text)}</span><button data-undo>Undo</button><i></i></div>`:'');
  const bar=slot.querySelector('i');if(bar){bar.style.animationDuration=`${p.ms}ms`;bar.style.animationDelay=`${p.at-performance.now()}ms`}}
function say(text,ms=3200){info=text;clearTimeout(infoTimer);infoTimer=setTimeout(()=>{info=null;drawSlot()},ms);drawSlot()}
function hold(text,fn,ms){const p={text,fn,ms,at:performance.now()};undos.push(p);setTimeout(()=>{p.over=true;undos=undos.filter(x=>x!==p);drawSlot()},ms);drawSlot()}
let undoing=Promise.resolve();
/* Undo presses line up, so pressing U twice undoes two answers. */
function undo(){undoing=undoing.then(async()=>{await idle();const p=undos.pop();if(!p)return;drawSlot();
  try{await p.fn()}catch(e){if(!e.status&&!p.over){undos.push(p);drawSlot();say('Couldn’t undo. Press Undo again.',6000)}else say(e.message,6000)}});return undoing}

/* ---------- doing things ---------- */
/* Every action runs through here: one request at a time, and "busy" always ends. */
async function act1(work){if(busy)return false;busy=true;try{return await work()}finally{busy=false}}
async function send(a,text,label,deletes){const k=key(a);
  const job=await act1(async()=>{try{return(await api('/api/answer',{id:a.id,rev:a.rev,text,label,deletes,...(switches(a)?{model:a.switch.tier}:{})})).job}catch(e){confirming=null;say(`Not sent. ${e.message}`,8000);return null}});
  if(!job){if(job===null)redraw();return}
  jobSeen.set(job,'queued');jobName.set(job,a.topic);const next=nextAfter(a.id),row=rail.querySelector(`[data-ask="${CSS.escape(a.id)}"]`);gone.add(k);
  hold(switches(a)?`${label} (on ${a.switch.name})`:label,async()=>{await api('/api/cancel',{job});undone.add(job);jobSeen.delete(job);gone.delete(k);await idle();await go(()=>{view='ask';cur=a.id},-1);poll()},(deletes?S.undo_delete:S.undo)*1000-400);
  if(row&&!calm.matches){row.style.overflow='hidden';row.animate([{height:row.offsetHeight+'px',opacity:1},{height:0,opacity:0,paddingBlock:0}],{duration:190,easing:'ease-in',fill:'forwards'})}
  await go(()=>{cur=next})}
/* Nothing is deleted without this step. What it will send is fixed when it opens. */
function askFirst(a,items,size,text,label){confirming={id:a.id,rev:a.rev,items,size,text,label};drawSend();$('[data-cancel]').focus()}
function confirmDelete(){const c=confirming,a=get(cur);if(!c||busy)return;if(!a||a.id!==c.id||a.rev!==c.rev){confirming=null;redraw();return}send(a,c.text,c.label,true)}
function goBack(){confirming=null;drawSend();(sheet.querySelector('[data-send]')||sheet.querySelector('.ask'))?.focus()}
const blocked=a=>{if(!wholeLock(a))return false;say('This waits for another answer. Choose “Answer anyway” to go ahead.',5000);return true};
function choose(i){const a=get(cur),o=a?.options[i],b=sheet.querySelector(`[data-answer="${i}"]`);if(!o||!b||!settled()||confirming||blocked(a))return;
  if(o.plan)return backup(a,o);
  if(o.deletes)return askFirst(a,[o],'',replyText(a,o),o.label);
  b.classList.add('picked');send(a,replyText(a,o),o.label,false)}
async function backup(a,o){const k=key(a);
  const jobs=await act1(async()=>{const list=[];try{if(o.plan.length)for(const path of o.plan)list.push((await api('/api/plan',{path})).job);else await api('/api/skip-backup',{on:true});return list}
    catch(e){for(const job of list)await api('/api/cancel',{job}).catch(()=>{});say(e.message,8000);return null}});
  if(!jobs)return;gone.add(k);for(const j of jobs)jobSeen.set(j,'queued');
  hold(o.label,async()=>{let late=null;for(const job of jobs)try{await api('/api/cancel',{job});undone.add(job)}catch(e){late=e}if(!jobs.length)await api('/api/skip-backup',{on:false});if(late)throw late;gone.delete(k);await idle();await go(()=>{view='ask';cur=a.id},-1);poll()},S.undo*1000-400);
  await go(()=>{cur=nextAfter(a.id)})}
function part(i,v){const a=get(cur),x=a.parts[i],p=mine(a).picks;if(busy||!x||lockOf(a,x)||wholeLock(a))return;confirming=null;
  if(v===undefined)v=p[i]===undefined?true:p[i]?false:undefined;else if(p[i]===v)v=undefined;if(v===undefined)delete p[i];else p[i]=v;keep(a.id);drawSend();drawNav()}
function sendParts(){const a=get(cur);if(!settled()||confirming||!a||blocked(a))return;const c=chosen(a),d=dels(a).map(c=>c.x);if(!c.length&&!mine(a).note.trim())return;const text=replyText(a);
  if(d.length)askFirst(a,d,sizes(d),text,`Delete ${sizes(d)||plural(d.length,'item')}: ${a.topic}`);else send(a,text,c.length?`${a.topic}: ${plural(c.length,'answer')}`:`${a.topic}: note`,false)}
function own(){const a=get(cur);if(!settled()||confirming||!a||blocked(a))return;const t=mine(a).note.trim();t&&send(a,t,`${a.topic}: ${t}`,false)}
async function later(a,on=true){const k=key(a),done=await act1(async()=>{try{await api('/api/later',{id:a.id,rev:a.rev,on});return true}catch(e){say(e.message,6000);return false}});if(!done)return;
  const next=on?nextAfter(a.id):a.id;laterNow.set(k,on);if(on)hold(`${a.topic}: tomorrow at 9:00`,async()=>{await api('/api/later',{id:a.id,rev:a.rev,on:false});laterNow.set(k,false);await idle();await go(()=>{view='ask';cur=a.id},-1)},10000);
  await go(()=>{view='ask';cur=next},on?1:-1)}
function step(d){if(view!=='ask')return go(()=>{view='ask'},d);const o=openAsks();if(o.length>1)go(()=>{cur=o[(o.findIndex(a=>a.id===cur)+d+o.length)%o.length].id},d)}
async function openProject(id){if(host){tell({type:'open-thread',id});return}say('Opening the project in T3…');try{await api('/api/open',{id})}catch(e){say(e.message,6000)}}
/* A small, safe Markdown view: code is left exactly as written, and everything is escaped. */
const md=t=>t.split(/(```[\s\S]*?(?:```|$)|`[^`\n]+`)/).map((s,i)=>i%2?s.startsWith('```')?`<code class="block">${esc(s.replace(/^```[^\n]*\n?/,'').replace(/```$/,''))}</code>`:`<code>${esc(s.slice(1,-1))}</code>`:
  esc(s).replace(/\*\*(?=\S)([^*\n]*?\S)\*\*/g,'<b>$1</b>').replace(/^#{1,4} +(.+)$/gm,'<b class="h">$1</b>').replace(/\[([^\]\n]+)\]\((?:&lt;)?(?:https?:|file:|t3-thread:|\/|[A-Za-z]:|#)[^)\n]*\)/g,'$1')).join('');
async function readMessage(id){const a=id?{id}:get(cur),box=$('#message');if(!a||!box)return;if(reading===a.id){reading=null;box.innerHTML='';return}
  reading=a.id;box.innerHTML='<p class="lead">Loading…</p>';let html;
  try{const d=await api(`/api/message?id=${a.id}`),list=d.messages.filter(m=>m.text);html=list.length?`<div class="read" tabindex="0" role="region" aria-label="Latest messages in ${esc(d.title)}">${list.map(m=>`<h3>${esc(m.who)}, ${ago(m.at)}</h3><div>${md(m.text)}</div>`).join('')}</div>`:'<p class="lead">There are no messages to show.</p>'}
  catch(e){html=`<p class="lead">${esc(e.message)}</p>`}
  const now=$('#message');if(reading!==a.id||!now)return;now.innerHTML=html;const r=now.querySelector('.read');if(!r)return;const h=r.querySelectorAll('h3');r.scrollTop=Math.max(0,h[h.length-1].offsetTop-r.offsetTop-12);
  if(!document.activeElement?.matches('textarea,input')){r.focus({preventScroll:true});r.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}}
function act(k){const a=get(cur);if(k==='next')step(1);else if(!a||a.id==='backup')return;else if(k==='open')openProject(a.id);else if(a.local)return;else if(k==='later'){if(settled()&&!confirming)later(a)}else if(k==='message')readMessage()}
function grow(t){t.style.height='46px';t.style.height=Math.min(t.scrollHeight+3,160)+'px';$('#own').classList.toggle('has',!!t.value.trim())}
async function plan(b,path){const r=S.backup.find(r=>r.path===path);if(!r)return;const job=await act1(async()=>{b.disabled=true;try{return(await api('/api/plan',{path})).job}catch(e){b.disabled=false;say(e.message,8000);return null}});if(!job)return;
  jobSeen.set(job,'queued');hold(`Plan a backup of ${r.name}`,async()=>{await api('/api/cancel',{job});undone.add(job);poll()},S.undo*1000-400);await poll()}
async function clearDone(){const list=ticked();if(!list.length)return;const ok=await act1(async()=>{try{await api('/api/hide',{threads:list,on:true});return true}catch(e){say(e.message,6000);return false}});if(!ok)return;
  hold(`Cleared ${plural(list.length,'thread')}`,async()=>{await api('/api/hide',{threads:list,on:false});await poll();await idle();await go(()=>{view='finished'},-1)},10000);await poll()}

app.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,a=S&&get(cur);
  if(d.ask){const t=get(d.ask);if(t&&(d.ask!==cur||view!=='ask')){if(isLater(t))return later(t,false);const o=openAsks(),f=view==='ask'&&o.findIndex(x=>x.id===d.ask)<o.findIndex(x=>x.id===cur)?-1:1;go(()=>{cur=d.ask;view='ask'},f)}}
  else if(d.copychat)takeChat(b,false);else if(d.savechat)takeChat(b,true);else if('morechats' in d){b.disabled=true;findChats(true)}
  else if(d.form){chat.form=d.form;keepChat();sheet.querySelectorAll('[data-form]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if(d.role)pickModel(d.role,d.model);
  else if(d.person)pickPerson(d.person);else if('readperson' in d)readMessage(picked);else if('everyone' in d){everyone=true;redraw()}
  else if(d.back)later(get(d.back),false);
  else if(d.view){if(d.view!==view)go(()=>{view=d.view},d.view==='ask'?-1:1)}
  else if('more' in d){moreLater=b.getAttribute('aria-expanded')!=='true';navKey='';drawNav()}
  else if(b.id==='fold')fold();
  else if(d.answer)choose(+d.answer);else if(d.part)part(+d.part,d.v==='1');
  else if('send' in d)sendParts();else if('confirm' in d)confirmDelete();else if('cancel' in d)goBack();
  else if('unlock' in d){a.parts.forEach(x=>unlocked.add(key(a)+x.title));unlocked.add(key(a));shownAt=performance.now();redraw();drawNav();sheet.querySelector('.ask')?.focus()}
  else if(d.dismiss){try{await api('/api/cancel',{job:d.dismiss})}catch{}undone.add(d.dismiss);drawNav();redraw();drawNotices();if(document.activeElement===document.body)sheet.querySelector('[tabindex="-1"]')?.focus({preventScroll:true})}
  else if('own' in d)own();else if(d.act)act(d.act);else if(d.open)openProject(d.open);else if('undo' in d)undo();
  else if(d.plan)plan(b,d.plan);else if(b.id==='clear')clearDone();
  else if('reread' in d){await api('/api/reread',{}).catch(()=>{});poll()}
  else if(b.id==='keys')$('#help').showModal();
  else if(b.id==='theme'){saved=app.classList.contains('dark')?'light':'dark';setTheme(saved==='dark');try{localStorage.boardTheme=saved}catch{}}});
app.addEventListener('change',e=>{if('switch' in e.target.dataset){const a=get(cur);if(a?.switch)e.target.checked?switched.add(switchKey(a)):switched.delete(switchKey(a));return}const o=e.target.dataset.opt;if(o){chat[o]=e.target.checked;keepChat();if(o==='helpers')findChats();else sheet.querySelector('.hint').hidden=!chat.work;return}const i=e.target.dataset.tick;if(i===undefined)return;e.target.checked?unticked.delete(i):unticked.add(i);drawClear()});
app.addEventListener('input',e=>{if(e.target.id==='find'){chat.q=e.target.value;chat.pending=true;$('[data-morechats]')?.remove();clearTimeout(chat.timer);chat.timer=setTimeout(()=>findChats(),220);return}const a=get(cur);if(e.target.tagName!=='TEXTAREA'||!a)return;mine(a).note=e.target.value;keep(a.id);grow(e.target);if(a.parts.length||confirming){confirming=null;drawSend()}});
/* If a question vanishes while you type, the rest of what you type must not run as shortcuts. Click, Tab or Escape to go on. */
addEventListener('pointerdown',()=>{deaf=false},true);
document.addEventListener('keydown',e=>{if($('#help').open||!S||only)return;
  if(deaf){if(e.key==='Tab'||e.key==='Escape')deaf=false;else if(!e.ctrlKey&&!e.metaKey&&!e.altKey)e.preventDefault();return}
  if(e.target.matches?.('input[type=search]')){if(e.key==='Escape'&&!e.target.value)sheet.querySelector('[tabindex="-1"]').focus();return}const a=get(cur),asking=view==='ask'&&a&&isOpen(a);
  if(e.target.tagName==='TEXTAREA'){if(e.key==='Escape')sheet.querySelector('[tabindex="-1"]').focus();if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(asking&&!e.repeat)a.parts.length?sendParts():own()}return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.repeat){if(e.key==='Enter'||e.key===' ')e.preventDefault();return}const k=e.key.toLowerCase();
  if(k==='escape'&&confirming)goBack();
  else if(k==='j')step(1);else if(k==='k')step(-1);else if(k==='u')undo();else if(k==='?')$('#help').showModal();else if(k==='\\')fold();
  else if(asking){
    if(/^[1-9]$/.test(k)){if(confirming||!settled())return;const i=k-1;
      if(a.options.length)choose(i);else if(a.parts[i])a.parts[i].deletes?sheet.querySelector(`[data-part="${i}"][data-v="0"]`)?.focus():part(i)}
    else if(k==='enter'&&a.parts.length&&!confirming){const b=e.target.closest('button');if(b&&!(b.dataset.part&&b.getAttribute('aria-pressed')==='true'))return;if(chosen(a).length){e.preventDefault();sendParts()}}
    else if(k==='r'&&!a.local){e.preventDefault();sheet.querySelector('textarea')?.focus()}
    else if(k==='l')act('later');else if(k==='o')act('open');else if(k==='m')act('message')}});

/* ---------- live updates ---------- */
let polling=null,touched=false;for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{touched=true},true);
function poll(){if(document.hidden)return Promise.resolve();return polling??=update().finally(()=>{polling=null})}
async function update(){let s;
  try{s=await api(only?'/api/office':'/api/state')}
  catch(e){if(e.status===403)return location.reload();if(e.status){if(S)S={...S,error:e.message};else message('The board can’t read T3.',esc(e.message))}else{offline=true;if(!S)message('The board isn’t running.','Start it and this page will continue.')}drawFoot();return}
  await idle();
  try{take(s)}catch(e){console.error(e);say('Something went wrong on this page. Reload it if it looks odd.',8000)}}
function take(s){const first=!S,typing=document.activeElement?.tagName==='TEXTAREA'&&sheet.contains(document.activeElement);offline=false;S=s;
  if(typeof present!=='undefined')present=new Set([...s.asks,...s.working,...s.waiting,...(s.stopped||[])].map(x=>x.id));
  const sent=[];
  for(const j of s.jobs){const was=jobSeen.get(j.id);jobSeen.set(j.id,j.state);if(undone.has(j.id))continue;
    if(j.state==='sent'&&j.thread)forget(j.thread,j.rev);
    if(['failed','moved'].includes(j.state)&&j.thread)gone.delete(`${j.thread}|${j.rev}`);
    if(was&&was!==j.state&&j.state==='sent')sent.push(jobName.get(j.id)||get(j.thread)?.topic||j.text);
    if(first&&j.state==='queued'&&j.left>1)hold(j.text,async()=>{await api('/api/cancel',{job:j.id});undone.add(j.id);poll()},j.left*1000-400)}
  if(sent.length)say(`Sent: ${sent.join(', ')}`);
  const before=cur;if(!touched)cur=null;fix(); // until you do something, show the top question
  if(first){drawNav();drawSheet()}
  else if(touched&&view==='ask'&&before&&before!==cur){ // the question on screen is gone
    if(typing||confirming)deaf=true;navKey='';go(()=>{});say(typing?'That thread moved on. What you wrote is kept with it.':'That thread moved on, so its question is gone.',6000)}
  else{drawNav();if(sheetKey()!==shownKey)redraw()}
  drawFoot()}
function setTheme(d){app.classList.toggle('dark',d);document.documentElement.style.background=d?'#0a0a0a':'#fff';document.documentElement.style.colorScheme=d?'dark':'light';$('#theme').innerHTML=d?I.sun:I.moon;$('#theme').setAttribute('aria-label',d?'Use light theme':'Use dark theme')}
$('#fold').innerHTML=I.panel;$('#keys').innerHTML=I.keys;
function fold(){const s=app.classList.toggle('solo');try{localStorage.boardFold=s?1:''}catch{}}
try{if(localStorage.boardFold)app.classList.add('solo')}catch{}
/* ---------- inside T3 ----------
   T3's window shows the board as one of its pages. Then T3 has the title bar, picks light or dark, and opens threads itself.
   The server only lets T3's own window embed this page, and messages from anyone else are ignored. */
const host=window!==parent&&location.ancestorOrigins?.length===1?location.ancestorOrigins[0]:null;
function tell(m){parent.postMessage({board:'where-was-i',...m},host)}
let saved;try{saved=localStorage.boardTheme}catch{}
if(host){app.classList.add('inside');saved=new URLSearchParams(location.search).get('theme')==='dark'?'dark':'light';
  addEventListener('message',e=>{if(e.source!==parent||e.origin!==host||e.data?.board!=='where-was-i')return;const m=e.data;
    if(m.type==='theme'){saved=m.dark?'dark':'light';setTheme(!!m.dark)}else if(m.type==='fold')fold();else if(m.type==='keys'&&!$('#help').open)$('#help').showModal()});
  // T3's own shortcuts, such as Ctrl+K, keep working while the board has the keyboard. Editing keys stay here.
  addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey||e.altKey)||e.getModifierState('AltGraph')||e.isComposing||['Control','Alt','Meta','Shift'].includes(e.key))return;
    const edits=(e.ctrlKey||e.metaKey)&&!e.altKey&&(/^[acvxyz]$/i.test(e.key)||/^(Arrow|Backspace|Delete|Home|End|Enter|Insert)/.test(e.key));if(edits)return;
    e.preventDefault();tell({type:'key',key:e.key,code:e.code,ctrlKey:e.ctrlKey,metaKey:e.metaKey,altKey:e.altKey,shiftKey:e.shiftKey})})}
const sys=matchMedia('(prefers-color-scheme:dark)');setTheme(saved?saved==='dark':sys.matches);sys.addEventListener('change',e=>{if(!saved)setTheme(e.matches)});
const phone=matchMedia('(max-width:700px)'),place=()=>phone.matches?app.insertBefore($('#side'),$('#help')):app.prepend($('#side'));place();phone.addEventListener('change',place);
if(only){view='working';document.title='Office';for(const s of ['#side','#fold','.sep','#keys'])$(s).hidden=true}
message(only?'Opening the office…':'Opening your threads…','');if(host)tell({type:'ready'});poll();setInterval(poll,4000);document.addEventListener('visibilitychange',poll);

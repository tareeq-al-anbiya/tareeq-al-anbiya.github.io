/* ===== Road of the Prophets: the game =====
   save = what lasts (settings, seals, faded pages, trials passed), kept in this browser.
   S    = the stop or trial being played now, as plain data. V = which view is showing. */
{
const $=i=>document.getElementById(i),KEY='road-of-prophets-2',OLD='road-of-prophets-1',PKEY='road-of-prophets-players',root=document.documentElement;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* Players who share this device. Names and progress never leave it. The first player keeps the original key, so older saved games still open */
let who={on:'',list:[{id:'',n:''}]};
try{const w=JSON.parse(localStorage.getItem(PKEY)),l=(w?.list||[]).filter(p=>p&&typeof p.n=='string'&&typeof p.id=='string');if(l.length)who={on:l.some(p=>p.id===w.on)?w.on:l[0].id,list:l.map(p=>({id:p.id,n:p.n.slice(0,20)}))}}catch(e){}
const keyOf=id=>id?KEY+'-'+id:KEY,keepWho=()=>{try{localStorage.setItem(PKEY,JSON.stringify(who))}catch(e){}};
const player=()=>who.list.find(p=>p.id===who.on),pname=p=>p.n||'Player '+(who.list.indexOf(p)+1);
const save={};
const readSave=()=>{for(const k in save)delete save[k];Object.assign(save,{set:{lvl:'seeker',size:0,hc:false,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,easy:false,snd:true,all:false,day:true},seal:{},fade:{},gate:{},weak:{},intro:0,sess:null,last:''});
 try{const o=JSON.parse(localStorage.getItem(keyOf(who.on))),v1=who.on?null:JSON.parse(localStorage.getItem(OLD));
 if(o){Object.assign(save.set,o.set);for(const k of['seal','fade','gate','weak','intro','sess','last','chk'])if(o[k])save[k]=o[k]}
 else if(v1?.set)for(const k of['size','hc','calm','easy','snd'])if(k in v1.set)save.set[k]=v1.set[k]}catch(e){}};
readSave();
const keep=()=>{save.sess=S;try{localStorage.setItem(keyOf(who.on),JSON.stringify(save))}catch(e){}};
/* Levels change the help given, never the knowledge needed */
const LV={support:{n:'Supported',li:6,opt:3,decoy:.5,count:1,free:1,miss:2,tr:1,ay:0},seeker:{n:'Seeker',li:4,opt:4,decoy:1,count:1,free:0,miss:0,tr:1,ay:1},scholar:{n:'Scholar',li:3,opt:4,decoy:1,count:0,free:0,miss:-1,tr:0,ay:2}};
const lv=()=>LV[save.set.lvl]||LV.seeker;
let S=null,V='map';
const say=t=>{$('live').textContent='';if(t)setTimeout(()=>$('live').textContent=t.replace(/<[^>]+>/g,''),60)};
const rnd=n=>Math.random()*n|0,shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const mix=a=>{if(new Set(a).size<2)return a;let b;do b=shuffle(a);while(b.every((v,i)=>v===a[i]));return b};
const pl=(n,w)=>`${n} ${w}${n==1?'':'s'}`,idx=id=>STOPS.findIndex(s=>s.id==id),list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);

/* References: q2:30-34, b3326, m2996 */
const refs=r=>(r||'').split(' ').filter(Boolean).map(x=>{const v=x.slice(1);return{r:x,...x[0]=='q'?{t:`Qur'an ${v.replace('-','–')}`,u:`https://quran.com/${v.replace(':','/')}`}:x[0]=='b'?{t:`Sahih al-Bukhari ${v}`,u:`https://sunnah.com/bukhari:${v}`}:x[0]=='t'?{t:`Jami' at-Tirmidhi ${v}`,u:`https://sunnah.com/tirmidhi:${v}`}:{t:`Sahih Muslim ${v}`,u:`https://sunnah.com/muslim:${v}`}}});
const nm=s=>s.n+(s.h?' ﷺ':'');
/* Recitation. One player for the whole game. It works through a blob, so it needs no range requests, and starts from the tap itself, as phones require */
const EAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="e" fill="currentColor" d="M17 20c-.29 0-.56-.06-.76-.15-.71-.37-1.21-.88-1.71-2.38-.51-1.56-1.47-2.29-2.39-3-.79-.61-1.61-1.24-2.32-2.53C9.29 10.98 9 9.93 9 9c0-2.8 2.2-5 5-5s5 2.2 5 5h2c0-3.93-3.07-7-7-7S7 5.07 7 9c0 1.26.38 2.65 1.07 3.9.91 1.65 1.98 2.48 2.85 3.15.81.62 1.39 1.07 1.71 2.05.6 1.82 1.37 2.84 2.73 3.55.51.23 1.07.35 1.64.35 2.21 0 4-1.79 4-4h-2c0 1.1-.9 2-2 2zM7.64 2.64L6.22 1.22C4.23 3.21 3 5.96 3 9s1.23 5.79 3.22 7.78l1.41-1.41C6.01 13.74 5 11.49 5 9s1.01-4.74 2.64-6.36zM11.5 9c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5-1.12-2.5-2.5-2.5-2.5 1.12-2.5 2.5z"/><rect class="s" x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/></svg>';
const ayatOf=r=>{const[c,a,b]=span(r);return Array.from({length:b-a+1},(_,i)=>c+':'+(a+i))};
const earName=r=>`Qur'an ${r.slice(1).replace('-',' to ')}`;
const ear=(r,t='',x='')=>`<button class="ear ${t?'b':''}" data-play="${r}" data-from="${x}" data-t="${t}" aria-label="${t||'Listen to '+earName(r)}">${EAR}${t?`<span>${t}</span>`:''}</button>`;
const rec={a:null,ref:'',from:'',on:0,id:0,k:'',files:{},got:{},url:''};
const u32=n=>String.fromCharCode(n&255,n>>8&255,n>>16&255,n>>>24),SILENT='data:audio/wav;base64,'+btoa('RIFF'+u32(436)+'WAVEfmt '+u32(16)+'\x01\0\x01\0'+u32(8000)+u32(8000)+'\x01\0\x08\0data'+u32(400)+'\x80'.repeat(400));
/* When every ayah has its own file (AUDIO.one), the sound starts while the file is still coming, and the ayat on the open page are fetched quietly before anyone taps */
const recUrl=i=>`${AUDIO.dir||'audio'}/${AUDIO.files[i]}.mp3`;
const recFile=(i,signal)=>rec.files[i]=rec.files[i]||fetch(recUrl(i),{signal}).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>rec.got[i]=b).catch(e=>{delete rec.files[i];throw e});
let warm=[],warming=null;
function warmNext(){if(warming||!warm.length||(rec.ref&&!rec.on))return;const i=warm.shift();if(rec.got[i])return warmNext();const c=warming=new AbortController();recFile(i,c.signal).catch(()=>{}).then(()=>{if(warming==c)warming=null;warmNext()})}
function recWarm(){if(!AUDIO.one||navigator.connection?.saveData)return;const L=[],D=$('def'),add=x=>{if(x[0]=='q')ayatOf(x).forEach(k=>{const f=AUDIO.at[k]?.[0];if(f!=null&&!rec.got[f]&&!L.includes(f))L.push(f)})};
 if(card?.L&&!D.hidden)[...card.L.slice(card.n),...card.L.slice(0,card.n)].forEach(add);
 if(V=='stage')document.querySelectorAll('#panel [data-play],#panel [data-read]').forEach(b=>{const r=b.dataset.play||b.dataset.read;(r[0]=='@'?stepAyat(...r.slice(1).split(':')):r.split(' ')).forEach(add)});
 warm=L;warmNext()}
const recBusy=()=>!!rec.ref;
function recShow(){document.querySelectorAll('[data-play]').forEach(b=>{const on=b.dataset.play==rec.ref&&b.dataset.from==rec.from;b.classList.toggle('on',on&&rec.on);b.classList.toggle('wait',on&&!rec.on);const n=b.querySelector('span'),t=b.dataset.t;if(n)n.textContent=on?rec.on?'Stop':'Loading':t;b.setAttribute('aria-label',on?'Stop':t||'Listen to '+earName(b.dataset.play))});
 document.querySelectorAll('[data-aya]').forEach(d=>d.classList.toggle('now',!!rec.on&&d.dataset.aya==rec.k))}
function recStop(){rec.id++;rec.ref=rec.k=rec.from='';rec.on=0;rec.a?.pause();if(rec.url){URL.revokeObjectURL(rec.url);rec.url=''}setTimeout(warmNext,400);document.querySelectorAll('.mine.now').forEach(e=>e.classList.remove('now'));recShow()}
function recPlay(ref,from=''){if(rec.ref==ref&&rec.from==from)return recStop();recStop();const id=rec.id,L=ayatOf(ref),a=rec.a=rec.a||new Audio();rec.ref=ref;rec.from=from;recShow();
 a.onended=a.onerror=a.ontimeupdate=null;if(!AUDIO.one){a.src=SILENT;a.play().catch(()=>{})}
 const bad=()=>{if(id!=rec.id)return;recStop();note('The recitation did not load. Check your connection and try again.')};
 const go=n=>{if(id!=rec.id)return;if(n>=L.length)return recStop();const[f,o,z]=AUDIO.at[L[n]]||[];if(f==null)return bad();rec.on=0;recShow();
  const start=(src,fail)=>{if(id!=rec.id)return;if(rec.url)URL.revokeObjectURL(rec.url);rec.url=src.startsWith('blob:')?src:'';a.onerror=fail;a.src=src;rec.k=L[n];
   const M=AUDIO.mine[from.split('/')[0]];a.ontimeupdate=()=>{const t=a.currentTime*1000;document.querySelectorAll('.mine').forEach(e=>e.classList.toggle('now',!!M&&t>=M[1]-150&&t<=M[2]+150))};
   a.onended=()=>go(n+1);if(M&&from.endsWith('/near'))a.addEventListener('loadedmetadata',()=>{if(id==rec.id)a.currentTime=M[0]/1000},{once:true});
   a.play().then(()=>{if(id!=rec.id)return;rec.on=1;recShow();if(n)document.querySelector('.seg.now')?.scrollIntoView({block:'start',behavior:save.set.calm?'auto':'smooth'});if(n+1<L.length){const x=AUDIO.at[L[n+1]]?.[0];if(!AUDIO.one)recFile(x).catch(()=>{});else if(!rec.got[x])warm=[x,...warm.filter(y=>y!=x)]}warmNext()}).catch(fail)};
  const blob=B=>start(URL.createObjectURL(new Blob([B.slice(o,o+z)],{type:'audio/mpeg'})),bad),whole=()=>recFile(f).then(blob).catch(bad);
  if(rec.got[f])return blob(rec.got[f]);if(!AUDIO.one||from.endsWith('/near'))return whole();
  warming?.abort();warming=null;delete rec.files[f];let fell=0;start(recUrl(f),()=>{if(id!=rec.id||fell)return;fell=1;whole()})};go(0)}
let noteT;const note=t=>{let e=$('note');if(!e){e=document.createElement('p');e.id='note';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>e.hidden=true,6000)};
const isQ=x=>x.r[0]=='q',nums=L=>L.map(x=>x.r.slice(1).replace('-','–')).join(', ');
const refHTML=r=>{const L=refs(r),Q=L.filter(isQ),H=L.filter(x=>!isQ(x)),b=(M,t)=>M.length?`<button class="rfb" data-read="${M.map(x=>x.r).join(' ')}">${t}</button>`:'';return L.length?`<div class="rf">${b(Q,"Qur'an "+nums(Q))}${b(H,H.map(x=>x.t).join(', '))}</div>`:''};
/* The ayat are fetched once, straight after the page opens, so that cards appear at once */
document.fonts?.load?.('20px "Amiri Quran"','\u0628').catch(()=>{});
let AYA=window.VERSES||null;const ayaReady=AYA?Promise.resolve(AYA):fetch('verses.json').then(r=>r.json()).then(j=>AYA=j).catch(()=>AYA={});
const span=r=>{const m=r.match(/^q(\d+):(\d+)(?:-(\d+))?$/);return m&&[+m[1],+m[2],+(m[3]||m[2])]};
const surah=r=>'Surah '+SURAHS[span(r)[0]-1];

/* Sound: short effects made in the browser, no music */
let ac;
const audio=()=>{if(!save.set.snd||recBusy())return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();return ac}catch(e){}};
const tone=(f,t=.12,at=0,v=.12,ty='triangle')=>{const a=audio();if(!a)return;const o=a.createOscillator(),n=a.createGain(),s=a.currentTime+at;o.type=ty;o.frequency.value=f;n.gain.setValueAtTime(v,s);n.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(n).connect(a.destination);o.start(s);o.stop(s+t)};
const noise=(f,t,v,q=.7,ty='lowpass',at=0)=>{const a=audio();if(!a)return;const b=a.createBuffer(1,a.sampleRate*t|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource(),l=a.createBiquadFilter(),n=a.createGain(),w=a.currentTime+at;s.buffer=b;l.type=ty;l.frequency.setValueAtTime(f*.6,w);l.frequency.linearRampToValueAtTime(f,w+t*.4);l.frequency.linearRampToValueAtTime(f*.4,w+t);l.Q.value=q;n.gain.setValueAtTime(.001,w);n.gain.linearRampToValueAtTime(v,w+t*.35);n.gain.linearRampToValueAtTime(.001,w+t);s.connect(l).connect(n).connect(a.destination);s.start(w)};
const fx={tap:()=>tone(520,.06,0,.07),good:()=>{tone(620,.1);tone(830,.16,.08)},bad:()=>{tone(190,.2,0,.12,'sine');noise(900,.35,.06)},
 wind:()=>noise(700,2.4,.12,2,'bandpass'),sea:()=>{noise(600,2.2,.2);noise(450,2.2,.16,.7,'lowpass',1.3)},water:()=>noise(1500,1.6,.07,1,'bandpass'),
 fire:()=>{for(let i=0;i<9;i++)noise(1800,.05,.12,1,'bandpass',i*.13+Math.random()*.08)},crowd:()=>{noise(420,2.4,.18,3,'bandpass');for(let i=0;i<4;i++)tone(900+i*130,.05,.3+i*.35,.03)},
 rumble:()=>{noise(110,2.6,.5);for(let i=0;i<5;i++)noise(90,.22,.55,1,'lowpass',.3+i*.42)}};
const applySet=()=>{const s=save.set;root.classList.toggle('hc',s.hc);document.body.classList.toggle('calm',s.calm);root.classList.toggle('easy',s.easy);root.classList.toggle('t1',s.size==1);root.classList.toggle('t2',s.size==2);$('snd').textContent=s.snd?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',s.snd)};

/* Prophets whose stories have been checked and may be played. Everyone else is locked and shown as coming soon.
   To open a prophet, add his id here, in the order of the road */
const READY=['adam'];
const ready=i=>READY.includes(STOPS[i].id),allReady=STOPS.every((s,i)=>ready(i)),RS=STOPS.filter((s,i)=>ready(i));

/* The stories come from walk.js, one step at a time */
STOPS.forEach(s=>s.r=WALK[s.id].map(w=>[w.t.join(' '),w.r]));

/* ===== Words you can tap. While the page is closed, meanings never give an answer away ===== */
const closed=()=>!!S&&['warm','play'].includes(S.st)&&!S.peek;
const WRE=WORDS.map(w=>w[1]?new RegExp('^(?:'+w[1]+')$','i'):null),WALL=new RegExp("(^|[^\\w'’-])("+WORDS.flatMap(w=>w[1]?w[1].split(/\|(?![^(]*\))/):[]).sort((a,b)=>b.length-a.length).join('|')+")(?![\\w-])",'gi');
const wordAt=t=>WRE.findIndex(x=>x&&x.test(t)),usable=i=>i>-1&&!(closed()&&WORDS[i][5]===0);
const found=t=>{const o=[];for(const m of t.matchAll(WALL)){const i=wordAt(m[2]);if(usable(i)&&!'no'.includes(WORDS[i][3]))o.push([i,m.index+m[1].length,m[2]])}return o};
const wspan=(i,t)=>{const e=document.createElement('b');e.className='w';e.dataset.w=i;e.setAttribute('role','button');e.setAttribute('aria-haspopup','dialog');e.tabIndex=0;e.textContent=t;return e};
function gloss(box,known=[]){
 const skip='button,a,input,label,summary,h1,h2,h3,.q,.steps,.hud,.sr,.rf,.say,.w,.ar,.kick,.wbw,.ay',tw=document.createTreeWalker(box,4),T=[],seen=new Set(known),L=[];while(tw.nextNode())if(!tw.currentNode.parentElement.closest(skip))T.push(tw.currentNode);
 for(const n of T){let at=0,f=null;const t=n.data;
  for(const[i,k,m]of found(t)){if(seen.has(i))continue;seen.add(i);L.push([i,m]);f=f||document.createDocumentFragment();f.append(t.slice(at,k),wspan(i,m));at=k+m.length}
  if(f){f.append(t.slice(at));n.replaceWith(f)}}
 if(L.length)box.insertAdjacentHTML('beforeend',`<section class="wn"><h2>${L.length>1?'Words':'Word'} on this page</h2><dl>${L.map(([i,m])=>`<div><dt>${headword(i,m)}</dt><dd>${meaning(i)}</dd></div>`).join('')}</dl></section>`)}
/* Show the word as the page has it when the word list files it under another name */
const headword=(i,m)=>{const h=WORDS[i][0].split(',')[0];return m.toLowerCase().slice(0,3)==h.toLowerCase().slice(0,3)?h:m[0].toUpperCase()+m.slice(1)};
/* In a story, a word is explained once, on the step where it first appears */
const met=(id,n)=>WALK[id].slice(0,n).flatMap(w=>found(w.t.join(' . ')).map(x=>x[0]));
let wfrom=null,wq='',wt='w',wall=false,card=null;
const meaning=i=>closed()&&WORDS[i][5]?WORDS[i][5]:WORDS[i][2];
/* Where each reference is used, in simple words */
const RIX={};{const add=(r,t,n)=>refs(r).forEach(x=>{(RIX[x.r]=RIX[x.r]||{t,n}).n=RIX[x.r].n||n});
 RS.forEach(s=>s.r.forEach(([t,r])=>add(r,t,s.n)));RS.forEach(s=>{const A=AYAT[s.id];add(A.r,`${A.x} “${A.c.map(c=>c[2]).join(' ')}”`,s.n);A.v.forEach(v=>add(v[2],v[1],s.n));s.bank.forEach(b=>add(b[4],b[3],s.n));s.test.forEach(t=>{if(t.ref)add(t.ref,t.why||'',s.n);(t.cards||[]).forEach(c=>add(c[2],c[0]+(/[.”?]$/.test(c[0])?'':'.')+(t.bins[c[1]].startsWith('No')||t.bins[c[1]].startsWith('It is not')?' ('+t.bins[c[1]]+'.)':''),s.n))})});add('b4937','Learning the Qur\'an.','');if(allReady){add('b5027','Learning the Qur\'an.','');add('b3461','Passing on what is true.','')}}
const SIX={};for(const k in WALK)WALK[k].forEach(w=>(w.s||[]).forEach(n=>(SIX[n[0]]=SIX[n[0]]||[]).push([n[1],n[2]])));
/* The reader: one ayah or one hadith at a time. First what it says, then what the tafsir says about it */
const tafOf=k=>{const seen=new Set();return[...(SIX[k]||[]),...(TAF[k]||[])].filter(x=>!seen.has(x[0])&&seen.add(x[0]))};
const itemsOf=r=>refs(r).flatMap(x=>isQ(x)?ayatOf(x.r).map(k=>'q'+k):[x.r]);
const stepAyat=(id,i)=>[...new Set([...itemsOf(WALK[id][i].r).filter(x=>x[0]=='q'),...(WALK[id][i].s||[]).map(n=>'q'+n[0])])];
const surahName=k=>SURAHS[k.split(':')[0]-1];
const readTitle=x=>x[0]=='q'?`${surahName(x.slice(1))} ${x.slice(1)}`:refs(x)[0].t;
/* The prayer said after each narrator's name. The form follows Sahih al-Bukhari's own wording: 'her', 'both of them' (also when the father was a companion), or 'him'. Urwah was of the generation after the companions */
const HON={her:'رَضِيَ اللهُ عَنْهَا',both:'رَضِيَ اللهُ عَنْهُمَا',him:'رَضِيَ اللهُ عَنْهُ',after:'رَحِمَهُ اللهُ'};
const HONS={"A'ishah":'her','Ibn Abbas':'both','Ibn Umar':'both','Abdullah ibn Amr':'both','Jabir ibn Abdullah':'both','Anas ibn Malik, from Abu Dharr':'both',"Abu Sa'id al-Khudri and Abu Hurayrah":'both','Urwah ibn az-Zubayr':'after'};
const readBody=x=>{if(x[0]!='q'){const h=HADITH[x];return h?`<section class="rq"><div class="rh"><h3>The hadith says</h3></div><p class="nar">Told by <b>${h[0]}</b> <span class="hon" lang="ar" dir="rtl">${HON[HONS[h[0]]||'him']}</span>${x[0]=='t'?'<br><small>Graded sahih by Ahmad Shakir and al-Albani</small>':''}</p>${h[1].map(([a,m])=>`<p class="q had" lang="ar">${a}</p><p class="mn">${m}</p>`).join('')}${h[2]?`<p class="src">Translation from <a href="https://sunnah.com/${x[0]=='b'?'bukhari':'muslim'}:${x.slice(1)}" target="_blank" rel="noopener">Sunnah.com</a></p>`:''}</section>`:'<p>This hadith could not be opened.</p>'}
 const k=x.slice(1),v=AYA?.[k],N=NOTE[k],T=N?N.map(n=>[n[1],n[2]]):tafOf(k);let en=v?.[1];if(en&&N)N.forEach(n=>en=en.replace(n[0],`<b>${n[0]}</b>`));const F=v?.[2],fn=F?.length?F:0;if(fn)en=en.replace(/\[(\d+)\]/g,'<sup>$1</sup>');
 return `<section class="rq"><div class="rh"><h3>The Qur'an says</h3>${ear(x,'Listen','rd')}</div>${v?`<p class="q" lang="ar">${v[0]}</p><p class="mn">${en}</p>${/[\w,]$/.test((v[1]||'').replace(/\[\d+\]$/,''))?'<p class="src">This sentence carries on in the next ayah.</p>':''}${F?`<p class="src">Saheeh International</p>`:''}${fn?`<details class="fnn"><summary>Translators' notes</summary>${fn.map((t,i)=>`<p><sup>${i+1}</sup> ${t}</p>`).join('')}</details>`:''}`:`<p>${AYA?'This ayah could not be loaded. Check your connection.':'Opening…'}</p>`}</section>${T.length?`<details class="rt" ${card?.taf?'open':''}><summary><b>${N?'What does this mean?':"A note from Tafsir as-Sa'di"}</b></summary>${N?N.map(n=>`<div class="nt"><p><b>“${n[0]}”</b></p><p>${n[1]}</p></div>`).join('')+'<p class="src">From Tafsir as-Sa\'di</p>':T.map(t=>`<p>${t[0]}</p>`).join('')}<details><summary>As-Sa'di's words in Arabic</summary>${T.map(t=>`<p class="q had" lang="ar">${t[1]}</p>`).join('')}</details></details>`:''}`};
function drawCard(){queueMicrotask(()=>{recShow();recWarm()});const c=card,D=$('def');D.className=c.k=='w'?'wb':'rd';root.classList.toggle('lock',c.k!='w');
 if(c.k=='w')D.innerHTML=`<p id="def-t" tabindex="-1"><b>${headword(c.i,c.m)}:</b> ${meaning(c.i)}</p><button class="b" id="def-x">Close</button>`;
 else{const x=c.L[c.n],n=c.L.length,last=c.n==n-1;D.innerHTML=`<div class="rtop"><h2 id="def-t" tabindex="-1">${readTitle(x)}</h2><button class="b" id="def-x">Close</button></div><div class="rbody">${readBody(x)}</div><div class="rfoot">${n>1?`<button class="b" data-a="turn:-1" ${c.n?'':'disabled'}>Back</button><span>${c.n+1} of ${n}</span>`:'<span></span>'}${last?'<button class="b go" data-a="shut:">Done</button>':'<button class="b go" data-a="turn:1">Next</button>'}</div>`;if(!AYA)ayaReady.then(()=>card===c&&drawCard())}
 D.hidden=false;$('def-t').focus({preventScroll:true})}
function openCard(c,el){fx.tap();wfrom=el;card=c;drawCard()}
const openRead=el=>{const r=el.dataset.read,L=r[0]=='@'?stepAyat(...r.slice(1).split(':')):itemsOf(r);openCard({k:'r',L,n:0},el)};
const openWord=el=>openCard({k:'w',i:+el.dataset.w,m:el.textContent},el);
function closeWord(ret){if($('def').hidden)return;if(rec.ref&&![...document.querySelectorAll('[data-play]')].some(b=>b.dataset.play==rec.ref&&b.dataset.from==rec.from&&!b.closest('#def')))recStop();$('def').hidden=true;root.classList.remove('lock');card=null;if(ret&&wfrom?.isConnected)wfrom.focus({preventScroll:true});wfrom=null}
/* Look it up: one search box for words, ayat and hadith */
const plain=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2\u0640]/g,'').replace(/[’‘ʻ`]/g,"'").replace(/[ٱأإآ]/g,'ا').replace(/ی|ى/g,'ي');
const hit=(t,q)=>q.split(/\s+/).every(w=>plain(t).includes(w));
const byAya=(a,b)=>{const x=span(a),y=span(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]};
const findRefs=(k,q)=>{const m=k=='q'&&q.match(/^(?:qur'an\s*)?(\d+)\s*[:.\s]\s*(\d+)$/),all=Object.keys(RIX).filter(r=>(r[0]=='q')==(k=='q'));
 return (m?all.filter(r=>{const s=span(r);return s[0]==m[1]&&s[1]<=+m[2]&&s[2]>=+m[2]}):q?all.filter(r=>{const e=RIX[r];if(k!='q')return hit(refs(r)[0].t+' '+HADITH[r][0]+' '+e.n+' '+HADITH[r][1].flat().join(' '),q);const s=span(r);let t=refs(r)[0].t+' '+surah(r)+' '+e.n+' '+e.t;for(let i=s[1];i<=s[2];i++)t+=' '+(AYA?.[s[0]+':'+i]||[]).join(' ');return hit(t,q)}):all).sort(k=='q'?byAya:(a,b)=>'bmt'.indexOf(a[0])-'bmt'.indexOf(b[0])||parseInt(a.slice(1))-parseInt(b.slice(1)))};
const cutAt=(t,n)=>t.length<=n?t:t.slice(0,t.lastIndexOf(' ',n))+'…';
const refRows=(k,q)=>{const f=findRefs(k,q),n=wall?f.length:40;return f.length?`<ul class="rl">${f.slice(0,n).map(r=>`<li><button data-read="${r}"><b>${refs(r)[0].t}</b><span>${k=='q'?surah(r):'Told by '+HADITH[r][0]}</span><small>${cutAt(k=='q'?RIX[r].t:HADITH[r][1][0][1],120)}</small></button></li>`).join('')}</ul>${f.length>n?`<button class="b" data-a="wall:">Show all ${f.length}</button>`:''}`:'<p>Nothing matches that. Try fewer letters, a name, or a number such as 2:30.</p>'};
const wordOk=i=>{if(allReady)return true;if(!AYA)return true;if(!wordOk.s){const t=RS.flatMap(s=>[...s.r.flat(),...WALK[s.id].flatMap(w=>w.q||[]),...s.bank.flat(2),JSON.stringify(s.test),s.lt,s.y,JSON.stringify(AYAT[s.id].v)]);Object.keys(RIX).forEach(r=>{if(r[0]=='q')ayatOf(r).forEach(k=>{t.push(AYA[k]?.[1]||'');(NOTE[k]||[]).forEach(n=>t.push(n[1]))});else t.push(HADITH[r][1].map(x=>x[1]).join(' '))});wordOk.s=new Set(found(t.join(' . ')).map(x=>x[0]));["Allah","Qur'an","Ayah, ayat","Surah","Hadith","Sahih","Tafsir","رَضِيَ اللهُ عَنْهُ"].forEach(n=>{const k=WORDS.findIndex(w=>w[0]==n);if(k>-1)wordOk.s.add(k)})}return wordOk.s.has(i)};
const wordRows=()=>{const q=plain(wq.trim());return Object.entries(WGROUPS).map(([g,t])=>{const r=WORDS.map((w,i)=>i).filter(i=>WORDS[i][3]==g&&wordOk(i)&&!(closed()&&WORDS[i][5]===0)&&(!q||hit(WORDS[i][0]+' '+meaning(i),q))).sort((a,b)=>WORDS[a][0].replace(/^'/,'').localeCompare(WORDS[b][0].replace(/^'/,'')));return r.length?`<h2>${t}</h2><dl class="wl">${r.map(i=>`<div><dt>${WORDS[i][0]}</dt><dd>${meaning(i)}${closed()?'':refHTML(WORDS[i][4])}</dd></div>`).join('')}</dl>`:''}).join('')||'<p>No word matches that. Try fewer letters.</p>'};
const wcount=k=>{const q=plain(wq.trim());return k=='w'?WORDS.filter((w,i)=>wordOk(i)&&(!q||hit(w[0]+' '+w[2],q))).length:findRefs(k,q).length};
const lookHTML=()=>`${closed()?'':`<div class="set tabs">${[['w','Words'],['q','Ayat'],['h','Hadith']].map(([k,t])=>`<button class="b" id="tab-${k}" data-a="tab:${k}" aria-pressed="${wt==k}">${t} (${wcount(k)})</button>`).join('')}</div>`}<div id="wr">${closed()||wt=='w'?wordRows():refRows(wt,plain(wq.trim()))}</div>`;

/* ===== Where the player may go ===== */
const NODES=[];STOPS.forEach((s,i)=>{NODES.push({k:'stop',i});TRIALS.forEach((t,j)=>{if(t.at==i)NODES.push({k:'trial',i:j})})});NODES.push({k:'trial',i:5});
const sealed=i=>save.seal[STOPS[i].id],faded=i=>save.fade[STOPS[i].id],passed=j=>save.gate[TRIALS[j].id];
const nDone=n=>n.k=='stop'?sealed(n.i):passed(n.i),firstOpen=()=>{const i=NODES.findIndex(n=>!nDone(n));return i<0?NODES.length:i};
/* Keys: a prophet's key counts while his page is whole */
const GN={gold:'Gold',silver:'Silver',clay:'Bronze'},hasKey=i=>ready(i)&&!!sealed(i)&&!faded(i),keySet=j=>j==5?STOPS.map((s,i)=>i):[0,1,2,3,4].map(x=>j*5+x),keyN=j=>keySet(j).filter(hasKey).length,keyText=j=>`${keyN(j)} of ${keySet(j).length} keys`;
const PW={gold:'one second chance',silver:'one hint'};
/* What the keys bring to trial j. In the last trial every five keys of a kind bring one */
const powers=j=>{const c=k=>keySet(j).filter(i=>hasKey(i)&&sealed(i)==k).length/(j==5?5:1)|0;return{sc:c('gold'),hi:c('silver')}};
const wd5=(n,w)=>`${['no','one','two','three','four','five'][n]||n} ${w}${n==1?'':'s'}`,powText=p=>list([p.sc?`<b>${wd5(p.sc,'second chance')}</b>`:'',p.hi?`<b>${wd5(p.hi,'hint')}</b>`:''].filter(Boolean));
const keyRow=(j,now=-1)=>`<span class="ks" aria-hidden="true">${keySet(j).map(i=>`<span class="${hasKey(i)?'on':''} ${i==now?'new':''}">${sealArt(hasKey(i)?sealed(i):'')}</span>`).join('')}</span>`;
const nodeReady=n=>n.k=='stop'?ready(n.i):STOPS.slice(0,(TRIALS[n.i].at??24)+1).every((s,i)=>ready(i));
const isOpen=k=>nodeReady(NODES[k])&&(save.set.all||k<=firstOpen()),fades=()=>STOPS.filter((s,i)=>faded(i)&&ready(i));
const soon=()=>{const n=NODES[firstOpen()];return !!n&&!nodeReady(n)},lastDone=()=>{for(let i=24;i>=0;i--)if(sealed(i)&&ready(i))return i;return 0},hereNode=()=>soon()?nodeOf('stop',lastDone()):Math.min(firstOpen(),NODES.length-1);
/* One new prophet a day, unless that is switched off in Settings */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const resting=k=>{const n=NODES[k];return !!n&&RS.length>1&&n.k=='stop'&&nodeReady(n)&&!sealed(n.i)&&save.set.day&&!save.set.all&&save.last==today()};
const nodeOf=(k,i)=>NODES.findIndex(n=>n.k==k&&n.i==i);

/* ===== Map ===== */
const NX=i=>50+Math.sin(i*1.25)*24;
function drawMap(){
 const cur=firstOpen(),fd=fades(),c=STOPS.filter((s,i)=>sealed(i)).length;
 $('hstat').innerHTML=save.intro?`<span>${c} of 25 keys</span>${NODES.some(n=>n.k=='trial'&&nodeReady(n))?`<span>${TRIALS.filter((t,j)=>passed(j)).length} of 6 trials passed</span>`:''}${fd.length?`<span>${pl(fd.length,'faded page')}</span>`:''}`:'';
 $('hwho').innerHTML=player().n||who.list.length>1?`Playing: <b>${esc(pname(player()))}</b> <button class="lk" data-a="players:">Change player</button>`:save.intro?'<button class="lk" data-a="players:">Who is playing?</button>':'';
 const nn=NODES[cur];
 $('play').textContent=S&&['stop','trial'].includes(S.v)?`Carry on: ${S.v=='stop'?nm(STOPS[S.i]):TRIALS[S.t].n}`:!save.intro?'Begin':!nn?'Open your finished book':soon()?`Read ${nm(STOPS[lastDone()])} again`:nn.k=='trial'&&fd.length?`Restore your ${pl(fd.length,'faded page')}`:nn.k=='trial'?`${TRIALS[nn.i].lbl}: ${TRIALS[nn.i].n}`:resting(cur)?`Tomorrow: ${nm(STOPS[nn.i])}`:`Next page: ${nm(STOPS[nn.i])}`;
 let y=0;const P=NODES.map(n=>{const h=n.k=='stop'?176:330,o={y,h,x:n.k=='stop'?NX(n.i):50};y+=h;return o});
 let d='M50 -10',px=50,py=-10;P.forEach(o=>{const cy=o.y+o.h/2;d+=`C${px} ${py+80} ${o.x} ${cy-80} ${o.x} ${cy}`;px=o.x;py=cy});
 $('rows').innerHTML=NODES.map((n,i)=>{const col=n.k=='stop'?STOPS[n.i].c:'#3a2c48';return `<div class="r" style="height:${P[i].h}px;background:${col}"><svg class="edge" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path fill="${col}" d="M0 40V${i%2?22:12}Q200 ${i%2?-8:44} 400 20T800 ${i%2?10:26}V40Z"/></svg></div>`}).join('')
 +`<svg class="path" viewBox="0 0 100 ${y}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#0006" stroke-width="16" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#fff3d0" stroke-width="7" stroke-dasharray="15 13" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`
 +`<ol class="nodes">${NODES.map((n,i)=>{const o=isOpen(i),x=P[i].x,st=`style="top:${P[i].y}px;height:${P[i].h}px"`,now=i==cur;
  if(n.k=='trial'){const t=TRIALS[n.i],w=!nodeReady(n)?`${keyText(n.i)}. Coming soon`:passed(n.i)?'Passed':!o?`Locked: ${keyText(n.i)}`:fd.length?'Restore faded pages first':'Unlocked! Ready to play';return `<li ${st}><div class="in"><button class="n gate ${now?'now':''}" id="n${i}" data-node="${i}" style="left:50%" ${o?'':'aria-disabled="true"'}>${gateArt(passed(n.i),['#d9604a','#8c2a45','#c8902a','#7c1f1c','#12688a','#6a2c91'][n.i])}<b>${t.lbl}: ${t.n}</b><small>${t.sub}</small>${n.i<5?keyRow(n.i):''}<small>${w}</small></button></div></li>`}
  const s=STOPS[n.i],rd=ready(n.i),sl=rd&&sealed(n.i),f=rd&&faded(n.i);return `<li ${st}><div class="in"><div class="dec" style="left:${x>50?Math.max(19,x-46):Math.min(81,x+46)}%">${prop(s.id)}</div><button class="n ${f?'fade':sl?'done':o?(now?'now':''):'lock'}" id="n${i}" data-node="${i}" style="left:${x}%" ${o?'':'aria-disabled="true"'} aria-label="Stop ${n.i+1}, ${s.n}, ${f?'page faded':sl?GN[sl]+' key won':o?'open':rd?'locked':'coming soon'}"><i aria-hidden="true">${f?'!':sl?sealArt(sl):o?n.i+1:'<svg viewBox="0 0 26 30"><path d="M6 13V9a7 7 0 0 1 14 0v4" fill="none" stroke="currentColor" stroke-width="4"/><rect x="2" y="13" width="22" height="16" rx="4" fill="currentColor"/></svg>'}</i><b>${nm(s)}</b>${f?'<small aria-hidden="true">Faded</small>':now&&resting(i)?'<small>Tomorrow</small>':now&&!rd?'<small>Coming soon</small>':''}</button></div></li>`}).join('')}</ol>`;
}

/* ===== Rounds. Each one is data (R) made from its source (R.d) ===== */
const cut=a=>lv().decoy<1?a.slice(0,Math.max(1,Math.ceil(a.length*lv().decoy))):a;
const cname=c=>c[0]+'|'+c[1];
function make(d){
 const R={d,done:false};
 if(d.t=='mc')R.o=d.keep?d.o:shuffle([d.a,...shuffle(d.w).slice(0,lv().opt-1)]),R.out=[];
 if(d.t=='pick'){R.o=d.w.length>12?STOPS.map(s=>s.n+(s.h?' ﷺ':'')):shuffle([...d.a,...cut(shuffle(d.w))]);R.sel=[];R.f=0;R.fix=[]}
 if(d.t=='seq'){R.o=mix([...d.a,...(lv().decoy<1?d.w.slice(0,1):d.w)]);R.sel=[];R.k=0}
 if(d.t=='pairs'){R.L=shuffle(d.p.map(x=>x[0]));R.Rr=shuffle([...d.p.map(x=>x[1]),...cut(d.w)]);R.ok=[];R.sel=null}
 if(d.t=='sort'){R.q=shuffle(d.cards.map((c,i)=>i));R.n=R.q.length;R.last=null}
 if(d.t=='fill'||d.t=='slots'){const a=d.t=='fill'?[...d.x.matchAll(/\{(.+?)\}/g)].map(m=>m[1]):d.s.map(x=>x[1]);R.a=a;R.bank=shuffle([...a,...cut(d.w)]);R.sl=a.map(()=>-1);R.fix=a.map(()=>false);R.act=0}
 if(d.t=='num')R.val='';
 if(d.t=='ay'){const c=AYAT[d.id].c,has=new Set(c.map(x=>x[0])),pool=shuffle(Object.keys(AYAT).filter(k=>k!=d.id).flatMap(k=>AYAT[k].c)).filter(x=>!has.has(x[0])&&x[0].split(' ').length<3);R.o=mix([...c,...pool.slice(0,lv().ay)]);R.sel=[];R.k=0}
 return R}
/* Made from the ayat: the meaning of one piece, a missing piece, or who it belongs to */
const aym=id=>{const c=AYAT[id].c,x=c[rnd(c.length)];return{t:'mc',ar:1,s:idx(id),q:`Which part means “${x[2]}”?`,a:cname(x),w:c.filter(y=>y!==x&&y[2]!=x[2]).map(cname),why:`${x[1]} means “${x[2]}”.`,ref:AYAT[id].r}};
function ayq(id,k){
 const A=AYAT[id],c=A.c,s=idx(id),all=Object.keys(AYAT).filter(x=>x!=id);
 if(k=='who'&&A.w)return{t:'mc',s,q:'Who said this, or who is it about?',ay:id,a:A.w,w:shuffle(STOPS.map(x=>x.n+(x.h?' ﷺ':'')).filter(n=>n!=A.w&&!A.no.includes(n))).slice(0,3),why:A.x,ref:A.r};
 const i=rnd(c.length),x=c[i];
 if(k=='mean'){const w=shuffle([...new Set([...c,...all.flatMap(z=>AYAT[z].c)].map(y=>y[2]))].filter(m=>m!=x[2])).slice(0,3);return{t:'mc',s,q:'What does this part mean?',big:x,a:x[2],w,why:`${x[1]} means “${x[2]}”.`,ref:A.r}}
 const w=shuffle(all.flatMap(z=>AYAT[z].c)).filter(y=>!c.some(z=>z[0]==y[0])).sort((y,z)=>Math.abs(y[0].length-x[0].length)-Math.abs(z[0].length-x[0].length)).filter((y,k,a)=>a.findIndex(z=>z[0]==y[0])==k).slice(0,6);w.splice(0,w.length,...shuffle(w).slice(0,3).map(cname));
 return{t:'mc',ar:1,s,q:'Which part is missing?',ay:id,gap:i,a:cname(x),w,why:`The missing part means “${x[2]}”. ${A.x}`,ref:A.r}}

/* ===== What happens after a right or wrong move ===== */
const tell=(m,f)=>{S.msg=m;draw(f)};
function solved(m){S.R.done=true;fx.good();tell(m||'That\'s right.','next')}
function slip(m,f){S.li--;S.lost++;fx.bad();save.weak[STOPS[S.i].id]=(save.weak[STOPS[S.i].id]||0)+1;
 if(S.li<=0){S.out=1;S.st='out';S.msg='';return draw('q',1)}tell(`${m} You have ${pl(S.li,'light')} left.`,f)}
/* One chance only: warm-ups and trials */
function once(ok){const R=S.R,d=R.d;
 if(!ok&&S.v=='trial'&&S.sc>0){S.sc--;fx.bad();if(d.t=='claim'&&!R.step)R.no=R.jb;else if(d.t=='name')(R.nos=R.nos||[]).push(R.pickd);else(R.out=R.out||[]).push(R.pickd);R.pickd=null;return tell(`Not that one, but your gold key gives you a second chance. Try again. ${S.sc?`You have ${wd5(S.sc,'second chance')} left.`:'That was your last one.'}`,'q')}
 R.done=true;R.ok=ok;ok?fx.good():fx.bad();
 if(!ok&&d.s!=null){save.weak[STOPS[d.s].id]=(save.weak[STOPS[d.s].id]||0)+1;if(S.v=='trial')S.miss[d.s]=1}
 let m=ok?'That\'s right.':'Not this time.';
 if(S.v=='stop'){S.right+=ok}else m=score(ok);
 tell(m,'next')}
const single=()=>S.v=='trial'||S.st=='warm';

const ACT={
 opt(j){j=+j;const R=S.R,x=R.o[j];if(R.done||R.out.includes(j))return;if(single()){R.pickd=j;return once(x==R.d.a)}
  if(x==R.d.a){R.pickd=j;return solved()}R.out.push(j);slip('Not that one.','q')},
 pk(j){const R=S.R,x=R.o[j];if(R.done||R.fix.includes(x))return;const k=R.sel.indexOf(x);k>-1?R.sel.splice(k,1):R.sel.push(x);fx.tap();tell('','p'+j)},
 pkc(){const R=S.R,a=R.d.a,g=R.sel.filter(x=>a.includes(x)).length,b=R.sel.length-g;if(!R.sel.length)return tell('Choose at least one first.','chk');
  if(g==a.length&&!b)return solved('Yes, all of them.');R.f++;if(R.f>1)R.fix=R.sel.filter(x=>a.includes(x)),R.sel=[...R.fix];
  slip(`${g} right${b?`, and ${b} that ${b==1?"doesn't":"don't"} belong`:''}. ${g<a.length?`${a.length-g} still missing.`:''}${R.f>1?' The right ones are now locked in.':''}`,'q')},
 sq(j){const R=S.R,x=R.o[j],k=R.sel.indexOf(x);if(R.done||(k>-1&&k<R.k))return;k>-1?R.sel.splice(k,1):R.sel.push(x);fx.tap();tell(k>-1?'Taken out.':`Number ${R.sel.length}.`,'s'+j)},
 sqc(){const R=S.R,a=R.d.a;if(!R.sel.length)return tell('Tap the pages in order first.','chk');const bad=R.sel.filter(x=>!a.includes(x)).length;let k=0;while(k<a.length&&R.sel[k]==a[k])k++;
  if(k==a.length&&R.sel.length==k)return solved('Every page is in place.');
  if(k==R.sel.length)return tell(`So far, so good. There are more true pages to add.`,'chk');
  const n=R.sel.length;R.sel=R.sel.slice(0,k);R.k=k;slip(`${k?`The first ${k==1?'one is':k+' are'} right.`:'The first one is not right.'}${bad?` ${bad==1?'One page':bad+' pages'} on your list ${bad==1?'is':'are'} false.`:''}`,'q')},
 pr(v){const R=S.R,sd=v[0],j=+v.slice(1),x=sd=='L'?R.L[j]:R.Rr[j];if(R.done||R.ok.some(p=>p[sd=='L'?0:1]==x))return;
  if(!R.sel||R.sel[0]==sd){R.sel=R.sel==v?null:v;fx.tap();return tell(R.sel?'Now tap its match in the other column.':'',v)}
  const o=+R.sel.slice(1),l=sd=='L'?x:R.L[o],r=sd=='L'?R.Rr[o]:x;R.sel=null;
  if(R.d.p.some(p=>p[0]==l&&p[1]==r)){R.ok.push([l,r]);if(R.ok.length==R.L.length)return solved('Every pair is right.');fx.good();return tell('Yes, those belong together.',v)}slip("Those two don't belong together.",v)},
 so(b){const R=S.R,i=R.q[0],c=R.d.cards[i];if(R.done)return;const ok=c[1]==+b;R.last=[i,ok];R.q.shift();if(!ok)R.q.push(i);
  if(!R.q.length)return solved('Every one is sorted.');if(ok){fx.good();return tell('Right.','card')}slip('Not there.','card')},
 gp(j){const R=S.R;if(R.done||R.fix[j])return;if(R.sl[j]>-1)R.sl[j]=-1;R.act=j;fx.tap();tell('','g'+j)},
 wd(j){const R=S.R;if(R.done||R.sl.includes(j))return;let a=R.act;if(a<0||R.sl[a]>-1)a=R.sl.indexOf(-1);if(a<0)return;R.sl[a]=j;R.act=R.sl.indexOf(-1);fx.tap();tell('',R.act<0?'chk':'g'+R.act)},
 flc(){const R=S.R,d=R.d;if(R.sl.includes(-1))return tell('Fill every space first.','chk');const lab=j=>d.t=='slots'?d.s[j][0]:j;
  const good=R.sl.map((b,j)=>R.a.some((x,k)=>x==R.bank[b]&&lab(k)===lab(j)));if(good.every(Boolean))return solved('Every space is right.');
  const n=good.filter(Boolean).length;R.fix=good;R.sl=R.sl.map((b,j)=>good[j]?b:-1);R.act=R.sl.indexOf(-1);slip(`${n} of ${good.length} right. Those are locked in.`,'q')},
 nm(){const R=S.R,v=parseFloat(($('num')?.value||'').replace(/,/g,'').replace('%',''));if(R.done)return;if(isNaN(v))return tell('Type a number first.','num');if(Math.abs(v-R.d.a)<1e-6)return solved('That\'s right.');R.val='';slip(`${v} is not right. Look at the example again.`,'num')},
 at(j){const R=S.R,k=R.sel.indexOf(j);if(R.done||(k>-1&&k<R.k))return;k>-1?R.sel.splice(k,1):R.sel.length<AYAT[R.d.id].c.length&&R.sel.push(j);fx.tap();tell('',k>-1?'a'+j:R.sel.length==AYAT[R.d.id].c.length?'chk':'a'+j)},
 atc(){const R=S.R,c=AYAT[R.d.id].c;if(R.sel.length<c.length)return tell(`This ayah has ${c.length} parts. You have placed ${R.sel.length}.`,'chk');let k=0;while(k<c.length&&R.o[R.sel[k]][0]==c[k][0])k++;if(k==c.length)return solved('You remembered it.');R.sel=R.sel.slice(0,k);R.k=k;slip(k?`The first ${k==1?'part is':k+' parts are'} right.`:'The first part is not right.','q')},
 jd(b){const R=S.R,d=R.d;if(R.done||R.step||R.no==b)return;R.jb=b;const t=!d.f;if((b=='1')==t){if(t)return once(true);R.step=1;R.o=shuffle(d.f.slice(0,3));fx.tap();return tell('Rejected. Now put it right.','q')}once(false)},
 fx(j){const R=S.R;if(R.done||R.out?.includes(+j))return;j=+j;R.pickd=j;once(R.o[j]==R.d.f[0])},
 /* A hint takes away one wrong answer, or eight wrong names. It never leaves only the right one */
 hint(){const R=S.R,L=S.hi>0&&!R.done?wrongs():[];if(L.length<2)return;S.hi--;const n=R.d.t=='name'?Math.min(8,L.length-1):1,x=shuffle(L).slice(0,n);if(R.d.t=='name')R.nos=[...(R.nos||[]),...x];else R.out=[...(R.out||[]),...x];fx.tap();tell(`${n==1?'One wrong answer is':n+' wrong names are'} gone. ${S.hi?`You have ${wd5(S.hi,'hint')} left.`:'That was your last hint.'}`,'q')},
 peek(){if(!lv().free){if(S.li<2)return tell('You need your last light. Try from memory.','peek');S.li--;S.lost++}S.peek=true;S.msg='';fx.tap();draw('q',1)},
 unpeek(){S.peek=false;fx.tap();draw('q',1)},
 next(){fx.tap();S.msg='';S.v=='trial'?nextQ():S.st=='warm'?nextWarm():nextRound()},
 walk(i){if(S.all)S.pas={};S.all=0;S.wi=i;S.gs=null;S.msg='';draw('q',1);const e=WALK[STOPS[S.i].id][i].p.split(' ').find(x=>SFX[x]);e?fx[SFX[e]]():fx.tap()},
 /* The question comes after the page, with the page hidden. A wrong answer sends the player back to read it again */
 ask(){S.gs='ask';S.msg='';fx.tap();draw('q',1)},
 guess(j){const i=S.wi||0;if(j==0){(S.pas=S.pas||{})[i]=1;S.gs='ok';fx.good();say("That's right.");return draw('wk')}S.try=(S.try||0)+1;S.gs=null;S.msg='Not quite. Read the page again, then answer once more.';fx.bad();draw('q',1)},
 st(v){fx.tap();S.msg='';S.pv=0;if(v=='read')S.all=1;if(v=='play'){S.st='play';if(!S.R||S.out==1||S.R.done){S.R=make(S.rounds[S.r]);S.out=S.out?2:0}}else S.st=v;draw('q',1)},
 prac(){S.pv=1;S.hid=[];S.rev=[];fx.tap();draw('q',1)},unprac(){S.pv=0;fx.tap();draw('q',1)},hide(){const n=AYAT[STOPS[S.i].id].c.map((_,j)=>j).filter(j=>!S.hid.includes(j));S.hid.push(n[rnd(n.length)]);S.rev=[];fx.tap();say(`${pl(S.hid.length,'part')} hidden. Say the whole ayah.`);draw('hd')},unhide(){S.hid=[];S.rev=[];fx.tap();draw('hd')},rv(j){S.rev.push(+j);fx.tap();say(AYAT[STOPS[S.i].id].c[+j][1]);draw('hd')},
 relight(){S.li=S.mx;S.msg='';S.st='read';S.all=1;fx.tap();draw('q',1)},
 tstart(){fx.tap();S.st='play';nextQ(1)},
 map(){S=null;keep();show('map')},shut(){closeWord(1)},turn(d){const n=card.n+ +d;if(n<0||n>=card.L.length)return;recStop();const T=$('def').querySelector('.rt');card={...card,n,taf:T?T.open:card.taf};fx.tap();drawCard()},words(){closeWord();show('words')},tab(k){wt=k;wall=false;fx.tap();$('wl').innerHTML=lookHTML();$('tab-'+k)?.focus({preventScroll:true})},wall(){wall=true;$('wl').innerHTML=lookHTML()},more(){card.all=1;const y=$('def').scrollTop;drawCard();$('def').scrollTop=y},prev(){card=back;back=null;fx.tap();drawCard()},leave(){show('map')},book(){show('book')},
 begin(){const t=cleanName($('nm')?.value||'');if(t&&!setName(player(),t))return;nw='';save.intro=1;keep();begin(0)},
 redo(i){begin(+i)},restore(i){begin(+i,1)},
 onward(){const f=hereNode();S=null;keep();show('map');const n=$('n'+f);n?.scrollIntoView({block:'center'});n?.focus({preventScroll:true})},
 fades(){const f=fades()[0];f?openPage(idx(f.id)):show('map')},
 back(){V='stage';stage();draw('q',1)}
};

/* ===== A stop: look back, read, learn the ayah, then the closed-book challenge ===== */
const weakFirst=a=>shuffle(a).sort((x,y)=>(save.weak[STOPS[y].id]||0)-(save.weak[STOPS[x].id]||0));
const bankQ=(i,k)=>{const b=STOPS[i].bank[k??rnd(STOPS[i].bank.length)];return{t:'mc',s:i,q:b[0],a:b[1],w:b[2],why:b[3],ref:b[4],tag:nm(STOPS[i])}};
function begin(i,restore){
 const s=STOPS[i],L=lv(),mx=restore?Math.max(1,L.li-2):L.li;
 S={v:'stop',i,restore:!!restore,st:'read',all:restore?1:0,wi:0,gs:null,mx,li:mx,lost:0,out:0,r:0,R:null,msg:'',right:0,
  ver:4,rounds:restore?[{t:'ay',id:s.id},...shuffle(s.bank.map((_,k)=>k)).slice(0,4).map(k=>({...bankQ(i,k),tag:''}))]:[{t:'ay',id:s.id},aym(s.id),...s.test]};
 if(i&&!restore){S.st='warm';S.warm=weakFirst([...Array(i).keys()]).slice(0,i==1?1:2).map(k=>bankQ(k));if(i==1)S.warm.push(bankQ(0,(STOPS[0].bank.findIndex(b=>b[0]==S.warm[0].q)+1)%STOPS[0].bank.length));S.w=0;S.R=make(S.warm[0])}
 keep();V='stage';stage();fx[s.snd]();draw('q',1)}
function nextWarm(){S.w++;if(S.w<S.warm.length){S.R=make(S.warm[S.w]);return draw('q',1)}
 S.st='read';S.R=null;if(S.right==S.warm.length){S.mx++;S.li++;S.msg='Both right. You start with one extra light.'}else S.msg=S.right?'One right out of two. No extra light this time.':'Nothing recalled this time. Those pages will come up again.';draw('q',1)}
function nextRound(){S.r++;if(S.r<S.rounds.length){S.R=make(S.rounds[S.r]);return draw('q',1)}
 const id=STOPS[S.i].id,g=S.restore?null:S.out||S.lost>2?'clay':S.lost?'silver':'gold',rank={clay:1,silver:2,gold:3};S.was=save.seal[id];if(g&&!S.was)save.last=today();if(g&&(rank[g]>(rank[S.was]||0)))save.seal[id]=g;delete save.fade[id];save.weak[id]=0;S.g=g;S.st='seal';S.R=null;fx.good();draw('q',1)}

/* ===== Trials ===== */
function openTrial(j){
 const fd=fades();if(fd.length&&!passed(j)){fx.bad();return show('book')}
 const L=lv(),t=TRIALS[j];S={v:'trial',ver:4,t:j,st:'intro',miss:{},n:0,bad:0,k:0,R:null,msg:'',Q:[],
  max:[3,3,0,0,4,4][j]+L.miss*(j==5?2:1),pos:4,grain:0,...powers(j)};S.pw=S.sc+S.hi;
 if(j==0)S.Q=shuffle([0,1,2,3,4].flatMap(s=>shuffle(t.signs.filter(x=>x.s==s)).slice(0,2))).map(x=>({t:'mc',q:'Which signpost tells the truth?',...x}));
 if(j==1){const five=[5,6,7,8,9].map(i=>STOPS[i].n);S.Q=shuffle([5,6,7,8,9].flatMap((i,k)=>shuffle([...STOPS[i].cl,...t.extra[i]]).slice(0,k<2?3:2+(k==4)))).map(c=>{const i=[5,6,7,8,9].find(i=>STOPS[i].cl.includes(c)||t.extra[i].includes(c));return{t:'mc',keep:1,s:i,q:'Which chest does this page belong in?',page:c,o:five,a:STOPS[i].n,w:[],why:`This page is about ${STOPS[i].n}.`}})}
 if(j==2)S.Q=shuffle([...[10,11,12,13,14].flatMap(i=>shuffle(STOPS[i].bank.map((_,k)=>k)).slice(0,2).map(k=>bankQ(i,k))),...weakFirst([...Array(10).keys()]).slice(0,4).map(i=>bankQ(i))]).map(q=>({...q,tag:''}));
 if(j==3)S.Q=shuffle(t.claims).map(c=>({t:'claim',...c}));
 if(j==4)S.goal=12;
 if(j==5)S.Q=[...shuffle([...Array(24).keys()]),24];
 keep();V='stage';stage();fx[t.snd]();draw('q',1)}
const clueQ=i=>{const c=STOPS[i].cl,k=(S.seen?.[i]??rnd(3)-1)+1;(S.seen=S.seen||{})[i]=k;return{t:'name',s:i,q:'Which prophet is this?',page:c[k%3],a:nm(STOPS[i]),why:`This is ${nm(STOPS[i])}.`}};
function nextQ(first){
 if(!first){const e=over();if(e)return finish(e=='win')}
 const j=S.t;let d;
 if(j==4){const ids=Object.keys(AYAT),fresh=ids.slice(20),k=['gap','who','mean','gap'][S.k%4];let pool=S.k<8?[...fresh,...weakFirst([...Array(20).keys()]).slice(0,8).map(i=>STOPS[i].id)]:ids;pool=pool.filter(x=>x!=S.last&&!(S.used||[]).includes(x)&&(k!='who'||AYAT[x].w));if(!pool.length)pool=ids.filter(x=>x!=S.last&&(k!='who'||AYAT[x].w));const id=pool[rnd(pool.length)];S.last=id;S.used=[...(S.used||[]),id].slice(-14);d=ayq(id,k)}
 else if(j==5)d=clueQ(S.Q[0]);
 else{if(S.k>=S.Q.length)S.Q=[...S.Q,...shuffle(TRIALS[j].claims).map(c=>({t:'claim',...c}))];d=S.Q[S.k]}
 S.k++;S.R=d.t=='mc'?make(d):{d,done:false};S.msg='';draw('q',1)}
function score(ok){const j=S.t;ok?S.n++:S.bad++;
 if(j==2){const hard=S.k>7;const g=ok?(hard?-1:2):hard?-3:lv().free?1:0;S.grain+=g;return `${ok?'That\'s right.':'Not this time.'} ${g>0?`${pl(g,'sack')} stored.`:g<0?`${pl(-g,'sack')} used.`:'A poor harvest: nothing stored.'}`}
 if(j==3){S.pos=Math.min(12,Math.max(0,S.pos+(ok?1:lv().free?-1:-2)));return ok?'Your line moves forward.':'Your line is pushed back.'}
 if(j==4){if(!ok)S.n=Math.max(0,S.n-1);return ok?'You rise one layer.':'You sink one layer.'}
 if(j==5){if(ok)S.Q.shift();else if(S.Q.length>2){const x=S.Q.shift();S.Q.splice(Math.min(S.Q.length-1,3+rnd(4)),0,x)}return ok?'The brick holds.':'The brick comes loose. A new clue for this one will come later.'}
 return ok?(j?'The page is back in its chest.':'You take the true road.'):(j?'Wrong chest.':'A false road. The storm gains on you.')}
function over(){const j=S.t;
 if(j<2)return S.bad>=S.max?'lose':S.k>=S.Q.length?'win':0;
 if(j==2)return S.grain<0?'lose':S.k>=14?'win':0;
 if(j==3)return S.pos<=0?'lose':S.pos>=12?'win':0;
 if(j==4)return S.bad>=S.max?'lose':S.n>=S.goal?'win':0;
 return S.bad>S.max?'lose':!S.Q.length?'win':0}
function finish(win){const t=TRIALS[S.t];Object.keys(S.miss).forEach(i=>save.fade[STOPS[i].id]=1);if(win)save.gate[t.id]=1;S.st=win?'pass':'fail';S.R=null;win?fx.good():fx.bad();draw('q',1)}
const gauge=()=>{const j=S.t,c=x=>Math.max(0,Math.min(1,x));return j==0?[c(S.n/9+(S.st=='pass'?1:0)),c(S.bad/S.max)]:j==1?[c(S.k/S.Q.length),c(S.bad/S.max)]:j==2?[c(S.grain/14),S.k>7||(S.k==7&&S.R?.done)?1:0]:j==3?[S.pos/12,1-S.pos/12]:j==4?[S.n/S.goal,S.bad/S.max]:[S.n/25,S.bad/(S.max+1)]};

/* ===== Drawing the stage ===== */
function stage(){view('stage');const t=S.v=='trial'?TRIALS[S.t]:STOPS[S.i];document.body.dataset.mood=t.m;
 $('scene').innerHTML=S.v=='trial'?`<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${t.n}" id="ts">${TSCENE[t.id]()}</svg>`:scene(t.id,t.cap);shown=S.v=='trial'?'':t.id;}
const optHTML=x=>{if(!x.includes('|'))return `<span>${x}</span>`;const[a,b]=x.split('|');return `<span><span class="q" lang="ar">${a}</span>${lv().tr?`<small>${b}</small>`:''}</span>`};
const ayLine=(id,gap=-1)=>`<div class="ay"><p class="q" lang="ar">${AYAT[id].c.map((c,i)=>i==gap?'<span aria-label="missing part">( … )</span>':c[0]).join(' ')}</p>${lv().tr?`<p>${AYAT[id].c.map((c,i)=>i==gap?'…':c[1]).join(' ')}</p>`:''}</div>`;
const optsHTML=(R,act)=>`<div class="list opt">${R.o.map((x,j)=>{const right=R.done&&x==(R.d.f?R.d.f[0]:R.d.a),no=R.out?.includes(j)||(R.done&&!right&&R.pickd==j);return `<button class="tile ${right?'fix':no?'no':''}" id="o${j}" data-a="${act}:${j}" ${R.done||R.out?.includes(j)?'disabled':''}>${right?'<em aria-hidden="true">✓</em><span class="sr">Right answer: </span>':no?'<em aria-hidden="true">✗</em><span class="sr">Wrong: </span>':''}${optHTML(x)}</button>`}).join('')}</div>`;
/* The wrong answers still showing, for hints */
const wrongs=()=>{const R=S.R,d=R.d;if(d.t=='name')return STOPS.map((_,i)=>i).filter(i=>S.Q.includes(i)&&i!=d.s&&!R.nos?.includes(i));if(d.t=='claim'&&!R.step||!R.o)return[];const a=d.t=='claim'?d.f[0]:d.a;return R.o.map((_,k)=>k).filter(k=>R.o[k]!=a&&!R.out?.includes(k))};
const chk=(a,l='Check')=>`<button class="b go" id="chk" data-a="${a}:">${l}</button>`;
function roundHTML(){
 const R=S.R,d=R.d,D=R.done?'disabled':'',L=lv();let q=d.q,h='',b='';
 if(d.t=='mc')h=(d.ay?ayLine(d.ay,d.gap):'')+(d.big?`<div class="ay"><p class="q" lang="ar">${d.big[0]}</p>${L.tr?`<p>${d.big[1]}</p>`:''}</div>`:'')+(d.page?`<p class="big">${d.page}</p>`:'')+optsHTML(R,'opt');
 if(d.t=='claim'){h=`<p class="big">“${d.x}”</p>`+(R.step?optsHTML(R,'fx'):`<div class="list"><button class="tile" id="o0" data-a="jd:1" ${D} ${R.no=='1'?'disabled':''}>Stand by it: it is true</button><button class="tile" id="o1" data-a="jd:0" ${D} ${R.no=='0'?'disabled':''}>Reject it: something is wrong</button></div>`);q=R.step?'What should it say?':'Do you stand by this claim?';if(R.done&&!R.step)h=`<p class="big">“${d.x}”</p><p>${d.f?`This claim is false. ${d.f[0]}.`:'This claim is true.'}</p>`}
 if(d.t=='name'){const laid=new Set([...Array(25).keys()].filter(i=>!S.Q.includes(i)&&!(R.done&&R.ok&&i==d.s)));h=`<p class="big">${d.page}</p>`+(R.done?`<p>${R.ok?'':'You said '+R.said+'. '}The name is <b>${d.a}</b>.</p>`:`<div class="names" role="group" aria-label="The twenty-five names">${STOPS.map((s,i)=>`<button id="m${i}" data-a="nmq:${i}" ${laid.has(i)||R.nos?.includes(i)?'disabled':''}>${nm(s)}</button>`).join('')}</div>`)}
 if(d.t=='pick'){h=`<p>${L.count?`Choose ${d.a.length}.`:'Choose every right answer. You are not told how many.'}</p><div class="${R.o.length>12?'names':'list'}">${R.o.map((x,j)=>{const f=R.fix.includes(x),on=R.sel.includes(x);return R.o.length>12?`<button id="p${j}" data-a="pk:${j}" class="${on?'':''}" style="${on?'background:var(--ac);color:var(--aci)':''}" aria-pressed="${on}" ${D}>${on?'✓ ':''}${x}</button>`:`<button class="tile ${f?'fix':''}" id="p${j}" data-a="pk:${j}" aria-pressed="${on}" ${D}><em aria-hidden="true">${on?'✓':''}</em><span>${x}</span></button>`}).join('')}</div>`;b=chk('pkc')}
 if(d.t=='seq'){h=`<p>Tap the pages in order, starting with what happened first. Tap again to take one out.</p><ol class="list">${R.o.map((x,j)=>{const k=R.sel.indexOf(x),no=R.done&&k<0;return `<li><button class="tile ${k>-1&&k<R.k||R.done&&k>-1?'fix':no?'no':''}" id="s${j}" data-a="sq:${j}" aria-pressed="${k>-1}" ${D}><em aria-hidden="true">${k>-1?k+1:no?'✗':''}</em><span>${k>-1?`<span class="sr">Number ${k+1}: </span>`:''}${x}</span></button></li>`}).join('')}</ol>`;b=chk('sqc')}
 if(d.t=='pairs')h=`<p>Tap one card, then tap its match. Some cards on the right may not belong.</p><div class="two">${['L','R'].map((sd,c)=>`<div role="group" aria-label="${c?d.rh:d.lh}"><h3>${c?d.rh:d.lh}</h3>${(c?R.Rr:R.L).map((x,j)=>{const k=R.ok.findIndex(p=>p[c]==x);return `<button class="tile ${k>-1?'fix':R.done?'no':''}" id="${sd+j}" data-a="pr:${sd+j}" aria-pressed="${R.sel==sd+j}" ${D}>${k>-1?`<em><span class="sr">Pair </span>${k+1}</em>`:''}<span>${x}</span></button>`}).join('')}</div>`).join('')}</div>`;
 if(d.t=='sort'){const c=d.cards[R.q[0]],l=R.last&&d.cards[R.last[0]];h=(R.done?'':`<p class="big" id="card" tabindex="-1">${c[0]}</p><p>${R.n-R.q.length} of ${R.n} sorted</p><div class="list">${d.bins.map((x,j)=>`<button class="tile" id="b${j}" data-a="so:${j}">${x}</button>`).join('')}</div>`)+(l?`<div class="why"><p><b>${R.last[1]?'Right':'Look again'}:</b> ${l[0]}. ${R.last[1]?d.bins[l[1]]+'.':'It will come back.'}</p>${R.last[1]?refHTML(l[2]):''}</div>`:'')}
 if(d.t=='fill'||d.t=='slots'){const gap=(j,cls)=>{const w=R.sl[j]>-1?R.bank[R.sl[j]]:'';return `<button class="${cls} ${R.fix[j]||R.done?'fix':''} ${!R.done&&R.act==j?'act':''}" id="g${j}" data-a="gp:${j}" ${D} aria-label="${d.t=='slots'?d.s[j][0]:'Space '+(j+1)}: ${w||'empty'}">${w||'&nbsp;'}</button>`};let n=0;
  h=d.t=='fill'?`<p>Tap a space, then tap a word.</p><p class="txt">${d.x.replace(/\{.+?\}/g,()=>gap(n++,'gap'))}</p>`:`<p>Tap a place, then tap a name.</p><div class="list">${d.s.map((s,j)=>`<div class="slot ${!R.done&&R.act==j?'act':''}"><b>${s[0]}</b>${gap(j,'tile')}</div>`).join('')}</div>`;
  if(!R.done)h+=`<div class="chips" role="group" aria-label="Words to choose from">${R.bank.map((x,j)=>`<button id="w${j}" data-a="wd:${j}" ${R.sl.includes(j)?'disabled':''}>${x}</button>`).join('')}</div>`;b=chk('flc')}
 if(d.t=='num'){h=`<p class="eg"><b>Example:</b> ${d.eg}</p><form id="nf"><label for="num"><b>Your answer</b></label><br><input id="num" inputmode="decimal" autocomplete="off" value="${R.done?d.a:R.val}" ${D}> ${d.unit}</form>`;b=chk('nm')}
 if(d.t=='ay'){const A=AYAT[d.id];q='Rebuild the ayah from memory';h=`<p>${A.x} Tap the parts in order, from the first to the last. ${L.ay?'Some parts belong to other ayat.':''}</p><div class="at line" role="group" aria-label="Your ayah so far: ${R.sel.map(j=>R.o[j][1]).join(', ')||'empty'}">${R.sel.map((j,k)=>`<button data-a="at:${j}" class="${k<R.k||R.done?'fix':''}" ${D}><span class="q" lang="ar">${R.o[j][0]}</span>${L.tr?`<small>${R.o[j][1]}</small>`:''}</button>`).join('')}</div>${R.done?'':`<div class="at">${R.o.map((c,j)=>`<button id="a${j}" data-a="at:${j}" ${R.sel.includes(j)?'disabled':''}><span class="q" lang="ar">${c[0]}</span>${L.tr?`<small>${c[1]}</small>`:''}</button>`).join('')}</div>`}`;b=chk('atc')}
 const why=R.done?(d.t=='ay'?`<div class="why"><p>${AYAT[d.id].en||`“${AYAT[d.id].c.map(c=>c[2]).join(' ')}”`}</p>${refHTML(AYAT[d.id].r)}</div>`:d.why?`<div class="why"><p>${d.why}</p>${refHTML(d.ref)}</div>`:d.t=='fill'?refHTML(d.ref):''):'';
 const btn=R.done?'<button class="b go" id="next" data-a="next:">Continue</button>':b+(S.v=='trial'&&S.hi>0&&wrongs().length>1?`<button class="b" data-a="hint:">Use a hint (${S.hi} left)</button>`:'')+(S.v=='stop'&&S.st=='play'?`<button class="b" id="peek" data-a="peek:">Look at the page${L.free?'':' (costs 1 light)'}</button>`:'');
 return `${d.tag?`<p style="margin:0"><b>From the page of ${d.tag}</b></p>`:''}<h2 id="q" tabindex="-1">${q}</h2>${h}<p class="say" id="say">${S.msg||''}</p>${why}${btn?`<div class="row">${btn}</div>`:''}${R.done?'':'<p class="wh"><button class="b" id="look" data-a="words:">Look up a word</button></p>'}`}
ACT.nmq=j=>{const R=S.R;if(R.done)return;if(R.nos?.includes(+j))return;R.pickd=+j;R.said=nm(STOPS[j]);once(+j==R.d.s)};

const lights=()=>`<div class="hud"><span class="li" role="img" aria-label="${S.li} of ${S.mx} lights">${Array.from({length:S.mx},(_,i)=>flameIcon(i<S.li)).join('')}<span aria-hidden="true">${pl(S.li,'light')}</span></span></div>`;
const BOOK='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5.6C10.2 4.3 7.7 3.7 5 3.7c-1 0-2 .1-3 .3v15c1-.2 2-.3 3-.3 2.7 0 5.2.7 7 2 1.8-1.300 4.3-2 7-2 1 0 2 .1 3 .3V4c-1-.2-2-.3-3-.3-2.7 0-5.2.6-7 1.9zM11 17.9c-1.7-.8-3.800-1.200-6-1.200-.3 0-.7 0-1 0V5.700c.3 0 .7 0 1 0 2.300 0 4.500.6 6 1.7v10.500zm9-1.200c-.3 0-.7 0-1 0-2.200 0-4.3.4-6 1.200V7.400c1.500-1.100 3.700-1.7 6-1.7.3 0 .7 0 1 0v11z"/></svg>';
const rdb=(spec,t,sub)=>`<button class="rdb" data-read="${spec}">${BOOK}<span><b>${t}</b><small>${sub}</small></span></button>`;
const qSub=Q=>Q.length==1?`${surahName(Q[0].r.slice(1))} ${nums(Q)}`:nums(Q);
const stepLinks=(id,i,big)=>{const w=WALK[id][i],A=stepAyat(id,i),L=refs(w.r),H=L.filter(x=>!isQ(x));let Q=L.filter(isQ);if(!Q.length)Q=A.map(r=>({r}));
 return big?`<div class="rdr">${A.length?rdb(`@${id}:${i}`,"Qur'an",qSub(Q)):''}${H.length?rdb(H.map(x=>x.r).join(' '),'Hadith',H.map(x=>x.t).join(', ')):''}</div>`:`<div class="rf">${A.length?`<button class="rfb" data-read="@${id}:${i}">Qur'an ${nums(Q)}</button>`:''}${H.length?`<button class="rfb" data-read="${H.map(x=>x.r).join(' ')}">${H.map(x=>x.t).join(', ')}</button>`:''}</div>`};
const readHTML=s=>WALK[s.id].map((w,i)=>`<div class="fact"><h3>${w.h}</h3>${w.t.map(t=>`<p>${t}</p>`).join('')}${stepLinks(s.id,i)}</div>`).join('');
/* The walk: one short step, one picture, and sometimes a guess before the story goes on */
const SFX={rain:'sea',storm:'sea',sea:'sea',seasplit:'sea',deep:'sea',fire:'fire',flame:'fire',firecool:'fire',wind:'wind',darkcloud:'wind',river:'water',spring:'water',well:'water',stall:'crowd',city:'crowd',soldier:'rumble'};
function walkHTML(s){const W=WALK[s.id],i=S.wi||0,w=W[i],q=w.q,n=W.length,ok=S.gs=='ok',done=!q||S.pas?.[i];
 const top=`<ol class="trail" aria-hidden="true">${W.map((_,k)=>`<li class="${k<i?'on':k==i?'on cur':''}"></li>`).join('')}</ol><p class="kick">${nm(s)} · step ${i+1} of ${n}</p>`,on=i<n-1?`<button class="b go" id="wk" data-a="walk:${i+1}">Walk on</button>`:'<button class="b go" id="wk" data-a="st:ayah">Now learn the ayah</button>';
 if(q&&(S.gs=='ask'||ok))return top+`<h1 id="q" tabindex="-1">Do you remember?</h1><div class="gs" role="group" aria-label="Question"><p><b>${q[1]}</b></p>${shuffleOf(q.slice(2),s.id+i+(S.try||0)).map(x=>{const k=q.indexOf(x,2)-2;return `<button class="tile ${ok?k?'':'fix':''}" ${ok?'disabled':`data-a="guess:${k}"`}>${ok&&!k?'<em aria-hidden="true">✓</em>':''}<span>${x}</span></button>`}).join('')}</div><div class="row">${ok?on:`<button class="b" data-a="walk:${i}">Read the page again</button>`}</div>`;
 return top+`${S.msg?`<p class="say" style="margin:0 0 14px">${S.msg}</p>`:''}<h1 id="q" tabindex="-1">${w.h}</h1><div class="tale">${w.t.map(t=>`<p>${t}</p>`).join('')}</div>${stepLinks(s.id,i,1)}<div class="row">${done?on:'<button class="b go" id="wk" data-a="ask:">Walk on</button>'}${i?`<button class="b" data-a="walk:${i-1}">Step back</button>`:''}</div>`}
/* The same order every time a step is drawn */
const shuffleOf=(a,k)=>{const r=rng([...k].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))|0,97)*2654435);r();r();const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const VT={v:'The virtue of these words',a:'A sahih hadith to go with it',q:'What the next ayah says'};
const virt=id=>AYAT[id].v.map(([k,t,r])=>`<div class="virt"><b>${VT[k]}</b><p>${t}</p>${refHTML(r)}</div>`).join('');
const hard=()=>`<div class="virt"><b>Finding it hard?</b><p>The Prophet ﷺ said that a person who works to learn the Qur'an, “and recites it with great difficulty, will have a double reward.”</p>${refHTML('b4937')}</div>`;
const ayHTML=id=>{const A=AYAT[id];return `${`<div class="ay ${AUDIO.mine[id]?'mine':''}"><p class="q" lang="ar">${A.c.map(c=>c[0]).join(' ')}</p><p><b>${A.c.map(c=>c[1]).join(' ')}</b></p>${A.en?`<p>${A.en}</p>`:''}</div>`}${earAyah(id)}<ul class="wbw">${A.c.map(c=>`<li><span class="q" lang="ar">${c[0]}</span><span><b>${c[2]}</b><i>${c[1]}</i></span></li>`).join('')}</ul><div class="rdr">${rdb(A.r,"Qur'an",qSub(refs(A.r)))}</div>${virt(id)}`};
const earAyah=id=>{const A=AYAT[id],part=AUDIO.part.includes(id),M=AUDIO.mine[id];return `<div class="row lis">${ear(A.r,part?'Listen to the whole ayah':'Listen to the ayah',id)}${M&&M[0]>5000?ear(A.r,'Start near your part',id+'/near'):''}</div>${part?`<p class="tip lisn">${A.r.includes('-')?'You will hear both ayat.':'Your part lights up as he recites it.'}</p>`:''}`};
const name=s=>`${s.n}, ${s.h||'peace be upon him'}`,arab=s=>`<p class="ar" lang="ar">${s.ar} ${s.h?'ﷺ':'عليه السلام'}</p>`;
function stopHTML(){
 const s=STOPS[S.i];
 if(S.peek)return lights()+`<h2 id="q" tabindex="-1">The page of ${nm(s)}</h2>${readHTML(s)}<p>${AYAT[s.id].x}</p>${ayHTML(s.id)}<div class="row"><button class="b go" data-a="unpeek:">Back to the challenge</button></div>`;
 const names=S.restore?['Read','Ayah','Restore']:S.i?['Look back','Walk','Ayah','Challenge']:['Walk','Ayah','Challenge'],cur=S.restore||!S.i?{read:0,ayah:1,play:2,seal:3,out:2}[S.st]:{warm:0,read:1,ayah:2,play:3,seal:4,out:3}[S.st];
 const head=`<p style="margin:0" ${S.st=='read'&&!S.all?'hidden':''}>Stop ${S.i+1} of 25${S.restore?': restoring a faded page':''}</p><ol class="steps" aria-label="Progress in this stop">${names.map((t,i)=>`<li class="${i<=cur?'on':''} ${i==cur?'cur':''}" ${i==cur?'aria-current="step"':''}>${t}</li>`).join('')}</ol>`;
 if(S.st=='warm')return head+`<p>Question ${S.w+1} of ${S.warm.length}. Get both right to start with an extra light.</p>`+roundHTML();
 if(S.st=='read'&&!S.all)return walkHTML(s);
 if(S.st=='read')return head+`<h1 id="q" tabindex="-1">${name(s)}</h1>${arab(s)}${readHTML(s)}<div class="row"><button class="b go" data-a="st:ayah">${S.out?'Look at the ayah again':'Now learn the ayah'}</button>${S.out&&S.r>1?'<button class="b" data-a="st:play">Back to the challenge</button>':''}<button class="b" data-a="walk:0">Walk it again</button></div>`;
 if(S.st=='ayah'&&S.pv){const c=AYAT[s.id].c,h=S.hid.length;return head+`<h1 id="q" tabindex="-1">Hide and say</h1><p style="margin-top:.5em">${h==c.length?'Every part is hidden. Say the whole ayah from memory, then tap each part to check yourself.':h?'Say the whole ayah, with the hidden part from memory. Tap it if you need to look. Then hide another.':'Say the ayah aloud. When you are ready, hide one part and say it all again.'}</p><div class="at line big ${AUDIO.mine[s.id]?'mine':''}" role="group" aria-label="The ayah, ${pl(h,'part')} hidden">${c.map((x,j)=>S.hid.includes(j)&&!S.rev.includes(j)?`<button id="h${j}" data-a="rv:${j}" class="hid" aria-label="Hidden part: ${x[2]}. Tap to see it."><span class="q" aria-hidden="true">؟</span><small>${x[2]}</small></button>`:`<div class="pt ${S.hid.includes(j)?'seen':''}"><span class="q" lang="ar">${x[0]}</span><small><b>${x[1]}</b><br>${x[2]}</small></div>`).join('')}</div>${earAyah(s.id)}<div class="row">${h<c.length?'<button class="b go" id="hd" data-a="hide:">Hide a part</button>':'<button class="b go" id="hd" data-a="st:play">Close the page and begin</button>'}${h?'<button class="b" data-a="unhide:">Show it all</button>':''}${h<c.length&&h?'<button class="b" data-a="st:play">I know it: begin</button>':''}<button class="b" data-a="unprac:">Back to the meaning</button></div>${!S.i||S.out?'<div style="margin-top:22px">'+hard()+'</div>':''}`}
 if(S.st=='ayah')return head+`<h1 id="q" tabindex="-1">Learn this ayah</h1><p style="margin-top:.5em">${AYAT[s.id].x}</p>${ayHTML(s.id)}<div class="row" style="margin-bottom:22px"><button class="b go" data-a="prac:">Practise: hide and say</button></div><h2>${S.restore?'Restore the page':s.ct}</h2><p>${S.restore?'Rebuild the ayah and answer four questions to bring this page back.':s.cq}</p><p>You have ${pl(S.li,'light')}. Each mistake puts one out.</p><div class="row"><button class="b" data-a="st:play">Close the page and begin</button><button class="b" data-a="st:read">Read the story again</button></div>`;
 if(S.st=='out')return head+`<h1 id="q" tabindex="-1">Your lamp has gone out</h1><p style="margin-top:.6em">You can't write what you are not sure of. Go back to the page, read it with care, and relight your lamp.</p><p>The parts you have already finished are safe. You can now win a bronze key at best, but you can come back for a better one.</p><div class="row"><button class="b go" data-a="relight:">Read again and relight</button><button class="b" data-a="map:">Leave this stop</button></div>`;
 if(S.st=='seal'){const g=S.g||save.seal[s.id];return `<div class="badge">${bigKey(badge(s.id),g)}</div><h1 id="q" tabindex="-1">${S.restore?'The page is whole again':S.was?'Your key':'You won a key!'}</h1><p style="margin:.3em 0"><b>Key ${S.i+1}: ${s.l}</b></p><p style="margin:.3em 0">${S.restore?`${s.n}'s page is restored, so the key works again.`:`${GN[g]} key${g=='gold'?': no mistakes at all.':g=='silver'?`: ${pl(S.lost,'light')} lost.`:'. Come back for a better one when you are ready.'}`}</p>${S.restore?'':`<p style="margin:.3em 0">${PW[g]?`<b>Its power:</b> ${PW[g]} in the next trial.`:'It still counts at the gate, but it has no power. Win a silver or gold key to get one.'}</p>`}<div class="rack">${keyRow(S.i/5|0,S.i)}<p>${keyN(S.i/5|0)==5?`You have all five keys. <b>${TRIALS[S.i/5|0].n}</b> is unlocked!`:`${keyText(S.i/5|0)}. Win all five to unlock <b>${TRIALS[S.i/5|0].lbl}: ${TRIALS[S.i/5|0].n}</b>.`}</p></div><h2>${s.l}</h2><p>${s.lt}</p><div class="word"><b>Try this</b><br>${s.y}</div>${!S.restore&&!S.was&&S.i<24&&ready(S.i+1)&&save.set.day&&!save.set.all?`<p>That is today's prophet. ${nm(STOPS[S.i+1])} opens tomorrow${TRIALS.some(t=>t.at==S.i)?', but a trial is ready for you now':''}.</p>`:S.i<24&&!ready(S.i+1)&&!S.restore?`<p>${nm(STOPS[S.i+1])} is coming soon, insha'Allah.</p>`:''}<div class="row"><button class="b go" data-a="${fades().length&&S.restore?'fades:':'onward:'}">${fades().length&&S.restore?'Next faded page':'Onward'}</button>${g!='gold'&&!S.restore?`<button class="b" data-a="redo:${S.i}">Try for the gold key</button>`:''}<button class="b" data-a="book:">My book</button></div>`}
 return head+lights()+`<p style="margin:0">Part ${S.r+1} of ${S.rounds.length}</p>`+roundHTML()}
const missed=()=>Object.keys(S.miss).map(i=>nm(STOPS[i]));
function trialHTML(){
 const t=TRIALS[S.t],j=S.t;
 if(S.st=='intro')return `<p style="margin:0">${t.who}</p><h1 id="q" tabindex="-1">${t.n}</h1><p style="margin-top:.7em">${t.why}</p><p>${t.rule}</p><p><b>${['You may take '+pl(S.max-1,'false road')+'. The next one ends the crossing.','You may misplace '+pl(S.max-1,'page')+'. The next one closes the archive.','There are 14 questions, one for each year.','You start 4 steps from defeat and 8 from victory.','You may slip '+pl(S.max-1,'time')+'. The next one ends the climb.','You may knock loose '+pl(S.max,'brick')+'. One more ends the trial.'][j]}</b></p><p>${S.pw?`Your keys give you ${powText(S)}.`:'Your keys have no powers here. Gold keys give second chances, and silver keys give hints.'}</p><p>You have one try at each question, and there is no timer. Every page you get wrong will fade until you study it again.</p><div class="row"><button class="b go" data-a="tstart:">Begin the trial</button><button class="b" data-a="book:">Study my book first</button></div>`;
 if(S.st=='fail'||S.st=='pass'){const m=missed(),w=S.st=='pass',last=j==5;return `<h1 id="q" tabindex="-1">${w?(last?'The book is finished':'You are through'):['The storm caught you','The archive has closed','The store is empty','The line has broken','You sank back down','The wall needs more work'][j]}</h1>${w?(last?`<p style="margin-top:.7em">Twenty-five bricks, and the house stands. The teacher opens your book and begins to read it to the children.</p><p>Prophet Muhammad ﷺ told people to pass on what they had from him, even if it was only one ayah. He warned them never to tell lies about him on purpose. You now have something true to pass on.</p><p>He ﷺ also said that the best of people are those who learn the Qur'an and teach it.</p>${refHTML('b3461 b5027 b3535')}<p style="margin-top:1em">You have ${STOPS.filter(s=>save.seal[s.id]=='gold').length} gold keys out of 25.</p>`:`<p style="margin-top:.7em">You got ${S.n>12&&j==4?12:j==4?'to the surface':S.n+' right'}${j==4?'':' and '+S.bad+' wrong'}. The road ahead is open.</p>`):`<p style="margin-top:.7em">This is not the end of the road. You now know exactly which pages to work on.</p>`}${m.length?`<p><b>${m.length==1?'This page has':'These pages have'} faded:</b> ${list(m)}.</p><p>${w?'Restore them before the next trial.':'Restore them, then try again. You will get a new mix of questions.'}</p>`:''}<div class="row">${m.length?'<button class="b go" data-a="fades:">Restore faded pages</button>':''}<button class="b ${m.length?'':'go'}" data-a="${last&&w?'book:':'onward:'}">${last&&w?'Open my book':w?'Onward':'Back to the map'}</button></div>`}
 const bar={0:()=>`<b>Crossing ${S.k} of 10</b><span>False roads: ${S.bad} of ${S.max}</span>`,1:()=>`<b>Page ${S.k} of ${S.Q.length}</b><span>Misplaced: ${S.bad} of ${S.max}</span>`,
  2:()=>`<b>${S.k<8?`Good year ${S.k} of 7`:`Hard year ${S.k-7} of 7`}</b><span>${S.grain<0?'The store is empty':pl(S.grain,'sack')+' in store'}</span>`,3:()=>`<b>Your line: step ${S.pos} of 12</b><span>Win at 12. Lose at 0.</span>`,4:()=>`<b>Layer ${S.n} of 12</b><span>Slips: ${S.bad} of ${S.max}</span>`,5:()=>`<b>${pl(S.n,'brick')} of 25</b><span>Loose: ${S.bad} (${S.max} allowed)</span>`}[j]();
 const cells=j==2?Array.from({length:14},(_,i)=>`<i class="${i<S.k?'on':''} ${i>6?'hard':''}"></i>`):j==3?Array.from({length:12},(_,i)=>`<i class="${i<S.pos?'on':''}"></i>`):null;
 return `<div class="hud">${bar}</div>${cells?`<div class="meter" aria-hidden="true">${cells.join('')}</div>`:''}${S.pw?`<div class="pw"><span>${sealArt('gold')}Second chances: <b>${S.sc}</b></span><span>${sealArt('silver')}Hints: <b>${S.hi}</b></span></div>`:''}${roundHTML()}`}
let shown='';
function setScene(){const t=S.v=='trial'?TRIALS[S.t]:STOPS[S.i],k=S.v=='stop'&&S.st=='read'&&!S.all?WALK[t.id][S.wi||0].p:'';if(S.v=='trial'||(k&&shown==t.id+k+S.wi))return;if(!k&&shown==t.id)return;shown=k?t.id+k+S.wi:t.id;$('scene').innerHTML=k?`<div class="go">${pic.svg(k)}</div>`:scene(t.id,t.cap);}
function draw(focus,top){
 if(!S||V!='stage')return;keep();closeWord();if(top)recStop();setScene();queueMicrotask(()=>{recShow();recWarm()});if(!AUDIO.one&&S.v=='stop'&&S.st=='ayah'&&!navigator.connection?.saveData)ayatOf(AYAT[STOPS[S.i].id].r).forEach(k=>recFile(AUDIO.at[k][0]).catch(()=>{}));$('panel').innerHTML=S.v=='stop'?stopHTML():trialHTML();if(S.v=='stop'&&(S.peek||['read','ayah','seal'].includes(S.st))&&!(S.st=='read'&&!S.all&&['ask','ok'].includes(S.gs))){const id=STOPS[S.i].id;gloss($('panel'),S.peek||S.st=='read'&&S.all?[]:met(id,S.st=='read'?S.wi||0:99))}
 if(S.v=='trial'){const[p,d]=gauge(),s=$('ts');s.style.setProperty('--p',p);s.style.setProperty('--d',d);s.querySelectorAll('.bk').forEach((b,i)=>b.style.opacity=i<S.n?1:.1)}
 if(S.msg)say(S.msg);
 if(focus){let f=$(focus);if(!f||f.disabled)f=$('q');f.focus({preventScroll:!!top});if(!top&&focus=='next')$('next').scrollIntoView({block:'nearest'})}
 if(top){const y=innerWidth>=940||['read','out','seal','intro','pass','fail'].includes(S.st)&&!S.peek?0:$('panel').getBoundingClientRect().top+scrollY-$('bar').offsetHeight;scrollTo(0,y)}}

/* ===== Players ===== */
let nw='';
const cleanName=t=>t.replace(/\s+/g,' ').trim().slice(0,20),taken=(n,me)=>who.list.some(p=>p!==me&&pname(p).toLowerCase()==n.toLowerCase());
const done25=o=>{const c=RS.filter(s=>o?.seal?.[s.id]).length,a=o?.sess;return a&&a.v=='stop'&&STOPS[a.i]&&ready(a.i)&&!['seal'].includes(a.st)?`In the middle of ${nm(STOPS[a.i])}`:c?pl(c,'key'):'Not started yet'};
const saved=id=>{if(id===who.on)return{...save,sess:S};try{return JSON.parse(localStorage.getItem(keyOf(id)))}catch(e){return null}};
const setName=(p,t)=>{const n=cleanName(t);if(!n){note('Type a name first.');return false}if(taken(n,p)){note(`There is already a player called ${n}.`);return false}p.n=n;keepWho();return true};
const playAs=id=>{keep();who.on=id;keepWho();readSave();S=save.sess;V='map';settle();applySet();fx.tap()};
Object.assign(ACT,{
 players(){fx.tap();show('who')},
 pick(k){const p=who.list[+k];if(!p)return;if(p.id!==who.on)playAs(p.id);show('map')},
 addp(){const p={id:'p'+Date.now().toString(36),n:''};if(who.list.length>=20)return note('This device has as many players as it can hold.');if(!setName(p,$('pn')?.value||''))return $('pn')?.focus();nw='';who.list.push(p);playAs(p.id);show('intro')},
 rename(){if(setName(player(),$('rn')?.value||'')){fx.good();show('settings',true);note('Name saved.');$('rn')?.focus({preventScroll:true})}},
 rmp(){const b=$('rmp');if(!b.dataset.sure){b.dataset.sure=1;b.textContent=`Yes, remove ${pname(player())}`;return say('This removes this player and all their progress, and cannot be undone. Press again to remove.')}
  const gone=who.on;who.list=who.list.filter(p=>p.id!==gone);S=null;try{localStorage.removeItem(keyOf(gone));localStorage.removeItem(keyOf(gone)+'-set-aside')}catch(e){}who.on=who.list[0].id;keepWho();readSave();S=save.sess;V='map';settle();applySet();show('who')}});

/* ===== Book, page, settings, introduction ===== */
const view=v=>{closeWord();recStop();const nt=$('note');if(nt)nt.hidden=true;if(v!='stage'){$('ck')?.remove();document.body.classList.remove('chk')}['map','stage','page'].forEach(x=>$(x).hidden=x!=v)};
function openNode(k){const n=NODES[k];if(!nodeReady(n)){fx.tap();return note(n.k=='stop'?`${nm(STOPS[n.i])} is coming soon, insha'Allah.`:`You have ${keyText(n.i)}. The next prophets are coming soon, insha'Allah.`)}if(!isOpen(k)){fx.bad();const f=NODES[firstOpen()];return say(n.k=='trial'?`Locked. You have ${keyText(n.i)}.`:`Locked. Finish ${f.k=='stop'?STOPS[f.i].n:TRIALS[f.i].n} first.`)}
 if(!save.intro)return show('intro');
 if(resting(k)&&!(S&&S.v=='stop'&&S.i==n.i))return show('rest');
 const same=S&&(n.k=='stop'?S.v=='stop'&&S.i==n.i:S.v=='trial'&&S.t==n.i);if(closed()&&!same)return show('busy');
 if(S&&(n.k=='stop'?S.v=='stop'&&S.i==n.i:S.v=='trial'&&S.t==n.i)&&!['seal','pass','fail'].includes(S.st))return ACT.back();
 n.k=='trial'?openTrial(n.i):sealed(n.i)?openPage(n.i):begin(n.i)}
function openPage(i){if(closed())return show('busy');const s=STOPS[i],f=faded(i),g=sealed(i);V='view';document.body.dataset.mood=s.m;view('page');
 $('pg').innerHTML=`<h1 id="ph" tabindex="-1">${name(s)}</h1>${arab(s)}${f?`<p class="say" style="margin:0 0 14px">This page has faded. Study it, then restore it.</p>`:`<div class="sealrow" style="margin-bottom:14px">${sealArt(g)}<b>${GN[g]} key</b></div>`}${readHTML(s)}<h2>The ayah</h2><p>${AYAT[s.id].x}</p>${ayHTML(s.id)}<h2>${s.l}</h2><p>${s.lt}</p><div class="row">${f?`<button class="b go" data-a="restore:${i}">Restore this page</button>`:`<button class="b ${g=='gold'?'':'go'}" data-a="redo:${i}">${g=='gold'?'Take the challenge again':'Try for a better key'}</button>`}<button class="b" data-a="book:">My book</button><button class="b" data-a="leave:">Map</button></div>`;
 gloss($('pg'));scrollTo(0,0);$('ph').focus({preventScroll:true})}
function show(v,quiet){V=v;document.body.dataset.mood='night';
 if(v=='map'){view('map');drawMap();if(!quiet){if(save.intro){const n=$('n'+hereNode());n.scrollIntoView({block:'center'});n.focus({preventScroll:true})}else{scrollTo(0,0);$('h-map').focus({preventScroll:true})}}return}
 view('page');const live=S&&!['seal','pass','fail'].includes(S.st),bk=live?`<button class="b go" data-a="back:">Back to ${S.v=='stop'?nm(STOPS[S.i]):TRIALS[S.t].n}</button>`:'<button class="b go" data-a="leave:">Map</button>';
 if(v=='intro')$('pg').innerHTML=`<h1 id="ph" tabindex="-1">The empty book</h1><p>A teacher at the end of this road needs a true book about the prophets. You have an empty book with 25 pages, and a lamp.</p>${player().n?'':`<p><label for="nm"><b>What is your name?</b></label><br><input class="tx" id="nm" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="You can leave this empty" value="${esc(nw)}"></p>`}<ol class="how"><li><b>Walk</b> through a prophet's story.</li><li><b>Learn</b> a short ayah.</li><li><b>Prove it</b> with the page closed. You have ${pl(lv().li,'light')}, and each mistake puts one out.</li><li><b>Win a key.</b> Five keys unlock a trial. Gold and silver keys give you powers there.</li></ol><p>${RS.length>1?'One new prophet opens each day.':`${nm(RS[0])}'s story is ready now. The others are coming soon, insha'Allah.`}</p><div class="row"><button class="b go" data-a="begin:">Take the lamp</button><button class="b" id="set2">Settings</button></div>`;
 if(v=='who')$('pg').innerHTML=`<h1 id="ph" tabindex="-1">Who is playing?</h1><ul class="pp">${who.list.map((p,k)=>`<li><button data-a="pick:${k}" id="pl${k}"><span class="av" aria-hidden="true">${esc([...pname(p)][0].toUpperCase())}</span><span><b>${esc(pname(p))}</b><small>${done25(saved(p.id))}</small></span></button></li>`).join('')}</ul><h2>New player</h2><p><label for="pn">Name</label><br><input class="tx" id="pn" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(nw)}"></p><div class="row"><button class="b go" data-a="addp:">Add player</button></div>`;
 if(v=='about')$('pg').innerHTML=`<h1 id="ph" tabindex="-1">About this game</h1><h2>Sources</h2><p>Every fact has its ayah or hadith beside it. The notes on the ayat are short points from the tafsir of Shaykh Abdur-Rahman as-Sa'di. They are not the whole tafsir. The meanings of the words come from the ayat and hadith shown with them, the translators' notes, and what the scholars wrote: Ibn Taymiyyah on worship, an-Nawawi on repentance, and Ibn as-Salah on sahih hadith. The hadith are from Sahih al-Bukhari, Sahih Muslim, and Jami' at-Tirmidhi where graded sahih. You can look up any number on <a href="https://quran.com" target="_blank" rel="noopener">Quran.com</a> or <a href="https://sunnah.com" target="_blank" rel="noopener">Sunnah.com</a>.</p><h2>The English</h2><p>The Arabic is the text of the Qur'an itself. The translation of the ayat is Saheeh International, published by Noor International Center on <a href="https://quranenc.com/en/browse/english_saheeh" target="_blank" rel="noopener">QuranEnc.com</a>, version 1.1.2, with nothing changed. The translation of the hadith is the one on <a href="https://sunnah.com" target="_blank" rel="noopener">Sunnah.com</a>. The story and the notes are in simple English written for this game. The sounds in English letters are a rough guide, so learn from a teacher too.</p><h2>The recitation</h2><p>Shaykh Muhammad Siddiq al-Minshawi, murattal (Hafs), from Islamic Network, for personal and educational use. Word timings: Quran Word Timings, CC BY 4.0.</p><h2>The journey</h2><p>The road, the book, the lamp and the teacher are made up for the game. The stories of the prophets are not. The 25 prophets are in the order commonly used in teaching, and the exact order of some is not certain. No prophet, angel or companion is drawn or voiced. The pictures are only imagined.</p><h2>For parents and teachers</h2><p>Keys are only a score, and say nothing about anyone's faith. Please ask someone knowledgeable to go through the game before you teach from it.</p><div class="row">${bk}</div>`;
 if(v=='book'){const c=STOPS.filter((s,i)=>sealed(i)).length,fd=fades();$('pg').innerHTML=`<h1 id="ph" tabindex="-1">${passed(5)?'Your finished book':'My book'}</h1><p>${c} of 25 keys. ${fd.length?`<b>${pl(fd.length,'page')} faded.</b> Trials stay closed until every page is whole.`:''}</p><div class="kl" role="group" aria-label="What the keys do">${[['gold','Gold','No mistakes. One second chance in the trial.'],['silver','Silver','Lost some lights. One hint in the trial.'],['clay','Bronze','Your lamp went out. It counts at the gate, with no power.']].map(k=>`<div>${sealArt(k[0])}<b>${k[1]}</b><small>${k[2]}</small></div>`).join('')}</div>${live||fd.length?`<div class="row" style="margin:0 0 8px">${live?bk:''}${fd.length?`<button class="b ${live?'':'go'}" data-a="fades:">Restore ${nm(fd[0])}</button>`:''}</div>`:''}${[0,1,2,3,4].map(k=>`<h2>${TRIALS[k].who=='Ayat from the whole road'?'Yunus to Muhammad ﷺ':TRIALS[k].who}</h2><ul class="pp">${STOPS.slice(k*5,k*5+5).map((s,x)=>{const i=k*5+x,g=ready(i)&&sealed(i),f=ready(i)&&faded(i),o=isOpen(nodeOf('stop',i));return `<li><button class="${f?'fd':g?'':'no'}" data-node="${nodeOf('stop',i)}" ${o?'':'aria-disabled="true"'}>${g?sealArt(g):sealArt('')}<span><b>${nm(s)}</b><small>${f?'Faded: study and restore it':g?`${GN[g]} key: ${s.l}`:o?'Empty page: open now':ready(i)?'Empty page: locked':'Coming soon'}</small></span></button></li>`}).join('')}</ul>`).join('')}<h2>Trials</h2><ul class="pp">${TRIALS.map((t,j)=>{const k=nodeOf('trial',j),o=isOpen(k);return `<li><button class="${passed(j)?'':'no'}" data-node="${k}" ${o?'':'aria-disabled="true"'}>${gateArt(passed(j),'#8c2a45').replace('viewBox="0 0 300 200"','viewBox="50 0 200 200"')}<span><b>${t.n}</b><small>${t.sub}</small><small>${keyText(j)}. ${!nodeReady(NODES[k])?'Coming soon':passed(j)?'Passed. You can take it again.':o?(fd.length?'Restore faded pages first':'Ready'):'Locked'}</small></span></button></li>`}).join('')}</ul><div class="row">${live?'':bk}<button class="b" data-a="words:">Look it up</button></div>`}
 if(v=='rest'){const n=NODES[firstOpen()],d=STOPS.filter((_,i)=>sealed(i)).at(-1);$('pg').innerHTML=`<h1 id="ph" tabindex="-1">Rest here tonight</h1><p>You have finished one prophet's story today. That is a good day's walk. ${nm(STOPS[n.i])} opens tomorrow.</p><p>Before you go, tell somebody one thing you learned today. Or say today's ayah again from memory.</p><div class="row">${bk}<button class="b" data-node="${nodeOf('stop',idx(d.id))}">Read ${nm(d)} again</button><button class="b" data-a="words:">Look it up</button></div><p class="tip">This keeps the road to one new prophet a day. You can change it in <button class="lk" id="set2">Settings</button>.</p>`}
 if(v=='busy')$('pg').innerHTML=`<h1 id="ph" tabindex="-1">Your book is closed</h1><p>You are in the middle of ${S.v=='stop'?nm(STOPS[S.i])+'\'s challenge':TRIALS[S.t].n}. Finish it from memory, or leave it and come back when you are ready. If you leave, you start it again from the beginning.</p><div class="row">${bk}<button class="b" data-a="map:">Leave it</button></div>`;
 if(v=='words')$('pg').innerHTML=`<h1 id="ph" tabindex="-1">Look it up</h1>${closed()?'<p>Your page is closed, so some words are hidden and some meanings are shorter.</p>':''}<p><label for="wf"><b>Search</b></label><br><input id="wf" type="search" autocomplete="off" placeholder="mercy, Musa or 2:30" value="${wq.replace(/["<>&]/g,'')}"></p><div id="wl">${lookHTML()}</div><div class="row">${bk}<button class="b" data-a="book:">My book</button></div>`;
 if(v=='settings'){const s=save.set,f=(t,k,o,d='')=>`<fieldset><legend>${t}</legend>${d}<div class="set">${o.map(([v,l])=>`<button class="b" id="s-${k}-${v}" data-s="${k}:${v}" aria-pressed="${String(s[k])==String(v)}">${l}</button>`).join('')}</div></fieldset>`,oo=[[false,'Off'],[true,'On']];
  $('pg').innerHTML=`<h1 id="ph" tabindex="-1">Settings</h1>`+f('Help level','lvl',[['support','Supported'],['seeker','Seeker'],['scholar','Scholar']],`<span>${{support:'Supported: 6 lights, fewer choices, and you can look at the page for free. You still need to know it.',seeker:'Seeker: 4 lights, false answers mixed in, and looking at the page costs a light.',scholar:'Scholar: 3 lights, Arabic without English letters, and you are not told how many answers are right.'}[s.lvl]} Changes start from your next stop or trial.</span>`)+f('Text size','size',[[0,'Normal'],[1,'Large'],[2,'Extra large']])+f('High contrast','hc',oo)+f('Easy-reading spacing','easy',oo,'<span>More space between letters, words and lines.</span>')+f('Calm mode','calm',oo,'<span>Stops all movement in the pictures.</span>')+(RS.length<2?'':f('One prophet a day','day',oo,'<span>The next prophet opens the next day, so that you have time to remember. Trials are not held back.</span>')+f('Open every stop','all',oo,'<span>For teachers: visit stops and trials in any order.</span>'))
  +`<fieldset><legend>Player</legend><p style="margin:0"><label for="rn">Name</label><br><input class="tx" id="rn" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(player().n)}"></p><div class="set"><button class="b" data-a="rename:">Save name</button><button class="b" data-a="players:">Change player</button>${who.list.length>1?'<button class="b" id="rmp" data-a="rmp:">Remove this player</button>':''}</div></fieldset><fieldset><legend>Your progress</legend><span id="rs">Saved in this browser only. There is no account.</span><div class="set"><button class="b" id="reset" data-r="1">Start again from the beginning</button></div></fieldset><div class="row">${bk}<button class="b" id="abt">About this game</button></div>`}
 if(!quiet){scrollTo(0,0);$('ph').focus({preventScroll:true})}}

/* ===== Controls ===== */
document.addEventListener('click',e=>{const w=e.target.closest('.w');if(w)return openWord(w);const lb=e.target.closest('[data-play]');if(lb)return recPlay(lb.dataset.play,lb.dataset.from);const rb=e.target.closest('[data-read]');if(rb)return openRead(rb);
 if(e.target.id=='def-x')return closeWord(1);if(!e.target.closest('#def'))closeWord();
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.node)return openNode(+t.dataset.node);
 if(t.dataset.a){const i=t.dataset.a.indexOf(':');return ACT[t.dataset.a.slice(0,i)](t.dataset.a.slice(i+1))}
 if(t.dataset.s){let[k,v]=t.dataset.s.split(':');v=v=='true'?true:v=='false'?false:k=='size'?+v:v;save.set[k]=v;keep();applySet();fx.tap();show('settings',true);$(t.id).focus({preventScroll:true});return}
 if(t.dataset.r){if(t.dataset.r=='1'){t.dataset.r='2';t.textContent='Yes, clear everything';$('rs').textContent='This removes every key and trial, and cannot be undone. Press again to start from the beginning.';say($('rs').textContent)}else{Object.assign(save,{seal:{},fade:{},gate:{},weak:{},intro:0,last:''});S=null;keep();show('settings',true);$('rs').textContent='Your book is empty again.';say('Your book is empty again.');$('reset').focus()}return}
 if(t.id=='home')show('map');if(t.id=='bok')show('book');if(t.id=='set'||t.id=='set2')show('settings');if(t.id=='abt'||t.id=='abt0')show('about');
 if(t.id=='snd'){save.set.snd=!save.set.snd;keep();applySet();fx.tap()}
 if(t.id=='play'){const n=NODES[firstOpen()];S&&['stop','trial'].includes(S.v)?ACT.back():!save.intro?show('intro'):!n?show('book'):soon()?openPage(lastDone()):n.k=='trial'&&fades().length?ACT.fades():openNode(firstOpen())}
});
const N=t=>+t;for(const k of['opt','pk','sq','gp','wd','at','fx','walk','guess']){const f=ACT[k];ACT[k]=j=>f(N(j))}
document.addEventListener('submit',e=>{e.preventDefault();ACT.nm()});
document.addEventListener('input',e=>{if(e.target.id=='pn'||e.target.id=='nm')nw=e.target.value;if(e.target.id=='wf'){wq=e.target.value;wall=false;$('wl').innerHTML=lookHTML()}
 if(e.target.id=='num'&&S?.R){S.R.val=e.target.value.replace(/[^\d.,%-]/g,'');keep()}});
addEventListener('keydown',e=>{if(e.key=='Escape')return closeWord(1);if(e.key=='Enter'&&e.target.classList?.contains('tx')){e.preventDefault();return{pn:ACT.addp,rn:ACT.rename,nm:()=>ACT.begin('')}[e.target.id]?.()}if(card?.k=='r'&&(e.key=='ArrowRight'||e.key=='ArrowLeft'))return ACT.turn(e.key=='ArrowRight'?1:-1);const w=e.target.closest?.('.w');if(w&&(e.key=='Enter'||e.key==' ')){e.preventDefault();return openWord(w)}if(!$('def').hidden&&!e.target.closest?.('#stage'))return;
 if(V!='stage'||!S?.R||S.R.done||e.target.id=='num'||e.ctrlKey||e.metaKey||e.altKey)return;const k=+e.key-1;if(k>=0&&k<4&&(S.R.d.t=='mc'||S.R.d.t=='claim'))$('o'+k)?.click()});

document.getElementById('look0').onclick=()=>show('words');
/* A saved place in the game is checked before it is opened */
const settle=()=>{
 if(S&&['seal','pass','fail'].includes(S.st)&&V!='stage')S=null;
 if(S&&S.ver!=4&&S.ver!=5){S.ver=4;if(S.R&&!S.R.done&&(S.R.d.t=='ay'||S.R.d.ay||(S.R.d.ar&&S.v=='stop')))S.R=make(S.R.d.t=='ay'?S.R.d:S.v=='stop'&&S.st=='play'?(S.rounds[S.r]=aym(STOPS[S.i].id)):ayq('yunus','mean'))}
 if(S&&!(S.v=='stop'?ready(S.i):nodeReady({k:'trial',i:S.t})))S=null;
 {const d=S?.R?.d;if(d?.t=='ay'&&!S.R.done&&AYAT[d.id].c.some(c=>!S.R.o.some(o=>o[0]==c[0])))S.R=make(d)}};
const start=d=>{$('hero').insertAdjacentHTML('afterbegin',HERO());applySet();if(d&&'S'in d){S=d.S;V=d.V;wq=d.wq||'';wt=d.wt||'w';nw=d.nw||''}else S=save.sess;
 settle();if(!(d&&'S'in d)&&who.list.length>1)V='who';
 if(V=='stage'&&S){stage();draw()}else show(['book','settings','intro','words','rest','about','who'].includes(V)?V:'map',true)};
window.claude?.hot?.snapshot(()=>({S,V,wq,wt,nw}));
/* Start once, and never wait long for the viewer to answer */
let begun=false;const boot=d=>{if(begun)return;begun=true;start(d)};
window.claude?.hot?.ready?(window.claude.hot.ready(boot),setTimeout(boot,1500,null)):boot(null);
}

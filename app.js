'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='jomtonton';
let S={age:'',lang:'',fav:[],hide:[],own:[],pin:'',auto:true,seen:[],limit:0,day:'',used:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const svg=(b)=>`<svg viewBox="0 0 48 48" aria-hidden="true">${b}</svg>`;
const heart='M24 41C9 30 5 23 5 16a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 7-4 14-19 25z';
const CATS={
 baru:{n:'Video baru',c:'#fff09a',i:`<path d="M24 3l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 18l14-2z" fill="#f08c00" stroke="#f08c00" stroke-width="3" stroke-linejoin="round"/><path d="M24 15v13M24 34v.500" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,q:'Apa perkara baik yang kamu nampak dalam video tadi?'},
 geng:{n:'YouTuber kegemaran',c:'#ffd2c2',i:`<circle cx="24" cy="16" r="10" fill="#c23b22"/><path d="M6 44c0-11 8-16 18-16s18 5 18 16z" fill="#c23b22"/><path d="M21 11l8 5-8 5z" fill="#fff"/>`,q:'Apa yang seronok dalam video tadi? Cerita pada ibu atau ayah.'},
 kasih:{n:'Kasih sayang',c:'#ffc9c4',i:`<path d="${heart}" fill="#ef4f5f"/><path d="M13 15q2-4 6-3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,q:'Siapa yang kamu sayang? Pergi peluk dia sekarang!'},
 syukur:{n:'Iman & syukur',c:'#d3cdf6',i:`<path d="M31 6a18 18 0 1 0 11 27A15 15 0 0 1 31 6z" fill="#6a56c9"/><path d="M36 13l2 5 5 .4-4 3.4 1.300 5-4.300-2.700-4.300 2.700 1.300-5-4-3.400 5-.4z" fill="#ffb52e"/>`,q:'Cuba sebut tiga perkara yang kamu syukuri hari ini.'},
 tanggung:{n:'Tanggung&shy;jawab',c:'#bfe6d2',i:`<rect x="9" y="8" width="30" height="35" rx="5" fill="#1f8a63"/><rect x="17" y="4" width="14" height="8" rx="3" fill="#17383a"/><path d="M15 21l3 3 5-6M15 33l3 3 5-6M28 22h6M28 34h6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,q:'Apa satu tugas di rumah yang kamu boleh buat hari ini?'},
 baik:{n:'Baik hati & adab',c:'#ffe08f',i:`<circle cx="16" cy="15" r="8" fill="#d97706"/><circle cx="33" cy="17" r="7" fill="#17383a"/><path d="M3 42c0-11 6-16 13-16s12 5 12 16z" fill="#d97706"/><path d="M23 42c0-9 4-14 10-14s12 5 12 14z" fill="#17383a"/>`,q:'Apa satu kebaikan yang kamu boleh buat untuk kawan?'},
 emosi:{n:'Perasaan',c:'#c5e3fb',i:`<circle cx="24" cy="24" r="19" fill="#2d7fc4"/><circle cx="17" cy="20" r="3" fill="#fff"/><circle cx="31" cy="20" r="3" fill="#fff"/><path d="M15 29q9 9 18 0" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,q:'Apa perasaan kamu sekarang? Cerita pada ibu atau ayah.'},
 hidup:{n:'Kemahiran hidup',c:'#f8cfa6',i:`<path d="M6 23L24 7l18 16v18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#c2562a"/><rect x="19" y="28" width="10" height="15" rx="2" fill="#fff"/>`,q:'Apa benda baru yang kamu nak cuba buat sendiri?'},
 badan:{n:'Badan & sihat',c:'#f9c8de',i:`<path d="M15 6c6-3 12-3 18 0 7 4 7 13 3 19-2 4-2 17-6 17s-3-11-6-11-2 11-6 11-4-13-6-17C8 19 8 10 15 6z" fill="#fff" stroke="#c13a77" stroke-width="3"/>`,q:'Bahagian badan mana yang kamu baru kenal tadi?'},
 alam:{n:'Alam & sains',c:'#cdebac',i:`<path d="M24 44V22" stroke="#3d6b12" stroke-width="4" stroke-linecap="round"/><path d="M24 26C10 27 6 18 6 9c11 0 18 5 18 17z" fill="#5d9c1c"/><path d="M24 32c0-11 7-16 18-16 0 10-6 17-18 16z" fill="#83c02f"/>`,q:'Apa yang kamu belajar? Cuba ajar orang lain pula.'},
 lagu:{n:'Lagu best',c:'#ffd0ea',i:`<path d="M18 36V11l22-5v25" stroke="#a3278a" stroke-width="5" fill="none" stroke-linejoin="round"/><ellipse cx="12" cy="37" rx="7" ry="6" fill="#a3278a"/><ellipse cx="34" cy="32" rx="7" ry="6" fill="#a3278a"/>`,q:'Lagu apa yang kamu paling suka? Jom nyanyi sama-sama!'},
 cikgu:{n:'Lagu cikgu',c:'#cfe8c9',i:`<rect x="4" y="7" width="40" height="28" rx="4" fill="#24613a" stroke="#b5793a" stroke-width="4"/><path d="M13 26V16l10-2v10" stroke="#fff" stroke-width="3" fill="none"/><circle cx="11" cy="27" r="3" fill="#fff"/><circle cx="21" cy="25" r="3" fill="#fff"/><path d="M29 16h8M29 23h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M14 43l3-7M34 43l-3-7" stroke="#b5793a" stroke-width="4" stroke-linecap="round"/>`,q:'Siapa cikgu yang kamu suka? Nanti ucap terima kasih pada cikgu.'},
 kartun:{n:'Kartun Malaysia',c:'#ffcfa8',i:`<path d="M15 4l9 9 9-9" stroke="#17383a" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="4" y="13" width="40" height="29" rx="7" fill="#e2542b"/><rect x="10" y="19" width="28" height="17" rx="4" fill="#fff"/><path d="M21 22l9 5.500-9 5.500z" fill="#17383a"/>`,q:'Apa perangai baik watak dalam cerita tadi?'},
 mukbang:{n:'Mukbang',c:'#c9ecf0',i:`<path d="M5 23h38c0 11-7 19-19 19S5 34 5 23z" fill="#127c8a"/><path d="M12 19c0-7 6-9 12-9s12 2 12 9z" fill="#fff"/><path d="M31 15L43 4M35 18L46 9" stroke="#8a4b20" stroke-width="3.500" stroke-linecap="round"/>`,q:'Makan secukupnya ya. Apa makanan sihat yang kamu suka?'}
};
// Butang di skrin utama. Setiap satu menggabungkan topik dalam CATS.
const GROUPS={
 baru:{of:['baru']},
 geng:{of:['geng']},
 nilai:{n:'Nilai murni',as:'kasih',of:['kasih','tanggung','baik','emosi']},
 syukur:{of:['syukur']},
 ilmu:{n:'Ilmu & sains',as:'alam',of:['alam','badan','hidup']},
 lagu:{n:'Lagu',of:['lagu','cikgu']},
 kartun:{of:['kartun']},
 mukbang:{of:['mukbang']}
};
for(const k in GROUPS)GROUPS[k]={...CATS[GROUPS[k].as||k],...GROUPS[k]};
const AGES=[['','Semua umur'],['4','4–6'],['7','7–9'],['10','10–12']],LANGS=[['','Semua'],['ms','Melayu'],['en','English']];
let cat='',favOnly=false,cur=null,player=null,tick=0,gen=0;
const baruList=()=>S.auto&&typeof BARU!=='undefined'?BARU:[];
// Susunan dikocok sekali setiap kali app dibuka, jadi tak sama setiap kali.
// Video automatik pula ikut yang paling baru dulu, bergilir antara channel.
const RANK={},rank=v=>RANK[v.id]??(RANK[v.id]=Math.random());
if(typeof BARU!=='undefined'){const n={};for(const v of BARU){n[v.by]=(n[v.by]??-1)+1;RANK[v.id]=n[v.by]+Math.random()*.9}}
const AUTO=['baru','geng'];
let picks=null;
function pilih(){const l=all().filter(v=>!AUTO.includes(v.c)&&fits(v));const f=l.filter(v=>!S.seen.includes(v.id)),o=l.filter(v=>S.seen.includes(v.id));return [...f.sort((a,b)=>rank(a)-rank(b)),...o.sort((a,b)=>rank(a)-rank(b))].slice(0,8).map(v=>v.id)}
const fits=v=>(!S.lang||v.l===S.lang)&&(!S.age||(v.a[0]<=+S.age+2&&v.a[1]>=+S.age));
const all=()=>[...S.own,...VIDEOS,...baruList()].filter(v=>CATS[v.c]&&!S.hide.includes(v.id));
const shown=()=>all().filter(v=>(!cat||GROUPS[cat].of.includes(v.c))&&fits(v)&&(!favOnly||S.fav.includes(v.id))).sort((a,b)=>rank(a)-rank(b));
const thumb=v=>`<div class="th" style="--c:${CATS[v.c].c}">${svg(CATS[v.c].i)}<img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" onerror="this.remove()"></div>`;
const card=v=>`<div class="v"><button class="go" data-v="${v.id}">${thumb(v)}<b>${esc(v.t)}</b><small>${esc(v.by)}</small></button><button class="fav" data-f="${v.id}" aria-label="Kegemaran" aria-pressed="${S.fav.includes(v.id)}"><svg viewBox="0 0 48 48"><path d="${heart}"/></svg></button></div>`;
const seg=(l,k)=>l.map(([v,n])=>`<button data-k="${k}" data-x="${v}" aria-pressed="${S[k]===v}">${n}</button>`).join('');
function draw(){
  $('#ages').innerHTML=seg(AGES,'age');$('#langs').innerHTML=seg(LANGS,'lang');
  $('#cats').innerHTML=Object.entries(GROUPS).map(([k,c])=>`<button class="cat" style="--c:${c.c}" data-c="${k}" aria-pressed="${cat===k}">${svg(c.i)}${c.n}</button>`).join('');
  $('#favb').setAttribute('aria-pressed',favOnly);
  const l=shown();let h='';
  if(!l.length)h=`<div class="empty">${favOnly?'Belum ada kegemaran di sini. Tekan hati pada video yang kamu suka.':'Tiada video untuk pilihan ini. Cuba umur, bahasa atau topik lain.'}</div>`;
  else{
    if(!cat&&!favOnly){picks=picks||pilih();const p=picks.map(i=>l.find(v=>v.id===i)).filter(Boolean);if(p.length)h+=`<h2>Pilihan kali ini</h2><div class="grid">${p.map(card).join('')}</div>`}
    const part=cat?GROUPS[cat].of.map(k=>[CATS[k].n,[k]]):Object.values(GROUPS).map(g=>[g.n,g.of]);
    for(const [n,of] of part){const g=l.filter(v=>of.includes(v.c));if(g.length)h+=`<h2>${n}</h2><div class="grid">${g.map(card).join('')}</div>`}
  }
  $('#out').innerHTML=h;
}
/* ---- pemain ---- */
const I={back:'<path d="M30 8L14 24l16 16" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',play:'<path d="M14 7l27 17-27 17z" fill="currentColor"/>',pause:'<path d="M11 7h9v34h-9zM28 7h9v34h-9z" fill="currentColor"/>',full:'<path d="M6 17V6h11M31 6h11v11M42 31v11H31M17 42H6V31" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',rew:'<path d="M23 8L6 24l17 16zM42 8L25 24l17 16z" fill="currentColor"/>',fwd:'<path d="M25 8l17 16-17 16zM6 8l17 16L6 40z" fill="currentColor"/>'};
let api;
function loadApi(){return api||(api=new Promise((ok,no)=>{
  const s=document.createElement('script');const t=setTimeout(()=>s.onerror(),15000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(t);ok()};
  s.onerror=()=>{clearTimeout(t);s.remove();api=null;no()};s.src='https://www.youtube.com/iframe_api';document.head.append(s)}))}
const mmss=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function nextList(v){const p=shown().filter(x=>x.id!==v.id);const i=shown().findIndex(x=>x.id===v.id);const r=[...p.slice(Math.max(i,0)),...p.slice(0,Math.max(i,0))];return [...r.filter(x=>x.c===v.c),...r.filter(x=>x.c!==v.c)].slice(0,4)}
function stop(){gen++;clearInterval(tick);if(player){try{player.destroy()}catch(e){}player=null}}
function closeWatch(){stop();cur=null;const w=$('#watch');w.hidden=true;w.className='';w.innerHTML='';document.body.style.overflow=''}
async function watch(id,from=0){
  if(over())return lock();
  const v=all().find(x=>x.id===id);if(!v)return;
  stop();const g=gen,w=$('#watch');cur=v;w.hidden=false;w.scrollTop=0;document.body.style.overflow='hidden';
  const nx=nextList(v);
  w.innerHTML=`<div class="wt"><button class="rb" data-w="close" aria-label="Balik">${svg(I.back)}</button><h2>${esc(v.t)}</h2></div>
  <div class="wl"><div class="pl"><div class="stage" id="stage"><div id="yt"></div></div>
  <div class="ctl" id="ctl"><button class="rb big" data-w="play" id="pp" aria-label="Main">${svg(I.play)}</button><button class="rb" data-w="rew" aria-label="Undur 10 saat">${svg(I.rew)}</button><input type="range" id="sk" min="0" max="1000" value="0" aria-label="Kedudukan video"><time id="tm">0:00</time><button class="rb" data-w="fwd" aria-label="Maju 10 saat">${svg(I.fwd)}</button><button class="rb" data-w="full" aria-label="Skrin besar">${svg(I.full)}</button></div></div>
  <div class="nx">${nx.length?'<h3>Lepas ini</h3>':''}${nx.map(x=>`<button data-v="${x.id}">${thumb(x)}<b>${esc(x.t)}</b><small>${esc(x.by)}</small></button>`).join('')}</div></div>`;
  let seeking=false;const sk=$('#sk');
  sk.oninput=()=>{seeking=true};sk.onchange=()=>{if(player&&player.getDuration)player.seekTo(sk.value/1000*player.getDuration(),true);seeking=false};
  try{await loadApi()}catch(e){if(g===gen)fail('Video tak dapat dibuka. Semak internet, kemudian cuba lagi.',true);return}
  if(g!==gen)return;
  player=new YT.Player('yt',{host:'https://www.youtube-nocookie.com',videoId:v.id,playerVars:{autoplay:1,start:Math.floor(from),controls:0,rel:0,fs:0,playsinline:1,iv_load_policy:3,disablekb:1,hl:'ms',origin:location.origin},
    events:{onReady:e=>{if(g===gen)e.target.playVideo()},onStateChange:e=>{if(g!==gen)return;const p=e.data===1||e.data===3;$('#pp').innerHTML=svg(p?I.pause:I.play);$('#pp').setAttribute('aria-label',p?'Berhenti sekejap':'Main');if(e.data===0)ended(v);else if(e.data===2)setTimeout(()=>{if(g===gen&&player.getPlayerState()===2)paused(v)},600)},
    onError:()=>{if(g===gen)fail('Video ini tak boleh dimainkan. Jom pilih yang lain!')}}});
  tick=setInterval(()=>{if(!player||!player.getPlayerState)return;
    // Kalau pemain bertukar ke video yang tiada dalam pilihan, pasang semula video asal.
    const now=player.getVideoData&&player.getVideoData();if(now&&now.video_id&&now.video_id!==v.id)return watch(v.id);
    if(!seeking){const d=player.getDuration()||0,t=player.getCurrentTime()||0;sk.value=d?t/d*1000:0;$('#tm').textContent=mmss(t)+' / '+mmss(d)}
    if(player.getPlayerState()===1){if(!S.seen.includes(v.id))S.seen=[...S.seen,v.id].slice(-400);roll();S.used++;save();if(over()){closeWatch();lock()}}},1000);
}
function panel(h){stop();$('#watch').classList.remove('full');$('#stage').innerHTML=`<div class="msg">${h}</div>`;$('#ctl').hidden=true}
function ended(v){const n=nextList(v)[0];panel(`<small>Dah habis!</small><p>${CATS[v.c].q}</p><div class="row">${n?`<button class="btn" data-v="${n.id}">Video seterusnya</button>`:''}<button class="btn q" data-v="${v.id}">Ulang</button><button class="btn q" data-w="close">Pilih lain</button></div>`)}
// Masa berhenti, YouTube tunjuk video lain dalam pemainnya. Jadi kita tutup pemain dan tunjuk skrin sendiri.
function paused(v){const t=player.getCurrentTime()||0;panel(`<p>Rehat sekejap</p><div class="row"><button class="btn" data-v="${v.id}" data-t="${t}">Sambung</button><button class="btn q" data-w="close">Pilih lain</button></div>`)}
function fail(t,retry){panel(`<p>${t}</p><div class="row">${retry?`<button class="btn" data-v="${cur.id}">Cuba lagi</button>`:''}<button class="btn q" data-w="close">Balik</button></div>`)}
/* ---- had masa ---- */
const today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
function roll(){if(S.day!==today()){S.day=today();S.used=0}}
const over=()=>{roll();return S.limit>0&&S.used>=S.limit*60};
function lock(){const l=$('#lock');l.hidden=false;l.innerHTML='<p>Masa menonton hari ini dah habis. Jom main di luar, baca buku atau tolong ibu ayah!</p><button class="btn" id="unl">Ibu Ayah</button>';$('#unl').onclick=()=>gate(()=>settings())}
/* ---- ibu ayah ---- */
const dlg=$('#dlg');
function gate(ok){
  const first=!S.pin;
  dlg.innerHTML=`<h2>Ruang Ibu Ayah</h2><p>${first?'Pilih PIN 4 nombor. Jangan beritahu anak-anak ya.':'Masukkan PIN 4 nombor.'}</p><form><input class="fld pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" type="password" aria-label="PIN" required><div class="err" role="alert"></div><div class="row"><button class="btn">${first?'Simpan PIN':'Masuk'}</button><button type="button" class="btn q" data-x="1">Batal</button></div></form>`;
  dlg.querySelector('[data-x]').onclick=()=>dlg.close();
  dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const i=dlg.querySelector('input');
    if(first){S.pin=i.value;save();ok()}else if(i.value===S.pin)ok();else{dlg.querySelector('.err').textContent='PIN salah. Cuba lagi.';i.value='';i.focus()}};
  if(!dlg.open)dlg.showModal();dlg.querySelector('input').focus();
}
function vid(u){u=u.trim();if(/^[\w-]{11}$/.test(u))return u;try{const x=new URL(/^https?:/.test(u)?u:'https://'+u);const h=x.hostname.replace(/^(www|m|music)\./,'');let id='';if(h==='youtu.be')id=x.pathname.slice(1,12);else if(h==='youtube.com'||h==='youtube-nocookie.com')id=x.searchParams.get('v')||(x.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)||[])[1]||'';return /^[\w-]{11}$/.test(id)?id:''}catch(e){return ''}}
function settings(msg=''){
  roll();const e=[...S.own,...VIDEOS,...baruList()];
  dlg.innerHTML=`<h2>Ruang Ibu Ayah</h2>
  <h3>Had masa menonton sehari</h3><p>Hari ini dah tonton ${Math.floor(S.used/60)} minit.</p>
  <select class="fld" id="lim" aria-label="Had masa">${[[0,'Tiada had'],[15,'15 minit'],[30,'30 minit'],[45,'45 minit'],[60,'1 jam'],[90,'1 jam 30 minit'],[120,'2 jam']].map(([m,n])=>`<option value="${m}" ${S.limit===m?'selected':''}>${n}</option>`).join('')}</select>
  <button class="btn q" id="rst">Kira semula masa hari ini</button>
  <h3>Video baru automatik</h3><p>Video terbaru dari Omar & Hana, Didi & Friends, Upin & Ipin, SciShow Kids, Sesame Street, dan semua YouTuber kegemaran (Aqil Zulkiflee, Dinda & Kasih, Faiq Freestyle). Video ini belum disemak oleh sesiapa.</p>
  <select class="fld" id="aut" aria-label="Video baru automatik"><option value="1">Hidup</option><option value="0" ${S.auto?'':'selected'}>Tutup</option></select>
  <h3>Tambah video sendiri</h3><p>Salin link video dari YouTube. Tonton dulu sampai habis sebelum tambah.</p>
  <form id="add"><input class="fld" name="u" placeholder="Link YouTube" aria-label="Link YouTube" required><input class="fld" name="t" placeholder="Tajuk video" aria-label="Tajuk video" required maxlength="80"><select class="fld" name="c" aria-label="Topik">${Object.entries(CATS).filter(([k])=>k!=='baru').map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('')}</select><select class="fld" name="l" aria-label="Bahasa"><option value="ms">Melayu</option><option value="en">English</option></select><div class="err" role="alert">${esc(msg)}</div><button class="btn">Tambah</button></form>
  <h3>Senarai video</h3><p>Video yang disorok tak akan muncul untuk anak.</p>
  <div class="list">${e.map(v=>`<div><span>${esc(v.t)}</span>${v.own?`<button data-del="${v.id}">Buang</button>`:`<button data-hide="${v.id}">${S.hide.includes(v.id)?'Tunjuk':'Sorok'}</button>`}</div>`).join('')}</div>
  <h3>PIN</h3><div class="row" style="justify-content:flex-start"><button class="btn q" id="np">Tukar PIN</button><button class="btn" id="done">Siap</button></div>`;
  if(!dlg.open)dlg.showModal();
  $('#lim').onchange=x=>{S.limit=+x.target.value;save()};
  $('#aut').onchange=x=>{S.auto=x.target.value==='1';save();settings()};
  $('#rst').onclick=()=>{S.used=0;save();settings()};
  $('#np').onclick=()=>{S.pin='';gate(()=>settings())};
  $('#done').onclick=()=>dlg.close();
  $('#add').onsubmit=x=>{x.preventDefault();const f=new FormData(x.target),id=vid(f.get('u'));const er=dlg.querySelector('.err');
    if(!id)return er.textContent='Link itu bukan link video YouTube.';
    if(e.some(v=>v.id===id))return er.textContent='Video itu dah ada dalam senarai.';
    S.own.unshift({id,t:f.get('t').trim(),c:f.get('c'),l:f.get('l'),a:[4,12],by:'Pilihan ibu ayah',own:1});save();settings('Dah ditambah.')};
  dlg.querySelector('.list').onclick=x=>{const b=x.target.closest('button');if(!b)return;const y=dlg.scrollTop;
    if(b.dataset.del)S.own=S.own.filter(v=>v.id!==b.dataset.del);else{const i=b.dataset.hide;S.hide=S.hide.includes(i)?S.hide.filter(z=>z!==i):[...S.hide,i]}
    save();settings();dlg.scrollTop=y};
}
dlg.addEventListener('close',()=>{dlg.innerHTML='';if(!over())$('#lock').hidden=true;draw()});
/* ---- tekan ---- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||dlg.contains(b))return;const d=b.dataset;
  if(d.v)watch(d.v,+d.t||0);
  else if(d.f){S.fav=S.fav.includes(d.f)?S.fav.filter(x=>x!==d.f):[...S.fav,d.f];save();draw()}
  else if(d.k){S[d.k]=d.x;picks=null;save();draw()}
  else if(d.c){cat=cat===d.c?'':d.c;draw()}
  else if(b.id==='favb'){favOnly=!favOnly;draw()}
  else if(b.id==='parent')gate(()=>settings());
  else if(d.w==='close')closeWatch();
  else if(d.w==='full')$('#watch').classList.toggle('full');
  else if(d.w&&player&&player.getPlayerState){
    if(d.w==='play')player.getPlayerState()===1?player.pauseVideo():player.playVideo();
    else player.seekTo(Math.max(0,player.getCurrentTime()+(d.w==='fwd'?10:-10)),true)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&player&&player.pauseVideo)player.pauseVideo()});
const net=()=>{$('#off').hidden=navigator.onLine};addEventListener('online',net);addEventListener('offline',net);net();
draw();if(over())lock();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

'use strict';
// Quran Reader 4.0: HTML5 media-first player with explicit source failover.
// Reciter identity is never replaced when one provider fails.
const Player=(()=>{
 const a=document.getElementById('quranNativeAudio')||new Audio();
 const folders={"iq.akram":"Akram_AlAlaqimy_128kbps","eg.neana":"Ahmed_Neana_128kbps","eg.banna":"mahmoud_ali_al_banna_32kbps","eg.tablawi":"Mohammad_al_Tablaway_128kbps","eg.jibreel":"Muhammad_Jibreel_128kbps","eg.minshawi":"Minshawy_Mujawwad_192kbps","eg.husary":"Husary_Muallim_128kbps","sa.sudais":"Abdurrahmaan_As-Sudais_192kbps","sa.maher":"MaherAlMuaiqly128kbps","sa.shuraim":"Saood_ash-Shuraym_128kbps","sa.dosari":"Yasser_Ad-Dussary_128kbps","sa.qatami":"Nasser_Alqatami_128kbps","sa.shatri":"Abu_Bakr_Ash-Shaatree_128kbps","sa.ajmi":"ahmed_ibn_ali_al_ajamy_128kbps","sa.juhany":"Abdullaah_3awwaad_Al-Juhaynee_128kbps","sa.budair":"Salah_Al_Budair_128kbps","sa.ayyoub":"Muhammad_Ayyoub_128kbps","sa.jaber":"Ali_Jaber_64kbps","sa.qasim":"Muhsin_Al_Qasim_192kbps","sa.rifai":"Hani_Rifai_192kbps","sa.ghamdi":"Ghamadi_40kbps","ye.abbad":"Fares_Abbad_64kbps","sy.sowaid":"Ayman_Sowaid_64kbps",'ar.abdulbasitmurattal':'Abdul_Basit_Murattal_192kbps','ar.abdulbasitmujawwad':'Abdul_Basit_Mujawwad_128kbps'};
 const verseUrl=(r,c,v)=>folders[r]
  ?'https://everyayah.com/data/'+folders[r]+'/'+String(c+1).padStart(3,'0')+String(v+1).padStart(3,'0')+'.mp3'
  :'https://cdn.islamic.network/quran/audio/128/'+r+'/'+(offsets[c]+v+1)+'.mp3';
 let localObjectUrl=null;
 let s={local:false,localName:'',configured:false,active:false,chapter:0,position:0,reader:'ar.alafasy',repeat:false,single:false,full:false,speed:1,sleepUntil:0,status:'',credit:'',creditUrl:'',provider:'',errorDetail:''};
 let generation=0, timer,mediaTimer, resolving=false, retrying=false, playRequested=false;
 let usedProviders=[],usedUrls=[];
 // Prefetch the next verse while the current one plays. One visible player remains.
 let nextBuffer=null, nextKey='', nextPending=null;
 const nextVerse=(c,v)=>v+1<SalahQuran[c].length?[c,v+1]:c<113?[c+1,0]:null;
 function clearNext(){if(nextBuffer){nextBuffer.removeAttribute('src');nextBuffer.load();}nextBuffer=null;nextKey='';nextPending=null;}
 function warmNext(g){
  if(g!==generation||s.full||s.local||s.single||s.repeat||!s.configured)return;
  const nv=nextVerse(s.chapter,s.position);if(!nv)return;
  const url=verseUrl(s.reader,nv[0],nv[1]);
  if(nextKey===url)return;
  clearNext();nextKey=url;
  // The browser may reuse a warmed media response; do not download entire surah eagerly.
  const pre=new Audio();pre.preload='auto';pre.src=url;nextBuffer=pre;
  try{pre.load();}catch{}
 }

 const sourceName=p=>p==='mp3-static'||p==='mp3-api'?'MP3Quran':p==='way'?'Way2Quran':p;
 const stopMediaTimeout=()=>{if(mediaTimer){clearTimeout(mediaTimer);mediaTimer=undefined;}};
 const annotate=()=>{if('mediaSession' in navigator&&typeof MediaMetadata!=='undefined'){
  navigator.mediaSession.metadata=new MediaMetadata({title:names[s.chapter]+(s.full?'':' - '+(s.position+1)),artist:reciters.find(x=>x[0]===s.reader)?.[1]||'',album:'ترتيل المصحف'});
 }};
 function mediaTimeout(g){stopMediaTimeout();mediaTimer=setTimeout(()=>{
  if(g===generation&&a.readyState<2&&s.status==='loading')failure(g,'انتهت مهلة تحميل الصوت');
 },22000);}
 function applyAudio(audio,g){
  if(g!==generation)return false;
  usedProviders.push(audio.provider);usedUrls.push(audio.url);
  s.provider=audio.provider;s.credit=audio.credit?.text||sourceName(audio.provider);
  s.creditUrl=audio.credit?.url||'';s.errorDetail='';s.status='loading';
  try{a.preload='auto';a.src=audio.url;a.playbackRate=s.speed;a.load();annotate();mediaTimeout(g);if(nextKey===audio.url)clearNext();}catch(e){failure(g,e.message||'Load error');return false;}
  return true;
 }
 async function begin(g){
  if(g!==generation||resolving)return;
  resolving=true;
  try{
   const audio=s.full?await fullAudio(s.reader,s.chapter,usedProviders,usedUrls):{
    provider:'verse',url:verseUrl(s.reader,s.chapter,s.position),credit:{text:'Islamic Network / EveryAyah'}
   };
   if(g!==generation)return;
   if(!applyAudio(audio,g))return;
   if(playRequested){try{await a.play();}catch(e){
    if(g!==generation)return;
    if(e?.name==='NotAllowedError'){
     s.active=false;s.status='tap';stopMediaTimeout();
    }else if(e?.name!=='AbortError'){
     // Media errors may also fire an 'error' event. The retry guard handles both.
     failure(g,e?.message||'Media playback failed');
    }
   }}
  }catch(e){if(g===generation){s.active=false;s.status='error';s.errorDetail=String(e.message||e);stopMediaTimeout();}}
  finally{resolving=false;if(g===generation&&retrying){retrying=false;void begin(g);}}
 }
 function failure(g,detail){
  if(g!==generation||s.status==='finished'||s.status==='tap')return;
  stopMediaTimeout();s.active=false;s.errorDetail=String(detail||'Audio unavailable');
  if(s.full&&!s.local){
   if(resolving){retrying=true;return;}
   s.status='loading';void begin(g);
  }else{s.status='error';}
 }
 function load(play=true){
  const g=++generation;stopMediaTimeout();resolving=false;retrying=false;
  usedProviders=[];usedUrls=[];playRequested=!!play;
  a.pause();a.removeAttribute('src');a.load();
  if(s.full||s.local||s.single)clearNext();
  s.status='loading';s.active=false;s.credit='';s.creditUrl='';s.provider='';s.errorDetail='';
  void begin(g);
 }
 function step(d){
  if(!s.configured)return;
  if(s.local)return;
  if(s.full){
   const list=fullReciterSurahs(s.reader);
   const next=d>0?list.find(n=>n>s.chapter+1):list.toReversed?list.toReversed().find(n=>n<s.chapter+1):[...list].reverse().find(n=>n<s.chapter+1);
   if(!next){a.pause();s.active=false;s.status='finished';return;}
   s.chapter=next-1;s.position=0;load(true);return;
  }
  let c=s.chapter,v=s.position+d;
  if(v<0){if(c===0)return;c--;v=SalahQuran[c].length-1;}
  if(v>=SalahQuran[c].length){if(c===113){a.pause();s.active=false;s.status='finished';return;}c++;v=0;}
  s.chapter=c;s.position=v;load(true);
 }
 async function resume(){
  if(!s.configured)return;
  playRequested=true;
  if(s.status==='error'||s.status==='missing'){load(true);return;}
  if(resolving)return;
  if(!a.src){load(true);return;}
  try{await a.play();}catch(e){if(e?.name==='NotAllowedError'){s.active=false;s.status='tap';}else failure(generation,e?.message||'Playback rejected');}
 }
 a.addEventListener('playing',()=>{stopMediaTimeout();s.active=true;s.status='playing';s.errorDetail='';});
 a.addEventListener('timeupdate',()=>{
  if(s.full||s.local||s.single||s.repeat||nextBuffer||!a.duration||!Number.isFinite(a.duration))return;
  const connection=navigator.connection;
  if(connection?.saveData||/2g/.test(connection?.effectiveType||''))return;
  let ahead=0;try{for(let i=0;i<a.buffered.length;i++)if(a.buffered.start(i)<=a.currentTime&&a.buffered.end(i)>=a.currentTime)ahead=a.buffered.end(i)-a.currentTime;}catch{}
  if(a.duration-a.currentTime<22&&ahead>=8)warmNext(generation);
 });
 a.addEventListener('canplay',()=>{stopMediaTimeout();if(s.status==='loading'&&!a.paused)s.status='playing';});
 a.addEventListener('pause',()=>{s.active=false;});
 a.addEventListener('waiting',()=>{if(s.status!=='tap'&&s.configured){s.status='loading';mediaTimeout(generation);}});
 a.addEventListener('stalled',()=>{if(s.status==='loading')mediaTimeout(generation);});
 a.addEventListener('error',()=>{
  if(!s.configured||s.status==='error'||s.status==='finished')return;
  failure(generation,'تعذر الوصول للملف الصوتي أو تعذر فك ترميزه');
 });
 a.addEventListener('ended',()=>{
  stopMediaTimeout();if(s.repeat){a.currentTime=0;resume();}
  else if(s.single){s.active=false;s.status='finished';}
  else step(1);
 });
 const api={
  select(c,r,_offset,_count,v,_name,play,single=false){
   clearNext();const full=!!fullReaders[r];
   Object.assign(s,{configured:true,local:false,localName:'',chapter:c,reader:r,position:full?0:v,single:full?true:single,full});
   if(play){load(true);return;}
   // V5.5: choosing a verse must not fetch audio. The source is set when play is pressed.
   ++generation;resolving=false;retrying=false;playRequested=false;stopMediaTimeout();
   a.pause();if(a.getAttribute('src')){a.removeAttribute('src');a.load();}
   s.active=false;s.status='';s.provider='';s.credit='';s.creditUrl='';s.errorDetail='';
  },
  state(){return JSON.stringify({...s,elapsed:Math.round((a.currentTime||0)*1000),duration:Number.isFinite(a.duration)?Math.round(a.duration*1000):0});},
  pause(){playRequested=false;a.pause();s.active=false;if(s.status==='playing')s.status='paused';},
  resume,step,repeat(v){s.repeat=!!v;},speed(v){s.speed=v;a.playbackRate=v;},
  seek(v){if(Number.isFinite(a.duration)&&a.duration>0)a.currentTime=v/1000;},
  sleep(v){if(timer)clearTimeout(timer);s.sleepUntil=v?Date.now()+v*60000:0;if(v)timer=setTimeout(()=>{api.pause();s.sleepUntil=0;},v*60000);},
  localFile(file){
    if(!(file instanceof File)||!file.size)return;
    ++generation;clearNext();stopMediaTimeout();playRequested=true;resolving=false;retrying=false;
    a.pause();a.removeAttribute('src');a.load();
    if(localObjectUrl)URL.revokeObjectURL(localObjectUrl);
    localObjectUrl=URL.createObjectURL(file);
    s={...s,configured:true,local:true,localName:file.name,full:true,single:true,active:false,status:'loading',provider:'local',credit:'ملف من الجهاز',creditUrl:'',errorDetail:''};
    a.src=localObjectUrl;a.playbackRate=s.speed;a.load();annotate();
    const g=generation;mediaTimeout(g);
    a.play().catch(e=>{if(g!==generation)return;s.status=e?.name==='NotAllowedError'?'tap':'error';s.errorDetail=e?.message||'Failed to play local file';stopMediaTimeout();});
  },
  source(){return s.local?'':a.currentSrc||a.src;},
  url:verseUrl,key:verseUrl
 };
 if('mediaSession' in navigator){for(const [action,fn] of Object.entries({play:api.resume,pause:api.pause,nexttrack:()=>step(1),previoustrack:()=>step(-1),seekto:e=>api.seek(e.seekTime*1000)})){try{navigator.mediaSession.setActionHandler(action,fn);}catch{}}}
 return api;
})();

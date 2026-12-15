'use strict';
// Quran Reader 4.0: verified-name, source-aware full-surah audio catalog.
// The lists below describe indexed recordings; actual network/media availability is
// checked by the browser's audio element at playback time (and diagnostics.html).
// IMPORTANT: Never silently substitute audio by a different reciter.
const ALL_SURAHS=Object.freeze(Array.from({length:114},(_,i)=>i+1));
const fullReaders={
 'ar.raadkurdi':{
  names:['رعد محمد الكردي','رعد الكردي','Raad Mohammad Al-Kurdi'],
  surahs:ALL_SURAHS, providers:['mp3-static','mp3-api','way'],
  mp3server:'https://server6.mp3quran.net/kurdi/', mp3id:221,
  waySlug:'raad-mohammad-al-kurdi', wayStyle:'murattal',
  page:'https://www.mp3quran.net/ar/kurdi'
 },
 'ar.peshawakurdi':{
  names:['بيشوا قادر الكردي','بيشه وا قادر الكردي','Peshawa Qadir Al-Kurdi'],
  surahs:ALL_SURAHS, providers:['mp3-api','way'],
  waySlug:'peshawa-qadir-al-kurdi', wayStyle:'murattal',
  page:'https://www.mp3quran.net/ar/peshawa'
 },
 'ar.farmanshawani':{
  names:['فرمان شواني','Farman Shawani'],
  surahs:ALL_SURAHS, providers:['way','mp3-api'],
  waySlug:'farman-shawani',wayStyle:'murattal',
  page:'https://way2quran.com/ar/reciters/farman-shawani'
 },
 'iq.akram':{
  names:['أكرم العلاقمي','Akram Al-Alaqimy','Akram Alalaqmi'],
  surahs:ALL_SURAHS, providers:['mp3-static','mp3-api','way'],
  mp3server:'https://cdn.mp3quran.net/audio/akram-alaqmi/r1/',
  waySlug:'akram-al-alaqmi',wayStyle:'murattal',
  page:'https://www.mp3quran.net/ar/akrm'
 },
 'iq.ammar':{
  names:['عمار العبيدي','Ammar Al-Obaidi','Ammar Al Obaidi'],
  surahs:[1,2,3,4,5,6,7,8,9,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
  providers:['way'], waySlug:'ammar-al-obaidi',wayStyle:'murattal',
  page:'https://way2quran.com/ar/reciters/ammar-al-obaidi'
 },
 'iq.namiq':{
  names:['نامق مصطفى','Namiq Mustafa'],
  surahs:[1,2,3,4,5,8,9,11,12,16,17,18,19,20,22,25,27,28,33,34,36,37,38,40,47,48,49,53,55,56,67,72,74,76,77,78,79,80,81,83,84,85,86,89,91,93],
  providers:['way'], waySlug:'namiq-mustafa',wayStyle:'murattal',
  page:'https://way2quran.com/ar/reciters/namiq-mustafa'
 },
 'iq.nema':{
  names:['نعمة الحسان','نعمه الحسان','Neamah Al-Hassan'],
  surahs:ALL_SURAHS, providers:['mp3-static','mp3-api','way'],
  mp3server:'https://server8.mp3quran.net/namh/',mp3id:88,
  waySlug:'neama-al-hassan',wayStyle:'murattal',
  page:'https://www.mp3quran.net/ar/namh'
 },
 'eg.mohammadhassan':{
  names:['محمد حسان','Muhammad Hassan'],
  surahs:ALL_SURAHS, providers:['way'],waySlug:'muhammad-hassan',wayStyle:'murattal',
  page:'https://way2quran.com/ar/reciters/muhammad-hassan'
 }
};
const recitationApi='https://way2quran.com/api/public/v1';
const mp3Api='https://mp3quran.net/api/v3/reciters';
const sourceNormalize=s=>String(s||'').normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
const padS=n=>String(n).padStart(3,'0');
const fullReciterSurahs=id=>fullReaders[id]?[...fullReaders[id].surahs]:ALL_SURAHS.slice();
const catalogCache=new Map();
const requestTimeout=11000;
async function catalogJson(url){
 if(catalogCache.has(url))return catalogCache.get(url);
 const job=(async()=>{
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),requestTimeout);
  try{
   const r=await fetch(url,{signal:ctrl.signal,cache:'default',credentials:'omit'});
   if(!r.ok)throw new Error('HTTP '+r.status+' · '+new URL(url).hostname);
   const body=await r.json();
   if(body?.status==='fail'||body?.status==='error')throw Error(body.message||'Catalog unavailable');
   return body;
  }finally{clearTimeout(timer);}
 })();
 catalogCache.set(url,job);
 try{return await job;}catch(e){catalogCache.delete(url);throw e;}
}
function enumerateSurahs(values){
 if(typeof values==='string')values=values.split(/[,;\s]+/);
 if(!Array.isArray(values))return [];
 return [...new Set(values.map(v=>Number(v&&typeof v==='object'?(v.number??v.id??v.surah):v)).filter(n=>Number.isInteger(n)&&n>=1&&n<=114))].sort((a,b)=>a-b);
}
function trustedAudioUrl(url,provider){
 const u=new URL(url);
 if(u.protocol!=='https:')throw Error('Audio must use HTTPS');
 if(provider==='way'&&u.hostname!=='media.way2quran.com')throw Error('Unexpected Way2Quran audio host');
 if(provider.startsWith('mp3')&&!(u.hostname==='mp3quran.net'||u.hostname.endsWith('.mp3quran.net')))throw Error('Unexpected MP3Quran audio host');
 return u.href;
}
function sameReciter(r,info){
 const name=sourceNormalize(r.nameAr||r.name||r.nameEn||'');
 return !!name&&info.names.some(n=>sourceNormalize(n)===name);
}
async function mp3CatalogReader(info){
 let body;
 if(info.mp3id){try{body=await catalogJson(mp3Api+'?language=ar&reciter='+info.mp3id);}catch{}}
 let entries=body?.reciters||[];
 let match=entries.find(r=>sameReciter(r,info));
 if(!match){body=await catalogJson(mp3Api+'?language=ar');entries=body?.reciters||[];match=entries.find(r=>sameReciter(r,info));}
 if(!match)throw Error('Reader not present in MP3Quran catalog');
 const recordings=(match.moshaf||[]).map(m=>({m,surahs:enumerateSurahs(m.surah_list)})).filter(x=>x.surahs.length);
 const rec=recordings.find(x=>/حفص|hafs/i.test(x.m.name||''))||recordings[0];
 if(!rec?.m.server)throw Error('MP3Quran recording unavailable');
 const u=new URL(rec.m.server);
 if(u.protocol!=='https:'||!(u.hostname==='mp3quran.net'||u.hostname.endsWith('.mp3quran.net')))throw Error('Untrusted MP3Quran server');
 return {server:u.href.replace(/\/?$/,'/'),surahs:rec.surahs};
}
async function wayCatalogReader(info){
 let body;
 try{body=await catalogJson(recitationApi+'/reciters/'+encodeURIComponent(info.waySlug));}
 catch{
  const search=await catalogJson(recitationApi+'/reciters?q='+encodeURIComponent(info.names[0]));
  const match=(search.data||[]).find(r=>sameReciter(r,info));
  if(!match?.slug)throw Error('Reader not found on Way2Quran');
  body=await catalogJson(recitationApi+'/reciters/'+encodeURIComponent(match.slug));
 }
 if(body?.status!=='success'||!body.data)throw Error('Way2Quran catalog unavailable');
 const reciter=body.data;
 if(!sameReciter(reciter,info))throw Error('Reciter name mismatch: '+(reciter.nameAr||''));
 const recitations=(reciter.recitations||[]).filter(r=>typeof r.slug==='string');
 let rec=recitations.find(r=>r.slug==='hafs-an-asim'&&r.style===info.wayStyle&&enumerateSurahs(r.surahs).length);
 if(!rec)rec=recitations.find(r=>r.slug==='hafs-an-asim'&&enumerateSurahs(r.surahs).length)||recitations[0];
 if(!rec)throw Error('No known recitation from Way2Quran');
 return {reciter:reciter.slug,recitation:rec.slug,style:rec.style??'none',surahs:enumerateSurahs(rec.surahs)};
}
async function sourceAudio(id,chapter,provider){
 const info=fullReaders[id],n=chapter+1;if(!info)throw Error('Unknown reciter');
 if(!info.surahs.includes(n))throw Error('Surah not recorded by selected reciter');
 if(provider==='mp3-static'){
  if(!info.mp3server)throw Error('No direct MP3Quran address');
  return {url:trustedAudioUrl(info.mp3server+padS(n)+'.mp3',provider),provider,credit:{text:'MP3Quran',url:info.page}};
 }
 if(provider==='mp3-api'){
  const cat=await mp3CatalogReader(info);
  if(!cat.surahs.includes(n))throw Error('Surah not listed in MP3Quran catalog');
  return {url:trustedAudioUrl(cat.server+padS(n)+'.mp3',provider),provider,credit:{text:'MP3Quran',url:info.page}};
 }
 if(provider==='way'){
  const cat=await wayCatalogReader(info);
  if(cat.surahs.length&&!cat.surahs.includes(n))throw Error('Surah not listed in Way2Quran recording');
  const path='/audio/'+encodeURIComponent(cat.reciter)+'/'+encodeURIComponent(cat.recitation)+'/'+n+'?style='+encodeURIComponent(cat.style);
  const result=await catalogJson(recitationApi+path);
  if(result?.status!=='success'||!result.data?.url)throw Error('Way2Quran has no playable audio');
  const credit=result.data.credit;
  return {url:trustedAudioUrl(result.data.url,provider),provider,credit:{text:credit?.text||'Way2Quran',url:credit?.url||info.page}};
 }
 throw Error('Unsupported audio provider');
}
/** Resolve the next *different* source after a failed request or media decode. */
async function fullAudio(id,chapter,usedProviders=[],usedUrls=[]){
 const info=fullReaders[id];if(!info)throw Error('Unknown reciter');
 let errs=[];
 for(const provider of info.providers){
  if(usedProviders.includes(provider))continue;
  try{
   const audio=await sourceAudio(id,chapter,provider);
   if(usedUrls.includes(audio.url)){errs.push(provider+': duplicate source');continue;}
   return audio;
  }catch(e){errs.push(provider+': '+String(e.message||e));}
 }
 throw new Error(errs.join('; ')||'No audio source available');
}
/** The gallery never needs a network request just to list surahs. */
async function discoverFullReader(id){
 if(!fullReaders[id])return null;
 return fullReaders[id];
}

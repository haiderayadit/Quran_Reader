'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let requests=[];
const names={
 'ammar-al-obaidi':'عمار العبيدي','namiq-mustafa':'نامق مصطفى',
 'peshawa-qadir-al-kurdi':'بيشوا قادر الكردي','farman-shawani':'فرمان شواني'
};
const fakeFetch=async url=>{
 requests.push(url);
 if(url==='namiq-audio.json')return {ok:true,json:async()=>({version:1,reciter:'iq.namiq',tracks:[]})};
 let data;
 if(url.includes('/api/public/v1/reciters/')){
  const slug=decodeURIComponent(url.split('/').at(-1));
  data={status:'success',data:{slug,nameAr:names[slug]||'قارئ غير معروف',recitations:[{slug:'hafs-an-asim',style:'murattal',surahs:[1,2,3,18,55]}]}};
 }else if(url.includes('/api/public/v1/audio/')){
  const p=url.split('/');const slug=p[p.indexOf('audio')+1];const no=parseInt(p[p.indexOf('audio')+3],10);
  data={status:'success',data:{url:`https://media.way2quran.com/${slug}/hafs-an-asim/${String(no).padStart(3,'0')}.mp3`,credit:{text:'Way2Quran',url:'https://way2quran.com/ar/reciters/'+slug}}};
 }else if(url.includes('/api/v3/reciters')){
  data={reciters:[{id:221,name:'رعد محمد الكردي',moshaf:[{name:'حفص عن عاصم',server:'https://server6.mp3quran.net/kurdi/',surah_list:'1,2,3,18,55'}]},{id:88,name:'نعمة الحسان',moshaf:[{name:'حفص عن عاصم',server:'https://server8.mp3quran.net/namh/',surah_list:'1,2,3,18,55'}]}]};
 }else throw new Error('Unexpected '+url);
 return {ok:true,json:async()=>data};
};
(async()=>{
 const sandbox={fetch:fakeFetch,URL,AbortController,setTimeout,clearTimeout,console,location:{href:'https://haiderayadit.github.io/Quran_Reader/'}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync(__dirname+'/../catalog.js','utf8')+`
 this.api={fullReaders,discoverFullReader,fullAudio,sourceAudio,enumerateSurahs,sourceNormalize};`,sandbox);
 const c=sandbox.api;
 assert.equal(c.fullReaders['iq.namiq'].surahs.length,46);
 assert.equal(c.fullReaders['iq.ammar'].surahs.length,50);
 assert.equal(c.fullReaders['iq.nema'].surahs.length,114);
 assert.deepEqual(Array.from(c.fullReaders['iq.namiq'].surahs.slice(0,5)),[1,2,3,4,5]);
 assert.equal((await c.discoverFullReader('iq.namiq')).surahs.length,0);
 assert.equal(requests.length,1,'Opening Namiq index checks the local audio manifest, not the network API');
 const nema=await c.fullAudio('iq.nema',0);
 assert.equal(nema.provider,'mp3-static');
 assert.equal(nema.url,'https://server8.mp3quran.net/namh/001.mp3');
 const raad=await c.fullAudio('ar.raadkurdi',17);
 assert.equal(raad.url,'https://server6.mp3quran.net/kurdi/018.mp3');
 assert.equal(requests.length,1,'Other reciters direct links must not require further API');
 const ammar=await c.fullAudio('iq.ammar',0);
 assert.equal(ammar.provider,'way');
 assert.equal(ammar.url,'https://media.way2quran.com/ammar-al-obaidi/hafs-an-asim/001.mp3');
 // On the live site Way2Quran did not recognize Namiq Mustafa.
 // V4.2 deliberately refuses to invent a working audio URL.
 assert.equal((await c.discoverFullReader('iq.namiq')).surahs.length,0);
 try{await c.fullAudio('iq.namiq',0);assert.fail('Unregistered audio must not be playable');}
 catch(e){assert.match(String(e.message),/لا يوجد تسجيل مرخّص/);}
 const farman=await c.fullAudio('ar.farmanshawani',0);
 assert.equal(farman.provider,'way');
 assert.equal(farman.url,'https://media.way2quran.com/farman-shawani/hafs-an-asim/001.mp3');
 const nemoFallback=await c.fullAudio('iq.nema',0,['mp3-static']);
 assert.equal(nemoFallback.provider,'mp3-api');
 assert.equal(c.enumerateSurahs('1,2,114,200').length,3);
 assert.equal(c.sourceNormalize('نِعْمَة الحَسَّان'),c.sourceNormalize('نعمة الحسان'));
 assert.equal(c.fullReaders['iq.namiq'].surahs.includes(6),false);
 try{await c.fullAudio('iq.namiq',5);assert.fail('Must not play missing surah');}catch(e){assert.match(e.message,/surah/i);}
 console.log('PASS catalog v4: static manifest, direct audio, Way API, MP3 API, names, unlisted surah, fallback');
})().catch(e=>{console.error(e);process.exit(1)});

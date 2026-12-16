'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/../catalog.js','utf8');
async function environment(manifest,requests={}){
 const urls=[];
 const ctx={
  URL,AbortController,console,setTimeout,clearTimeout,
  location:{href:'https://haiderayadit.github.io/Quran_Reader/index.html'},
  fetch:async url=>{
   urls.push(url);
   if(url==='namiq-audio.json')return manifest===null?{ok:false,status:404}:{ok:true,json:async()=>manifest};
   if(url.includes('way2quran.com'))throw new Error('Network access for Way2Quran should not happen');
   if(url.includes('mp3quran.net/api/v3/reciters'))return {ok:true,json:async()=>({reciters:[]})};
   throw Error('Unexpected fetch: '+url);
  }
 };
 vm.createContext(ctx);
 vm.runInContext(code+'\nthis.tests={fullReaders,discoverFullReader,fullAudio,registeredNamiq,sourceAudio};',ctx);
 return {api:ctx.tests,urls};
}
(async()=>{
 const blank=await environment({version:1,reciter:'iq.namiq',sourceName:'',sourceUrl:'',tracks:[]});
 assert.equal(blank.api.fullReaders['iq.namiq'].surahs.length,46);
 assert.equal((await blank.api.discoverFullReader('iq.namiq')).surahs.length,0,'Do not show 46 indexed surahs as ready to play');
 await assert.rejects(blank.api.fullAudio('iq.namiq',0),/لا يوجد تسجيل مرخّص/);
 assert.deepEqual(blank.urls,['namiq-audio.json']);
 const configured=await environment({version:1,reciter:'iq.namiq',sourceName:'Authorized archive',sourceUrl:'https://example.org/permission',tracks:[1,18,55,6,999]});
 const available=await configured.api.discoverFullReader('iq.namiq');
 assert.deepEqual(Array.from(available.surahs),[1,18,55]);
 const audio=await configured.api.fullAudio('iq.namiq',17);
 assert.equal(audio.provider,'hosted-namiq');
 assert.equal(audio.url,'https://haiderayadit.github.io/Quran_Reader/audio/namiq/018.mp3');
 assert.equal(audio.credit.text,'Authorized archive');
 await assert.rejects(configured.api.fullAudio('iq.namiq',1),/لا يوجد تسجيل مرخّص/);
 const missing=await environment(null);
 assert.equal((await missing.api.discoverFullReader('iq.namiq')).surahs.length,0);
 await assert.rejects(missing.api.fullAudio('iq.namiq',0),/لا يوجد تسجيل مرخّص/);
 assert.equal(configured.api.fullReaders['ar.raadkurdi'].mp3server,'https://server6.mp3quran.net/kurdi/');
 assert.equal((await configured.api.fullAudio('ar.raadkurdi',0)).url,'https://server6.mp3quran.net/kurdi/001.mp3');
 console.log('PASS V4.2 Namiq: 46 index != playable, hosted manifest, missing source, disallowed surahs, no reciter substitution, other Iraqi unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1;});

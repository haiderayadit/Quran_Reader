'use strict';
const fullReaders={ 'iq.ammar':{slug:'ammar-al-obaidi',surahs:Array.from({length:51},(_,i)=>i+1).filter(n=>n!==11)},'iq.namiq':{slug:'namiq-mustafa',surahs:[1,2,3,4,5,8,9,11,12,16,17,18,19,20,22,25,27,28,33,34,36,37,38,40,47,48,49,53,55,56,67,72,74,76,77,78,79,80,81,83,84,85,86,89,91,93]}};
const wayApi='https://way2quran.com/api/public/v1';
const catalogCache=new Map();
async function way(path){if(catalogCache.has(path))return catalogCache.get(path);const p=fetch(wayApi+path,{signal:AbortSignal.timeout(12000)}).then(async r=>{const j=await r.json();if(!r.ok||j.status!=='success')throw Error('Unavailable');return j.data;});catalogCache.set(path,p);try{return await p;}catch(e){catalogCache.delete(path);throw e;}}
async function fullAudio(id,c){const info=fullReaders[id];if(!info.surahs.includes(c+1))throw Error('Missing surah');const data=await way('/audio/'+info.slug+'/hafs-an-asim/'+(c+1)+'?style=murattal');const u=new URL(data.url);if(u.protocol!=='https:'||u.hostname!=='media.way2quran.com')throw Error('Invalid source');return data;}

'use strict';
const resultsEl=document.getElementById('results');
const log=[];
function addRow(id,label){
 const row=document.createElement('article');
 const head=document.createElement('h2');head.textContent=label;
 const state=document.createElement('p');state.className='pending';state.textContent='بانتظار الفحص';
 const detail=document.createElement('p');
 row.append(head,state,detail);resultsEl.append(row);
 return {state,detail};
}
const names={
 'ar.raadkurdi':'رعد محمد الكردي','ar.peshawakurdi':'بيشوا قادر الكردي',
 'ar.farmanshawani':'فرمان شواني','iq.akram':'أكرم العلاقمي',
 'iq.ammar':'عمار العبيدي','iq.namiq':'نامق مصطفى','iq.nema':'نعمة الحسان'
};
async function audioMetadata(url){
 return await new Promise((resolve,reject)=>{
  const audio=document.createElement('audio');audio.preload='metadata';
  let complete=false;
  const cleanup=()=>{clearTimeout(timer);audio.removeAttribute('src');audio.load();};
  const finish=(err)=>{if(complete)return;complete=true;cleanup();err?reject(err):resolve();};
  const timer=setTimeout(()=>finish(new Error('انتهت المهلة بعد 14 ثانية')),14000);
  audio.onloadedmetadata=()=>finish();audio.oncanplay=()=>finish();
  audio.onerror=()=>finish(new Error('رفض/فشل تحميل الصوت'));
  audio.src=url;audio.load();
 });
}
async function check(id,row){
 const info=fullReaders[id];let visited=[],error='';
 if(id==='iq.namiq'){
  const catalog=await discoverFullReader(id);
  if(!catalog.surahs.length){
   row.state.textContent='⚠️ لا توجد ملفات صوت مسجلة على الموقع';row.state.className='bad';
   row.detail.textContent='فهرس 46 سورة لا يكفي للتشغيل. Way2Quran لم يتعرف على القارئ. استخدم namiq-audio.json لملفات MP3 مصرّح باستخدامها.';
   log.push(names[id]+' : UNCONFIGURED : no playable recording registered; archive index 46 only');
   return;
  }
 }
 for(const source of info.providers){
  let audio;
  try{audio=await sourceAudio(id,info.surahs[0]-1,source);}
  catch(e){error=String(e.message||e);visited.push(source+': '+error);continue;}
  row.state.textContent='جاري فحص '+audio.provider+'…';
  try{await audioMetadata(audio.url);
    row.state.textContent='✅ يمكن تحميل الملف الصوتي';row.state.className='good';
    row.detail.textContent='المصدر: '+audio.credit.text+' | '+new URL(audio.url).hostname;
    log.push(names[id]+' : OK : '+audio.provider+' : '+audio.url);return;
  }catch(e){error=String(e.message||e);visited.push(source+': '+error);}
 }
 row.state.textContent='❌ لم يُحمّل الصوت';row.state.className='bad';
 row.detail.textContent=visited.join(' | ');
 log.push(names[id]+' : FAILED : '+row.detail.textContent);
}
document.getElementById('run').addEventListener('click',async()=>{
 log.length=0;resultsEl.replaceChildren();
 const btn=document.getElementById('run');btn.disabled=true;
 for(const [id,name] of Object.entries(names)){
  document.getElementById('status').textContent='جاري الفحص: '+name;
  await check(id,addRow(id,name));
 }
 document.getElementById('status').textContent='اكتمل الفحص. انسخ النتائج إذا ظهرت مشاكل.';btn.disabled=false;
});
document.getElementById('copy').addEventListener('click',()=>{
 const txt='Quran Reader 4.2 Audio Diagnostics\n'+new Date().toISOString()+'\n'+log.join('\n');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).catch(()=>window.prompt('انسخ النص',txt));
 else window.prompt('انسخ النص',txt);
});

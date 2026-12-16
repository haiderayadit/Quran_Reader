/* Quran Reader V5.1 — share surah/verse deep links and obtain authorized full-surah MP3. */
'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const out=$('downloadStatus'),source=$('downloadSource'),button=$('download'),shareMsg=$('shareStatus');
 if(!button||!out||!source)return;
 const tr=(ar,en)=>document.documentElement.lang==='en'?en:ar;
 let job=0;
 function refresh(){
  ++job;button.disabled=false;button.textContent=tr('تحميل السورة MP3','Download surah MP3');
  out.textContent='';source.hidden=true;source.removeAttribute('href');shareMsg.textContent='';
 }
 function selected(){
  const c=Number($('audioSurah').value),r=Number($('audioReciter').value);
  if(!Number.isInteger(c)||c<0||c>=114||!Number.isInteger(r)||r<0||r>=reciters.length)throw Error('Invalid selection');
  return {c,r,id:reciters[r][0],name:reciters[r][1]};
 }
 function surahLink(c,r){
  const u=new URL(location.href);
  u.search='';u.searchParams.set('surah',String(c+1));u.searchParams.set('reciter',reciters[r][0]);u.hash='listen';
  return u.href;
 }
 function verseLink(c,v){
  const u=new URL(location.href);u.search='';u.searchParams.set('surah',String(c+1));u.searchParams.set('ayah',String(v+1));u.hash='reader';return u.href;
 }
 async function sendShare(data,target){
  const content=[data.text,data.url].filter(Boolean).join('\n');
  if(navigator.share){
   try{await navigator.share(data);if(target)target.textContent=tr('تم فتح خيارات المشاركة','Sharing options opened');return;}
   catch(e){if(e?.name==='AbortError'){if(target)target.textContent='';return;}}
  }
  if(navigator.clipboard?.writeText){
   try{await navigator.clipboard.writeText(content);if(target)target.textContent=tr('تم نسخ النص والرابط. الصقهما في واتساب أو أي تطبيق.','Text and link copied. Paste them in any app.');return;}catch{}
  }
  // Graceful fallback when clipboard is denied on non-HTTPS contexts.
  window.prompt(tr('انسخ النص والرابط للمشاركة','Copy the text and link to share'),content);
  if(target)target.textContent=tr('يمكنك نسخ النص والرابط للمشاركة','You can copy the text and link to share');
 }
 $('shareSurah').addEventListener('click',async()=>{
  const {c,r}=selected();
  await sendShare({title:'ترتيل المصحف · '+names[c],text:'استمع إلى سورة '+names[c]+' بصوت '+reciters[r][1]+' عبر ترتيل المصحف',url:surahLink(c,r)},shareMsg);
 });
 $('dailyShare')?.addEventListener('click',async()=>{
  const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
  const ix=((day%total)+total)%total;
  let c=0;while(c<113&&offsets[c+1]<=ix)c++;
  const v=ix-offsets[c], verseText=SalahQuran[c][v];
  await sendShare({title:'آية اليوم · ترتيل المصحف',text:verseText+'\n[سورة '+names[c]+'، الآية '+(v+1)+']\nآية اليوم من ترتيل المصحف',url:verseLink(c,v)},$('dailyShareStatus'));
 });
 async function recording({c,r,id,name}){
  const info=fullReaders[id];
  if(info){
   // Reuse the same reciter-specific provider resolution as the one audio player.
   return fullAudio(id,c);
  }
  // For verse-by-verse reciters, only a verified exact-identity full-surah MP3 is accepted.
  const hint=/معلم|muallim/i.test(name)?'muallim':/مجود|mujawwad/i.test(name)?'mujawwad':'';
  return mp3V4Surah(name,c+1,hint);
 }
 function showSource(url){
  source.href=url;source.hidden=false;
  source.textContent=tr('فتح ملف السورة من مصدره (ثم حفظه من المتصفح)','Open surah MP3 from provider to save in browser');
 }
 async function trySave(url,name,seq){
  const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),95000);
  try{
   const res=await fetch(url,{mode:'cors',credentials:'omit',signal:ctrl.signal});
   if(!res.ok)throw new Error('HTTP '+res.status);
   if(seq!==job)return 'stale';
   const size=Number(res.headers.get('content-length')||0);
   if(size>80000000)return 'external';
   const blob=await res.blob();
   if(seq!==job)return 'stale';
   if(!blob.size)throw Error('Empty audio');
   const objectUrl=URL.createObjectURL(blob);
   const a=document.createElement('a');a.href=objectUrl;a.download=name+'.mp3';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
   return 'saved';
  }catch(e){return e instanceof TypeError?'external':String(e?.message||'external').includes('HTTP ') ? 'http-error':'external';}
  finally{clearTimeout(timer);}
 }
 button.addEventListener('click',async()=>{
  const seq=++job;let choice;
  try{choice=selected()}catch{out.textContent=tr('حدد سورة وقارئاً أولاً.','Choose a surah and reciter first.');return}
  button.disabled=true;source.hidden=true;out.textContent=tr('جارٍ التحقق من التسجيل الكامل للسورة…','Resolving a full-surah recording…');
  try{
   const audio=await recording(choice);
   if(seq!==job)return;
   // Trusted provider list (no javascript:, blob from strangers, or wrong reciter).
   const u=new URL(audio.url,location.href);
   if(u.protocol!=='https:'&&!(u.protocol==='http:'&&u.origin===location.origin)&&u.origin!==location.origin)throw Error('Unsupported source');
   showSource(u.href);
   out.textContent=tr('جارٍ محاولة تنزيل ملف MP3…','Attempting MP3 download…');
   const result=await trySave(u.href, 'Quran-'+String(choice.c+1).padStart(3,'0')+'-'+choice.id,seq);
   if(seq!==job)return;
   if(result==='saved'){out.textContent=tr('بدأ تنزيل السورة بنجاح.','Surah download started.');source.hidden=true;}
   else if(result==='http-error'){out.textContent=tr('رابط التسجيل غير متاح الآن. يمكن تجربة المصدر الظاهر أو قارئ آخر.','The audio source is unavailable. Try the link or another reciter.');}
   else out.textContent=tr('المصدر يمنع التنزيل التلقائي من الموقع. افتح الرابط المباشر واحفظ الملف من متصفحك.','Provider restricts in-page download. Open the direct file and save it in your browser.');
  }catch(e){if(seq!==job)return;
   out.textContent=tr('لم نجد ملف سورة كاملاً موثوقاً لهذا القارئ، ولن نستخدم صوت قارئ آخر.','No verified full-surah recording for this exact reciter. No substitution will be made.');
   source.hidden=true;
  }finally{if(seq===job)button.disabled=false;}
 });
 // Open shared URLs without autoplay: modern browsers require an explicit click for sound.
 try{
  const params=new URLSearchParams(location.search);
  const c=Number(params.get('surah'))-1;
  if(params.has('surah')&&Number.isInteger(c)&&c>=0&&c<114){
   const v=Number(params.get('ayah'))-1;
   if(params.has('ayah')&&Number.isInteger(v)&&v>=0&&v<SalahQuran[c].length){
    document.querySelector('nav [data-go="reader"]')?.click();
    $('surah').value=String(c);$('surah').dispatchEvent(new Event('change'));
    selectVerse(v,false,true);document.dispatchEvent(new Event('reader-selection'));
   }else{
    document.querySelector('nav [data-go="listen"]')?.click();
    const rid=params.get('reciter');const r=reciters.findIndex(x=>x[0]===rid);
    if(r>=0){$('audioReciter').value=String(r);$('audioReciter').dispatchEvent(new Event('change'));}
    $('audioSurah').value=String(c);
    if($('audioSurah').selectedOptions[0]?.disabled){
     // A reciter's incomplete catalog must not silently change to an unrelated recording.
     shareMsg.textContent=tr('هذه السورة غير مسجلة لهذا القارئ. اختر قارئاً أو سورة أخرى.','Surah not recorded by selected reciter.');
    }else{$('audioSurah').dispatchEvent(new Event('change'));shareMsg.textContent=tr('اختر تشغيل التلاوة لبدء الاستماع.','Press Play selection to start listening.');}
   }
  }
 }catch(e){console.warn('Share deep link ignored:',e);}
 window.QuranMediaActions={refresh,surahLink,verseLink};
})();

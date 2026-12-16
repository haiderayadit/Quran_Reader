/* Local recordings use the same audio element and controls as every recitation. */
'use strict';
(()=>{
 const file=document.getElementById('archiveFile');
 file?.addEventListener('change',()=>{
  const chosen=file.files?.[0];if(!chosen)return;
  Player.localFile(chosen);
  document.getElementById('archiveStatus').textContent='الملف المختار: '+chosen.name+' · استخدم المشغل الموحد أعلى الصفحة';
  document.getElementById('listen')?.scrollIntoView({block:'start',behavior:'smooth'});
 });
})();

/* V5.1: seasons are fully automatic. No season settings or preview UI. */
'use strict';
(()=>{
 const $=id=>document.getElementById(id),root=$('seasonBanner');if(!root)return;
 const adjustment=$('hijriAdjustment');
 const tr=(ar,en)=>document.documentElement.lang==='en'?en:ar;
 function hijriParts(date){
  for(const cal of ['islamic-umalqura','islamic-civil'])try{
   const fmt=new Intl.DateTimeFormat('en-u-ca-'+cal,{day:'numeric',month:'numeric',year:'numeric'});
   if(fmt.resolvedOptions().calendar!==cal)continue;
   const parts=fmt.formatToParts(date),num=t=>Number(parts.find(x=>x.type===t)?.value);
   const month=num('month'),day=num('day');if(month>=1&&month<=12&&day>=1&&day<=30)return {month,day,calendar:cal};
  }catch{}
  return null;
 }
 function occasion(m,d){
  if(m===9)return {key:'ramadan',icon:'☾',title:['رمضان المبارك','Blessed Ramadan'],desc:d>=21?['حلّت العشر الأواخر من رمضان؛ اجعل للقرآن نصيباً من يومك.','The last ten nights of Ramadan are here. Continue your Quran journey.']:['شهر القرآن الكريم. واصل وردك اليومي وتابع ختمتك.','The month of the Quran. Continue your daily recitation.']};
  if(m===10&&d<=3)return {key:'eid',icon:'✦',title:['عيد الفطر المبارك','Eid al-Fitr'],desc:['تقبّل الله طاعاتكم. كل عام وأنتم بخير.','May Allah accept your worship. Eid Mubarak!']};
  if(m===12&&d>=1&&d<=9)return {key:'hajj',icon:'✧',title:d===9?['يوم عرفة','Day of Arafah']:['العشر من ذي الحجة','First ten days of Dhul Hijjah'],desc:['أيام مباركة؛ واصل التلاوة والذكر والتدبّر.','Blessed days for recitation and reflection.']};
  if(m===12&&d>=10&&d<=13)return {key:'eid',icon:'✦',title:['عيد الأضحى المبارك','Eid al-Adha'],desc:['عيد مبارك. تقبّل الله صالح أعمالكم.','Eid Mubarak. May Allah accept your good deeds.']};
  if(m===1&&d===1)return {key:'newyear',icon:'☾',title:['عام هجري جديد','New Hijri Year'],desc:['بداية سنة هجرية وفرصة لمواصلة تلاوة القرآن.','A new Hijri year and a fresh chance to read the Quran.']};
  if(m===1&&d===10)return {key:'ashura',icon:'✧',title:['يوم عاشوراء','Day of Ashura'],desc:['العاشر من محرم. اجعل في يومك وقتاً لتلاوة القرآن.','The tenth of Muharram. Make time for Quran recitation.']};
  if(m===8&&d>=20)return {key:'shaban',icon:'☾',title:['الاستعداد لرمضان','Preparing for Ramadan'],desc:['اقترب رمضان؛ هيّئ ورداً قرآنياً يناسب وقتك.','Ramadan is approaching. Prepare a reading goal.']};
  return null;
 }
 function render(date=new Date()){
  const corrected=new Date(date);corrected.setDate(corrected.getDate()+Number(adjustment?.value||0));
  const parts=hijriParts(corrected),event=parts&&occasion(parts.month,parts.day);
  document.documentElement.dataset.seasonTheme=event?.key||'';
  if(!event){root.hidden=true;return null;}
  const todayKey=[corrected.getFullYear(),corrected.getMonth()+1,corrected.getDate()].join('-');
  let dismissed='';try{dismissed=sessionStorage.getItem('quran5.seasons.dismiss')||''}catch{}
  if(dismissed===todayKey){root.hidden=true;return event;}
  root.hidden=false;root.dataset.season=event.key;root.dataset.todayKey=todayKey;
  $('seasonSymbol').textContent=event.icon;
  $('seasonEyebrow').textContent=tr('من مواسم السنة الهجرية','Islamic season');
  $('seasonTitle').textContent=tr(...event.title);$('seasonDescription').textContent=tr(...event.desc);
  $('seasonDisclaimer').textContent=tr('قد يختلف التاريخ حسب رؤية الهلال المحلية.','Dates may vary by local moon sighting.');
  return event;
 }
 adjustment?.addEventListener('change',()=>render());
 $('seasonDismiss').addEventListener('click',()=>{
  try{sessionStorage.setItem('quran5.seasons.dismiss',root.dataset.todayKey)}catch{}
  root.hidden=true;
 });
 new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
 window.addEventListener('pageshow',()=>render());
 render();setInterval(()=>render(),60000);
 window.QuranSeasons={hijriParts,occasion,refresh:render};
})();

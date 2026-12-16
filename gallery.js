'use strict';
(()=>{
 const root=$('reciterGallery');
 const dialog=$('surahDialog'), title=$('surahDialogTitle'), status=$('surahDialogStatus'), grid=$('surahDialogGrid'), search=$('surahDialogSearch'), searchWrap=search.closest('.surah-dialog-search');
 let openedIndex=-1, visibleSurahs=[];
 const cards=[];
 function label(i){return reciterName(i);}
 function paint(){
  for(const {b,name,type,r,i} of cards){
    name.textContent=label(i);
    const full=fullReaders[r[0]];
    type.textContent = r[0]==='iq.namiq'
      ? trUi('46 سورة مفهرسة · التحقق من مصدر الصوت','46 indexed surahs · check audio source')
      : full ? (full.surahs.length ? trUi('تلاوة سورة كاملة · '+full.surahs.length+' سورة','Full surahs · '+full.surahs.length):trUi('افتح لعرض السور المتاحة','Open available surahs')) : trUi('تلاوة آية بآية · ١١٤ سورة','Verse by verse · 114 surahs');
    b.setAttribute('aria-pressed',String(audioReader===i));
  }
  for(const h of root.querySelectorAll('.reciter-country-heading'))h.textContent=trUi(h.dataset.ar,h.dataset.en);
  const raw=Player.state();let s;try{s=JSON.parse(raw);}catch{s={};}
  const credit=$('catalogCredit'); const src=s.full?fullReaders[s.reader]:null;
  const key=s.full?s.reader+':'+(s.credit||'')+':'+(s.creditUrl||''):'';
  if(credit.dataset.key!==key){credit.dataset.key=key;credit.replaceChildren();if(src){
    credit.append(document.createTextNode(trUi('مصدر التسجيل: ','Recording source: ')+(s.credit||'التلاوة')));
    const href=s.creditUrl||src.page;
    if(href){try{const u=new URL(href);if(u.protocol==='https:'){
      const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=trUi('المصدر','Source');credit.append(document.createTextNode(' · '),a);
    }}catch{}}
  }}
 }
 function renderSurahs(){
  grid.replaceChildren();
  const q=sourceNormalize(search.value);
  const filtered=visibleSurahs.filter(n=>!q||sourceNormalize(names[n-1]).includes(q)||sourceNormalize(englishNames[n-1]).includes(q)||String(n).includes(q));
  if(!filtered.length){const p=document.createElement('p');p.textContent=trUi('لا توجد سور مطابقة','No matching surahs');grid.append(p);return;}
  for(const n of filtered){
   const button=document.createElement('button');button.type='button';button.className='surah-choice';
   const heading=document.createElement('strong');heading.textContent=String(n).padStart(3,'0')+' · '+surahName(n-1);
   const small=document.createElement('small');small.textContent=trUi('تشغيل السورة','Play surah');
   button.append(heading,small);
   button.onclick=()=>{const i=openedIndex;audioReader=i;audioChapter=n-1;
    $('audioReciter').value=i;$('audioSurah').value=audioChapter;
    dialog.close();startAudio(audioChapter,i,0);paint();};
   grid.append(button);
  }
 }
 async function openCard(i){
  openedIndex=i;search.value='';visibleSurahs=[];grid.replaceChildren();searchWrap.hidden=true;
  title.textContent=label(i);status.textContent=trUi('جاري تحميل قائمة السور المتاحة…','Loading available surahs…');
  dialog.showModal();
  const id=reciters[i][0];
  if(fullReaders[id]){
   try{const info=await discoverFullReader(id);if(openedIndex!==i||!dialog.open)return;
    visibleSurahs=info.surahs;
    status.textContent= id==='iq.namiq'
      ? trUi('ملفات نامق المسجلة على الموقع: ','Namiq tracks published on this website: ')+visibleSurahs.length+' / '+info.archiveCount
      : trUi('التسجيلات المتاحة: ','Available recordings: ')+visibleSurahs.length;
    if(id==='iq.namiq'&&!visibleSurahs.length){
      const note=document.createElement('p');note.className='reciter-unavailable';
      note.textContent=trUi('المصدر السابق لم يتعرف على نامق مصطفى. هناك فهرس 46 سورة، لكنه لا يوفّر روابط صوتية صالحة لموقعنا. لا يمكن تشغيلها حتى تضاف ملفات مصرّح باستخدامها.','The previous audio service could not find Namiq Mustafa. A 46-surah index exists, but it is not a working audio source. Authorized audio files must be provided before playback can be offered.');
      grid.append(note);
      return;
    }
   }catch(e){if(openedIndex!==i||!dialog.open)return;
    status.textContent=trUi('تعذر جلب الفهرس. تحقق من الإنترنت ثم أعد المحاولة.','Could not load the recording catalog. Check your connection and try again.');
    const retry=document.createElement('button');retry.type='button';retry.textContent=trUi('إعادة المحاولة','Retry');retry.onclick=()=>openCard(i);grid.append(retry);return;
   }
  }else{
   visibleSurahs=Array.from({length:114},(_,j)=>j+1);
   status.textContent=trUi('قراءة آية بآية · جميع السور','Verse-by-verse · all surahs');
  }
  // A partial recording library is short enough to browse directly.
  // Search is only offered for complete recitations.
  const limited=visibleSurahs.length<114;
  searchWrap.hidden=limited;
  search.disabled=limited;
  if(limited)search.value='';
  renderSurahs();
 }
 search.addEventListener('input',renderSurahs);
 $('surahDialogClose').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{openedIndex=-1;});
 // Group the visible photo gallery by country, matching the existing reader dropdown.
 // In particular Neamah Al-Hassan (iq.nema) must appear with Iraqi reciters.
 const galleryGroups=[
  ['iq','القراء العراقيون','Iraqi reciters'],
  ['eg','القراء المصريون','Egyptian reciters'],
  ['sa','القراء السعوديون','Saudi reciters'],
  ['other','قراء من دول أخرى','Other reciters']
 ];
 for(const [key,ar,en] of galleryGroups){
  const section=document.createElement('section');section.className='reciter-country';section.dataset.reciterGroup=key;
  const heading=document.createElement('h4');heading.className='reciter-country-heading';
  heading.dataset.ar=ar;heading.dataset.en=en;heading.textContent=trUi(ar,en);
  const shelf=document.createElement('div');shelf.className='reciter-gallery-grid';
  section.append(heading,shelf);root.append(section);
  for(const id of reciterGroups[key]){
   const i=reciters.findIndex(r=>r[0]===id);if(i<0)continue;
   const r=reciters[i];
   const b=document.createElement('button');b.type='button';b.className='reciter-card';
   const img=document.createElement('img');img.alt='';img.loading='lazy';img.src='reciter-placeholder.svg';
   img.onerror=()=>{img.onerror=null;img.src='reciter-placeholder.svg';};
   const name=document.createElement('strong');const type=document.createElement('small');
   b.append(img,name,type);shelf.append(b);cards.push({b,img,name,type,r,i});b.onclick=()=>openCard(i);
  }
 }
 paint();
 // Refresh labels after language changes without making any external requests.
 setInterval(paint,1400);
 // Optional verified photographs from the same recital catalog; a safe neutral
 // illustration remains when no image is available or a request fails.
 async function photo(card){
  try{
   const id=card.r[0], info=fullReaders[id];
   if(info?.waySlug){
    const data=await catalogJson(recitationApi+'/reciters/'+encodeURIComponent(info.waySlug));
    const u=data?.data?.photoUrl;if(u&&new URL(u).protocol==='https:')card.img.src=u;
   } else if(!info){
    const q=encodeURIComponent(card.r[1].replace(/\s*\([^)]*\)/g,''));
    const response=await catalogJson(recitationApi+'/reciters?q='+q);
    const item=(response.data||[]).find(x=>sourceNormalize(x.nameAr)===sourceNormalize(card.r[1]));
    const u=item?.photoUrl;if(u&&new URL(u).protocol==='https:')card.img.src=u;
   }
  }catch{}
 }
 // Photos are optional and loaded only on user interaction to avoid API-rate exhaustion.
 const requestPhoto=card=>{if(!card.img.dataset.requested){card.img.dataset.requested='1';void photo(card);}};
 for(const card of cards){card.b.addEventListener('focus',()=>requestPhoto(card),{once:true});}
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;const card=cards.find(c=>c.b===e.target);if(card)requestPhoto(card);observer.unobserve(e.target);}}, {rootMargin:'180px'});
  cards.forEach(c=>observer.observe(c.b));
 }
})();

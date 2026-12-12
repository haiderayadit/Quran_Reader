'use strict';
(()=>{
 const d=$('ambient'); let prior='';
 function full(){if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return;} if(d.requestFullscreen)d.requestFullscreen().catch(()=>{});}
 function open(fromReader){if(fromReader){startAudio(chapter,reader,verse,$('singleAyah').checked);}else if(!lastPlayback.configured){startAudio(audioChapter,audioReader,0);} if(!d.open)d.showModal();prior='';update();if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen().catch(()=>{});}
 $('ambientOpen').onclick=()=>open(false);$('readerAmbient').onclick=()=>open(true);
 $('ambientClose').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});d.close();};
 $('ambientFull').onclick=full;$('ambientPrev').onclick=()=>moveAudio(-1);$('ambientNext').onclick=()=>moveAudio(1);$('ambientPlay').onclick=toggleAudio;
 function update(){const s=JSON.parse(Player.state()),c=s.configured?s.chapter:audioChapter,v=s.configured?s.position:0,r=s.configured?Math.max(0,reciters.findIndex(x=>x[0]===s.reader)):audioReader;const k=[c,v,r,s.active,document.documentElement.lang,s.status].join(':');if(k===prior)return;prior=k;const t=s.full?trUi('استماع إلى السورة كاملة','Full surah listening'):SalahQuran[c][v];$('liveAyah').textContent=t;$('ambientText').textContent=t;$('ambientRef').textContent=surahName(c)+(s.full?'':' · '+trUi('الآية ','Ayah ')+formatNumber(v+1));$('ambientReader').textContent=reciterName(r);$('ambientPlay').textContent=s.active?'⏸':'▶';$('ambientStatus').textContent=$('playStatus').textContent;$('ambientText').dataset.long=String(t.length>230);}
 setInterval(update,150);update();
})();

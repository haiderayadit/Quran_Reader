/* V5.1: exactly one audio output element and one volume control. */
'use strict';
(()=>{
 const slider=document.getElementById('volumeSlider'),mute=document.getElementById('volumeMute'),out=document.getElementById('volumeValue');
 const audio=document.getElementById('quranNativeAudio');
 if(!slider||!mute||!out||!audio)return;
 const key='quran.reader.volume.v43';let level=80,last=80,updating=false;
 try{const stored=localStorage.getItem(key);if(stored!==null){const v=Number(stored);if(Number.isFinite(v)&&v>=0&&v<=100)level=v;}}catch{}
 function apply(v){if(updating)return;updating=true;
  level=Math.max(0,Math.min(100,Math.round(v)));
  if(level>0)last=level;
  slider.value=String(level);out.textContent=level+'%';mute.textContent=level===0?'🔇':level<45?'🔉':'🔊';
  mute.setAttribute('aria-label',level===0?'إلغاء كتم الصوت':'كتم الصوت');mute.setAttribute('aria-pressed',String(level===0));
  audio.volume=level/100;audio.muted=level===0;
  try{localStorage.setItem(key,String(level));}catch{}
  updating=false;
 }
 slider.addEventListener('input',()=>apply(Number(slider.value)));
 mute.addEventListener('click',()=>apply(level===0?(last||80):0));
 audio.addEventListener('volumechange',()=>{if(!updating){const current=audio.muted?0:Math.round(audio.volume*100);if(current!==level)apply(current);}});
 apply(level);
})();

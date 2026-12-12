'use strict';
(()=>{
 const button=document.getElementById('scrollTopButton');
 const dialog=document.getElementById('ambient');
 const ambientButton=button.cloneNode(true); ambientButton.id='ambientScrollTop'; dialog.appendChild(ambientButton);
 const dock=document.querySelector('.dock');
 function refresh(){
   const label=document.documentElement.lang==='en'?'Back to top':'الصعود إلى الأعلى';
   for(const b of [button,ambientButton]){b.title=label;b.setAttribute('aria-label',label);}
   button.hidden=dialog.open||window.scrollY<160;
   ambientButton.hidden=!dialog.open||dialog.scrollTop<100;
   button.style.bottom=`${(dock?.getBoundingClientRect().height||0)+16}px`;
 }
 const behavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 button.addEventListener('click',()=>{if(typeof setReadingFollow==='function' && followingRecitation)setReadingFollow(false,false);window.scrollTo({top:0,behavior:behavior()});});
 ambientButton.addEventListener('click',()=>dialog.scrollTo({top:0,behavior:behavior()}));
 window.addEventListener('scroll',refresh,{passive:true});dialog.addEventListener('scroll',refresh,{passive:true});window.addEventListener('resize',refresh);
 new MutationObserver(refresh).observe(dialog,{attributes:true,attributeFilter:['open']});
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
 if(dock&&typeof ResizeObserver!=='undefined')new ResizeObserver(refresh).observe(dock);
 refresh();
})();

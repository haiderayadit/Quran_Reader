/* Quran Reader V4.3 - true concurrent browser connections, not historical visits. */
'use strict';
(()=>{
 const value=document.getElementById('onlineVisitors'),status=document.getElementById('onlineVisitorsStatus');if(!value||!status)return;
 const url=String(window.QURAN_PRESENCE_ENDPOINT||'').trim();let ws=null,retry=null,heartbeat=null,closed=false,attempt=0;
 const tr=(ar,en)=>document.documentElement.lang==='en'?en:ar;
 function message(ar,en){status.textContent=tr(ar,en);}
 if(!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(url)){message('الحضور المباشر غير مفعّل بعد','Live presence is not configured yet');return;}
 function stop(){if(heartbeat)clearInterval(heartbeat);heartbeat=null;if(ws){ws.close();ws=null;}}
 function connect(){if(closed||document.visibilityState==='hidden')return;stop();const endpoint=url.replace(/^https:/,'wss:')+'/presence';
  try{ws=new WebSocket(endpoint);}catch{schedule();return;}
  ws.onopen=()=>{attempt=0;message('متصل الآن','Live');heartbeat=setInterval(()=>{if(ws?.readyState===WebSocket.OPEN)ws.send('ping');},20000);};
  ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type==='count'&&Number.isSafeInteger(d.count)&&d.count>=0){value.textContent=String(d.count);message('عدد الجلسات المتصلة حالياً','Active connected sessions now');}}catch{}};
  ws.onclose=()=>{stop();value.textContent='—';message('جاري إعادة الاتصال...','Reconnecting...');schedule();};
  ws.onerror=()=>{message('تعذّر الاتصال بخدمة الحضور','Presence service unavailable');};
 }
 function schedule(){if(closed||document.visibilityState==='hidden')return;clearTimeout(retry);retry=setTimeout(connect,Math.min(30000,1500*2**Math.min(attempt++,4)));}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){clearTimeout(retry);stop();value.textContent='—';}else connect();});
 window.addEventListener('pagehide',()=>{closed=true;clearTimeout(retry);stop();});
 connect();
})();

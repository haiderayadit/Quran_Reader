'use strict';
(()=>{const file=$('archiveFile'), audio=$('archiveAudio');let objectUrl;
file.addEventListener('change',()=>{if(!file.files.length)return;audio.pause();if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(file.files[0]);audio.src=objectUrl;audio.hidden=false;$('archiveStatus').textContent=file.files[0].name;});
audio.addEventListener('play',()=>Player.pause());
setInterval(()=>{if(!audio.paused && JSON.parse(Player.state()).active)audio.pause();},150);
})();

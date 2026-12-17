/* Quran Reader V5.5 - registers the offline shell. */
'use strict';
if ('serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(() => {});
  });
}

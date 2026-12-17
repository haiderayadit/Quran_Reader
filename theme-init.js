/* Quran Reader V5.5 - set the saved theme before the first paint so a dark choice
   never flashes the light palette. Inline scripts are blocked by the CSP, hence a file. */
'use strict';
(() => {
  const themes = ['day', 'night', 'midnight', 'black', 'system'];
  let theme = 'day';
  try { theme = localStorage.getItem('theme') || 'day'; } catch {}
  if (!themes.includes(theme)) theme = 'day';
  if (theme === 'system') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  document.documentElement.dataset.theme = theme;
})();

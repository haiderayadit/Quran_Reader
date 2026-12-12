'use strict';

const iconPaths = {
  home: 'M3 11 12 3l9 8M5 10v10h5v-5h4v5h5V10',
  book: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14M6 8h3m-3 4h3m6-4h3m-3 4h3',
  headphones: 'M3 14v-3a9 9 0 0 1 18 0v3M3 14a2 2 0 0 1 2-2h1a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2Zm18 0a2 2 0 0 0-2-2h-1a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2Z',
  search: 'M20 20l-4.3-4.3M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  star: 'M12 2l3 3h4v4l3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V5h4Z',
  progress: 'M12 3v3m6.4.6-2.1 2.1M21 12h-3m.4 6.4-2.1-2.1M12 21v-3m-6.4.4 2.1-2.1M3 12h3m-.4-6.4 2.1 2.1M9.2 12l2 2 3.6-4',
  bookmark: 'M6 4h12v16l-6-4-6 4Z',
  settings: 'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-6 1v4',
  moon: 'M21 14.4A8.9 8.9 0 0 1 9.6 3 9 9 0 1 0 21 14.4Z',
  play: 'M8 5l12 7-12 7Z',
  pause: 'M9 5v14m6-14v14',
  previous: 'M6 5v14m12-14L8 12l10 7Z',
  next: 'M18 5v14M6 5l10 7-10 7Z'
};

function drawIcon(target, name) {
  if (target.dataset.renderedIcon === name) return;
  const ns = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(ns, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  const line = document.createElementNS(ns, 'path');
  line.setAttribute('d', iconPaths[name]);
  icon.append(line);
  target.replaceChildren(icon);
  target.dataset.renderedIcon = name;
}

document.querySelectorAll('[data-icon]').forEach(target => drawIcon(target, target.dataset.icon));

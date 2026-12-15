/* Quran Reader 4.1 - date & visitor display. No private tracking or fabricated metrics. */
'use strict';
(() => {
  const hijriNode = document.getElementById('hijriDate');
  const gregorianNode = document.getElementById('gregorianDate');
  const adjustment = document.getElementById('hijriAdjustment');
  const badge = document.getElementById('siteVisitsBadge');
  const status = document.getElementById('siteVisitsStatus');
  const copyright = document.getElementById('siteCopyright');
  if (!hijriNode || !gregorianNode || !adjustment || !badge || !status || !copyright) return;

  const locale = () => document.documentElement.lang === 'en' ? 'en-GB' : 'ar-IQ';
  const tr = (ar, en) => document.documentElement.lang === 'en' ? en : ar;
  const config = Object.freeze({
    expectedHost: 'haiderayadit.github.io',
    expectedPathPrefix: '/Quran_Reader',
    badge: 'https://hits.sh/haiderayadit.github.io/Quran_Reader.svg'
  });
  const optionKey = 'quran4.hijri-day-adjustment';
  function storedAdjustment() {
    try {
      const value = Number(localStorage.getItem(optionKey));
      return Number.isInteger(value) && value >= -2 && value <= 2 ? value : 0;
    } catch { return 0; }
  }
  adjustment.value = String(storedAdjustment());

  function fullDate(date, calendar) {
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', calendar };
    const formatter = new Intl.DateTimeFormat(locale(), options);
    return formatter.resolvedOptions().calendar === calendar ? formatter.format(date) : null;
  }

  function updateDates() {
    const now = new Date();
    const corrected = new Date(now.getTime());
    corrected.setDate(corrected.getDate() + Number(adjustment.value || 0));
    try {
      gregorianNode.textContent = fullDate(now, 'gregory') || now.toLocaleDateString(locale(),
        { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      gregorianNode.dateTime = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0')].join('-');
    } catch {
      gregorianNode.textContent = tr('التاريخ غير متاح في هذا المتصفح', 'Date is not supported by this browser');
    }
    try {
      const ummAlQura = fullDate(corrected, 'islamic-umalqura');
      const civil = ummAlQura ? null : fullDate(corrected, 'islamic-civil');
      hijriNode.textContent = ummAlQura || civil || tr('التاريخ الهجري غير متاح في هذا المتصفح', 'Hijri calendar is unavailable');
      const note = document.getElementById('hijriNote');
      if (note) {
        const fallback = !!civil && !ummAlQura;
        note.textContent = fallback
          ? tr('التقويم الهجري الحسابي · قد يختلف حسب رؤية الهلال', 'Tabular Hijri calendar · Moon sighting can differ')
          : tr('تقويم أم القرى · قد يختلف حسب رؤية الهلال المحلية', 'Umm al-Qura calendar · Local moon sighting can differ');
      }
    } catch {
      hijriNode.textContent = tr('التاريخ الهجري غير متاح في هذا المتصفح', 'Hijri calendar is unavailable');
    }
    badge.alt = tr('عداد زيارات الموقع', 'Website visits counter');
    copyright.textContent = tr('© ' + now.getFullYear() + ' حيدر النقاش — جميع الحقوق محفوظة',
      '© ' + now.getFullYear() + ' Haider Al-Naqqash — All rights reserved');
  }
  adjustment.addEventListener('change', () => {
    if (!/^-?[012]$/.test(adjustment.value)) adjustment.value = '0';
    try { localStorage.setItem(optionKey, adjustment.value); } catch { /* localStorage optional */ }
    updateDates();
  });
  const lang = document.getElementById('lang');
  lang?.addEventListener('change', updateDates);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') updateDates();
  });
  window.addEventListener('pageshow', updateDates);
  // Date rolls over even if the page stays open all night.
  setInterval(updateDates, 60000);
  updateDates();

  const published = location.hostname.toLowerCase() === config.expectedHost &&
    (location.pathname === config.expectedPathPrefix ||
     location.pathname.startsWith(config.expectedPathPrefix + '/'));
  let visitState = published ? 'loading' : 'preview';
  function showVisitStatus() {
    if (visitState === 'loaded') return;
    if (visitState === 'preview') status.textContent = tr(
      'يظهر العدد الحقيقي على موقع GitHub Pages المنشور',
      'The live count appears on the published GitHub Pages site');
    else if (visitState === 'error') status.textContent = tr(
      'تعذّر تحميل إحصاءات الزيارات الآن', 'Visit count is temporarily unavailable');
    else status.textContent = tr('جارٍ تحميل عدد الزيارات...', 'Loading visits...');
  }
  lang?.addEventListener('change', showVisitStatus);
  showVisitStatus();
  if (!published) return;

  // A single image request per page load increments a shared hit counter. It is not a count
  // of unique humans. No API keys, IP logging in app code, or localStorage visitor identifiers.
  badge.onload = () => { visitState = 'loaded'; badge.hidden = false; status.hidden = true; };
  badge.onerror = () => {
    visitState = 'error';
    badge.hidden = true;
    status.hidden = false;
    showVisitStatus();
  };
  const params = new URLSearchParams({label: 'Visits', style: 'flat-square',
    color: '2f7960', labelColor: '15382c', cacheBust: String(Date.now())});
  badge.src = config.badge + '?' + params.toString();
})();

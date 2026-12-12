'use strict';

(() => {
  const key = 'quran2.local.v1';
  const dayMs = 86400000;
  const validIndex = n => Number.isInteger(n) && n >= 0 && n < total;
  const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
  const themes = ['day', 'night', 'midnight', 'black', 'system'];
  const defaults = () => ({saved: {}, plan: null, review: {}, memory: 0, language: 'ar', font: 'normal', read: null});
  const flat = SalahQuran.flatMap((items, chapter) => items.map((text, verse) => ({text, chapter, verse})));
  const labels = [...document.querySelectorAll('[data-en]')].map(node => [node, node.textContent]);
  const accessible = [...document.querySelectorAll('[data-label-en]')].map(node => [node, node.getAttribute('aria-label')]);
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let theme = 'day';
  let state = defaults();
  let screen = 'home';
  let results = [];
  let shown = 0;
  let timer;
  let searchIndex;
  let revealed = false;

  function validate(value) {
    if (!isObject(value)) throw Error('Invalid backup');
    const next = defaults();
    next.language = value.language === 'en' ? 'en' : 'ar';
    next.font = ['normal', 'large', 'xl'].includes(value.font) ? value.font : 'normal';
    next.read = validIndex(value.read) ? value.read : null;
    next.memory = validIndex(value.memory) ? value.memory : 0;
    if (isObject(value.saved)) {
      for (const [id, item] of Object.entries(value.saved)) {
        if (!/^\d+$/.test(id) || !validIndex(+id) || !isObject(item)) continue;
        next.saved[+id] = {note: typeof item.note === 'string' ? item.note.slice(0, 2000) : '', marked: !!item.marked};
      }
    }
    if (isObject(value.review)) {
      for (const [id, item] of Object.entries(value.review)) {
        if (!/^\d+$/.test(id) || !validIndex(+id) || !isObject(item) || !Number.isFinite(item.due)
            || !Number.isInteger(item.stage)) continue;
        next.review[+id] = {due: item.due, stage: Math.max(0, Math.min(5, item.stage))};
      }
    }
    const plan = value.plan;
    if (isObject(plan) && Number.isInteger(plan.days) && plan.days >= 1 && plan.days <= 3650
        && Number.isFinite(plan.start) && Number.isInteger(plan.done) && plan.done >= 0 && plan.done <= total) {
      next.plan = {days: plan.days, start: plan.start, done: plan.done,
        undo: validIndex(plan.undo) && plan.undo < plan.done ? plan.undo : null};
    }
    return next;
  }

  try {
    const retained = localStorage.getItem(key);
    if (retained) state = validate(JSON.parse(retained));
    const savedTheme = localStorage.getItem('theme');
    if (themes.includes(savedTheme)) theme = savedTheme;
  } catch {}

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      alert(trUi('تعذّر الحفظ المحلي.', 'Local storage is unavailable.'));
      return false;
    }
  }

  function element(tag, text, className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
  }

  function verseText(text) {
    const node = element('p', text, 'quran');
    node.lang = 'ar';
    node.dir = 'rtl';
    return node;
  }

  const reference = index => surahName(flat[index].chapter) + ' · ' + formatNumber(flat[index].verse + 1);
  const current = () => offsets[chapter] + verse;
  const buttons = [...document.querySelectorAll('nav button')];
  const exitFocus = element('button', 'إنهاء وضع التركيز', 'focus-exit');
  exitFocus.hidden = true;
  $('reader').prepend(exitFocus);

  function leaveFocus() {
    document.body.classList.remove('focus-mode');
    exitFocus.hidden = true;
  }

  function go(id, follow = lastPlayback.active === true) {
    if (!$(id)?.classList.contains('screen')) return;
    screen = id;
    document.body.dataset.screen = id;
    leaveFocus();
    document.querySelectorAll('.screen').forEach(section => { section.hidden = section.id !== id; });
    for (const button of buttons) {
      const currentPage = button.dataset.go === id;
      button.classList.toggle('selected', currentPage);
      if (currentPage) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    if (id !== 'reader') $('exegesis').open = false;
    else if (matchMedia('(min-width:1000px)').matches) $('exegesis').open = true;
    renderScreen();
    window.scrollTo(0, 0);
    if (id === 'reader') setReadingFollow(follow);
  }

  function renderScreen() {
    const renders = {home: updateHome, saved: showSaved, plans: showPlan, memory: showMem, listen: renderAudio, search};
    renders[screen]?.();
  }

  function open(index) {
    if (!validIndex(index)) return;
    const next = flat[index];
    go('reader', false);
    if (next.chapter !== chapter) {
      chapter = next.chapter;
      $('surah').value = chapter;
      verse = next.verse;
      chapterView();
    }
    selectVerse(next.verse, false, index !== offsets[chapter]);
    state.read = index;
    persist();
  }

  function updateHome() {
    const resume = state.read ?? current();
    $('resumeTitle').textContent = surahName(flat[resume].chapter);
    $('resumeDetail').textContent = trUi('الآية ', 'Ayah ') + formatNumber(flat[resume].verse + 1);
    $('resume').onclick = () => open(resume);
    const localDay = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / dayMs);
    const today = ((localDay % total) + total) % total;
    $('dailyAyah').textContent = flat[today].text;
    $('dailyRef').textContent = reference(today);
    $('dailyOpen').onclick = () => open(today);
    $('homePlan').textContent = state.plan
      ? new Intl.NumberFormat(trUi('ar-IQ', 'en'), {style: 'percent'}).format(state.plan.done / total)
      : trUi('وردك اليومي', 'Your daily reading goal');
  }

  document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => go(button.dataset.go));
  });
  window.readerBack = () => {
    if (document.body.classList.contains('focus-mode')) { leaveFocus(); return true; }
    if (screen === 'home') return false;
    go('home');
    return true;
  };
  window.openPlaybackVerse = () => {
    syncPlayer();
    go('reader', true);
  };
  document.addEventListener('reader-selection', () => { state.read = current(); persist(); });
  $('focus').onclick = () => {
    document.body.classList.add('focus-mode');
    exitFocus.hidden = false;
    $('exegesis').open = false;
    window.scrollTo(0, 0);
    exitFocus.focus({preventScroll: true});
  };
  exitFocus.onclick = leaveFocus;
  $('tafsirJump').onclick = () => {
    setReadingFollow(false);
    $('exegesis').open = true;
    if (!matchMedia('(min-width:1000px)').matches) $('exegesis').scrollIntoView({block: 'nearest'});
  };

  const standardDigits = value => value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
  $('goAyah').onclick = () => {
    const raw = prompt(trUi('رقم الآية', 'Ayah number'), String(verse + 1));
    if (raw === null) return;
    const number = Number(standardDigits(raw.trim()));
    if (Number.isInteger(number) && number >= 1 && number <= SalahQuran[chapter].length) {
      open(offsets[chapter] + number - 1);
    } else $('readerNotice').textContent = trUi('رقم الآية غير صالح.', 'Invalid ayah number.');
  };

  function updateSaved(index, item, message) {
    if (item.marked || item.note) state.saved[index] = item;
    else delete state.saved[index];
    if (persist()) $('readerNotice').textContent = message;
  }

  $('bookmark').onclick = () => {
    const index = current();
    const item = state.saved[index] || {note: '', marked: false};
    item.marked = !item.marked;
    updateSaved(index, item, item.marked ? trUi('حُفظت العلامة.', 'Bookmark saved.') : trUi('أُزيلت العلامة.', 'Bookmark removed.'));
  };
  $('note').onclick = () => {
    const index = current();
    const item = state.saved[index] || {note: '', marked: false};
    const entered = prompt(trUi('ملاحظتك الشخصية', 'Personal note'), item.note);
    if (entered === null) return;
    item.note = entered.trim().slice(0, 2000);
    updateSaved(index, item, trUi('حُفظت الملاحظة.', 'Note saved.'));
  };

  function showSaved() {
    const box = $('savedList');
    box.replaceChildren();
    const items = Object.keys(state.saved).map(Number).sort((a, b) => a - b);
    if (!items.length) box.append(element('p', trUi('لا توجد علامات أو ملاحظات بعد.', 'No bookmarks or notes yet.')));
    for (const index of items) {
      const row = element('div', '', 'saved-row');
      const view = element('button', trUi('افتح الآية', 'Open verse'));
      const remove = element('button', trUi('حذف', 'Delete'));
      row.append(element('small', reference(index)), verseText(flat[index].text));
      if (state.saved[index].note) row.append(element('p', state.saved[index].note));
      view.onclick = () => open(index);
      remove.onclick = () => {
        if (!confirm(trUi('حذف العلامة وملاحظتها؟', 'Delete this bookmark and its note?'))) return;
        delete state.saved[index];
        persist();
        showSaved();
      };
      row.append(view, remove);
      box.append(row);
    }
  }

  const normalize = value => value.normalize('NFKD')
    .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').toLowerCase().replace(/\s+/g, ' ').trim();

  function search() {
    const query = normalize(standardDigits($('query').value));
    $('results').replaceChildren();
    shown = 0;
    results = [];
    if (!query) {
      $('searchStatus').textContent = '';
      $('moreResults').hidden = true;
      return;
    }
    const match = /^(\d{1,3})\s*[:٫]\s*(\d{1,3})$/.exec(query);
    if (match) {
      const c = Number(match[1]) - 1;
      const v = Number(match[2]) - 1;
      if (SalahQuran[c]?.[v] !== undefined) results = [offsets[c] + v];
    } else {
      if (!searchIndex) searchIndex = flat.map(item => normalize(item.text));
      const matchesSurah = new Set(names.flatMap((name, i) => normalize(name).includes(query) ||
        normalize(englishNames[i]).includes(query) || String(i + 1) === query ? [offsets[i]] : []));
      for (const index of matchesSurah) results.push(index);
      searchIndex.forEach((text, i) => {
        if (!matchesSurah.has(i) && text.includes(query)) results.push(i);
      });
    }
    $('searchStatus').textContent = trUi('النتائج: ', 'Results: ') + formatNumber(results.length);
    showMore();
  }

  function showMore() {
    for (const index of results.slice(shown, shown + 30)) {
      const result = element('button', '', 'result');
      result.append(element('small', reference(index)), verseText(flat[index].text));
      result.onclick = () => open(index);
      $('results').append(result);
    }
    shown += 30;
    $('moreResults').hidden = shown >= results.length;
  }

  $('query').oninput = () => { clearTimeout(timer); timer = setTimeout(search, 150); };
  $('moreResults').onclick = showMore;

  function showPlan() {
    const plan = state.plan;
    const completed = plan?.done ?? 0;
    $('planProgress').value = completed;
    $('planPercent').textContent = new Intl.NumberFormat(trUi('ar-IQ', 'en'), {style: 'percent', maximumFractionDigits: 1})
      .format(completed / total);
    $('continuePlan').hidden = !plan || completed >= total;
    $('undoPlan').hidden = plan?.undo == null;
    const summary = $('planSummary');
    summary.replaceChildren();
    if (!plan) {
      summary.textContent = trUi('ابدأ بإنشاء خطة تناسب وقتك.', 'Create a plan that fits your schedule.');
      return;
    }
    $('planDays').value = plan.days;
    const remaining = total - completed;
    const elapsed = Math.max(0, Math.floor((Date.now() - plan.start) / dayMs));
    const daily = Math.ceil(remaining / Math.max(1, plan.days - elapsed));
    summary.append(element('p', trUi('المقروء: ', 'Read: ') + formatNumber(completed) + ' / ' + formatNumber(total)));
    if (remaining === 0) summary.append(element('p', trUi('اكتملت الختمة.', 'Khatmah complete.')));
    else {
      summary.append(element('p', trUi('ورد اليوم: ', 'Daily portion: ') + formatNumber(daily) + trUi(' آية', ' ayahs')));
      summary.append(element('p', reference(completed) + ' — ' + reference(completed + daily - 1)));
      if (elapsed >= plan.days) summary.append(element('p', trUi('انتهت مدة الخطة. غيّر المدة لمتابعة المتبقي.', 'The deadline has passed. Adjust the duration to continue.')));
    }
  }

  function planDays() {
    const days = Number($('planDays').value);
    if (Number.isInteger(days) && days >= 1 && days <= 3650) return days;
    alert(trUi('أدخل مدة من يوم واحد إلى ٣٦٥٠ يوماً.', 'Enter a duration from 1 to 3650 days.'));
    return null;
  }

  $('startPlan').onclick = () => {
    const days = planDays();
    if (!days || (state.plan && !confirm(trUi('بدء ختمة جديدة من أول المصحف؟', 'Start a new Khatmah from the beginning?')))) return;
    state.plan = {days, start: Date.now(), done: 0, undo: null};
    persist();
    showPlan();
  };
  $('extendPlan').onclick = () => {
    if (!state.plan) { $('startPlan').click(); return; }
    const days = planDays();
    if (!days) return;
    state.plan.days = days;
    state.plan.start = Date.now();
    persist();
    showPlan();
  };
  $('continuePlan').onclick = () => { if (state.plan?.done < total) open(state.plan.done); };
  $('undoPlan').onclick = () => {
    if (state.plan?.undo == null) return;
    state.plan.done = state.plan.undo;
    state.plan.undo = null;
    persist();
    showPlan();
  };
  $('markRead').onclick = () => {
    if (!state.plan) { go('plans'); return; }
    const readUntil = current() + 1;
    if (readUntil <= state.plan.done) {
      $('readerNotice').textContent = trUi('سُجلت هذه الآية من قبل.', 'Already recorded.');
      return;
    }
    if (!confirm(trUi('هل قرأت كل الآيات من آخر موضع مؤكد حتى هنا؟', 'Confirm that you read all ayahs from your last confirmed position to here.'))) return;
    state.plan.undo = state.plan.done;
    state.plan.done = readUntil;
    if (persist()) $('readerNotice').textContent = trUi('حُدّث تقدم الختمة.', 'Khatmah progress saved.');
  };

  function dueReviews() {
    return Object.entries(state.review).filter(([, item]) => item.due <= Date.now());
  }

  function showMem() {
    const item = flat[state.memory];
    $('memSurah').value = item.chapter;
    $('memPosition').textContent = formatNumber(item.verse + 1) + ' / ' + formatNumber(SalahQuran[item.chapter].length);
    $('memText').replaceChildren(revealed ? verseText(item.text) : element('p', trUi('الآية مخفية للتسميع', 'Ayah hidden for practice')));
    $('memReveal').setAttribute('aria-pressed', String(revealed));
    $('memReveal').textContent = revealed ? trUi('أخفِ الآية', 'Hide verse') : trUi('أظهر الآية', 'Reveal verse');
    $('memPrev').disabled = state.memory === 0;
    $('memNext').disabled = state.memory === total - 1;
    $('memStatus').textContent = trUi('المراجعات المستحقة: ', 'Due reviews: ') + formatNumber(dueReviews().length);
  }

  function selectMemory(index) {
    state.memory = index;
    revealed = false;
    persist();
    showMem();
  }

  function grade(remembered) {
    const stage = remembered ? Math.min(5, (state.review[state.memory]?.stage ?? -1) + 1) : 0;
    const days = [1, 3, 7, 14, 30, 60][stage];
    state.review[state.memory] = {stage, due: Date.now() + (remembered ? days * dayMs : 600000)};
    if (!persist()) return;
    showMem();
    $('memStatus').textContent = remembered
      ? trUi('المراجعة التالية بالأيام: ', 'Next review in days: ') + formatNumber(days)
      : trUi('المراجعة التالية بعد ١٠ دقائق.', 'Next review in 10 minutes.');
  }

  $('memSurah').onchange = () => selectMemory(offsets[Number($('memSurah').value)]);
  $('memPrev').onclick = () => selectMemory(Math.max(0, state.memory - 1));
  $('memNext').onclick = () => selectMemory(Math.min(total - 1, state.memory + 1));
  $('memReveal').onclick = () => { revealed = !revealed; showMem(); };
  $('memListen').onclick = () => {
    const item = flat[state.memory];
    startAudio(item.chapter, reader, item.verse);
  };
  $('memAgain').onclick = () => grade(false);
  $('memGood').onclick = () => grade(true);
  $('memDue').onclick = () => {
    const first = dueReviews().sort((a, b) => a[1].due - b[1].due)[0];
    if (first) selectMemory(Number(first[0]));
    else $('memStatus').textContent = trUi('لا توجد مراجعات مستحقة الآن.', 'No reviews are due now.');
  };

  function applyTheme() {
    const palette = theme === 'system' ? (systemTheme.matches ? 'night' : 'day') : theme;
    document.documentElement.dataset.theme = palette;
    $('themeChoice').value = theme;
    try { localStorage.setItem('theme', theme); } catch {}
    if (native) Player.appearance(palette !== 'day', palette === 'black');
  }

  function localize() {
    const en = state.language === 'en';
    document.documentElement.lang = state.language;
    document.documentElement.dir = en ? 'ltr' : 'rtl';
    for (const [node, ar] of labels) node.textContent = en ? node.dataset.en : ar;
    for (const [node, ar] of accessible) node.setAttribute('aria-label', en ? node.dataset.labelEn : ar);
    exitFocus.textContent = trUi('إنهاء وضع التركيز', 'Exit focus mode');
    document.documentElement.dataset.font = state.font;
    $('lang').value = state.language;
    $('fontChoice').value = state.font;
    localizeReader();
    renderScreen();
  }

  $('lang').onchange = () => { state.language = $('lang').value; persist(); localize(); };
  $('fontChoice').onchange = () => { state.font = $('fontChoice').value; persist(); localize(); };
  $('themeChoice').onchange = () => { theme = $('themeChoice').value; applyTheme(); };
  $('night').onclick = () => { theme = document.documentElement.dataset.theme === 'day' ? 'night' : 'day'; applyTheme(); };
  systemTheme.addEventListener('change', () => { if (theme === 'system') applyTheme(); });

  $('exportData').onclick = () => {
    const field = $('backupText');
    field.hidden = false;
    field.readOnly = true;
    field.value = JSON.stringify({version: 1, data: state, theme});
    $('restoreConfirm').hidden = true;
    field.focus();
    field.select();
    $('backupStatus').textContent = trUi('انسخ النص واحفظه في مكان آمن.', 'Copy and save this text somewhere safe.');
  };
  $('importData').onclick = () => {
    const field = $('backupText');
    field.hidden = false;
    field.readOnly = false;
    field.value = '';
    $('restoreConfirm').hidden = false;
    field.focus();
    $('backupStatus').textContent = trUi('ألصق نص النسخة الاحتياطية.', 'Paste the backup text.');
  };
  $('restoreConfirm').onclick = () => {
    try {
      const raw = $('backupText').value;
      if (raw.length > 2000000) throw Error('Backup is too large');
      const parsed = JSON.parse(raw);
      if (parsed.version !== 1) throw Error('Unsupported backup version');
      const data = validate(parsed.data);
      if (!confirm(trUi('استبدال البيانات المحلية الحالية؟', 'Replace the current local data?'))) return;
      state = data;
      if (themes.includes(parsed.theme)) theme = parsed.theme;
      if (!persist()) return;
      applyTheme();
      localize();
      $('backupStatus').textContent = trUi('تمت الاستعادة.', 'Backup restored.');
      $('backupText').hidden = true;
      $('restoreConfirm').hidden = true;
    } catch {
      $('backupStatus').textContent = trUi('النسخة الاحتياطية غير صالحة.', 'Invalid backup.');
    }
  };

  applyTheme();
  localize();
  go('home');
})();

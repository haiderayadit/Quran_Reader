'use strict';
const $=id=>document.getElementById(id);
const names='الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(v=>v.replace('_',' '));
const reciters = [
  ['ar.alafasy', 'مشاري راشد العفاسي', 'Mishary Alafasy'],
  ['ar.husary', 'محمود خليل الحصري', 'Mahmoud Al-Husary'],
  ['ar.minshawi', 'محمد صديق المنشاوي', 'Muhammad Al-Minshawi'],
  ['ar.hudhaify', 'علي الحذيفي', 'Ali Al-Hudhaify'],
  ['ar.raadkurdi', 'رعد محمد الكردي', 'Raad Mohammad Al-Kurdi'],
  ['ar.peshawakurdi', 'بيشوا قادر الكردي', 'Peshawa Qadir Al-Kurdi'],
  ['ar.farmanshawani', 'فرمان شواني', 'Farman Shawani'],
  ['ar.abdulbasitmurattal', 'عبد الباسط عبد الصمد (مرتل)', 'Abdul Basit Abdus Samad (Murattal)'],
  ['ar.abdulbasitmujawwad', 'عبد الباسط عبد الصمد (مجود)', 'Abdul Basit Abdus Samad (Mujawwad)'],
  ["iq.akram", "أكرم العلاقمي", "Akram Al-Alaqimy"],
  ["eg.neana", "أحمد نعينع", "Ahmed Neana"],
  ["eg.banna", "محمود علي البنا", "Mahmoud Al-Banna"],
  ["eg.tablawi", "محمد محمود الطبلاوي", "Mohammad Al-Tablawi"],
  ["eg.jibreel", "محمد جبريل", "Muhammad Jibreel"],
  ["eg.minshawi", "محمد صديق المنشاوي (مجود)", "Minshawi (Mujawwad)"],
  ["eg.husary", "محمود خليل الحصري (معلم)", "Husary (Teacher)"],
  ["sa.sudais", "عبد الرحمن السديس", "Abdurrahman Al-Sudais"],
  ["sa.maher", "ماهر المعيقلي", "Maher Al-Muaiqly"],
  ["sa.shuraim", "سعود الشريم", "Saud Al-Shuraim"],
  ["sa.dosari", "ياسر الدوسري", "Yasser Al-Dosari"],
  ["sa.qatami", "ناصر القطامي", "Nasser Al-Qatami"],
  ["sa.shatri", "أبو بكر الشاطري", "Abu Bakr Al-Shatri"],
  ["sa.ajmi", "أحمد العجمي", "Ahmed Al-Ajmi"],
  ["sa.juhany", "عبد الله الجهني", "Abdullah Al-Juhany"],
  ["sa.budair", "صلاح البدير", "Salah Al-Budair"],
  ["sa.ayyoub", "محمد أيوب", "Muhammad Ayyoub"],
  ["sa.jaber", "علي جابر", "Ali Jaber"],
  ["sa.qasim", "عبد المحسن القاسم", "Abdul Mohsen Al-Qasim"],
  ["sa.rifai", "هاني الرفاعي", "Hani Al-Rifai"],
  ["sa.ghamdi", "سعد الغامدي", "Saad Al-Ghamdi"],
  ["ye.abbad", "فارس عباد", "Fares Abbad"],
  ["sy.sowaid", "أيمن سويد", "Ayman Sowaid"],
  ["iq.ammar", "عمار العبيدي", "Ammar Al-Obaidi"],
  ["iq.namiq", "نامق مصطفى", "Namiq Mustafa"],
  ["eg.mohammadhassan", "محمد حسان", "Muhammad Hassan"],
  ["iq.nema", "نعمة الحسان", "Neamah Al-Hassan"]
];
const trUi = (ar, en) => document.documentElement.lang === 'en' ? en : ar;
const formatNumber = n => Number(n).toLocaleString(trUi('ar-IQ', 'en'), {useGrouping: false});
const arabic = n => Number(n).toLocaleString('ar-IQ', {useGrouping: false});
const surahName = index => trUi(names[index], englishNames[index]);
const reciterName = index => trUi(reciters[index][1], reciters[index][2]);
const offsets = [];
let total = 0;
for (const verses of SalahQuran) {
  offsets.push(total);
  total += verses.length;
}

const native = typeof Player !== 'undefined';
const downloadsAvailable = typeof Downloads !== 'undefined';
const clamp = (n, max) => Number.isInteger(n) && n >= 0 && n < max ? n : 0;
let restored = {};
try { restored = JSON.parse(localStorage.getItem('reading')) || {}; } catch {}
let chapter = clamp(restored.chapter, 114);
let reader = clamp(restored.reader, reciters.length);
let verse = clamp(restored.verse, SalahQuran[chapter].length);
let resumeScrollPending = verse > 0;
let audioChapter = chapter;
let audioReader = reader;
let lastPlayback = {};
let previousState = '';
let downloadLabel = '';
let lastDownloadKey = '';
let tafsirRequest;
let serial = 0;
let seekEditing = false;
let lastSleep = 0;
let followingRecitation = false;

function remember() {
  try { localStorage.setItem('reading', JSON.stringify({chapter, reader, verse})); } catch {}
}

function setOptions(id, labels, selected) {
  const control = $(id);
  control.replaceChildren(...labels.map((label, i) => new Option(label, i)));
  control.value = selected;
}

const reciterGroups = {"iq": ["ar.raadkurdi", "ar.peshawakurdi", "ar.farmanshawani", "iq.akram", "iq.ammar", "iq.namiq", "iq.nema"], "eg": ["ar.husary", "ar.minshawi", "ar.abdulbasitmurattal", "ar.abdulbasitmujawwad", "eg.mohammadhassan", "eg.neana", "eg.banna", "eg.tablawi", "eg.jibreel", "eg.minshawi", "eg.husary"], "sa": ["ar.hudhaify", "sa.sudais", "sa.maher", "sa.shuraim", "sa.dosari", "sa.qatami", "sa.shatri", "sa.ajmi", "sa.juhany", "sa.budair", "sa.ayyoub", "sa.jaber", "sa.qasim", "sa.rifai", "sa.ghamdi"], "other": ["ar.alafasy", "ye.abbad", "sy.sowaid"]};
function groupedReciters(id, selected) {
  const control = $(id); control.replaceChildren();
  for (const [key, ar, en] of [['iq','العراق','Iraq'],['eg','مصر','Egypt'],['sa','السعودية','Saudi Arabia'],['other','دول أخرى','Other countries']]) {
    const group = document.createElement('optgroup'); group.label=trUi(ar,en);
    reciters.forEach((item,i)=>{if(reciterGroups[key].includes(item[0])) group.append(new Option(reciterName(i),i));});
    control.append(group);
  }
  control.value=selected;
}
function updateAudioSurahOptions(){
 const info=fullReaders[reciters[audioReader][0]];
 const allowed=info?new Set(info.surahs):null;
 for(const [i,opt] of [...$('audioSurah').options].entries())opt.disabled=!!allowed&&!allowed.has(i+1);
 if(allowed&&!allowed.has(audioChapter+1)){
   audioChapter=info.surahs[0]-1;
   $('audioSurah').value=audioChapter;
 }
}
function localizeReader() {
  const surahLabels = names.map((_, i) => formatNumber(i + 1) + ' · ' + surahName(i));
  const reciterLabels = reciters.map((_, i) => reciterName(i));
  setOptions('surah', surahLabels, chapter);
  groupedReciters('reciter', reader);
  setOptions('audioSurah', surahLabels, audioChapter);
  groupedReciters('audioReciter', audioReader);
  updateAudioSurahOptions();
  const retainedMem = Number($('memSurah').value);
  setOptions('memSurah', surahLabels, retainedMem);
  highlight(false);
  renderAudio();
  lastDownloadKey = '';
  refreshDownload();
}

function chapterView() {
  $('title').textContent = 'سورة ' + names[chapter];
  const fragment = document.createDocumentFragment();
  for (const [index, text] of SalahQuran[chapter].entries()) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'verse quran';
    item.dataset.index = index;
    const marker = document.createElement('small');
    marker.textContent = ' ﴿' + arabic(index + 1) + '﴾';
    item.append(text, marker);
    fragment.append(item);
  }
  $('verses').replaceChildren(fragment);
  highlight(false);
}

function highlight(scroll) {
  const block = $('verses');
  block.querySelector('.active')?.classList.remove('active');
  const target = block.children[verse];
  target?.classList.add('active');
  if (scroll) target?.scrollIntoView({block: 'center'});
  $('tafsirSelected').textContent = SalahQuran[chapter][verse];
  $('tafsirTitle').textContent = trUi('تفسير الآية ', 'Tafsir of ayah ') + formatNumber(verse + 1);
  markSounding();
  explain();
}

function markSounding() {
  const block = $('verses');
  const sounding = !lastPlayback.full && lastPlayback.active && lastPlayback.chapter === chapter
    ? block.children[lastPlayback.position] : null;
  const previous = block.querySelector('.sounding');
  if (previous !== sounding) {
    previous?.classList.remove('sounding');
    sounding?.classList.add('sounding');
  }
}

function followPlayback(scroll = false) {
  const {configured, chapter: playingChapter, position} = lastPlayback;
  const verses = SalahQuran[playingChapter];
  if (lastPlayback.full || !followingRecitation || $('reader').hidden || !configured || !verses ||
      !Number.isInteger(position) || position < 0 || position >= verses.length) return;

  const changedChapter = playingChapter !== chapter;
  if (changedChapter || position !== verse) {
    chapter = playingChapter;
    verse = position;
    if (changedChapter) {
      $('surah').value = chapter;
      chapterView();
    } else highlight(false);
    scroll = true;
  }
  if (scroll) $('verses').children[verse]?.scrollIntoView({block: 'center'});
}

function setReadingFollow(enabled, scroll = true) {
  followingRecitation = enabled;
  $('followRecitation').setAttribute('aria-pressed', String(enabled));
  if (enabled && scroll) followPlayback(true);
}

// V5.5: the tafsir cache is capped so it can never fill the quota bookmarks need.
const tafsirIndexKey = 'tafsir.index';
const tafsirBudget = 400000; // characters of tafsir text, well inside a typical 5 MB quota
function tafsirIndex() {
  try { const list = JSON.parse(localStorage.getItem(tafsirIndexKey)); return Array.isArray(list) ? list : []; }
  catch { return []; }
}
function tafsirStore(key, text) {
  const index = tafsirIndex().filter(item => item && item.key !== key);
  index.push({key, size: text.length});
  let total = index.reduce((sum, item) => sum + item.size, 0);
  while (index.length > 1 && total > tafsirBudget) {
    const oldest = index.shift();
    total -= oldest.size;
    try { localStorage.removeItem(oldest.key); } catch {}
  }
  try {
    localStorage.setItem(key, text);
    localStorage.setItem(tafsirIndexKey, JSON.stringify(index));
  } catch {}
}

async function explain() {
  if (!$('exegesis').open) return;
  const edition = $('edition').value;
  const box = $('explanation');
  const request = ++serial;
  tafsirRequest?.abort();
  const abort = new AbortController();
  tafsirRequest = abort;
  const reference = (chapter + 1) + '/' + (verse + 1);
  const key = 'tafsir:' + edition + ':' + reference;
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved) { box.textContent = saved; return; }
  box.textContent = trUi('جارٍ جلب التفسير…', 'Loading tafsir…');
  const timer = setTimeout(() => abort.abort(), 8500);
  try {
    const endpoint = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/';
    const response = await fetch(endpoint + edition + '/' + reference + '.json', {signal: abort.signal});
    if (!response.ok) throw Error('Tafsir unavailable');
    const data = await response.json();
    if (typeof data.text !== 'string' || !data.text.trim()) throw Error('Tafsir text is missing');
    if (serial !== request) return;
    box.textContent = data.text;
    tafsirStore(key, data.text);
  } catch {
    if (serial === request) box.textContent = trUi(
      'التفسير غير متاح الآن. تحقق من الاتصال أو جرّب المصدر الآخر.',
      'Tafsir is unavailable. Check your connection or try the other source.');
  } finally {
    clearTimeout(timer);
  }
}

function selectVerse(index, play, scroll = true) {
  if (index < 0 || index >= SalahQuran[chapter].length) return;
  resumeScrollPending = false;
  verse = index;
  remember();
  highlight(scroll);
  if (play) startAudio(chapter, reader, verse);
}

function startAudio(selectedChapter, selectedReader, selectedVerse, single = false, play = true) {
  if (!native) {
    $('playStatus').textContent = trUi('تشغيل التلاوة متاح داخل تطبيق Android.', 'Audio is available in the Android app.');
    return;
  }
  Player.select(selectedChapter, reciters[selectedReader][0], offsets[selectedChapter] + 1,
    SalahQuran[selectedChapter].length, selectedVerse, names[selectedChapter], play, single);
  syncPlayer();
}

function toggleAudio() {
  if (native && lastPlayback.active) Player.pause();
  else if (native && lastPlayback.configured) Player.resume();
  else startAudio(audioChapter, audioReader, 0);
}

function moveAudio(direction) {
  if (native && lastPlayback.configured) Player.step(direction);
}

const timeDisplay = milliseconds => {
  const seconds = Math.floor((milliseconds || 0) / 1000);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};

function renderAudio() {
  const state = lastPlayback;
  const configured = state.configured === true;
  const reciter = configured ? Math.max(0, reciters.findIndex(item => item[0] === state.reader)) : audioReader;
  const currentChapter = configured ? clamp(state.chapter, 114) : audioChapter;
  const currentVerse = configured ? state.position + 1 : 1;
  const title = surahName(currentChapter);
  const ayah = state.local ? trUi('ملف محلي · ','Local recording · ')+(state.localName||'') : state.full ? trUi('سورة كاملة — دون مزامنة الآيات','Full surah — no verse timing') : trUi('الآية ', 'Ayah ') + formatNumber(currentVerse) + ' / ' +
    formatNumber(SalahQuran[currentChapter].length);
  $('audioSummary').textContent = state.local ? trUi('تسجيل من جهازك','Local audio file') : title + ' · ' + reciterName(reciter);
  $('audioVerse').textContent = ayah;
  $('followRecitation').hidden = !configured || state.full;
  for (const id of ['audioPlay']) {
    drawIcon($(id), state.active ? 'pause' : 'play');
    $(id).setAttribute('aria-label', state.active ? trUi('إيقاف مؤقت', 'Pause') : trUi('تشغيل', 'Play'));
  }
  $('audioPrev').disabled = !configured || state.local || (currentChapter === 0 && currentVerse === 1);
  $('audioNext').disabled = !configured || state.local ||
    (currentChapter === 113 && currentVerse === SalahQuran[113].length);
  $('repeat').setAttribute('aria-pressed', String(state.repeat === true));
  $('speed').value = String(state.speed ?? 1);
  const sleepUntil = state.sleepUntil || 0;
  if (lastSleep !== sleepUntil) {
    lastSleep = sleepUntil;
    const remaining = (sleepUntil - Date.now()) / 60000;
    $('sleep').value = String(remaining > 30 ? 60 : remaining > 15 ? 30 : remaining > 0 ? 15 : 0);
  }
  const seek = $('seek');
  seek.disabled = !(state.duration > 0);
  seek.max = Math.max(1, state.duration || 0);
  if (!seekEditing) seek.value = state.elapsed || 0;
  if (!seekEditing) $('elapsed').textContent = timeDisplay(state.elapsed);
  $('duration').textContent = timeDisplay(state.duration);
  const statuses = {
    missing: trUi('هذه السورة غير متاحة بصوت هذا القارئ. اختر سورة أخرى.','This surah is unavailable for this reciter.'),
    loading: trUi('جارٍ تحميل التلاوة…', 'Loading recitation…'),
    tap: trUi('جاهز للتشغيل، اضغط زر التشغيل مرة أخرى للسماح بالصوت.', 'Ready. Tap Play again to allow audio.'),
    paused: trUi('متوقف مؤقتاً', 'Paused'),
    playing: trUi('التلاوة قيد التشغيل', 'Playing recitation'),
    downloaded: trUi('تلاوة من التنزيلات', 'Playing from downloads'),
    error: trUi('تعذّر تشغيل التلاوة. تحقق من الاتصال أو جرّب قارئاً آخر.', 'Could not play. Check your connection or try another reciter.'),
    finished: trUi('اكتملت التلاوة', 'Recitation complete'),
    local: trUi('تسجيل من جهازك', 'Local recording')
  };
  if ($('playStatus').textContent !== (statuses[state.status] || trUi('اختر السورة والقارئ ثم اضغط تشغيل التلاوة المختارة', 'Select a surah and reciter, then tap Play selection'))) {
    $('playStatus').textContent = (statuses[state.status] || trUi('اختر السورة والقارئ ثم اضغط تشغيل التلاوة المختارة', 'Select a surah and reciter, then tap Play selection'))+(state.status==='error'&&state.full ? trUi(' · يمكنك تجربة فحص الاتصال من قسم التلاوات.', ' · You can use the recitation diagnostics link.') : '');
  }
  markSounding();
}

function syncPlayer() {
  if (!native || document.hidden) return;
  const raw = Player.state();
  if (raw === previousState) return;
  previousState = raw;
  const wasActive = lastPlayback.active;
  try { lastPlayback = JSON.parse(raw); } catch { return; }
  followPlayback(!wasActive && lastPlayback.active);
  renderAudio();
}

$('audioPlay').onclick = toggleAudio;
$('playSelection').onclick = () => startAudio(audioChapter, audioReader, 0);
$('readPlay').onclick = () => {
  setReadingFollow(!$('singleAyah').checked, false);
  startAudio(chapter, reader, verse, $('singleAyah').checked);
};
$('followRecitation').onclick = () => setReadingFollow(!followingRecitation);
$('audioPrev').onclick = () => moveAudio(-1);
$('audioNext').onclick = () => moveAudio(1);
$('repeat').onclick = () => { if (native) Player.repeat(!lastPlayback.repeat); };
$('speed').onchange = () => { if (native) Player.speed(Number($('speed').value)); };
$('sleep').onchange = () => { if (native) Player.sleep(Number($('sleep').value)); };
$('seek').oninput = () => {
  seekEditing = true;
  $('elapsed').textContent = timeDisplay(Number($('seek').value));
};
$('seek').onchange = () => {
  seekEditing = false;
  if (native) Player.seek(Number($('seek').value));
};
$('verses').onclick = event => {
  const button = event.target.closest('[data-index]');
  if (!button) return;
  setReadingFollow(false);
  selectVerse(Number(button.dataset.index), false, false);
  setReadingFollow(!$('singleAyah').checked, false);
  // V5.5: tapping a verse selects it; the audio source is set when play is pressed.
  startAudio(chapter, reader, verse, $('singleAyah').checked, false);
  document.dispatchEvent(new Event('reader-selection'));
};
$('surah').onchange = () => {
  setReadingFollow(false);
  chapter = Number($('surah').value);
  verse = 0;
  chapterView();
  remember();
  document.dispatchEvent(new Event('reader-selection'));
};
$('reciter').onchange = () => {
  reader = Number($('reciter').value);
  remember();
  audioReader = reader;
  $('audioReciter').value = reader;
  updateAudioSurahOptions();
  renderAudio();
  refreshDownload();
  if (lastPlayback.configured && !lastPlayback.local) startAudio(chapter, reader, verse, $('singleAyah').checked);
};
$('edition').onchange = explain;
$('exegesis').ontoggle = () => {
  if ($('exegesis').open) explain();
  else { serial++; tafsirRequest?.abort(); }
};
$('audioSurah').onchange = () => { audioChapter = Number($('audioSurah').value); renderAudio(); refreshDownload(); };
$('audioReciter').onchange = () => {
  audioReader = Number($('audioReciter').value);
  reader = audioReader;
  $('reciter').value = reader;
  remember();
  updateAudioSurahOptions();
  renderAudio();
  refreshDownload();
  if (lastPlayback.configured && !lastPlayback.local) startAudio(audioChapter, audioReader, 0);
}; 

function refreshDownload() {
  // The V5.1 download handler resolves an actual full-surah recording, not hundreds of verse snippets.
  if (typeof window.QuranMediaActions?.refresh === 'function') window.QuranMediaActions.refresh();
}

chapterView();
localizeReader();
syncPlayer();

// V5.5: after a reload, opening the mushaf should land on the saved verse the same way
// the home resume card does. The reader starts hidden, so wait until it is shown.
const readerScreen = $('reader');
function resumeScroll() {
  if (!resumeScrollPending || readerScreen.hidden) return;
  resumeScrollPending = false;
  if (followingRecitation) return; // recitation follow already positioned the reader
  $('verses').children[verse]?.scrollIntoView({block: 'center'});
}
new MutationObserver(resumeScroll).observe(readerScreen, {attributes: true, attributeFilter: ['hidden']});
resumeScroll();
document.addEventListener('visibilitychange', () => {
  previousState = '';
  syncPlayer();
  if (!document.hidden) refreshDownload();
});
if (native) setInterval(() => { if (!document.hidden) syncPlayer(); }, 850);


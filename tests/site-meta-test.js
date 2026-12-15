'use strict';
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const code = fs.readFileSync(__dirname + '/../site-meta.js', 'utf8');

function mockTest(hostname, path, initialLanguage='ar') {
  const elements = {};
  const mk = (id) => elements[id] = {
    id, value: '0', hidden: id === 'siteVisitsBadge', textContent: '', dateTime: '',
    attributes: {}, listeners: {}, addEventListener(k, f) { (this.listeners[k] ||= []).push(f); },
    dispatch(k) { for (const f of this.listeners[k] || []) f(); }
  };
  ['hijriDate','gregorianDate','hijriAdjustment','siteVisitsBadge','siteVisitsStatus','siteCopyright','hijriNote','lang'].forEach(mk);
  const store = new Map();
  const ctx = {
    Intl, URLSearchParams, Date, String, Number, Object,
    localStorage: {getItem:k=>store.get(k)||null, setItem:(k,v)=>store.set(k,v)},
    document: { documentElement: {lang:initialLanguage}, getElementById: id=>elements[id]||null,
      visibilityState: 'visible', listeners: {}, addEventListener(k,f){this.listeners[k]=f;} },
    window: { addEventListener(k,f){this[k]=f;} },
    location: { hostname, pathname:path },
    setInterval: (fn,interval) => { assert.equal(interval, 60000); return 1; },
    console,
  };
  vm.runInNewContext(code, ctx, {filename:'site-meta.js'});
  return { e:elements, store, ctx };
}
const local=mockTest('localhost','/');
assert(local.e.gregorianDate.textContent.length>10,'full gregorian date');
assert(local.e.hijriDate.textContent.includes('هـ'),'hijri with calendar era');
assert(local.e.siteCopyright.textContent.includes('حيدر النقاش'),'name is visible in Arabic');
assert(local.e.siteVisitsBadge.hidden,'no counter on local preview');
assert(!local.e.siteVisitsBadge.src,'no fake live counter');
const firstHijri=local.e.hijriDate.textContent;
local.e.hijriAdjustment.value='1';
local.e.hijriAdjustment.dispatch('change');
assert.notEqual(firstHijri,local.e.hijriDate.textContent,'adjustment changes Hijri');
assert.equal(local.store.get('quran4.hijri-day-adjustment'),'1');
local.ctx.document.documentElement.lang='en';
local.e.lang.dispatch('change');
assert(local.e.siteCopyright.textContent.includes('Haider Al-Naqqash'));
assert(local.e.gregorianDate.textContent.match(/[a-z]/i),'english Gregorian');
const prod=mockTest('haiderayadit.github.io','/Quran_Reader/');
assert(prod.e.siteVisitsBadge.src.startsWith('https://hits.sh/haiderayadit.github.io/Quran_Reader.svg?'));
assert(prod.e.siteVisitsBadge.src.includes('cacheBust='));
prod.e.siteVisitsBadge.onload();
assert.equal(prod.e.siteVisitsBadge.hidden,false);
assert.equal(prod.e.siteVisitsStatus.hidden,true);
prod.e.siteVisitsBadge.onerror();
assert.equal(prod.e.siteVisitsBadge.hidden,true);
assert(prod.e.siteVisitsStatus.textContent.includes('تعذّر'));
console.log('PASS: site meta date, Hijri offset, language, real live visit badge, local preview, and fallback');

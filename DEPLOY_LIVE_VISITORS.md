# تفعيل عداد المتواجدين الحقيقي - ترتيل المصحف

العداد يحصي اتصالات WebSocket الحية في Cloudflare Durable Object. كل تبويب متصل = جلسة واحدة. لا يخزن عنوان IP أو هوية المستخدم. إذا انقطع الاتصال ينخفض العدد عند إغلاق الاتصال على الخادم؛ في حالات انقطاع الشبكة قد يتأخر اكتشاف الانقطاع.

## الإعداد (مرة واحدة)

1. افتح https://dash.cloudflare.com وأنشئ حساب Cloudflare إن لم يكن لديك.
2. على Windows ثبّت Node.js LTS من https://nodejs.org.
3. افتح PowerShell أو CMD داخل مجلد `cloudflare-presence-worker` ونفذ:

   ```bash
   npx wrangler login
   npx wrangler deploy
   ```

4. انسخ عنوان Worker الذي يظهر بعد النشر، مثلاً `https://quran-reader-presence.<subdomain>.workers.dev` (هذا مثال وليس عنواناً جاهزاً).
5. افتح ملف `presence-config.js` في مجلد الموقع الرئيسي، واستبدل النص الفارغ بعنوان Worker الحقيقي:

   ```javascript
   window.QURAN_PRESENCE_ENDPOINT = 'https://quran-reader-presence.YOUR-SUBDOMAIN.workers.dev';
   ```

   لا تضف `/presence` في نهاية العنوان؛ التطبيق يضيفه تلقائياً.
6. ارفع محتويات مجلد الموقع إلى جذر مستودع GitHub Pages، وليس ملف ZIP نفسه.
7. انتظر اكتمال نشر GitHub Pages ثم افتح `https://haiderayadit.github.io/Quran_Reader/`، وجرّب فتحه من هاتف آخر. يجب أن يتغير العدد مع اتصالات التبويبات.

## إذا لم يعمل

- تأكد أن رابط Worker يبدأ بـ `https://` وأن عنوانه الصحيح موجود في `presence-config.js`.
- من أدوات المطور في المتصفح > Network > WS تحقق أن اتصال `/presence` يعيد HTTP 101.
- HTTP 403 يعني أن نطاق موقعك مختلف عن `https://haiderayadit.github.io`. عدّل `ALLOWED_ORIGINS` في `worker.js` ثم أعد `npx wrangler deploy`.
- تأكد من إعدادات Cloudflare وأن حسابك يسمح بـ Durable Objects (SQLite-backed) وبأن النشر نجح؛ قد تختلف حدود الاستخدام والتكلفة حسب الخطة.
- قد يحجب مانع إعلانات أو جدار ناري WebSocket؛ عندها تظهر حالة عدم الاتصال بدلاً من رقم وهمي.
- إذا استخدمت نطاقاً خاصاً للموقع، أضف الـ origin الخاص به إلى قائمة `ALLOWED_ORIGINS` في Worker.

## حدود الدقة

هذا **عدد الجلسات المتصلة** وليس عدد الأشخاص الفريدين. قد يتأخر اكتشاف الاتصال المنقطع عند انقطاع الإنترنت المفاجئ، ويُغلق الاتصال عند إخفاء الصفحة لتقليل احتساب التبويبات غير النشطة. لا يمكن عرض عدد حقيقي قبل نشر Worker وربطه.

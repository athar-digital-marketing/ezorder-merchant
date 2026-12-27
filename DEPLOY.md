# نشر صفحة التاجر على /merchant

الصفحة ثابتة (HTML/CSS/JS) ومش محتاجة أي سيرفر — بس تتقدم من نفس أصل ezorder.store
عشان المتصفح يسمح لها تنادي `/api` من غير CORS.

## الملفات المطلوبة على الوركر

```
merchant/
  index.html
  dashboard.html
  config.js
  assets/app.css
  assets/app.js
  assets/logo.png
```

## الخطوات وقت ما وصول كلاودفلير يتفتح

1. نزّل نسخة الوركر الحالية (كود + assets) كنسخة احتياطية قبل أي تعديل.
2. ضيف مجلد `merchant/` جوه مجلد الـassets اللي الوركر بيقدمه، بنفس الملفات اللي فوق.
3. اتأكد إن المسار `/merchant` و`/merchant/` بيرجعوا `merchant/index.html`،
   و`/merchant/assets/*` بيرجعوا الملفات الصح. لو الوركر بيقدم assets تلقائيًا،
   غالبًا محتاج سطر واحد في الـrouter بس.
4. ارفع نسخة جديدة **بنفس الـbindings**: `assets` + `keep_assets:true` + `send_email`
   وأي binding تاني موجود. رفع من غير `keep_bindings` بيمسح الـassets.
5. اعمل deployment للنسخة الجديدة (الـPUT لوحده مش كفاية).
6. اختبر: افتح `https://ezorder.store/merchant` — لازم تفتح صفحة الدخول،
   وقايمة المحافظات تتحمّل (يعني `/api/cities` شغال من نفس الأصل).

## بعد النشر

- مفيش CORS ومفيش دومين تاني.
- نقل بعدين لـ`merchant.ezorder.store` = تغيير `API_BASE` في `config.js` + DNS بس.
- المسارات القديمة (`/`, `/admin`, `/api/*`) متلمسش.

## للتجربة المحلية

`python3 -m http.server 8190` في المجلد ده، مع بروكسي CORS بيضيف الهيدرز
(الصفحة بتكتشف `127.0.0.1` وتحوّل الـAPI عليه أوتوماتيك).

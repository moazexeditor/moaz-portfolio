# Moaz Genidy — Portfolio

## الملفات
- `index.html` — هيكل الصفحة
- `css/style.css` — التصميم والألوان
- `js/data.js` — **كل المحتوى**: الفيديوهات، التصنيفات، الأدوات، النبذة، الـ CV، والكلام اللي على الخيط
- `js/lanyard.js` — الكارت المتعلق في الخيط (فيزياء)
- `js/main.js` — توزيع الكروت وقلبها، الفيديو، التواصل
- `assets/icons/` — لوجوهات البرامج
- `assets/profile.png` — صورتك (لو غيرتها خليها بنفس الاسم)

## إضافة فيديو جديد
افتح `js/data.js` وزوّد سطر في `WORKS`:
```js
{ id: "كود_اليوتيوب", cat: "food", title: "Brand Name" },
```
- كود اليوتيوب = الجزء اللي بعد `/shorts/` أو بعد `v=`
- التصنيفات: products, beauty, food, furniture, services, apps

## تعديل الكلام
كل النصوص في `js/data.js`: `SITE` و `ABOUT` و `CV` و `TOOLS`.

## الرفع على Vercel
ارفع الفولدر كله على GitHub واربطه بـ Vercel. مفيش build ولا إعدادات.

## تشغيله على جهازك
```
powershell -NoProfile -ExecutionPolicy Bypass -File .claude\serve.ps1
```
وافتح http://localhost:5500

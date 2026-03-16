# Sedirads Android TWA

هذا المشروع يحوّل موقع **Sedirads** إلى تطبيق Android عبر **Trusted Web Activity (TWA)**.

## ما جهزته لك
- مشروع Android Studio باسم `SediradsTWA`
- إعدادات TWA على الدومين `https://sedirads.com`
- لون وهوية بصرية مأخوذة من ملف `manifest.webmanifest`
- ملفات موقع جاهزة للنشر في:
  - `site-root-files/manifest.webmanifest`
  - `site-root-files/sw.js`
  - `site-root-files/.well-known/assetlinks.json.template`

## مهم قبل البناء
لكي يفتح التطبيق **بدون شريط المتصفح** يجب ضبط **Digital Asset Links**.
إذا لم يتم التحقق، سيفتح كتطبيق Custom Tab مع شريط المتصفح بدل TWA الكامل.

## الخطوات العملية

### 1) انشر ملفات الموقع في الجذر
انسخ هذه الملفات إلى جذر موقعك:
- `site-root-files/manifest.webmanifest` → `https://sedirads.com/manifest.webmanifest`
- `site-root-files/sw.js` → `https://sedirads.com/sw.js`
- `site-root-files/.well-known/assetlinks.json.template` ثم أعد تسميته إلى `assetlinks.json`

### 2) عدّل بصمة التوقيع داخل assetlinks.json
افتح الملف:
`site-root-files/.well-known/assetlinks.json.template`

واستبدل:
- `RELEASE_SHA256_FINGERPRINT`
ببصمة SHA-256 الخاصة بمفتاح توقيع التطبيق.

مثال أمر استخراج البصمة:
```bash
keytool -list -v -keystore YOUR_UPLOAD_KEY.jks -alias YOUR_ALIAS
```

### 3) افتح المشروع في Android Studio
يفضل استخدام **Android Studio Meerkat / AGP 8.9.1 أو أحدث** لأن المشروع مضبوط على `compileSdk 36` و `targetSdk 36`.

### 4) ابنِ التطبيق
من Android Studio:
- Sync Project
- Build > Generate App Bundles or APKs
- اختر APK أو AAB

### 5) اختبر التحقق
بعد التثبيت:
- إذا ظهر التطبيق بدون URL bar فالتوثيق صحيح
- إذا ظهر شريط المتصفح، فغالبًا `assetlinks.json` أو بصمة التوقيع غير صحيحة

## تخصيصات جاهزة
- package name الحالي: `com.sedirads.app`
- start URL الحالي: `https://sedirads.com/?source=android`
- host الحالي: `sedirads.com`

## ماذا تعدّل لو أردت نشره رسمياً؟
- غيّر `applicationId` إذا أحببت
- استبدل أيقونة التطبيق بأيقونة نهائية
- أنشئ مفتاح توقيع Upload Key مخصص
- حدّث `assetlinks.json`
- ارفع AAB إلى Google Play Console

## ملاحظات
- هذا المشروع يعتمد على أن موقعك يعمل أصلًا كـ PWA عبر HTTPS
- إذا تنقل المستخدم إلى دومين مختلف غير موثّق، قد يظهر له UI المتصفح

# claude-artifact — جدول طلب العلم

تطبيق عربي (موقع وأندرويد) بصفحة واحدة: جدول يومي مرتب بالوقت (إيمان، جامعة، يومي) و«إيجار اليوم»، وصفحة «إشراق» (خطة الفصل)، و«أسلحتي» (أدوات النفس، `soul.js`)، والباقي تحت «المزيد». يشتغل بدون إنترنت.

- `docs/` — الواجهة والمنطق (`core.js` منطق بدون واجهة، `app.js` الواجهة، `hilm.js` نصوص صفحة الحِلم بمصادرها)
- `android/` — غلاف أندرويد (Java) و`build.sh`
- `tests/` — الاختبارات

## الاختبار

```bash
TZ=Europe/Istanbul node --test tests/logic.test.js
node tests/ui.test.js        # يحتاج playwright
```

`tests/NativeTest.java` يحتاج Robolectric.

بعد تعديل الخطة شغّل `node tools/make-ics.js` لتحديث `docs/calendar.ics`.

## البناء

يحتاج `aapt2` و`dalvik-exchange` و`zipalign` و`apksigner` وJDK. ملف `android-all` من Robolectric (أندرويد 14) يكفي مكان `android.jar`.

```bash
ANDROID_JAR=/path/android.jar KEYSTORE=/path/talab.jks KEYPASS=... android/build.sh
```

الناتج `talab-ilm.apk`. مفتاح التوقيع **غير موجود هنا عمداً**؛ لازم نفس المفتاح لتحديث نسخة مثبتة.

## الموقع (GitHub Pages)

الإعداد: Settings ← Pages ← Deploy from a branch ← `main` و`/ (root)`. الرابط: https://memex143780-jpg.github.io/claude-artifact/docs/ (الصفحة الرئيسية تحوّل له؛ تغيير المجلد يكسر الأيقونات المثبتة)

الموقع يعمل بدون إنترنت بعد أول فتح. بعد أي تعديل في `docs/` شغّل `node tools/sw-version.js` حتى يوصل التحديث للأجهزة، واختبر بـ `node tests/pwa.test.js`. التنبيهات في تطبيق أندرويد فقط.

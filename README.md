# claude-artifact — جدول طلب العلم

تطبيق أندرويد عربي يرتّب يوم الطالب حول أوقات الصلاة: مهام، مواد ومعدل، اختبارات، مؤقت تركيز، إحصائيات، تنبيهات وودجت. يشتغل بدون إنترنت.

- `www/` — الواجهة والمنطق (`core.js` منطق بدون واجهة، `app.js` الواجهة)
- `android/` — غلاف أندرويد (Java) و`build.sh`
- `tests/` — الاختبارات

## الاختبار

```bash
TZ=Europe/Istanbul node --test tests/logic.test.js
node tests/ui.test.js        # يحتاج playwright
```

`tests/NativeTest.java` يحتاج Robolectric.

## البناء

يحتاج `aapt2` و`dalvik-exchange` و`zipalign` و`apksigner` وJDK. ملف `android-all` من Robolectric (أندرويد 14) يكفي مكان `android.jar`.

```bash
ANDROID_JAR=/path/android.jar KEYSTORE=/path/talab.jks KEYPASS=... android/build.sh
```

الناتج `talab-ilm.apk`. مفتاح التوقيع **غير موجود هنا عمداً**؛ لازم نفس المفتاح لتحديث نسخة مثبتة.

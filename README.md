# CHIKO UABE WEB — ArisuFxPy

نسخة تطويرية تستخدم ArisuFxPy 1.25.7.

## وظائف هذه المرحلة
- تسجيل دخول بكلمة مرور من متغير البيئة SITE_PASSWORD.
- رفع ملفات Unity بصيغ assets وbundle.
- قراءة قائمة الكائنات وعرض PathID وType.
- استخراج Dump بصيغة JSON باستخدام PathID.

## إعداد Render
Build Command: `pip install -r requirements.txt`
Start Command: `gunicorn app:app`

أبقِ متغيري SITE_PASSWORD وSECRET_KEY في Environment.
لا ترفع الأسرار إلى GitHub.

## ملاحظات
- الملفات المرفوعة تحفظ مؤقتاً في `/tmp` وقد تُحذف عند إعادة تشغيل الخدمة.
- واجهة تعديل/استبدال/إعادة حفظ الكائنات ليست مفعلة بعد؛ سنضيفها بعد اختبار قراءة ملفاتك الفعلية.
- إذا فشل تثبيت ArisuFxPy على Render، أرسل سجل البناء كاملاً.

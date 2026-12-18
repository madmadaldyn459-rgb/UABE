# CHIKO UABE WEB

نسخة أولية لموقع CHIKO UABE تعمل على Render.

## الملفات
- `app.py`: تطبيق Flask، صفحة كلمة المرور، الواجهة، واستقبال الملفات.
- `requirements.txt`: مكتبات Python.
- `render.yaml`: إعدادات النشر على Render.

## إعداد Render
1. أنشئ Web Service واربطه بهذا المستودع.
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `gunicorn app:app`
4. في Environment أضف `SITE_PASSWORD` واجعل قيمته كلمة المرور التي تريدها للموقع.
5. أضف `SECRET_KEY` بقيمة عشوائية طويلة إذا لم يُنشأ تلقائياً.

## ملاحظة
هذه مرحلة تأسيسية: تسجيل الدخول ورفع الملفات جاهزان، لكن وظائف تعديل/استخراج Unity وPathID لم تُربط بعد.
الملفات المرفوعة تحفظ مؤقتاً في `/tmp` وقد تُحذف عند إعادة تشغيل الخدمة؛ لا تستخدمها كتخزين دائم.

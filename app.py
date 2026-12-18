import os
import secrets
from pathlib import Path
from functools import wraps

from flask import Flask, request, redirect, url_for, session, flash, render_template_string, send_from_directory
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024  # 100 MB

UPLOAD_DIR = Path(os.environ.get("UPLOAD_DIR", "/tmp/chiko_uabe_uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

SITE_PASSWORD = os.environ.get("SITE_PASSWORD")
ALLOWED_EXTENSIONS = {".assets", ".bundle", ".assetbundle", ".ab", ".zip"}

LOGIN_PAGE = """
<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CHIKO UABE - تسجيل الدخول</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1020;color:#eef2ff;font-family:Arial,sans-serif;padding:20px}
.panel{width:min(420px,100%);background:#151d33;border:1px solid #293653;border-radius:20px;padding:28px;box-shadow:0 18px 60px #0006}
h1{margin:0 0 8px;font-size:25px}p{color:#aab6d3;line-height:1.7}
input,button{width:100%;padding:14px;border-radius:11px;font-size:16px}
input{background:#0d1427;border:1px solid #344363;color:white;margin:12px 0}
button{background:#6d5dfc;color:white;border:0;font-weight:bold;cursor:pointer}
.error{color:#ff9b9b}
</style></head>
<body><main class="panel">
<h1>CHIKO UABE</h1><p>أدخل كلمة المرور للمتابعة إلى مساحة العمل.</p>
{% for message in get_flashed_messages() %}<p class="error">{{ message }}</p>{% endfor %}
<form method="post"><input type="password" name="password" placeholder="كلمة المرور" required autofocus>
<button type="submit">دخول</button></form>
</main></body></html>
"""

HOME_PAGE = """
<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CHIKO UABE</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b1020;color:#eef2ff;font-family:Arial,sans-serif;padding:22px}
.wrap{max-width:760px;margin:35px auto}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
h1{font-size:27px;margin:0}.muted{color:#aab6d3;line-height:1.7}
.card{background:#151d33;border:1px solid #293653;border-radius:18px;padding:22px;margin-top:20px}
input[type=file]{display:block;width:100%;padding:14px;background:#0d1427;border:1px dashed #52648c;border-radius:12px;color:#dce5ff;margin:14px 0}
button,.logout{display:inline-block;padding:12px 18px;border-radius:10px;border:0;background:#6d5dfc;color:white;text-decoration:none;font-weight:bold;cursor:pointer}
.note{font-size:13px;color:#9eaccb}.msg{color:#9ff0c1}.err{color:#ff9b9b}
</style></head><body><main class="wrap">
<div class="top"><div><h1>CHIKO UABE</h1><div class="muted">مساحة العمل الجماعية</div></div><a class="logout" href="/logout">تسجيل الخروج</a></div>
{% for category, message in get_flashed_messages(with_categories=true) %}
<p class="{{ 'err' if category == 'error' else 'msg' }}">{{ message }}</p>{% endfor %}
<section class="card"><h2>رفع ملف Unity</h2>
<p class="muted">ارفع ملفاً للعمل عليه. الحد الأقصى الحالي 100 ميغابايت.</p>
<form action="/upload" method="post" enctype="multipart/form-data">
<input type="file" name="file" accept=".assets,.bundle,.assetbundle,.ab,.zip" required>
<button type="submit">إرسال الملف</button></form>
<p class="note">الأنواع المقبولة: .assets و.bundle و.assetbundle و.ab و.zip</p></section>
<section class="card"><h2>أدوات UABE</h2><p class="muted">تم تجهيز واجهة الموقع. ستُضاف وظائف قراءة ملفات Unity واختيار PathID وتصدير Dump في المرحلة التالية.</p></section>
</main></body></html>
"""

def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("authenticated"):
            return redirect(url_for("login"))
        return fn(*args, **kwargs)
    return wrapper

@app.route("/", methods=["GET", "POST"])
def login():
    if session.get("authenticated"):
        return redirect(url_for("home"))
    if request.method == "POST":
        if not SITE_PASSWORD:
            flash("لم يتم ضبط SITE_PASSWORD في إعدادات الخادم.")
        elif secrets.compare_digest(request.form.get("password", ""), SITE_PASSWORD):
            session.clear()
            session["authenticated"] = True
            return redirect(url_for("home"))
        else:
            flash("كلمة المرور غير صحيحة.")
    return render_template_string(LOGIN_PAGE)

@app.route("/home")
@login_required
def home():
    return render_template_string(HOME_PAGE)

@app.route("/upload", methods=["POST"])
@login_required
def upload():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        flash("لم تختر ملفاً.", "error")
        return redirect(url_for("home"))
    filename = secure_filename(uploaded.filename)
    if Path(filename).suffix.lower() not in ALLOWED_EXTENSIONS:
        flash("نوع الملف غير مدعوم.", "error")
        return redirect(url_for("home"))
    # Give each upload a unique stored name to avoid overwriting another user's file.
    stored_name = f"{secrets.token_hex(8)}_{filename}"
    uploaded.save(UPLOAD_DIR / stored_name)
    flash("تم استلام الملف بنجاح. معالجة UABE ستُضاف في المرحلة التالية.", "success")
    return redirect(url_for("home"))

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))

@app.errorhandler(413)
def too_large(_):
    return "حجم الملف أكبر من الحد المسموح (100 MB).", 413

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "10000"))
    app.run(host="0.0.0.0", port=port)

import os
import json
import secrets
import shutil
from pathlib import Path
from functools import wraps

import ArisuFxPy
from flask import Flask, request, redirect, url_for, session, flash, render_template_string, send_file
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024

SITE_PASSWORD = os.environ.get("SITE_PASSWORD")
UPLOAD_ROOT = Path(os.environ.get("UPLOAD_DIR", "/tmp/chiko_uabe_uploads"))
UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
ALLOWED_EXTENSIONS = {".assets", ".bundle", ".assetbundle", ".ab"}

LOGIN_PAGE = """
<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CHIKO UABE - تسجيل الدخول</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1020;color:#eef2ff;font-family:Arial;padding:20px}
.panel{width:min(440px,100%);background:#151d33;border:1px solid #293653;border-radius:20px;padding:28px;box-shadow:0 18px 60px #0006}
h1{margin:0 0 8px}p{color:#aab6d3;line-height:1.7}input,button{width:100%;padding:14px;border-radius:11px;font-size:16px}
input{background:#0d1427;border:1px solid #344363;color:white;margin:12px 0}button{background:#6d5dfc;color:white;border:0;font-weight:bold;cursor:pointer}
.error{color:#ff9b9b}
</style></head><body><main class="panel"><h1>CHIKO UABE</h1>
<p>أدخل كلمة المرور للمتابعة إلى مساحة العمل.</p>
{% for message in get_flashed_messages() %}<p class="error">{{ message }}</p>{% endfor %}
<form method="post"><input type="password" name="password" placeholder="كلمة المرور" required autofocus>
<button>دخول</button></form></main></body></html>
"""

HOME_PAGE = """
<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CHIKO UABE</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b1020;color:#eef2ff;font-family:Arial;padding:20px}
.wrap{max-width:900px;margin:25px auto}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
h1{margin:0;font-size:27px}.muted{color:#aab6d3;line-height:1.7}
.card{background:#151d33;border:1px solid #293653;border-radius:18px;padding:20px;margin-top:18px;overflow-wrap:anywhere}
input[type=file],input[type=text]{display:block;width:100%;padding:13px;background:#0d1427;border:1px solid #405174;border-radius:11px;color:white;margin:12px 0}
button,.link{display:inline-block;padding:12px 17px;border-radius:10px;border:0;background:#6d5dfc;color:white;text-decoration:none;font-weight:bold;cursor:pointer}
.logout{background:#303c59}.notice{color:#9ff0c1}.error{color:#ff9b9b}
table{width:100%;border-collapse:collapse;margin-top:12px}td,th{text-align:right;padding:10px;border-bottom:1px solid #303c59;font-size:14px}
.small{font-size:12px;color:#9eaccb}
</style></head><body><main class="wrap">
<div class="top"><div><h1>CHIKO UABE</h1><div class="muted">مساحة العمل الجماعية</div></div><a class="link logout" href="/logout">تسجيل الخروج</a></div>
{% for category, message in get_flashed_messages(with_categories=true) %}
<p class="{{ 'error' if category == 'error' else 'notice' }}">{{ message }}</p>{% endfor %}
<section class="card"><h2>1. رفع ملف Unity</h2>
<p class="muted">ارفع ملف Assets أو Bundle لقراءة قائمة الكائنات.</p>
<form action="/upload" method="post" enctype="multipart/form-data">
<input type="file" name="file" accept=".assets,.bundle,.assetbundle,.ab" required>
<button type="submit">رفع وقراءة الملف</button></form>
<p class="small">الحد الأقصى 100 ميغابايت. الملفات تحفظ مؤقتاً على الخادم.</p></section>
{% if filename %}
<section class="card"><h2>2. الملف الحالي: {{ filename }}</h2>
<p class="notice">تمت قراءة الملف. عدد الكائنات: {{ objects|length }}</p>
<div style="overflow-x:auto"><table><thead><tr><th>PathID</th><th>Type</th></tr></thead><tbody>
{% for obj in objects %}<tr><td>{{ obj.path_id }}</td><td>{{ obj.type_name }}</td></tr>{% endfor %}
</tbody></table></div>
<p class="small">تُعرض أول 500 نتيجة لتجنب بطء الصفحة.</p>
</section>
<section class="card"><h2>3. استخراج Dump بواسطة PathID</h2>
<form action="/dump" method="post"><label>PathID</label>
<input type="text" name="path_id" inputmode="numeric" placeholder="مثال: 123456789" required>
<button type="submit">استخراج JSON</button></form></section>
{% endif %}
<section class="card"><h2>حول المحرك</h2><p class="muted">يستخدم الموقع مكتبة ArisuFxPy 1.25.7. هذه المرحلة تدعم قراءة قائمة الكائنات واستخراج Dump؛ وظائف التعديل والاستبدال والحفظ ستضاف بعد اختبار القراءة.</p></section>
</main></body></html>
"""

def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("authenticated"):
            return redirect(url_for("login"))
        return fn(*args, **kwargs)
    return wrapper

def user_folder():
    token = session.get("upload_token")
    if not token:
        return None
    folder = UPLOAD_ROOT / token
    return folder if folder.exists() else None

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
    folder = user_folder()
    filename = session.get("filename")
    objects = []
    if folder and filename:
        try:
            env = ArisuFxPy.load(str(folder / filename))
            for obj in env.objects[:500]:
                objects.append({
                    "path_id": obj.path_id,
                    "type_name": getattr(getattr(obj, "type", None), "name", "Unknown")
                })
        except Exception as exc:
            flash(f"تعذرت قراءة الملف: {str(exc)[:300]}", "error")
            session.pop("filename", None)
            filename = None
    return render_template_string(HOME_PAGE, filename=filename, objects=objects)

@app.route("/upload", methods=["POST"])
@login_required
def upload():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        flash("لم تختر ملفاً.", "error")
        return redirect(url_for("home"))
    filename = secure_filename(uploaded.filename)
    if Path(filename).suffix.lower() not in ALLOWED_EXTENSIONS:
        flash("صيغة الملف غير مدعومة. ارفع .assets أو .bundle.", "error")
        return redirect(url_for("home"))
    old = user_folder()
    if old:
        shutil.rmtree(old, ignore_errors=True)
    token = secrets.token_hex(16)
    folder = UPLOAD_ROOT / token
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / filename
    uploaded.save(path)
    try:
        env = ArisuFxPy.load(str(path))
        count = len(env.objects)
    except Exception as exc:
        shutil.rmtree(folder, ignore_errors=True)
        flash(f"تعذرت قراءة الملف بواسطة ArisuFxPy: {str(exc)[:500]}", "error")
        return redirect(url_for("home"))
    session["upload_token"] = token
    session["filename"] = filename
    flash(f"تمت قراءة الملف بنجاح. عدد الكائنات: {count}", "success")
    return redirect(url_for("home"))

@app.route("/dump", methods=["POST"])
@login_required
def dump():
    folder = user_folder()
    filename = session.get("filename")
    if not folder or not filename:
        flash("ارفع ملف Unity أولاً.", "error")
        return redirect(url_for("home"))
    try:
        path_id = int(request.form.get("path_id", "").strip())
        env = ArisuFxPy.load(str(folder / filename))
        matches = [obj for obj in env.objects if obj.path_id == path_id]
        if not matches:
            raise ValueError("لم يتم العثور على PathID داخل الملف.")
        obj = matches[0]
        data = {
            "PathID": obj.path_id,
            "Type": obj.type.name,
            "Data": obj.parse_as_dict()
        }
        output = folder / f"dump_{path_id}.json"
        output.write_text(json.dumps(data, ensure_ascii=False, indent=4, default=str), encoding="utf-8")
        return send_file(output, as_attachment=True, download_name=output.name, mimetype="application/json")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception as exc:
        flash(f"حدث خطأ أثناء استخراج Dump: {str(exc)[:500]}", "error")
    return redirect(url_for("home"))

@app.route("/logout")
def logout():
    folder = user_folder()
    if folder:
        shutil.rmtree(folder, ignore_errors=True)
    session.clear()
    return redirect(url_for("login"))

@app.errorhandler(413)
def too_large(_):
    return "حجم الملف أكبر من الحد المسموح (100 MB).", 413

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "10000")))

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

LOGIN_PAGE = """
<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CHIKO UABE - دخول</title>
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
*{box-sizing:border-box}body{margin:0;background:#0b1020;color:#eef2ff;font-family:Arial;padding:16px}
.wrap{max-width:1000px;margin:22px auto}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
h1{margin:0;font-size:27px}.muted{color:#aab6d3;line-height:1.7}
.card{background:#151d33;border:1px solid #293653;border-radius:18px;padding:18px;margin-top:16px;overflow:hidden}
input[type=file],input[type=text],select{display:block;width:100%;padding:13px;background:#0d1427;border:1px solid #405174;border-radius:11px;color:white;margin:10px 0}
button,.link{display:inline-block;padding:12px 17px;border-radius:10px;border:0;background:#6d5dfc;color:white;text-decoration:none;font-weight:bold;cursor:pointer}
.logout{background:#303c59}.notice{color:#9ff0c1}.error{color:#ff9b9b}.small{font-size:12px;color:#9eaccb;line-height:1.7}
.toolbar{display:grid;grid-template-columns:1fr 190px;gap:10px;align-items:center;margin-top:14px}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}
.stat{background:#0d1427;border:1px solid #303c59;border-radius:12px;padding:10px 14px;color:#b8c5e2}
.stat b{color:#fff;font-size:18px;margin-left:5px}
.list{display:grid;gap:9px;margin-top:14px}
.obj{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:12px;align-items:center;background:#0d1427;border:1px solid #293653;border-radius:12px;padding:12px}
.num{width:34px;height:34px;border-radius:9px;background:#222e4b;display:grid;place-items:center;color:#aebce0;font-weight:bold}
.pid{font-family:monospace;direction:ltr;text-align:right;overflow-wrap:anywhere;color:#fff;font-size:14px}
.type{display:inline-block;background:#24204b;color:#c9c2ff;border:1px solid #494078;border-radius:20px;padding:6px 10px;font-size:12px;max-width:145px;overflow-wrap:anywhere;text-align:center}
.empty{padding:22px;text-align:center;color:#aab6d3;background:#0d1427;border-radius:12px}
@media(max-width:560px){.toolbar{grid-template-columns:1fr}.obj{grid-template-columns:34px minmax(0,1fr);}.type{grid-column:2;justify-self:start}.num{width:30px;height:30px}}
</style></head><body><main class="wrap">
<div class="top"><div><h1>CHIKO UABE</h1><div class="muted">مساحة العمل الجماعية</div></div><a class="link logout" href="/logout">تسجيل الخروج</a></div>
{% for category, message in get_flashed_messages(with_categories=true) %}
<p class="{{ 'error' if category == 'error' else 'notice' }}">{{ message }}</p>{% endfor %}
<section class="card"><h2>1. رفع ملف Unity</h2>
<p class="muted">ارفع الملف الذي تريد قراءته. سيحاول الموقع فتحه مباشرة بواسطة ArisuFxPy.</p>
<form action="/upload" method="post" enctype="multipart/form-data">
<input type="file" name="file" required>
<button type="submit">رفع وقراءة الملف</button></form>
<p class="small">الحد الأقصى 100 ميغابايت. الملفات تحفظ مؤقتاً على الخادم.</p></section>
{% if filename %}
<section class="card"><h2>2. قائمة الكائنات</h2>
<p class="notice">تمت قراءة الملف بنجاح: {{ filename }}</p>
<div class="stats"><div class="stat"><b>{{ total }}</b>كائن</div><div class="stat"><b>{{ shown }}</b>معروض</div></div>
<div class="toolbar">
<input id="searchBox" type="text" placeholder="ابحث بواسطة PathID أو Type..." oninput="filterObjects()">
<select id="sortBox" onchange="sortObjects()">
<option value="original">الترتيب الأصلي</option>
<option value="pid-asc">PathID تصاعدياً</option>
<option value="pid-desc">PathID تنازلياً</option>
<option value="type">حسب Type</option>
</select></div>
<div id="objectList" class="list">
{% for obj in objects %}<div class="obj" data-pid="{{ obj.path_id }}" data-type="{{ obj.type_name|lower }}" data-index="{{ loop.index0 }}">
<div class="num">{{ loop.index }}</div><div><div class="small">PathID</div><div class="pid">{{ obj.path_id }}</div></div>
<div class="type">{{ obj.type_name }}</div></div>{% endfor %}
</div>
<div id="noResults" class="empty" style="display:none">لا توجد نتائج مطابقة للبحث.</div>
<p class="small">يمكنك البحث عن PathID أو اسم Type، أو تغيير طريقة الترتيب من القائمة.</p>
</section>
<section class="card"><h2>3. استخراج بيانات كائن</h2>
<form action="/dump" method="post"><label>أدخل PathID</label>
<input type="text" name="path_id" inputmode="numeric" placeholder="مثال: 123456789" required>
<button type="submit">تحميل JSON</button></form></section>
{% endif %}
<section class="card"><h2>حول المحرك</h2><p class="muted">يستخدم الموقع مكتبة ArisuFxPy 1.25.7. هذه المرحلة تدعم قراءة قائمة الكائنات واستخراج Dump؛ وظائف التعديل والاستبدال والحفظ ستضاف بعد اختبار القراءة.</p></section>
</main>
<script>
function filterObjects(){
 const q=document.getElementById('searchBox').value.trim().toLowerCase();
 let visible=0;
 document.querySelectorAll('.obj').forEach(el=>{
  const ok=el.dataset.pid.toLowerCase().includes(q)||el.dataset.type.includes(q);
  el.style.display=ok?'grid':'none'; if(ok) visible++;
 });
 document.getElementById('noResults').style.display=visible?'none':'block';
}
function sortObjects(){
 const box=document.getElementById('objectList');
 const items=[...box.querySelectorAll('.obj')];
 const mode=document.getElementById('sortBox').value;
 items.sort((a,b)=>{
  if(mode==='pid-asc') return BigInt(a.dataset.pid)<BigInt(b.dataset.pid)?-1:BigInt(a.dataset.pid)>BigInt(b.dataset.pid)?1:0;
  if(mode==='pid-desc') return BigInt(a.dataset.pid)>BigInt(b.dataset.pid)?-1:BigInt(a.dataset.pid)<BigInt(b.dataset.pid)?1:0;
  if(mode==='type') return a.dataset.type.localeCompare(b.dataset.type);
  return Number(a.dataset.index)-Number(b.dataset.index);
 });
 items.forEach(el=>box.appendChild(el));
}
</script></body></html>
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
    total = 0
    if folder and filename:
        try:
            env = ArisuFxPy.load(str(folder / filename))
            total = len(env.objects)
            for obj in env.objects:
                objects.append({
                    "path_id": str(obj.path_id),
                    "type_name": getattr(getattr(obj, "type", None), "name", "Unknown")
                })
        except Exception as exc:
            flash(f"تعذرت قراءة الملف: {str(exc)[:300]}", "error")
            session.pop("filename", None)
            filename = None
    return render_template_string(HOME_PAGE, filename=filename, objects=objects, total=total, shown=len(objects))

@app.route("/upload", methods=["POST"])
@login_required
def upload():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        flash("لم تختر ملفاً.", "error")
        return redirect(url_for("home"))
    filename = secure_filename(uploaded.filename) or "unity_file"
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
        data = {"PathID": obj.path_id, "Type": obj.type.name, "Data": obj.parse_as_dict()}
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

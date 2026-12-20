(() => {
 const c=document.getElementById('particles');
 if(!c) return;
 const ctx=c.getContext('2d',{alpha:true});
 if(!ctx) return;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=window.matchMedia('(max-width: 760px)').matches;
 if(reduce){c.hidden=true;return;}
 let w=0,h=0,dpr=1,dots=[],raf=0,last=0;
 const count=mobile?12:28;
 function resize(){
  dpr=Math.min(window.devicePixelRatio||1,1.25);
  w=Math.floor(window.innerWidth*dpr);h=Math.floor(window.innerHeight*dpr);
  c.width=w;c.height=h;c.style.width='100%';c.style.height='100%';
  dots=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.13*dpr,vy:(Math.random()-.5)*.13*dpr,r:(Math.random()*1.1+.35)*dpr}));
 }
 function draw(now){
  raf=0;if(document.hidden)return;
  if(now-last<40){raf=requestAnimationFrame(draw);return;}last=now;
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<dots.length;i++){
   const a=dots[i];a.x+=a.vx;a.y+=a.vy;
   if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1;
   ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fillStyle='rgba(143,202,255,.48)';ctx.fill();
   if(!mobile){for(let j=i+1;j<dots.length;j++){const b=dots[j],dx=a.x-b.x,dy=a.y-b.y,dist=dx*dx+dy*dy;if(dist<10000*dpr*dpr){ctx.strokeStyle='rgba(94,155,255,.09)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}
  }
  raf=requestAnimationFrame(draw);
 }
 function start(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw);}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 resize();start();
 window.addEventListener('resize',()=>{resize();last=0;start()},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
})();
function togglePassword(){const p=document.getElementById('password');const b=document.getElementById('togglePass');if(!p)return;p.type=p.type==='password'?'text':'password';const lang=localStorage.getItem('chiko_uabe_language')||'ar';const words={ar:['إظهار','إخفاء'],en:['Show','Hide']};b.textContent=(words[lang]||words.ar)[p.type==='password'?0:1];}
document.addEventListener('submit',e=>{const b=e.target.querySelector('button[type=submit],button:not([type])');if(b&&!b.dataset.noLoading){b.dataset.original=b.innerHTML;b.innerHTML=(localStorage.getItem('chiko_uabe_language')||'ar')==='en'?'Processing…':'جارٍ التنفيذ…';b.disabled=true;}});
(() => {
 const colors=[['أحمر','FF0000'],['أخضر','00FF00'],['أزرق','0000FF'],['أصفر','FFFF00'],['سماوي','00FFFF'],['أرجواني','FF00FF'],['أبيض','FFFFFF'],['أسود','000000'],['برتقالي','FFA500'],['وردي','FFC0CB'],['بنفسجي','800080'],['بني','A52A2A'],['رمادي','808080'],['فضي','C0C0C0'],['ذهبي','FFD700'],['ليموني','BFFF00'],['أخضر داكن','006400'],['أخضر فاتح','90EE90'],['أزرق داكن','00008B'],['أزرق فاتح','ADD8E6'],['كحلي','000080'],['تركوازي','40E0D0'],['نيلي','4B0082'],['لافندر','E6E6FA'],['مرجاني','FF7F50'],['سلموني','FA8072'],['قرمزي','DC143C'],['عنابي','800000'],['بيج','F5F5DC'],['عاجي','FFFFF0'],['كاكي','F0E68C'],['زيتوني','808000'],['نعناعي','98FF98'],['زمردي','50C878'],['فيروزي','30D5C8'],['أزرق سماوي','87CEEB'],['ليلكي','C8A2C8'],['موف','E0B0FF'],['فوشيا','FF00FF'],['خوخي','FFE5B4'],['كرزي','DE3163'],['شوكولاتي','7B3F00'],['قمحي','F5DEB3'],['ثلجي','F0FFFF'],['أزرق ملكي','4169E1'],['أخضر بحري','2E8B57'],['أحمر طوبي','B22222'],['أصفر ليموني','FFFACD']];
 const palette=document.getElementById('rgbPalette');
 if(palette){const frag=document.createDocumentFragment();colors.forEach(([name,hex])=>{const b=document.createElement('button');b.type='button';b.className='swatch';b.title=`${name} #${hex}`;b.style.background='#'+hex;b.setAttribute('aria-label',name);b.addEventListener('click',()=>{const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),bl=parseInt(hex.slice(4,6),16);document.getElementById('rgbHex').value='#'+hex;document.getElementById('rgbRgb').value=`${r}, ${g}, ${bl}`;document.getElementById('rgbRgba').value=`${r}, ${g}, ${bl}, 1`;});frag.appendChild(b);});palette.appendChild(frag);}
})();

// Keep tool navigation simple: only one section expanded at a time.
document.addEventListener('DOMContentLoaded',()=>{
 const groups=[...document.querySelectorAll('.tool-group')];
 groups.forEach(group=>group.addEventListener('toggle',()=>{
  if(group.open) groups.forEach(other=>{if(other!==group) other.open=false;});
 }));
});

// PathID quick actions and multi-selection replacement.
document.addEventListener('DOMContentLoaded',()=>{
 const dialog=document.getElementById('pathActionDialog');
 const close=document.getElementById('closePathDialog');
 const view=document.getElementById('viewPathObject');
 const meta=document.getElementById('pathDialogMeta');
 const extractId=document.getElementById('extractPathId');
 const replaceId=document.getElementById('replacePathId');
 function openPath(btn){const pid=btn.dataset.pid; if(!dialog||!pid)return; extractId.value=pid;replaceId.value=pid;view.href='/object/'+encodeURIComponent(pid);meta.textContent='PathID: '+pid+' · '+(btn.dataset.type||'')+' · '+(btn.dataset.name||'');if(dialog.showModal)dialog.showModal();else alert('PathID: '+pid);}
 document.querySelectorAll('.pid-action,.open-path-actions').forEach(b=>b.addEventListener('click',()=>openPath(b)));
 close?.addEventListener('click',()=>dialog.close());
 dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 const checks=[...document.querySelectorAll('.path-check')],all=document.getElementById('selectAllPathIds');
 const hidden=document.getElementById('selectedPathIds'),exportHidden=document.getElementById('selectedExportPathIds'),count=document.getElementById('selectedPathCount');
 function update(){const ids=checks.filter(c=>c.checked).map(c=>c.value);if(hidden)hidden.value=ids.join(',');if(exportHidden)exportHidden.value=ids.join(',');if(count)count.textContent=ids.length?((localStorage.getItem('chiko_uabe_language')||'ar')==='en'?`Selected ${ids.length} item(s)`:`تم تحديد ${ids.length} عنصر`):((localStorage.getItem('chiko_uabe_language')||'ar')==='en'?'No items selected':'لم تحدد أي عنصر');if(all){all.checked=checks.length>0&&ids.length===checks.length;all.indeterminate=ids.length>0&&ids.length<checks.length;}}
 all?.addEventListener('change',()=>{checks.forEach(c=>c.checked=all.checked);update();});checks.forEach(c=>c.addEventListener('change',update));
 ['selectedReplaceForm','selectedExportForm'].forEach(id=>document.getElementById(id)?.addEventListener('submit',e=>{update();const field=e.target.querySelector('input[name=path_ids]');if(!field?.value){e.preventDefault();alert('حدد PathID واحدة على الأقل أولاً.');}}));update();
});

// CHIKO UABE multilingual interface. Language is shared by login and workspace.
(() => {
 const dictionaries = {
  en: {
   'مرحباً بعودتك':'Welcome back','مساحة عمل متقدمة لإدارة ملفات Unity وتعديلها بأمان.':'An advanced workspace to manage and edit Unity files.','كلمة المرور':'Password','أدخل كلمة المرور للمتابعة':'Enter your password to continue','إظهار':'Show','إخفاء':'Hide','دخول إلى مساحة العمل':'Enter workspace','دخول':'Sign in','مركز أدوات Unity — اختر القسم ثم الأداة التي تريدها':'Unity tools center — choose a section, then a tool','تسجيل الخروج':'Log out','حالة المحرك':'Engine status','● جاهز':'● Ready','عدد الكائنات':'Object count','الملف المفتوح':'Open file','لم ترفع ملفاً بعد':'No file uploaded yet','البداية':'Getting started','١. رفع ملف Unity':'1. Upload a Unity file','اختر ملفك من الهاتف أو الكمبيوتر. لا يشترط اسم امتداد محدد؛ سيحاول المحرك قراءة محتواه.':'Choose a file from your phone or computer. No specific extension is required; the engine will try to read its contents.','اختر الملف':'Choose file','رفع الملف وقراءته':'Upload and read file','ماذا بعد الرفع؟':'What happens after upload?','إذا نجحت القراءة ستظهر قائمة الكائنات وعددها، وبعدها افتح أي قسم أدناه لتنفيذ عملية.':'If reading succeeds, the object list and count will appear. Then open any section below to perform an operation.','استعراض الملف':'Explore file','٢. مستكشف الكائنات':'2. Object explorer','ابحث عن العنصر بواسطة PathID أو Type أو الاسم، ثم اضغط «فتح / تعديل».':'Find an object by PathID, type, or name, then choose “Open / Edit”.','كلمة البحث':'Search','ترتيب النتائج':'Sort results','الترتيب الأصلي':'Original order','PathID تصاعدي':'PathID ascending','PathID تنازلي':'PathID descending','حسب النوع':'By type','حسب الاسم':'By name','بحث وترتيب':'Search and sort','مسح البحث':'Clear search','طريقة الاستخدام:':'How to use:','اضغط على أي PathID لعرض خياراته، أو حدّد عدة عناصر بالمربعات ثم نفّذ استبدالاً جماعياً.':'Tap any PathID to see its actions, or select multiple objects using the checkboxes for a batch operation.','النوع':'Type','الاسم':'Name','الخيارات':'Actions','لا توجد نتائج مطابقة.':'No matching results.','إجراءات العناصر المحددة':'Selected object actions','لم تحدد أي عنصر':'No objects selected','صيغة استخراج العناصر المحددة':'Selected objects export format','استخراج المحدد وتنزيل ZIP':'Export selected and download ZIP','يتم استخراج كل PathID اخترتها في ملف ZIP، بالصيغة التي تحددها.':'Each selected PathID will be exported into a ZIP using the chosen format.','صيغة الاستبدال':'Replacement format','ملف الاستبدال':'Replacement file','استبدال المحدد':'Replace selected','سيُطبّق الملف نفسه على جميع العناصر التي اخترتها.':'The same file will be applied to all selected objects.','خيارات العنصر':'Object actions','عرض / تحرير':'View / Edit','صيغة الاستخراج':'Export format','استخراج وتنزيل':'Export and download','استبدال هذا العنصر':'Replace this object','الأدوات':'Tools','٣. اختر ما تريد فعله':'3. Choose an operation','كل زر يفتح الأدوات التابعة له. اضغط على اسم القسم لعرض الخيارات.':'Each button opens its related tools. Select a section to view its options.','الاستخراج':'Export','استخراج أي عنصر أو مجموعة بصيغة TXT أو JSON':'Export any object or group as TXT or JSON','استخراج عنصر واحد':'Export one object','أدخل PathID ثم اختر TXT أو JSON. متاح لجميع الأنواع؛ TXT للأنواع غير النصية يحفظ بنية JSON داخل ملف نصي.':'Enter a PathID and choose TXT or JSON. Available for all types; TXT stores JSON structure as plain text for non-text objects.','صيغة البيانات':'Data format','استخراج وتنزيل العنصر':'Export and download object','استخراج مجموعة عناصر':'Export multiple objects','طريقة تحديد العناصر':'Object selection method','PathID محددة':'Selected PathIDs','جميع العناصر':'All objects','PathID / Type / Name':'PathID / Type / Name','استخراج وتنزيل ZIP':'Export and download ZIP','الاستبدال والتعديل':'Replace and edit','استبدال عنصر، استبدال جماعي، أو ملفات متعددة حسب PathID':'Replace one object, batch replace, or multiple files by PathID','استبدال عنصر واحد':'Replace one object','ملف التعديل':'Edit file','استبدال العنصر':'Replace object','استبدال جماعي':'Batch replacement','يُطبّق ملف تعديل واحد على مجموعة العناصر التي تختارها.':'Apply one edit file to the group of objects you select.','العناصر المستهدفة':'Target objects','تنفيذ الاستبدال الجماعي':'Run batch replacement','استبدال متعدد — ملف مستقل لكل PathID':'Multiple replacement — one file per PathID','كل PathID الموجودة داخل ZIP':'All PathIDs found in ZIP','ملف ZIP':'ZIP file','صيغة الملفات داخل ZIP (TXT أو JSON)':'File format inside ZIP (TXT or JSON)','تنفيذ الاستبدال المتعدد':'Run multiple replacement','الأدوات الخاصة':'Special tools','أدوات MeshCollider وAvatar واستبدال النصوص داخل ZIP':'MeshCollider, Avatar, and text replacement tools inside ZIP','صنع اختراق جدران':'Wall Hack Creator','إنشاء التعديل الخاص بالجدران كما في بوت CHIKO UABE.':'Create the wall modification, as in the CHIKO UABE bot.','صنع هيدشوت في البطن':'Belly Headshot Creator','إنشاء تعديل Avatar المخصص كما في بوت CHIKO UABE.':'Create the custom Avatar modification, as in the CHIKO UABE bot.','استبدال النص داخل ZIP':'Replace text inside ZIP','ابحث عن نص داخل ملفات TXT الموجودة في ZIP واستبدله.':'Find and replace text in TXT files inside a ZIP.','النص القديم':'Old text','النص الجديد':'New text','استبدال النص وتنزيل ZIP':'Replace text and download ZIP','الحفظ والتنزيل':'Save and download','اختيار ضغط الملف ثم تنزيل النسخة المعدلة ومتابعة العمل عليها':'Choose compression, download the modified copy, and continue working on it','طريقة ضغط ملف Unity':'Unity file compression','اختر طريقة الحفظ التي تريد استخدامها عند إنشاء الملف النهائي.':'Choose the save method for the final file.','اعتماد طريقة الحفظ':'Apply save method','ضغط وحفظ نسخة جديدة':'Compress and save a new copy','بعد اختيار Original أو LZMA أو LZ4 أو LZ4HC أو None، اضغط هنا لتطبيق طريقة الضغط على الملف الحالي وإنشاء نسخة جديدة.':'After choosing Original, LZMA, LZ4, LZ4HC, or None, apply compression to create a new copy.','ضغط وحفظ بالطريقة المختارة':'Compress and save using selected method','تنزيل الملف الحالي':'Download current file','بعد الحفظ أو الضغط، استخدم هذا الزر لتنزيل آخر نسخة.':'After saving or compressing, use this button to download the latest copy.','تنزيل ملف Unity المعدّل':'Download modified Unity file','لوحة الألوان RGB':'RGB color palette','اختيار لون وعرض قيم HEX وRGB وRGBA ونسخها':'Choose a color, view HEX/RGB/RGBA values, and copy them','نسخ HEX':'Copy HEX','سجل العمليات والعناصر المستخرجة':'Activity and exported objects','مراجعة ما تم تنفيذه في جلسة العمل':'Review actions performed in this session','لا توجد عمليات بعد.':'No operations yet.','عمليات الاستخراج':'Export operations','قائمة العناصر المستخرجة':'Exported objects','تحقق من البيانات قبل الحفظ، واحتفظ دائماً بالملف الأصلي.':'Check your data before saving, and always keep the original file.','العودة إلى لوحة التحكم':'Back to dashboard','تحرير الكائن':'Edit object','بيانات الكائن':'Object data','صيغة التحرير':'Editing format','حفظ التعديلات':'Save changes','نسخ المحتوى':'Copy content','إلغاء':'Cancel','تحرير النص الخام لملف TextAsset.':'Edit raw text for this TextAsset.','تحرير بنية الكائن كنص منسق.':'Edit the object structure as formatted text.','تأكيد حفظ التعديلات في نسخة جديدة؟':'Save changes to a new copy?','إغلاق':'Close','السابق':'Previous','التالي':'Next',
   "PathID تصاعدي":"PathID ascending",
   "PathID تنازلي":"PathID descending",
   "PathID محددة":"Selected PathIDs",
   "أدخل PathID ثم اختر TXT أو JSON. متاح لجميع الأنواع؛ TXT للأنواع غير النصية يحفظ بنية JSON داخل ملف نصي.":"Enter a PathID, then choose TXT or JSON. Available for all types; TXT stores JSON structure as text for non-text types.",
   "أدخل PathID وارفع ملف TXT أو JSON. للأنواع غير TextAsset يجب أن يحتوي TXT على بنية JSON.":"Enter a PathID and upload a TXT or JSON file. For non-TextAsset types, TXT must contain JSON structure.",
   "كل زر يفتح الأدوات التابعة له. اضغط على اسم القسم لعرض الخيارات.":"Each button opens its tools. Tap a section name to show its options.",
   "اختر طريقة الحفظ التي تريد استخدامها عند إنشاء الملف النهائي.":"Choose the save method to use when creating the final file.",
   "بعد اختيار Original أو LZMA أو LZ4 أو LZ4HC أو None، اضغط هنا لتطبيق طريقة الضغط على الملف الحالي وإنشاء نسخة جديدة.":"After choosing Original, LZMA, LZ4, LZ4HC, or None, apply the compression method to create a new copy.",
   "بعد الحفظ أو الضغط، استخدم هذا الزر لتنزيل آخر نسخة.":"After saving or compressing, use this button to download the latest copy.",
   "سيُطبّق الملف نفسه على جميع العناصر التي اخترتها.":"The same file will be applied to all selected objects.",
   "يُطبّق ملف تعديل واحد على مجموعة العناصر التي تختارها.":"One modification file will be applied to the selected group of objects.",
   "اختر العناصر بواسطة PathID أو Type أو Name، أو اختر الكل. حدد TXT أو JSON؛ الصيغتان متاحتان لجميع الأنواع. ستحصل على ZIP.":"Select objects by PathID, Type, or Name, or select all. Choose TXT or JSON; both formats are available for all types. You will receive a ZIP.",
   "ارفع ZIP يحتوي ملفاً لكل عنصر. اسم كل ملف يجب أن يتضمن PathID، مثل 123456.json أو CHIKO_123456.txt.":"Upload a ZIP containing one file per object. Each filename must include its PathID, such as 123456.json or CHIKO_123456.txt.",
   "ابحث عن نص داخل ملفات TXT الموجودة في ZIP واستبدله.":"Find text in TXT files inside a ZIP and replace it.",
   "أدوات MeshCollider وAvatar واستبدال النصوص داخل ZIP":"MeshCollider, Avatar, and text replacement tools inside ZIP",
   "مراجعة ما تم تنفيذه في جلسة العمل":"Review actions performed in this session",
   "الصفحة {{page}} من {{pages}}":"Page {{page}} of {{pages}}",
   "تأكيد حفظ التعديلات في نسخة جديدة؟":"Confirm saving changes to a new copy?",
   "هل تريد تطبيق نفس ملف التعديل على العناصر المحددة؟":"Apply the same modification file to the selected objects?",
   "سيتم تطبيق نفس الملف على كل PathID المحددة. هل تريد المتابعة؟":"The same file will be applied to all selected PathIDs. Continue?",
   "هل تريد صنع اختراق جدران؟":"Create the wall hack?",
   "هل تريد صنع هيدشوت في البطن؟":"Create the belly headshot?",
   "حدد PathID واحدة على الأقل أولاً.":"Select at least one PathID first.",
   "جارٍ التنفيذ…":"Processing…",
   "PathID المراد استبداله":"PathID to replace",
   "مثال: 123456789":"Example: 123456789",
   "اكتب PathID أو Type أو Name":"Enter PathID, Type, or Name",
   "اكتب اسم Type أو Name":"Enter a Type or Name",
   "ضع كل PathID في سطر":"Put each PathID on a separate line",
   "تحديد كل عناصر الصفحة":"Select all items on this page",
   "تحرير النص الخام لملف TextAsset.":"Edit the raw text of the TextAsset file.",
   "تحرير بنية الكائن كنص منسق.":"Edit the object structure as formatted text.",
   "اختر TXT أو JSON قبل التعديل. في TextAsset يعرض TXT النص الخام، أما الأنواع الأخرى فيكون TXT ملفاً نصياً يحتوي بنية JSON نفسها. لا يتغير محتوى الكائن بسبب اختيار الامتداد وحده.":"Choose TXT or JSON before editing. For TextAsset, TXT shows raw text; for other types, TXT contains the same JSON structure as plain text. Choosing an extension alone does not change the object content.",
   "تحقق من البيانات قبل الحفظ، واحتفظ دائماً بالملف الأصلي.":"Check the data before saving, and always keep the original file."
  },
  fr: {
   'مرحباً بعودتك':'Bon retour','مساحة عمل متقدمة لإدارة ملفات Unity وتعديلها بأمان.':'Espace avancé pour gérer et modifier les fichiers Unity.','كلمة المرور':'Mot de passe','أدخل كلمة المرور للمتابعة':'Entrez votre mot de passe pour continuer','إظهار':'Afficher','إخفاء':'Masquer','دخول إلى مساحة العمل':'Accéder à l’espace de travail','دخول':'Connexion','مركز أدوات Unity — اختر القسم ثم الأداة التي تريدها':'Centre d’outils Unity — choisissez une section puis un outil','تسجيل الخروج':'Déconnexion','حالة المحرك':'État du moteur','● جاهز':'● Prêt','عدد الكائنات':'Nombre d’objets','الملف المفتوح':'Fichier ouvert','لم ترفع ملفاً بعد':'Aucun fichier envoyé','البداية':'Démarrage','١. رفع ملف Unity':'1. Importer un fichier Unity','اختر ملفك من الهاتف أو الكمبيوتر. لا يشترط اسم امتداد محدد؛ سيحاول المحرك قراءة محتواه.':'Choisissez un fichier depuis votre téléphone ou ordinateur. Aucune extension précise requise.','اختر الملف':'Choisir un fichier','رفع الملف وقراءته':'Importer et lire le fichier','ماذا بعد الرفع؟':'Après l’importation ?','استعراض الملف':'Explorer le fichier','٢. مستكشف الكائنات':'2. Explorateur d’objets','كلمة البحث':'Recherche','ترتيب النتائج':'Trier les résultats','الترتيب الأصلي':'Ordre d’origine','PathID تصاعدي':'PathID croissant','PathID تنازلي':'PathID décroissant','حسب النوع':'Par type','حسب الاسم':'Par nom','بحث وترتيب':'Rechercher et trier','مسح البحث':'Effacer la recherche','طريقة الاستخدام:':'Mode d’emploi :','النوع':'Type','الاسم':'Nom','الخيارات':'Actions','لا توجد نتائج مطابقة.':'Aucun résultat correspondant.','إجراءات العناصر المحددة':'Actions des objets sélectionnés','لم تحدد أي عنصر':'Aucun objet sélectionné','صيغة استخراج العناصر المحددة':'Format d’export des objets sélectionnés','استخراج المحدد وتنزيل ZIP':'Exporter la sélection en ZIP','صيغة الاستبدال':'Format de remplacement','ملف الاستبدال':'Fichier de remplacement','استبدال المحدد':'Remplacer la sélection','خيارات العنصر':'Actions de l’objet','عرض / تحرير':'Afficher / Modifier','صيغة الاستخراج':'Format d’export','استخراج وتنزيل':'Exporter et télécharger','استبدال هذا العنصر':'Remplacer cet objet','الأدوات':'Outils','٣. اختر ما تريد فعله':'3. Choisissez une action','الاستخراج':'Exportation','استخراج عنصر واحد':'Exporter un objet','استخراج مجموعة عناصر':'Exporter plusieurs objets','صيغة البيانات':'Format des données','استخراج وتنزيل العنصر':'Exporter et télécharger l’objet','جميع العناصر':'Tous les objets','الاستبدال والتعديل':'Remplacement et modification','استبدال عنصر واحد':'Remplacer un objet','استبدال جماعي':'Remplacement groupé','تنفيذ الاستبدال الجماعي':'Exécuter le remplacement groupé','الأدوات الخاصة':'Outils spéciaux','صنع اختراق جدران':'Créateur Wall Hack','صنع هيدشوت في البطن':'Créateur Headshot ventre','استبدال النص داخل ZIP':'Remplacer le texte dans ZIP','النص القديم':'Ancien texte','النص الجديد':'Nouveau texte','الحفظ والتنزيل':'Enregistrer et télécharger','طريقة ضغط ملف Unity':'Compression du fichier Unity','اعتماد طريقة الحفظ':'Appliquer la méthode','ضغط وحفظ نسخة جديدة':'Compresser et enregistrer une copie','تنزيل ملف Unity المعدّل':'Télécharger le fichier Unity modifié','لوحة الألوان RGB':'Palette de couleurs RGB','نسخ HEX':'Copier HEX','سجل العمليات والعناصر المستخرجة':'Historique et objets exportés','لا توجد عمليات بعد.':'Aucune opération pour le moment.','تحرير الكائن':'Modifier l’objet','بيانات الكائن':'Données de l’objet','صيغة التحرير':'Format de modification','حفظ التعديلات':'Enregistrer les modifications','نسخ المحتوى':'Copier le contenu','إلغاء':'Annuler','العودة إلى لوحة التحكم':'Retour au tableau de bord','السابق':'Précédent','التالي':'Suivant','إغلاق':'Fermer',
   "PathID تصاعدي":"PathID croissant",
   "PathID تنازلي":"PathID décroissant",
   "PathID محددة":"PathID sélectionnés",
   "أدخل PathID ثم اختر TXT أو JSON. متاح لجميع الأنواع؛ TXT للأنواع غير النصية يحفظ بنية JSON داخل ملف نصي.":"Saisissez un PathID, puis choisissez TXT ou JSON. Disponible pour tous les types ; TXT conserve la structure JSON sous forme de texte pour les types non textuels.",
   "أدخل PathID وارفع ملف TXT أو JSON. للأنواع غير TextAsset يجب أن يحتوي TXT على بنية JSON.":"Saisissez un PathID et téléversez un fichier TXT ou JSON. Pour les types autres que TextAsset, le TXT doit contenir une structure JSON.",
   "كل زر يفتح الأدوات التابعة له. اضغط على اسم القسم لعرض الخيارات.":"Chaque bouton ouvre ses outils. Appuyez sur le nom d’une section pour afficher les options.",
   "اختر طريقة الحفظ التي تريد استخدامها عند إنشاء الملف النهائي.":"Choisissez la méthode d’enregistrement à utiliser pour créer le fichier final.",
   "بعد اختيار Original أو LZMA أو LZ4 أو LZ4HC أو None، اضغط هنا لتطبيق طريقة الضغط على الملف الحالي وإنشاء نسخة جديدة.":"Après avoir choisi Original, LZMA, LZ4, LZ4HC ou None, appliquez cette méthode pour créer une nouvelle copie.",
   "بعد الحفظ أو الضغط، استخدم هذا الزر لتنزيل آخر نسخة.":"Après l’enregistrement ou la compression, utilisez ce bouton pour télécharger la dernière copie.",
   "سيُطبّق الملف نفسه على جميع العناصر التي اخترتها.":"Le même fichier sera appliqué à tous les objets sélectionnés.",
   "يُطبّق ملف تعديل واحد على مجموعة العناصر التي تختارها.":"Un seul fichier de modification sera appliqué au groupe d’objets sélectionné.",
   "اختر العناصر بواسطة PathID أو Type أو Name، أو اختر الكل. حدد TXT أو JSON؛ الصيغتان متاحتان لجميع الأنواع. ستحصل على ZIP.":"Sélectionnez les objets par PathID, Type ou Name, ou sélectionnez tout. Choisissez TXT ou JSON ; les deux formats sont disponibles pour tous les types. Vous recevrez un ZIP.",
   "ارفع ZIP يحتوي ملفاً لكل عنصر. اسم كل ملف يجب أن يتضمن PathID، مثل 123456.json أو CHIKO_123456.txt.":"Téléversez un ZIP contenant un fichier par objet. Chaque nom de fichier doit inclure son PathID, par exemple 123456.json ou CHIKO_123456.txt.",
   "ابحث عن نص داخل ملفات TXT الموجودة في ZIP واستبدله.":"Recherchez du texte dans les fichiers TXT du ZIP et remplacez-le.",
   "أدوات MeshCollider وAvatar واستبدال النصوص داخل ZIP":"Outils MeshCollider, Avatar et remplacement de texte dans ZIP",
   "مراجعة ما تم تنفيذه في جلسة العمل":"Consulter les opérations effectuées pendant la session",
   "الصفحة {{page}} من {{pages}}":"Page {{page}} sur {{pages}}",
   "تأكيد حفظ التعديلات في نسخة جديدة؟":"Confirmer l’enregistrement des modifications dans une nouvelle copie ?",
   "هل تريد تطبيق نفس ملف التعديل على العناصر المحددة؟":"Appliquer le même fichier de modification aux objets sélectionnés ?",
   "سيتم تطبيق نفس الملف على كل PathID المحددة. هل تريد المتابعة؟":"Le même fichier sera appliqué à tous les PathID sélectionnés. Continuer ?",
   "هل تريد صنع اختراق جدران؟":"Créer le Wall Hack ?",
   "هل تريد صنع هيدشوت في البطن؟":"Créer le Headshot ventre ?",
   "حدد PathID واحدة على الأقل أولاً.":"Sélectionnez au moins un PathID.",
   "جارٍ التنفيذ…":"Traitement…",
   "PathID المراد استبداله":"PathID à remplacer",
   "مثال: 123456789":"Exemple : 123456789",
   "اكتب PathID أو Type أو Name":"Saisissez PathID, Type ou Name",
   "اكتب اسم Type أو Name":"Saisissez un Type ou un Name",
   "ضع كل PathID في سطر":"Placez chaque PathID sur une ligne",
   "تحديد كل عناصر الصفحة":"Sélectionner tous les éléments de la page",
   "تحرير النص الخام لملف TextAsset.":"Modifier le texte brut du fichier TextAsset.",
   "تحرير بنية الكائن كنص منسق.":"Modifier la structure de l’objet en texte formaté.",
   "اختر TXT أو JSON قبل التعديل. في TextAsset يعرض TXT النص الخام، أما الأنواع الأخرى فيكون TXT ملفاً نصياً يحتوي بنية JSON نفسها. لا يتغير محتوى الكائن بسبب اختيار الامتداد وحده.":"Choisissez TXT ou JSON avant la modification. Pour TextAsset, TXT affiche le texte brut ; pour les autres types, TXT contient la même structure JSON en texte. Le choix de l’extension seul ne modifie pas le contenu.",
   "تحقق من البيانات قبل الحفظ، واحتفظ دائماً بالملف الأصلي.":"Vérifiez les données avant l’enregistrement et conservez toujours le fichier original."
  },
  hi: {
   'مرحباً بعودتك':'वापसी पर स्वागत है','كلمة المرور':'पासवर्ड','أدخل كلمة المرور للمتابعة':'जारी रखने के लिए पासवर्ड दर्ज करें','إظهار':'दिखाएँ','إخفاء':'छिपाएँ','دخول إلى مساحة العمل':'वर्कस्पेस में प्रवेश करें','تسجيل الخروج':'लॉग आउट','حالة المحرك':'इंजन स्थिति','● جاهز':'● तैयार','عدد الكائنات':'ऑब्जेक्ट की संख्या','الملف المفتوح':'खुली फ़ाइल','البداية':'शुरुआत','١. رفع ملف Unity':'1. Unity फ़ाइल अपलोड करें','اختر الملف':'फ़ाइल चुनें','رفع الملف وقراءته':'फ़ाइल अपलोड और पढ़ें','استعراض الملف':'फ़ाइल देखें','٢. مستكشف الكائنات':'2. ऑब्जेक्ट एक्सप्लोरर','كلمة البحث':'खोज शब्द','ترتيب النتائج':'परिणाम क्रम','الترتيب الأصلي':'मूल क्रम','حسب النوع':'प्रकार के अनुसार','حسب الاسم':'नाम के अनुसार','بحث وترتيب':'खोजें और क्रमबद्ध करें','مسح البحث':'खोज साफ़ करें','النوع':'प्रकार','الاسم':'नाम','الخيارات':'विकल्प','لا توجد نتائج مطابقة.':'कोई मेल खाता परिणाम नहीं।','إجراءات العناصر المحددة':'चयनित ऑब्जेक्ट के कार्य','لم تحدد أي عنصر':'कोई ऑब्जेक्ट चयनित नहीं','صيغة الاستبدال':'बदलने का प्रारूप','ملف الاستبدال':'बदलने की फ़ाइल','استبدال المحدد':'चयनित बदलें','عرض / تحرير':'देखें / संपादित करें','استخراج وتنزيل':'निकालें और डाउनलोड करें','الأدوات':'टूल','٣. اختر ما تريد فعله':'3. कार्य चुनें','الاستخراج':'निर्यात','استخراج عنصر واحد':'एक ऑब्जेक्ट निर्यात करें','استخراج مجموعة عناصر':'कई ऑब्जेक्ट निर्यात करें','صيغة البيانات':'डेटा प्रारूप','الاستبدال والتعديل':'बदलें और संपादित करें','استبدال عنصر واحد':'एक ऑब्जेक्ट बदलें','استبدال جماعي':'बैच बदलें','الأدوات الخاصة':'विशेष टूल','صنع اختراق جدران':'वॉल हैक निर्माता','صنع هيدشوت في البطن':'बेली हेडशॉट निर्माता','الحفظ والتنزيل':'सहेजें और डाउनलोड करें','لوحة الألوان RGB':'RGB रंग पैलेट','سجل العمليات والعناصر المستخرجة':'गतिविधि और निर्यात किए गए ऑब्जेक्ट','تحرير الكائن':'ऑब्जेक्ट संपादित करें','بيانات الكائن':'ऑब्जेक्ट डेटा','صيغة التحرير':'संपादन प्रारूप','حفظ التعديلات':'परिवर्तन सहेजें','نسخ المحتوى':'सामग्री कॉपी करें','إلغاء':'रद्द करें','العودة إلى لوحة التحكم':'डैशबोर्ड पर वापस जाएँ','السابق':'पिछला','التالي':'अगला','إغلاق':'बंद करें',
   "PathID تصاعدي":"PathID आरोही क्रम",
   "PathID تنازلي":"PathID अवरोही क्रम",
   "PathID محددة":"चयनित PathID",
   "أدخل PathID ثم اختر TXT أو JSON. متاح لجميع الأنواع؛ TXT للأنواع غير النصية يحفظ بنية JSON داخل ملف نصي.":"PathID दर्ज करें और TXT या JSON चुनें। सभी प्रकारों के लिए उपलब्ध; गैर-पाठ प्रकारों में TXT, JSON संरचना को टेक्स्ट के रूप में रखता है।",
   "أدخل PathID وارفع ملف TXT أو JSON. للأنواع غير TextAsset يجب أن يحتوي TXT على بنية JSON.":"PathID दर्ज करें और TXT या JSON फ़ाइल अपलोड करें। TextAsset के अलावा अन्य प्रकारों के लिए TXT में JSON संरचना होनी चाहिए।",
   "كل زر يفتح الأدوات التابعة له. اضغط على اسم القسم لعرض الخيارات.":"हर बटन अपने टूल खोलता है। विकल्प देखने के लिए अनुभाग के नाम पर टैप करें।",
   "اختر طريقة الحفظ التي تريد استخدامها عند إنشاء الملف النهائي.":"अंतिम फ़ाइल बनाते समय उपयोग की जाने वाली सेव विधि चुनें।",
   "بعد اختيار Original أو LZMA أو LZ4 أو LZ4HC أو None، اضغط هنا لتطبيق طريقة الضغط على الملف الحالي وإنشاء نسخة جديدة.":"Original, LZMA, LZ4, LZ4HC या None चुनने के बाद नई कॉपी बनाने के लिए इस विधि को लागू करें।",
   "بعد الحفظ أو الضغط، استخدم هذا الزر لتنزيل آخر نسخة.":"सेव या कंप्रेस करने के बाद नवीनतम कॉपी डाउनलोड करने के लिए यह बटन दबाएँ।",
   "سيُطبّق الملف نفسه على جميع العناصر التي اخترتها.":"वही फ़ाइल आपके चुने हुए सभी ऑब्जेक्ट पर लागू होगी।",
   "يُطبّق ملف تعديل واحد على مجموعة العناصر التي تختارها.":"एक संशोधन फ़ाइल चुने गए ऑब्जेक्ट समूह पर लागू होगी।",
   "اختر العناصر بواسطة PathID أو Type أو Name، أو اختر الكل. حدد TXT أو JSON؛ الصيغتان متاحتان لجميع الأنواع. ستحصل على ZIP.":"PathID, Type या Name से ऑब्जेक्ट चुनें या सभी चुनें। TXT या JSON चुनें; दोनों प्रारूप सभी प्रकारों के लिए उपलब्ध हैं। आपको ZIP मिलेगा।",
   "ارفع ZIP يحتوي ملفاً لكل عنصر. اسم كل ملف يجب أن يتضمن PathID، مثل 123456.json أو CHIKO_123456.txt.":"ऐसी ZIP अपलोड करें जिसमें हर ऑब्जेक्ट की एक फ़ाइल हो। हर फ़ाइल नाम में PathID होना चाहिए, जैसे 123456.json या CHIKO_123456.txt।",
   "ابحث عن نص داخل ملفات TXT الموجودة في ZIP واستبدله.":"ZIP के अंदर TXT फ़ाइलों में टेक्स्ट खोजें और बदलें।",
   "أدوات MeshCollider وAvatar واستبدال النصوص داخل ZIP":"ZIP में MeshCollider, Avatar और टेक्स्ट बदलने के टूल",
   "مراجعة ما تم تنفيذه في جلسة العمل":"इस सत्र में किए गए कार्य देखें",
   "الصفحة {{page}} من {{pages}}":"पृष्ठ {{page}} / {{pages}}",
   "تأكيد حفظ التعديلات في نسخة جديدة؟":"क्या बदलावों को नई कॉपी में सेव करना है?",
   "هل تريد تطبيق نفس ملف التعديل على العناصر المحددة؟":"क्या वही संशोधन फ़ाइल चुने गए ऑब्जेक्ट पर लागू करनी है?",
   "سيتم تطبيق نفس الملف على كل PathID المحددة. هل تريد المتابعة؟":"वही फ़ाइल सभी चयनित PathID पर लागू होगी। क्या जारी रखें?",
   "هل تريد صنع اختراق جدران؟":"क्या Wall Hack बनाना है?",
   "هل تريد صنع هيدشوت في البطن؟":"क्या Belly Headshot बनाना है?",
   "حدد PathID واحدة على الأقل أولاً.":"पहले कम से कम एक PathID चुनें।",
   "جارٍ التنفيذ…":"प्रक्रिया जारी है…",
   "PathID المراد استبداله":"बदलने के लिए PathID",
   "مثال: 123456789":"उदाहरण: 123456789",
   "اكتب PathID أو Type أو Name":"PathID, Type या Name लिखें",
   "اكتب اسم Type أو Name":"Type या Name लिखें",
   "ضع كل PathID في سطر":"हर PathID अलग पंक्ति में लिखें",
   "تحديد كل عناصر الصفحة":"इस पृष्ठ के सभी आइटम चुनें",
   "تحرير النص الخام لملف TextAsset.":"TextAsset फ़ाइल का मूल टेक्स्ट संपादित करें।",
   "تحرير بنية الكائن كنص منسق.":"ऑब्जेक्ट संरचना को फ़ॉर्मेट किए गए टेक्स्ट के रूप में संपादित करें।",
   "اختر TXT أو JSON قبل التعديل. في TextAsset يعرض TXT النص الخام، أما الأنواع الأخرى فيكون TXT ملفاً نصياً يحتوي بنية JSON نفسها. لا يتغير محتوى الكائن بسبب اختيار الامتداد وحده.":"संपादन से पहले TXT या JSON चुनें। TextAsset में TXT मूल टेक्स्ट दिखाता है; अन्य प्रकारों में TXT में वही JSON संरचना टेक्स्ट के रूप में होती है। केवल एक्सटेंशन चुनने से ऑब्जेक्ट की सामग्री नहीं बदलती।",
   "تحقق من البيانات قبل الحفظ، واحتفظ دائماً بالملف الأصلي.":"सेव करने से पहले डेटा जाँचें और मूल फ़ाइल हमेशा सुरक्षित रखें।"
  },
  es: {
   'مرحباً بعودتك':'Bienvenido de nuevo','كلمة المرور':'Contraseña','أدخل كلمة المرور للمتابعة':'Introduce tu contraseña para continuar','إظهار':'Mostrar','إخفاء':'Ocultar','دخول إلى مساحة العمل':'Entrar al espacio de trabajo','تسجيل الخروج':'Cerrar sesión','حالة المحرك':'Estado del motor','● جاهز':'● Listo','عدد الكائنات':'Número de objetos','الملف المفتوح':'Archivo abierto','البداية':'Inicio','١. رفع ملف Unity':'1. Subir archivo Unity','اختر الملف':'Elegir archivo','رفع الملف وقراءته':'Subir y leer archivo','استعراض الملف':'Explorar archivo','٢. مستكشف الكائنات':'2. Explorador de objetos','كلمة البحث':'Buscar','ترتيب النتائج':'Ordenar resultados','الترتيب الأصلي':'Orden original','حسب النوع':'Por tipo','حسب الاسم':'Por nombre','بحث وترتيب':'Buscar y ordenar','مسح البحث':'Borrar búsqueda','النوع':'Tipo','الاسم':'Nombre','الخيارات':'Opciones','لا توجد نتائج مطابقة.':'No hay resultados.','إجراءات العناصر المحددة':'Acciones de objetos seleccionados','لم تحدد أي عنصر':'No hay objetos seleccionados','صيغة الاستبدال':'Formato de reemplazo','ملف الاستبدال':'Archivo de reemplazo','استبدال المحدد':'Reemplazar seleccionados','عرض / تحرير':'Ver / Editar','استخراج وتنزيل':'Exportar y descargar','الأدوات':'Herramientas','٣. اختر ما تريد فعله':'3. Elige una acción','الاستخراج':'Exportar','استخراج عنصر واحد':'Exportar un objeto','استخراج مجموعة عناصر':'Exportar varios objetos','صيغة البيانات':'Formato de datos','الاستبدال والتعديل':'Reemplazar y editar','استبدال عنصر واحد':'Reemplazar un objeto','استبدال جماعي':'Reemplazo por lotes','الأدوات الخاصة':'Herramientas especiales','صنع اختراق جدران':'Creador Wall Hack','صنع هيدشوت في البطن':'Creador Headshot abdominal','الحفظ والتنزيل':'Guardar y descargar','لوحة الألوان RGB':'Paleta de colores RGB','سجل العمليات والعناصر المستخرجة':'Actividad y objetos exportados','تحرير الكائن':'Editar objeto','بيانات الكائن':'Datos del objeto','صيغة التحرير':'Formato de edición','حفظ التعديلات':'Guardar cambios','نسخ المحتوى':'Copiar contenido','إلغاء':'Cancelar','العودة إلى لوحة التحكم':'Volver al panel','السابق':'Anterior','التالي':'Siguiente','إغلاق':'Cerrar',
   "PathID تصاعدي":"PathID ascendente",
   "PathID تنازلي":"PathID descendente",
   "PathID محددة":"PathID seleccionados",
   "أدخل PathID ثم اختر TXT أو JSON. متاح لجميع الأنواع؛ TXT للأنواع غير النصية يحفظ بنية JSON داخل ملف نصي.":"Introduce un PathID y elige TXT o JSON. Disponible para todos los tipos; TXT conserva la estructura JSON como texto para tipos no textuales.",
   "أدخل PathID وارفع ملف TXT أو JSON. للأنواع غير TextAsset يجب أن يحتوي TXT على بنية JSON.":"Introduce un PathID y sube un archivo TXT o JSON. Para tipos distintos de TextAsset, TXT debe contener una estructura JSON.",
   "كل زر يفتح الأدوات التابعة له. اضغط على اسم القسم لعرض الخيارات.":"Cada botón abre sus herramientas. Pulsa el nombre de una sección para ver las opciones.",
   "اختر طريقة الحفظ التي تريد استخدامها عند إنشاء الملف النهائي.":"Elige el método de guardado que se utilizará al crear el archivo final.",
   "بعد اختيار Original أو LZMA أو LZ4 أو LZ4HC أو None، اضغط هنا لتطبيق طريقة الضغط على الملف الحالي وإنشاء نسخة جديدة.":"Después de elegir Original, LZMA, LZ4, LZ4HC o None, aplica el método para crear una copia nueva.",
   "بعد الحفظ أو الضغط، استخدم هذا الزر لتنزيل آخر نسخة.":"Después de guardar o comprimir, usa este botón para descargar la última copia.",
   "سيُطبّق الملف نفسه على جميع العناصر التي اخترتها.":"El mismo archivo se aplicará a todos los objetos seleccionados.",
   "يُطبّق ملف تعديل واحد على مجموعة العناصر التي تختارها.":"Se aplicará un único archivo de modificación al grupo de objetos seleccionado.",
   "اختر العناصر بواسطة PathID أو Type أو Name، أو اختر الكل. حدد TXT أو JSON؛ الصيغتان متاحتان لجميع الأنواع. ستحصل على ZIP.":"Selecciona objetos por PathID, Type o Name, o selecciónalos todos. Elige TXT o JSON; ambos formatos están disponibles para todos los tipos. Recibirás un ZIP.",
   "ارفع ZIP يحتوي ملفاً لكل عنصر. اسم كل ملف يجب أن يتضمن PathID، مثل 123456.json أو CHIKO_123456.txt.":"Sube un ZIP con un archivo por objeto. Cada nombre debe incluir su PathID, por ejemplo 123456.json o CHIKO_123456.txt.",
   "ابحث عن نص داخل ملفات TXT الموجودة في ZIP واستبدله.":"Busca texto en los archivos TXT del ZIP y reemplázalo.",
   "أدوات MeshCollider وAvatar واستبدال النصوص داخل ZIP":"Herramientas MeshCollider, Avatar y reemplazo de texto en ZIP",
   "مراجعة ما تم تنفيذه في جلسة العمل":"Revisar las operaciones de esta sesión",
   "الصفحة {{page}} من {{pages}}":"Página {{page}} de {{pages}}",
   "تأكيد حفظ التعديلات في نسخة جديدة؟":"¿Confirmas guardar los cambios en una copia nueva?",
   "هل تريد تطبيق نفس ملف التعديل على العناصر المحددة؟":"¿Aplicar el mismo archivo de modificación a los objetos seleccionados?",
   "سيتم تطبيق نفس الملف على كل PathID المحددة. هل تريد المتابعة؟":"El mismo archivo se aplicará a todos los PathID seleccionados. ¿Continuar?",
   "هل تريد صنع اختراق جدران؟":"¿Crear Wall Hack?",
   "هل تريد صنع هيدشوت في البطن؟":"¿Crear Belly Headshot?",
   "حدد PathID واحدة على الأقل أولاً.":"Selecciona al menos un PathID primero.",
   "جارٍ التنفيذ…":"Procesando…",
   "PathID المراد استبداله":"PathID que se reemplazará",
   "مثال: 123456789":"Ejemplo: 123456789",
   "اكتب PathID أو Type أو Name":"Escribe PathID, Type o Name",
   "اكتب اسم Type أو Name":"Escribe Type o Name",
   "ضع كل PathID في سطر":"Escribe cada PathID en una línea",
   "تحديد كل عناصر الصفحة":"Seleccionar todos los elementos de esta página",
   "تحرير النص الخام لملف TextAsset.":"Editar el texto sin formato del archivo TextAsset.",
   "تحرير بنية الكائن كنص منسق.":"Editar la estructura del objeto como texto formateado.",
   "اختر TXT أو JSON قبل التعديل. في TextAsset يعرض TXT النص الخام، أما الأنواع الأخرى فيكون TXT ملفاً نصياً يحتوي بنية JSON نفسها. لا يتغير محتوى الكائن بسبب اختيار الامتداد وحده.":"Elige TXT o JSON antes de editar. En TextAsset, TXT muestra el texto sin formato; en otros tipos, TXT contiene la misma estructura JSON como texto. Elegir la extensión no cambia por sí solo el contenido del objeto.",
   "تحقق من البيانات قبل الحفظ، واحتفظ دائماً بالملف الأصلي.":"Revisa los datos antes de guardar y conserva siempre el archivo original."
  },
  de: {
   'مرحباً بعودتك':'Willkommen zurück','كلمة المرور':'Passwort','أدخل كلمة المرور للمتابعة':'Passwort eingeben, um fortzufahren','إظهار':'Anzeigen','إخفاء':'Ausblenden','دخول إلى مساحة العمل':'Arbeitsbereich öffnen','تسجيل الخروج':'Abmelden','حالة المحرك':'Engine-Status','● جاهز':'● Bereit','عدد الكائنات':'Anzahl der Objekte','الملف المفتوح':'Geöffnete Datei','البداية':'Start','١. رفع ملف Unity':'1. Unity-Datei hochladen','اختر الملف':'Datei auswählen','رفع الملف وقراءته':'Datei hochladen und lesen','استعراض الملف':'Datei durchsuchen','٢. مستكشف الكائنات':'2. Objekt-Explorer','كلمة البحث':'Suchbegriff','ترتيب النتائج':'Ergebnisse sortieren','الترتيب الأصلي':'Ursprüngliche Reihenfolge','حسب النوع':'Nach Typ','حسب الاسم':'Nach Name','بحث وترتيب':'Suchen und sortieren','مسح البحث':'Suche löschen','النوع':'Typ','الاسم':'Name','الخيارات':'Optionen','لا توجد نتائج مطابقة.':'Keine passenden Ergebnisse.','إجراءات العناصر المحددة':'Aktionen für ausgewählte Objekte','لم تحدد أي عنصر':'Keine Objekte ausgewählt','صيغة الاستبدال':'Ersetzungsformat','ملف الاستبدال':'Ersatzdatei','استبدال المحدد':'Auswahl ersetzen','عرض / تحرير':'Anzeigen / Bearbeiten','استخراج وتنزيل':'Exportieren und herunterladen','الأدوات':'Werkzeuge','٣. اختر ما تريد فعله':'3. Aktion auswählen','الاستخراج':'Export','استخراج عنصر واحد':'Ein Objekt exportieren','استخراج مجموعة عناصر':'Mehrere Objekte exportieren','صيغة البيانات':'Datenformat','الاستبدال والتعديل':'Ersetzen und bearbeiten','استبدال عنصر واحد':'Ein Objekt ersetzen','استبدال جماعي':'Stapelweises Ersetzen','الأدوات الخاصة':'Spezialwerkzeuge','صنع اختراق جدران':'Wall-Hack-Ersteller','صنع هيدشوت في البطن':'Belly-Headshot-Ersteller','الحفظ والتنزيل':'Speichern und herunterladen','لوحة الألوان RGB':'RGB-Farbpalette','سجل العمليات والعناصر المستخرجة':'Aktivität und exportierte Objekte','تحرير الكائن':'Objekt bearbeiten','بيانات الكائن':'Objektdaten','صيغة التحرير':'Bearbeitungsformat','حفظ التعديلات':'Änderungen speichern','نسخ المحتوى':'Inhalt kopieren','إلغاء':'Abbrechen','العودة إلى لوحة التحكم':'Zurück zum Dashboard','السابق':'Zurück','التالي':'Weiter','إغلاق':'Schließen'
  },
   "PathID تصاعدي":"PathID aufsteigend",
   "PathID تنازلي":"PathID absteigend",
   "PathID محددة":"Ausgewählte PathIDs",
   "أدخل PathID ثم اختر TXT أو JSON. متاح لجميع الأنواع؛ TXT للأنواع غير النصية يحفظ بنية JSON داخل ملف نصي.":"Gib eine PathID ein und wähle TXT oder JSON. Für alle Typen verfügbar; TXT speichert die JSON-Struktur bei Nicht-Texttypen als Text.",
   "أدخل PathID وارفع ملف TXT أو JSON. للأنواع غير TextAsset يجب أن يحتوي TXT على بنية JSON.":"Gib eine PathID ein und lade eine TXT- oder JSON-Datei hoch. Bei anderen Typen als TextAsset muss TXT eine JSON-Struktur enthalten.",
   "كل زر يفتح الأدوات التابعة له. اضغط على اسم القسم لعرض الخيارات.":"Jede Schaltfläche öffnet die zugehörigen Werkzeuge. Klicke auf einen Abschnittsnamen, um die Optionen anzuzeigen.",
   "اختر طريقة الحفظ التي تريد استخدامها عند إنشاء الملف النهائي.":"Wähle die Speichermethode für die Erstellung der endgültigen Datei.",
   "بعد اختيار Original أو LZMA أو LZ4 أو LZ4HC أو None، اضغط هنا لتطبيق طريقة الضغط على الملف الحالي وإنشاء نسخة جديدة.":"Wähle Original, LZMA, LZ4, LZ4HC oder None und wende die Methode an, um eine neue Kopie zu erstellen.",
   "بعد الحفظ أو الضغط، استخدم هذا الزر لتنزيل آخر نسخة.":"Verwende nach dem Speichern oder Komprimieren diese Schaltfläche, um die neueste Kopie herunterzuladen.",
   "سيُطبّق الملف نفسه على جميع العناصر التي اخترتها.":"Dieselbe Datei wird auf alle ausgewählten Objekte angewendet.",
   "يُطبّق ملف تعديل واحد على مجموعة العناصر التي تختارها.":"Eine Änderungsdatei wird auf die ausgewählte Objektgruppe angewendet.",
   "اختر العناصر بواسطة PathID أو Type أو Name، أو اختر الكل. حدد TXT أو JSON؛ الصيغتان متاحتان لجميع الأنواع. ستحصل على ZIP.":"Wähle Objekte nach PathID, Type oder Name aus oder wähle alle. Wähle TXT oder JSON; beide Formate sind für alle Typen verfügbar. Du erhältst eine ZIP-Datei.",
   "ارفع ZIP يحتوي ملفاً لكل عنصر. اسم كل ملف يجب أن يتضمن PathID، مثل 123456.json أو CHIKO_123456.txt.":"Lade eine ZIP-Datei mit einer Datei pro Objekt hoch. Jeder Dateiname muss die PathID enthalten, z. B. 123456.json oder CHIKO_123456.txt.",
   "ابحث عن نص داخل ملفات TXT الموجودة في ZIP واستبدله.":"Suche Text in TXT-Dateien innerhalb einer ZIP-Datei und ersetze ihn.",
   "أدوات MeshCollider وAvatar واستبدال النصوص داخل ZIP":"Werkzeuge für MeshCollider, Avatar und Textersetzung in ZIP-Dateien",
   "مراجعة ما تم تنفيذه في جلسة العمل":"In dieser Sitzung ausgeführte Vorgänge anzeigen",
   "الصفحة {{page}} من {{pages}}":"Seite {{page}} von {{pages}}",
   "تأكيد حفظ التعديلات في نسخة جديدة؟":"Änderungen in einer neuen Kopie speichern?",
   "هل تريد تطبيق نفس ملف التعديل على العناصر المحددة؟":"Dieselbe Änderungsdatei auf die ausgewählten Objekte anwenden?",
   "سيتم تطبيق نفس الملف على كل PathID المحددة. هل تريد المتابعة؟":"Dieselbe Datei wird auf alle ausgewählten PathIDs angewendet. Fortfahren?",
   "هل تريد صنع اختراق جدران؟":"Wall Hack erstellen?",
   "هل تريد صنع هيدشوت في البطن؟":"Belly Headshot erstellen?",
   "حدد PathID واحدة على الأقل أولاً.":"Wähle zuerst mindestens eine PathID aus.",
   "جارٍ التنفيذ…":"Wird verarbeitet…",
   "PathID المراد استبداله":"Zu ersetzende PathID",
   "مثال: 123456789":"Beispiel: 123456789",
   "اكتب PathID أو Type أو Name":"PathID, Type oder Name eingeben",
   "اكتب اسم Type أو Name":"Type oder Name eingeben",
   "ضع كل PathID في سطر":"Jede PathID in eine eigene Zeile eintragen",
   "تحديد كل عناصر الصفحة":"Alle Elemente dieser Seite auswählen",
   "تحرير النص الخام لملف TextAsset.":"Rohtext der TextAsset-Datei bearbeiten.",
   "تحرير بنية الكائن كنص منسق.":"Objektstruktur als formatierten Text bearbeiten.",
   "اختر TXT أو JSON قبل التعديل. في TextAsset يعرض TXT النص الخام، أما الأنواع الأخرى فيكون TXT ملفاً نصياً يحتوي بنية JSON نفسها. لا يتغير محتوى الكائن بسبب اختيار الامتداد وحده.":"Wähle vor der Bearbeitung TXT oder JSON. Bei TextAsset zeigt TXT den Rohtext; bei anderen Typen enthält TXT dieselbe JSON-Struktur als Text. Die Auswahl der Dateiendung allein ändert den Objektinhalt nicht.",
   "تحقق من البيانات قبل الحفظ، واحتفظ دائماً بالملف الأصلي.":"Prüfe die Daten vor dem Speichern und bewahre immer die Originaldatei auf."
 };
 Object.assign(dictionaries.en,{
  'مساحة عمل ملفات Unity':'Unity file workspace','ابدأ باختيار ملف Unity':'Start by choosing a Unity file','اختر الملف الذي تريد تعديله. ستظهر أدوات العمل بعد تحميله بنجاح.':'Choose the file you want to edit. Workspace tools appear after it loads successfully.','اختر ملف Unity من جهازك':'Choose a Unity file from your device','لم يتم اختيار ملف بعد':'No file selected yet','تحميل الملف وبدء العمل':'Load file and start working','تتم معالجة الملف داخل مساحة العمل الخاصة بجلسـتك':'Your file is processed inside your private session workspace','CURRENT UNITY FILE':'CURRENT UNITY FILE','جاهز للعمل':'Ready to work','تغيير الملف':'Change file','إلغاء الملف':'Remove file','إظهار قائمة PathID':'Show PathID list','إخفاء قائمة PathID':'Hide PathID list','مستكشف الكائنات':'Object explorer','ابحث بـ PathID أو Type أو Name':'Search by PathID, Type, or Name','إجراءات العناصر المحددة':'Selected object actions','حفظ الملف المعدّل':'Save modified file','اختر طريقة الضغط ثم اضغط حفظ لتنفيذ الضغط وإنشاء النسخة وتنزيلها':'Choose a compression method, then save to compress, create, and download the copy','ضغط وحفظ النسخة النهائية':'Compress and save final copy','طريقة الضغط':'Compression method','ضغط وحفظ وتنزيل الملف':'Compress, save, and download file'
 });
 Object.assign(dictionaries.en,{
  'مساحة عمل ملفات Unity':'Unity file workspace',
  'ابدأ باختيار ملف Unity':'Start by choosing a Unity file',
  'اختر الملف الذي تريد تعديله. ستظهر أدوات العمل بعد تحميله بنجاح.':'Choose the file you want to edit. Your workspace tools will appear after the file loads successfully.',
  'اسحب ملف Unity وأفلته هنا':'Drag and drop your Unity file here',
  'أو اختره من جهازك — يدعم الهاتف والكمبيوتر':'or browse your device — mobile and desktop supported',
  'استعراض الملفات':'Browse files',
  'اختر ملفًا للمتابعة':'Choose a file to continue',
  'لم يتم اختيار ملف بعد':'No file selected yet',
  'تم اختيار الملف':'File selected',
  'اختر ملف Unity من جهازك':'Choose a Unity file from your device',
  'تحميل الملف وبدء العمل':'Load file and start working',
  'تتم معالجة الملف داخل مساحة العمل الخاصة بجلسـتك':'Your file is processed inside your private session workspace',
  'تسجيل الخروج':'Log out',
  'تغيير الملف':'Change file',
  'إلغاء الملف':'Remove file',
  'جاهز للعمل':'Ready to work',
  'عنصر':'objects',
  'مستكشف الكائنات':'Object explorer',
  'ابحث بـ PathID أو Type أو Name':'Search by PathID, Type, or Name',
  'كلمة البحث':'Search',
  'ترتيب النتائج':'Sort results',
  'الترتيب الأصلي':'Original order',
  'PathID تصاعدي':'PathID ascending',
  'PathID تنازلي':'PathID descending',
  'حسب النوع':'By type',
  'حسب الاسم':'By name',
  'بحث':'Search',
  'مسح':'Clear',
  'بحث وترتيب':'Search and sort',
  'لا توجد نتائج.':'No results found.',
  'النوع':'Type','الاسم':'Name','فتح':'Open','خيارات':'Options',
  'السابق':'Previous','التالي':'Next',
  'إجراءات العناصر المحددة':'Selected item actions',
  'لم تحدد أي عنصر':'No items selected',
  'صيغة الاستخراج':'Export format','صيغة الاستبدال':'Replacement format',
  'ملف الاستبدال':'Replacement file','استبدال المحدد':'Replace selected',
  'استخراج المحدد ZIP':'Export selected as ZIP',
  'حدد PathID واحدة على الأقل أولاً.':'Select at least one PathID first.',
  'تم تحديد':'Selected',
  'أدوات تعديل الملف':'File editing tools',
  'اختر مجموعة العمل المناسبة. كل مجموعة تحتوي الأدوات المرتبطة بها فقط.':'Choose the relevant work group. Each group contains only its related tools.',
  'الاستخراج':'Export','استبدال عنصر واحد':'Replace one object',
  'استخراج عنصر واحد':'Export one object','استخراج مجموعة عناصر':'Export multiple objects',
  'استبدال جماعي':'Batch replacement','الاستبدال والتعديل':'Replace and edit',
  'الأدوات الخاصة':'Special tools','حفظ الملف المعدّل':'Save modified file',
  'لوحة الألوان RGB':'RGB color palette',
  'سجل العمليات والعناصر المستخرجة':'Activity and exported objects',
  'صيغة البيانات':'Data format','صيغة التحرير':'Editing format',
  'ملف التعديل':'Edit file','العناصر المستهدفة':'Target objects',
  'طريقة تحديد العناصر':'Object selection method',
  'جميع العناصر':'All objects','PathID محددة':'Selected PathIDs',
  'استخراج وتنزيل العنصر':'Export and download object',
  'استخراج وتنزيل ZIP':'Export and download ZIP',
  'تنفيذ الاستبدال الجماعي':'Run batch replacement',
  'تنفيذ الاستبدال المتعدد':'Run multiple replacement',
  'ملف ZIP':'ZIP file','النص القديم':'Old text','النص الجديد':'New text',
  'استبدال النص وتنزيل ZIP':'Replace text and download ZIP',
  'طريقة الضغط':'Compression method',
  'ضغط وحفظ وتنزيل الملف':'Compress, save, and download file',
  'ضغط وحفظ النسخة النهائية':'Compress and save final copy',
  'سيُنشئ الموقع نسخة جديدة بالطريقة المختارة، ويحافظ على الملف الأصلي داخل مساحة العمل حتى نجاح الحفظ.':'A new copy will be created using the selected method. The original remains in your workspace until saving succeeds.',
  'نسخ HEX':'Copy HEX','لا توجد عمليات بعد.':'No operations yet.',
  'إغلاق':'Close','إلغاء':'Cancel','حفظ التعديلات':'Save changes',
  'نسخ المحتوى':'Copy content','معلومات الكائن':'Object information',
  'محرر الكائنات':'Object editor','العودة إلى لوحة التحكم':'Back to dashboard',
  'إظهار':'Show','إخفاء':'Hide','إظهار كلمة المرور':'Show password',
  'إخفاء كلمة المرور':'Hide password','إظهار قائمة PathID':'Show PathID list',
  'إخفاء قائمة PathID':'Hide PathID list',
  'تأكيد حفظ التعديلات في نسخة جديدة؟':'Save changes to a new copy?',
  'هل تريد تطبيق نفس ملف التعديل على العناصر المحددة؟':'Apply the same edit file to the selected items?',
  'هل تريد صنع اختراق جدران؟':'Create the wall hack modification?',
  'هل تريد صنع هيدشوت في البطن؟':'Create the belly headshot modification?',
  'جارٍ التنفيذ…':'Processing…',
  'حدد PathID واحدة على الأقل أولاً.':'Select at least one PathID first.',
  'مثال: 123456789':'Example: 123456789',
  'اكتب PathID أو Type أو Name':'Enter PathID, Type, or Name',
  'اكتب اسم Type أو Name':'Enter a Type or Name',
  'ضع كل PathID في سطر':'Enter each PathID on a separate line',
  'تحديد الكل':'Select all','تحديد كل عناصر الصفحة':'Select all items on this page',
  'لا توجد نتائج مطابقة.':'No matching results.',
  'PathID المراد استبداله':'PathID to replace',
  'اختر طريقة الضغط ثم اضغط حفظ لتنفيذ الضغط وإنشاء النسخة وتنزيلها':'Choose a compression method, then save to compress and download the new copy.',
  'معلومات الكائن':'Object information','العودة إلى لوحة التحكم':'Back to dashboard',
  'تسجيل الدخول':'Sign in','كلمة المرور':'Password',
  'أدخل كلمة المرور للمتابعة':'Enter your password to continue',
  'مرحباً بعودتك':'Welcome back',
  'مساحة عمل متقدمة لإدارة ملفات Unity وتعديلها بأمان.':'An advanced workspace to manage and safely edit Unity files.',
  'دخول إلى مساحة العمل':'Enter workspace'
 });
 dictionaries.ar=Object.assign(dictionaries.ar||{}, {
  'ADVANCED UNITY TOOLKIT':'مجموعة أدوات Unity المتقدمة',
  'START YOUR WORKSPACE':'ابدأ مساحة عملك',
  'CURRENT UNITY FILE':'ملف Unity الحالي',
  'OBJECT BROWSER':'مستكشف الكائنات',
  'WORKSPACE TOOLS':'أدوات مساحة العمل',
  'UNITY ASSET FILE':'ملف أصول Unity',
  'UNITY ASSET WORKSPACE':'مساحة عمل أصول Unity',
  'OBJECT EDITOR':'محرر الكائنات',
  'TXT / JSON WORKSPACE':'مساحة عمل TXT وJSON',
  'ARISUFXPY ENGINE':'محرك ArisuFxPy',
  'CHIKO UABE · ARISUFXPY ENGINE':'CHIKO UABE · محرك ArisuFxPy'
 });
 const languages={ar:{dir:'rtl',name:'العربية'},en:{dir:'ltr',name:'English'}};
 const storageKey='chiko_uabe_language';
 function translateTextNode(node,dict){
  if(!node||node.nodeType!==Node.TEXT_NODE||node.parentElement?.closest('script,style,textarea,code,pre'))return;
  if(node.__chikoOriginal===undefined)node.__chikoOriginal=node.nodeValue;
  const raw=node.__chikoOriginal;
  const key=raw.trim();
  node.nodeValue=dict[key]?raw.replace(key,dict[key]):raw;
 }
 function translateElementAttributes(root,dict){
  const selector='[placeholder],[aria-label],[title]';
  const elements=[];
  if(root.nodeType===Node.ELEMENT_NODE&&root.matches?.(selector))elements.push(root);
  root.querySelectorAll?.(selector).forEach(el=>elements.push(el));
  elements.forEach(el=>['placeholder','aria-label','title'].forEach(attr=>{
   const store='data-chiko-original-'+attr;
   if(!el.hasAttribute(store)&&el.hasAttribute(attr))el.setAttribute(store,el.getAttribute(attr));
   const original=el.getAttribute(store);
   if(original!==null)el.setAttribute(attr,dict[original]||original);
  }));
 }
 function applyLanguage(lang){
  if(!languages[lang])lang='ar';
  const dict=dictionaries[lang]||{};
  document.documentElement.lang=lang;document.documentElement.dir=languages[lang].dir;
  document.querySelectorAll('#languageSelect').forEach(s=>s.value=lang);
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())translateTextNode(walker.currentNode,dict);
  translateElementAttributes(document.body,dict);
  const titles={'ar':'CHIKO UABE | مساحة العمل','en':'CHIKO UABE | Workspace'};
  const isLogin=!!document.getElementById('password');
  const isObject=!!document.getElementById('edit-data');
  if(isLogin)document.title=lang==='en'?'CHIKO UABE | Secure Access':'CHIKO UABE | تسجيل الدخول';
  else if(isObject)document.title=lang==='en'?'CHIKO UABE | Object Editor':'CHIKO UABE | محرر الكائنات';
  else if(document.getElementById('initialUnityFile')||document.querySelector('.file-overview'))document.title=titles[lang];
  localStorage.setItem(storageKey,lang);
 }
 // Translate text and labels added later by interactive components as well.
 const languageObserver=new MutationObserver(records=>{
  const lang=localStorage.getItem(storageKey)||'ar';
  const dict=dictionaries[lang]||{};
  records.forEach(record=>record.addedNodes.forEach(node=>{
   if(node.nodeType===Node.TEXT_NODE)translateTextNode(node,dict);
   else if(node.nodeType===Node.ELEMENT_NODE){
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())translateTextNode(walker.currentNode,dict);
    translateElementAttributes(node,dict);
   }
  }));
 });
 if(document.body)languageObserver.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('change',e=>{if(e.target?.id==='languageSelect')applyLanguage(e.target.value);});
 document.addEventListener('DOMContentLoaded',()=>applyLanguage(localStorage.getItem(storageKey)||'ar'));
 // Also apply immediately when this script is loaded after the page markup.
 applyLanguage(localStorage.getItem(storageKey)||'ar');
 window.CHIKO_SET_LANGUAGE=applyLanguage;
})();

// Compact PathID panel and one-tap file replacement.
document.addEventListener('DOMContentLoaded',()=>{
 const toggle=document.getElementById('togglePathList');
 const panel=document.getElementById('pathListPanel');
 const label=document.getElementById('pathToggleText');
 const lang=()=>localStorage.getItem('chiko_uabe_language')||'ar';
 const labels={ar:['إظهار قائمة PathID','إخفاء قائمة PathID'],en:['Show PathID list','Hide PathID list']};
 function refresh(){if(!toggle||!panel)return;const hidden=panel.hidden;toggle.setAttribute('aria-expanded',String(!hidden));if(label)label.textContent=(labels[lang()]||labels.ar)[hidden?0:1];}
 if(toggle&&panel){toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;refresh();if(!panel.hidden)panel.scrollIntoView({behavior:'smooth',block:'nearest'});});refresh();}
 document.querySelectorAll('#languageSelect').forEach(s=>s.addEventListener('change',()=>setTimeout(refresh,0)));
 const changeButton=document.getElementById('changeFileButton');
 const changeInput=document.getElementById('changeUnityFile');
 const changeForm=document.getElementById('changeFileForm');
 if(changeButton&&changeInput&&changeForm){changeButton.addEventListener('click',()=>changeInput.click());changeInput.addEventListener('change',()=>{if(changeInput.files&&changeInput.files.length)changeForm.submit();});}
 const initial=document.getElementById('initialUnityFile');
 const initialName=document.getElementById('initialFileName');
 const drop=document.getElementById('initialFileDrop');
 const submit=document.getElementById('initialUploadSubmit');
 const formatSize=bytes=>bytes<1024*1024?`${(bytes/1024).toFixed(1)} KB`:`${(bytes/1024/1024).toFixed(2)} MB`;
 const updateFile=()=>{
  const file=initial?.files?.[0];
  const isEnglish=(localStorage.getItem('chiko_uabe_language')||'ar')==='en';
  if(initialName)initialName.textContent=file?`${file.name} · ${formatSize(file.size)}`:(isEnglish?'No file selected yet':'لم يتم اختيار ملف بعد');
  if(drop)drop.classList.toggle('has-file',!!file);
  if(submit){submit.disabled=!file;submit.innerHTML=file?(isEnglish?'Upload file and start <span>→</span>':'تحميل الملف وبدء العمل <span>←</span>'):(isEnglish?'Choose a file to continue <span>→</span>':'اختر ملفًا للمتابعة <span>←</span>');}
 };
 if(initial){
  initial.addEventListener('change',updateFile);
  if(drop){
   ['dragenter','dragover'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add('is-dragging');}));
   ['dragleave','dragend','drop'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.remove('is-dragging');}));
   drop.addEventListener('drop',event=>{const files=event.dataTransfer?.files;if(files?.length){try{initial.files=files;}catch(_){return;}updateFile();}});
   drop.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();initial.click();}});
  }
  document.querySelectorAll('#languageSelect').forEach(select=>select.addEventListener('change',updateFile));
  updateFile();
 }
});

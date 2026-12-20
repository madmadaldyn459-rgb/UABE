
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
  w=Math.floor(window.innerWidth*dpr);
  h=Math.floor(window.innerHeight*dpr);
  c.width=w;
  c.height=h;
  c.style.width='100%';
  c.style.height='100%';
  dots=Array.from({length:count},()=>({
   x:Math.random()*w,
   y:Math.random()*h,
   vx:(Math.random()-.5)*.13*dpr,
   vy:(Math.random()-.5)*.13*dpr,
   r:(Math.random()*1.1+.35)*dpr
  }));
 }

 function draw(now){
  raf=0;
  if(document.hidden)return;
  if(now-last<40){
   raf=requestAnimationFrame(draw);
   return;
  }
  last=now;
  ctx.clearRect(0,0,w,h);

  for(let i=0;i<dots.length;i++){
   const a=dots[i];
   a.x+=a.vx;
   a.y+=a.vy;
   if(a.x<0||a.x>w)a.vx*=-1;
   if(a.y<0||a.y>h)a.vy*=-1;

   ctx.beginPath();
   ctx.arc(a.x,a.y,a.r,0,Math.PI*2);
   ctx.fillStyle='rgba(143,202,255,.48)';
   ctx.fill();

   if(!mobile){
    for(let j=i+1;j<dots.length;j++){
     const b=dots[j];
     const dx=a.x-b.x,dy=a.y-b.y;
     const dist=dx*dx+dy*dy;
     if(dist<10000*dpr*dpr){
      ctx.strokeStyle='rgba(94,155,255,.09)';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.stroke();
     }
    }
   }
  }
  raf=requestAnimationFrame(draw);
 }

 function start(){
  if(!raf&&!document.hidden)raf=requestAnimationFrame(draw);
 }
 function stop(){
  if(raf){
   cancelAnimationFrame(raf);
   raf=0;
  }
 }

 resize();
 start();
 window.addEventListener('resize',()=>{
  resize();
  last=0;
  start();
 },{passive:true});

 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stop();
  else start();
 });
})();

function togglePassword(){
 const p=document.getElementById('password');
 const b=document.getElementById('togglePass');
 if(!p)return;

 p.type=p.type==='password'?'text':'password';

 const lang=localStorage.getItem('chiko_uabe_language')||'ar';
 const words={
  ar:['إظهار','إخفاء'],
  en:['Show','Hide'],
  fr:['Afficher','Masquer'],
  hi:['दिखाएँ','छिपाएँ'],
  es:['Mostrar','Ocultar'],
  de:['Anzeigen','Ausblenden']
 };

 if(b)b.textContent=(words[lang]||words.ar)[p.type==='password'?0:1];
}

document.addEventListener('submit',e=>{
 const b=e.target.querySelector('button[type=submit],button:not([type])');
 if(b&&!b.dataset.noLoading){
  b.dataset.original=b.innerHTML;
  b.innerHTML='جارٍ التنفيذ…';
  b.disabled=true;
 }
});

(() => {
 const colors=[
 ['أحمر','FF0000'],['أخضر','00FF00'],['أزرق','0000FF'],
 ['أصفر','FFFF00'],['سماوي','00FFFF'],['أرجواني','FF00FF'],
 ['أبيض','FFFFFF'],['أسود','000000'],['برتقالي','FFA500'],
 ['وردي','FFC0CB'],['بنفسجي','800080'],['بني','A52A2A'],
 ['رمادي','808080'],['فضي','C0C0C0'],['ذهبي','FFD700'],
 ['ليموني','BFFF00'],['أخضر داكن','006400'],['أخضر فاتح','90EE90'],
 ['أزرق داكن','00008B'],['أزرق فاتح','ADD8E6'],['كحلي','000080'],
 ['تركوازي','40E0D0'],['نيلي','4B0082'],['لافندر','E6E6FA'],
 ['مرجاني','FF7F50'],['سلموني','FA8072'],['قرمزي','DC143C'],
 ['عنابي','800000'],['بيج','F5F5DC'],['عاجي','FFFFF0'],
 ['كاكي','F0E68C'],['زيتوني','808000'],['نعناعي','98FF98'],
 ['زمردي','50C878'],['فيروزي','30D5C8'],['أزرق سماوي','87CEEB'],
 ['ليلكي','C8A2C8'],['موف','E0B0FF'],['فوشيا','FF00FF'],
 ['خوخي','FFE5B4'],['كرزي','DE3163'],['شوكولاتي','7B3F00'],
 ['قمحي','F5DEB3'],['ثلجي','F0FFFF'],['أزرق ملكي','4169E1'],
 ['أخضر بحري','2E8B57'],['أحمر طوبي','B22222'],['أصفر ليموني','FFFACD']
 ];

 const palette=document.getElementById('rgbPalette');
 if(palette){
  const frag=document.createDocumentFragment();

  colors.forEach(([name,hex])=>{
   const b=document.createElement('button');
   b.type='button';
   b.className='swatch';
   b.title=`${name} #${hex}`;
   b.style.background='#'+hex;
   b.setAttribute('aria-label',name);

   b.addEventListener('click',()=>{
    const r=parseInt(hex.slice(0,2),16);
    const g=parseInt(hex.slice(2,4),16);
    const bl=parseInt(hex.slice(4,6),16);

    document.getElementById('rgbHex').value='#'+hex;
    document.getElementById('rgbRgb').value=`${r}, ${g}, ${bl}`;
    document.getElementById('rgbRgba').value=`${r}, ${g}, ${bl}, 1`;
   });

   frag.appendChild(b);
  });

  palette.appendChild(frag);
 }
})();

document.addEventListener('DOMContentLoaded',()=>{
 const groups=[...document.querySelectorAll('.tool-group')];

 groups.forEach(group=>{
  group.addEventListener('toggle',()=>{
   if(group.open){
    groups.forEach(other=>{
     if(other!==group)other.open=false;
    });
   }
  });
 });
});

// PathID actions and multi-selection.
document.addEventListener('DOMContentLoaded',()=>{
 const dialog=document.getElementById('pathActionDialog');
 const close=document.getElementById('closePathDialog');
 const view=document.getElementById('viewPathObject');
 const meta=document.getElementById('pathDialogMeta');
 const extractId=document.getElementById('extractPathId');
 const replaceId=document.getElementById('replacePathId');

 function openPath(btn){
  const pid=btn.dataset.pid;
  if(!dialog||!pid)return;

  extractId.value=pid;
  replaceId.value=pid;
  view.href='/object/'+encodeURIComponent(pid);

  meta.textContent='PathID: '+pid+' · '+
   (btn.dataset.type||'')+' · '+(btn.dataset.name||'');

  if(dialog.showModal)dialog.showModal();
  else alert('PathID: '+pid);
 }

 document.querySelectorAll('.pid-action,.open-path-actions')
  .forEach(b=>b.addEventListener('click',()=>openPath(b)));

 close?.addEventListener('click',()=>dialog.close());

 dialog?.addEventListener('click',e=>{
  if(e.target===dialog)dialog.close();
 });

 const checks=[...document.querySelectorAll('.path-check')];
 const all=document.getElementById('selectAllPathIds');
 const hidden=document.getElementById('selectedPathIds');
 const exportHidden=document.getElementById('selectedExportPathIds');
 const count=document.getElementById('selectedPathCount');

 function update(){
  const ids=checks.filter(c=>c.checked).map(c=>c.value);

  if(hidden)hidden.value=ids.join(',');
  if(exportHidden)exportHidden.value=ids.join(',');

  if(count){
   count.textContent=ids.length
    ?`تم تحديد ${ids.length} عنصر`
    :'لم تحدد أي عنصر';
  }

  if(all){
   all.checked=checks.length>0&&ids.length===checks.length;
   all.indeterminate=ids.length>0&&ids.length<checks.length;
  }
 }

 all?.addEventListener('change',()=>{
  checks.forEach(c=>c.checked=all.checked);
  update();
 });

 checks.forEach(c=>c.addEventListener('change',update));

 ['selectedReplaceForm','selectedExportForm'].forEach(id=>{
  document.getElementById(id)?.addEventListener('submit',e=>{
   update();
   const field=e.target.querySelector('input[name=path_ids]');

   if(!field?.value){
    e.preventDefault();
    alert('حدد PathID واحدة على الأقل أولاً.');
   }
  });
 });

 update();
});

// Multilingual interface.
(() => {
 const dictionaries={
  en:{
   'مرحباً بعودتك':'Welcome back',
   'مساحة عمل متقدمة لإدارة ملفات Unity وتعديلها بأدوات احترافية.':'An advanced workspace to manage and edit Unity files.',
   'مساحة عمل متقدمة لإدارة ملفات Unity وتعديلها بأمان.':'An advanced workspace to manage and edit Unity files.',
   'كلمة المرور':'Password',
   'أدخل كلمة المرور للمتابعة':'Enter your password to continue',
   'إظهار':'Show','إخفاء':'Hide',
   'دخول إلى مساحة العمل':'Enter workspace',
   'تسجيل الدخول':'Sign in',
   'تسجيل الخروج':'Log out',
   'حالة المحرك':'Engine status',
   '● جاهز':'● Ready',
   'عدد الكائنات':'Object count',
   'الملف المفتوح':'Open file',
   'لم ترفع ملفاً بعد':'No file uploaded yet',
   'مساحة العمل':'Workspace',
   '١. رفع ملف Unity':'1. Upload a Unity file',
   'اختر الملف':'Choose file',
   'رفع الملف وقراءته':'Upload and read file',
   'ماذا بعد الرفع؟':'What happens after upload?',
   '٢. مستكشف الكائنات':'2. Object explorer',
   'كلمة البحث':'Search',
   'ترتيب النتائج':'Sort results',
   'الترتيب الأصلي':'Original order',
   'PathID تصاعدي':'PathID ascending',
   'PathID تنازلي':'PathID descending',
   'حسب النوع':'By type','حسب الاسم':'By name',
   'بحث وترتيب':'Search and sort',
   'مسح البحث':'Clear search',
   'النوع':'Type','الاسم':'Name','الخيارات':'Actions',
   'لا توجد نتائج مطابقة.':'No matching results.',
   'إجراءات العناصر المحددة':'Selected object actions',
   'لم تحدد أي عنصر':'No objects selected',
   'صيغة استخراج العناصر المحددة':'Selected objects export format',
   'استخراج المحدد وتنزيل ZIP':'Export selected and download ZIP',
   'صيغة الاستبدال':'Replacement format',
   'ملف الاستبدال':'Replacement file',
   'استبدال المحدد':'Replace selected',
   'صيغة البيانات':'Data format',
   'استخراج وتنزيل العنصر':'Export and download object',
   'استخراج مجموعة عناصر':'Export multiple objects',
   'طريقة تحديد العناصر':'Object selection method',
   'PathID محددة':'Selected PathIDs',
   'جميع العناصر':'All objects',
   'PathID / Type / Name':'PathID / Type / Name',
   'استخراج وتنزيل ZIP':'Export and download ZIP',
   'الاستبدال والتعديل':'Replace and edit',
   'استبدال عنصر واحد':'Replace one object',
   'ملف التعديل':'Edit file',
   'استبدال العنصر':'Replace object',
   'استبدال جماعي':'Batch replacement',
   'العناصر المستهدفة':'Target objects',
   'تنفيذ الاستبدال الجماعي':'Run batch replacement',
   'استبدال متعدد — ملف مستقل لكل PathID':'Multiple replacement — one file per PathID',
   'كل PathID الموجودة داخل ZIP':'All PathIDs found in ZIP',
   'ملف ZIP':'ZIP file',
   'الأدوات الخاصة':'Special tools',
   'صنع اختراق جدران':'Wall Hack Creator',
   'صنع هيدشوت في البطن':'Belly Headshot Creator',
   'استبدال النص داخل ZIP':'Replace text inside ZIP',
   'النص القديم':'Old text','النص الجديد':'New text',
   'استبدال النص وتنزيل ZIP':'Replace text and download ZIP',
   'الحفظ والتنزيل':'Save and download',
   'طريقة ضغط ملف Unity':'Unity file compression',
   'اعتماد طريقة الحفظ':'Apply save method',
   'ضغط وحفظ نسخة جديدة':'Compress and save a new copy',
   'ضغط وحفظ بالطريقة المختارة':'Compress and save using selected method',
   'تنزيل الملف الحالي':'Download current file',
   'تنزيل ملف Unity المعدّل':'Download modified Unity file',
   'لوحة الألوان RGB':'RGB color palette',
   'نسخ HEX':'Copy HEX',
   'سجل العمليات والعناصر المستخرجة':'Activity and exported objects',
   'لا توجد عمليات بعد.':'No operations yet.',
   'العودة إلى لوحة التحكم':'Back to dashboard',
   'محرر الكائنات':'Object editor',
   'معلومات الكائن':'Object information',
   'معلومات الكائن':'Object information',
   'صيغة التحرير':'Editing format',
   'حفظ التعديلات':'Save changes',
   'نسخ المحتوى':'Copy content',
   'إلغاء':'Cancel',
   'تحرير النص الخام لملف TextAsset.':'Edit raw text for this TextAsset.',
   'تحرير بنية الكائن كنص منسق.':'Edit the object structure as formatted text.',
   'تأكيد حفظ التعديلات في نسخة جديدة؟':'Save changes to a new copy?',
   'إغلاق':'Close','السابق':'Previous','التالي':'Next',
   'حدد PathID واحدة على الأقل أولاً.':'Select at least one PathID first.',
   'جارٍ التنفيذ…':'Processing…',
   'PathID المراد استبداله':'PathID to replace',
   'مثال: 123456789':'Example: 123456789',
   'اكتب PathID أو Type أو Name':'Enter PathID, Type, or Name',
   'اكتب اسم Type أو Name':'Enter a Type or Name',
   'ضع كل PathID في سطر':'Put each PathID on a separate line',
   'تحديد كل عناصر الصفحة':'Select all items on this page',
   'إخفاء قائمة PathID':'Hide PathID list',
   'إظهار قائمة PathID':'Show PathID list'
  },
  fr:{
   'مرحباً بعودتك':'Bon retour',
   'كلمة المرور':'Mot de passe',
   'أدخل كلمة المرور للمتابعة':'Entrez votre mot de passe pour continuer',
   'إظهار':'Afficher','إخفاء':'Masquer',
   'دخول إلى مساحة العمل':'Accéder à l’espace de travail',
   'تسجيل الدخول':'Connexion',
   'تسجيل الخروج':'Déconnexion',
   'حالة المحرك':'État du moteur',
   '● جاهز':'● Prêt',
   'عدد الكائنات':'Nombre d’objets',
   'الملف المفتوح':'Fichier ouvert',
   'لم ترفع ملفاً بعد':'Aucun fichier envoyé',
   'مساحة العمل':'Espace de travail',
   '١. رفع ملف Unity':'1. Importer un fichier Unity',
   'اختر الملف':'Choisir un fichier',
   'رفع الملف وقراءته':'Importer et lire le fichier',
   '٢. مستكشف الكائنات':'2. Explorateur d’objets',
   'كلمة البحث':'Recherche',
   'ترتيب النتائج':'Trier les résultats',
   'الترتيب الأصلي':'Ordre d’origine',
   'PathID تصاعدي':'PathID croissant',
   'PathID تنازلي':'PathID décroissant',
   'حسب النوع':'Par type','حسب الاسم':'Par nom',
   'بحث وترتيب':'Rechercher et trier',
   'مسح البحث':'Effacer la recherche',
   'النوع':'Type','الاسم':'Nom','الخيارات':'Actions',
   'لا توجد نتائج مطابقة.':'Aucun résultat correspondant.',
   'إجراءات العناصر المحددة':'Actions des objets sélectionnés',
   'لم تحدد أي عنصر':'Aucun objet sélectionné',
   'صيغة الاستبدال':'Format de remplacement',
   'ملف الاستبدال':'Fichier de remplacement',
   'استبدال المحدد':'Remplacer la sélection',
   'صيغة البيانات':'Format des données',
   'استخراج عنصر واحد':'Exporter un objet',
   'استخراج مجموعة عناصر':'Exporter plusieurs objets',
   'الاستبدال والتعديل':'Remplacement et modification',
   'استبدال عنصر واحد':'Remplacer un objet',
   'استبدال جماعي':'Remplacement groupé',
   'الأدوات الخاصة':'Outils spéciaux',
   'صنع اختراق جدران':'Créateur Wall Hack',
   'صنع هيدشوت في البطن':'Créateur Headshot ventre',
   'استبدال النص داخل ZIP':'Remplacer le texte dans ZIP',
   'النص القديم':'Ancien texte','النص الجديد':'Nouveau texte',
   'الحفظ والتنزيل':'Enregistrer et télécharger',
   'طريقة ضغط ملف Unity':'Compression du fichier Unity',
   'اعتماد طريقة الحفظ':'Appliquer la méthode',
   'ضغط وحفظ نسخة جديدة':'Compresser et enregistrer une copie',
   'تنزيل ملف Unity المعدّل':'Télécharger le fichier Unity modifié',
   'لوحة الألوان RGB':'Palette de couleurs RGB',
   'نسخ HEX':'Copier HEX',
   'سجل العمليات والعناصر المستخرجة':'Historique et objets exportés',
   'لا توجد عمليات بعد.':'Aucune opération pour le moment.',
   'محرر الكائنات':'Éditeur d’objets',
   'معلومات الكائن':'Informations sur l’objet',
   'صيغة التحرير':'Format de modification',
   'حفظ التعديلات':'Enregistrer les modifications',
   'نسخ المحتوى':'Copier le contenu',
   'إلغاء':'Annuler',
   'العودة إلى لوحة التحكم':'Retour au tableau de bord',
   'السابق':'Précédent','التالي':'Suivant','إغلاق':'Fermer',
   'حدد PathID واحدة على الأقل أولاً.':'Sélectionnez au moins un PathID.',
   'جارٍ التنفيذ…':'Traitement…',
   'تحديد كل عناصر الصفحة':'Sélectionner tous les éléments de la page'
  },
  hi:{
   'مرحباً بعودتك':'वापसी पर स्वागत है',
   'كلمة المرور':'पासवर्ड',
   'أدخل كلمة المرور للمتابعة':'जारी रखने के लिए पासवर्ड दर्ज करें',
   'إظهار':'दिखाएँ','إخفاء':'छिपाएँ',
   'دخول إلى مساحة العمل':'वर्कस्पेस में प्रवेश करें',
   'تسجيل الدخول':'साइन इन',
   'تسجيل الخروج':'लॉग आउट',
   'حالة المحرك':'इंजन स्थिति',
   '● جاهز':'● तैयार',
   'عدد الكائنات':'ऑब्जेक्ट की संख्या',
   'الملف المفتوح':'खुली फ़ाइल',
   'مساحة العمل':'वर्कस्पेस',
   '١. رفع ملف Unity':'1. Unity फ़ाइल अपलोड करें',
   'اختر الملف':'फ़ाइल चुनें',
   'رفع الملف وقراءته':'फ़ाइल अपलोड और पढ़ें',
   '٢. مستكشف الكائنات':'2. ऑब्जेक्ट एक्सप्लोरर',
   'كلمة البحث':'खोज शब्द',
   'ترتيب النتائج':'परिणाम क्रम',
   'الترتيب الأصلي':'मूल क्रम',
   'PathID تصاعدي':'PathID आरोही क्रम',
   'PathID تنازلي':'PathID अवरोही क्रम',
   'حسب النوع':'प्रकार के अनुसार',
   'حسب الاسم':'नाम के अनुसार',
   'بحث وترتيب':'खोजें और क्रमबद्ध करें',
   'مسح البحث':'खोज साफ़ करें',
   'النوع':'प्रकार','الاسم':'नाम','الخيارات':'विकल्प',
   'لا توجد نتائج مطابقة.':'कोई मेल खाता परिणाम नहीं।',
   'إجراءات العناصر المحددة':'चयनित ऑब्जेक्ट के कार्य',
   'لم تحدد أي عنصر':'कोई ऑब्जेक्ट चयनित नहीं',
   'صيغة الاستبدال':'बदलने का प्रारूप',
   'ملف الاستبدال':'बदलने की फ़ाइल',
   'استبدال المحدد':'चयनित बदलें',
   'استخراج عنصر واحد':'एक ऑब्जेक्ट निर्यात करें',
   'استخراج مجموعة عناصر':'कई ऑब्जेक्ट निर्यात करें',
   'الاستبدال والتعديل':'बदलें और संपादित करें',
   'استبدال عنصر واحد':'एक ऑब्जेक्ट बदलें',
   'استبدال جماعي':'बैच बदलें',
   'الأدوات الخاصة':'विशेष टूल',
   'صنع اختراق جدران':'वॉल हैक निर्माता',
   'صنع هيدشوت في البطن':'बेली हेडशॉट निर्माता',
   'الحفظ والتنزيل':'सहेजें और डाउनलोड करें',
   'لوحة الألوان RGB':'RGB रंग पैलेट',
   'سجل العمليات والعناصر المستخرجة':'गतिविधि और निर्यात किए गए ऑब्जेक्ट',
   'محرر الكائنات':'ऑब्जेक्ट संपादक',
   'معلومات الكائن':'ऑब्जेक्ट जानकारी',
   'صيغة التحرير':'संपादन प्रारूप',
   'حفظ التعديلات':'परिवर्तन सहेजें',
   'نسخ المحتوى':'सामग्री कॉपी करें',
   'إلغاء':'रद्द करें',
   'العودة إلى لوحة التحكم':'डैशबोर्ड पर वापस जाएँ',
   'السابق':'पिछला','التالي':'अगला','إغلاق':'बंद करें',
   'حدد PathID واحدة على الأقل أولاً.':'पहले कम से कम एक PathID चुनें।',
   'جارٍ التنفيذ…':'प्रक्रिया जारी है…',
   'تحديد كل عناصر الصفحة':'इस पृष्ठ के सभी आइटम चुनें'
  },
  es:{
   'مرحباً بعودتك':'Bienvenido de nuevo',
   'كلمة المرور':'Contraseña',
   'أدخل كلمة المرور للمتابعة':'Introduce tu contraseña para continuar',
   'إظهار':'Mostrar','إخفاء':'Ocultar',
   'دخول إلى مساحة العمل':'Entrar al espacio de trabajo',
   'تسجيل الدخول':'Iniciar sesión',
   'تسجيل الخروج':'Cerrar sesión',
   'حالة المحرك':'Estado del motor',
   '● جاهز':'● Listo',
   'عدد الكائنات':'Número de objetos',
   'الملف المفتوح':'Archivo abierto',
   'مساحة العمل':'Espacio de trabajo',
   '١. رفع ملف Unity':'1. Subir archivo Unity',
   'اختر الملف':'Elegir archivo',
   'رفع الملف وقراءته':'Subir y leer archivo',
   '٢. مستكشف الكائنات':'2. Explorador de objetos',
   'كلمة البحث':'Buscar',
   'ترتيب النتائج':'Ordenar resultados',
   'الترتيب الأصلي':'Orden original',
   'PathID تصاعدي':'PathID ascendente',
   'PathID تنازلي':'PathID descendente',
   'حسب النوع':'Por tipo','حسب الاسم':'Por nombre',
   'بحث وترتيب':'Buscar y ordenar',
   'مسح البحث':'Borrar búsqueda',
   'النوع':'Tipo','الاسم':'Nombre','الخيارات':'Opciones',
   'لا توجد نتائج مطابقة.':'No hay resultados.',
   'إجراءات العناصر المحددة':'Acciones de objetos seleccionados',
   'لم تحدد أي عنصر':'No hay objetos seleccionados',
   'صيغة الاستبدال':'Formato de reemplazo',
   'ملف الاستبدال':'Archivo de reemplazo',
   'استبدال المحدد':'Reemplazar seleccionados',
   'استخراج عنصر واحد':'Exportar un objeto',
   'استخراج مجموعة عناصر':'Exportar varios objetos',
   'الاستبدال والتعديل':'Reemplazar y editar',
   'استبدال عنصر واحد':'Reemplazar un objeto',
   'استبدال جماعي':'Reemplazo por lotes',
   'الأدوات الخاصة':'Herramientas especiales',
   'صنع اختراق جدران':'Creador Wall Hack',
   'صنع هيدشوت في البطن':'Creador Headshot abdominal',
   'الحفظ والتنزيل':'Guardar y descargar',
   'لوحة الألوان RGB':'Paleta de colores RGB',
   'سجل العمليات والعناصر المستخرجة':'Actividad y objetos exportados',
   'محرر الكائنات':'Editor de objetos',
   'معلومات الكائن':'Información del objeto',
   'صيغة التحرير':'Formato de edición',
   'حفظ التعديلات':'Guardar cambios',
   'نسخ المحتوى':'Copiar contenido',
   'إلغاء':'Cancelar',
   'العودة إلى لوحة التحكم':'Volver al panel',
   'السابق':'Anterior','التالي':'Siguiente','إغلاق':'Cerrar',
   'حدد PathID واحدة على الأقل أولاً.':'Selecciona al menos un PathID primero.',
   'جارٍ التنفيذ…':'Procesando…',
   'تحديد كل عناصر الصفحة':'Seleccionar todos los elementos de esta página'
  },
  de:{
   'مرحباً بعودتك':'Willkommen zurück',
   'كلمة المرور':'Passwort',
   'أدخل كلمة المرور للمتابعة':'Passwort eingeben, um fortzufahren',
   'إظهار':'Anzeigen','إخفاء':'Ausblenden',
   'دخول إلى مساحة العمل':'Arbeitsbereich öffnen',
   'تسجيل الدخول':'Anmelden',
   'تسجيل الخروج':'Abmelden',
   'حالة المحرك':'Engine-Status',
   '● جاهز':'● Bereit',
   'عدد الكائنات':'Anzahl der Objekte',
   'الملف المفتوح':'Geöffnete Datei',
   'مساحة العمل':'Arbeitsbereich',
   '١. رفع ملف Unity':'1. Unity-Datei hochladen',
   'اختر الملف':'Datei auswählen',
   'رفع الملف وقراءته':'Datei hochladen und lesen',
   '٢. مستكشف الكائنات':'2. Objekt-Explorer',
   'كلمة البحث':'Suchbegriff',
   'ترتيب النتائج':'Ergebnisse sortieren',
   'الترتيب الأصلي':'Ursprüngliche Reihenfolge',
   'PathID تصاعدي':'PathID aufsteigend',
   'PathID تنازلي':'PathID absteigend',
   'حسب النوع':'Nach Typ','حسب الاسم':'Nach Name',
   'بحث وترتيب':'Suchen und sortieren',
   'مسح البحث':'Suche löschen',
   'النوع':'Typ','الاسم':'Name','الخيارات':'Optionen',
   'لا توجد نتائج مطابقة.':'Keine passenden Ergebnisse.',
   'إجراءات العناصر المحددة':'Aktionen für ausgewählte Objekte',
   'لم تحدد أي عنصر':'Keine Objekte ausgewählt',
   'صيغة الاستبدال':'Ersetzungsformat',
   'ملف الاستبدال':'Ersatzdatei',
   'استبدال المحدد':'Auswahl ersetzen',
   'استخراج عنصر واحد':'Ein Objekt exportieren',
   'استخراج مجموعة عناصر':'Mehrere Objekte exportieren',
   'الاستبدال والتعديل':'Ersetzen und bearbeiten',
   'استبدال عنصر واحد':'Ein Objekt ersetzen',
   'استبدال جماعي':'Stapelweises Ersetzen',
   'الأدوات الخاصة':'Spezialwerkzeuge',
   'صنع اختراق جدران':'Wall-Hack-Ersteller',
   'صنع هيدشوت في البطن':'Belly-Headshot-Ersteller',
   'الحفظ والتنزيل':'Speichern und herunterladen',
   'لوحة الألوان RGB':'RGB-Farbpalette',
   'سجل العمليات والعناصر المستخرجة':'Aktivität und exportierte Objekte',
   'محرر الكائنات':'Objekteditor',
   'معلومات الكائن':'Objektinformationen',
   'صيغة التحرير':'Bearbeitungsformat',
   'حفظ التعديلات':'Änderungen speichern',
   'نسخ المحتوى':'Inhalt kopieren',
   'إلغاء':'Abbrechen',
   'العودة إلى لوحة التحكم':'Zurück zum Dashboard',
   'السابق':'Zurück','التالي':'Weiter','إغلاق':'Schließen',
   'حدد PathID واحدة على الأقل أولاً.':'Wähle zuerst mindestens eine PathID aus.',
   'جارٍ التنفيذ…':'Wird verarbeitet…',
   'تحديد كل عناصر الصفحة':'Alle Elemente dieser Seite auswählen'
  }
 };

 const languages={
  ar:{dir:'rtl'},
  en:{dir:'ltr'},
  fr:{dir:'ltr'},
  hi:{dir:'ltr'},
  es:{dir:'ltr'},
  de:{dir:'ltr'}
 };

 const storageKey='chiko_uabe_language';

 function getPageTitle(lang){
  const titles={
   dashboard:{
    ar:'CHIKO UABE | مساحة العمل',
    en:'CHIKO UABE | Workspace',
    fr:'CHIKO UABE | Espace de travail',
    hi:'CHIKO UABE | वर्कस्पेस',
    es:'CHIKO UABE | Espacio de trabajo',
    de:'CHIKO UABE | Arbeitsbereich'
   },
   login:{
    ar:'CHIKO UABE | تسجيل الدخول',
    en:'CHIKO UABE | Secure Access',
    fr:'CHIKO UABE | Accès sécurisé',
    hi:'CHIKO UABE | सुरक्षित प्रवेश',
    es:'CHIKO UABE | Acceso seguro',
    de:'CHIKO UABE | Sicherer Zugang'
   },
   object:{
    ar:'CHIKO UABE | محرر الكائنات',
    en:'CHIKO UABE | Object Editor',
    fr:'CHIKO UABE | Éditeur d’objets',
    hi:'CHIKO UABE | ऑब्जेक्ट संपादक',
    es:'CHIKO UABE | Editor de objetos',
    de:'CHIKO UABE | Objekteditor'
   }
  };

  const page=document.body.classList.contains('login-page')
   ?'login'
   :document.body.classList.contains('object-page')
    ?'object'
    :'dashboard';

  return titles[page][lang]||titles[page].ar;
 }

 function applyLanguage(lang){
  if(!languages[lang])lang='ar';

  const dict=dictionaries[lang]||{};

  document.documentElement.lang=lang;
  document.documentElement.dir=languages[lang].dir;

  document.querySelectorAll('#languageSelect').forEach(s=>{
   s.value=lang;
  });

  const walker=document.createTreeWalker(
   document.body,
   NodeFilter.SHOW_TEXT
  );

  const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);

  nodes.forEach(node=>{
   if(node.parentElement?.closest('script,style,textarea,code,pre'))return;

   if(node.__chikoOriginal===undefined){
    node.__chikoOriginal=node.nodeValue;
   }

   const raw=node.__chikoOriginal;
   node.nodeValue=raw;

   const key=raw.trim();
   if(dict[key]){
    node.nodeValue=raw.replace(key,dict[key]);
   }
  });

  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>{
   ['placeholder','aria-label','title'].forEach(a=>{
    const original=el.getAttribute('data-chiko-original-'+a);

    if(original===null){
     const current=el.getAttribute(a);
     if(current!==null){
      el.setAttribute('data-chiko-original-'+a,current);
     }
    }

    const source=el.getAttribute('data-chiko-original-'+a);
    if(source!==null){
     el.setAttribute(a,dict[source]||source);
    }
   });
  });

  document.title=getPageTitle(lang);
  localStorage.setItem(storageKey,lang);
 }

 document.addEventListener('change',e=>{
  if(e.target?.id==='languageSelect'){
   applyLanguage(e.target.value);
  }
 });

 document.addEventListener('DOMContentLoaded',()=>{
  applyLanguage(localStorage.getItem(storageKey)||'ar');
 });

 window.CHIKO_SET_LANGUAGE=applyLanguage;
 applyLanguage(localStorage.getItem(storageKey)||'ar');
})();

// PathID list show / hide.
(() => {
 const initPathListToggle=()=>{
  const button=document.getElementById('togglePathList');
  const panel=document.getElementById('pathListPanel');

  if(!button||!panel||button.dataset.toggleReady)return;

  button.dataset.toggleReady='true';

  const labels={
   ar:['إخفاء القائمة','إظهار القائمة'],
   en:['Hide list','Show list'],
   fr:['Masquer la liste','Afficher la liste'],
   es:['Ocultar lista','Mostrar lista'],
   de:['Liste ausblenden','Liste anzeigen'],
   hi:['सूची छिपाएँ','सूची दिखाएँ']
  };

  const textElement=document.getElementById('pathToggleText');

  function updateButton(){
   const lang=localStorage.getItem('chiko_uabe_language')||'ar';
   const words=labels[lang]||labels.ar;
   const hidden=panel.hidden;

   // Update only the text, preserving the icon.
   if(textElement){
    textElement.textContent=words[hidden?1:0];
   }else{
    button.textContent=words[hidden?1:0];
   }

   button.setAttribute('aria-expanded',String(!hidden));
   button.setAttribute('aria-controls','pathListPanel');
  }

  button.addEventListener('click',()=>{
   panel.hidden=!panel.hidden;
   updateButton();
  });

  updateButton();

  const previousLanguageHandler=window.CHIKO_SET_LANGUAGE;

  if(typeof previousLanguageHandler==='function'){
   window.CHIKO_SET_LANGUAGE=function(lang){
    previousLanguageHandler(lang);
    updateButton();
   };
  }

  document.addEventListener('change',event=>{
   if(event.target?.id==='languageSelect'){
    updateButton();
   }
  });
 };

 if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',initPathListToggle);
 }else{
  initPathListToggle();
 }
})();

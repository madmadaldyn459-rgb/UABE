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
function togglePassword(){const p=document.getElementById('password');const b=document.getElementById('togglePass');if(!p)return;p.type=p.type==='password'?'text':'password';b.textContent=p.type==='password'?'إظهار':'إخفاء';}
document.addEventListener('submit',e=>{const b=e.target.querySelector('button[type=submit],button:not([type])');if(b&&!b.dataset.noLoading){b.dataset.original=b.innerHTML;b.innerHTML='جارٍ التنفيذ…';b.disabled=true;}});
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
 function update(){const ids=checks.filter(c=>c.checked).map(c=>c.value);if(hidden)hidden.value=ids.join(',');if(exportHidden)exportHidden.value=ids.join(',');if(count)count.textContent=ids.length?`تم تحديد ${ids.length} عنصر`:'لم تحدد أي عنصر';if(all){all.checked=checks.length>0&&ids.length===checks.length;all.indeterminate=ids.length>0&&ids.length<checks.length;}}
 all?.addEventListener('change',()=>{checks.forEach(c=>c.checked=all.checked);update();});checks.forEach(c=>c.addEventListener('change',update));
 ['selectedReplaceForm','selectedExportForm'].forEach(id=>document.getElementById(id)?.addEventListener('submit',e=>{update();const field=e.target.querySelector('input[name=path_ids]');if(!field?.value){e.preventDefault();alert('حدد PathID واحدة على الأقل أولاً.');}}));update();
});

(() => {
 "use strict";
 const $=id=>document.getElementById(id);
 const rows=$("hexRows");
 if(!rows)return;
 const state={offset:0,size:0,bytes:new Map(),original:new Map(),selected:null,nibble:0,undo:[],clipboard:[],searchHits:[],searchIndex:0,loading:false};
 const PAGE=256;
 const tr=(ar,en)=>((localStorage.getItem("chiko_uabe_language")||"ar")==="en"?en:ar);
 const status=(ar,en)=>{$("hexStatus").textContent=tr(ar,en);};
 const hex=n=>n.toString(16).padStart(2,"0").toUpperCase();
 const formatOffset=n=>n.toString(16).padStart(16,"0");
 const dirty=()=>state.bytes.size>0;
 function getByte(offset){return state.bytes.has(offset)?state.bytes.get(offset):state.original.get(offset);}
 function setStatus(){status(dirty()?`توجد ${state.bytes.size} تعديلات غير محفوظة`:`جاهز · ${state.size.toLocaleString()} بايت`,dirty()?`${state.bytes.size} unsaved byte changes`:`Ready · ${state.size.toLocaleString()} bytes`);$("hexUndo").disabled=!state.undo.length;}
 async function load(offset){
  offset=Math.max(0,Math.min(Math.floor(offset/PAGE)*PAGE,Math.max(0,state.size-1)));
  state.loading=true;rows.innerHTML=`<div class="hex-loading">${tr("جارٍ تحميل البيانات…","Loading data…")}</div>`;
  try{
   const response=await fetch(`/hex-data?offset=${offset}&length=${PAGE}`,{credentials:"same-origin"});
   if(!response.ok)throw new Error("تعذر قراءة الملف");
   const data=await response.json();state.offset=data.offset;state.size=data.size;
   const raw=data.data.match(/../g)||[];
   state.original.clear();
   raw.forEach((v,i)=>state.original.set(state.offset+i,parseInt(v,16)));
   $("hexSize").textContent=`${state.size.toLocaleString()} bytes`;
   $("hexOffset").value=state.offset.toString(16);
   render();setStatus();
  }catch(e){rows.innerHTML=`<div class="hex-loading">${e.message}</div>`;}
  finally{state.loading=false;}
 }
 function render(){
  const frag=document.createDocumentFragment();
  const count=state.original.size;
  for(let start=0;start<count;start+=16){
   const line=state.offset+start, row=document.createElement("div");row.className="hex-row";
   const off=document.createElement("span");off.className="hex-address";off.textContent=formatOffset(line);row.appendChild(off);
   const bytes=document.createElement("div");bytes.className="hex-byte-grid";
   let ascii="";
   for(let i=0;i<16&&start+i<count;i++){
    const pos=line+i,val=getByte(pos),cell=document.createElement("button");
    cell.type="button";cell.className="hex-byte"+(state.selected===pos?" selected":"")+(state.bytes.has(pos)?" modified":"");
    cell.textContent=hex(val);cell.dataset.offset=pos;cell.setAttribute("aria-label",`Offset ${pos}, ${hex(val)}`);
    cell.addEventListener("click",()=>select(pos));bytes.appendChild(cell);
    ascii+=val>=32&&val<=126?String.fromCharCode(val):".";
   }
   const asciiEl=document.createElement("div");asciiEl.className="hex-ascii";asciiEl.textContent=ascii;
   row.append(bytes,asciiEl);frag.appendChild(row);
  }
  rows.replaceChildren(frag);
  $("hexPageInfo").textContent=`${state.offset.toString(16).toUpperCase()} – ${(state.offset+count).toString(16).toUpperCase()}`;
  updateSelection();
 }
 function select(pos){
  state.selected=pos;state.nibble=0;
  rows.querySelectorAll(".hex-byte.selected").forEach(el=>el.classList.remove("selected"));
  const cell=rows.querySelector(`[data-offset="${pos}"]`);cell?.classList.add("selected");
  updateSelection();rows.focus();
 }
 function updateSelection(){
  $("hexSelection").textContent=state.selected===null?tr("لم يتم تحديد بايت","No byte selected"):`Offset 0x${formatOffset(state.selected)} · ${hex(getByte(state.selected)??0)}`;
 }
 function editNibble(char){
  if(state.selected===null||!/^[0-9a-f]$/i.test(char))return;
  const pos=state.selected,old=getByte(pos);if(old===undefined)return;
  state.undo.push({offset:pos,had:state.bytes.has(pos),value:state.bytes.get(pos)});
  const digit=parseInt(char,16),value=state.nibble===0?((digit<<4)|(old&15)):((old&240)|digit);
  state.bytes.set(pos,value);state.nibble=state.nibble===0?1:0;
  if(state.nibble===0)state.selected=Math.min(pos+1,state.offset+state.original.size-1);
  render();setStatus();
 }
 document.addEventListener("keydown",e=>{
  if(e.target.matches("input,select,textarea")||$("hexSearchDialog").open)return;
  if(/^[0-9a-f]$/i.test(e.key)){e.preventDefault();editNibble(e.key);}
  else if(e.key==="ArrowRight"&&state.selected!==null){e.preventDefault();select(Math.min(state.size-1,state.selected+1));}
  else if(e.key==="ArrowLeft"&&state.selected!==null){e.preventDefault();select(Math.max(0,state.selected-1));}
 });
 $("hexPrev").addEventListener("click",()=>load(Math.max(0,state.offset-PAGE)));
 $("hexNext").addEventListener("click",()=>load(Math.min(state.size-1,state.offset+PAGE)));
 $("hexGo").addEventListener("click",()=>{let v=$("hexOffset").value.trim();let n=/^0x/i.test(v)?parseInt(v,16):parseInt(v,16);if(Number.isFinite(n))load(Math.max(0,Math.min(state.size-1,n)));});
 $("hexOffset").addEventListener("keydown",e=>{if(e.key==="Enter")$("hexGo").click();});
 $("hexUndo").addEventListener("click",()=>{
  const item=state.undo.pop();if(!item)return;
  if(item.had)state.bytes.set(item.offset,item.value);else state.bytes.delete(item.offset);
  render();setStatus();
 });
 $("hexCopy").addEventListener("click",async()=>{
  if(state.selected===null)return;
  const vals=[];for(let i=0;i<16&&state.selected+i<state.size;i++){const v=getByte(state.selected+i);if(v===undefined)break;vals.push(v);}
  const text=vals.map(hex).join(" ");
  try{await navigator.clipboard.writeText(text);status("تم نسخ البيانات","Bytes copied");}catch(e){status("تعذر النسخ","Copy unavailable");}
 });
 $("hexPaste").addEventListener("click",async()=>{
  if(state.selected===null)return;
  try{
   const text=await navigator.clipboard.readText(),parts=text.trim().split(/[\s,]+/);
   if(!parts.length||parts.some(x=>!/^[0-9a-f]{2}$/i.test(x)))throw new Error();
   parts.forEach((p,i)=>{const pos=state.selected+i;if(pos<state.size){state.undo.push({offset:pos,had:state.bytes.has(pos),value:state.bytes.get(pos)});state.bytes.set(pos,parseInt(p,16));}});
   render();setStatus();
  }catch(e){status("تعذر اللصق: انسخ بايتات HEX أولاً","Paste failed: copy HEX bytes first");}
 });
 $("hexSave").addEventListener("click",async()=>{
  if(!dirty()){status("لا توجد تعديلات لحفظها","No changes to save");return;}
  if(!confirm(tr("سيتم إنشاء نسخة جديدة من الملف بالتعديلات. متابعة؟","A new file copy will be created with these changes. Continue?")))return;
  const patches=Array.from(state.bytes.entries()).sort((a,b)=>a[0]-b[0]).map(([offset,value])=>({offset,hex:hex(value)}));
  const body=new URLSearchParams();body.set("csrf",$("hexSaveForm").elements.csrf.value);body.set("patches",JSON.stringify(patches));
  $("hexSave").disabled=true;status("جارٍ حفظ التعديلات…","Saving changes…");
  try{
   const res=await fetch("/hex-save",{method:"POST",body,credentials:"same-origin"}),data=await res.json();
   if(!res.ok||!data.ok)throw new Error(data.error||"Save failed");
   state.bytes.clear();state.original.clear();state.undo=[];
   $("hexFilename").textContent=data.filename;
   await load(state.offset);status("تم الحفظ في نسخة جديدة","Saved as a new copy");
  }catch(e){alert(e.message);setStatus();}
  finally{$("hexSave").disabled=false;}
 });
 $("hexOpenSearch").addEventListener("click",()=>{$("hexSearchDialog").showModal();$("hexSearchValue").focus();});
 $("hexFind").addEventListener("click",async()=>{
  const params=new URLSearchParams({mode:$("hexSearchMode").value,q:$("hexSearchValue").value,width:$("hexSearchWidth").value,endian:$("hexEndian").value});
  $("hexSearchResults").textContent=tr("جارٍ البحث في الملف…","Searching file…");
  try{
   const res=await fetch("/hex-search?"+params,{credentials:"same-origin"}),data=await res.json();
   if(!res.ok||!data.ok)throw new Error(data.error||"Search failed");
   state.searchHits=data.matches;state.searchIndex=0;
   if(!data.matches.length){$("hexSearchResults").textContent=tr("لم يتم العثور على نتائج.","No matches found.");return;}
   const msg=document.createElement("p");msg.textContent=tr(`تم العثور على ${data.count} نتيجة` ,`${data.count} match(es) found`)+(data.truncated?" · 500+":"");
   const list=document.createElement("div");list.className="hex-hit-list";
   data.matches.slice(0,100).forEach((offset,i)=>{const b=document.createElement("button");b.type="button";b.className="btn secondary small";b.textContent=`0x${formatOffset(offset)}`;b.addEventListener("click",()=>{state.searchIndex=i;$("hexSearchDialog").close();load(offset).then(()=>select(offset));});list.appendChild(b);});
   $("hexSearchResults").replaceChildren(msg,list);
  }catch(e){$("hexSearchResults").textContent=e.message;}
 });
 $("hexSearchMode").addEventListener("change",()=>{
  const mode=$("hexSearchMode").value;
  $("hexSearchWidth").disabled=!(mode==="dec"||mode==="oct");
  $("hexEndian").disabled=!(mode==="dec"||mode==="oct"||mode==="float"||mode==="double");
  $("hexSearchValue").placeholder=mode==="string"?"bone":mode==="hex"||mode==="hex_constant"?"4D 5A 90":mode==="float"?"1.0":"القيمة";
 });
 $("hexSearchMode").dispatchEvent(new Event("change"));
 load(0);
})();
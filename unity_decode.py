"""قارئ احتياطي لملفات بلا typetree (ترتيب Unity 2022.2+، little-endian).
يرجع None إذا لم تتطابق البنية مع حجم العنصر بالضبط."""
import struct, math

class _R:
    def __init__(s,d): s.d,s.i=d,0
    def u(s,f):
        v=struct.unpack_from('<'+f,s.d,s.i); s.i+=struct.calcsize('<'+f)
        return v[0] if len(v)==1 else list(v)
    def align(s): s.i=(s.i+3)&~3
    def ptr(s): return {'m_FileID':s.u('i'),'m_PathID':s.u('q')}
    def vec(s,k): return dict(zip('xyzw',s.u(f'{k}f')))
    def count(s):
        n=s.u('i')
        if not 0<=n<=len(s.d): raise ValueError
        return n
    def string(s):
        n=s.count(); v=s.d[s.i:s.i+n].decode('utf-8','surrogateescape'); s.i+=n; s.align(); return v

def _custom(r):
    """حقول السكربت: أسماؤها غير موجودة في الملف، فتسمى حسب موضعها."""
    out={}; d=r.d
    while r.i+4<=len(d):
        key=f'field_{r.i:03d}'
        n=struct.unpack_from('<i',d,r.i)[0]
        s=d[r.i+4:r.i+4+n] if 3<=n<=200 else b''
        if len(s)==n and s and all(32<=c<127 for c in s):
            out[key]=r.string(); continue
        i=r.u('i'); f=struct.unpack('<f',struct.pack('<i',i))[0]
        out[key]=f if abs(i)>100000 and math.isfinite(f) and 1e-6<abs(f)<1e7 else i
    return out

def decode(type_name,data):
    r=_R(data)
    try:
        if type_name=='GameObject':
            o={'m_Component':[r.ptr() for _ in range(r.count())],'m_Layer':r.u('I'),
               'm_Name':r.string(),'m_Tag':r.u('H'),'m_IsActive':bool(r.u('B'))}
        elif type_name=='Transform':
            o={'m_GameObject':r.ptr(),'m_LocalRotation':r.vec(4),'m_LocalPosition':r.vec(3),
               'm_LocalScale':r.vec(3),'m_Children':[r.ptr() for _ in range(r.count())],'m_Father':r.ptr()}
        elif type_name=='CapsuleCollider':
            if len(data)!=68: return None
            o={'m_GameObject':r.ptr(),'m_Material':r.ptr(),'m_IncludeLayers':r.u('I'),
               'm_ExcludeLayers':r.u('I'),'m_LayerOverridePriority':r.u('i'),
               'm_IsTrigger':bool(r.u('B')),'m_ProvidesContacts':bool(r.u('B'))}
            r.align()
            o['m_Enabled']=bool(r.u('B')); r.align()
            o.update(m_Radius=r.u('f'),m_Height=r.u('f'),m_Direction=r.u('i'),m_Center=r.vec(3))
        elif type_name=='MonoBehaviour':
            o={'m_GameObject':r.ptr(),'m_Enabled':bool(r.u('B'))}; r.align()
            o['m_Script']=r.ptr(); o['m_Name']=r.string(); o['fields']=_custom(r)
        elif type_name=='TextAsset':
            o={'m_Name':r.string(),'m_Script':r.string()}
        else:
            return None
    except (ValueError,struct.error):
        return None
    return o if r.i==len(data) else None

def _align(b): b.extend(bytes(-len(b)%4))
def _ptr(b,v): b+=struct.pack('<iq',v['m_FileID'],v['m_PathID'])
def _str(b,v):
    x=v.encode('utf-8','surrogateescape'); b+=struct.pack('<i',len(x))+x; _align(b)
def _vec(b,v,k): b+=struct.pack(f'<{k}f',*[v[c] for c in 'xyzw'[:k]])

def encode(type_name,o,orig):
    """يبني بايتات العنصر. orig = القيم الأصلية، وتحدد نوع كل حقل في السكربت."""
    b=bytearray()
    def put(f,*v): b.extend(struct.pack('<'+f,*v))
    if type_name=='GameObject':
        put('i',len(o['m_Component']))
        for c in o['m_Component']: _ptr(b,c)
        put('I',o['m_Layer']); _str(b,o['m_Name']); put('H',o['m_Tag']); put('B',o['m_IsActive'])
    elif type_name=='Transform':
        _ptr(b,o['m_GameObject']); _vec(b,o['m_LocalRotation'],4); _vec(b,o['m_LocalPosition'],3); _vec(b,o['m_LocalScale'],3)
        put('i',len(o['m_Children']))
        for c in o['m_Children']: _ptr(b,c)
        _ptr(b,o['m_Father'])
    elif type_name=='CapsuleCollider':
        _ptr(b,o['m_GameObject']); _ptr(b,o['m_Material'])
        put('IIi',o['m_IncludeLayers'],o['m_ExcludeLayers'],o['m_LayerOverridePriority'])
        put('BB',o['m_IsTrigger'],o['m_ProvidesContacts']); _align(b)
        put('B',o['m_Enabled']); _align(b)
        put('ffi',o['m_Radius'],o['m_Height'],o['m_Direction']); _vec(b,o['m_Center'],3)
    elif type_name=='MonoBehaviour':
        _ptr(b,o['m_GameObject']); put('B',o['m_Enabled']); _align(b)
        _ptr(b,o['m_Script']); _str(b,o['m_Name'])
        if set(o['fields'])!=set(orig['fields']): raise ValueError('لا تضف أو تحذف حقول السكربت.')
        for key,old in orig['fields'].items():
            v=o['fields'][key]
            if isinstance(old,str): _str(b,v)
            elif isinstance(old,float) or (old==0 and isinstance(v,float)): put('f',v)
            elif isinstance(v,int): put('i',v)
            else: raise ValueError(f'{key} عدد صحيح ولا يقبل {v!r}')
    elif type_name=='TextAsset':
        _str(b,o['m_Name']); _str(b,o['m_Script'])
    else:
        raise ValueError('نوع غير مدعوم للاستبدال: '+type_name)
    return bytes(b)

NAMES={1:'GameObject',4:'Transform',49:'TextAsset',114:'MonoBehaviour',136:'CapsuleCollider'}

def table(d):
    """جدول العناصر لملف serialized v22 بلا typetree."""
    if len(d)<64 or struct.unpack_from('>I',d,8)[0]!=22 or d[16]!=0:
        raise ValueError('الاستبدال المباشر يدعم ملفات Unity من الصيغة 22 فقط (وليس bundle أو OBB).')
    base=struct.unpack_from('>q',d,32)[0]
    r=_R(d); r.i=d.index(b'\0',48)+1
    r.u('i')
    if r.u('B'): raise ValueError('الملف يحتوي typetree، استعمل الاستبدال العادي.')
    types=[]
    for _ in range(r.count()):
        c=r.u('i'); r.u('B'); r.u('h'); r.i+=32 if c==114 else 16; types.append(c)
    objs={}
    for _ in range(r.count()):
        r.align(); pid=r.u('q'); at=r.i; start=r.u('q'); size=r.u('I'); t=r.u('i')
        objs[pid]={'entry':at,'start':base+start,'size':size,'type':NAMES.get(types[t],str(types[t]))}
    return base,objs

def replace(d,pid,new):
    """يرجع ملفا جديدا بعد استبدال عنصر واحد."""
    base,objs=table(d)
    if pid not in objs: raise ValueError(f'PathID {pid} غير موجود.')
    x=objs[pid]; old=d[x['start']:x['start']+x['size']]
    orig=decode(x['type'],old)
    if orig is None or encode(x['type'],orig,orig)!=old:
        raise ValueError(f'PathID {pid}: لا يمكن استبدال هذا النوع بأمان.')
    new={k:v for k,v in new.items() if not k.startswith('__')}
    blob=encode(x['type'],new,orig)
    later=[o['start'] for o in objs.values() if o['start']>x['start']]
    end=min(later) if later else x['start']+x['size']
    region=end-x['start']
    # نزيح ما بعده بمضاعفات 16 للحفاظ على المحاذاة
    new_region=region+(-(-(len(blob)-region)//16))*16 if len(blob)>region else region
    if not later: new_region=len(blob)
    delta=new_region-region
    out=bytearray(d[:x['start']]+blob+bytes(new_region-len(blob))+d[end:])
    struct.pack_into('<I',out,x['entry']+8,len(blob))
    if delta:
        for o in objs.values():
            if o['start']>x['start']:
                struct.pack_into('<q',out,o['entry'],o['start']-base+delta)
    struct.pack_into('>q',out,24,len(out))
    return bytes(out)

def delete(d,pids):
    """يحذف عناصر من الملف وينظف المراجع إليها. يرجع (الملف الجديد, مجموعة المحذوف)."""
    base,objs=table(d)
    missing=set(pids)-set(objs)
    if missing: raise ValueError(f'PathID غير موجود: {sorted(missing)}')
    dec={p:decode(o['type'],d[o['start']:o['start']+o['size']]) for p,o in objs.items()}
    gone=set(pids)
    local=lambda ref: ref['m_PathID'] if ref['m_FileID']==0 else None
    # حذف GameObject أو Transform يشمل الكائن ومكوناته وأبناءه
    while True:
        before=len(gone)
        for p in list(gone):
            t,v=objs[p]['type'],dec[p]
            if v is None: continue
            if t=='Transform':
                gone.add(local(v['m_GameObject']))
                gone.update(local(c) for c in v['m_Children'])
            elif t=='GameObject':
                gone.update(local(c) for c in v['m_Component'])
        gone&=set(objs)
        if len(gone)==before: break
    if len(gone)==len(objs): raise ValueError('لا يمكن حذف كل العناصر.')
    null={'m_FileID':0,'m_PathID':0}
    dead=lambda r: local(r) in gone
    blobs={}
    for p,o in objs.items():
        if p in gone: continue
        v=dec[p]; t=o['type']; old=d[o['start']:o['start']+o['size']]
        if v is None or encode(t,v,v)!=old:
            # نوع غير مدعوم: ننسخه كما هو، ونرفض إن وجدنا فيه مرجعا لمحذوف
            used=[g for g in gone if struct.pack('<iq',0,g) in old]
            if used: raise ValueError(f'PathID {p} (النوع {t}) يشير إلى {used[:5]}، احذفه معها أو لا تحذفها.')
            blobs[p]=old; continue
        new=dict(v)
        for key,val in v.items():
            if key in ('m_Component','m_Children'): new[key]=[r for r in val if not dead(r)]
            elif isinstance(val,dict) and 'm_PathID' in val and dead(val): new[key]=null
        blobs[p]=encode(t,new,v)
    out=bytearray(d[:base]); body=bytearray()
    first=min(o['entry'] for o in objs.values())-8
    end_table=max(o['entry'] for o in objs.values())+16
    entries=bytearray()
    step=math.gcd(16,*[o['start']-base for o in objs.values()])   # محاذاة الملف الأصلي
    for p,o in sorted(objs.items(),key=lambda kv:kv[1]['entry']):
        if p in gone: continue
        body.extend(bytes(-len(body)%step))
        e=bytearray(d[o['entry']-8:o['entry']+16])
        struct.pack_into('<qI',e,8,len(body),len(blobs[p]))
        entries+=e; body+=blobs[p]
    meta_end=48+struct.unpack_from('>I',d,20)[0]
    meta=d[48:first-4]+struct.pack('<i',len(objs)-len(gone))+entries+d[end_table:meta_end]
    out[48:base]=meta+bytes(base-48-len(meta))   # مكان البيانات لا يتغير
    out+=body
    struct.pack_into('>I',out,20,len(meta))
    struct.pack_into('>q',out,24,len(out))
    return bytes(out),gone

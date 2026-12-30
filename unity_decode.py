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
        out[key]=round(f,6) if abs(i)>100000 and math.isfinite(f) and 1e-6<abs(f)<1e7 else i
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
        else:
            return None
    except (ValueError,struct.error):
        return None
    return o if r.i==len(data) else None

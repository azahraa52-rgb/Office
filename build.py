# يبني index.html من ملفات src. التشغيل: npm ci && npm run build
import os,re
s=open('src/page.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search".*?>\n','<meta name="robots" content="noindex">\n',s,count=1)
r('</style></head><body>\n','''#lg{min-height:100vh;background:var(--sun);display:grid;place-items:center;padding:16px}#lg>div{width:min(420px,100%);background:var(--bg);border-radius:14px;padding:24px;display:grid;gap:14px}#lf{display:grid;gap:14px}
#net{position:sticky;top:0;z-index:8;background:#8f1d0a;color:#fff;padding:10px 16px;text-align:center}
</style></head><body>
<p id="net" role="status" hidden></p>
<div id="lg" hidden><div><h1>حسابات مكتب اعمار</h1><form id="lf" novalidate><label>الإيميل<input id="l-em" type="email" dir="ltr" autocomplete="username"></label><label>كلمة السر<input id="l-pw" type="password" dir="ltr" autocomplete="current-password"></label><button class="pri" id="l-ok">دخول</button><button type="button" id="l-fg">نسيت كلمة السر</button></form><p id="lg-m" class="bad" role="alert"></p></div></div>
<div id="app" hidden>
''')
r('<dialog id="de"','</div>\n<dialog id="de"')
r('<button class="pri" id="add" disabled>إضافة حركة</button>','<div class="row"><button class="pri" id="add" disabled>إضافة حركة</button><button id="out" hidden style="background:none;border-color:#17150f">خروج</button></div>')
r('لازم تكون صلاحيتك Editor حتى تسجل.','راجع البيانات وجرب مرة ثانية.')
r("const errT=x=>","const errT=x=>x?.code==='permission-denied'?'ما انحفظ. يا حسابك ما عنده صلاحية، يا شريك ثاني عدّل نفس الشي قبلك. حدّث الصفحة وجرب.':")
r('سجّل دخول بحساب Claude وافتح الصفحة من جديد.','افتح الصفحة من جديد.')
r("const bad=()=>{","const bad=x=>{"); r("msg('انقطع الاتصال بالحسابات. افتح الصفحة من جديد.')","msg(x?.code==='permission-denied'?'حسابك ما عنده صلاحية يشوف الحسابات.':'انقطع الاتصال بالحسابات. افتح الصفحة من جديد.')")
a=s.index(" const slow=setTimeout");b=s.index(" db=await window.claude");slow=s[a:b];s=s[:a]+s[b:]
r("if(!db){clearTimeout(slow);","if(!db){")
r(" const live=k=>",slow+" const live=k=>")
r('<script>{\nconst $=','<script src="config.js"></script><script src="firebase.js"></script>\n<script>{\nconst $=')
os.makedirs('build',exist_ok=True)
open('build/index.html','w').write(s)

t='<script src="config.js"></script><script src="firebase.js"></script>'
assert s.count(t)==1
e=lambda f:'<script>'+open(f).read().replace('</script','<\\/script').replace('<!--','<\\!--')+'</script>'
open('index.html','w').write(s.replace(t,e('src/config.js')+'\n'+e('build/firebase.js')))

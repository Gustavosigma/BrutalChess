#!/usr/bin/env python3
"""dev/index.full.html (fonte única, inline) -> index.html + app.js (script externo com cache de código do V8)."""
import re,hashlib,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=open(os.path.join(R,'dev/index.full.html')).read()
ms=list(re.finditer(r'<script>(.*?)</script>',s,re.S));m=max(ms,key=lambda x:len(x.group(1)))
js=m.group(1)
assert len(js)>500000
h=hashlib.md5(js.encode()).hexdigest()[:8]
open(os.path.join(R,'app.js'),'w').write(js)
out=s[:m.start()]+f'<script src="app.js?v={h}"></script>'+s[m.end():]
open(os.path.join(R,'index.html'),'w').write(out)
print('ok',len(out),len(js),h)

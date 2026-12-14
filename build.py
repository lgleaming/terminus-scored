# Classroom edition, 2026-12-14, GPL v2. Run from this directory with Python 3.
from pathlib import Path as P
import re,html,base64,json
root=P('source')
def read(f):return (root/f).read_text()
def tag(s):return '<script>\n'+s.replace('</script','<\\/script')+'\n</script>'
pics={p.name:'data:image/gif;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (root/'static/img').glob('*.gif')}
doc=read('index.html').replace('<html','<!-- Modified 2026-12-14. Independent Terminus scored edition for Leslie Leaming. GNU GPL v2. See About and licenses. -->\n<html',1)
doc=re.sub(r'<!--\s*(?:// )?<script.*?-->','',doc)
doc=doc.replace('<!-- Scripts -->',tag('const art='+json.dumps(pics)+';\nfunction picture(name){return art[name]||art["none.gif"]}')+tag(read('tracker.js')))
doc=re.sub(r'<script type="text/javascript" src="./(.*?)"\s*></script>',lambda m:tag(read(m[1])),doc)
doc=re.sub(r'<link href="./(.*?)" rel="stylesheet"/>',lambda m:'<style>'+read(m[1])+'</style>',doc)
licenses=''.join('<details><summary>'+n+'</summary><pre>'+html.escape(P(n).read_text())+'</pre></details>' for n in ['NOTICE.txt','LICENSE.md','LGPL-3','GPL-3'])
doc=doc.replace('</head>','<style>'+read('panel.css')+'</style></head>').replace('</body>',read('panel.html').replace('LICENSETEXT',licenses)+'</body>')
P('index.html').write_text(doc)

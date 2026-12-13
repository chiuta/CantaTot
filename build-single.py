import re,sys
import os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src')+'/'
html=open(root+'index.html',encoding='utf-8').read()
def js(p): return open(root+p,encoding='utf-8').read().replace('</script','<\\/script')
html=html.replace('<link rel="stylesheet" href="css/app.css">','<style>\n'+open(root+'css/app.css',encoding='utf-8').read()+'\n</style>')
def rep(m): return '<script>\n'+js(m.group(1))+'\n</script>'
html,n=re.subn(r'<script src="(js/[^"]+)"></script>',rep,html)
html=html.replace('Școala de instrumente','CantaTot')
open(sys.argv[1] if len(sys.argv)>1 else 'index.html','w',encoding='utf-8').write(html)
print(n,len(html))

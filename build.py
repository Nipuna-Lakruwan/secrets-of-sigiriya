"""Packs the game into one page: python build.py -> single/index.html"""
import os
h=open('index.html',encoding='utf8').read(); out=''
for f in ['engine','sculpt','people','world','story','sound','game']:
    s=open(f+'.js',encoding='utf8').read(); assert '</script' not in s.lower() and '<!--' not in s
    out+=f'<script type="text/plain" data-file="{f}.js">\n{s}\n</script>\n'
i=h.rindex('<script>'); os.makedirs('single',exist_ok=True)
open('single/index.html','w',encoding='utf8',newline='\n').write(h[:i]+out+h[i:])

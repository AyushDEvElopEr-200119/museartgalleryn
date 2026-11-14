import re,sys,html
s=open(sys.argv[1],errors='replace').read()
m=re.search(r'<body.*',s,flags=re.S); s=m.group(0) if m else s
t=re.sub(r'<(script|style|noscript|svg|template)\b.*?</\1>','',s,flags=re.S)
t=re.sub(r'<!--.*?-->','',t,flags=re.S)
t=re.sub(r'<(br|/p|/div|/h\d|/li|/tr|/a|/button|/span|/section|/label)[^>]*>','\n',t)
t=html.unescape(re.sub(r'<[^>]+>','',t))
lines=[re.sub(r'\s+',' ',l).strip() for l in t.split('\n')]
out=[]
for l in lines:
    if l and (not out or out[-1]!=l): out.append(l)
print('\n'.join(out))

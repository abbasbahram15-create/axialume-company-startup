"""Build a single offline view. All inputs live in this folder."""
import base64,json,gzip,html
from pathlib import Path
p=Path('ui')
def load(f):return (p/f).read_text(encoding='utf8')
d=json.loads(load('shapes.json'))
d['glyphs']=json.loads(load('outlines.json'))
d['licenses']='\n\n'.join(f.stem+'\n'+f.read_text(encoding='utf8') for f in sorted(Path('notices').glob('*.txt')))
app=load('app.js').replace('/*EXPORT*/',load('export.js')).replace('/*MOTION*/',load('motion.js'))
page=load('index.html').replace('/*STYLE*/',load('style.css').replace('WOFF',base64.b64encode((p/'ui.woff2').read_bytes()).decode())).replace('/*THREE*/',load('three.min.js')).replace('/*SHAPES*/',json.dumps(d,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')).replace('/*APP*/',app).replace('<!--ICON-->',load('brand.svg'))
assert len(page.encode('utf-16-le')) < 2097152
Path('studio.gz').write_bytes(gzip.compress(page.encode(),mtime=0))
print('View:',len(page),'characters')


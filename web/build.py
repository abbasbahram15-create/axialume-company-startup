"""Compile a local-first browser edition to the selected static Site checkout."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import sys,subprocess as sp,json,re,base64
base=Path(__file__).resolve().parent
ui=base.parent/'ui'
out=Path(sys.argv[1]).resolve()
assert out.name=='dist' and (out/'index.html').is_file()
def read(p):return p.read_text(encoding='utf8')
def b64(p):return base64.b64encode(p.read_bytes()).decode()
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
class Trace(BasePen):
 def __init__(self,g):
  super().__init__(g);self.lines=[]
 def _moveTo(self,p):self.lines.append([p])
 def _lineTo(self,p):self.lines[-1].append(p)
 def _curveToOne(self,a,b,c):
  x=self._getCurrentPoint()
  for i in range(1,10):
   t=i/9;u=1-t
   self._lineTo(tuple(u**3*v+3*t*u*u*w+3*t*t*u*y+t**3*z for v,w,y,z in zip(x,a,b,c)))
def letters(file):
 font=TTFont(file);g=font.getGlyphSet();shapes={}
 for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
  pen=Trace(g);g[font.getBestCmap()[ord(c)]].draw(pen)
  xs,ys=zip(*sum(pen.lines,[]))
  k=94/max(max(xs)-min(xs),max(ys)-min(ys))
  contours=[[[round(60+(x-(min(xs)+max(xs))/2)*k,2),round(60-(y-(min(ys)+max(ys))/2)*k,2)] for x,y in path] for path in pen.lines]
  def area(contour):return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(contour,contour[1:]+contour[:1])))
  contours.sort(key=area,reverse=True)
  # Each uppercase glyph uses a single outer contour in the chosen faces.
  shapes[c]=[contours]
 return shapes
D=json.loads(read(ui/'shapes.json'));D['glyphs']=json.loads(read(ui/'outlines.json'))
D['licenses']='\n\n'.join(read(base.parent/'notices'/n) for n in ['THREE-LICENSE.txt','OFL.txt'])
go=read(base.parent/'names.go')
def data(key):return re.findall(r'"([^"]+)"',go.split('var '+key+' = ',1)[1].split('\nvar ',1)[0].split('type Idea',1)[0])
info=data('fields');D['fields']=[dict(Title=a,Subtitle=b,Words=c) for a,b,c in zip(info[::3],info[1::3],info[2::3])]
D.update(tones=data('tones'),mods=data('companions'),tails=data('tails'))
styles={'Serif':'bodoni-moda bitter cinzel cormorant-garamond dm-serif-display fraunces playfair-display lora alfa-slab-one','Script':'caveat courgette great-vibes dancing-script pacifico lobster','Arabic':'amiri cairo changa noto-kufi-arabic tajawal vazirmatn','Geometric':'audiowide orbitron oxanium righteous rajdhani syne','Display':'anton archivo-black bungee bebas-neue oswald','Mono':'space-mono ibm-plex-mono'}
faces=[dict(title=x,style=y) for x,y in zip(['Space Grotesk','Georgia','Consolas','Arial'],['Sans','Serif','Mono','Sans'])]
D['letters']=[]
for p in sorted((base/'fonts').glob('*.woff2')):
 name=p.stem;title=name.replace('-',' ').title()
 group=next((k for k,v in styles.items() if name in v.split()),'Sans')
 faces.append(dict(title=title,style=group,data=b64(p)))
 D['licenses']+='\n\n'+title+'\n'+read(p.with_suffix('.txt'))
 if name in ['archivo-black','bitter','orbitron','playfair-display']:
  D['letters'].append(dict(title=title,shapes=letters(p)))
D['faces']=faces
page=read(ui/'index.html')
page=page.replace("connect-src 'none'","connect-src https://rdap.verisign.com").replace("script-src 'unsafe-inline'","script-src 'self' 'unsafe-inline'")
page=page.replace('<div class="brand">','<a href="./#logo-studio" class="brand" title="Back to Axialume Studio">').replace('Logo Studio</div>','Logo Studio</a>').replace('<!--ICON-->',read(ui/'brand.svg'))
page=page.replace('</header>','</header><div id="mobile" class="segment"><button id="goDesign" aria-pressed="true">Design</button><button id="goNames" aria-pressed="false">Find names</button></div>')
page=page[:page.index(' <section class="editor">')]+read(base/'editor.html')+'</main>'+read(base/'inspector.html')+'</div>\n'+page[page.index('<dialog'):]
page=page.replace('<div class="hint">','<div id="choice"><span id="markLabel"></span> · <span id="paletteLabel"></span></div><div class="hint">')
page=page.replace('Check name and trademark availability before use.','Free designs are non-exclusive. Check trademarks before use.')
css=read(ui/'style.css').replace('WOFF',b64(ui/'ui.woff2'))+read(base/'studio.css')
page=page.replace('/*STYLE*/',css)
source=read(ui/'app.js')
def splice(start,end,new):
 global source
 a=source.index(start);b=source.index(end,a+1);source=source[:a]+new+'\n'+source[b:]
splice("const paletteNames=","const valid=","const fonts=['Space,Arial,sans-serif','Georgia,serif','Consolas,monospace','Arial,sans-serif',...D.faces.slice(4).map((f,i)=>'Face'+(i+4)+',Arial,sans-serif')];")
source=source.replace("const valid=o=>o&&","const valid=o=>o&&checkOptions(o)&&").replace("'m','p','font'].every(k=>a[k]===b[k])","'m','p','font','space','casing','ink','custom'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]))")
source=source.replace("palette=()=>D.colors[p]","palette=()=>colorsFor(cur())")
splice('function symbol(','function emblem(','const symbol=symbolWeb;')
splice('function word(','function logo(','const word=customWord;')
source=source.replace('word(d,white)','word(d,white,mono)').replace('word(cur(),!light)','word(cur(),!light,mode===2)')
source=source.replace("function drawText(){","function drawText(){selectionUI();")
splice(" $('marks').innerHTML","press('themes',",'')
source=source.replace("else cur()[id==='marks'?'m':'p']=i;","else {cur()[id==='marks'?'m':'p']=i;if(id==='colors')delete cur().custom;}")
source=source.replace("on this PC","in this browser").replace('on this device','in this browser').replace('Axialume Logo Studio · 1.0.0','Axialume Logo Studio · Web').replace('Other scripts and typefaces use installed fonts.','Bundled typefaces are embedded for export. System fonts may vary by device.')
source=source.replace('async function boot(){','async function boot(){buildLibrary();')
source=source.replace("document.body.dataset.ready='yes'","document.body.dataset.ready='yes';document.fonts.ready.then(drawText)")
source=source.replace("Object.assign(cur(),{name:", "if(id==='font')delete cur().space; Object.assign(cur(),{name:")
motion=read(ui/'motion.js').replace('alpha:true,antialias:true','alpha:true,preserveDrawingBuffer:true,antialias:true')
a=motion.index('  const s=new S.Shape');b=motion.index('  const g=new S.ExtrudeGeometry',a)
motion=motion[:a]+"""  const s=new S.Shape();
  pathsOf(points).forEach((loop,i)=>{
   const target=i?new S.Path():s;
   loop.forEach(([x,y],j)=>target[j?'lineTo':'moveTo'](x-(m===1?62:60),60-y));target.closePath();
   if(i)s.holes.push(target)
  });
"""+motion[b:]
motion=motion.replace('bevelSize:1.0','bevelSize:categories[m]==="Monograms"?.32:.76')
exports=read(ui/'export.js').replace(" el.style.backgroundColor", " if(!solo)svg=withFonts(svg,cur());\n el.style.backgroundColor")
exports=exports.replace('Other fonts may vary by device.', 'System fonts may vary by device.').replace("const {svg,w,height,type}=previewFile();","await document.fonts.ready;const {svg,w,height,type}=previewFile();")
source=source.replace('/*MOTION*/',motion).replace('/*EXPORT*/',exports)
code='const D='+dump(D)+';\n'+read(base/'collection.js')+'\n'+read(base/'bridge.js')+'\n'+read(base/'tools.js')+'\n'+source
compiled=sp.run(['esbuild','--minify','--target=chrome105','--format=iife'],input=code.encode(),stdout=sp.PIPE,check=True).stdout.decode()
assert '</script' not in compiled.lower()
page=page.split('<script>')[0]+'<script>'+read(ui/'three.min.js')+'</script><script>'+compiled+'</script></body></html>'
(out/'logo-studio.html').write_text(page,encoding='utf8',newline='\n')
print('Faces',len(faces),'Monogram families',len(D['letters']),'Total bytes',len(page.encode()))


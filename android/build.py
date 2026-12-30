"""Build a universal unsigned APK from the shared studio and Android shell."""
from pathlib import Path
import os,re,gzip,subprocess as sp,shutil,json,zipfile
root=Path(__file__).resolve().parent.parent
os.chdir(root)
app=root/'android'
sdk=Path(os.environ['STUDIO_PLATFORM'])
bt=Path(os.environ['STUDIO_BUILD_TOOLS'])
out=app/'build'
if out.exists():shutil.rmtree(out)
for name in ['classes','assets','dex']: (out/name).mkdir(parents=True)
def run(*args):sp.run(list(map(str,args)),check=True)
s=Path('names.go').read_text(encoding='utf8')
def arr(name):
 return re.findall(r'"([^"]+)"',s.split('var '+name+' = ',1)[1].split('\nvar ',1)[0].split('type Idea',1)[0])
fields=arr('fields')
assert len(fields)==48
def strings(a):return '{'+','.join(json.dumps(x) for x in a)+'}'
catalog='package com.axialumestudio.logostudio;\nfinal class Catalog{\nstatic final String[][] FIELDS={'+','.join(strings(fields[i:i+3]) for i in range(0,48,3))+'};\n'
for k,v in [('TONES','tones'),('MODS','companions'),('TAILS','tails')]:catalog+='static final String[] '+k+'='+strings(arr(v))+';\n'
(out/'Catalog.java').write_text(catalog+'}',encoding='utf8')
def read(p):return Path(p).read_text(encoding='utf8')
(out/'assets/view.bin').write_bytes((root/'studio.gz').read_bytes())
run(bt/'aapt2.exe','compile','--dir',app/'res','-o',out/'res.zip')
run(bt/'aapt2.exe','link','-o',out/'base.apk','-I',sdk/'android.jar','--manifest',app/'AndroidManifest.xml','-A',out/'assets',out/'res.zip')
run('javac','-encoding','UTF-8','--release','8','-classpath',sdk/'android.jar','-d',out/'classes',*sorted((app/'src').glob('*.java')),out/'Catalog.java')
run('jar','cf',out/'classes.jar','-C',out/'classes','.')
run('java','-cp',bt/'lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','26','--lib',sdk/'android.jar','--output',out/'dex',out/'classes.jar')
with zipfile.ZipFile(out/'base.apk','a') as zip:zip.write(out/'dex/classes.dex','classes.dex')
run(bt/'zipalign.exe','-p','-f','4',out/'base.apk',out/'aligned.apk')


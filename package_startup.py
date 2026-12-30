"""Package a checked-out Company Startup static site for both local webviews."""
from pathlib import Path
import gzip,sys,re
root=Path(__file__).resolve().parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'startup/.sites-checkout/dist'
def read(name):return (src/name).read_text(encoding='utf-8-sig')
s=read('logo-studio.html')
a=s.index('async function i3()')
b=s.index('function x(e)',a)
s=s[:a]+"""async function i3(){const e=await window.studioStart();return {state:e.state,fields:A.fields,tones:A.tones}}
async function r3(e){return window.studioSave(e)}
async function s3(e,n,t){return window.studioExport(e,n,t)}
"""+s[b:]
s=s.replace('href="./#logo-studio"','href="#names" onclick="event.preventDefault();document.querySelector(\'[data-tool=names]\').click()"').replace('Back to Axialume Studio','Names and domains')
s=s.replace('<link rel="stylesheet" href="startup.css">','<style>'+read('startup.css')+'</style>')
s=s.replace('<body>',"""<body><script>
if(window.NativeStudio){
 window.studioStart=async()=>JSON.parse(NativeStudio.start());
 window.studioSave=async s=>NativeStudio.save(s);
 window.studioExport=async(...args)=>NativeStudio.exportFile(...args);
}
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="https:"]')
 if(!a)return
 event.preventDefault()
 const u=new URL(a.href)
 if(u.hostname==='porkbun.com'&&u.pathname==='/checkout/search'){
 if(window.NativeStudio)NativeStudio.registrar(u.searchParams.get('q'))
 else window.registrar(u.searchParams.get('q'))
 }
},true)
</script>""")
assert 'window.studioStart=async' in s
for name in ['qrcode.js','qrcode_UTF8.js','jsQR.js','startup.js']:
 js=read(name)
 if name=='startup.js':
  js=js.replace("history.replaceState(null,'','#'+k);","")
  a=js.index(" const a=document.createElement('a');a.href=URL.createObjectURL(blob)")
  b=js.index(' }catch',a)
  js=js[:a]+""" const data=await new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>res(r.result.split(',')[1]);r.readAsDataURL(blob)})
 window.finishExport=(ok,err)=>{$('feedback').textContent=ok?'Saved.':err||'Save cancelled.'}
 if(!await window.studioExport(base,type.toLowerCase(),data))throw Error('Cannot save')
"""+js[b:]
  js=js.replace('kit.hidden=true;form',"""if(!navigator.clipboard?.write||!window.ClipboardItem)$('copyArt').hidden=true;
kit.hidden=true;form""")
 s=s.replace('<script src="'+name+'"></script>','<script>'+js.replace('</script>','<\\/script>')+'</script>')
assert '<script src=' not in s and 'history.replaceState(' not in s
s=s.replace('in your browser','on this device')
s=s.replace('</body>','<script type="text/plain" id="qr-notices">'+read('jsQR-LICENSE.txt')+'\n'+read('qrcode-LICENSE.txt')+'</script></body>')
(root/'studio.gz').write_bytes(gzip.compress(s.encode(),mtime=0))
print('Bundled',len(s),'characters')


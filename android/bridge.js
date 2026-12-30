window.studioStart=async()=>JSON.parse(NativeStudio.start())
window.studioNames=async(...args)=>JSON.parse(NativeStudio.generate(...args))
window.studioSave=async json=>NativeStudio.save(json)
window.studioExport=async(...args)=>NativeStudio.exportFile(...args)
function mobileTabs(){
 const find=document.getElementById('findTab'),edit=document.getElementById('designTab')
 function open(b){
  document.body.classList.toggle('discover',b)
  find.setAttribute('aria-pressed',b)
  edit.setAttribute('aria-pressed',!b)
  window.scrollTo(0,0)
 }
 find.onclick=()=>open(true)
 edit.onclick=()=>open(false)
 document.getElementById('mobileAbout').onclick=()=>document.getElementById('about').click()
 document.getElementById('ideas').addEventListener('click',e=>{if(e.target.closest('[data-pick]'))open(false)},true)
 document.getElementById('content').addEventListener('click',e=>{if(e.target.closest('[data-open]'))open(false)},true)
 document.getElementById('own').addEventListener('click',()=>open(false),true)
}
mobileTabs()


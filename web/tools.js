function buildLibrary(){
 $('font').innerHTML=D.faces.map((f,i)=>option(f.title,i)).join('');
 $('family').innerHTML=['All symbols',...familyNames].map((s,i)=>option(s,i)).join('');
 $('colorGroup').innerHTML=['All palettes','Essentials',...families].map((s,i)=>option(s,i)).join('');
 $('fontGroup').innerHTML=['All typefaces',...new Set(D.faces.map(f=>f.style))].map(option).join('');
 $('marks').innerHTML=D.labels.map((s,i)=>`<button title="${esc(s)}" aria-label="${esc(s)}" data-index="${i}">${emblem({m:i,p:0},'currentColor')}</button>`).join('');
 $('colors').innerHTML=D.colors.map((set,i)=>`<button title="${swatchTitles[i]}" aria-label="${swatchTitles[i]}" data-index="${i}"><i style="background:linear-gradient(112deg,${set[0]} 34%,${set[1]} 34% 66%,${set[2]} 66%)"></i></button>`).join('');
 $('faces').innerHTML=D.faces.map((f,i)=>`<button data-face="${i}" title="${esc(f.title)}"><span style="font-family:${i===0?'Space':i===1?'Georgia':i===2?'Consolas':i===3?'Arial':'Face'+i}"></span><small>${esc(f.title)}</small></button>`).join('');
 $('symbolTotal').textContent=D.paths.length;$('paletteTotal').textContent=D.colors.length;$('fontTotal').textContent=D.faces.length;
 const bins=[['family','marks',categories],['colorGroup','colors',swatchGroups],['fontGroup','faces',D.faces.map(v=>v.style)]];
 for(const [el,group,tags] of bins){
  $(el).onchange=()=>{
   const sel=$(el),key=sel.selectedOptions[0].textContent;
   buttons(group).forEach((b,i)=>b.hidden=!!sel.selectedIndex&&tags[i]!==key);
   $(group).scrollTop=0
  }
 }
 $('changeMark').onclick=()=>{
  const pool=buttons('marks').filter(b=>!b.hidden&&+b.dataset.index!==m);
  if(pool.length)pool[Math.floor(Math.random()*pool.length)].click()
 };
 $('faces').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  $('font').selectedIndex=+b.dataset.face;
  $('font').dispatchEvent(new Event('input'));typeUI()
 };
 $('spacing').oninput=()=>{cur().space=+$('spacing').value;refreshText()};
 $('case').onchange=()=>{cur().casing=$('case').selectedIndex;refreshText()};
 $('ink').oninput=()=>{cur().ink=$('ink').value;refreshText()};
 $('resetInk').onclick=()=>{delete cur().ink;refreshText()};
 for(const [i,node] of [...$('paint').querySelectorAll('input')].entries()){
  node.oninput=()=>{
   const c=colorsFor(cur()).slice();c[i]=node.value;cur().custom=c;design(false);
   if(renderer){model.children.forEach((obj,j)=>{
    obj.material.uniforms.albedo.value.set(c[j%3]).convertLinearToSRGB();
    obj.material.uniforms.glint.value.set(c[1]).convertLinearToSRGB()
   });render3D()}sync()
  }
 }
 $('panelTabs').onclick=e=>{const b=e.target.closest('button');if(b)panel(b.dataset.panel)};
 const setMobile=v=>{document.body.classList.toggle('mobileNames',v);press('mobile',v?1:0);window.scrollTo(0,0)};
 $('goNames').onclick=()=>setMobile(true);$('goDesign').onclick=()=>setMobile(false);
 $('ideas').addEventListener('click',e=>{if(e.target.closest('[data-pick]')&&matchMedia('(max-width:850px)').matches)setMobile(false)},true);
 $('content').addEventListener('click',e=>{if(e.target.closest('[data-open]'))setMobile(false)},true);
 $('own').addEventListener('click',()=>setMobile(false),true);
 $('checkDomain').onclick=domainDialog
}
function panel(id){
 for(const node of document.querySelectorAll('.editPage'))node.hidden=node.id!==id;
 buttons('panelTabs').forEach(b=>b.setAttribute('aria-pressed',b.dataset.panel===id))
}
function refreshText(){typeUI();drawText();names();sync()}
function typeUI(){
 const d=cur();
 $('spacing').value=d.space??(d.font?0:-3);$('spaceValue').textContent=$('spacing').value;
 $('case').selectedIndex=d.casing||0;
 $('ink').value=d.ink||(light?night:'#fafaff');press('faces',d.font);
 buttons('faces').forEach((b,i)=>{const f=D.faces[i];b.firstElementChild.textContent=f.style==='Arabic'&&!/[\u0600-\u06ff]/.test(d.name)?'علامة تجارية':finalText(d)||'Axialume'});
}
function selectionUI(){
 press('marks',m);press('colors',cur().custom?-1:p);
 $('markLabel').textContent=D.labels[m];
 $('checkLabel').textContent=domainRoot(cur().name)||'Choose a name';
 $('checkDomain').disabled=!cur().name.trim();
 $('paletteLabel').textContent=cur().custom?'Custom palette':swatchTitles[p];
 $('paint').querySelectorAll('input').forEach((n,i)=>{n.value=palette()[i];n.nextElementSibling.textContent=n.value.toUpperCase()});
 $('stage').style.setProperty('--glow',palette()[2]+'61');typeUI()
}
function domainRoot(name){
 const cleaned=name.normalize('NFKC').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/,'').replace(/\.(com|net)\/?$/,'');
 return cleaned.replace(/&/g,'and').replace(/[^\p{L}\p{M}\p{N}-]/gu,'').replace(/^-+|-+$/g,'')
}
const queried=new Map();
async function registration(address){
 const cached=queried.get(address);
 if(cached&&Date.now()-cached.time<60000)return cached.value;
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9500);
 try{
  const suffix=address.split('.').pop();
  const response=await fetch('https://rdap.verisign.com/'+suffix+'/v1/domain/'+address,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal,headers:{Accept:'application/rdap+json'}});
  const rdap=/^application\/rdap\+json\b/i.test(response.headers.get('Content-Type')||'');
  if(response.status===404&&rdap)return 'open';
  if(response.status!==200)return 'unknown';
  const body=await response.json();
  const value=body.objectClassName==='domain'&&body.ldhName?.toLowerCase()===address?'taken':'unknown';
  if(value!=='unknown')queried.set(address,{time:Date.now(),value});
  return value
 }catch{return 'unknown'}finally{clearTimeout(timer)}
}
function domainDialog(){
 const initial=domainRoot(cur().name);
 dialog('Check a domain',`<form id="domainForm"><label>Domain name without extension<input id="domainInput" dir="auto" maxlength="80" spellcheck="false" value="${esc(initial)}"></label><button class="primary">Check .com and .net</button></form><div id="checks" aria-live="polite"></div><p>We send only the domain to Verisign when you check. A missing registry record suggests availability. Confirm with a registrar before committing to a name. This is not a trademark search.</p>`);
 let run=0;
 const input=$('domainInput'),target=$('checks');
 input.oninput=()=>{run++;target.replaceChildren()};
 async function go(e){
  e?.preventDefault();const token=++run;
  const root=domainRoot(input.value);
  let ascii='';
  if(root)try{ascii=new URL('https://'+root+'.com').hostname.slice(0,-4)}catch{}
  if(!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(ascii)){target.textContent='Use a valid name of up to 63 characters, without dots.';return}
  input.value=root;target.replaceChildren();
  for(const ext of ['com','net']){
   const address=ascii+'.'+ext;
   const line=document.createElement('div');
   line.innerHTML=`<div><bdi dir="auto">${esc(root)}.${ext}</bdi><strong>Checking…</strong></div><a hidden target="_blank" rel="noopener noreferrer" href="https://porkbun.com/checkout/search?q=${encodeURIComponent(address)}">Check at Porkbun</a>`;
   target.append(line);
   registration(address).then(result=>{
    if(token!==run||!line.isConnected)return;
    line.className=result;line.querySelector('strong').textContent={open:'Likely available',taken:'Registered',unknown:'Could not verify'}[result];
    line.querySelector('a').hidden=result==='taken'
   })
  }
 }
 $('domainForm').onsubmit=go;go()
}


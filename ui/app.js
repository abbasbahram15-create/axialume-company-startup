'use strict';
for(const type of ['dragover','drop'])document.addEventListener(type,e=>e.preventDefault());

const $=id=>document.getElementById(id);
const buttons=id=>[...$(id).querySelectorAll('button')];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&apos;");
const icons={heart:'M20.8 4.9a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 8L12 21.4l8.8-8.5a5.6 5.6 0 0 0 0-8Z',pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',undo:'M3 11a9 9 0 1 1 2 7M3 4v7h7',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',drag:'M20 11c0-3-4-5-8-5s-9 2-9 5 4 5 9 5c4 0 7-1 9-3m0-6v6h-6M10 20l-4-4 4-4',moon:'M21 14A9.4 9.4 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',magic:'M10 4C11 10 12 11 18 12C12 13 11 14 10 20C9 14 8 13 2 12C8 11 9 10 10 4ZM19 2v6m-3-3h6m-3 11v5m-2.5-2.5h5',plus:'M5 12H19M12 5V19',close:'M5 5l14 14M19 5L5 19'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="ico ${k}"><path d="${icons[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=ic(b.dataset.icon));
let tones,fields,list=[],active=0,saved=[],mode=0,light=false,m=0,p=0,to=null;
const cur=()=>list[active],palette=()=>D.colors[p],paper='#f5f5fc',night='#10111e';
const paletteNames=['Aurora','Lagoon','Sunset','Orchid','Cobalt','Champagne','Citrus','Silver'];
const fonts=['Space,Arial,sans-serif','Georgia,serif','Consolas,monospace','Arial,sans-serif'];
const valid=o=>o&&typeof o.name==='string'&&o.name.length<=80&&typeof o.tag==='string'&&o.tag.length<=60&&[o.m,o.p,o.font].every(Number.isInteger)&&D.paths[o.m]&&D.colors[o.p]&&fonts[o.font];
const same=(a,b)=>['name','tag','m','p','font'].every(k=>a[k]===b[k]);
const indexOf=o=>saved.findIndex(v=>same(o,v));
const option=(x,i)=>`<option value="${i}">${esc(x)}</option>`;
function press(id,i){buttons(id).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function toast(t){clearTimeout(to);$('toast').hidden=false;$('toast').textContent=t;to=setTimeout(()=>$('toast').hidden=true,2800)}
function sync(){
 const state={list,active,saved,mode,light,auto:automove,keyword:$('keyword').value,field:$('industry').selectedIndex,tone:$('tone').selectedIndex};
 return studioSave(JSON.stringify(state)).then(ok=>{if(!ok)toast('Could not save the workspace on this PC.')}).catch(()=>toast('Could not save the workspace on this PC.'))
}
function symbol(d,ink=''){
 return `<g transform="translate(${d.m===1?-2:0} 0)">${D.paths[d.m].map((v,j)=>`<polygon points="${v.map(x=>x.join(',')).join(' ')}" fill="${ink||D.colors[d.p][j%3]}"/>`).join('')}</g>`
}
function emblem(d,ink=''){return `<svg viewBox="-5 -5 130 130" aria-hidden="true">${symbol(d,ink)}</svg>`}
const measure=document.createElement('canvas').getContext('2d');
function textRow(s,face,size,baseline,limit,color,tracking=0){
 s=s.trim();if(!s)return '';
 const rtl=/[\u0590-\u08FF]/.test(s);
 if(rtl)tracking=0;
 if(face===0&&[...s].every(c=>D.glyphs[c])){
 let len=0;
 const path=[...s].map(c=>{const [width,d]=D.glyphs[c],x=Math.round(len);len+=width+tracking*1000/size;return d?`<path transform="translate(${x} 0)" d="${d}"/>`:''}).join('');
 len-=tracking*1000/size;
 const k=Math.min(size/1000,limit/len);
 return `<g fill="${color}" transform="translate(${(1000-len*k)/2} ${baseline-(size-k*1000)*.34}) scale(${k} ${-k})">${path}</g>`
 }
 const f=face===0?'Arial,sans-serif':fonts[face];
 measure.font=`bold ${size}px ${f}`;
 const w=measure.measureText(s).width+tracking*s.length;
 const scale=Math.min(1,limit/Math.max(1,w));
 return `<text x="500" y="${baseline-size*(1-scale)*.34}" text-anchor="middle" direction="${rtl?'rtl':'ltr'}" font-size="${size*scale}" font-weight="bold" font-family="${f}" letter-spacing="${tracking*scale}" fill="${color}">${esc(s)}</text>`
}
function word(d,white){
 const name=d.name.trim(),tag=d.tag.trim();
 return textRow(name,d.font,118,tag?105:139,924,white?'#fafaff':night,-3)+textRow(tag.toUpperCase(),0,29,name?182:123,890,white?'#cecaea':'#41405b',7)
}
function logo(d,bg=0,alone=false,mono=false,width=1024){
 const w=alone?640:1000,h=alone?640:840,white=bg===0||bg===3;
 const background=bg<2?`<rect width="100%" height="100%" fill="${white?night:paper}"/>`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round(width*h/w)}" viewBox="0 0 ${w} ${h}">${background}<g transform="translate(${alone?50:275} ${alone?50:54}) scale(${alone?4.5:3.75})">${symbol(d,mono?(white?'#ffffff':night):'')}</g>${alone?'':`<g transform="translate(0 529)">${word(d,white)}</g>`}</svg>`
}
function drawText(){
 $('lettering').innerHTML=`<svg viewBox="0 0 1000 216" role="img" aria-label="${esc(cur().name)}">${word(cur(),!light)}</svg>`;
 $('lettering').hidden=!(cur().name.trim()||cur().tag.trim())
}
function heart(b,d){
 const s=indexOf(d)!==-1;b.setAttribute('aria-pressed',s);b.title=s?'Remove saved design':'Save this design';b.setAttribute('aria-label',b.title+' '+d.name);b.innerHTML=ic('heart')
}
function names(){
 $('ideas').innerHTML=list.map((d,i)=>`<div class="line ${i===active?'active':''}"><button class="pick" title="${esc(d.why||d.name)}" data-pick="${i}">${emblem(d)}<span dir="auto">${esc(d.name||'Untitled')}</span></button><button class="icon" data-heart="${i}"></button></div>`).join('');
 $('total').textContent=list.length;$('count').textContent=saved.length;
 $('ideas').querySelectorAll('[data-heart]').forEach((b,i)=>heart(b,list[i]));heart($('favorite'),cur());
}
function toggle(d){
 const j=indexOf(d);if(j>=0){saved.splice(j,1);toast('Removed from saved designs')}else{
 if(saved.length>=150){toast('Your library holds 150 designs. Remove one first.');return}
 saved.unshift({...d});toast('Design saved on this PC')}
 names();sync()
}
function design(rebuild=true){
 m=cur().m;p=cur().p;
 $('stage').classList.toggle('light',light);
 $('stage').style.setProperty('--glow',palette()[2]+'58');
 $('marks').innerHTML=D.labels.map((s,i)=>`<button title="${s}" aria-label="${s}">${emblem({m:i,p},i===m?'':'#a5a6bf')}</button>`).join('');
 $('colors').innerHTML=D.colors.map(([a,b,c],i)=>`<button title="${paletteNames[i]}" aria-label="${paletteNames[i]}"><i style="background:linear-gradient(115deg,${c},${a} 48%,${b})"></i></button>`).join('');
 press('colors',p);press('marks',m);press('themes',Number(light));press('modes',mode);
 $('flat').hidden=mode===0;$('art').hidden=mode!==0;
 $('flat').innerHTML=emblem(cur(),mode===2?(light?night:paper):'');
 document.querySelector('.hint').hidden=mode!==0;surface.style.cursor=mode===0?'grab':'default';
 drawText();names();
 if(renderer&&rebuild){construct();resetView()}else render3D()
}
function show(i){
 active=i;const d=cur();$('name').value=d.name;$('tagline').value=d.tag;$('font').selectedIndex=d.font;design();sync()
}
function dialog(title,html){
 $('dialogTitle').textContent=title;$('content').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()
}
function library(){
 if(!saved.length){dialog('Saved designs','<p>Click the heart beside a name or in the preview to save a design. Your saved designs stay on this PC.</p>');return}
 dialog('Saved designs · '+saved.length,`<div class="cards">${saved.map((d,i)=>`<div class="card" style="background:${night}">${logo(d)}<div class="heading"><button data-remove="${i}" class="text">Remove</button><button data-open="${i}">Open design</button></div></div>`).join('')}</div>`)
}
function insert(d){let i=list.findIndex(v=>same(v,d));if(i<0){list.unshift({...d});list.length=Math.min(list.length,60);i=0}show(i);$('ideas').scrollTop=$('ideas').children[i].offsetTop-$('ideas').children[0].offsetTop}
$('content').onclick=e=>{let b=e.target.closest('button');if(!b)return;
 if(b.dataset.open!=null){insert(saved[+b.dataset.open]);$('dialog').close()}
 if(b.dataset.remove!=null){saved.splice(+b.dataset.remove,1);names();sync();library()}
};
$('close').onclick=()=>$('dialog').close();
$('about').onclick=()=>dialog('Axialume Logo Studio · 1.0.0',`<p>Choose an industry and a style, then generate ideas. You can enter your own name and change every part of the design. Save variations with the heart to compare them side by side.</p><p>Names are generated offline using word combinations. Check trademarks, domains and other uses before choosing a brand. Other people can generate the same suggestions or use the same symbols.</p><p>Designs stay on this device. Type with the Latin alphabet for Space Grotesk outlines. Other scripts and typefaces use installed fonts. Choose PNG to preserve their appearance.</p><details><summary>Open-source licenses</summary><pre>${esc(D.licenses)}</pre></details>`);
$('saved').onclick=library;
$('favorite').onclick=()=>toggle(cur());
$('own').onclick=()=>{insert({...cur(),name:'',tag:'',why:''});$('name').focus()};
$('ideas').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pick!=null)show(+b.dataset.pick);else toggle(list[+b.dataset.heart])};
for(const id of ['name','tagline','font'])$(id).oninput=()=>{
 Object.assign(cur(),{name:$('name').value,tag:$('tagline').value,font:$('font').selectedIndex,why:''});drawText();names();sync()
};
for(const id of ['marks','colors','themes','modes'])$(id).onclick=e=>{
 const i=buttons(id).indexOf(e.target.closest('button'));if(i<0)return;
 if(id==='themes')light=!!i;else if(id==='modes')mode=i;else cur()[id==='marks'?'m':'p']=i;
 design(id==='marks'||id==='colors');sync()
};
$('brief').onsubmit=async e=>{
 e.preventDefault();const idx=$('industry').selectedIndex;
 const results=await studioNames($('keyword').value,idx,$('tone').selectedIndex);
 list=results.map(v=>({name:v.Name,why:v.Why,tag:fields[idx].Subtitle,m:v.Mark,p:v.Palette,font:0}));show(0);$('ideas').scrollTop=0
};
/*EXPORT*/
/*MOTION*/
async function boot(){
 const config=await studioStart();
 fields=config.fields;tones=config.tones;$('industry').innerHTML=fields.map((v,i)=>option(v.Title,i)).join('');$('tone').innerHTML=tones.map(option).join('');
 let s={};try{s=JSON.parse(config.state)||{}}catch{}
 if(Array.isArray(s.saved))saved=s.saved.filter(valid).slice(0,150);
 if(Array.isArray(s.list))list=s.list.filter(valid).slice(0,60);
 if(!list.length)list=['Veyora','Prism & Ink','Frame Atlas','Museform','Solaire','Orbit Loom','Pixel Vale','Line & Hue','Slate Arc','Folio','Forma Shift','Tone Grid'].map((name,i)=>({name,tag:'Creative Studio',m:i,p:i%8,font:0}));
 $('keyword').value=s.keyword||'';$('industry').selectedIndex=fields[s.field]?s.field:0;$('tone').selectedIndex=tones[s.tone]?s.tone:0;
 light=!!s.light;mode=[1,2].includes(s.mode)?s.mode:0;
 if(typeof s.auto==='boolean')automove=s.auto;
 try{setup()}catch{renderer=null}
 if(!renderer){if(mode===0)mode=1;buttons('modes')[0].disabled=true;buttons('modes')[0].title='3D preview requires WebGL'}
 $('motion').addEventListener('click',()=>sync());
 new ResizeObserver(render3D).observe(surface);pauseUI();show(list[s.active]?s.active:0);if(renderer)requestAnimationFrame(animation);
 document.body.dataset.ready='yes'
}
boot().catch(e=>{document.body.dataset.error=e.message;toast('Could not load the studio. Reopen the app to try again.')})


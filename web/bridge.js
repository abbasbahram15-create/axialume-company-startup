const storageKey='axialume.studio.v1';
async function studioStart(){
 let state='';try{state=localStorage.getItem(storageKey)||''}catch{}
 return {state,fields:D.fields,tones:D.tones}
}
async function studioSave(s){localStorage.setItem(storageKey,s);return true}
async function studioExport(name,ext,data){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const url=URL.createObjectURL(new Blob([bytes],{type:ext==='png'?'image/png':'image/svg+xml'}));
 const a=document.createElement('a');a.href=url;a.download=(name.trim().replace(/[^\p{L}\p{N}_ -]/gu,'')||'Logo').slice(0,60)+'.'+ext;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),40000);
 window.finishExport(true,'');return true
}
function shuffled(input){
 const a=[...input];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
async function studioNames(key,industry,tone){
 const tokens=key.match(/[\p{L}\p{M}\p{N}]+/gu)||[];
 const roots=shuffled(D.fields[industry].Words.split(' ')),mods=shuffled(D.mods[tone].split(' ')),tails=shuffled(D.tails[tone].split(' '));
 const symbols=shuffled(categories.map((_,i)=>i).filter(i=>categories[i]!=='Monograms')),colors=shuffled(D.colors.map((_,i)=>i));
 const set=new Set(),out=[];
 for(let i=0;out.length<16&&i<360;i++){
  let a=tokens.length?tokens[i%tokens.length].slice(0,22):roots[i%roots.length];
  a=a[0].toUpperCase()+a.slice(1);
  const b=tokens.length&&i%2?roots[i%roots.length]:mods[i%mods.length];
  if(b.toLowerCase()===a.toLowerCase())continue;
  const tail=tails[i%tails.length],j=out.length;
  const rtl=/[\u0590-\u08FF]/.test(a);
  const base=a.length>=4&&/^[aeiou]/i.test(tail)?a.replace(/[aeiouy]$/i,''):a;
  const Name=(rtl?[a+' '+b,b+' '+a,a+' • '+b]:[base+tail,a+' '+b,b+' '+a,a+' & '+b,a+b,b+a,base+tail])[i%(rtl?3:7)];
  const norm=Name.toLowerCase().replace(/[^\p{N}\p{L}]/gu,'');
  if(set.has(norm)||norm==='axialume'||norm==='axialumestudio')continue;
  set.add(norm);
  out.push({Name,Mark:symbols[j],Palette:colors[j],Why:''})
 }
 return out
}
const colorsFor=d=>d.custom||D.colors[d.p];
const isColor=x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x);
const checkOptions=d=>(d.custom==null||Array.isArray(d.custom)&&d.custom.length===3&&d.custom.every(isColor))&&
 (d.ink==null||isColor(d.ink))&&(d.space==null||Number.isInteger(d.space)&&d.space>=-5&&d.space<=14)&&
 (d.casing==null||[0,1,2,3].includes(d.casing));
function finalText(d){
 const s=d.name.trim();
 return [s,s.toUpperCase(),s.toLowerCase(),s.toLowerCase().replace(/(^|\s)\p{L}/gu,x=>x.toUpperCase())][d.casing||0]
}
function customWord(d,white,mono=false){
 const n=finalText(d),t=d.tag.trim();
 return textRow(n,d.font,112,t?106:140,920,(!mono&&d.ink)||(white?'#fafaff':night),d.space??(d.font?0:-3))+textRow(t.toUpperCase(),0,29,n?182:123,860,white?'#cecaea':'#41405b',7)
}
function pathsOf(poly){return Array.isArray(poly[0][0])?poly:[poly]}
function symbolWeb(d,ink=''){
 const marks=D.paths[d.m].map((poly,i)=>{
  const path=pathsOf(poly).map(points=>'M'+points.map(pair=>pair.join(' ')).join('L')+'Z').join('');
  return `<path d="${path}" fill-rule="evenodd" fill="${ink||colorsFor(d)[i%3]}"/>`
 }).join('');
 return `<g transform="translate(${d.m===1?-2:0} 0)">${marks}</g>`
}
const fontRules=D.faces.map((item,i)=>item.data?`@font-face{font-family:Face${i};src:url(data:font/woff2;base64,${item.data}) format("woff2");font-weight:700;font-style:normal}`:'');
const faceStyle=document.createElement('style');faceStyle.textContent=fontRules.join('\n');document.head.append(faceStyle);
function withFonts(svg,d){
 const rules=fontRules[d.font]||'';
 return rules?svg.replace('</svg>','<style>'+rules+'</style></svg>'):svg
}


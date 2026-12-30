function requestExport(name,ext,data){
 return new Promise((resolve,reject)=>{
  window.finishExport=(ok,error)=>error?reject(error):resolve(ok)
  studioExport(name,ext,data).then(accepted=>{if(!accepted)reject('A save dialog is already open.')}).catch(reject)
 })
}
function selectBox(id,title,items,index=0){
 return `<label>${title}<select id="${id}">${items.map((v,i)=>`<option ${i===index?'selected':''}>${v}</option>`).join('')}</select></label>`
}
const selected=id=>$(id).selectedIndex;
function previewFile(){
 const type=selected('format'),background=selected('background'),solo=selected('layout')===1;
 const w=[1024,2048,4096][selected('size')];
 $('size').parentElement.hidden=type===1;
 const el=$('sample'),height=Math.round(w*(solo?1:.84));
 let svg=logo(cur(),background,solo,selected('finish')===1,w);
 if(type===0&&selected('finish')===2&&snapshot){
 const a=svg.indexOf('<g transform'),b=svg.indexOf('</g></g>',a);
 svg=svg.slice(0,a)+`<image href="${snapshot}" x="${solo?20:250}" y="${solo?20:31}" width="${solo?600:500}" height="${solo?600:500}"/>`+svg.slice(b+8)
 }
 el.style.backgroundColor=background===0?night:paper;
 el.innerHTML=svg;
 return {svg,w,height,type}
}
function base64data(s){
 const b=new TextEncoder().encode(s);let bin='';for(let i=0;i<b.length;i+=20000)bin+=String.fromCharCode(...b.subarray(i,i+20000));return btoa(bin)
}
async function raster(svg,w,h){
 const img=new Image();img.src='data:image/svg+xml;base64,'+base64data(svg);await img.decode();
 const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0);return c.toDataURL('image/png').split(',')[1]
}
let snapshot='';
function capture3d(){
 const output=document.createElement('canvas');output.width=output.height=1600;
 const was=camera.aspect,ratio=renderer.getPixelRatio();camera.aspect=1;camera.updateProjectionMatrix();
 try{
 renderer.setPixelRatio(1);renderer.setSize(1600,1600,false);renderer.render(scene,camera);
 output.getContext('2d').drawImage($('art'),0,0);return output.toDataURL('image/png')
 }finally{renderer.setPixelRatio(ratio);renderer.lastW=0;camera.aspect=was;camera.updateProjectionMatrix();render3D()}
}
$('export').onclick=()=>{
 snapshot='';if(mode===0&&renderer)try{snapshot=capture3d()}catch{}
 const finishes=['Color','Monochrome'];if(snapshot)finishes.push('3D still');
 dialog('Export logo',`<div class="exporter"><div id="sample"></div><div id="settings">${selectBox('format','Format',['PNG image','SVG vector'])}${selectBox('layout','Artwork',['Full logo','Symbol only'],cur().name.trim()?0:1)}${selectBox('finish','Finish',finishes,mode===2?1:snapshot?2:0)}${selectBox('background','Background',['Dark','Light','Transparent · dark ink','Transparent · light ink'],light?1:0)}${selectBox('size','Width',['1024 px','2048 px','4096 px'],1)}<button id="write" class="primary">${ic('save')}Save as…</button></div></div><p id="tip"></p>`);
 const update=()=>{
 const flat=selected('format')===1;
 if(snapshot){const b=$('finish').options[2];b.disabled=flat;if(flat&&selected('finish')===2)$('finish').selectedIndex=0}
 $('tip').textContent=flat?'SVG exports flat artwork. Space Grotesk Latin lettering is outlined. Other fonts may vary by device.':'PNG preserves the look of your design. Choose a transparent background to place it over a photo.';
 previewFile()
 };
 $('settings').onchange=update;update();
 $('write').onclick=async()=>{
 const b=$('write');b.disabled=true;
 try{
 const {svg,w,height,type}=previewFile();
 const data=type===1?base64data(svg):await raster(svg,w,height);
 if(await requestExport(cur().name,type?'svg':'png',data)){$('dialog').close();toast('Logo exported')}
 }catch(e){$('tip').textContent='Could not export. '+(typeof e==='string'?e:'Try a different size or folder.')}
 finally{b.disabled=false}
 }
};

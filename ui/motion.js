let renderer,model,camera,scene;
const surface=$('sculpt');
let automove=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,ax=-.14,ay=-.31,time=0,prior=0,angle=0;
function pauseUI(){
 const name=automove?'Pause rotation':'Play rotation';$('motion').innerHTML=ic(automove?'pause':'play');$('motion').title=name;$('motion').setAttribute('aria-label',name);
}
$('hint').innerHTML=ic('drag')+'Drag to rotate';$('motion').onclick=()=>{automove=!automove;pauseUI()};$('recenter').innerHTML=ic('undo');$('recenter').onclick=resetView;
function resetView(){angle=0;ax=-.13;ay=-.32;time=0;render3D()}
function setup(){
 if(!window.THREE)return;
 renderer=new THREE.WebGLRenderer({canvas:$('art'),alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(33,1,1,1800);
 camera.position.set(0,0,255);model=new THREE.Group();scene.add(model);
}
function construct(){
 const S=THREE;
 while(model.children.length){const child=model.children[0];model.remove(child);child.material.dispose();child.geometry.dispose()}
 const poly=D.paths[m];
 poly.forEach((points,index)=>{
  const s=new S.Shape();
  points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x-(m===1?62:60),60-y));s.closePath();
  const g=new S.ExtrudeGeometry(s,{steps:1,depth:15,bevelEnabled:true,bevelThickness:1.65,bevelSize:1.0,bevelSegments:5,curveSegments:20});g.translate(0,0,-7.5);
  const col=new S.Color(palette()[index%3]).convertLinearToSRGB(),edge=new S.Color(palette()[1]).convertLinearToSRGB();
  const mat=new S.ShaderMaterial({uniforms:{albedo:{value:col},glint:{value:edge}},vertexShader:`
   varying vec3 n;varying vec3 v;varying vec3 pos;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);pos=position;n=normalMatrix*normal;v=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`
   varying vec3 n;varying vec3 v;varying vec3 pos;uniform vec3 albedo;uniform vec3 glint;
   float thin(float a,float w){return exp(-abs(a)/w);}
   void main(){
     vec3 N=normalize(n),V=normalize(v);vec3 R=reflect(-V,N);
     float z=dot(N,V);float f=pow(1.-max(0.,z),2.5);
     float side=smoothstep(6.9,8.6,abs(pos.z));float border=thin(abs(pos.z)-8.18,.60)+.58*thin(abs(pos.z)-7.52,.26);
     float r=R.y*.84+R.x*.64;
     float light=.32*thin(r-.29,.19)+.45*thin(r+.22,.08)+.8*thin(r-.77,.1)+.75*thin(R.x+.82,.055);
     float axis=(pos.y-.5*pos.x)*.01;float shine=thin(axis-.35+R.x*.29,.22);
     vec3 face=mix(albedo*.58,albedo*1.14,clamp(.55+axis*.63,0.,1.));face+=shine*.15+glint*max(0.,pos.y*.004);
     vec3 wall=albedo*(.18+.42*max(0.,N.y-N.x*.5)+.18*sin(1.36*pos.z))+vec3(.015,.035,.09);
     vec3 c=mix(wall,face,side)+light*mix(.55,.17,side)*mix(glint,vec3(1.),.5);
     c+=border*(glint*.5+vec3(.45))*(.5+light*.87)+f*glint*.32;
     gl_FragColor=vec4(c,1.);
   }`});
   model.add(new S.Mesh(g,mat));
 });
}
function render3D(){
 if(!renderer||mode!==0||!model)return;
 const w=surface.clientWidth,h=surface.clientHeight;
 if(!w||!h)return;
 if(w!==renderer.lastW||h!==renderer.lastH){
  renderer.lastW=w;renderer.lastH=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 const scale=Math.min(1,w/h)*1.09;model.scale.setScalar(scale);
 model.rotation.set(ax+.08*Math.sin(time*.72),ay+.34*Math.sin(time*.54),.035*Math.sin(time*.62));model.position.y=1.6*Math.sin(time*1.01);
 renderer.render(scene,camera)
}
function animation(now){
 if(renderer&&mode===0&&automove&&!drag&&!document.hidden&&!document.querySelector('dialog[open]')&&now-prior>32){time+=Math.min((now-prior)/1000,.05);prior=now;render3D()}
 requestAnimationFrame(animation)
}
surface.onpointerdown=e=>{if(mode!==0||!renderer)return;drag=[e.clientX,e.clientY,ax,ay];surface.setPointerCapture(e.pointerId)};
surface.onpointermove=e=>{if(!drag)return;ay=drag[3]+(e.clientX-drag[0])*.014;ax=drag[2]+(e.clientY-drag[1])*.014;render3D()};
surface.onlostpointercapture=surface.onpointerup=()=>{drag=null};

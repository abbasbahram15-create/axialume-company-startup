// All coordinates stay on the original 120-unit design grid.
const categories=D.labels.map(()=>'Originals');
const familyNames=['Originals','Botanical','Stars','Orbit','Motion','Terrain','Architecture','Gems','Monograms'];
const tau=2*Math.PI,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const polar=(r,a)=>[60+r*Math.sin(a),60-r*Math.cos(a)];
const rotate=(pts,a)=>pts.map(([x,y])=>[60+(x-60)*Math.cos(a)-(y-60)*Math.sin(a),60+(x-60)*Math.sin(a)+(y-60)*Math.cos(a)]);
const arc=(r,a,b,n=14)=>seq(n+1,i=>polar(r,a+(b-a)*i/n));
const oval=(x,y,w,h=w)=>seq(28,i=>[x+w*Math.cos(i*tau/28),y+h*Math.sin(i*tau/28)]);
const ring=(r,R,a,b)=>[...arc(R,a,b),...arc(r,b,a)];
const roundPath=pts=>pts.map(q=>q.map(x=>+x.toFixed(2)));
const parts=(n,fn)=>seq(n,i=>rotate(fn(tau/n,i),i*tau/n));
function add(group,name,shapes){
 D.paths.push(shapes.map(roundPath));D.labels.push(name);categories.push(group)
}
function petal(length,y,w,lean,bulge){
 const point=(t,sign)=>[60+lean*t+sign*w*Math.pow(Math.sin(Math.PI*t),bulge)*(1.23-.44*t),y+length*t];
 return [...seq(15,i=>point(i/15,1)),...seq(15,i=>point(1-i/15,-1))]
}
const classics=[
 ['Lotus',[[[60,10],[79,47],[60,92],[41,47]],[[5,38],[36,53],[55,96],[23,78]],[[115,38],[84,53],[65,96],[97,78]],[[7,79],[47,101],[21,101]],[[113,79],[73,101],[99,101]]]],
 ['Open book',[[[7,16],[52,32],[52,99],[7,83]],[[68,32],[113,16],[113,83],[68,99]],[[56,34],[64,34],[64,103],[56,103]]]],
 ['Sail',[[[58,7],[10,82],[58,76]],[[65,25],[105,76],[65,76]],[[7,90],[113,85],[90,106],[27,106]]]],
 ['Fox',[[[6,12],[48,44],[33,62]],[[114,12],[72,44],[87,62]],[[38,70],[60,36],[82,70],[60,109]],[[13,53],[36,75],[50,104],[14,83]],[[107,53],[84,75],[70,104],[106,83]]]],
 ['Peak house',[[[6,55],[60,7],[114,55],[91,55],[60,28],[29,55]],[[25,62],[51,62],[51,108],[25,108]],[[69,62],[95,62],[95,108],[69,108]]]],
 ['Dawn',[arc(31,-Math.PI/2,Math.PI/2),[[6,67],[114,67],[101,79],[19,79]],[[24,86],[96,86],[79,97],[41,97]],[[55,4],[65,4],[65,21],[55,21]],[[13,28],[19,21],[32,32],[25,39]],[[107,28],[101,21],[88,32],[95,39]]]],
 ['Crown',[[[7,31],[35,53],[60,18],[85,53],[113,31],[98,84],[22,84]],[[25,90],[95,90],[90,102],[30,102]],oval(60,8,5)]],
 ['Flight',[[[5,18],[55,48],[58,64],[32,56]],[[115,18],[67,47],[57,86],[76,70]],[[38,64],[53,72],[45,106]]]],
 ['Heart',[[[57,107],[12,59],[8,39],[18,21],[38,15],[57,31]],[[63,31],[82,15],[102,21],[112,39],[108,59],[63,107]]]],
 ['Leaf',[[[16,92],[21,51],[60,21],[105,12]],[[22,99],[105,21],[94,64],[74,89],[49,101]],[[11,113],[7,109],[58,59],[57,68]]]],
 ['Bolt',[[[64,4],[18,66],[56,66],[39,115],[103,43],[66,43],[84,4]],[[85,12],[103,12],[89,32]]]],
 ['Lens',[...parts(6,u=>[...arc(54,-u/2,u/2-.09),polar(20,.09),polar(28,-.55)]),oval(60,60,13)]]
];
classics.forEach(([n,s])=>add('Originals',n,s));
for(const n of [3,4,5,6,7,8]){
 const f=tau/n,wide=Math.sin(Math.PI/n)*26;
 for(let j=0;j<6;j++){
  const style=['Dahlia','Breeze','Clover','Iris','Tulip','Spindle'][j];
  const shapes=parts(n,()=>j===0?petal(42,5,wide,0,.64):j===1?petal(43,7,wide*.69,8,1):j===2?oval(60,25,wide*1.12,17):j===3?[polar(54,-f*.38),polar(46,.37*f),polar(12,.25*f),polar(28,-.32*f)]:j===4?[polar(53,-f*.44),polar(39,0),polar(53,f*.44),polar(12,0)]:petal(38,7,wide*.52,0,1.1));
  if(j%2===0)shapes.push(oval(60,60,9));
  add('Botanical',style+' '+n,shapes)
 }
 for(let j=0;j<6;j++){
  let a=parts(n,u=>[polar(54,0),polar(23,u*.42),polar(j%2?6:15,0),polar(23,-u*(j%3===0?.12:.42))]);
  if(j>=2)a.push(...parts(n,u=>j<4?[polar(j===2?34:46,u/2),polar(28,u*.67),polar(25,u/2),polar(28,u*.33)]:oval(...polar(j===4?40:50,u/2),5)));
  if(!(j%2))a.push(oval(60,60,9));
  add('Stars',['Flare','Nova','Stella','North','Cosmos','Beacon'][j]+' '+n,a)
 }
 for(let j=0;j<6;j++){
  const shapes=parts(n,u=>j===0?ring(38,54,0,u-.1):j===1?[...arc(54,0,u-.09),...arc(32,u-.31,-.24)]:j===2?[...arc(54,0,u-.14),polar(23,u*.4)]:j===3?[...arc(54,0,u-.09),...arc(30,u-.3,.22)]:j===4?[...arc(54,0,u-.08),polar(22,0)]:ring(26,51,.12,u-.12));
  if(j%2===0)shapes.push(oval(60,60,j===0?23:12));
  if(j===5)shapes.push(...parts(n,u=>oval(...polar(40,0),4)));
  add('Orbit',['Eclipse','Turn','Halo','Circuit','Spiral','Rotary'][j]+' '+n,shapes)
 }
 for(let j=0;j<6;j++){
  const shape=parts(n,u=>[polar(54,-u*.46),polar(54,u*.46),polar(18+j*2,u*(j-2)*.12),polar(27,-u*.42)]);
  if(j%2===0)shape.push(seq(n,k=>polar(11+j,k*f)));
  add('Gems',['Opal','Prism','Facet','Onyx','Crystal','Shard'][j]+' '+n,shape)
 }
}
for(let n=3;n<=8;n++){
 for(let j=0;j<6;j++){
  let step=103/n;
  add('Architecture',['Skyline','City','Bridge','Atrium','Tower','Steps'][j]+' '+n,seq(n,i=>{
   let x=9+i*step,y=[i%2?38:13,9+((i*37)%53),16+49*Math.sin(i*Math.PI/(n-1)),8+60*Math.abs(i/(n-1)-.5),13+(i%3)*19,8+55*i/(n-1)][j],b=j===2?105:j===4?105-i*4:95;
   return [[x,y+7],[x+step-4,y],[x+step-4,b-6],[x,b+2]]
  }));
  const lines=seq(n,i=>{
   const x=11+i*95/n,y=60,amp=(j<3?25:16)+Math.sin(i/(n-1)*Math.PI)*20;
   return [[x,y+amp],[x+(j-2)*5,y-amp],[x+(j-2)*5+66/n,y-amp+(j%3)*5],[x+66/n,y+amp-4]]
  });
  add('Motion',['Pulse','Sound','Signal','Speed','Dash','Echo'][j]+' '+n,lines.map(l=>rotate(l,(j-2)*.34)))
 }
}
for(let j=0;j<6;j++)for(let n=0;n<5;n++){
 const x=26+n*16;
 const shapes=[oval(x,24+(j%2)*7,9+n*1.5)];
 for(let i=0;i<3;i++){
  const y=55+i*17;
  const xx=t=>10+t*100, yy=t=>y+Math.sin(t*Math.PI*(1+j*.48)+n)*9;
  const line=seq(28,k=>[xx(k/27),yy(k/27)]);
  shapes.push([...line,...line.slice().reverse().map(([x,y])=>[x,y+10])])
 }
 add('Terrain',['Dunes','Tide','Hill','Sea','Wave','Current'][j]+' '+(n+1),shapes);
}
// Filled letter contours are paired with their counters for both SVG and extrusion.
for(const face of D.letters){
 for(const [letter,paths] of Object.entries(face.shapes)){
  D.paths.push(paths);D.labels.push(letter+' · '+face.title);categories.push('Monograms')
 }
}
const swatchGroups=D.colors.map(()=>'Essentials');
function hue(h,s,l){
 const a=s*Math.min(l,1-l),k=n=>(n+h/30+12)%12;
 return '#'+[0,8,4].map(n=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)))).toString(16).padStart(2,'0')).join('')
}
const families=['Coral','Flame','Gold','Lime','Forest','Jade','Mint','Ocean','Blue','Indigo','Violet','Berry'];
const swatchTitles=['Aurora','Lagoon','Sunset','Orchid','Cobalt','Champagne','Citrus','Silver'];
for(let i=0;i<12;i++){
 const h=30*i;
 const shifts=[[0,20,-18],[0,180,215],[12,47,-41],[5,125,245],[0,0,0],[15,55,80],[0,150,178],[0,310,240],[0,212,100],[0,40,66],[0,180,90],[0,300,86]];
 const tones=['Glow','Duo','Spectrum','Triad','Tonal','Soft','Neon','Dusk','Pop','Mist','Bloom','Bold'];
 shifts.forEach((s,k)=>{
 const sat=[.84,.7,.85,.72,.68,.55,.94,.63,.79,.36,.72,.9][k];
 D.colors.push(s.map((v,j)=>hue((360+h+v)%360,sat,[.59,.76,.42][j]+(k===5||k===9?.09:k===7?-.10:0))));
 swatchGroups.push(families[i]);swatchTitles.push(families[i]+' '+tones[k]);
 })
}


// ReGota V1. Escena local, sin peticiones de red.
const T=THREE,$=id=>document.getElementById(id),V=$('viewer'),pi=Math.PI;
function start(){
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.01,100);
let renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch(e){V.innerHTML='<p style="margin:120px 30px">Activa WebGL o la aceleración gráfica en el navegador para ver el modelo.</p>';return}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));V.append(renderer.domElement);
scene.add(new T.HemisphereLight(0xfff9ee,0xc6b8a8,1.95))
for(let [x,y,z,i] of [[4,8,5,2],[-4,5,-4,1.5]]){let l=new T.DirectionalLight(0xfff9ec,i);l.position.set(x,y,z);scene.add(l)}
function put(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p=scene)=>put(p,new T.Group()),mat=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.72,side:T.DoubleSide,...opt}),mesh=(p,g,c,...a)=>put(p,new T.Mesh(g,c.isMaterial?c:mat(c)),...a);
function box(p,w,h,d,c,x,y,z,r=.035){
 let g=new T.BoxGeometry(w,h,d,7,7,7),v=g.attributes.position;r=Math.min(r,w/2,h/2,d/2)
 for(let i=0;i<v.count;i++){let a=new T.Vector3().fromBufferAttribute(v,i),b=a.clone(),lim=new T.Vector3(w/2-r,h/2-r,d/2-r);b.clamp(lim.clone().negate(),lim);a.sub(b).setLength(r).add(b);v.setXYZ(i,a.x,a.y,a.z)}
 g.computeVertexNormals();return mesh(p,g,c,x,y,z)
}
function cyl(p,top,base,h,c,x,y,z,arc=2*pi,open=false){return mesh(p,new T.CylinderGeometry(top,base,h,80,1,open,arc==pi?pi/2:0,arc),c,x,y,z)}
function tube(p,points,r,c){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),12,r,6),c)}
let seed=10;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pot=group(),earth=group(),filter=group(),stand=group(),drawer=group(),lid=group(drawer),shell=group(pot),full=group(earth),cut=group(earth),half=group(pot);
const clay=mat(0xc2633f),rim=mat(0xde8154),sage=mat(0x647e56),dark=mat(0x344f3c),soil=mat(0x493122),steel=mat(0x839e93);
for(let s of [-1,1]){
 for(let t of [-1,1]){
 box(stand,.21,1.48,.25,sage,s*1.14,.76,t*.85,.075)
 box(stand,.2,.08,.24,dark,s*1.14,.044,t*.85)
 }
 box(stand,.24,.13,2.02,sage,s*1.14,1.45,0)
 box(stand,2.32,.14,.23,sage,0,1.44,s*.85)
}
for(let s of [-1,1])box(stand,.12,.12,1.78,sage,s*.69,1.45,0)
for(let [p,a,ground] of [[shell,2*pi,full],[half,pi,cut]]){
 cyl(p,1.38,1.09,1.6,clay,0,2.4,0,a,true)
 cyl(p,1.43,1.43,.19,rim,0,3.18,0,a,true)
 cyl(p,1.425,1.34,.05,rim,0,3.26,0,a,true)
 cyl(ground,1.317,1.045,1.38,soil,0,2.395,0,a)
}
let face=new T.Shape();face.moveTo(-1.045,1.705);face.lineTo(1.045,1.705);face.lineTo(1.317,3.085);face.lineTo(-1.317,3.085);face.closePath();mesh(cut,new T.ShapeGeometry(face),soil);
for(let s of [-1,1])box(half,.065,1.68,.07,rim,s*1.231,2.43,0).rotation.z=-s*.172
for(let i=0;i<19;i++){let x=rand()*2-1;tube(cut,[[0,3.08,.014],[x*.52,2.82,.02],[x*.9,2.57,.02],[x,2.35,.02],[x+.17*rand(),1.8+rand()*.48,.02]],.005+rand()*.009,0xd2a971)}
// Disco con perforaciones reales
let base=new T.Shape();base.absarc(0,0,1.095,0,2*pi,false)
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=10){let h=new T.Path();h.absarc(i*.29,j*.29,.066,0,2*pi,true);base.holes.push(h)}
mesh(pot,new T.ExtrudeGeometry(base,{depth:.1,bevelEnabled:false,curveSegments:12}),clay,0,1.51,0).rotation.x=-pi/2
function screen(p,r,y,n){
 mesh(p,new T.TorusGeometry(r,.029,8,70),dark,0,y,0).rotation.x=pi/2
 let pts=[];for(let i=-n;i<=n;i++){let x=i*r/n,l=Math.sqrt(r*r-x*x);pts.push(x,y,l,x,y,-l,l,y,x,-l,y,x)}
 put(p,new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.LineBasicMaterial({color:0x244333})))
}
screen(filter,1.043,1.651,29);box(filter,.25,.055,.17,sage,0,1.65,1)
for(let i=0;i<240;i++){let a=rand()*pi,r=1.29*Math.sqrt(rand());mesh(i%2?full:earth,new T.IcosahedronGeometry(.014+rand()*.036),[0x845139,0x38221b,0x996c4c][i%3],Math.cos(a)*r,3.08,Math.sin(a)*r*(i%2?1:-1))}
// Hojas curvas con nervadura central
for(let i=0;i<24;i++){
 let a=i*2.4,L=.85+rand()*.52,h=.32+i*.041,reach=.32+rand()*.27,angle=.1+i*.042;
 let g=group(earth);g.rotation.y=a;g.position.y=3.08
 tube(g,[[0,-.09,0],[reach*.32,h*.68,0],[reach,h,0]],.018,0x537638)
 let geom=new T.PlaneGeometry(1,1,10,24),v=geom.attributes.position,vein=[]
 for(let k=0;k<v.count;k++){let t=Math.min(1,Math.max(0,.5-v.getY(k))),s=v.getX(k)*2,w=Math.sin(pi*Math.pow(t,.84))**.75,x=reach+L*t*Math.cos(angle),y=h+L*(t*Math.sin(angle)+.23*Math.sin(t*pi)-.21*t*t);v.setXYZ(k,x,y+.11*s*s*w,s*w*L*.32);if(s==0&&k%22==5)vein.push([x,y+.006,0])}
 geom.computeVertexNormals();mesh(g,geom,[0x296135,0x558636,0x327441,0x719c41,0x205837][i%5]);tube(g,vein,.006,0x9bb75b)
}
const glass=mat(0xb6dcdd,{transparent:true,opacity:.29,depthWrite:false,roughness:.18})
box(drawer,1.96,.72,1.87,glass,0,.414,0,.09)
const water=box(drawer,1.88,.62,1.8,mat(0x32b7de,{transparent:true,opacity:.86}),0,.1,0,.04)
box(drawer,.72,.145,.18,sage,0,.54,.99,.06)
function texture(w,h,paint){let el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'));let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
let tx=texture(256,512,c=>{c.fillStyle='#17392f';c.font='bold 42px Arial';for(let i=1;i<=5;i++){let y=493-i*89;c.fillRect(10,y,54,6);c.fillText(i*100,78,y+16)}})
mesh(drawer,new T.PlaneGeometry(.36,.68),new T.MeshBasicMaterial({map:tx,transparent:true}),-.7,.43,.947).renderOrder=4
for(let i=0;i<4;i++){
 let q=group(lid);q.rotation.y=i*pi/2
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.94,.928,.94,.94,.928,.94,.14,.796,.14,-.14,.796,.14],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();mesh(q,g,sage)
 box(q,1.93,.17,.052,sage,0,.847,.94)
}
screen(lid,.196,.8,12)
let shadow=texture(256,256,c=>{let a=c.createRadialGradient(128,128,10,128,128,127);a.addColorStop(0,'#16241888');a.addColorStop(.57,'#16241842');a.addColorStop(1,'#16241800');c.fillStyle=a;c.fillRect(0,0,256,256)})
mesh(scene,new T.PlaneGeometry(5,4.8),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),0,0,0).rotation.x=-pi/2
// Estado y transiciones del ensayo
let mode,angle,elev,zoom,out,amount,total,drained,anim,from,to,time,duration,first,progress,dirty=true,drag
const tabs=[...document.querySelectorAll('nav button')],clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const drops=Array.from({length:60},()=>mesh(scene,new T.SphereGeometry(.036,8,6),new T.MeshBasicMaterial({color:0x099edb})))
function center(){angle=[.48,0,.34][mode];elev=[.25,.055,.39][mode];zoom=1;dirty=true}
function view(m){
 mode=m;center();tabs.forEach((b,i)=>{b.classList.toggle('on',i==m);b.setAttribute('aria-pressed',i==m)})
 shell.visible=full.visible=m!=1;half.visible=cut.visible=m==1
 earth.position.y=m==2?4.25:0;filter.position.y=m==2?3.73:0;shell.position.y=m==2?.72:0;pot.position.y=m==2?.85:0
 lid.position.y=m==2?.43:0
 $('labels').innerHTML=(m==2?['Planta y tierra','Filtro interior','Maceta','Base perforada','Soporte','Tapa con malla','Depósito']:m==1?['Raíces','Filtro','Aire','Depósito']:[]).map(s=>'<span>'+s+'</span>').join('')
 $('desc').textContent=['Sigue el agua desde la tierra hasta el cajón y retíralo sin mover la maceta.','La malla retiene tierra. El agua cruza el fondo perforado y cae por un espacio ventilado de 3 cm propuestos.','La malla interior retiene partículas. La segunda cubre la entrada del depósito. El soporte carga el peso de la planta.'][m]
 refresh()
}
function refresh(){
 let busy=!!anim,limit=amount+Math.round(+$('dose').value*.3)>500
 $('qty').textContent=$('dose').value+' ml'
 $('dose').disabled=busy||out||mode==2
 $('pour').disabled=busy||out||limit||mode==2
 $('pull').disabled=busy||mode==2;$('pull').textContent=out?'Insertar cajón':'Extraer cajón'
 $('empty').disabled=busy||!out||!amount
 tabs[2].disabled=busy||out
 $('status').textContent=anim?({pour:progress<.32?'Regando':'Drenando',move:'En movimiento',empty:'Vaciando'})[anim]:out?'Extraído':mode==2?'Desmontado':'En posición'
 $('note').textContent=busy?'Espera a que termine la animación.':mode==2?'Vuelve a Exterior o Corte interno para regar.':out?(amount?'Vacía el depósito antes de volver a usarlo.':'Vuelve a insertar el cajón para regar.'):limit?'No hay capacidad suficiente. Reduce el riego o vacía el depósito.':'Drenaje simulado del 30 %. Valor ilustrativo.'
 dirty=true
}
function reset(){anim='';out=false;amount=total=drained=0;drawer.position.z=0;drawer.rotation.x=0;$('dose').value=300;drops.forEach(d=>d.visible=false);view(0)}
tabs.forEach((b,i)=>b.onclick=()=>view(i));$('reset').onclick=reset;$('dose').oninput=refresh
function play(name,ms,target){anim=name;first=performance.now();duration=ms;progress=0;from=amount;to=target;refresh()}
$('pour').onclick=()=>{let n=+$('dose').value;total+=n;play('pour',4400,amount+Math.round(n*.3))}
$('pull').onclick=()=>{center();angle=.54;elev=.37;play('move',950,amount)}
$('empty').onclick=()=>play('empty',1600,0)
function tick(now){
 let t=progress=clamp((now-first)/duration,0,1),s=t*t*(3-2*t)
 if(anim=='move')drawer.position.z=2.15*(out?1-s:s)
 if(anim=='empty'){drawer.rotation.x=.35*Math.sin(t*pi);amount=Math.round(from*(1-s))}
 if(anim=='pour'){
  if(t>.32&&$('status').textContent!='Drenando')refresh()
  amount=from+Math.round((to-from)*clamp((t-.44)/.56,0,1))
 }
 drops.forEach((d,i)=>{
  let u=(t*4+i*.173)%1,a=i*2.4,r=.25+.67*(i%7)/7
  d.visible=false;d.scale.y=1.8
  if(anim=='pour'){
   if(i<24&&t<.36){d.visible=true;d.position.set(.69+.18*Math.sin(a),3.1+1.84*(1-u*u),.63+.19*Math.cos(a))}
   if(i>=24&&i<39&&mode==1&&t>.16&&t<.62){d.visible=true;d.position.set((i%5-2)*.29,3.07-u*1.5,.085)}
   if(i>=39&&t>.32&&t<.98){d.visible=true;let f=1-clamp((u-.48)/.4,0,1);d.position.set((i%5-2)*.29*f,u<.48?1.51-.62*(u/.48)**2:u<.88?.8+.09*f:.8-(u-.88)*4,.29*(1+Math.floor(i/5)%2)*f)}
  }
 })
 if(t>=1){if(anim=='move')out=!out;if(anim=='pour')drained+=to-from;amount=to;anim='';refresh()}
}
function render(){
 let w=V.clientWidth,h=V.clientHeight,ratio=w/h,k=drawer.position.z/2.15
 let span=Math.max(mode==2?12.45:7.75,(mode==2?5:4.7+k)/ratio)/zoom
 camera.top=span/2;camera.bottom=-span/2;camera.right=span*ratio/2;camera.left=-camera.right;camera.updateProjectionMatrix()
 let target=new T.Vector3(0,mode==2?4.79:2.67,k*.86)
 camera.position.set(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev)).multiplyScalar(20).add(target);camera.lookAt(target)
 water.visible=amount>0;water.scale.y=amount/500;water.position.y=.083+.31*amount/500
 $('ml').textContent=amount;$('fill').style.width=amount/5+'%'
 $('total').textContent='Aplicados · '+total+' ml';$('drain').textContent='Drenados · '+(drained+(anim=='pour'?amount-from:0))+' ml'
 renderer.render(scene,camera)
 let last=-10
 Array.from($('labels').children).forEach((b,i)=>{
  let y=(mode==2?[7.5,5.38,3.78,2.42,1.76,1.26,.45]:[2.55,1.66,1.19,.47])[i]
  let pt=new T.Vector3(0,y,i==3&&mode==1?k*2.15:0).project(camera)
  let pos=Math.max(last+29,(1-pt.y)*h/2);last=pos
  b.style.top=pos+'px';b.style.left=Math.min(w-b.offsetWidth-8,w/2+1.32*h/span)+'px';b.hidden=pos<68||pos>h-66||Math.abs(angle)>.95||elev>.68||k>.05
 })
}
function frame(now){if(anim){tick(now);dirty=true}if(dirty){render();dirty=false}requestAnimationFrame(frame)}
function resize(){renderer.setSize(V.clientWidth,V.clientHeight);dirty=true}
new ResizeObserver(resize).observe(V)
V.onpointerdown=e=>{V.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,elev]}
V.onpointermove=e=>{if(!drag)return;angle=drag[2]-(e.clientX-drag[0])*.012;elev=clamp(drag[3]+(e.clientY-drag[1])*.009,-.1,1.38);dirty=true}
V.onlostpointercapture=()=>drag=null
function scale(n){zoom=clamp(zoom*n,.6,2.6);dirty=true}
$('home').onclick=center;$('minus').onclick=()=>scale(.84);$('plus').onclick=()=>scale(1.19)
V.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.91:1.1)}
reset();resize();frame(0)
}
start()

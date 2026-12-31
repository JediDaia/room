'use strict';
const $=id=>document.getElementById(id), body=document.body,wide=matchMedia('(min-aspect-ratio:1/1)');
const read=k=>{try{return localStorage.getItem('vecher.'+k)}catch{return null}},save=(k,v)=>{try{localStorage.setItem('vecher.'+k,v)}catch{}};
const heart='<svg viewBox="0 0 24 24"><path d="M12 21C8 18 2 14 2 8.4 2 2 9 1 12 6 15 1 22 2 22 8.4 22 14 16 18 12 21Z"/></svg>';
let scene='home',fromSeat=false,prev,timeout,motionTimer;
const sceneRoots=[['home',$('room')],...Array.from(document.querySelectorAll('.scene'),el=>[el.id,el])];
function loadScene(to){
 const el=$(to);
 if(['seat','city','dog'].includes(to)){
  el.classList.add('scene-loaded');
  for(const im of el.querySelectorAll('img[data-src]')){
   im.src=im.dataset.src;im.removeAttribute('data-src');
   if(im.decode)im.decode().catch(()=>{});
  }
 }
 if(to==='phone'){
  $('feed').classList.add('avatars-loaded');
  for(const im of $('feed').querySelectorAll('img[data-src]')){im.src=im.dataset.src;im.removeAttribute('data-src')}
 }
}
function syncMotion(previous){
 clearTimeout(motionTimer);
 for(const [id,el] of sceneRoots)el.classList.toggle('motion-paused',document.hidden||(id!==scene&&id!==previous));
 updateSnow();
 motionTimer=setTimeout(()=>{
  for(const [id,el] of sceneRoots)el.classList.toggle('motion-paused',document.hidden||id!==scene);
  updateSnow();
  body.classList.toggle('overlay-covered',scene==='art'||scene==='phone');
 },700);
}
document.addEventListener('visibilitychange',()=>{
 body.classList.toggle('page-hidden',document.hidden);
 syncMotion(null);
});
const overlayBackdrop=$('overlayBackdrop');
const backdropImages=new Map();
function backdropImage(src){
 if(!backdropImages.has(src)){
  const im=new Image();im.decoding='async';im.src=src;backdropImages.set(src,im);
  im.addEventListener('load',()=>{if((scene==='art'||scene==='phone')&&src.startsWith(wide.matches?'wide':'room'))prepareOverlay()});
 }
 return backdropImages.get(src);
}
function coverImage(ctx,im,x,y,w,h){
 if(!im||!im.complete||!im.naturalWidth)return;
 const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
 ctx.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function radialLight(ctx,x,y,rx,ry,opacity,stops){
 if(!rx||!ry||!opacity)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=opacity;
 ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 for(const [offset,color] of stops)g.addColorStop(offset,color);
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
// Composite the covered room once, so drawing does not repeatedly blur or blend the background.
function prepareOverlay(){
 const orientation=wide.matches?'wide':'room',w=innerWidth,h=innerHeight;
 const scale=Math.min(1,720/Math.max(w,h));
 const canvas=overlayBackdrop;
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const c=canvas.getContext('2d');
 c.setTransform(scale,0,0,scale,0,0);
 c.fillStyle='#342527';c.fillRect(0,0,w,h);
 coverImage(c,backdropImage(orientation+'-bg.jpg'),-w*.1,-h*.1,w*1.2,h*1.2);
 const stage=$('stage'),s=stage.getBoundingClientRect();
 const soft=backdropImage(orientation+'-soft.jpg');
 const im=soft.complete&&soft.naturalWidth?soft:stage.querySelector('.painting');
 c.save();c.beginPath();c.rect(s.left,s.top,s.width,s.height);c.clip();
 if(im.complete&&im.naturalWidth)c.drawImage(im,s.left,s.top,s.width,s.height);
 if(typeof paper!=='undefined'&&!empty){
  c.save();
  const e=$('easel').getBoundingClientRect();
  c.translate(e.left+e.width/2,e.top+e.height/2);
  if(wide.matches){c.transform(1,0,Math.tan(-5*Math.PI/180),1,0,0);c.rotate(4*Math.PI/180)}
  else c.rotate(9*Math.PI/180);
  const ew=wide.matches?s.width*.068:s.width*.132,eh=wide.matches?s.height*.15:s.height*.0725;
  c.translate(-ew/2,-eh/2);
  c.fillStyle='#f9dfbe';c.fillRect(0,0,ew,eh);
  c.drawImage(paper,0,0,ew,eh);
  c.restore();
 }
 if(body.dataset.light==='1'||body.dataset.light==='2'){
  c.globalCompositeOperation='multiply';c.fillStyle=body.dataset.light==='1'?'#776999':'#353253';
  c.fillRect(s.left,s.top,s.width,s.height);c.globalCompositeOperation='source-over';
 }
 if(body.dataset.light==='0'){
  const lamp=$('lights').querySelector('.lamp');
  if(lamp){
   const lw=lamp.offsetWidth,lh=lamp.offsetHeight;
   radialLight(c,s.left+(wide.matches?.62:.64)*s.width,s.top+.26*s.height,lw/2,lh/2,.6,[[0,'#ffc17160'],[1,'#ffc17100']]);
  }
 }
 if(!$('lights').classList.contains('dim')){
  for(const bulb of $('lights').querySelectorAll('.bulb')){
   const x=s.left+parseFloat(bulb.style.left)/100*s.width,y=s.top+parseFloat(bulb.style.top)/100*s.height;
   const r=s.width*(wide.matches?.032:.05)/2;
   radialLight(c,x,y,r,r,.485,[[0,'#ffebadbb'],[.34,'#ff9c3352'],[1,'#ff9c3300']]);
  }
 }
 c.restore();
 c.fillStyle='#21141b9c';c.fillRect(0,0,w,h);
}
window.addEventListener('resize',()=>{if(scene==='art'||scene==='phone')prepareOverlay()});
function show(to){
 const previous=scene;
 if(previous==='art'&&to!=='art')flushArt();
 loadScene(to);
 fromSeat=scene==='seat'&&to==='city';
 if(scene==='home')prev=document.activeElement;
 scene=body.dataset.scene=to;
 $('room').inert=to!=='home';
 for(const p of document.querySelectorAll('.scene')){p.classList.toggle('active',p.id===to);p.inert=p.id!==to}
 $('exit').hidden=to==='home';
 if(seenWelcome==='1'||welcome.hidden)help.hidden=to!=='home';
 if(to!=='home')body.classList.remove('hints');
 const overlay=to==='art'||to==='phone';
 if(overlay)prepareOverlay();
 overlayBackdrop.classList.toggle('active',overlay);
 body.classList.remove('overlay-covered');
 syncMotion(previous!==to?previous:null);
 if(to==='city')center();
 if(to!=='home')$('exit').focus({preventScroll:true});else if(prev)prev.focus({preventScroll:true});
}
function back(){show(fromSeat?'seat':'home')}
$('lean').onclick=()=>show('city');$('exit').onclick=back;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scene!=='home')back()});
for(const id of ['phone','art'])$(id).onclick=e=>{if(e.target===$(id))back()};
function awake(){body.classList.remove('idle');clearTimeout(timeout);timeout=setTimeout(()=>body.classList.add('idle'),5000)}
awake();for(const ev of ['pointermove','pointerdown','keydown'])document.addEventListener(ev,awake);
const track=$('track');
track.volume=.65;
$('music').onclick=()=>{if(track.paused){if(!track.getAttribute('src'))track.src='lofi.mp3';track.play().catch(()=>{})}else track.pause()};
for(let ev of ['playing','pause','error'])track.addEventListener(ev,()=>{
 $('music').setAttribute('aria-pressed',String(!track.paused));$('music').ariaLabel=track.paused?'Включить лоу-фай':'Пауза'
});
const city=$('outside');
function center(){city.scrollLeft=(city.scrollWidth-city.clientWidth)/2}
city.firstChild.onload=center;
let drag;
city.onpointerdown=e=>{if(e.pointerType==='mouse'){city.setPointerCapture(e.pointerId);drag=e.clientX+city.scrollLeft}};
city.onpointermove=e=>{if(drag!=null)city.scrollLeft=drag-e.clientX};city.onlostpointercapture=()=>drag=null;
const spots=[
['city','Посмотреть в окно',[0,6,21,26],[4,2,18,40]],
['seat','Сесть в кресло',[5,32,25,17],[15,40,16,25]],
['seat','Устроиться поудобнее',[62,46,36,20],[60,62,21,25]],
['seat','Отдохнуть',[46,29,30,16],[46,35,31,26]],
['tree','Гирлянда',[30,19,15,20],[31,18,12,39]],
['art','Рисовать',[75,29,24,17],[77,28,21,30]],
['lamp','Изменить свет',[54,20,19,9],[57,19,12,16]],
['dog','Погладить Бусинку',[19,62,41,15],[20,71,26,20]],
['seat','Взять чай',[78,67,15,8],[80,73,9,12]],
['phone','Почитать ленту',[85,74,15,10],[86,79,13,17]]
];
body.dataset.light=read('light')||'0';
function layout(){
 const w=wide.matches;
 $('targets').replaceChildren();
 for(const [key,label,narrow,broad] of spots){
 let [x,y,a,b]=w?broad:narrow,btn=document.createElement('button');
 btn.className='spot';btn.ariaLabel=label;btn.style.cssText='left:'+x+'%;top:'+y+'%;width:'+a+'%;height:'+b+'%;min-width:40px;min-height:40px';
 btn.onclick=()=>{if(key==='lamp'){body.dataset.light=(Number(body.dataset.light)+1)%3;save('light',body.dataset.light)}
 else if(key==='tree')$('lights').classList.toggle('dim');else show(key)};
 $('targets').append(btn)
 }
 $('lights').innerHTML='<i class="lamp"></i>';
 let pts=w?[[599,181],[585,273],[608,260],[632,290],[572,329],[612,319],[558,352],[600,366],[658,357],[546,397],[602,399],[649,390],[561,438],[621,456],[667,442]]:[[336,342],[330,409],[359,411],[355,435],[306,453],[345,457],[370,471],[305,495],[361,502],[391,507],[314,535],[365,548],[297,571],[344,583],[379,577]];
 for(let [x,y] of pts){let p=document.createElement('i');p.className='bulb';p.style.cssText='left:'+100*x/(w?1672:941)+'%;top:'+100*y/(w?941:1672)+'%;animation-delay:-'+Math.random()*10+'s';$('lights').append(p)}
}
layout();wide.onchange=()=>{layout();if(scene==='art'||scene==='phone')prepareOverlay()}
// Render only the visible scenes' snow, using one canvas per snow layer.
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
const snowLayers=[];
let snowFrame=0,lastSnowTime=0;
for(const [id,num,speed,max] of [['smallSnow',42,7,2],['nearSnow',90,11,3],['bigSnow',175,12,4]]){
 const area=$(id),canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');area.append(canvas);
 const layer={id,root:id==='smallSnow'?$('room'):area.closest('.scene'),area,canvas,ctx:canvas.getContext('2d'),width:0,height:0,ratio:1,time:0,flakes:[]};
 for(let i=0;i<num;i++){
  const size=.65+Math.random()*max;
  layer.flakes.push({size,x:Math.random(),opacity:.24+Math.random()*.57,duration:speed*(.85+Math.random()),delay:Math.random()*30});
 }
 snowLayers.push(layer);
 new ResizeObserver(()=>{
  const width=area.clientWidth,height=area.clientHeight,ratio=Math.min(window.devicePixelRatio||1,2);
  if(layer.width===width&&layer.height===height&&layer.ratio===ratio)return;
  layer.width=width;layer.height=height;layer.ratio=ratio;
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  drawSnow(layer);
 }).observe(area);
}
function drawSnow(layer){
 const {ctx,width,height,ratio}=layer;
 ctx.setTransform(1,0,0,1,0,0);
 if(layer.previous&&!reducedMotion.matches&&width&&height){
  for(const p of layer.previous)ctx.clearRect(p[0],p[1],p[2],p[2]);
 }else ctx.clearRect(0,0,layer.canvas.width,layer.canvas.height);
 layer.previous=[];
 if(reducedMotion.matches||!width||!height)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#fff9ef';
 const fall=height+27;
 for(const f of layer.flakes){
  const t=((layer.time+f.delay)%f.duration)/f.duration;
  let x,y;
  if(t<.35){const k=t/.35;x=-9*k;y=-8+(fall*.35+8)*k}
  else if(t<.75){const k=(t-.35)/.4;x=-9+17*k;y=fall*(.35+.4*k)}
  else{const k=(t-.75)/.25;x=8-14*k;y=fall*(.75+.25*k)}
  const cx=f.x*width+f.size/2+x,cy=-12+f.size/2+y;
  ctx.globalAlpha=f.opacity;ctx.beginPath();
  ctx.arc(cx,cy,f.size/2,0,Math.PI*2);ctx.fill();
  const rr=(f.size/2+2)*ratio;
  layer.previous.push([Math.floor(cx*ratio-rr),Math.floor(cy*ratio-rr),Math.ceil(rr*2+2)]);
 }
 ctx.globalAlpha=1;
}
function snowVisible(layer){return !document.hidden&&!reducedMotion.matches&&!layer.root.classList.contains('motion-paused')}
function snowTick(now){
 snowFrame=0;
 const dt=lastSnowTime?Math.min((now-lastSnowTime)/1000,.1):0;
 lastSnowTime=now;
 let active=false;
 for(const layer of snowLayers){
  if(!snowVisible(layer))continue;
  layer.time+=dt;drawSnow(layer);active=true;
 }
 if(active)snowFrame=requestAnimationFrame(snowTick);else lastSnowTime=0;
}
function updateSnow(){
 if(snowFrame)cancelAnimationFrame(snowFrame);
 snowFrame=0;lastSnowTime=0;
 if(snowLayers.some(snowVisible))snowFrame=requestAnimationFrame(snowTick);
 if(reducedMotion.matches)for(const layer of snowLayers)drawSnow(layer);
}
reducedMotion.addEventListener('change',updateSnow);
syncMotion(null);
for(let el of document.querySelectorAll('.steam'))el.innerHTML='<i></i><i style="animation-delay:-1.8s"></i><i style="animation-delay:-3.6s"></i>';
let last=0,px=0,py=0;
function pet(x,y){
 last=Date.now();px=x;py=y;const h=document.createElement('span');h.className='love';h.innerHTML=heart;
 h.style.cssText='left:'+x+'px;top:'+y+'px;--shift:'+(Math.random()*42-34)+'px';
 $('dog').append(h);setTimeout(()=>h.remove(),1900)
}
$('stroke').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);pet(e.clientX,e.clientY)};
$('stroke').onpointermove=e=>{if(e.buttons&&Date.now()-last>320&&Math.hypot(px-e.clientX,py-e.clientY)>17)pet(e.clientX,e.clientY)};
$('stroke').onclick=e=>{if(e.detail===0)pet(innerWidth/2,innerHeight*.45)};
const petLines=['зажмурилась от удовольствия','вильнула хвостом во сне','прищурилась и вздохнула','уткнулась носом в лапы','ей тепло рядом с тобой'];
let petCount=0,petTimer=0;
function petNote(){
 const note=$('petNote');note.lastChild.textContent=petLines[petCount++%petLines.length];
 note.classList.add('awake');clearTimeout(petTimer);
 petTimer=setTimeout(()=>{note.classList.remove('awake');note.lastChild.textContent='спит и тихонько сопит'},2600);
}
$('stroke').addEventListener('pointerdown',petNote);$('stroke').addEventListener('click',e=>{if(e.detail===0)petNote()});
const avatarCount=17;
const avatarIndex={zhenya:0,mira:1,lev:2,nina:3,sonya:4,businka:5,sketch:6,city:7,tree:8,gifts:9,cup:10,shelf:11,lamp:12,phone:13,tangerine:14,clock:15,olga:16,you:6};
const authors={
 zhenya:{name:'Женя',handle:'@zhenya',av:'zhenya'},
 businka:{name:'Бусинка',handle:'@businka',av:'businka'},
 spb:{name:'Санкт-Петербург',handle:'@spb',av:'city'},
 box:{name:'Коробка «Разное»',handle:'@raznoe',av:'gifts'},
 tree:{name:'Ёлка',handle:'@elka',av:'tree'},
 mira:{name:'Мира',handle:'@mira.tea',av:'mira'},
 lev:{name:'Лев',handle:'@lev.books',av:'lev'},
 nina:{name:'Нина',handle:'@nina.walks',av:'nina'},
 sonya:{name:'Соня',handle:'@sonya.draws',av:'sonya'},
 cup:{name:'Чашка на подоконнике',handle:'@tea',av:'cup'},
 shelf:{name:'Книжная полка',handle:'@polka',av:'shelf'},
 tangerine:{name:'Мандарины',handle:'@mandariny',av:'tangerine'},
 clock:{name:'Куранты',handle:'@kuranty',av:'clock'},
 olga:{name:'Ольга с пятого',handle:'@olga.pirozhki',av:'olga'},
 you:{name:'Ты',handle:'',av:'you'}
};
// Original notes keep their ids, so likes saved by the previous version stay on the same posts.
const posts=[
 {id:'p0',by:'zhenya',time:'21:04',likes:14,text:'У меня есть любимый момент. Когда ты уже рассказала что-то смешное, а сама ещё смеёшься. Я в этот момент обычно просто на тебя смотрю.',replies:[
  {id:'p0r1',by:'mira',time:'21:19',text:'это очень видно со стороны, кстати. он правда просто смотрит.'},
  {id:'p0r2',by:'zhenya',time:'21:26',text:'меня раскрыли.'}
 ]},
 {id:'p1',by:'businka',time:'22:02',likes:23,text:'она сказала «подвинься» и я подвинулась.\n\nтеперь у неё 8 сантиметров кровати.',replies:[
  {id:'p1r1',by:'zhenya',time:'22:10',text:'Бусинка, ты заняла всю подушку. я видел.'},
  {id:'p1r2',by:'businka',time:'22:12',text:'это была стратегическая подушка.'},
  {id:'p1r3',by:'tree',time:'22:30',text:'подтверждаю. подушка была стратегическая.'}
 ]},
 {id:'p2',by:'spb',time:'22:15',likes:31,text:'Спрашивали, будет ли солнце в декабре.\n\nСудя по тому, что она сейчас читает этот пост, будет.'},
 {id:'p3',by:'zhenya',time:'23:10',likes:18,text:'Мне с тобой нравится даже по отдельности заниматься своими делами в одной комнате. Особенно когда ты вдруг показываешь мне какую-нибудь дичь в телефоне.'},
 {id:'p4',by:'box',time:'23:37',likes:11,text:'Внутри меня паспорт, ложка, три зарядки и ещё одна коробка «Разное».\n\nЯ тоже не понимаю, как мы сюда попали.',replies:[
  {id:'p4r1',by:'shelf',time:'23:45',text:'у меня на верхней полке тоже коробка. в ней только одна перчатка.'},
  {id:'p4r2',by:'box',time:'23:50',text:'вторая, наверное, у меня. проверю после праздников.'}
 ]},
 {id:'p5',by:'businka',time:'00:03',likes:27,text:'проверила, не упало ли что-нибудь вкусное на кухне.\n\nпока писала, могло упасть.',replies:[
  {id:'p5r1',by:'box',time:'00:08',text:'ничего не падало. я бы услышала.'},
  {id:'p5r2',by:'businka',time:'00:09',text:'проверю ещё раз. на всякий случай.'}
 ]},
 {id:'p6',by:'tree',time:'00:14',likes:8,text:'Стою нарядная, ничего не делаю. Все довольны.\n\nМогу поделиться опытом.'},
 {id:'p7',by:'zhenya',time:'00:41',likes:21,text:'Знаешь, что я бы сейчас сделал? Поправил тебе одеяло, лёг рядом и сложил бы на тебя свои холодные ноги.\n\nНу ладно, сначала согрел бы.'},
 {id:'p8',by:'businka',time:'01:18',likes:34,text:'если она уснёт, я тут посижу.'},
 {id:'p9',by:'zhenya',time:'01:47',likes:42,text:'Я хотел, чтобы у тебя было место, где можно просто побыть. Даже когда вокруг коробки, пакеты и тридцать чатов.\n\nОбнимаю тебя.'}
];
const newYearPosts=[{"id":"ny1","by":"businka","time":"23:46","likes":58,"text":"31 декабря. каждый, кто заходит на кухню, говорит: «Бусинка, не сейчас».\n\nа когда? в следующем году?","replies":[{"id":"ny1r1","by":"zhenya","time":"23:47","text":"Бусинка, ты уже съела два кусочка морковки."},{"id":"ny1r2","by":"businka","time":"23:48","text":"это была проверка качества морковки."},{"id":"ny1r3","by":"zhenya","time":"23:49","text":"а третий кусочек почему у тебя на лапе?"},{"id":"ny1r4","by":"businka","time":"23:50","text":"повторная проверка. независимая."}]},{"id":"ny2","by":"mira","time":"23:44","likes":36,"text":"Опрос государственной важности. С чего начнёшь новогодний стол?","poll":[["Оливье",48],["Мандарины",35],["Чай и плед",41],["Всё сразу",67]],"replies":[{"id":"ny2r1","by":"lev","time":"23:45","text":"Оливье. Я человек традиций."},{"id":"ny2r2","by":"mira","time":"23:46","text":"ты в прошлом году ел его три дня подряд"},{"id":"ny2r3","by":"lev","time":"23:47","text":"вот поэтому и традиции."},{"id":"ny2r4","by":"nina","time":"23:48","text":"а я за мандарины. уже пахнет весь подъезд 🍊"}]},{"id":"ny3","by":"zhenya","time":"23:39","likes":64,"text":"Все готовятся к полуночи. Бусинка уже начала отмечать: забралась на кровать и отказалась двигаться до января.","image":{"src":"feed-businka.jpg?v=20261231-2","alt":"Бусинка отдыхает на кровати в новогодний вечер","width":560,"height":356},"replies":[{"id":"ny3r1","by":"sonya","time":"23:40","text":"она даже не шевельнула ухом, когда я вошла"},{"id":"ny3r2","by":"businka","time":"23:41","text":"я шевельнула. внутренне."},{"id":"ny3r3","by":"sonya","time":"23:42","text":"прости, что не заметила внутреннее движение уха"}]},{"id":"ny4","by":"tangerine","time":"23:33","likes":29,"text":"Купили килограмм мандаринов «на всякий случай».\n\nСлучай наступил в 11:04."},{"id":"ny5","by":"olga","time":"23:26","likes":47,"text":"Девочки, мальчики, я опять сделала таз оливье. Нас будет четверо. Бусинка пятая, но ей нельзя.\n\nЕсть желающие прийти с контейнером 1 января?","replies":[{"id":"ny5r1","by":"mira","time":"23:27","text":"я приду! беру два контейнера"},{"id":"ny5r2","by":"olga","time":"23:28","text":"бери три, я ещё селёдку под шубой сделала"},{"id":"ny5r3","by":"zhenya","time":"23:29","text":"Ольга, а можно я принесу пустую тару уже сегодня?"},{"id":"ny5r4","by":"olga","time":"23:30","text":"Женя, ты вчера приносил пустую тару и ушёл с пирожками"},{"id":"ny5r5","by":"zhenya","time":"23:31","text":"у тебя очень гостеприимная квартира"}]},{"id":"ny6","by":"tree","time":"23:19","likes":41,"text":"Мои планы на 2027:\n1. Стоять ровно.\n2. Не осыпаться.\n3. Выдержать Бусинку, которая каждый вечер нюхает нижние ветки.","replies":[{"id":"ny6r1","by":"businka","time":"23:20","text":"я проверяю, не появились ли подарки."},{"id":"ny6r2","by":"tree","time":"23:21","text":"подарки под ёлкой, а ты нюхаешь мои ветки."},{"id":"ny6r3","by":"businka","time":"23:22","text":"для порядка."}]},{"id":"ny7","by":"lev","time":"23:11","likes":33,"text":"Включил «Иронию судьбы» для фона. Через десять минут уже повторял реплики вслух. Соседка через стену договорила за меня следующую фразу.","replies":[{"id":"ny7r1","by":"nina","time":"23:12","text":"это и есть новогоднее чудо"},{"id":"ny7r2","by":"lev","time":"23:13","text":"теперь думаю постучать и предложить досмотреть вместе"},{"id":"ny7r3","by":"nina","time":"23:14","text":"постучи. только не в 23:59"}]},{"id":"ny8","by":"sonya","time":"23:02","likes":38,"text":"Заворачивала подарок 40 минут. Скотч прилип к рукам, к волосам и, кажется, к моей душе.\n\nБусинка подошла и легла прямо в подарочный пакет.","replies":[{"id":"ny8r1","by":"businka","time":"23:03","text":"пакет был удобный."},{"id":"ny8r2","by":"sonya","time":"23:04","text":"там должен был лежать свитер"},{"id":"ny8r3","by":"businka","time":"23:05","text":"свитер менее пушистый."},{"id":"ny8r4","by":"sonya","time":"23:06","text":"ладно, вручим тебя. свитер положим рядом"}]},{"id":"ny9","by":"clock","time":"22:52","likes":52,"text":"Куранты напоминают: до полуночи осталось совсем немного.\n\nЧек-лист: бокалы ✓ мандарины ✓ плед ✓ желание ✓\nБусинка на кровати ✓✓✓","countdown":true},{"id":"ny10","by":"nina","time":"22:42","likes":30,"text":"Составляю список обещаний на новый год. Пункт первый: не составлять слишком длинные списки.\n\nПока выполняется идеально.","replies":[{"id":"ny10r1","by":"lev","time":"22:43","text":"запиши ещё «спать нормально»"},{"id":"ny10r2","by":"nina","time":"22:44","text":"запишу 3 января. 1 и 2 буду восстанавливаться"},{"id":"ny10r3","by":"lev","time":"22:45","text":"разумный план"}]},{"id":"ny11","by":"spb","time":"22:30","likes":45,"text":"Петербург на 31 декабря: в одних окнах мигают гирлянды, в других люди в последний момент бегут за хлебом. Снег решил не вмешиваться и просто тихо идёт.","replies":[{"id":"ny11r1","by":"nina","time":"22:31","text":"это я бежала за хлебом"},{"id":"ny11r2","by":"spb","time":"22:32","text":"успела?"},{"id":"ny11r3","by":"nina","time":"22:33","text":"да. ещё взяла батарейки, потому что в прошлом году фонарик сел ровно в полночь"}]},{"id":"ny12","by":"box","time":"22:17","likes":22,"text":"Отчёт о новогодних поисках:\n— запаска для гирлянды: не найдена\n— свечи: найдены\n— зажигалка: найдена там, где её точно не было\n— носок без пары: наконец нашёл пару. Праздник уже удался.","replies":[{"id":"ny12r1","by":"shelf","time":"22:18","text":"пара лежала на мне весь год. я ждала подходящего момента."}]},{"id":"ny13","by":"zhenya","time":"22:00","likes":71,"text":"Не буду ничего обещать на весь год. Начну с маленького: сегодня до полуночи никуда не спешим, пьём чай и выбираем самый дурацкий новогодний фильм.","replies":[{"id":"ny13r1","by":"mira","time":"22:01","text":"можно я с вами на фильм?"},{"id":"ny13r2","by":"zhenya","time":"22:02","text":"конечно. Бусинка выделила одно место на краю дивана"},{"id":"ny13r3","by":"businka","time":"22:03","text":"я выделила половину подушки. не преувеличивай."},{"id":"ny13r4","by":"mira","time":"22:04","text":"беру половину подушки, спасибо, Бусинка"}]},{"id":"ny14","by":"olga","time":"21:42","likes":26,"text":"Если вы тоже в последний день года доделываете всё, что откладывали с января, знайте: вы не одни. Я только что наконец пришила пуговицу к пальто.\n\nИголкой. Без свидетелей. Горжусь.","replies":[{"id":"ny14r1","by":"sonya","time":"21:43","text":"я вчера дописала открытки за прошлый Новый год"},{"id":"ny14r2","by":"olga","time":"21:44","text":"отправила?"},{"id":"ny14r3","by":"sonya","time":"21:45","text":"исправила год. получилась винтажная открытка"}]},{"id":"ny15","by":"businka","time":"21:23","likes":49,"text":"с наступающим. я буду спать."}];
posts.unshift(...newYearPosts);
const replyIcon='<svg viewBox="0 0 24 24"><path d="M20.5 11.6a8 8 0 0 1-8.4 8 9 9 0 0 1-3.6-.8L4 20l1.3-4A7.8 7.8 0 0 1 4 11.6a8 8 0 0 1 8.2-8 8 8 0 0 1 8.3 8Z"/></svg>';
let savedReplies={};
try{savedReplies=JSON.parse(read('replies')||'{}')||{}}catch{savedReplies={}}
function plural(n,one,few,many){const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?one:a>=2&&a<=4&&(b<12||b>14)?few:many)}
function avatarEl(key,small){
 const a=document.createElement('div');a.className=small?'avatar small':'avatar';
 a.style.backgroundPosition=(avatarIndex[key]*100/(avatarCount-1))+'% 0';
 a.setAttribute('aria-hidden','true');return a;
}
function likeButton(id,base){
 const b=document.createElement('button');b.type='button';b.className='like';b.innerHTML=heart+'<span></span>';
 const count=b.lastChild;
 const paint=()=>{const on=b.getAttribute('aria-pressed')==='true';count.textContent=String(base+(on?1:0));b.ariaLabel=(on?'Не нравится':'Нравится')+', '+count.textContent};
 b.setAttribute('aria-pressed',read('like.'+id)||'false');paint();
 b.onclick=()=>{const value=String(b.getAttribute('aria-pressed')!=='true');save('like.'+id,value);b.setAttribute('aria-pressed',value);paint();
  b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')};
 return b;
}
function replyEl(r,mine){
 const who=authors[r.by]||authors.you,el=document.createElement('div');el.className='reply';
 el.append(avatarEl(who.av,true));
 const body=document.createElement('div'),meta=document.createElement('div');meta.className='meta';
 const name=document.createElement('b');name.textContent=who.name;
 if(who.handle){const handle=document.createElement('span');handle.textContent=who.handle;meta.append(name,handle)}else meta.append(name);
 const time=document.createElement('span');time.textContent='· '+(r.time||'');
 meta.append(time);
 const p=document.createElement('p');p.textContent=r.text;
 body.append(meta,p);el.append(body);
 if(mine)el.classList.add('mine');
 return el;
}
function pollEl(post){
 const box=document.createElement('div');box.className='poll';
 const key='poll.'+post.id;
 const render=()=>{
  const saved=read(key);
  const chosen=saved!==null&&saved!==''&&Number.isInteger(Number(saved))?Number(saved):-1;
  const voted=chosen>=0&&chosen<post.poll.length;
  const total=post.poll.reduce((sum,o,i)=>sum+o[1]+(voted&&i===chosen?1:0),0);
  box.replaceChildren();
  post.poll.forEach((option,i)=>{
   const b=document.createElement('button');b.type='button';b.className='poll-option';
   const pct=Math.round((option[1]+(voted&&i===chosen?1:0))/total*100);
   b.setAttribute('aria-pressed',String(voted&&i===chosen));
   if(voted){
    b.classList.add('voted');
    const bar=document.createElement('i');bar.style.width=pct+'%';b.append(bar);
   }
   const label=document.createElement('span');label.textContent=(voted&&i===chosen?'✓ ':'')+option[0];b.append(label);
   if(voted){const value=document.createElement('span');value.textContent=pct+'%';b.append(value)}
   b.onclick=()=>{save(key,String(i));render();box.children[i].focus({preventScroll:true})};
   box.append(b);
  });
  const foot=document.createElement('div');foot.className='poll-foot';
  foot.textContent=plural(total,'голос','голоса','голосов')+(voted?'':' · выбери вариант');
  box.append(foot);
 };
 render();return box;
}
function countdownEl(){
 const box=document.createElement('div');box.className='countdown';
 const label=document.createElement('span'),value=document.createElement('strong');
 box.append(label,value);
 const update=()=>{
  if(!document.getElementById('phone').classList.contains('active'))return;
  const now=new Date();
  // Moscow is UTC+3 throughout the year.
  const moscow=new Date(now.getTime()+3*3600000);
  const year=moscow.getUTCFullYear();
  const next=Date.UTC(year+1,0,1)-3*3600000;
  let sec=Math.max(0,Math.floor((next-now.getTime())/1000));
  if(moscow.getUTCMonth()===0&&moscow.getUTCDate()===1){
   label.textContent='С Новым годом!';value.textContent=String(year);return;
  }
  label.textContent='До '+String(year+1)+' по Москве';
  const d=Math.floor(sec/86400);sec%=86400;
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),ss=sec%60;
  value.textContent=(d?d+' д ':'')+[h,m,ss].map(n=>String(n).padStart(2,'0')).join(':');
 };
 update();
 setInterval(update,1000);

 return box;
}
function postEl(post){
 const who=authors[post.by],a=document.createElement('article');a.dataset.id=post.id;
 a.append(avatarEl(who.av));
 const body=document.createElement('div');body.className='post-body';
 const meta=document.createElement('div');meta.className='meta';
 const name=document.createElement('b');name.textContent=who.name;
 const handle=document.createElement('span');handle.textContent=who.handle;
 const time=document.createElement('span');time.textContent='· '+post.time;
 meta.append(name,handle,time);
 const p=document.createElement('p');p.textContent=post.text;
 const actions=document.createElement('div');actions.className='actions';
 const reply=document.createElement('button');reply.type='button';reply.className='reply-btn';reply.innerHTML=replyIcon+'<span>Ответить</span>';
 actions.append(likeButton(post.id,post.likes),reply);
 body.append(meta,p);
 if(post.image){
  const im=document.createElement('img');im.className='post-image';
  im.alt=post.image.alt;im.width=post.image.width;im.height=post.image.height;im.loading='lazy';im.decoding='async';
  im.dataset.src=post.image.src;
  body.append(im);
 }
 if(post.poll)body.append(pollEl(post));
 if(post.countdown)body.append(countdownEl());
 body.append(actions);
 const thread=document.createElement('div');thread.className='thread';
 const list=document.createElement('div');list.className='replies';
 const replies=(post.replies||[]).map(r=>replyEl(r,false));
 const mine=(Array.isArray(savedReplies[post.id])?savedReplies[post.id]:[]).filter(t=>typeof t==='string'&&t.trim()).map(t=>replyEl({by:'you',time:'только что',text:t},true));
 const all=replies.concat(mine);
 const folded=all.length>2;
 all.forEach((el,i)=>{if(folded&&i>=1)el.classList.add('folded');list.append(el)});
 if(all.length){
  thread.append(list);
  if(folded){
   const more=document.createElement('button');more.type='button';more.className='more';
   const hidden=all.length-1;more.textContent='Показать ещё '+plural(hidden,'ответ','ответа','ответов');
   more.onclick=()=>{const open=thread.classList.toggle('open');more.textContent=open?'Свернуть ответы':'Показать ещё '+plural(hidden,'ответ','ответа','ответов')};
   thread.append(more);
  }
  body.append(thread);
 }
 const form=document.createElement('form');form.className='reply-form';form.hidden=true;
 form.innerHTML='<input maxlength="240" placeholder="Написать ответ…" aria-label="Твой ответ"><button type="submit">Отправить</button>';
 form.onsubmit=e=>{
  e.preventDefault();const input=form.querySelector('input'),text=input.value.trim();if(!text)return;
  if(!Array.isArray(savedReplies[post.id]))savedReplies[post.id]=[];
  savedReplies[post.id].push(text);save('replies',JSON.stringify(savedReplies));
  if(!thread.parentNode){thread.append(list);body.append(thread)}
  thread.classList.add('open');
  const el=replyEl({by:'you',time:'только что',text},true);el.classList.add('fresh');list.append(el);
  input.value='';form.hidden=true;
 };
 reply.onclick=()=>{form.hidden=!form.hidden;if(!form.hidden)form.querySelector('input').focus({preventScroll:true})};
 body.append(form);
 a.append(body);
 return a;
}
// Likes from the previous version were stored by position: like0 … like9.
posts.filter(p=>/^p\d$/.test(p.id)).forEach(p=>{const old=read('like'+p.id[1]);if(old!==null&&read('like.'+p.id)===null)save('like.'+p.id,old)});
for(const post of posts)$('posts').append(postEl(post));

// Gentle first-visit welcome, and a small "?" to see it again.
const welcome=$('welcome'),help=$('help');
let welcomeReturn=null,hintTimer=0;
function showHints(){
 clearTimeout(hintTimer);body.classList.add('hints');
 hintTimer=setTimeout(()=>body.classList.remove('hints'),6500);
}
function openWelcome(){
 welcomeReturn=document.activeElement;
 welcome.hidden=false;requestAnimationFrame(()=>welcome.classList.add('shown'));
 $('room').inert=true;help.hidden=true;
 $('welcomeEnter').focus({preventScroll:true});
}
function closeWelcome(){
 if(welcome.hidden)return;
 try{localStorage.setItem('room_onboarding_seen_v1','1')}catch{}
 welcome.classList.remove('shown');
 $('room').inert=false;
 setTimeout(()=>{welcome.hidden=true},320);
 if(scene==='home')help.hidden=false;
 showHints();
 if(welcomeReturn&&welcomeReturn.focus)welcomeReturn.focus({preventScroll:true});
}
$('welcomeSkip').onclick=closeWelcome;$('welcomeEnter').onclick=closeWelcome;
welcome.onclick=e=>{if(e.target===welcome)closeWelcome()};
help.onclick=openWelcome;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!welcome.hidden){e.stopPropagation();closeWelcome()}},true);
let seenWelcome=null;try{seenWelcome=localStorage.getItem('room_onboarding_seen_v1')}catch{}
if(seenWelcome==='1')help.hidden=false;else openWelcome();

const paper=$('paper'),ctx=paper.getContext('2d'),historyList=[];
let color,active=null,empty=true;
const tones=[['Уголь','#403538'],['Корица','#955333'],['Вишня','#ba454d'],['Мёд','#e6a348'],['Хвоя','#497963'],['Вечер','#43638b'],['Сирень','#98779d'],['Снег','#fffefa']];
function choose(b,c){color=c;for(let el of document.querySelectorAll('#colors button,#eraser'))el.setAttribute('aria-pressed',String(el===b))}
for(let [title,c] of tones){const b=document.createElement('button');b.ariaLabel=title;b.style.setProperty('--c',c);$('colors').append(b);b.onclick=()=>choose(b,c)}
$('colors').firstChild.click();$('eraser').onclick=()=>choose($('eraser'),null);
let artTimer=0,artDirty=false;
function setArtPreview(url){
 $('easel').style.backgroundImage=url?'url('+url+')':'none';$('easel').style.backgroundColor=url?'#f9dfbe':'transparent';$('easel').style.mixBlendMode=url?'normal':'multiply';
}
function flushArt(){
 clearTimeout(artTimer);artTimer=0;
 if(!artDirty)return;
 artDirty=false;
 const url=empty?'':paper.toDataURL();setArtPreview(url);save('art',url);
}
function preview(){
 artDirty=true;clearTimeout(artTimer);
 if(scene!=='art')flushArt();else artTimer=setTimeout(flushArt,1000);
}
window.addEventListener('pagehide',flushArt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushArt()});
const savedArt=read('art');
if(savedArt){let image=new Image();image.onload=()=>{if(!historyList.length&&empty){ctx.drawImage(image,0,0);empty=false;setArtPreview(savedArt)}};image.src=savedArt}
function snapshot(){if(historyList.length>=12)historyList.shift();historyList.push([ctx.getImageData(0,0,paper.width,paper.height),empty]);$('undo').disabled=false}
$('undo').disabled=true;
$('undo').onclick=()=>{if(!historyList.length)return;let [img,blank]=historyList.pop();ctx.putImageData(img,0,0);empty=blank;$('undo').disabled=!historyList.length;preview()};
$('clear').onclick=()=>{if(!empty){snapshot();ctx.clearRect(0,0,paper.width,paper.height);empty=true;preview()}};
function xy(e){let r=paper.getBoundingClientRect();return [(e.clientX-r.left)*paper.width/r.width,(e.clientY-r.top)*paper.height/r.height]}
let p;
function point(e){let q=xy(e);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(q[0]+.01,q[1]);ctx.stroke();p=q}
paper.onpointerdown=e=>{if(active!==null||(!color&&empty))return;paper.setPointerCapture(e.pointerId);active=e.pointerId;snapshot();empty=false;
 ctx.globalCompositeOperation=color?'source-over':'destination-out';ctx.strokeStyle=color||'#000';ctx.lineCap='round';ctx.lineWidth=+$('size').value*(color?1:2);p=xy(e);point(e)};
paper.onpointermove=e=>{if(active===e.pointerId)point(e)};
paper.onlostpointercapture=e=>{if(e.pointerId===active){active=null;ctx.globalCompositeOperation='source-over';preview()}};

// Warm the other scenes only after the first screen has finished loading.
function prefetchScenes(){
 const connection=navigator.connection;
 if(connection&&(connection.saveData||/(^|-)2g$/.test(connection.effectiveType||'')))return;
 const queue=['overlay','city','seat','dog'];
 const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:2000}):setTimeout(fn,300);
 function next(){
  if(document.hidden){setTimeout(()=>idle(next),1000);return}
  const to=queue.shift();if(!to)return;
  if(to==='overlay'){
   const im=backdropImage((wide.matches?'wide':'room')+'-soft.jpg');
   im.decode().catch(()=>{}).then(()=>setTimeout(()=>idle(next),300));return;
  }
  loadScene(to);
  const im=$(to).querySelector('img');
  Promise.resolve(im&&im.decode?im.decode():null).catch(()=>{}).then(()=>setTimeout(()=>idle(next),500));
 }
 idle(next);
}
if(document.readyState==='complete')setTimeout(prefetchScenes,1500);
else window.addEventListener('load',()=>setTimeout(prefetchScenes,1500),{once:true});

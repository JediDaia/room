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
  for(const av of document.querySelectorAll('[data-pic]')){
   av.style.backgroundImage='url('+av.dataset.pic+'.jpg)';av.removeAttribute('data-pic');
  }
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
['dog','Погладить пуделя',[19,62,41,15],[20,71,26,20]],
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
const posts=[
['Женя','У меня есть любимый момент. Когда ты уже рассказала что-то смешное, а сама ещё смеёшься. Я в этот момент обычно просто на тебя смотрю.','Ж'],
['Пудель','она сказала «подвинься» и я подвинулся.\n\nтеперь у неё 8 сантиметров кровати.','pet'],
['Санкт-Петербург','Спрашивали, будет ли солнце в декабре.\n\nСудя по тому, что она сейчас читает этот пост, будет.','sky'],
['Женя','Мне с тобой нравится даже по отдельности заниматься своими делами в одной комнате. Особенно когда ты вдруг показываешь мне какую-нибудь дичь в телефоне.','Ж'],
['Коробка «Разное»','Внутри меня паспорт, ложка, три зарядки и ещё одна коробка «Разное».\n\nЯ тоже не понимаю, как мы сюда попали.','Р'],
['Пудель','проверил, не упало ли что-нибудь вкусное на кухне.\n\nпока писал, могло упасть.','pet'],
['Ёлка','Стою нарядная, ничего не делаю. Все довольны.\n\nМогу поделиться опытом.','view'],
['Женя','Знаешь, что я бы сейчас сделал? Поправил тебе одеяло, лёг рядом и сложил бы на тебя свои холодные ноги.\n\nНу ладно, сначала согрел бы.','Ж'],
['Пудель','если она уснёт, я тут посижу.','pet'],
['Женя','Я хотел, чтобы у тебя было место, где можно просто побыть. Даже когда вокруг коробки, пакеты и тридцать чатов.\n\nОбнимаю тебя.','Ж']
];
posts.forEach(([name,copy,pic],idx)=>{
 let a=document.createElement('article');a.innerHTML='<div class="avatar"></div><div><b></b><p></p><button aria-label="Нравится">'+heart+'</button></div>';let av=a.firstChild;
 if(pic.length>1){av.dataset.pic=pic;av.style.backgroundPosition='center'}else{av.textContent=pic;av.style.backgroundColor=idx===4?'#967151':'#864943'}
 a.querySelector('b').textContent=name;a.querySelector('p').textContent=copy;
 let b=a.querySelector('button'),k='like'+idx;b.setAttribute('aria-pressed',read(k)||'false');
 b.onclick=()=>{let value=String(b.getAttribute('aria-pressed')!=='true');save(k,value);b.setAttribute('aria-pressed',value)};
 $('posts').append(a)
});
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

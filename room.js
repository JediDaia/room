'use strict';
const $=id=>document.getElementById(id), body=document.body,wide=matchMedia('(min-aspect-ratio:1/1)');
const read=k=>{try{return localStorage.getItem('vecher.'+k)}catch{return null}},save=(k,v)=>{try{localStorage.setItem('vecher.'+k,v)}catch{}};
const heart='<svg viewBox="0 0 24 24"><path d="M12 21C8 18 2 14 2 8.4 2 2 9 1 12 6 15 1 22 2 22 8.4 22 14 16 18 12 21Z"/></svg>';
let scene='home',fromSeat=false,prev,timeout;
function show(to){
 fromSeat=scene==='seat'&&to==='city';
 if(scene==='home')prev=document.activeElement;
 scene=body.dataset.scene=to;
 $('room').inert=to!=='home';
 for(const p of document.querySelectorAll('.scene')){p.classList.toggle('active',p.id===to);p.inert=p.id!==to}
 $('exit').hidden=to==='home';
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
$('music').onclick=()=>{if(track.paused)track.play().catch(()=>{});else track.pause()};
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
layout();wide.onchange=layout;
for(let [id,num,speed,max] of [['smallSnow',42,7,2],['nearSnow',90,11,3],['bigSnow',175,12,4]]){
 const area=$(id);
 for(let i=0;i<num;i++){let s=document.createElement('i'),size=.65+Math.random()*max;s.style.cssText='width:'+size+'px;height:'+size+'px;left:'+100*Math.random()+'%;opacity:'+(.24+Math.random()*.57)+';animation-duration:'+speed*(.85+Math.random())+'s;animation-delay:-'+Math.random()*30+'s';area.append(s)}
 new ResizeObserver(()=>area.style.setProperty('--fall',(area.clientHeight+27)+'px')).observe(area)
}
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
 if(pic.length>1){av.style.backgroundImage='url('+pic+'.png)';av.style.backgroundPosition='center'}else{av.textContent=pic;av.style.backgroundColor=idx===4?'#967151':'#864943'}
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
function preview(){
 let url=empty?'':paper.toDataURL();$('easel').style.backgroundImage=url?'url('+url+')':'none';$('easel').style.backgroundColor=url?'#f9dfbe':'transparent';$('easel').style.mixBlendMode=url?'normal':'multiply';save('art',url)
}
if(read('art')){let image=new Image();image.onload=()=>{if(!historyList.length){ctx.drawImage(image,0,0);empty=false;preview()}};image.src=read('art')}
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

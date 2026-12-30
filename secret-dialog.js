(() => {
const phrase='Я ТЕБЯ МОГНУ';
const wide=matchMedia('(min-aspect-ratio:1/1)');
const tmp=document.createElement('template');
tmp.innerHTML="<section id=\"secretCard\" hidden role=\"dialog\" aria-modal=\"true\" aria-label=\"Новогодняя открытка\"><div class=\"kc-frame\">\n<div class=\"kc-chatbar\"></div>\n<div class=\"kc-forward\"><b>↪</b>Переслано много раз</div>\n<div class=\"kc-card\">\n<img class=\"kc-bg\" src=\"newyear-card.jpg?v=20261231\" alt=\"\">\n<div class=\"kc-lens\"></div>\n<div class=\"kc-title\">\n<div class=\"w1 kc-word\"><span class=\"wordart\">С наступающим</span></div>\n<div class=\"w2 kc-word\"><span class=\"wordart\">Новым</span></div>\n<div class=\"w3 kc-word\"><span class=\"wordart\">годом!</span></div>\n</div>\n<div class=\"kc-year\">2027</div>\n<div class=\"kc-sticker\">УРА!!!</div>\n<span class=\"kc-spark \" style=\"left:8px;top:5px;font-size:25px\">✦</span><span class=\"kc-spark \" style=\"left:355px;top:65px;font-size:30px\">✦</span><span class=\"kc-spark kc-snow\" style=\"left:16px;top:171px;font-size:30px\">❄</span><span class=\"kc-spark \" style=\"left:348px;top:157px;font-size:25px\">✧</span><span class=\"kc-spark \" style=\"left:110px;top:218px;font-size:20px\">✦</span><span class=\"kc-spark \" style=\"left:270px;top:221px;font-size:18px\">✦</span><span class=\"kc-spark kc-snow\" style=\"left:340px;top:310px;font-size:23px\">❄</span><span class=\"kc-spark \" style=\"left:8px;top:345px;font-size:22px\">✦</span><span class=\"kc-spark \" style=\"left:355px;top:455px;font-size:32px\">✦</span><span class=\"kc-spark \" style=\"left:15px;top:535px;font-size:34px\">✦</span><span class=\"kc-spark \" style=\"left:180px;top:565px;font-size:22px\">✦</span><span class=\"kc-spark kc-snow\" style=\"left:345px;top:575px;font-size:27px\">❄</span><span class=\"kc-spark \" style=\"left:5px;top:245px;font-size:20px\">✦</span><span class=\"kc-spark \" style=\"left:190px;top:12px;font-size:18px\">✦</span><span class=\"kc-spark kc-snow\" style=\"left:100px;top:8px;font-size:16px\">❄</span><span class=\"kc-spark \" style=\"left:270px;top:8px;font-size:16px\">✦</span><span class=\"kc-spark \" style=\"left:350px;top:540px;font-size:20px\">✦</span><span class=\"kc-spark kc-snow\" style=\"left:105px;top:565px;font-size:19px\">❄</span><span class=\"kc-spark \" style=\"left:270px;top:558px;font-size:25px\">✦</span>\n<span class=\"kc-heart\" style=\"left:102px;top:244px;font-size:24px;transform:rotate(-20deg)\">♥</span>\n<span class=\"kc-heart\" style=\"left:320px;top:535px;font-size:32px;transform:rotate(15deg)\">♥</span>\n<div class=\"kc-ribbon\">ГОД КРАСНОЙ ОГНЕННОЙ КОЗЫ</div>\n<div class=\"kc-verse\">\n<div>Желаю счастья — миллион!</div>\n<div>Здоровья — целый вагон!</div>\n<div>Пусть будут деньги и любовь,</div>\n<div>А мандарины — вновь и вновь!</div>\n</div>\n<button id=\"cardBack\" style=\"position:absolute;z-index:8;left:12px;bottom:7px;height:29px;border:1px solid #fff;border-radius:15px;padding:0 12px;background:#35104f;color:#fff;font:700 12px 'Nimbus Sans',sans-serif\">← К записке</button>\n<button class=\"kc-close\" data-close>Вернуться в комнату</button>\n</div></div></section>";
document.body.append(tmp.content);
const note=document.createElement('section');
note.id='secretNote';note.hidden=true;note.setAttribute('role','dialog');note.setAttribute('aria-modal','true');note.setAttribute('aria-label','Записка');
note.innerHTML='<div class="backdrop"><img src="'+(wide.matches?'wide-soft.jpg':'room-soft.jpg')+'" alt=""></div>'+
 '<button class="secret-close left" aria-label="Закрыть записку">×</button><div class="secret-heading">Тихий вечер</div>'+
 '<div class="sn-paper"><div class="sn-tape"></div><div class="sn-top"><div class="sn-kicker">Написано тёплым огнём</div><h1 class="sn-title">Это тебе</h1><p class="sn-intro">Коснись каждой метки,<br>и огонёк проявит букву</p><div class="sn-ornament"><span>✦</span></div></div>'+
 '<div class="sn-letters"></div>'+
 '<div class="sn-bottom"><div class="sn-sign"><p>Читай по одной,<br>не торопись ♡</p><svg class="sn-branch" viewBox="0 0 110 75" fill="none" stroke="#72503a" stroke-width="1.5" stroke-linecap="round"><path d="M12 65Q48 43 96 10"/><path d="M31 54Q17 34 28 29Q42 34 31 54ZM49 43Q49 61 65 61Q70 48 49 43ZM63 33Q55 13 68 10Q79 20 63 33ZM79 22Q84 39 98 36Q101 24 79 22ZM91 13Q91 2 103 2Q105 12 91 13ZM22 60Q8 48 4 53Q8 65 22 60Z" fill="#8b684b33"/><circle cx="39" cy="29" r="3.5" fill="#a4503d" stroke="none"/><circle cx="77" cy="44" r="3" fill="#a4503d" stroke="none"/><circle cx="43" cy="23" r="2.5" fill="#a4503d" stroke="none"/></svg></div>'+
 '<div class="sn-progress"></div><div class="sn-meta"><span id="snCount"></span><span>зимний вечер</span></div></div></div>'+
 '<div class="sn-outside">А когда откроешь все буквы — будет сюрприз</div>';
document.body.append(note);

const root=note.querySelector('.sn-letters');
const row1=document.createElement('div'),row2=document.createElement('div');
row1.className='sn-row first';row2.className='sn-row';root.append(row1,row2);
const letters=[];
const rotations=[-5,3,-3,5,-4,4,-2,3,-5,2];
let word=0;
for(const ch of phrase){
 if(ch===' '){word++;if(word===1){const gap=document.createElement('span');gap.className='sn-gap';row1.append(gap)}continue;}
 const b=document.createElement('button');
 b.className='sn-letter hidden-letter';
 b.style.setProperty('--r',rotations[letters.length]+'deg');
 b.setAttribute('aria-label','Открыть букву '+(letters.length+1));
 b.innerHTML='<span class="sn-scorch"></span><span class="sn-char">'+ch+'</span><span class="sn-cover"><svg viewBox="0 0 24 30"><path d="M13 2C15 9 21 12 20 20C19 26 16 28 12 28C6 28 3 24 4 19C5 15 7 13 9 10C9 15 11 16 12 16C15 12 11 7 13 2Z"/></svg></span><canvas class="sn-fx" width="260" height="380"></canvas>';
 (word<2?row1:row2).append(b);
 letters.push(b);
 b.addEventListener('click',()=>reveal(letters.indexOf(b)));
}
const progress=note.querySelector('.sn-progress');
letters.forEach(()=>progress.append(document.createElement('i')));

// Small deterministic canvas: only the currently revealing letter is animated.
let seed=7;
const random=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const particles=Array.from({length:30},()=>({a:random(),b:random(),c:random(),d:random()}));
function drawFlame(canvas,t){
 const c=canvas.getContext('2d');
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,130,190);
 if(t<0||t>1)return;
 const strength=t<.16?Math.sin(t/.16*Math.PI/2):t>.72?Math.max(0,(1-t)/.28):1;
 const time=t*9;
 c.save();
 const glow=c.createRadialGradient(65,119,2,65,119,63);
 glow.addColorStop(0,'rgba(255,167,48,'+(.58*strength)+')');
 glow.addColorStop(.5,'rgba(255,104,24,'+(.25*strength)+')');
 glow.addColorStop(1,'rgba(255,90,20,0)');
 c.fillStyle=glow;c.fillRect(0,40,130,150);

 function flame(scaleX,scaleY,phase,colors){
   c.save();c.translate(65,132);c.scale(scaleX*(.72+.28*strength),scaleY*(.55+.45*strength));
   c.globalAlpha=Math.min(1,strength*1.35);
   const w=Math.sin(time+phase)*5;
   c.beginPath();
   c.moveTo(-29,0);
   c.bezierCurveTo(-40,-19,-27,-35,-24,-53);
   c.bezierCurveTo(-20,-42,-17,-39,-13,-40);
   c.bezierCurveTo(-22,-67,0,-80,5+w,-111);
   c.bezierCurveTo(9+w,-88,24,-79,23,-57);
   c.bezierCurveTo(31,-62,34,-70,35,-77);
   c.bezierCurveTo(49,-47,43,-12,28,4);
   c.bezierCurveTo(12,19,-17,17,-29,0);
   c.closePath();
   const g=c.createLinearGradient(0,-105,0,15);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
   c.fillStyle=g;c.fill();c.restore();
 }
 flame(1,1,0,['#e9471c','#f76416','#f58b19','#d94c16']);
 flame(.72,.79,1.2,['#ff9c1d','#ffc332','#ffb326','#ff8a19']);
 flame(.43,.53,2.1,['#ffe879','#fff5b0','#fffbd9','#ffe58a']);
 c.globalAlpha=1;
 for(const p of particles){
   const life=(p.a+t*1.35)%1;
   const x=65+(p.b-.5)*48+Math.sin(life*5+p.d*6)*17*life+(p.b-.5)*45*life;
   const y=139-life*(65+p.c*92);
   const alpha=Math.sin(life*Math.PI)*strength;
   c.fillStyle=p.d>.5?'rgba(255,205,83,'+alpha+')':'rgba(237,91,22,'+alpha+')';
   c.beginPath();
   const r=p.d>.8?2.3:1.1+p.c*1.1;
   c.ellipse(x,y,r,r*1.8,(p.b-.5)*1.2,0,Math.PI*2);c.fill();
 }
 c.restore();
}


let completeTimer=null;
const card=document.getElementById('secretCard');
const frame=card.querySelector('.kc-frame');
const paperEl=note.querySelector('.sn-paper');
const outside=note.querySelector('.sn-outside');
const again=document.createElement('button');
again.type='button';again.id='secretAgain';again.hidden=true;again.textContent='Показать открытку';
outside.after(again);
let returnFocus=null, inertBefore=[];

function fit(){
 const cs=Math.min(innerWidth/390,innerHeight/844);
 frame.style.transform='translate(-50%,-50%) scale('+cs+')';
 const availableH=innerHeight-(innerHeight<600?110:innerHeight<760?70:90);
 const ns=Math.min((innerWidth-16)/350,availableH/650,1);
 paperEl.style.transform='rotate(-2deg) scale('+ns+')';
}
window.addEventListener('resize',fit);

function isOpen(){return !note.hidden||!card.hidden}
function update(){
 const n=letters.filter(l=>l.classList.contains('revealed')).length;
 letters.forEach((l,i)=>{l.classList.remove('next');progress.children[i].classList.toggle('on',l.classList.contains('revealed'))});
 const next=letters.find(l=>!l.classList.contains('revealed'));
 if(next)next.classList.add('next');
 document.getElementById('snCount').textContent='Открыто '+n+' из '+letters.length;
 again.hidden=n!==letters.length;
 outside.hidden=n===letters.length;
 return n;
}
function reveal(i){
 const l=letters[i];
 if(l.classList.contains('revealed'))return;
 l.classList.remove('hidden-letter');l.classList.add('revealed');
 l.setAttribute('aria-label',l.querySelector('.sn-char').textContent);
 const n=update();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced){
   l.classList.add('burning');
   const cv=l.querySelector('canvas'),start=performance.now();
   const tick=now=>{
     const t=(now-start)/1100;
     if(t>=1){drawFlame(cv,-1);l.classList.remove('burning');return;}
     drawFlame(cv,t);requestAnimationFrame(tick);
   };
   requestAnimationFrame(tick);
 }
 if(n===letters.length){
   clearTimeout(completeTimer);
   completeTimer=setTimeout(showCard,2200);
 }
}
function showCard(){
 clearTimeout(completeTimer);
 note.hidden=true;card.hidden=false;
 document.getElementById('cardBack').focus({preventScroll:true});
}
function showNote(){
 note.hidden=false;card.hidden=true;
 note.querySelector('.secret-close').focus({preventScroll:true});
}
function openNote(){
 if(isOpen())return;
 returnFocus=document.activeElement;
 const bg=[...document.body.children].filter(e=>e!==note&&e!==card&&e.tagName!=='SCRIPT');
 inertBefore=bg.map(e=>[e,e.inert]);
 bg.forEach(e=>e.inert=true);
 document.body.classList.add('secret-active');
 fit();
 const img=note.querySelector('.backdrop img');
 const src=wide.matches?'wide-soft.jpg':'room-soft.jpg';
 if(img.getAttribute('src')!==src)img.src=src;
 showNote();
}
function closeAll(){
 if(!isOpen())return;
 clearTimeout(completeTimer);
 note.hidden=true;card.hidden=true;
 inertBefore.forEach(([e,was])=>e.inert=was);inertBefore=[];
 document.body.classList.remove('secret-active');
 if(returnFocus&&returnFocus.focus)returnFocus.focus({preventScroll:true});
}
note.querySelector('.secret-close').onclick=closeAll;
card.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeAll);
document.getElementById('cardBack').onclick=showNote;
again.onclick=showCard;
document.addEventListener('keydown',e=>{
 if(!isOpen())return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeAll();return;}
 if(e.key==='Tab'){
   const active=note.hidden?card:note;
   const items=[...active.querySelectorAll('button:not([hidden])')].filter(b=>b.getClientRects().length);
   if(!items.length)return;
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&(document.activeElement===first||!active.contains(document.activeElement))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(document.activeElement===last||!active.contains(document.activeElement))){e.preventDefault();first.focus();}
 }
},true);
window.openSecretNote=openNote;
update();
})();

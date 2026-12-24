'use strict';
// Finite construction: every branch segment is painted once, never a full-frame loop.
const VERSION='festive-letter-v7',DEPTH=5,MAX_BRANCHES=1600,BATCH=96,INTERVAL=50;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sky=document.getElementById('sky'),snowCtx=sky.getContext('2d');
const canvas=document.getElementById('fractal'),ctx=canvas.getContext('2d');
const panel=document.getElementById('reveal'),present=document.getElementById('present'),motion=document.getElementById('motion');
const palette=['#ffd27b','#ff668b','#62e6dc','#bba0ff','#9be89c'];
const lights=document.createElement('div');lights.className='living-lights';lights.setAttribute('aria-hidden','true');panel.append(lights);
const letterSnow=document.createElement('div');letterSnow.className='letter-snow';letterSnow.setAttribute('aria-hidden','true');document.body.append(letterSnow);
for(let i=0;i<18;i++){const flake=document.createElement('i');flake.style.cssText=`left:${(i*37.7)%100}%;--fall-time:${12+i%7}s;--fall-delay:${-i*.93}s;--flake-size:${2+i%3}px;--drift:${i%2?25:-25}px`;letterSnow.append(flake);}
let width=0,height=0,opened=false,lightPause=reduced.matches,queue=[],cursor=0,timer=null,giftTimer=null,resizeTimer=null,generation=0,segments=[],points=[];
document.documentElement.dataset.christmasVersion=VERSION;
function decorate(parent,x,y,i){const b=document.createElement('b');b.style.cssText=`left:${x}%;top:${y}%;--bulb:${palette[i%5]};--delay:${-i*.23}s`;parent.append(b);}
for(let i=0;i<34;i++)decorate(document.querySelector('.garland'),i*3,0,i);
for(let i=0;i<78;i++){const y=9+i*1.12;decorate(document.querySelector('.tree-lights'),50+Math.sin(i*.72)*(8+y*.46),y,i);}
function controls(){document.body.classList.add('paused');document.body.classList.toggle('lights-paused',lightPause);motion.hidden=false;motion.textContent=lightPause?'Pokreni ukrase':'Pauziraj ukrase';motion.setAttribute('aria-pressed',String(lightPause));}
function cancelBuild(){generation++;clearTimeout(timer);clearTimeout(giftTimer);timer=null;giftTimer=null;}
function geometry(){segments=[];points=[];const small=width<750,bx=width*(small?.5:.32),by=height*(small?.62:.9),size=small?Math.min(height*.52,width*1.25):height*.76;
function branch(x,y,len,angle,depth,level,hue){if(segments.length>=MAX_BRANCHES)return;const nx=x+Math.cos(angle)*len,ny=y+Math.sin(angle)*len;segments.push({x,y,nx,ny,depth,level,hue});points.push({x:nx,y:ny,hue,level});if(depth){branch(nx,ny,len*.65,angle-.48,depth-1,level+1,(hue+28)%360);branch(nx,ny,len*.65,angle+.48,depth-1,level+1,(hue+330)%360);}}
for(let tier=0;tier<12;tier++){const t=tier/12;for(const side of [-1,1])branch(bx,by-size*t,(1-t)*size*.33*.68,side>0?-.43:-Math.PI+.43,DEPTH,tier*.28,35+tier*24);}
// All 12 tiers fit inside the bound: 12 * 2 * (2^6 - 1) = 1512 branches.
segments.push({x:bx,y:by+size*.03,nx:bx,ny:by-size,depth:7,level:0,hue:40});
queue=[];for(const b of segments)for(let step=0;step<4;step++)queue.push({b,step,order:b.level+step*.18});
queue.sort((a,b)=>a.order-b.order);queue.push({star:{x:bx,y:by-size,hue:43}});cursor=0;
lights.replaceChildren();for(let i=0;i<18;i++){const p=points[Math.floor((i+.5)*points.length/18)],el=document.createElement('i');el.className='living-light';el.style.cssText=`left:${p.x}px;top:${p.y}px;--light:hsl(${p.hue},95%,78%);--delay:${-i*.37}s;--duration:${2.6+(i%5)*.35}s`;lights.append(el);}
panel.dataset.branchCount=String(segments.length);panel.dataset.totalSegments=String(queue.length);
}
function paintDot(x,y,hue,r=1.3){ctx.fillStyle=`hsl(${hue},90%,76%)`;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function paint(task){if(task.star){const p=task.star;paintDot(p.x,p.y,p.hue,4);ctx.strokeStyle='#ffe0a2';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(p.x-15,p.y);ctx.lineTo(p.x+15,p.y);ctx.moveTo(p.x,p.y-18);ctx.lineTo(p.x,p.y+18);ctx.stroke();return;}
const {b,step}=task,p=step/4,q=(step+1)/4;ctx.strokeStyle=`hsla(${b.hue},85%,74%,.72)`;ctx.lineWidth=Math.max(.4,b.depth*.25);ctx.beginPath();ctx.moveTo(b.x+(b.nx-b.x)*p,b.y+(b.ny-b.y)*p);ctx.lineTo(b.x+(b.nx-b.x)*q,b.y+(b.ny-b.y)*q);ctx.stroke();if(step===3)paintDot(b.nx,b.ny,b.hue);
}
function complete(){timer=null;panel.dataset.stage='complete';panel.dataset.paintedSegments=String(cursor);}
function tick(token){timer=null;if(token!==generation||!opened)return;if(document.hidden)return;let count=0;while(cursor<queue.length&&count++<BATCH)paint(queue[cursor++]);panel.dataset.paintedSegments=String(cursor);if(cursor<queue.length)timer=setTimeout(()=>tick(token),INTERVAL);else complete();}
function construct(){cancelBuild();ctx.clearRect(0,0,width,height);cursor=0;panel.dataset.stage='building';if(reduced.matches){while(cursor<queue.length)paint(queue[cursor++]);complete();}else tick(generation);}
function size(){width=innerWidth;height=innerHeight;const scale=Math.min(1,1400/width,900/height);for(const [el,c]of[[sky,snowCtx],[canvas,ctx]]){el.width=Math.round(width*scale);el.height=Math.round(height*scale);c.setTransform(scale,0,0,scale,0,0);}snowCtx.clearRect(0,0,width,height);for(let i=0;i<(width<750?18:28);i++){snowCtx.fillStyle='#eafaff99';snowCtx.beginPath();snowCtx.arc(Math.random()*width,Math.random()*height,.6+Math.random()*1.7,0,Math.PI*2);snowCtx.fill();}geometry();}
function resetGift(){cancelBuild();opened=false;panel.hidden=true;panel.dataset.stage='ready';panel.scrollTop=0;ctx.clearRect(0,0,width,height);document.body.classList.remove('revealed','lights-asleep');present.disabled=false;present.classList.remove('opening');lightPause=reduced.matches;controls();}
function openGift(){if(present.disabled)return;present.disabled=true;present.classList.add('opening');giftTimer=setTimeout(()=>{giftTimer=null;opened=true;panel.hidden=false;document.body.classList.add('revealed');controls();construct();document.getElementById('forever').focus({preventScroll:true});},reduced.matches?0:250);}
present.addEventListener('click',openGift);
document.getElementById('back-letter').addEventListener('click',()=>{resetGift();present.focus();});
const replay=document.getElementById('replay');replay.hidden=false;replay.addEventListener('click',()=>{if(opened){lightPause=reduced.matches;controls();construct();}});
motion.addEventListener('click',()=>{lightPause=!lightPause;controls();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){resetGift();present.focus();}});
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('lights-asleep',document.hidden);if(document.hidden){clearTimeout(timer);timer=null;}else if(opened&&cursor<queue.length)tick(generation);});
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{cancelBuild();size();if(opened){while(cursor<queue.length)paint(queue[cursor++]);complete();}},200);});
addEventListener('pagehide',resetGift);addEventListener('pageshow',resetGift);
size();resetGift();


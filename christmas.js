// Lightweight static edition: draw only at load, gift open and settled resize. No animation loop.
'use strict';
const MAX_BRANCHES=320, MAX_DEPTH=3, FPS=24;
let frameId=0,paintedAt=0;
const colors=['#ffd27b','#ff668b','#62e6dc','#bba0ff','#9be89c'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=true,opened=false,started=0,last=0,clock=0,W=0,H=0,branches=[],bulbs=[],snow=[];
const sky=document.getElementById('sky'),s=sky.getContext('2d'),tree=document.getElementById('fractal'),c=tree.getContext('2d');
let sparklePaused=reduced.matches;
const livingLights=document.createElement('div');livingLights.className='living-lights';livingLights.setAttribute('aria-hidden','true');revealLayerInit();
function revealLayerInit(){document.getElementById('reveal').append(livingLights);}
function placeLivingLights(){livingLights.replaceChildren();const candidates=bulbs.filter(b=>!b.star);const count=Math.min(18,candidates.length);for(let i=0;i<count;i++){const b=candidates[Math.floor((i+.5)*candidates.length/count)],lamp=document.createElement('i');lamp.className='living-light';lamp.style.cssText=`left:${b.x}px;top:${b.y}px;--light:hsl(${b.hue},95%,78%);--delay:${-i*.37}s;--duration:${2.6+(i%5)*.35}s`;livingLights.append(lamp);}}
const present=document.getElementById('present'),reveal=document.getElementById('reveal'),motion=document.getElementById('motion');
function light(parent,x,y,i){const b=document.createElement('b');b.style.cssText=`left:${x}%;top:${y}%;--bulb:${colors[i%colors.length]};--delay:${-i*.23}s`;parent.append(b);}
for(let i=0;i<34;i++)light(document.querySelector('.garland'),i*3,0,i);
for(let i=0;i<78;i++){const y=9+i*1.12,width=8+y*.46,x=50+Math.sin(i*.72)*width;light(document.querySelector('.tree-lights'),x,y,i);}
function build(){branches=[];bulbs=[];const mobile=W<750;const baseX=mobile?W*.5:W*.32,baseY=mobile?H*.62:H*.9,height=mobile?Math.min(H*.52,W*1.25):H*.76,scale=height/700;
function branch(x,y,len,angle,depth,level,hue){if(branches.length>=MAX_BRANCHES)return;const nx=x+Math.cos(angle)*len,ny=y+Math.sin(angle)*len;branches.push({x,y,nx,ny,depth,level,hue});bulbs.push({x:nx,y:ny,hue,phase:Math.random()*6.28,level});if(depth<=0)return;branch(nx,ny,len*.65,angle-.48,depth-1,level+1,(hue+28)%360);branch(nx,ny,len*.65,angle+.48,depth-1,level+1,(hue+330)%360);}
// Repeated, self-similar branching forms a fir-shaped fractal canopy.
for(let tier=0;tier<10;tier++){const t=tier/10,y=baseY-height*t;const spread=(1-t)*height*.33;for(const side of [-1,1]){const angle=side===1?-.43:-Math.PI+.43;branch(baseX,y,spread*.68,angle,MAX_DEPTH,tier*.28,35+tier*24);}}
branches.push({x:baseX,y:baseY+height*.03,nx:baseX,ny:baseY-height,depth:7,level:0,hue:40});
bulbs.push({x:baseX,y:baseY-height,hue:43,phase:0,level:4,star:true});
return{baseX,baseY,height,scale};}
let shape;
function size(){W=innerWidth;H=innerHeight;const d=1;for(const [el,ctx]of[[sky,s],[tree,c]]){el.width=W*d;el.height=H*d;ctx.setTransform(d,0,0,d,0,0);}snow=Array.from({length:W<750?18:28},()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*2,v:.3+Math.random()*.8,p:Math.random()*6}));shape=build();placeLivingLights();}
function frame(){
s.clearRect(0,0,W,H);for(const f of snow){if(!paused&&!document.hidden){f.y+=f.v*dt;f.x+=Math.sin(clock*.008+f.p)*.22*dt;if(f.y>H+5){f.y=-5;f.x=Math.random()*W;}}s.fillStyle=`rgba(235,249,255,${.35+f.r*.15})`;s.beginPath();s.arc(f.x,f.y,f.r,0,Math.PI*2);s.fill();}
if(opened){c.clearRect(0,0,W,H);const progress=paused?1:Math.min(1,(clock-started)/250);const {baseX,baseY,height}=shape;
// Gentle aurora curtains, a glowing ground and distant festive lights.
for(let i=0;i<6;i++){const x=W*(.1+i*.17)+Math.sin(clock*.004+i)*W*.03,g=c.createRadialGradient(x,H*.45,0,x,H*.45,H*.5);g.addColorStop(0,`hsla(${145+i*35},80%,55%,.07)`);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,W,H);}
const ground=c.createRadialGradient(baseX,baseY+15,0,baseX,baseY+15,height*.5);ground.addColorStop(0,'#52d7ca40');ground.addColorStop(1,'transparent');c.fillStyle=ground;c.fillRect(0,baseY-height*.1,W,H);
c.globalCompositeOperation='lighter';
for(const b of branches){const appear=Math.max(0,Math.min(1,progress*12-b.level));if(!appear)continue;c.strokeStyle=`hsla(${b.hue},85%,74%,${.28+appear*.34})`;c.lineWidth=Math.max(.35,b.depth*.25);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+(b.nx-b.x)*appear,b.y+(b.ny-b.y)*appear);c.stroke();}
for(const b of bulbs){if(progress*12<b.level+1)continue;const glow=.45+.45*Math.sin(clock*.035+b.phase);c.fillStyle=`hsla(${b.hue},100%,75%,${.6+glow*.3})`;c.shadowColor=`hsl(${b.hue},100%,65%)`;c.shadowBlur=0;c.beginPath();c.arc(b.x,b.y,b.star?5:1.1+glow*.7,0,Math.PI*2);c.fill();if(b.star||Math.sin(b.phase+clock*.012)>.97){c.strokeStyle=c.fillStyle;c.lineWidth=.6;const r=b.star?18:5;c.beginPath();c.moveTo(b.x-r,b.y);c.lineTo(b.x+r,b.y);c.moveTo(b.x,b.y-r);c.lineTo(b.x,b.y+r);c.stroke();}}
c.shadowBlur=0;c.globalCompositeOperation='source-over';}
}
function startFrames(){frame();}
function syncPause(){document.body.classList.add('paused');document.body.classList.toggle('lights-paused',sparklePaused);motion.textContent=sparklePaused?'Pokreni lampice':'Pauziraj lampice';motion.setAttribute('aria-pressed',String(sparklePaused));}
motion.hidden=false;motion.addEventListener('click',()=>{sparklePaused=!sparklePaused;syncPause();});
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('lights-asleep',document.hidden));
let giftTimer=0,revealAnimation=null;
function resetGift(){
clearTimeout(giftTimer);if(revealAnimation){revealAnimation.cancel();revealAnimation=null;}
opened=false;reveal.hidden=true;reveal.scrollTop=0;document.body.classList.remove('revealed','lights-asleep');
present.classList.remove('opening');present.disabled=false;sparklePaused=reduced.matches;
tree.style.transform='';tree.style.opacity='';livingLights.style.opacity='';syncPause();
}
function animateReveal(){
if(revealAnimation)revealAnimation.cancel();
if(reduced.matches)return;
revealAnimation=tree.animate([{transform:'scaleY(.04)',opacity:0},{transform:'scaleY(1)',opacity:1}],{duration:2200,easing:'cubic-bezier(.2,.7,.25,1)',fill:'none'});
livingLights.animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:2200,fill:'none'});
}
function openGift(){
if(present.disabled)return;present.disabled=true;present.classList.add('opening');
giftTimer=setTimeout(()=>{opened=true;reveal.hidden=false;document.body.classList.add('revealed');syncPause();frame();animateReveal();document.getElementById('forever').focus({preventScroll:true});},reduced.matches?0:350);
}
present.addEventListener('click',openGift);
document.getElementById('back-letter').addEventListener('click',()=>{resetGift();present.focus();});
document.getElementById('replay').hidden=false;
document.getElementById('replay').addEventListener('click',()=>{sparklePaused=reduced.matches;syncPause();frame();animateReveal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){resetGift();present.focus();}});
addEventListener('pageshow',()=>{resetGift();});
addEventListener('pagehide',()=>{resetGift();});
let resizeTimer;
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{size();frame();},200);});
size();syncPause();frame();

'use strict';
const MAX_BRANCHES=800, MAX_DEPTH=4, FPS=24;
let frameId=0,paintedAt=0;
const colors=['#ffd27b','#ff668b','#62e6dc','#bba0ff','#9be89c'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,opened=false,started=0,last=0,clock=0,W=0,H=0,branches=[],bulbs=[],snow=[];
const sky=document.getElementById('sky'),s=sky.getContext('2d'),tree=document.getElementById('fractal'),c=tree.getContext('2d');
const present=document.getElementById('present'),reveal=document.getElementById('reveal'),motion=document.getElementById('motion');
function light(parent,x,y,i){const b=document.createElement('b');b.style.cssText=`left:${x}%;top:${y}%;--bulb:${colors[i%colors.length]};--delay:${-i*.23}s`;parent.append(b);}
for(let i=0;i<34;i++)light(document.querySelector('.garland'),i*3,0,i);
for(let i=0;i<78;i++){const y=9+i*1.12,width=8+y*.46,x=50+Math.sin(i*.72)*width;light(document.querySelector('.tree-lights'),x,y,i);}
function build(){branches=[];bulbs=[];const mobile=W<750;const baseX=mobile?W*.5:W*.32,baseY=mobile?H*.62:H*.9,height=mobile?Math.min(H*.52,W*1.25):H*.76,scale=height/700;
function branch(x,y,len,angle,depth,level,hue){if(branches.length>=MAX_BRANCHES)return;const nx=x+Math.cos(angle)*len,ny=y+Math.sin(angle)*len;branches.push({x,y,nx,ny,depth,level,hue});bulbs.push({x:nx,y:ny,hue,phase:Math.random()*6.28,level});if(depth<=0)return;branch(nx,ny,len*.65,angle-.48,depth-1,level+1,(hue+28)%360);branch(nx,ny,len*.65,angle+.48,depth-1,level+1,(hue+330)%360);}
// Repeated, self-similar branching forms a fir-shaped fractal canopy.
for(let tier=0;tier<12;tier++){const t=tier/12,y=baseY-height*t;const spread=(1-t)*height*.33;for(const side of [-1,1]){const angle=side===1?-.43:-Math.PI+.43;branch(baseX,y,spread*.68,angle,MAX_DEPTH,tier*.28,35+tier*24);}}
branches.push({x:baseX,y:baseY+height*.03,nx:baseX,ny:baseY-height,depth:7,level:0,hue:40});
bulbs.push({x:baseX,y:baseY-height,hue:43,phase:0,level:4,star:true});
return{baseX,baseY,height,scale};}
let shape;
function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.25);for(const [el,ctx]of[[sky,s],[tree,c]]){el.width=W*d;el.height=H*d;ctx.setTransform(d,0,0,d,0,0);}snow=Array.from({length:W<750?35:55},()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*2,v:.3+Math.random()*.8,p:Math.random()*6}));shape=build();}
function frame(ms){frameId=0;if(document.hidden)return;if(ms-paintedAt<1000/FPS){if(!paused)frameId=requestAnimationFrame(frame);return;}paintedAt=ms;const dt=Math.min((ms-last)/16.667||1,4);last=ms;if(!paused&&!document.hidden)clock+=dt;
s.clearRect(0,0,W,H);for(const f of snow){if(!paused&&!document.hidden){f.y+=f.v*dt;f.x+=Math.sin(clock*.008+f.p)*.22*dt;if(f.y>H+5){f.y=-5;f.x=Math.random()*W;}}s.fillStyle=`rgba(235,249,255,${.35+f.r*.15})`;s.beginPath();s.arc(f.x,f.y,f.r,0,Math.PI*2);s.fill();}
if(opened){c.clearRect(0,0,W,H);const progress=paused?1:Math.min(1,(clock-started)/250);const {baseX,baseY,height}=shape;
// Gentle aurora curtains, a glowing ground and distant festive lights.
for(let i=0;i<6;i++){const x=W*(.1+i*.17)+Math.sin(clock*.004+i)*W*.03,g=c.createRadialGradient(x,H*.45,0,x,H*.45,H*.5);g.addColorStop(0,`hsla(${145+i*35},80%,55%,.07)`);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,W,H);}
const ground=c.createRadialGradient(baseX,baseY+15,0,baseX,baseY+15,height*.5);ground.addColorStop(0,'#52d7ca40');ground.addColorStop(1,'transparent');c.fillStyle=ground;c.fillRect(0,baseY-height*.1,W,H);
c.globalCompositeOperation='lighter';
for(const b of branches){const appear=Math.max(0,Math.min(1,progress*12-b.level));if(!appear)continue;c.strokeStyle=`hsla(${b.hue},85%,74%,${.28+appear*.34})`;c.lineWidth=Math.max(.35,b.depth*.25);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+(b.nx-b.x)*appear,b.y+(b.ny-b.y)*appear);c.stroke();}
for(const b of bulbs){if(progress*12<b.level+1)continue;const glow=.45+.45*Math.sin(clock*.035+b.phase);c.fillStyle=`hsla(${b.hue},100%,75%,${.6+glow*.3})`;c.shadowColor=`hsl(${b.hue},100%,65%)`;c.shadowBlur=b.star?18:0;c.beginPath();c.arc(b.x,b.y,b.star?5:1.1+glow*.7,0,Math.PI*2);c.fill();if(b.star||Math.sin(b.phase+clock*.012)>.97){c.strokeStyle=c.fillStyle;c.lineWidth=.6;const r=b.star?18:5;c.beginPath();c.moveTo(b.x-r,b.y);c.lineTo(b.x+r,b.y);c.moveTo(b.x,b.y-r);c.lineTo(b.x,b.y+r);c.stroke();}}
c.shadowBlur=0;c.globalCompositeOperation='source-over';}
if(opened&&clock-started>=250){document.body.classList.add('paused');motion.textContent='Ponovno animiraj drvce';}else if(!paused)frameId=requestAnimationFrame(frame);}
function startFrames(){if(!frameId){last=performance.now();paintedAt=0;frameId=requestAnimationFrame(frame);}}
function syncPause(){document.body.classList.toggle('paused',paused);motion.textContent=paused?'Pokreni animaciju':'Pauziraj animaciju';motion.setAttribute('aria-pressed',String(paused));}
motion.addEventListener('click',()=>{if(opened&&clock-started>=250){started=clock;paused=false;}else paused=!paused;syncPause();startFrames();});
function openGift(){present.classList.add('opening');present.disabled=true;setTimeout(()=>{opened=true;started=clock;reveal.hidden=false;document.body.classList.add('revealed');document.getElementById('forever').focus({preventScroll:true});syncPause();startFrames();},reduced.matches?0:700);}
present.addEventListener('click',openGift);
document.getElementById('back-letter').addEventListener('click',()=>{opened=false;reveal.hidden=true;document.body.classList.remove('revealed');present.classList.remove('opening');present.disabled=false;present.focus();syncPause();startFrames();});
document.getElementById('replay').addEventListener('click',()=>{started=clock;paused=reduced.matches;syncPause();startFrames();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened)document.getElementById('back-letter').click();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0;}else startFrames();});addEventListener('resize',()=>{size();startFrames();});size();syncPause();startFrames();


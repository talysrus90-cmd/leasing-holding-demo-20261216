(()=>{"use strict";
const root=document.querySelector("#leasing-market.lh-brand-wall"),lanes=root?.querySelector(".lh-brand-lanes");if(!lanes)return;
const motion=matchMedia("(prefers-reduced-motion: reduce)");let paused=false,visible=false,raf=0,last=null;
const states=[...lanes.querySelectorAll(".lh-brand-lane")].map((lane,i)=>{const track=lane.querySelector(".lh-brand-track"),run=track.firstElementChild,copy=run.cloneNode(true);copy.setAttribute("aria-hidden","true");track.append(copy);return {track,run,x:0,speed:[420,510,365,580,465,395,550,480][i]};});
const order=[0,5,2,7,3,1,6,4],holds=[950,1200,850,1100,1000,900,1250,1050],gaps=[350,430,280,510,310,390,260,470];let cursor=0,remaining=480,hold=-1;
function active(){return visible&&!paused&&!document.hidden&&!motion.matches}
function draw(t){raf=0;if(!active()){last=null;return;}let dt=last===null?0:Math.min(Math.max(0,t-last),1000);last=t;
while(dt>0){const step=Math.min(remaining,dt);for(let i=0;i<states.length;i++)if(i!==hold)states[i].x+=step*states[i].speed/1000;dt-=step;remaining-=step;if(remaining<=0){if(hold<0){hold=order[cursor%8];remaining=holds[cursor%8];}else{hold=-1;cursor++;remaining=gaps[cursor%8];}}}
for(let i=0;i<states.length;i++){const s=states[i],w=Math.max(1,s.run.offsetWidth);s.x%=w;s.track.style.transform="translate3d("+(-w+s.x).toFixed(2)+"px,0,0)";s.track.dataset.rhythmState=i===hold?"hold":"move";}
raf=requestAnimationFrame(draw);}
function sync(){if(active()&&!raf){last=null;raf=requestAnimationFrame(draw);}else if(!active()&&raf){cancelAnimationFrame(raf);raf=0;last=null;}if(motion.matches)for(const s of states)s.track.style.transform="none";}
const keyboardPause=root.querySelector(".lh-brand-keyboard-pause");function toggle(){paused=!paused;keyboardPause?.setAttribute("aria-pressed",String(paused));if(keyboardPause)keyboardPause.textContent=paused?"Продолжить движение":"Приостановить движение";sync();}
keyboardPause?.addEventListener("click",toggle);root.querySelector(".lh-brand-next")?.addEventListener("click",()=>{if(motion.matches)return;for(const s of states)s.x=(s.x+s.run.firstElementChild.offsetWidth+7)%Math.max(1,s.run.offsetWidth);});document.addEventListener("visibilitychange",sync);motion.addEventListener("change",sync);new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync();},{threshold:.02}).observe(root);})();
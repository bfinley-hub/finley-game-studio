import { rainbow } from "../data/config";
import type { Run } from "../engine/types";
import { boostIntensity } from "../engine/boost";
import { biomeAt } from "../engine/biomes";
import { modes } from "../data/config";
import type { C } from "./art";
import { shine } from "./art";
import { camera } from "./camera";

export interface Callout {
  x:number;
  y:number;
  age:number;
  text?:string;
}

const mod=(a:number,b:number)=>((a%b)+b)%b;

export function speedLines(c:C,w:number,h:number,r:Run,t:number,animation=t) {
  const intensity=boostIntensity(r);
  if(intensity<=0)return;
  const m=r.speedMultiplier;
  const space=biomeAt(r.x,r.mode).weights[2];
  c.save();
  c.lineCap="round";
  const tier=m>=4?3:m>=3?2:m>=2?1:0;
  const count=Math.round((r.mode==="little-kid"?12:16)+intensity*(r.mode==="little-kid"?38:48));
  for(let i=0;i<count;i++) {
    const f=(i*.61803398875)%1;
    const len=(55+((i*37)%100))*(r.mode==="little-kid"?.8:1.15)*(.65+.35*m);
    const span=w+1000;
    const x=w+len-((animation*(w*.45+225+i%5*65)+i*173.7)%span);
    const y=h*(i%2===0 ? .12+f*.29 : .69+f*.28);
    c.globalAlpha=intensity*(.28+.37*f);
    c.strokeStyle=i%3===0?"#ffffff":rainbow[i%rainbow.length];
    c.lineWidth=1.5+(i%3)*1.2+tier*.3;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y);c.stroke();
  }

  if(tier>0) {
    // Hyperspace streaks radiate from a vanishing point ahead of the unicorn.
    const cx=w*.78, cy=h*.43;
    const count=Math.round((24+tier*25)*( .35+.65*space));
    const reach=Math.hypot(w,h);
    for(let i=0;i<count;i++) {
      const angle=((i*2.3999632297)%(Math.PI*2));
      const f=(i*.754877666)%1;
      const depth=mod(f+r.x/ (1800+ (i%4)*350),1);
      const distance=.035+depth*depth;
      const stretch=(.015+.022*tier)*depth*(.45+.55*space);
      const x=cx+Math.cos(angle)*distance*reach;
      const y=cy+Math.sin(angle)*distance*reach*.72;
      const tail=Math.max(.015,distance-stretch);
      const x2=cx+Math.cos(angle)*tail*reach;
      const y2=cy+Math.sin(angle)*tail*reach*.72;
      c.globalAlpha=Math.min(.95,(.18+tier*.16)*(.25+.75*depth)*(.35+.65*space));
      c.strokeStyle=i%3===0?rainbow[i%rainbow.length]:"#eafaff";
      c.lineWidth=1+depth*(1+tier*.65);
      c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.stroke();
    }
    if(m>=3) {
      const edge=c.createRadialGradient(w*.55,h*.5,Math.min(w,h)*.35,w*.55,h*.5,reach*.65);
      edge.addColorStop(0,"#713cff00");
      edge.addColorStop(1,space>.4?"#9d4dff44":"#ff70d52b");
      c.globalAlpha=Math.min(1,(m-2)/3);
      c.fillStyle=edge;
      c.fillRect(0,0,w,h);
    }
  }
  c.restore();
}

function outlined(c:C,text:string,x:number,y:number,size:number,fill:string|CanvasGradient) {
  c.font="700 "+size+"px Fredoka";
  c.textAlign="center";
  c.textBaseline="middle";
  c.lineJoin="round";
  c.lineWidth=Math.max(4,size*.18);
  c.strokeStyle="#57258f";
  c.strokeText(text,x,y);
  c.fillStyle=fill;
  c.fillText(text,x,y);
}

export function callouts(
 c:C,w:number,h:number,r:Run,list:Callout[],dt:number,t:number,viewMultiplier=r.speedMultiplier,
) {
 const {scale,screenX:left,base:logicalBase}=camera(w,h,r,viewMultiplier);
 const base=logicalBase*scale;
 c.save();
 for(let i=list.length-1;i>=0;i--) {
   list[i].age+=dt;
   if(list[i].age>1.15)list.splice(i,1);
 }
 for(const q of list) {
   const a=q.age;
   const pop=a<.12?.55+a/.12*.65:a<.25?1.2-(a-.12)/.13*.2:1;
   const size=Math.min(30,Math.max(19,w/17));
   const half=Math.min(w/2-8,size*3.8);
   // Anchor to the unicorn so the multiplier remains readable at warp speed.
   const x=Math.max(half+8,Math.min(w-half-8,left+Math.max(0,(q.x-r.x))*scale+65));
   const y=Math.max(95,Math.min(h-100,base+q.y*scale-125*scale-a*35));
   c.save();
   c.globalAlpha=Math.min(1,(1.15-a)*3);
   c.translate(x,y);
   c.rotate(-.06);
   c.scale(pop,pop);
   const text=q.text??"SPEED UP!";
   const fill=c.createLinearGradient(-size*2,0,size*3,0);
   fill.addColorStop(0,"#fff35c");
   fill.addColorStop(.5,r.speedMultiplier>=3?"#ff9dec":"#ffe9ff");
   fill.addColorStop(1,r.speedMultiplier>=2?"#7df4ff":"#fff35c");
   outlined(c,text,12,0,size*1.25,fill);
   // Draw a vector lightning bolt so it stays crisp without emoji-font dependencies.
   c.font="700 "+size*1.25+"px Fredoka";
   const tw=c.measureText(text).width;
   c.translate(-tw/2-5,0);
   c.scale(size/30,size/30);
   c.beginPath();
   c.moveTo(3,-14);c.lineTo(-9,2);c.lineTo(-1,2);c.lineTo(-5,14);c.lineTo(11,-4);c.lineTo(2,-4);c.closePath();
   c.lineJoin="round";c.lineWidth=4;c.strokeStyle="#57258f";c.stroke();
   c.fillStyle="#fff35c";c.fill();
   c.restore();
 }

 if(r.phase==="playing") {
   const b=biomeAt(r.x,r.mode);
   const duration=2.8;
   const progress=b.since/(modes[r.mode].speed*duration);
   if(progress>=0 && progress<1) {
     const alpha=Math.min(1,progress*8+.08,(1-progress)*4);
     // Start banner is visible immediately; later banners fade in.
     const entry=b.index===0?1:Math.min(1,.15+progress*8);
     let size=Math.min(43,h*.065,w*.075);
     c.font="700 "+size+"px Fredoka";
     const label=["🧁 ","🌈 ","✨ "][b.index]+b.name+"!";
     const measured=c.measureText(label).width;
     if(measured>w-48)size*= (w-48)/measured;
     c.globalAlpha=Math.max(0,Math.min(alpha,entry));
     c.translate(w/2,h*.23);
     const pop=1+.1*Math.exp(-progress*12)*Math.sin(progress*20);
     c.scale(pop,pop);
     c.font="700 "+size+"px Fredoka";
     const bw=Math.min(w-20,c.measureText(label).width+48);
     c.fillStyle=b.index===2?"#211653dd":"#6936a8cc";
     c.beginPath();c.roundRect(-bw/2,-size*.85,bw,size*1.7,size*.8);c.fill();
     c.strokeStyle="#ffffffbb";c.lineWidth=2;c.stroke();
     
     outlined(c,label,0,0,size,"#fffbe0");
     for(let i=0;i<8;i++) {
       const side=i%2?1:-1;
       shine(c,side*(bw/2+10+(i%3)*9),Math.sin(t*4+i)*size*.9,5+(i%3)*2,rainbow[i%6]);
     }
   }
 }
 c.restore();
}

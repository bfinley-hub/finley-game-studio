import { rainbow } from "../data/config";
import type { Run } from "../engine/types";
import { boostIntensity } from "../engine/boost";
import { biomeAt } from "../engine/biomes";
import { modes } from "../data/config";
import type { C } from "./art";
import { shine } from "./art";

export interface Callout {
  x:number;
  y:number;
  age:number;
}

export function speedLines(c:C,w:number,h:number,r:Run,t:number) {
  const intensity=boostIntensity(r);
  if(intensity<=0)return;
  c.save();
  c.lineCap="round";
  const count=r.mode==="little-kid"?20:32;
  for(let i=0;i<count;i++) {
    const f=(i*.61803398875)%1;
    const len=(55+((i*37)%100))*(r.mode==="little-kid"?.8:1.15);
    const span=w+len*2;
    const x=w+len-((t*(w*.9+450+i%5*130)+i*173.7)%span);
    // Keep the middle of the playfield readable; streak along upper and lower bands.
    const y=h*(i%2===0 ? .12+f*.29 : .69+f*.28);
    c.globalAlpha=intensity*(.35+.4*f);
    c.strokeStyle=i%3===0?"#ffffff":rainbow[i%rainbow.length];
    c.lineWidth=2+(i%3)*1.2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y);c.stroke();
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
 c:C,w:number,h:number,r:Run,list:Callout[],dt:number,t:number,
) {
 const scale=Math.min(h/670,w/660);
 const left=w*.24;
 const base=h*.664+Math.max(0,-r.y-220)*scale;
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
   const x=Math.max(half+8,Math.min(w-half-8,left+(q.x-r.x)*scale+30));
   const y=Math.max(95,Math.min(h-100,base+q.y*scale-125*scale-a*35));
   c.save();
   c.globalAlpha=Math.min(1,(1.15-a)*3);
   c.translate(x,y);
   c.rotate(-.06);
   c.scale(pop,pop);
   outlined(c,"SPEED UP!",12,0,size,"#fff35c");
   // Draw a vector lightning bolt so it stays crisp without emoji-font dependencies.
   const tw=c.measureText("SPEED UP!").width;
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

import { rainbow } from "../data/config";
import type { Run } from "../engine/types";
import { boostIntensity } from "../engine/boost";
import { biomeAt } from "../engine/biomes";

import type { C } from "./art";



const mod=(a:number,b:number)=>((a%b)+b)%b;

export function speedLines(c:C,w:number,h:number,r:Run,t:number,animation=t) {
  const intensity=boostIntensity(r);
  if(intensity<=0)return;
  const m=r.speedMultiplier;
  const space=biomeAt(r.elapsed,r.race).weights.slice(2).reduce((a,b)=>a+b);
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

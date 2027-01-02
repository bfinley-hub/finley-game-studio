import type { C } from "./art";
import { gradient, oval, shine } from "./art";
import { crystal } from "./sky";
import { rand, sprinkle } from "./biomes";

const frostings = ["#ff91c5", "#bca0ff", "#8ee8d2", "#fff0b5"];
const sprinkles = ["#fff9e8", "#ff4f91", "#6c78ff", "#30c8af", "#ffc532", "#a85ee8"];

export function themedIsland(
  c: C, x: number, y: number, w: number, upper: boolean,
  biome: number, t: number, seed: number,
) {
  c.save();
  c.translate(x, y);
  const depth = upper ? 42 : 105;
  const variant = Math.abs(Math.floor(rand(seed * .013) * 4));
  if (biome === 0 || biome === 3) {
    const frost = biome===3?"#ff42bd":frostings[variant];
    c.beginPath();
    c.moveTo(-3, 10);
    c.lineTo(w + 3, 10);
    c.lineTo(w - Math.min(65, w*.15), depth - 8);
    c.quadraticCurveTo(w*.5, depth + 15, Math.min(65,w*.15), depth-8);
    c.closePath();
    c.fillStyle = biome===3?gradient(c,0,depth,"#67ffff","#6623ba","#ff61eb"):gradient(c, 0, depth, "#f3bd80", "#d88c59", "#a95862");
    c.fill();
    c.save();
    c.clip();
    for(let j=0;j<w;j+=34) {
      c.beginPath();
      c.moveTo(j,20);
      c.lineTo(w*.5+(j-w*.5)*.85,depth+10);
      c.strokeStyle=j%68===0?"#ffe0b088":"#a65d6744";
      c.lineWidth=9;
      c.stroke();
    }
    c.restore();
    c.fillStyle=frost;
    c.beginPath();
    c.moveTo(0,-1);
    c.lineTo(w,-1);
    c.quadraticCurveTo(w+9,0,w+5,17);
    c.lineTo(w,25);
    const count=Math.max(1,Math.round(w/48));
    for(let i=count-1;i>=0;i--) {
      const a=(w*i)/count, b=(w*(i+1))/count;
      const drip=22+(upper?10:25)*(.35+.65*rand(i+variant*7));
      c.lineTo(b-9,24);
      c.bezierCurveTo(b-15,24,b-13,drip,b-24,drip);
      c.bezierCurveTo(b-35,drip,b-33,23,a+5,23);
      c.lineTo(a,23);
    }
    c.quadraticCurveTo(-11,20,-5,5);
    c.quadraticCurveTo(-5,-1,0,-1);
    c.closePath();
    c.fill();
    c.fillStyle="#ffffff99";
    c.beginPath();c.roundRect(2,0,w-4,5,3);c.fill();
    for(let j=12,i=0;j<w-8;j+=23,i++)
      sprinkle(c,j,11+(i%3)*4,10,rand(i+variant*3)*5.5,sprinkles[(i+variant)%6]);
  } else {
    const body=c.createLinearGradient(0,0,0,depth+15);
    body.addColorStop(0,"#9a70ed");
    body.addColorStop(.45,"#51328f");
    body.addColorStop(1,"#211c59");
    for(let j=30;j<w-15;j+=57) {
      const size=depth*(.55+.55*Math.sin(j/w*Math.PI));
      crystal(c,j,12,size,Math.PI+.2*Math.sin(j));
    }
    pathAt(c,w,depth,body);
    c.fillStyle=gradient(c,0,22,"#c4ffff","#64d9f5","#8b6cf0");
    c.beginPath();c.roundRect(-5,0,w+10,23,11);c.fill();
    c.strokeStyle="#ecffff";c.lineWidth=3;
    c.beginPath();c.moveTo(4,2);c.lineTo(w-4,2);c.stroke();
    for(let j=23,i=0;j<w-12;j+=47,i++) {
      const yy=32+(i%3)*Math.min(13,depth*.2);
      shine(c,j,yy,3+2*Math.sin(t*3+i)**2,i%2?"#fff5b5":"#b4faff");
      if(i%2===0) {
        c.fillStyle="#ffffffbb";
        c.fillRect(j,10,14,3);
      }
    }
  }
  c.restore();
}
function pathAt(c:C,w:number,depth:number,fill:CanvasGradient) {
  c.beginPath();
  c.moveTo(0,8);c.lineTo(w,8);
  c.lineTo(w-35,depth*.48);
  c.lineTo(w*.72,depth*.62);
  c.lineTo(w*.48,depth);
  c.lineTo(w*.25,depth*.6);
  c.lineTo(30,depth*.43);
  c.closePath();
  c.fillStyle=fill;c.fill();
  c.strokeStyle="#bda5ff";c.lineWidth=1.5;c.stroke();
  oval(c,w*.5,depth*.38,Math.min(65,w*.13),depth*.13,"#e98bea44");
}


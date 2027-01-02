import { rainbow } from "../data/config";

import { type C, oval, gradient, path, shine } from "./art";
import { Sky, crystal } from "./sky";
import { softGlow as glow } from "./softglow";

export const rand = (i: number) => Math.abs(Math.sin(i * 452.23 + 32) * 8921) % 1;
const mod = (a: number, b: number) => ((a % b) + b) % b;
const candy = ["#ff8fbd", "#bca3ff", "#7fe0ca", "#ffd36e", "#86cfff", "#ffab91"];

export function sprinkle(
  c: C, x: number, y: number, size: number, angle: number, color: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(-size / 2, 0);
  c.lineTo(size / 2, 0);
  c.lineWidth = size * 0.34;
  c.lineCap = "round";
  c.strokeStyle = color;
  c.stroke();
  c.restore();
}

function each(
  w: number, spacing: number, offset: number,
  draw: (x: number, k: number) => void,
) {
  const shift = Math.floor(offset / spacing);
  const rem = mod(offset, spacing);
  for (let i = -2; i <= w / spacing + 2; i++)
    draw(i * spacing - rem, i + shift);
}

function cupcake(c: C, x: number, y: number, s: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const color = candy[mod(k, candy.length)];
  const wrap = candy[mod(k + 1, candy.length)];
  path(c, "M-91 -108L91 -108L67 0Q0 15 -67 0Z", gradient(c, -108, 0, wrap, "#d989b6"), "#fff8ff", 3);
  c.strokeStyle = "#ffffff80";
  c.lineWidth = 7;
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.moveTo(i * 25, -98);
    c.lineTo(i * 19, -7);
    c.stroke();
  }
  oval(c, 0, -119, 108, 35, color);
  oval(c, -53, -115, 15, 38, color);
  oval(c, 7, -108, 14, 40, color);
  oval(c, 62, -116, 13, 32, color);
  oval(c, 0, -155, 82, 39, color);
  oval(c, -5, -188, 57, 32, color);
  path(c, "M-44 -193Q-35 -224 -3 -226Q24 -231 17 -260Q65 -230 43 -190Q0 -171 -44 -193Z", color);
  c.strokeStyle = "#ffffffb0";
  c.lineWidth = 7;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-76, -139);
  c.quadraticCurveTo(0, -117, 70, -145);
  c.moveTo(-43, -174);
  c.quadraticCurveTo(0, -158, 42, -181);
  c.stroke();
  oval(c, 5, -247, 16, 16, "#ff558f");
  oval(c, 0, -252, 5, 5, "#ffffffcc");
  for (let i = 0; i < 13; i++) {
    const sx = (rand(k * 17 + i) - 0.5) * (i < 7 ? 165 : 110);
    const sy = i < 7 ? -128 + rand(i + 8) * 20 : -199 + rand(i + 3) * 43;
    sprinkle(c, sx, sy, 12, rand(i + k) * 6, i % 3 === 0 ? "#ffffff" : rainbow[i % 6]);
  }
  c.restore();
}

function lollipop(c: C, x: number, y: number, s: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate((rand(k) - 0.5) * 0.18);
  c.fillStyle = "#fffdf5";
  c.fillRect(-7, -170, 14, 170);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = "#ff9bc8";
    c.fillRect(-7, -145 + i * 30, 14, 9);
  }
  const color = candy[mod(k + 2, 6)];
  oval(c, 0, -201, 59, 59, "#ffffff");
  oval(c, 0, -201, 53, 53, ["#ff77b1", "#a98bff", "#ffb95e", "#55cfbf", "#65baf5", "#f58bd6"][mod(k, 6)]);
  c.beginPath();
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 5;
    const r = (i / 90) * 49;
    const px = Math.cos(a) * r, py = -201 + Math.sin(a) * r;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.strokeStyle = "#fff9ef";
  c.lineWidth = 10;
  c.lineCap = "round";
  c.stroke();
  path(c, "M0 -143L-31 -159L-28 -128ZM0 -143L31 -159L28 -128Z", color, "#fff", 2);
  oval(c, 0, -143, 8, 8, color);
  c.restore();
}

function candyTree(c: C, x: number, y: number, s: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-12, -100, 0, -205);
  c.lineWidth = 24;
  c.strokeStyle = "#fffaf2";
  c.stroke();
  c.setLineDash([13, 17]);
  c.strokeStyle = "#ff79ae";
  c.stroke();
  c.setLineDash([]);
  const col = candy[mod(k + 2, candy.length)];
  for (const [a, b, r] of [[-48,-190,47],[43,-192,49],[-22,-235,55],[29,-235,49],[0,-185,57]])
    oval(c, a, b, r, r * 0.9, col);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 20 + (i % 3) * 20;
    oval(c, Math.cos(a)*r, -213+Math.sin(a)*r*.7, 7, 9, i % 2 ? "#fff8e8" : "#ff5d9e", a);
  }
  oval(c, -28, -253, 18, 8, "#ffffffa0", -.4);
  c.restore();
}

function puff(c: C, x: number, y: number, s: number, color: string) {
  oval(c, x, y, 70*s, 25*s, color);
  oval(c, x-28*s, y-14*s, 32*s, 29*s, color);
  oval(c, x+12*s, y-24*s, 42*s, 40*s, color);
  oval(c, x+46*s, y-8*s, 30*s, 25*s, color);
}

function cupcakeSky(c: C, w: number, h: number, t: number, d: number) {
  const u = Math.min(h, w * 1.05);
  c.fillStyle = gradient(c, 0, h, "#83ddff", "#b8edff", "#f1e5ff", "#ffd9ed", "#fff2d7");
  c.fillRect(0, 0, w, h);
  glow(c, w*.76, h*.23, u*.34, "#fffbd9dd");
  oval(c, w*.76, h*.23, u*.075, u*.075, "#fffbe0");
  each(w, u*.55, d*.035 + 100, (x,k) => {
    puff(c, x, h*(.16 + rand(k+4)*.23), (u/900)*(.8+rand(k)*.65), "#ffffffcc");
  });
  // Distant frosting hills.
  for (let layer = 0; layer < 2; layer++) {
    const colors = layer ? ["#fff4fb", "#ffc4e1", "#f7a9d0"] : ["#e5ffe9", "#b9edda", "#a6dfd0"];
    const base = h*(layer ? .79 : .66);
    c.beginPath();
    c.moveTo(-20, h+20);
    for (let x=-20; x<=w+40; x+=20) {
      const q=(x+d*(layer ? .1 : .055))/u;
      c.lineTo(x, base + Math.sin(q*3.4+layer*2)*u*.055 + Math.cos(q*6.1)*u*.025);
    }
    c.lineTo(w+40,h+20);
    c.closePath();
    c.fillStyle=gradient(c,base-u*.08,h,...colors);
    c.fill();
  }
  c.save();
  c.globalAlpha = .76;
  each(w, u*.43, d*.12, (x,k) => {
    cupcake(c,x,h*(.77+rand(k+19)*.05),(u/800)*(.65+rand(k+3)*.4),k+2);
  });
  c.restore();
  each(w,u*.28,d*.25,(x,k)=>{
    const y=h*(.93+rand(k+8)*.08);
    const s=(u/750)*(.7+rand(k+2)*.48);
    if(mod(k,3)===0) lollipop(c,x,y,s,k);
    else if(mod(k,3)===1) cupcake(c,x,y+u*.04,s*1.12,k);
    else candyTree(c,x,y,s,k);
  });
  for(let i=0;i<52;i++) {
    const x=mod(rand(i+300)*(w+40)-d*(.12+rand(i+10)*.3),w+40)-20;
    const y=mod(rand(i+500)*h+Math.sin(t*.8+i)*13+t*(4+rand(i)*7),h);
    sprinkle(c,x,y,Math.max(5,u*.012)*( .7+rand(i+2)*.8),t*(i%2?.6:-.5)+i,["#ff5fa2","#a478ff","#ffb52e","#31cbb0","#ffffff","#48aef5"][i%6]);
  }
}

function planet(
  c: C, x: number, y: number, r: number,
  colors: [string,string,string], ring?: string,
) {
  c.save();
  c.translate(x,y);
  c.rotate(-.3);
  glow(c,0,0,r*1.8,colors[1]+"66");
  if(ring) {
    c.beginPath();
    c.ellipse(0,0,r*1.85,r*.48,0,Math.PI,Math.PI*2);
    c.strokeStyle=ring;
    c.lineWidth=r*.17;
    c.stroke();
  }
  const g=c.createRadialGradient(-r*.38,-r*.4,r*.05,0,0,r*1.1);
  g.addColorStop(0,colors[0]);
  g.addColorStop(.5,colors[1]);
  g.addColorStop(1,colors[2]);
  oval(c,0,0,r,r,g);
  c.save();
  c.beginPath();
  c.arc(0,0,r,0,Math.PI*2);
  c.clip();
  for(let i=0;i<4;i++) {
    oval(c,0,-r*.5+i*r*.35,r*1.2,r*(i%2?.06:.12),"#ffffff24",-.08);
  }
  c.restore();
  if(ring) {
    c.beginPath();
    c.ellipse(0,0,r*1.85,r*.48,0,0,Math.PI);
    c.strokeStyle=ring;
    c.lineWidth=r*.17;
    c.stroke();
    c.beginPath();
    c.ellipse(0,0,r*2.08,r*.62,0,.12,Math.PI-.12);
    c.strokeStyle=ring+"88";
    c.lineWidth=r*.035;
    c.stroke();
  }
  c.restore();
}

function moon(c:C,x:number,y:number,r:number,angle:number) {
  c.save();
  c.translate(x,y);
  glow(c,0,0,r*2.1,"#b8f4ff55");
  c.rotate(angle);
  c.beginPath();
  c.arc(0,0,r,0,Math.PI*2);
  c.clip();
  c.beginPath();
  c.rect(-r,-r,r*2,r*2);
  c.arc(r*.43,-r*.2,r*.86,0,Math.PI*2);
  c.fillStyle=gradient(c,-r,r,"#fffde0","#d5f7ff","#8bd9ff");
  c.fill("evenodd");
  c.restore();
}

function spaceSky(c:C,w:number,h:number,t:number,d:number) {
  const u=Math.min(h,w*1.05);
  c.fillStyle=gradient(c,0,h,"#070b2d","#171044","#351666","#241451","#090d30");
  c.fillRect(0,0,w,h);
  each(w,u*.48,d*.025,(x,k)=>{
    const y=h*(.25+rand(k+30)*.55);
    const col=["#e64dc4","#536bff","#24c8df","#9b4dff"][mod(k,4)];
    glow(c,x,y,u*(.38+rand(k)*.2),col+"80");
    glow(c,x+u*.13,y-u*.08,u*.23,col+"55");
  });
  for(let i=0;i<220;i++) {
    const depth=.015+rand(i+700)*.09;
    const x=mod(rand(i+900)*(w+20)-d*depth,w+20)-10;
    const y=rand(i+1200)*h;
    const alpha=.45+.5*(.5+.5*Math.sin(t*(1+rand(i)*2)+i));
    c.globalAlpha=alpha;
    const size=.5+rand(i+4)*1.4;
    oval(c,x,y,size,size,i%5===0?"#a9eaff":"#ffffff");
  }
  c.globalAlpha=1;
  for(let i=0;i<25;i++) {
    const x=mod(rand(i+44)*w-d*.07,w+20);
    const y=rand(i+80)*h*.9;
    shine(c,x,y,(2+rand(i+3)*4)*(.75+.25*Math.sin(t*2+i)),i%2?"#fff4b8":"#c9f7ff");
  }
  // Use a wide repeating orbit so large celestial bodies have room to breathe.
  each(w,Math.max(u*1.35,w*.78),d*.055-Math.max(u*1.35,w*.78)*.72,(x,k)=>{
    const palettes: [string,string,string][] = [
      ["#ffe6fa","#e78be8","#6540bb"],
      ["#d2fff4","#45c9d8","#28539f"],
      ["#fff0bc","#ffae83","#b451a5"],
    ];
    planet(c,x,h*(.29+rand(k+12)*.12),u*(.105+rand(k+5)*.025),
      palettes[mod(k,3)],["#ffe8b8","#c9fbff","#ffd1f3"][mod(k,3)]);
  });
  each(w,u*.85,d*.12+u*.35,(x,k)=>{
    if(mod(k,2)===0) moon(c,x,h*(.18+rand(k+2)*.2),u*.052,-.3);
    else planet(c,x,h*(.64+rand(k)*.12),u*.035,["#ffe4f3","#ff91be","#8d3f9e"]);
  });
  for(let i=0;i<3;i++) {
    const cycle=t/(2.7+i*.8)+i*.37;
    const f=cycle%1;
    if(f<.48) {
      const q=f/.48;
      const k=Math.floor(cycle)+i*31;
      const x=w*(.25+rand(k)*.85)-q*u*.48;
      const y=h*(.06+rand(k+8)*.35)+q*u*.22;
      const a=Math.sin(q*Math.PI);
      const tail=c.createLinearGradient(x,y,x+u*.15,y-u*.069);
      tail.addColorStop(0,"#ffffff");
      tail.addColorStop(.25,"#a8edffbb");
      tail.addColorStop(1,"#a8edff00");
      c.globalAlpha=a;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+u*.15,y-u*.069);
      c.strokeStyle=tail;c.lineWidth=3;c.lineCap="round";c.stroke();
      glow(c,x,y,13,"#b9f5ffaa");
      shine(c,x,y,7,"#ffffff");
      c.globalAlpha=1;
    }
  }
  each(w,u*.24,d*.3,(x,k)=>{
    c.save();
    c.globalAlpha=.55;
    const y=h*(.91+rand(k+40)*.12)+Math.sin(t+k)*5;
    crystal(c,x,y,u*(.1+rand(k+9)*.17),(rand(k)-.5)*.8);
    c.restore();
    const ay=h*(.78+rand(k+70)*.13)+Math.sin(t*.9+k*2)*9;
    oval(c,x+u*.1,ay,u*.025,u*.017,"#65508f",k);
    oval(c,x+u*.094,ay-u*.004,u*.008,u*.005,"#a18bc4");
  });
}

export class Layer {
  canvas=document.createElement("canvas");
  ctx=this.canvas.getContext("2d")!;
  begin(c:C) {
    if(this.canvas.width!==c.canvas.width || this.canvas.height!==c.canvas.height) {
      this.canvas.width=c.canvas.width;
      this.canvas.height=c.canvas.height;
    }
    const b=this.ctx;
    b.setTransform(1,0,0,1,0,0);
    b.globalAlpha=1;
    b.globalCompositeOperation="source-over";
    b.clearRect(0,0,this.canvas.width,this.canvas.height);
    b.setTransform(c.getTransform());
    return b;
  }
  put(c:C,alpha=1) {
    c.save();
    c.setTransform(1,0,0,1,0,0);
    c.globalAlpha=alpha;
    c.drawImage(this.canvas,0,0);
    c.restore();
  }
}

export class BiomeSky {
  private rainbow=new Sky();
  private layer=new Layer();
  private animation?: number;
  private previous=0;
  private draw(index:number,c:C,w:number,h:number,t:number,d:number) {
    if(index===0) cupcakeSky(c,w,h,t,d);
    else if(index===1) {
      this.rainbow.render(c,w,h,t,d,false);
      const u=Math.min(h,w*1.05);
      each(w,u*.48,d*.16,(x,k)=>{
        puff(c,x,h*(.12+rand(k+140)*.43),(u/1100)*(.55+rand(k+20)*.65),"#fff5ff70");
      });
    }
    else {
      spaceSky(c,w,h,t,d);
      if(index===3){
        const u=Math.min(h,w);
        c.fillStyle=gradient(c,0,h,"#ff24764d","#ff60ed66","#2f0094aa");
        c.fillRect(0,0,w,h);
        each(w,u*.8,d*.08-u*.52,(x,k)=>{
          const y=h*(.25+rand(k+3)*.28);
          glow(c,x,y,u*.5,"#ff40cfcc");
          for(let i=0;i<3;i++){
            const phase=(t*.25+i/3)%1;
            c.save();c.globalAlpha=1-phase;
            c.beginPath();c.arc(x,y,u*(.09+phase*.32),0,Math.PI*2);
            c.strokeStyle=i%2?"#fffb99":"#77fff7";c.lineWidth=4;c.stroke();c.restore();
          }
          planet(c,x,y,u*.092,["#fffdee","#ffa4ea","#8b3ecb"],"#80ffff");
          for(let j=0;j<10;j++)sprinkle(c,x+u*(rand(j)*.11-.055),y+u*(rand(j+1)*.09-.045),u*.018,j,rainbow[j%6]);
        });
      }
    }
  }
  render(c:C,w:number,h:number,t:number,d:number,menu:boolean,weights:number[],multiplier=1) {
    if(this.animation===undefined)this.animation=t;
    else this.animation+=Math.max(0,t-this.previous)*(menu?1:multiplier);
    this.previous=t;
    t=this.animation;

    const active=weights.map((a,i)=>({a,i})).filter(v=>v.a>0);
    const first=active[0];
    this.draw(first.i,c,w,h,t,d);
    for(const next of active.slice(1)) {
      this.draw(next.i,this.layer.begin(c),w,h,t,d);
      this.layer.put(c,next.a);
    }
  }
}

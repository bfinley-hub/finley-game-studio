import {distance,moving,preview,type Hole,type Ball,type Point} from '../engine/physics'
import {bumper,landscape,line,oval} from './course'
export function renderer(canvas:HTMLCanvasElement,h:Hole,id:number){
 const c=canvas.getContext('2d')!
 const bg=document.createElement('canvas')
 const rect=canvas.getBoundingClientRect()
 const factor=Math.max(1,Math.min(3,Math.ceil(Math.max(rect.width,rect.height)*window.devicePixelRatio/1100)))
 canvas.width=bg.width=1100*factor;canvas.height=bg.height=510*factor
 const base=bg.getContext('2d')!;base.scale(factor,factor)
 landscape(base,h,id)
 c.scale(factor,factor);c.lineCap='round';c.lineJoin='round'
 let lift=0
 return (s:Ball,aim?:Point,fx?:{time:number,p:Point,splash:boolean})=>{
   const t=s.time
   c.drawImage(bg,0,0,1100,510)
   for(const z of h.zones)if(z.type==='water'){
     for(let i=0;i<z.w*z.h/110;i++){
       const x=z.x-z.w+10+(i*53%(2*z.w-24))+Math.sin(t+i)*4,y=z.y-z.h+9+(i*37%(2*z.h-14))
       line(c,[x,y],[x+9,y],2,'#ffffff88')
     }
   }
   for(const rail of moving(h,t))bumper(c,rail,rail.r===9)
   for(const m of h.motors)if(m.type==='mill'){oval(c,m.x,m.y,17,'#883f2c');oval(c,m.x,m.y,12,'#ffdc69')}
   const [x,y]=h.cup
   oval(c,x,y+2,19,'#dcff99',16);oval(c,x,y,18,'#396a37',16);oval(c,x,y+2,15,'#163931',13)
   lift+=((distance(s.p,h.cup)<105?1:0)-lift)*.18
   c.save();c.translate(x,y)
   if(canvas.clientWidth>canvas.parentElement!.clientWidth)c.rotate(Math.PI/2)
   line(c,[0,0],[42,21],5,'#19463147')
   c.translate(0,-49*lift)
   line(c,[1,0],[1,-86],6,'#7d6749');line(c,[0,-1],[0,-87],4,'#fffbed')
   const wave=Math.sin(t*3)*3
   c.beginPath();c.moveTo(1,-86);c.bezierCurveTo(22,-94,34,-74+wave,56,-75+wave)
   c.quadraticCurveTo(48,-51+wave,1,-55);c.fillStyle='#df3f33';c.fill()
   c.beginPath();c.moveTo(1,-86);c.bezierCurveTo(22,-94,34,-74+wave,56,-75+wave)
   c.quadraticCurveTo(33,-65+wave,1,-57);c.fillStyle='#ff5546';c.fill()
   c.fillStyle='white';c.font='700 21px "Fredoka Variable"';c.fillText(String(h.number),10,-65)
   oval(c,0,-88,4.5,'#ffda60');c.restore()
   if(!s.sunk){
     const [u,v]=s.p
     if(!s.rolling){
       c.setLineDash([5,6]);c.beginPath();c.arc(u,v,23+Math.sin(t*3),0,Math.PI*2);c.strokeStyle='#ffffffbe';c.lineWidth=2;c.stroke();c.setLineDash([])
       if(aim){
         const end:Point=[u-aim[0]/6,v-aim[1]/6]
         line(c,[u,v],end,6,'#163a3488');line(c,[u,v],end,3,'#ffdc5e');oval(c,...end,7,'#fff9cf')
         preview(h,s,aim).forEach((p,i)=>oval(c,...p,i<14?3.6:2.7,'white'))
       }else if(!s.strokes&&id===0&&h.number===1){
         c.save();c.translate(u,v);c.rotate(-.208)
         for(let j=0;j<6;j++)oval(c,38+j*14,0,3.2,'#ffffffda')
         for(const k of [-7,7])line(c,[116,k],[125,0],3.5,'white')
         c.restore()
       }
     }
     c.save();c.shadowBlur=9;c.shadowColor='#163b2b9a';oval(c,u+2,v+5,12,'#234b3677',10);c.restore()
     const g=c.createRadialGradient(u-4,v-5,3,u,v,12);g.addColorStop(0,'white');g.addColorStop(.56,'#fff');g.addColorStop(1,'#b5c8ca')
     oval(c,u,v,11.5,'#607c66');c.fillStyle=g;c.fill()
   }
   if(fx){
     const a=t-fx.time
     if(a<1.35)for(let j=0;j<(fx.splash?30:96);j++){
       const x=fx.p[0]+Math.sin(j*37)*a*(fx.splash?94:225),y=fx.p[1]+a*(320*a-(fx.splash?115:265)*(1+j%7/8))
       c.save();c.globalAlpha=Math.max(0,1-a/(fx.splash?.6:1.35));c.translate(x,y);c.rotate(a*8+j)
       c.fillStyle=fx.splash?'#ccffff':['#ffdb31','#ff6754','white','#49bbee'][j%4];c.fillRect(-3,-5,6,10);c.restore()
     }
   }
 }
}

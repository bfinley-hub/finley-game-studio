import {boundary,distance,type Point,type Hole,type Rail} from '../engine/physics'
export type C=CanvasRenderingContext2D
export function oval(c:C,x:number,y:number,r:number,color:string,h=r){
 c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
export function line(c:C,a:Point,b:Point,w:number,color:string){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function stroke(c:C,p:Path2D,w:number,color:string){
 c.strokeStyle=color;c.lineWidth=w;c.stroke(p)
}
export function bumper(c:C,{a,b,r}:Rail,rotor=false){
 c.save();c.lineCap='round'
 c.translate(1,6);line(c,a,b,2*r+4,'#163d3670');c.translate(-1,-3)
 line(c,a,b,2*r,'#713d2a');c.translate(0,-5)
 line(c,a,b,2*r,rotor?'#cc4233':'#b06536')
 line(c,a,b,2*r-5,rotor?'#ff6850':'#efa65a')
 if(distance(a,b)<1){
   oval(c,...a,r-6,'#ffd48e')
   for(let i=6;i<r-6;i+=7){c.beginPath();c.arc(...a,i,0,Math.PI*2);c.lineWidth=2;c.strokeStyle='#dc9153';c.stroke()}
 }else{
   line(c,a,b,rotor?9:3,rotor?'#fff1c0':'#ce8040')
   for(const p of [a,b])oval(c,...p,4,'#8e4b2c')
 }
 c.restore()
}
const palettes=[
 ['#489c54','#8ad75e','#5cbe56','#fff4cd','#cdb681','#216d44','#31934b','#5bbc4b','#99d552'],
 ['#306e54','#8ac260','#4eaa67','#f5b669','#995932','#164e43','#217557','#419453','#85b95b'],
 ['#43a8aa','#78dc92','#3db78a','#fff1ca','#bc9165','#176969','#228675','#3cb484','#9ade79'],
 ['#e68b50','#e7d75c','#94be54','#ffdda2','#be7046','#974b36','#ce6333','#f59832','#ffc654']
]
export function landscape(c:C,h:Hole,id:number){
 let seed=333+h.number*4
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const [grass,light,dark,top,side,...leaf]=palettes[id]
 c.lineJoin='round';c.lineCap='round'
 c.fillStyle=grass;c.fillRect(0,0,1100,510)
 for(let i=0;i<400;i++)oval(c,rand()*1100,rand()*510,rand()*48,'#d7fa6f12')
 const creek=new Path2D('M -45 205 C 75 50 250 186 325 -45 M 735 550 C 805 350 1020 505 1150 290')
 for(const [i,color] of ['#256950','#78bf57','#c2df71','#277e86','#39b7c2','#53cdd0'].entries())stroke(c,creek,[97,88,78,70,61,49][i],color)
 for(let i=0;i<2400;i++){
   const x=rand()*1100,y=rand()*510
   c.lineWidth=56
   if(c.isPointInStroke(creek,x*c.getTransform().a,y*c.getTransform().d)){
     line(c,[x,y],[x+rand()*13,y],2,'#ceffff7a')
     continue
   }
   if(rand()<.85){
     line(c,[x,y],[x-2,y-4],2,'#173e392b');line(c,[x+1,y],[x+3,y-5],2,'#ebff833d')
   }else{
     const color=['#fffce2','#ffdb42','#ff977a'][i%3]
     for(let j=0;j<5;j++)oval(c,x+2*Math.cos(j*1.257),y+2*Math.sin(j*1.257),1.8,color)
     oval(c,x,y,1.5,'#ffad23')
   }
 }
 c.save();c.translate(187,105);c.rotate(-.28)
 for(let i=-5;i<=5;i++){
   const y=i*10
   line(c,[-30,y+3],[30,y+3],11,'#80482e');line(c,[-30,y],[30,y],9,i%2?'#efa95a':'#ffd182')
 }
 for(const x of [-26,26]){
   line(c,[x,-54],[x,54],5,'#a76331')
   for(const y of [-52,0,52]){oval(c,x,y,6,'#76472d');oval(c,x,y-3,5,'#ffc772')}
 }
 c.restore()
 function tree(x:number,y:number,r:number){
   const a=rand()*6
   oval(c,x+6,y+10,r*1.13,'#123d3c47',r)
   for(let l=0;l<4;l++){
     const size=r*(1-l*.15),u=x-l*r*.07,v=y-l*r*.125
     oval(c,u,v,size*.86,leaf[l])
     for(let j=0;j<8;j++){
       const theta=a+j*.785+l*.32
       oval(c,u+Math.cos(theta)*size*.67,v+Math.sin(theta)*size*.62,(.29+rand()*.15)*size,leaf[l])
     }
   }
   for(let i=0;i<5;i++)oval(c,x-r*.45+rand()*r*.6,y-r*.82+rand()*r*.44,r*.09,'#f5ff9b65',r*.06)
 }
 for(let i=0;i<115;i++){
   const x=rand()*1100,y=rand()*510
   if((x>58&&x<1042&&y>41&&y<469)||rand()<.23)continue
   tree(x,y,12+rand()*34)
 }
 for(const [x,y,r] of [[0,15,69],[78,36,48],[121,4,30],[386,70,40],[444,12,55],[626,0,30],[947,12,43],[1020,51,54],[1090,96,60],[1050,200,27],[34,291,32],[0,349,50],[52,432,57],[117,487,47],[299,510,33],[677,448,33],[725,410,24],[979,490,46],[1053,454,48],[1100,440,48]])tree(x,y,r)
 const p=new Path2D()
 h.bounds.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath()
 c.save();c.translate(2,11);c.shadowBlur=13;c.shadowColor='#143d34aa'
 stroke(c,p,49,'#1e633a');c.shadowBlur=0;c.translate(-2,-5)
 stroke(c,p,42,side);c.translate(0,-7);stroke(c,p,42,top)
 c.restore()
 for(const {a,b} of boundary(h)){
   const len=distance(a,b),u=(b[0]-a[0])/len,v=(b[1]-a[1])/len
   for(let j=1;j<Math.round(len/67);j++){
     const d=len*j/Math.round(len/67),x=a[0]+d*u,y=a[1]+d*v-1
     line(c,[x-v*19,y+u*19],[x+v*19,y-u*19],1.6,'#613e1e36')
   }
 }
 c.save();c.clip(p)
 const g=c.createLinearGradient(0,70,90,450);g.addColorStop(0,light);g.addColorStop(1,dark)
 c.fillStyle=g;c.fill(p)
 for(let x=-400;x<1300;x+=108)line(c,[x,0],[x-308,510],46,'#f3ff9821')
 for(let i=0;i<16500;i++)oval(c,rand()*1100,rand()*510,.35+rand()*.85,i%2?'#16473315':'#f8ffbe26',.7)
 stroke(c,p,31,'#16513324');stroke(c,p,15,'#1651333d')
 for(const z of h.zones){
   const {x,y,w,h:height,type}=z
   if(type==='sand'){
     const bunker=new Path2D()
     for(let i=0;i<=100;i++){
       const a=i*Math.PI/50,r=1+.104*Math.sin(3*a+.6)+.055*Math.sin(5*a)
       bunker.lineTo(x+w*r*Math.cos(a),y+height*r*Math.sin(a))
     }
     bunker.closePath()
     stroke(c,bunker,10,'#428f42');stroke(c,bunker,5,'#fdf0a4')
     c.save();c.clip(bunker);c.fillStyle='#ffdb89';c.fill(bunker)
     stroke(c,bunker,10,'#eeb55e')
     for(let i=0;i<570;i++)oval(c,x+(rand()*2-1)*w,y+(rand()*2-1)*height,rand()*1.7,i%2?'#cb8b467a':'#fff7c0',1)
     c.restore()
   }else if(type==='water'){
     c.fillStyle='#208db0';c.fillRect(x-w,y-height,2*w,height*2)
     c.fillStyle='#46c8dc';c.fillRect(x-w+4,y-height+5,2*w-8,height*2-9)
   }else{
     c.save();c.translate(x,y);c.fillStyle=type==='boost'?'#fc9d32':'#277f475e'
     c.beginPath();c.roundRect(-w,-height,2*w,2*height,11);c.fill();c.rotate(z.angle)
     for(const a of [-18,0,18])for(const b of [-13,13])line(c,[a-5,b],[a+6,0],5,'#fffbc6c9')
     c.restore()
   }
 }
 c.restore()
 h.rails.forEach(r=>bumper(c,r))
}

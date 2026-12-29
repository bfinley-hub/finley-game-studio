export type Point = [number, number]
export type Rail = {a:Point,b:Point,r:number, velocity?:(p:Point)=>Point}
export type Zone = {type:'water'|'sand'|'slope'|'boost', x:number,y:number,w:number,h:number,angle:number}
export type Motor = {type:'mill'|'gate',x:number,y:number,size:number,speed:number}
export type Hole = {number:number,name:string,par:number,bounds:Point[],tee:Point,cup:Point,rails:Rail[],zones:Zone[],motors:Motor[]}
export const radius=10, dt=1/180, cap=10
export const distance=([x,y]:Point,[u,v]:Point)=>Math.hypot(x-u,y-v)
export function inside([x,y]:Point,poly:Point[]){
  let hit=false
  poly.forEach(([a,b],i)=>{
    const [c,d]=poly[(i+1)%poly.length]
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit
  })
  return hit
}
export function contains(z:Zone,[x,y]:Point){
  const a=Math.abs(x-z.x)/z.w,b=Math.abs(y-z.y)/z.h
  return z.type==='sand'?a*a+b*b<=1:a<=1&&b<=1
}
export function boundary(h:Hole):Rail[]{
  return h.bounds.map((a,i)=>({a,b:h.bounds[(i+1)%h.bounds.length],r:0}))
}
export function moving(h:Hole,t:number):Rail[]{
  return h.motors.flatMap<Rail>(({x,y,size,speed,type})=>{
    const phase=t*speed
    if(type==='gate'){
      const cy=y+size*Math.sin(phase)
      return [{a:[x,cy-42],b:[x,cy+42],r:11,velocity:()=>[0,size*speed*Math.cos(phase)]}]
    }
    return [phase,phase+Math.PI/2].map(angle=>{
      const u=size*Math.cos(angle),v=size*Math.sin(angle)
      return {a:[x-u,y-v],b:[x+u,y+v],r:9,velocity:([a,b]:Point):Point=>[(y-b)*speed,(a-x)*speed]}
    })
  })
}
export function nearest([x,y]:Point,{a:[a,b],b:[c,d]}:Rail):Point{
  const u=c-a,v=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)))
  return [a+u*k,b+v*k]
}
export function start(h:Hole){
  return {p:[...h.tee] as Point,v:[0,0] as Point,safe:h.tee,time:0,strokes:0,sunk:false,
    impact:undefined as Point|undefined,rolling:false,lip:false,pad:undefined as Zone|undefined,rails:[...boundary(h),...h.rails],elapsed:0}
}
export type Ball=ReturnType<typeof start>
export type Event='clack'|'sand'|'boost'|'water'|'cup'|'lip'
export function shoot(s:Ball,v:Point){
  if(s.rolling||s.sunk||s.strokes>=cap)return
  s.safe=[...s.p];s.v=[...v];s.strokes++;s.rolling=true;s.elapsed=0;s.pad=undefined
}
function collide(s:Ball,rail:Rail){
  const q=nearest(s.p,rail),d=distance(s.p,q)
  if(d>=radius+rail.r)return false
  const nx=d?(s.p[0]-q[0])/d:1,ny=d?(s.p[1]-q[1])/d:0
  s.p=[q[0]+nx*(radius+rail.r+.001),q[1]+ny*(radius+rail.r+.001)]
  const [u,v]=rail.velocity?.(q)??[0,0]
  const dot=(s.v[0]-u)*nx+(s.v[1]-v)*ny
  if(dot>=0)return false
  const impulse=(rail.r?1.93:1.83)*dot
  s.v[0]-=impulse*nx;s.v[1]-=impulse*ny
  return true
}
function stop(s:Ball,p:Point){
  s.p=[...p];s.v=[0,0];s.rolling=false;s.lip=false
}
// One fixed tick. Limit each displacement to less than half a ball radius.
export function tick(h:Hole,s:Ball):Event|undefined{
  s.time+=dt
  if(s.sunk||(!s.rolling&&s.strokes>=cap))return
  if(!s.rolling)return
  const dynamic=moving(h,s.time)
  s.elapsed+=dt
  let event:Event|undefined
  const steps=Math.max(1,Math.ceil(Math.hypot(...s.v)*dt/4)),delta=dt/steps
  for(let i=0;i<steps;i++){
    let drag=244,pad:Zone|undefined
    for(const z of h.zones){
      if(!contains(z,s.p))continue
      if(z.type==='water')continue
      if(z.type==='sand'){drag=1450;event='sand';continue}
      if(z.type==='boost'){
        pad=z
        if(s.pad===z)continue
        event='boost'
      }
      const force=z.type==='boost'?365:430*delta
      s.v[0]+=force*Math.cos(z.angle);s.v[1]+=force*Math.sin(z.angle)
    }
    s.pad=pad
    const speed=Math.hypot(...s.v)
    const scale=Math.max(0,Math.min(1100,speed-drag*delta))/(speed||1)
    s.v[0]*=scale;s.v[1]*=scale
    s.p[0]+=s.v[0]*delta;s.p[1]+=s.v[1]*delta
    for(const rail of [...dynamic,...s.rails])if(collide(s,rail))event='clack'
    if(!inside(s.p,h.bounds)){stop(s,s.safe);return event}
    // Check the new lie before stopping, including the last fraction of a putt.
    if(h.zones.some(z=>z.type==='water'&&contains(z,s.p))){
      s.impact=[...s.p]
      s.strokes=Math.min(cap,s.strokes+1)
      stop(s,s.safe)
      return 'water'
    }
    const d=distance(s.p,h.cup)
    if(d>21)s.lip=false
    if(d<15&&!s.lip){
      if(speed<325){stop(s,h.cup);s.sunk=true;return 'cup'}
      const [x,y]=s.v
      const offset=((s.p[0]-h.cup[0])*y-(s.p[1]-h.cup[1])*x)/speed
      const angle=(offset<0?1:-1)*(.25+Math.abs(offset)*.033)
      s.v=[.68*(x*Math.cos(angle)-y*Math.sin(angle)),.68*(x*Math.sin(angle)+y*Math.cos(angle))]
      s.lip=true;event='lip'
    }
    if(Math.hypot(...s.v)<1||s.elapsed>10){stop(s,s.p);break}
  }
  return event
}
export function preview(h:Hole,s:Ball,v:Point){
  const copy={...s,p:[...s.p] as Point}
  shoot(copy,v)
  const dots:Point[]=[]
  let last=s.p,bounces=0
  for(let i=0;i<500&&copy.rolling&&dots.length<28;i++){
    const e=tick(h,copy)
    if(e==='water'||(e==='clack'&&++bounces>1))break
    if(distance(copy.p,last)>=13){last=[...copy.p];dots.push(last)}
  }
  return dots
}

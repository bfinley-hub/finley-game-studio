import {expect,it} from 'vitest'
import {cap,dt,preview,shoot,start,tick,type Hole,type Point,type Zone,type Event} from '../src/engine/physics'

const base:Hole={
  number:1,name:'Test',par:2,tee:[100,200],cup:[600,200],
  bounds:[[0,0],[800,0],[800,400],[0,400]],rails:[],motors:[],zones:[]
}
function zone(type:Zone['type'],angle=0):Zone{
  return {type,x:100,y:200,w:60,h:60,angle}
}
function run(options:Partial<Hole>,v:Point,ticks=1900){
  const h={...base,...options},s=start(h),events=new Set<Event>()
  shoot(s,v)
  for(let i=0;i<ticks&&s.rolling;i++){
    const event=tick(h,s)
    if(event)events.add(event)
  }
  return {s,events}
}
it('reflects off the boundary, losing normal speed and preserving tangential direction',()=>{
  const {s,events}=run({tee:[12,200]},[-800,120],1)
  expect(events.has('clack')).toBe(true)
  expect(s.p[0]).toBeGreaterThanOrEqual(10)
  expect(s.v[0]).toBeCloseTo(664,-1)
  expect(s.v[1]).toBeGreaterThan(119)
})
it('rebounds off a circular bumper without tunneling',()=>{
  const {s,events}=run({rails:[{a:[140,200],b:[140,200],r:25}]},[840,0],2)
  expect(events.has('clack')).toBe(true)
  expect(s.v[0]).toBeLessThan(-750)
  expect(s.p[0]).toBeLessThan(105)
})
it('stops much earlier in sand',()=>{
  const dry=run({},[300,0])
  const sand=run({zones:[zone('sand')]},[300,0])
  expect(sand.events.has('sand')).toBe(true)
  expect(sand.s.p[0]).toBeLessThan(140)
  expect(dry.s.p[0]).toBeGreaterThan(280)
  expect(sand.s.rolling).toBe(false)
})
it('accelerates downhill in the indicated direction',()=>{
  const {s}=run({zones:[zone('slope',Math.PI/2)]},[100,0],30)
  expect(s.v[1]).toBeGreaterThan(45)
  expect(s.p[1]).toBeGreaterThan(200)
})
it('boosts once per pad entry',()=>{
  const {s}=run({zones:[zone('boost')]},[100,0],10)
  expect(s.v[0]).toBeCloseTo(465-244*dt*10)
})
it('charges a water penalty and returns to the previous lie',()=>{
  const h={...base,zones:[{...zone('water'),x:300}]},s=start(h)
  shoot(s,[180,0])
  while(s.rolling)tick(h,s)
  const lie=[...s.p]
  expect(lie).not.toEqual(h.tee)
  shoot(s,[400,0])
  let event
  while(s.rolling)event=tick(h,s)
  expect(event).toBe('water')
  expect(s).toMatchObject({p:lie,v:[0,0],strokes:3,rolling:false})
})
it('transfers velocity from the end of a moving gate',()=>{
  const {s,events}=run({motors:[{type:'gate',x:100,y:137,size:70,speed:2}]},[0,-10],1)
  expect(events.has('clack')).toBe(true)
  expect(s.v[1]).toBeGreaterThan(260)
})
it('captures a soft putt and deflects a fast one',()=>{
  const soft=run({},[520,0])
  expect(soft.events.has('cup')).toBe(true)
  expect(soft.s).toMatchObject({sunk:true,p:base.cup,rolling:false})
  const fast=run({},[800,0],140)
  expect(fast.events.has('lip')).toBe(true)
  expect(fast.s.sunk).toBe(false)
  expect(fast.s.p[1]).not.toBe(200)
})
it('keeps previews deterministic and separate from live shots',()=>{
  const s=start(base)
  const dots=preview(base,s,[550,0])
  expect(dots.length).toBeGreaterThan(0)
  expect(preview(base,s,[550,0])).toEqual(dots)
  expect(s).toEqual(start(base))
})
it('rejects extra strokes while rolling or at the cap',()=>{
  const s=start(base)
  s.strokes=cap-1
  shoot(s,[100,0])
  shoot(s,[500,0])
  expect(s.v).toEqual([100,0])
  while(s.rolling)tick(base,s)
  shoot(s,[500,0])
  expect(s.strokes).toBe(cap)
  expect(s.rolling).toBe(false)
})
it('penalizes water on the last step of a putt without exceeding the cap',()=>{
  const h={...base,zones:[{...zone('water'),x:160.001}]}
  const s=start(h)
  s.strokes=cap-1
  shoot(s,[2,0])
  expect(tick(h,s)).toBe('water')
  expect(s.p).toEqual(h.tee)
  expect(s.strokes).toBe(cap)
})

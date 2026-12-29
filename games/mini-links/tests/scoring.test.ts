import {expect,it} from 'vitest'
import {badge,format,leaders,record,relative,total,type Round} from '../src/engine/scoring'
import {courses} from '../src/data/courses'

function round(player:string,course:number,delta:number):Round{
  const scores=courses[course].holes.map(h=>h.par)
  scores[0]+=delta
  return {player,course,date:'2026-05-05',scores}
}
it.each([
  [1,2,'Hole-in-One'],[1,5,'Hole-in-One'],[2,5,'Albatross'],[2,4,'Eagle'],[2,3,'Birdie'],
  [3,3,'Par'],[4,3,'Bogey'],[5,3,'Double Bogey+'],[10,2,'Double Bogey+']
] as const)('awards %i on par %i as %s',(n,p,label)=>expect(badge(n,p)).toBe(label))
it('formats totals relative to the correct course',()=>{
  const r=round('Ben',0,-1)
  expect(total(r.scores)).toBe(26)
  expect(relative(r)).toBe(-1)
  expect([-1,0,1.3333].map(format)).toEqual(['-1','E','+1.33'])
})
it('keeps the lowest course record and the first winner on ties',()=>{
  const best=round('Mallory',0,0)
  const rounds=[round('Ben',0,3),round('Ben',1,-1),best,round('Ben',0,0)]
  expect(record(rounds,0)).toBe(best)
  expect(record(rounds,3)).toBeUndefined()
  expect(rounds[0].player).toBe('Ben')
})
it('ranks by average vs par across personal bests, counting every round and ace',()=>{
  const list=leaders([round('Ben',0,0),round('Ben',0,6),round('Ben',3,-1),round('Mallory',0,0)])
  expect(list.map(r=>r.player)).toEqual(['Ben','Mallory'])
  expect(list[0]).toMatchObject({average:-.5,count:2,rounds:3,aces:1,best:{course:3}})
  expect(list[1].average).toBe(0)
})
it('breaks ties by courses completed and then name',()=>{
  const list=leaders([round('Zoe',0,0),round('Mallory',0,0),round('Ben',1,0),round('Zoe',2,0)])
  expect(list.map(r=>r.player)).toEqual(['Zoe','Ben','Mallory'])
  expect(leaders([])).toEqual([])
})

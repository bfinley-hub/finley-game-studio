import {courses} from '../data/courses'
export type Round={player:string,course:number,date:string,scores:number[]}
export const total=(scores:number[])=>scores.reduce((sum,n)=>sum+n,0)
export const par=(course:number,count=9)=>total(courses[course].holes.slice(0,count).map(h=>h.par))
export const relative=(r:Round)=>total(r.scores)-par(r.course)
export const format=(n:number)=>n===0?'E':(n>0?'+':'')+Number(n.toFixed(2))
export function badge(n:number,p:number){
  if(n===1)return 'Hole-in-One'
  return ['Albatross','Eagle','Birdie','Par','Bogey','Double Bogey+'][Math.min(5,n-p+3)]
}
export function record(rounds:Round[],course:number){
  return rounds.filter(r=>r.course===course).sort((a,b)=>total(a.scores)-total(b.scores))[0] as Round|undefined
}
export function leaders(rounds:Round[]){
  return [...new Set(rounds.map(r=>r.player))].map(player=>{
    const list=rounds.filter(r=>r.player===player)
    const best=courses.map((_,i)=>record(list,i)).filter((r):r is Round=>!!r).sort((a,b)=>relative(a)-relative(b))
    return {player,average:total(best.map(relative))/best.length,count:best.length,rounds:list.length,
      aces:total(list.map(r=>r.scores.filter(n=>n===1).length)),best:best[0]}
  }).sort((a,b)=>a.average-b.average||b.count-a.count||a.player.localeCompare(b.player))
}

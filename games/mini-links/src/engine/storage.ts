import type {Round} from './scoring'
import type {Point} from './physics'
export type Progress={course:number,scores:number[],lie?:Point,strokes:number,time:number}
export const fresh=(course=0):Progress=>({course,scores:[],strokes:0,time:0})
type Data={players:string[],active:number,rounds:Round[],games:Progress[],muted:boolean}
const key='finley.mini-links.v1'
export function load():Data{
  try{
    const d=JSON.parse(localStorage.getItem(key)??'null')
    if(d?.players?.[d.active]&&d.games?.[d.active]&&Array.isArray(d.rounds))return d
  }catch{/* Private browsing or damaged save */}
  return {players:['Ben','Mallory'],active:0,rounds:[],games:[fresh(),fresh()],muted:false}
}
export function save(d:Data){
  try{localStorage.setItem(key,JSON.stringify(d));return true}catch{return false}
}

import {afterEach,expect,it,vi} from 'vitest'
import {fresh,load,save} from '../src/engine/storage'

afterEach(()=>{vi.unstubAllGlobals()})
it('keeps independent games, settings and scorecards between sessions',()=>{
  const store=new Map<string,string>()
  vi.stubGlobal('localStorage',{
    getItem:(key:string)=>store.get(key),
    setItem:(key:string,value:string)=>store.set(key,value)
  })
  const data=load()
  expect(data.players).toEqual(['Ben','Mallory'])
  data.games[0].scores.push(3)
  expect(data.games[1].scores).toEqual([])
  data.players.push('Alex')
  data.games.push(fresh(2))
  data.active=2
  data.muted=true
  data.rounds.push({player:'Alex',course:2,date:'2026-01-01',scores:Array(9).fill(3)})
  expect(save(data)).toBe(true)
  expect(load()).toEqual(data)
})
it('falls back to in-memory profiles when access is denied',()=>{
  const deny=()=>{throw new Error('denied')}
  vi.stubGlobal('localStorage',{getItem:deny,setItem:deny})
  const data=load()
  expect(data.players).toEqual(['Ben','Mallory'])
  expect(save(data)).toBe(false)
})
it('recovers from a truncated save',()=>{
  vi.stubGlobal('localStorage',{getItem:()=>'{broken'})
  expect(load().games).toEqual([fresh(),fresh()])
})

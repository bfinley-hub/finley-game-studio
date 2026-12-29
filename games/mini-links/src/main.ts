import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './ui/style.css'
import {courses} from './data/courses'
import {fresh,load,save} from './engine/storage'
import {badge,format,par,relative,total} from './engine/scoring'
import {start} from './engine/physics'
import {renderer} from './render/game'
import {icon} from './ui/icons'
import {board,escapeName,gallery,leaderboard,scorecard} from './ui/views'
import {play} from './ui/play'
import {unlock} from './audio/sound'

const data=load()
const pages=['Courses','Play','Scorecard','Leaderboard'] as const
type Page=typeof pages[number]
let page:Page='Play'
let session:ReturnType<typeof play>|undefined
const main=document.querySelector('main')!
const dialog=document.querySelector('dialog')!
const element=(id:string)=>document.getElementById(id)!
const game=()=>data.games[data.active]
const player=()=>data.players[data.active]
function persist(){
  element('warning').textContent=save(data)?'':'Storage unavailable. Progress lasts until you close this page.'
}
function modal(html:string){
  dialog.innerHTML=`<button id="close" aria-label="Close">${icon('close')}</button>${html}`
  element('close').onclick=()=>dialog.close()
  dialog.showModal()
}
function confirmChange(message:string,action:()=>void){
  modal(`<h2>${message}</h2><p>This clears your current round. Saved scores stay on the leaderboard.</p>
    <button class="primary" id="confirm">Start new round</button><button id="cancel">Cancel</button>`)
  element('cancel').onclick=()=>dialog.close()
  element('confirm').onclick=action
}
function switchPlayer(index:number){
  data.active=index
  persist()
  show(page)
}
function players(){
  if(session?.busy())return
  modal(`<h2>Choose player</h2>${data.players.map((p,i)=>`<button class="player" data-id="${i}"><span class="avatar">${escapeName(Array.from(p)[0])}</span>${escapeName(p)}${data.active===i?icon('check'):''}</button>`).join('')}
    <form><input required maxlength="18" aria-label="New player name" placeholder="New player name"><button class="primary">Add</button></form>`)
  dialog.querySelectorAll<HTMLButtonElement>('.player').forEach((b,i)=>b.onclick=()=>switchPlayer(i))
  const input=dialog.querySelector('input')!
  input.oninput=()=>input.setCustomValidity('')
  dialog.querySelector('form')!.onsubmit=e=>{
    e.preventDefault()
    const name=input.value.trim()
    if(!name||data.players.some(p=>p.toLowerCase()===name.toLowerCase())){
      input.setCustomValidity('Enter a new, unique name.')
      input.reportValidity()
      return
    }
    data.players.push(name)
    data.games.push(fresh())
    switchPlayer(data.players.length-1)
  }
}
function tools(){
  const label=data.muted?'Unmute':'Mute'
  element('tools').innerHTML=`<button id="sound" aria-label="${label}" title="${label} (M)">${icon(data.muted?'mute':'sound')}</button>
    <button id="profile" aria-label="Switch player"><span class="avatar">${escapeName(Array.from(player())[0])}</span><span>${escapeName(player())}</span>${icon('down')}</button>`
  element('sound').onclick=toggle
  element('profile').onclick=players
}
function toggle(){
  data.muted=!data.muted
  if(!data.muted)unlock()
  persist()
  tools()
}
function restart(course:number){
  data.games[data.active]=fresh(course)
  persist()
  show('Play')
}
function reset(){
  const g=game()
  data.games[data.active]={...fresh(g.course),scores:g.scores}
  persist()
  show('Play')
}
function settle(strokes:number,finished:boolean,sunk:boolean){
  if(!finished){persist();return}
  const g=game(),course=courses[g.course],h=course.holes[g.scores.length]
  const scores=[...g.scores,strokes]
  element("score").textContent=format(total(scores)-par(g.course,scores.length))
  main.querySelector(".progress .current")?.classList.replace("current","played")
  const complete=scores.length===course.holes.length
  const round={player:player(),course:g.course,date:new Date().toISOString(),scores}
  if(complete)data.rounds.push(round)
  data.games[data.active]={...fresh(g.course),scores:complete?[]:scores}
  persist()
  const result=sunk?badge(strokes,h.par):'Stroke limit'
  const overlay=document.createElement('div')
  overlay.className='result'
  overlay.setAttribute('role','status')
  overlay.innerHTML=`<h2>${result}</h2>Hole ${h.number} · ${strokes} ${strokes===1?'stroke':'strokes'}
    ${complete?`<p>${course.name} complete!<br>${total(scores)} strokes (${format(relative(round))})</p>`:''}
    <button class="primary">${complete?'View Scorecard':'Next Hole'} →</button>`
  main.querySelector('.field')!.append(overlay)
  overlay.querySelector('button')!.onclick=()=>show(complete?'Scorecard':'Play')
  element('reset').setAttribute('disabled','')
}
function show(next:Page){
  dialog.close()
  session?.stop()
  session=undefined
  page=next
  tools()
  document.querySelector('nav')!.innerHTML=pages.map(p=>`<button ${page===p?'aria-current="page"':''}>${icon(p)}${p}</button>`).join('')
  document.querySelectorAll<HTMLButtonElement>('nav button').forEach((b,i)=>b.onclick=()=>{
    if(!session?.busy())show(pages[i])
  })
  const g=game()
  if(page==='Courses'){
    main.innerHTML=gallery(g,data.rounds)
    main.querySelectorAll<HTMLButtonElement>('.card').forEach((b,i)=>{
      const h=courses[i].holes[0]
      renderer(b.querySelector('canvas')!,h,i)(start(h))
      b.onclick=()=>{
        if(i===g.course)show('Play')
        else if(g.strokes||g.scores.length)confirmChange(`Play ${courses[i].name}?`,()=>restart(i))
        else restart(i)
      }
    })
  }else if(page==='Play'){
    main.innerHTML=board(g)
    element('reset').onclick=reset
    element('retry').onclick=()=>{
      if(!session?.busy())confirmChange('Retry course?',()=>restart(g.course))
    }
    element('choose').onclick=()=>{if(!session?.busy())show('Courses')}
    session=play(main.querySelector('canvas')!,courses[g.course].holes[g.scores.length],g,()=>data.muted,settle)
  }else main.innerHTML=page==='Scorecard'?scorecard(g,player(),data.rounds):leaderboard(data.rounds)
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||dialog.open)return
  if(e.key.toLowerCase()==='m')toggle()
  if(e.key.toLowerCase()==='r'&&page==='Play')element('reset').click()
})
show(page)
persist()

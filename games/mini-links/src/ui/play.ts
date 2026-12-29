import {cap,dt,shoot,start,tick,type Point,type Hole} from '../engine/physics'
import type {Progress} from '../engine/storage'
import {sound,unlock} from '../audio/sound'
import {renderer} from '../render/game'

export function play(canvas:HTMLCanvasElement,hole:Hole,game:Progress,muted:()=>boolean,
  settle:(strokes:number,finished:boolean,sunk:boolean)=>void){
  const draw=renderer(canvas,hole,game.course)
  const ball=start(hole)
  ball.time=game.time
  ball.strokes=game.strokes
  if(game.lie)ball.p=[...game.lie]
  const hint=document.querySelector<HTMLElement>('#hint')!
  const strokes=document.querySelector<HTMLElement>('#strokes')!
  const instructions=hint.innerText
  let origin:Point|undefined, aim:Point|undefined
  let fx:Parameters<typeof draw>[2]
  let done=false
  function drag(e:PointerEvent){
    if(!origin||!canvas.hasPointerCapture(e.pointerId))return
    const rect=canvas.getBoundingClientRect()
    const x=origin[0]-e.clientX,y=origin[1]-e.clientY
    const d=Math.hypot(x,y)
    const speed=Math.min(840,d*6*1100/Math.max(rect.width,rect.height))
    const scale=speed/(d||1)
    aim=d<4?undefined:rect.width>rect.height?[x*scale,y*scale]:[-y*scale,x*scale]
    hint.textContent=aim?`Power ${Math.round(speed/8.4)}% · Release to putt`:instructions
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||origin||ball.rolling||done)return
    if(!muted())unlock()
    canvas.setPointerCapture(e.pointerId)
    origin=[e.clientX,e.clientY]
  }
  canvas.onpointermove=drag
  function cancel(){
    origin=aim=undefined
    hint.textContent=instructions
  }
  canvas.onlostpointercapture=e=>{if(origin&&!canvas.hasPointerCapture(e.pointerId))cancel()}
  canvas.onpointerup=e=>{
    if(!origin||!canvas.hasPointerCapture(e.pointerId))return
    drag(e)
    if(aim){
      sound('putt',muted())
      shoot(ball,aim)
      strokes.textContent=String(ball.strokes)
    }
    cancel()
  }
  let last=performance.now(),remaining=0,frame=0
  function animate(now:number){
    remaining+=Math.min(.06,(now-last)/1000)
    last=now
    while(remaining>=dt){
      remaining-=dt
      const rolling=ball.rolling
      const event=tick(hole,ball)
      if(event)sound(event==='cup'&&ball.strokes===1?'ace':event,muted())
      if(event==='water'||event==='cup'){
        fx={time:ball.time,p:event==='water'?ball.impact!:ball.p,splash:event==='water'}
        if(fx.splash)hint.textContent='Water! +1 stroke · Back to your last spot'
      }
      if(event==='lip')hint.textContent='Lip-out! Try a softer putt.'
      if(rolling&&!ball.rolling){
        game.time=ball.time
        game.lie=[...ball.p]
        game.strokes=ball.strokes
        strokes.textContent=String(ball.strokes)
        done=ball.sunk||ball.strokes>=cap
        settle(ball.strokes,done,ball.sunk)
      }
    }
    draw(ball,aim,fx)
    frame=requestAnimationFrame(animate)
  }
  frame=requestAnimationFrame(animate)
  return {stop:()=>cancelAnimationFrame(frame),busy:()=>ball.rolling}
}

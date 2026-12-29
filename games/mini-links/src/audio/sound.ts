import type {Event} from '../engine/physics'
let ctx:AudioContext|undefined
export function unlock(){
  try{ctx??=new AudioContext();void ctx.resume().catch(()=>{})}catch{/* silent device */}
}
let last=0
export function sound(name:Event|'ace'|'putt',muted:boolean){
  if(muted||!ctx)return
  const c=ctx,t=c.currentTime
  if((name==='clack'||name==='sand')&&t-last<.09)return
  last=t
  function tone(hz:number,end:number,duration:number,delay=0,volume=.16){
    const o=c.createOscillator(),g=c.createGain(),at=t+delay
    o.type='triangle';o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(end,at+duration)
    g.gain.setValueAtTime(volume,at);g.gain.exponentialRampToValueAtTime(.001,at+duration)
    o.connect(g).connect(c.destination);o.start(at);o.stop(at+duration)
  }
  if(name==='putt'){tone(550,80,.12);tone(1610,800,.035)}
  if(name==='clack'||name==='lip')tone(850,315,.08)
  if(name==='cup'||name==='ace'){
    ;[630,450,315,220].forEach((f,i)=>tone(f,f*.7,.12,i*.045))
    if(name==='ace')[523,659,784,1047].forEach((f,i)=>tone(f,f,.45,.23+i*.11))
  }
  if(name==='sand'||name==='boost'||name==='water'){
    const duration=name==='sand'?.09:.42
    const source=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain()
    source.buffer=c.createBuffer(1,Math.floor(c.sampleRate*duration),c.sampleRate)
    const samples=source.buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    filter.type='bandpass';filter.frequency.setValueAtTime(name==='boost'?300:2200,t)
    filter.frequency.exponentialRampToValueAtTime(name==='boost'?4000:400,t+duration)
    g.gain.setValueAtTime(name==='sand'?.045:.22,t);g.gain.linearRampToValueAtTime(0,t+duration)
    source.connect(filter).connect(g).connect(c.destination);source.start()
    if(name==='water')for(let i=0;i<7;i++)tone(280+i*49,980,.12,i*.041,.06)
  }
}

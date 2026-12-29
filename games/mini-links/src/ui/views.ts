import {courses} from '../data/courses'
import {badge,format,leaders,par,record,relative,total,type Round} from '../engine/scoring'
import type {Progress} from '../engine/storage'
import {icon} from './icons'

export const escapeName=(name:string)=>name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function best(rounds:Round[],i:number){
  const r=record(rounds,i)
  return r?`${escapeName(r.player)} · ${total(r.scores)} (${format(relative(r))})`:'No record yet'
}
export function gallery(game:Progress,rounds:Round[]){
  return `<h1>Courses</h1><div class="grid">${courses.map((c,i)=>`
    <button class="card" data-course="${i}"><canvas></canvas>
    <strong>${c.name}</strong><span>9 holes · Par ${par(i)}${i===game.course?' · Current course':''}</span>
    <small>${icon('Leaderboard')}${best(rounds,i)}</small></button>`).join('')}</div>`
}
export function board(game:Progress){
  const c=courses[game.course],h=c.holes[game.scores.length]
  return `<section class="hud">
    <button id="choose"><span class="emblem">${icon('flag')}</span><span>${c.name}${icon('down')}<small>${h.name}</small></span></button>
    <div class="stats">
    <div>Hole<b>${h.number}<small> / 9</small></b></div>
    <div>Par<b>${h.par}</b></div>
    <div>Strokes<b id="strokes">${game.strokes}</b></div>
    <div>Score<b id="score">${format(total(game.scores)-par(game.course,h.number-1))}</b></div>
    </div></section>
    <section class="board"><div class="field"><canvas aria-label="Drag back anywhere to aim and release to putt"></canvas></div>
    <footer><div class="tip">${icon('mouse')}<span id="hint" role="status">Drag back to aim · Release to putt</span></div>
    <button id="reset">${icon('reset')}Reset Hole <kbd>R</kbd></button>
    <button id="retry">${icon('retry')}Retry Course</button></footer></section>
    <div class="progress" aria-label="Course progress">${c.holes.map(hole=>`<span class="${hole===h?'current':hole.number<h.number?'played':''}">${hole.number<h.number?icon('check'):hole.number}</span>`).join('')}</div>`
}
export function scorecard(game:Progress,player:string,rounds:Round[]){
  const c=courses[game.course],scores=game.scores
  const history=rounds.filter(r=>r.player===player).reverse()
  return `<h1>Scorecard</h1><h2>${c.name} · ${escapeName(player)}</h2>
   <table><thead><tr><th>Hole</th><th>Par</th><th>Strokes</th><th>Result</th></tr></thead>
   <tbody>${c.holes.map((h,i)=>`<tr><td>${h.number}. ${h.name}</td><td>${h.par}</td><td>${scores[i]??(i===scores.length?game.strokes:'–')}</td><td>${scores[i]?badge(scores[i],h.par):i===scores.length?'In play':'–'}</td></tr>`).join('')}</tbody>
   <tfoot><tr><th>Completed</th><th>${par(game.course,scores.length)}</th><th>${total(scores)}</th><th>${format(total(scores)-par(game.course,scores.length))}</th></tr></tfoot></table>
   <h2>Past rounds</h2>${history.map((r,i)=>`<details ${i===0?"open":""}><summary>${courses[r.course].name} · ${total(r.scores)} (${format(relative(r))}) · ${new Date(r.date).toLocaleDateString()}</summary>Strokes by hole &nbsp; ${r.scores.join(' · ')}</details>`).join('')||'Finish a course to save your first round.'}`
}
export function leaderboard(rounds:Round[]){
  return `<h1>Leaderboard</h1><h2>Player rankings</h2><p>Average score against par using each player’s best round per course. Lowest wins.</p>
  ${rounds.length?`<table><thead><tr><th>Player</th><th>Avg</th><th>Courses</th><th>Rounds</th><th>Aces</th></tr></thead>
  <tbody>${leaders(rounds).map((r,i)=>`<tr><td>${i+1}. ${escapeName(r.player)}</td><td>${format(r.average)}</td><td>${r.count}</td><td>${r.rounds}</td><td>${r.aces}</td></tr>`).join('')}</tbody></table>`:'Complete nine holes to join the leaderboard.'}
  <h2>Course records</h2><table><tbody>${courses.map((c,i)=>`<tr><td>${c.name}</td><td>${best(rounds,i)}</td></tr>`).join('')}</tbody></table>`
}

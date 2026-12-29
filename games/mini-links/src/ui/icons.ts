const paths = {
  Courses: 'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2z M9 3v16m6-14v16',
  Play: 'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  Scorecard: 'M9 5H5v16h14V5h-4 M9 3h6v4H9z M9 12h6m-6 4h6',
  Leaderboard: 'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v6m-5 1h10',
  mute: 'M3 9h4l6-5v16l-6-5H3z M17 10l5 5m0-5-5 5',
  sound: 'M3 9h4l6-5v16l-6-5H3z M16 9q3 3 0 6m3-9q6 6 0 12',
  down: 'M6 9l6 6 6-6',
  reset: 'M3 10a9 9 0 1 1 2 8 M3 4v6h6',
  retry: 'M3 10a9 9 0 0 1 16-4l2 3V3m0 6h-6M21 14a9 9 0 0 1-16 4l-2-3v6m0-6h6',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0z M12 6v4',
  close:'M6 6l12 12M18 6L6 18',
  check:'M4 12l5 5L20 6',
  flag:'M6 21V3l14 5-14 5M3 21h6',
}
export function icon(name:keyof typeof paths){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="${name==='Play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
}

import {describe,it,expect} from 'vitest'
import {courses} from '../src/data/courses'
import {boundary,distance,inside,nearest,radius,shoot,start,tick,type Point} from '../src/engine/physics'

// Launch velocities in world units per second, with no wait between strokes.
const routes:Point[][]=[
[[583,-123]], // Sunny Bend
[[-400,-693]], // Buttercup Bank
[[623,-502]], // Clover Pass
[[793,108],[-62,245]], // The Picnic
[[727,-333],[238,-43]], // Daisy Chain
[[799,41],[-260,-63]], // Rolling Hills
[[-721,346],[157,-227]], // Orchard Turn
[[20,800]], // Sunbeam
[[559,-572],[325,-227]], // Garden Party
[[621,-2]], // Pine Needles
[[-77,-796]], // Log Jam
[[-764,237],[181,-101]], // Twin Pines
[[-788,135],[316,-510]], // Sawyer Creek
[[-712,365],[350,-50]], // Acorn Alley
[[527,602],[452,660]], // Switchback
[[761,-247],[-211,47]], // Cedar Split
[[571,-211],[18,203]], // Lumber Run
[[580,-551],[592,-95]], // Forest Lodge
[[-619,-45]], // Blue Bay
[[415,63],[600,8]], // The Dock
[[-557,264],[295,-299]], // Reed Islands
[[-218,593],[432,128]], // Skipping Stones
[[-661,-451],[62,-223]], // Marina Turn
[[287,-40],[-68,214]], // Long Pier
[[512,312],[157,-390]], // Tidal Lock
[[-290,-547],[-2,208]], // Pelican Point
[[313,-280],[239,-162]], // Island Hopper
[[566,243],[64,-215]], // First Spin
[[-644,475],[-144,-170]], // Golden Chute
[[311,-737],[-184,-180]], // Carousel
[[562,-280]], // Sky Slide
[[475,-644],[187,169]], // Whirligig
[[-560,-571],[234,289]], // Pinball Parade
[[593,-537],[-237,1]], // Last Tickets
[[627,-60],[-88,-182]], // Firefly Flight
[[-374,-469],[759,253]], // Sunset Finale
]
const holes=courses.flatMap(c=>c.holes)
it('has four named courses with nine distinct layouts each',()=>{
  expect(courses.map(c=>c.name)).toEqual(['Meadow Classic','Timber Trail','Lakeside Loop','Windmill Alley'])
  for(const c of courses)expect(c.holes.map(h=>h.number)).toEqual([1,2,3,4,5,6,7,8,9])
  expect(new Set(holes.map(({bounds,rails,zones,motors})=>JSON.stringify([bounds,rails,zones,motors]))).size).toBe(36)
  expect(routes).toHaveLength(36)
})
holes.forEach((h,index)=>describe(h.name,()=>{
  it('has a valid par and clear tee and cup',()=>{
    expect([2,3,4,5]).toContain(h.par)
    expect(distance(h.tee,h.cup)).toBeGreaterThan(600)
    for(const p of [h.tee,h.cup]){
      const margin=p===h.tee?radius:19
      expect(inside(p,h.bounds)).toBe(true)
      for(const r of [...boundary(h),...h.rails]){
        expect(distance(p,nearest(p,r))).toBeGreaterThan(r.r+margin)
      }
      for(const z of h.zones.filter(z=>z.type==='water')){
        const dx=Math.max(0,Math.abs(p[0]-z.x)-z.w)
        const dy=Math.max(0,Math.abs(p[1]-z.y)-z.h)
        expect(Math.hypot(dx,dy)).toBeGreaterThan(margin)
      }
    }
  })
  it('can be completed at or under par with legal shots',()=>{
    const s=start(h)
    for(const v of routes[index]){
      expect(Math.hypot(...v)).toBeLessThanOrEqual(840)
      shoot(s,v)
      for(let i=0;i<1900&&s.rolling;i++)tick(h,s)
      expect(s.rolling).toBe(false)
    }
    expect(s.sunk).toBe(true)
    expect(s.strokes).toBeLessThanOrEqual(h.par)
  })
}))

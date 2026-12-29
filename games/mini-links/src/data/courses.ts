import type {Hole,Point,Rail,Zone,Motor} from '../engine/physics'

const bar=(x:number,y:number,u:number,v:number,r=13):Rail=>({a:[x,y],b:[u,v],r})
const post=(x:number,y:number,r=26)=>bar(x,y,x,y,r)
const sand=(x:number,y:number,w=65,h=42):Zone=>({type:'sand',x,y,w,h,angle:0})
const pond=(x:number,y:number,w:number,h:number):Zone=>({...sand(x,y,w,h),type:'water'})
const pad=(x:number,y:number,angle=0,boost=false):Zone=>({type:boost?'boost':'slope',x,y,w:43,h:33,angle})
const gate=(x:number,y=255,size=84,speed=1.4):Motor=>({type:'gate',x,y,size,speed})
const mill=(x:number,y=255,size=91,speed=1.2):Motor=>({type:'mill',x,y,size,speed})
const shape=(...edges:number[]):Point[]=>{
  const points:Point[]=[[85,165],[165,85]]
  for(let i=0;i<edges.length;i+=2)points.push([edges[i],edges[i+1]])
  return points
}
const field=shape(935,85,1015,165,1015,345,935,425,165,425,85,345)
const dog=shape(405,85,405,265,680,265,680,85,935,85,1015,165,1015,345,935,425,165,425,85,345)
const fork=shape(935,85,1015,165,1015,345,935,425,720,425,615,280,480,280,390,425,165,425,85,345)
const neck=shape(360,85,470,190,640,190,760,85,935,85,1015,165,1015,345,935,425,760,425,640,320,470,320,360,425,165,425,85,345)
const steps=shape(310,85,450,205,710,205,710,85,935,85,1015,165,1015,345,935,425,550,425,430,335,160,335,85,260)
const flip=(p:Point[]):Point[]=>p.map(([x,y])=>[x,510-y])
const hole=(name:string,par:number,tee:Point,cup:Point,bounds:Point[],rails:Rail[]=[],zones:Zone[]=[],motors:Motor[]=[]):Hole=>({name,par,tee,cup,bounds,rails,zones,motors,number:0})
const course=(name:string,holes:Hole[])=>({name,holes:holes.map((h,i)=>({...h,number:i+1}))})
export const courses=[
 course('Meadow Classic',[
  hole('Sunny Bend',2,[217,320],[871,182],[[92,245],[166,171],[391,171],[490,76],[915,76],[1008,169],[1008,275],[933,350],[702,350],[610,438],[170,438],[92,360]],[],[sand(545,146,86,42),sand(672,325,71,41)]),
  hole('Buttercup Bank',2,[180,180],[917,330],field,[bar(445,175,580,270)],[sand(340,365)]),
  hole('Clover Pass',3,[185,330],[895,328],fork,[post(550,222)],[pad(367,219,-.65)]),
  hole('The Picnic',3,[195,245],[915,245],neck,[post(325,215),post(779,304)],[sand(890,145),sand(250,365)]),
  hole('Daisy Chain',3,[170,173],[895,355],field,[post(340,212,39),post(540,295,45),post(735,211,38)],[pad(540,155,.35)]),
  hole('Rolling Hills',3,[184,206],[900,146],steps,[bar(810,245,926,245)],[pad(570,317,-.25),sand(295,273)]),
  hole('Orchard Turn',4,[215,153],[893,149],dog,[post(348,294),post(741,340)],[sand(535,295,80,29)]),
  hole('Sunbeam',3,[163,275],[926,218],flip(fork),[bar(310,307,394,236),bar(720,340,833,222)],[pad(532,352,-.3)]),
  hole('Garden Party',4,[200,340],[903,155],field,[bar(370,425,370,225),bar(686,85,686,266),post(535,260)],[sand(510,136),sand(805,362),pad(430,207,.85)])
 ]),
 course('Timber Trail',[
  hole('Pine Needles',2,[185,260],[917,258],field,[post(384,201,45),post(569,319,45),post(729,178,38)]),
  hole('Log Jam',3,[177,170],[883,330],steps,[bar(307,218,401,306)],[],[gate(582,315,52)]),
  hole('Twin Pines',3,[190,256],[922,260],field,[bar(421,255,685,255,39),post(300,156),post(792,351)]),
  hole('Sawyer Creek',3,[202,350],[889,351],flip(dog),[bar(286,179,353,240),post(703,159)],[pond(525,214,92,31)]),
  hole('Acorn Alley',3,[187,254],[906,231],neck,[post(293,173),post(356,311),post(755,205),post(826,329)],[],[gate(538,255,26)]),
  hole('Switchback',4,[184,325],[897,159],field,[bar(307,425,435,215),bar(631,85,548,289),bar(695,425,816,240)]),
  hole('Cedar Split',3,[180,178],[912,346],field,[bar(390,297,579,183,24),bar(579,183,688,271,24),post(537,355)],[],[gate(822)]),
  hole('Lumber Run',4,[198,231],[897,267],flip(steps),[post(532,196),post(806,318)],[],[gate(338,267,45),gate(662,192,43,-1.8)]),
  hole('Forest Lodge',4,[202,158],[881,192],dog,[post(261,298,39),bar(725,261,855,338)],[],[gate(550,345,23,2)])
 ]),
 course('Lakeside Loop',[
  hole('Blue Bay',2,[189,333],[900,164],field,[],[pond(490,145,135,60),pond(634,372,155,53),pad(370,279,-.22,true)]),
  hole('The Dock',3,[204,217],[906,323],neck,[post(788,244)],[pond(555,212,87,22),pond(555,299,87,21)]),
  hole('Reed Islands',3,[188,260],[908,260],field,[],[pond(378,206,67,121),pond(707,303,67,122),pad(550,245,-.92,true)]),
  hole('Skipping Stones',3,[167,198],[915,325],field,[post(355,233),post(550,296),post(745,233)],[pond(555,128,209,43),pond(545,384,210,41)]),
  hole('Marina Turn',4,[212,330],[906,345],flip(dog),[],[pond(314,347,45,78),pond(785,272,54,76),pad(435,160,0,true)]),
  hole('Long Pier',3,[190,253],[925,250],field,[bar(434,262,624,262,16)],[pond(525,136,251,51),pond(525,380,251,45),pad(316,219,0,true)]),
  hole('Tidal Lock',4,[183,232],[875,143],steps,[post(802,311)],[pond(560,397,99,28),pond(870,230,65,33)],[gate(532,282,23)]),
  hole('Pelican Point',4,[178,350],[904,326],fork,[bar(251,188,373,188)],[pond(385,333,46,84),pond(705,345,44,86),pad(477,185,0,true)]),
  hole('Island Hopper',5,[161,247],[931,204],field,[post(557,254)],[pond(317,304,47,121),pond(762,204,48,119),pond(552,128,78,43),pad(415,171,.85,true),pad(685,360,0,true)])
 ]),
 course('Windmill Alley',[
  hole('First Spin',2,[190,255],[907,255],field,[],[],[mill(550)]),
  hole('Golden Chute',3,[189,181],[890,331],neck,[bar(307,281,375,225)],[pad(546,254,0,true)],[mill(786,232,75)]),
  hole('Carousel',3,[180,333],[915,164],field,[post(555,144),post(555,364)],[],[mill(375,215,86),mill(730,300,87,-1.4)]),
  hole('Sky Slide',3,[186,323],[921,180],flip(steps),[bar(764,234,883,294)],[pad(456,185,.2)],[gate(597,180,38,2)]),
  hole('Whirligig',4,[190,148],[894,155],dog,[],[pad(536,353,0,true)],[mill(286,302,86),mill(820,297,94,-1.3)]),
  hole('Pinball Parade',4,[185,181],[904,341],field,[bar(292,85,392,235),bar(705,280,831,425),post(323,351),post(804,159)],[],[mill(552,255,103,1.7)]),
  hole('Last Tickets',4,[204,354],[901,311],fork,[post(382,277),post(708,281)],[pad(324,195,-.1)],[gate(519,181,40,2),gate(601,181,40,-2)]),
  hole('Firefly Flight',4,[175,273],[926,201],field,[bar(414,265,507,425),bar(610,85,702,239)],[pad(470,180,.45,true)],[mill(289,223,78),mill(824,280,90)]),
  hole('Sunset Finale',5,[170,332],[927,163],field,[bar(413,425,413,216),bar(686,85,686,294)],[pad(492,200,1.05),sand(550,367,59,30)],[mill(284,232,86),gate(551,258,76,2),mill(817,278,82,-1.6)])
 ])
]

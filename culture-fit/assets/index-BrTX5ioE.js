var ke=Object.defineProperty;var we=(i,e,t)=>e in i?ke(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var k=(i,e,t)=>we(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))s(o);new MutationObserver(o=>{for(const a of o)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&s(r)}).observe(document,{childList:!0,subtree:!0});function t(o){const a={};return o.integrity&&(a.integrity=o.integrity),o.referrerPolicy&&(a.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?a.credentials="include":o.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(o){if(o.ep)return;o.ep=!0;const a=t(o);fetch(o.href,a)}})();const D={D:{type:"D",name:"Dominance",short:"Bulldozer",color:"#ef4444",bg:"#7f1d1d",beats:"S",weakTo:"I",motto:"Steamrolls conflict-avoiders"},S:{type:"S",name:"Steadiness",short:"Anchor",color:"#22c55e",bg:"#14532d",beats:"C",weakTo:"D",motto:"Patiently outlasts nitpickers"},C:{type:"C",name:"Conscientiousness",short:"Auditor",color:"#3b82f6",bg:"#1e3a8a",beats:"I",weakTo:"S",motto:"Fact-checks smooth-talkers"},I:{type:"I",name:"Influence",short:"Schmoozer",color:"#f59e0b",bg:"#78350f",beats:"D",weakTo:"C",motto:"Charms & manipulates bulldozers"}};function ee(i,e){return D[i].beats===e?2:D[e].beats===i?.5:1}function ie(i){return D[i].weakTo}const N={interrupt:{id:"interrupt",name:"Interrupt",type:"D",power:42,accuracy:100,maxPp:25,effect:"none",desc:"Talk loudly right over their sentence."},steal_credit:{id:"steal_credit",name:"Steal Credit",type:"D",power:58,accuracy:95,maxPp:15,effect:"drain",desc:"Present their work as yours. Restores a bit of Morale."},power_pose:{id:"power_pose",name:"Power Pose",type:"D",power:0,accuracy:100,maxPp:20,effect:"atkUp",desc:"Lean over the conference table. Boosts Attack!"},mandatory_ot:{id:"mandatory_ot",name:"Mandatory Overtime",type:"D",power:78,accuracy:90,maxPp:10,effect:"none",desc:"Schedule a 4:55 PM Friday sync. Massive D damage."},hostile_takeover:{id:"hostile_takeover",name:"Hostile Takeover",type:"D",power:95,accuracy:88,maxPp:6,effect:"none",desc:"Executive bulldozer finisher that crushes Steadiness."},flatter:{id:"flatter",name:"Flatter",type:"I",power:42,accuracy:100,maxPp:25,effect:"none",desc:"Compliment their blazer until their guard drops."},water_cooler:{id:"water_cooler",name:"Water Cooler Gossip",type:"I",power:56,accuracy:95,maxPp:18,effect:"defDown",desc:"Spread a juicy rumor. Damages and lowers Defense."},hype_speech:{id:"hype_speech",name:"Hype Speech",type:"I",power:0,accuracy:100,maxPp:20,effect:"atkUp",desc:"Rally the room with zero actual details. Boosts Attack!"},buzzword_blitz:{id:"buzzword_blitz",name:"Buzzword Blitz",type:"I",power:76,accuracy:92,maxPp:10,effect:"none",desc:"Synergize paradigm-shifting AI verticals at them."},networking_charm:{id:"networking_charm",name:"Rainmaker Pitch",type:"I",power:92,accuracy:90,maxPp:6,effect:"none",desc:"Close a deal on pure charisma. Wrecks Dominance!"},quiet_quit:{id:"quiet_quit",name:"Quiet Quit",type:"S",power:42,accuracy:100,maxPp:25,effect:"none",desc:"Do the exact job description with serene calm."},passive_smile:{id:"passive_smile",name:"Passive-Aggressive Smile",type:"S",power:58,accuracy:95,maxPp:18,effect:"none",desc:"Nod politely while changing nothing."},coffee_run:{id:"coffee_run",name:"Coffee Run",type:"S",power:0,accuracy:100,maxPp:12,effect:"heal",desc:"Sneak out for iced coffee. Restores 45% Morale!"},de_escalate:{id:"de_escalate",name:"De-Escalate",type:"S",power:74,accuracy:95,maxPp:12,effect:"drain",desc:"Outlast their panic with calm patience. Heals slightly."},shadow_veto:{id:"shadow_veto",name:"Quiet Pocket Veto",type:"S",power:92,accuracy:90,maxPp:6,effect:"none",desc:"Let their urgent project die peacefully in committee."},cite_policy:{id:"cite_policy",name:"Cite Policy",type:"C",power:42,accuracy:100,maxPp:25,effect:"none",desc:"Quote Section 4.2(b) of the employee handbook."},last_email:{id:"last_email",name:"Per My Last Email",type:"C",power:60,accuracy:98,maxPp:16,effect:"none",desc:"Attach the timestamped screenshot. Pierces smooth-talkers."},gaslight_memo:{id:"gaslight_memo",name:"Compliance Audit",type:"C",power:48,accuracy:95,maxPp:16,effect:"defDown",desc:"Request 14 receipts from 2023. Lowers Defense."},reply_all:{id:"reply_all",name:"Reply-All Storm",type:"C",power:78,accuracy:92,maxPp:10,effect:"none",desc:"CC the entire department with highlighted typos."},audit_trail:{id:"audit_trail",name:"Forensic Audit",type:"C",power:94,accuracy:90,maxPp:6,effect:"none",desc:"Expose every inflated metric in the deck. Wrecks Influence!"}},g={stubborn_intern:{id:"stubborn_intern",name:"Stubborn Intern",type:"D",roleTitle:"Bulldozer Starter",baseHp:46,baseAtk:56,baseDef:44,baseSpd:50,spriteSheet:"starters",spriteCol:0,spriteRow:0,evolveLevel:10,evolvesTo:"micromanager",learnset:[{level:1,moveId:"interrupt"},{level:1,moveId:"power_pose"},{level:6,moveId:"steal_credit"},{level:12,moveId:"mandatory_ot"}],flavor:"Unpaid, unqualified, and already acting like the VP.",catchRate:.55},micromanager:{id:"micromanager",name:"Micromanager",type:"D",roleTitle:"Floor Boss",baseHp:64,baseAtk:74,baseDef:58,baseSpd:62,spriteSheet:"foes",spriteCol:2,spriteRow:0,evolveLevel:20,evolvesTo:"hostile_exec",learnset:[{level:1,moveId:"interrupt"},{level:6,moveId:"steal_credit"},{level:10,moveId:"mandatory_ot"},{level:16,moveId:"power_pose"}],flavor:"Hovers behind your monitor asking 'got a quick sec?'",catchRate:.42},hostile_exec:{id:"hostile_exec",name:"Hostile Exec",type:"D",roleTitle:"Corporate Shark",baseHp:84,baseAtk:96,baseDef:76,baseSpd:78,spriteSheet:"foes",spriteCol:1,spriteRow:3,learnset:[{level:1,moveId:"steal_credit"},{level:10,moveId:"mandatory_ot"},{level:16,moveId:"power_pose"},{level:20,moveId:"hostile_takeover"}],flavor:"Literal shark in a tailored pinstripe suit.",catchRate:.28},schmoozer:{id:"schmoozer",name:"Schmoozer",type:"I",roleTitle:"Sweet Talker Starter",baseHp:45,baseAtk:52,baseDef:42,baseSpd:58,spriteSheet:"starters",spriteCol:1,spriteRow:0,evolveLevel:10,evolvesTo:"office_hypeman",learnset:[{level:1,moveId:"flatter"},{level:1,moveId:"hype_speech"},{level:6,moveId:"water_cooler"},{level:12,moveId:"buzzword_blitz"}],flavor:"Remembers everyone's dog's name, forgets every deadline.",catchRate:.55},office_hypeman:{id:"office_hypeman",name:"Office Hype-Man",type:"I",roleTitle:"Top Closer",baseHp:62,baseAtk:70,baseDef:56,baseSpd:76,spriteSheet:"foes",spriteCol:0,spriteRow:1,evolveLevel:20,evolvesTo:"rainmaker",learnset:[{level:1,moveId:"flatter"},{level:6,moveId:"water_cooler"},{level:10,moveId:"buzzword_blitz"},{level:16,moveId:"hype_speech"}],flavor:"Turns a broken spreadsheet into a standing ovation.",catchRate:.42},rainmaker:{id:"rainmaker",name:"Rainmaker",type:"I",roleTitle:"VP of Charm",baseHp:82,baseAtk:90,baseDef:72,baseSpd:94,spriteSheet:"foes",spriteCol:1,spriteRow:2,learnset:[{level:1,moveId:"water_cooler"},{level:10,moveId:"buzzword_blitz"},{level:16,moveId:"hype_speech"},{level:20,moveId:"networking_charm"}],flavor:"Closes million-dollar contracts over brunch.",catchRate:.28},yes_man:{id:"yes_man",name:"Yes-Man",type:"S",roleTitle:"People Pleaser Starter",baseHp:56,baseAtk:46,baseDef:54,baseSpd:44,spriteSheet:"starters",spriteCol:0,spriteRow:1,evolveLevel:10,evolvesTo:"quiet_anchor",learnset:[{level:1,moveId:"quiet_quit"},{level:1,moveId:"coffee_run"},{level:6,moveId:"passive_smile"},{level:12,moveId:"de_escalate"}],flavor:"Nods warmly, wears headphones, survives every layoff.",catchRate:.55},quiet_anchor:{id:"quiet_anchor",name:"Quiet Anchor",type:"S",roleTitle:"Middle Ops",baseHp:76,baseAtk:62,baseDef:72,baseSpd:56,spriteSheet:"foes",spriteCol:2,spriteRow:1,evolveLevel:20,evolvesTo:"shadow_coo",learnset:[{level:1,moveId:"quiet_quit"},{level:6,moveId:"passive_smile"},{level:10,moveId:"de_escalate"},{level:14,moveId:"coffee_run"}],flavor:"Only person who actually knows where the passwords are.",catchRate:.42},shadow_coo:{id:"shadow_coo",name:"Shadow COO",type:"S",roleTitle:"Unshakeable Pillar",baseHp:98,baseAtk:80,baseDef:92,baseSpd:70,spriteSheet:"foes",spriteCol:0,spriteRow:2,learnset:[{level:1,moveId:"passive_smile"},{level:10,moveId:"de_escalate"},{level:14,moveId:"coffee_run"},{level:20,moveId:"shadow_veto"}],flavor:"Runs the whole empire without ever raising his voice.",catchRate:.28},spreadsheet_gremlin:{id:"spreadsheet_gremlin",name:"Spreadsheet Gremlin",type:"C",roleTitle:"Policy Nerd Starter",baseHp:48,baseAtk:54,baseDef:52,baseSpd:46,spriteSheet:"starters",spriteCol:1,spriteRow:1,evolveLevel:10,evolvesTo:"compliance_hawk",learnset:[{level:1,moveId:"cite_policy"},{level:1,moveId:"gaslight_memo"},{level:6,moveId:"last_email"},{level:12,moveId:"reply_all"}],flavor:"Color-codes VLOOKUPs for fun on Sunday nights.",catchRate:.55},compliance_hawk:{id:"compliance_hawk",name:"Compliance Hawk",type:"C",roleTitle:"Internal Auditor",baseHp:66,baseAtk:74,baseDef:72,baseSpd:60,spriteSheet:"foes",spriteCol:3,spriteRow:1,evolveLevel:20,evolvesTo:"chief_auditor",learnset:[{level:1,moveId:"cite_policy"},{level:6,moveId:"last_email"},{level:10,moveId:"reply_all"},{level:15,moveId:"gaslight_memo"}],flavor:"Spots an unapproved $4.50 receipt from three floors away.",catchRate:.42},chief_auditor:{id:"chief_auditor",name:"Chief Auditor",type:"C",roleTitle:"VP of Compliance",baseHp:84,baseAtk:94,baseDef:90,baseSpd:74,spriteSheet:"foes",spriteCol:2,spriteRow:2,learnset:[{level:1,moveId:"last_email"},{level:10,moveId:"reply_all"},{level:15,moveId:"gaslight_memo"},{level:20,moveId:"audit_trail"}],flavor:"Carries a clipboard that makes executives sweat.",catchRate:.28},eager_bagger:{id:"eager_bagger",name:"Eager Bagger",type:"S",roleTitle:"Entry-Level Helper",baseHp:50,baseAtk:44,baseDef:48,baseSpd:46,spriteSheet:"foes",spriteCol:0,spriteRow:0,evolveLevel:12,evolvesTo:"quiet_anchor",learnset:[{level:1,moveId:"quiet_quit"},{level:1,moveId:"coffee_run"},{level:7,moveId:"passive_smile"},{level:12,moveId:"de_escalate"}],flavor:"Always asks paper or plastic with relentless positivity.",catchRate:.78},deli_gossip:{id:"deli_gossip",name:"Deli Gossip",type:"I",roleTitle:"Breakroom Broadcaster",baseHp:52,baseAtk:50,baseDef:44,baseSpd:54,spriteSheet:"foes",spriteCol:1,spriteRow:0,evolveLevel:12,evolvesTo:"office_hypeman",learnset:[{level:1,moveId:"flatter"},{level:5,moveId:"water_cooler"},{level:9,moveId:"hype_speech"},{level:14,moveId:"buzzword_blitz"}],flavor:"Knows who is getting fired two weeks before HR does.",catchRate:.75},cold_call_rookie:{id:"cold_call_rookie",name:"Cold-Call Rookie",type:"I",roleTitle:"Headset Hustler",baseHp:54,baseAtk:58,baseDef:46,baseSpd:64,spriteSheet:"foes",spriteCol:3,spriteRow:0,evolveLevel:16,evolvesTo:"rainmaker",learnset:[{level:1,moveId:"flatter"},{level:6,moveId:"water_cooler"},{level:11,moveId:"buzzword_blitz"},{level:16,moveId:"hype_speech"}],flavor:"Dials 200 leads a day without ever taking a breath.",catchRate:.65},rulebook_karen:{id:"rulebook_karen",name:"Policy Stickler",type:"C",roleTitle:"Shift Enforcer",baseHp:62,baseAtk:66,baseDef:68,baseSpd:52,spriteSheet:"foes",spriteCol:1,spriteRow:1,evolveLevel:18,evolvesTo:"chief_auditor",learnset:[{level:1,moveId:"cite_policy"},{level:6,moveId:"last_email"},{level:12,moveId:"gaslight_memo"},{level:16,moveId:"reply_all"}],flavor:"Laminates the breakroom fridge rules in 18-point font.",catchRate:.52},golf_vp:{id:"golf_vp",name:"Country Club CFO",type:"D",roleTitle:"Executive Bulldozer",baseHp:82,baseAtk:90,baseDef:74,baseSpd:72,spriteSheet:"foes",spriteCol:3,spriteRow:2,learnset:[{level:1,moveId:"steal_credit"},{level:10,moveId:"power_pose"},{level:15,moveId:"mandatory_ot"},{level:22,moveId:"hostile_takeover"}],flavor:"Cuts budgets from the 9th fairway with a cigar.",catchRate:.34},boardroom_banker:{id:"boardroom_banker",name:"Boardroom Banker",type:"S",roleTitle:"Steady Director",baseHp:90,baseAtk:74,baseDef:86,baseSpd:68,spriteSheet:"foes",spriteCol:0,spriteRow:3,learnset:[{level:1,moveId:"passive_smile"},{level:10,moveId:"coffee_run"},{level:15,moveId:"de_escalate"},{level:22,moveId:"shadow_veto"}],flavor:"Smiles calmly through every quarterly earnings call.",catchRate:.34},general_counsel:{id:"general_counsel",name:"General Counsel",type:"C",roleTitle:"Legal Shark",baseHp:82,baseAtk:92,baseDef:88,baseSpd:76,spriteSheet:"foes",spriteCol:3,spriteRow:3,learnset:[{level:1,moveId:"last_email"},{level:12,moveId:"gaslight_memo"},{level:16,moveId:"reply_all"},{level:22,moveId:"audit_trail"}],flavor:"Reads every NDA twice and bills by the syllable.",catchRate:.32},megacorp_mogul:{id:"megacorp_mogul",name:"Mega-Corp Mogul",type:"D",roleTitle:"Tycoon",baseHp:96,baseAtk:100,baseDef:84,baseSpd:82,spriteSheet:"foes",spriteCol:2,spriteRow:3,learnset:[{level:1,moveId:"steal_credit"},{level:12,moveId:"power_pose"},{level:18,moveId:"mandatory_ot"},{level:22,moveId:"hostile_takeover"}],flavor:"Treats the Fortune 500 like his personal chessboard.",catchRate:.25}},xe=["stubborn_intern","schmoozer","yes_man","spreadsheet_gremlin"],T={espresso:{id:"espresso",name:"Espresso Shot",price:45,category:"heal",desc:"Restores 45 Morale (HP) to one team member.",icon:"☕"},double_shot:{id:"double_shot",name:"Double Shot",price:110,category:"heal",desc:"Fully restores Morale (HP) to one team member.",icon:"⚡"},offer_letter:{id:"offer_letter",name:"Offer Letter",price:60,category:"recruit",desc:"Recruit a wild Personality into your 6-person squad! Works best at low HP.",icon:"✉️"},headhunter:{id:"headhunter",name:"Headhunter Letter",price:150,category:"recruit",desc:"High-powered recruiting letter (1.8x recruit rate!).",icon:"💼"},endorsement:{id:"endorsement",name:"LinkedIn Endorsement",price:180,category:"xp",desc:"Instantly grants +1 Level to one team member!",icon:"🌟"}},F=[{id:"rick",order:1,name:"Slick Rick's Discount Liquors",shortName:"Gym 1: Slick Rick's",badgeName:"Broken Ice Badge",badgeIcon:"🧊",levelRange:"Lv 5–7",specialty:"D",loreBlurb:"Owner Rick says if you survive his beer cooler, maybe Luminary Global will notice you!",trainers:[{id:"gym1_t1",name:"Cooler Slacker Kevin",title:"Stock Clerk",quoteBefore:"Hey, best Wi-Fi is in the beer cooler. Beat me before Rick checks Cam 3!",quoteAfter:"Whoa, you've got real Luminary Global energy. Go talk to Rick.",rewardCash:85,team:[{speciesId:"eager_bagger",level:5}],spriteSheet:"foes",spriteCol:0,spriteRow:0}],leader:{id:"gym1_leader",name:"Owner Rick",title:"Gym Leader · Dominance [D]",quoteBefore:"We're a family here! Also, no overtime! Show me if you're cut out for Luminary Global!",quoteAfter:"Alright, kid — take the Broken Ice Badge! One day you'll work at Luminary Global, the greatest company on Earth!",rewardCash:220,team:[{speciesId:"stubborn_intern",level:6,nickname:"Rick's Nephew"},{speciesId:"micromanager",level:7,nickname:"Owner Rick"}],spriteSheet:"foes",spriteCol:2,spriteRow:0}},{id:"freshmart",order:2,name:"FreshMart Grocery",shortName:"Gym 2: FreshMart",badgeName:"Express Lane Badge",badgeIcon:"🛒",levelRange:"Lv 9–12",specialty:"C",loreBlurb:"Shift Manager Brenda enforces the 10-items-or-less lane with ruthless compliance.",trainers:[{id:"gym2_t1",name:"Deli Counter Trish",title:"Deli Lead",quoteBefore:"Did you hear Luminary Global gives employees free kombucha? Let's spar!",quoteAfter:"Nice moves! Brenda's waiting by the express lane.",rewardCash:130,team:[{speciesId:"deli_gossip",level:9},{speciesId:"spreadsheet_gremlin",level:10}],spriteSheet:"foes",spriteCol:1,spriteRow:0}],leader:{id:"gym2_leader",name:"Shift Manager Brenda",title:"Gym Leader · Conscientiousness [C]",quoteBefore:"Eleven items in the ten-item lane?! Cite policy or get out of my store!",quoteAfter:"Impressive composure! Here's the Express Lane Badge. Luminary Global loves disciplined talent!",rewardCash:340,team:[{speciesId:"rulebook_karen",level:11},{speciesId:"compliance_hawk",level:12,nickname:"Brenda"}],spriteSheet:"foes",spriteCol:1,spriteRow:1}},{id:"boiler",order:3,name:"Boiler Room Call Center",shortName:"Gym 3: Boiler Room",badgeName:"Cold Call Badge",badgeIcon:"🎧",levelRange:"Lv 14–17",specialty:"I",loreBlurb:"Non-stop headsets, gong bells, and Top Closer Trevor's unstoppable charm.",trainers:[{id:"gym3_t1",name:"Script Reader Maya",title:"Outbound Rep",quoteBefore:"Hi! Do you have 30 seconds to hear how great Luminary Global is?!",quoteAfter:"Okay, okay, you're too sharp for my script. Trevor's up next!",rewardCash:190,team:[{speciesId:"cold_call_rookie",level:14},{speciesId:"schmoozer",level:15}],spriteSheet:"foes",spriteCol:3,spriteRow:0}],leader:{id:"gym3_leader",name:"Top Closer Trevor",title:"Gym Leader · Influence [I]",quoteBefore:"Ring the gong! Let's see if your squad can handle pure charisma!",quoteAfter:"Whoa! Take the Cold Call Badge! Only one more Gym before Luminary Global HQ!",rewardCash:480,team:[{speciesId:"cold_call_rookie",level:15},{speciesId:"office_hypeman",level:17,nickname:"Trevor"}],spriteSheet:"foes",spriteCol:0,spriteRow:1}},{id:"apex",order:4,name:"Apex Synergy Corp",shortName:"Gym 4: Apex Synergy",badgeName:"Synergy Badge",badgeIcon:"📊",levelRange:"Lv 19–22",specialty:"S",loreBlurb:"The last stepping stone before Luminary Global — endless slide decks and calm sabotage.",trainers:[{id:"gym4_t1",name:"Deck Builder Chad",title:"Senior Analyst",quoteBefore:"We all dream of getting recruited by Luminary Global. Let's align synergies!",quoteAfter:"Total paradigm shift. Dale is waiting in Conference Room B.",rewardCash:260,team:[{speciesId:"quiet_anchor",level:19},{speciesId:"micromanager",level:19}],spriteSheet:"foes",spriteCol:2,spriteRow:1}],leader:{id:"gym4_leader",name:"Middle Manager Dale",title:"Gym Leader · Steadiness/Dominance [S/D]",quoteBefore:"Let's circle back and put a pin in your career right here!",quoteAfter:"You earned the Synergy Badge! All 4 Badges! Luminary Global HQ Tower is open — go meet the greatest company in the world!",rewardCash:650,team:[{speciesId:"quiet_anchor",level:20},{speciesId:"micromanager",level:21},{speciesId:"shadow_coo",level:22,nickname:"Dale"}],spriteSheet:"foes",spriteCol:0,spriteRow:2}}],O=[{id:"e4_hr",name:"VP of HR Evelyn",title:"Elite Four #1 · Luminary Board [C]",quoteBefore:"Welcome to Luminary Global — #1 Best Place to Work! Let's review your culture fit.",quoteAfter:"Impressive paperwork... proceed to Marketing. Keep smiling for the cameras.",rewardCash:550,team:[{speciesId:"compliance_hawk",level:22},{speciesId:"chief_auditor",level:24,nickname:"Evelyn"}],spriteSheet:"foes",spriteCol:2,spriteRow:2},{id:"e4_cmo",name:"CMO Chloe",title:"Elite Four #2 · Luminary Board [I]",quoteBefore:"Everyone adores Luminary Global because I wrote the press releases! Show me your brand!",quoteAfter:"Ooh, feisty! You might actually survive our... real business model.",rewardCash:620,team:[{speciesId:"office_hypeman",level:23},{speciesId:"rainmaker",level:25,nickname:"Chloe"}],spriteSheet:"foes",spriteCol:1,spriteRow:2},{id:"e4_coo",name:"COO Arthur",title:"Elite Four #3 · Luminary Board [S]",quoteBefore:"Our utopian image runs like clockwork. Let's see if you can shake my operations.",quoteAfter:"Remarkable... CEO Sterling is going to want you on the inside.",rewardCash:700,team:[{speciesId:"boardroom_banker",level:24},{speciesId:"shadow_coo",level:26,nickname:"Arthur"}],spriteSheet:"foes",spriteCol:0,spriteRow:2},{id:"e4_cfo",name:"CFO Chet",title:"Elite Four #4 · Luminary Board [D]",quoteBefore:"Free lattes? Ha! That's just PR. Let's talk ruthless margins, kid!",quoteAfter:"Heh... go up to the Penthouse. Sterling will show you how Luminary really works.",rewardCash:780,team:[{speciesId:"golf_vp",level:25},{speciesId:"hostile_exec",level:26,nickname:"Chet"}],spriteSheet:"foes",spriteCol:3,spriteRow:2},{id:"e4_ceo",name:"CEO Sterling",title:"Champion · Luminary Global CEO",quoteBefore:"Welcome to the top of the greatest company in the world! Defeat my executive suite and learn our secret!",quoteAfter:"Magnificent! You're ruthless enough to know the truth about Luminary Global...",rewardCash:1200,team:[{speciesId:"chief_auditor",level:26},{speciesId:"rainmaker",level:26},{speciesId:"shadow_coo",level:27},{speciesId:"megacorp_mogul",level:28,nickname:"CEO Sterling"}],spriteSheet:"foes",spriteCol:2,spriteRow:3}],X=[{rank:400,companyName:"Dunder-ish Paper Co.",ceoName:"Regional VP Vance",tagline:"Still faxing purchase orders in 2026.",biWeaknessNote:"Heavy on Steadiness [S] — bring Dominance [D] bulldozers!",rewardCash:700,team:[{speciesId:"quiet_anchor",level:24},{speciesId:"boardroom_banker",level:25},{speciesId:"office_hypeman",level:25}],spriteSheet:"foes",spriteCol:0,spriteRow:3},{rank:300,companyName:"SynerGize Consulting",ceoName:"Managing Partner Blake",tagline:"Charges $400/hr to suggest laying off 10%.",biWeaknessNote:"Smooth-talker [I] heavy — Conscientiousness [C] fact-checks wreck them!",rewardCash:900,team:[{speciesId:"office_hypeman",level:26},{speciesId:"rainmaker",level:27},{speciesId:"compliance_hawk",level:27},{speciesId:"rainmaker",level:28,nickname:"Partner Blake"}],spriteSheet:"foes",spriteCol:1,spriteRow:2},{rank:200,companyName:"OmniRetail Holdings",ceoName:"Chairwoman Miriam",tagline:"Owns every strip mall in three states.",biWeaknessNote:"Compliance [C] fortress — outlast them with Steadiness [S]!",rewardCash:1150,team:[{speciesId:"rulebook_karen",level:28},{speciesId:"chief_auditor",level:29},{speciesId:"golf_vp",level:29},{speciesId:"general_counsel",level:30,nickname:"Miriam"}],spriteSheet:"foes",spriteCol:3,spriteRow:3},{rank:100,companyName:"Apex Cloud Solutions",ceoName:"Founder Viktor",tagline:"Put 'AI' in the name and tripled valuation.",biWeaknessNote:"Aggressive [D] & [I] lineup — pair [I] and [C] counters!",rewardCash:1500,team:[{speciesId:"hostile_exec",level:30},{speciesId:"rainmaker",level:31},{speciesId:"golf_vp",level:31},{speciesId:"chief_auditor",level:32},{speciesId:"hostile_exec",level:33,nickname:"Viktor"}],spriteSheet:"foes",spriteCol:1,spriteRow:3},{rank:50,companyName:"Vanguardia Capital",ceoName:"Managing Director Sterling Jr.",tagline:"Buys beloved brands and doubles the fees.",biWeaknessNote:"Balanced 5-exec board — use your full 6-employee squad to switch on every matchup!",rewardCash:2e3,team:[{speciesId:"boardroom_banker",level:33},{speciesId:"general_counsel",level:34},{speciesId:"rainmaker",level:34},{speciesId:"golf_vp",level:35},{speciesId:"megacorp_mogul",level:36,nickname:"Sterling Jr."}],spriteSheet:"foes",spriteCol:3,spriteRow:2},{rank:10,companyName:"Titan Global Logistics",ceoName:"Baroness Cassandra",tagline:"Luminary Global's final top-10 enforcer.",biWeaknessNote:"Full 6-exec powerhouse — bring high-level [D], [I], [S], and [C] coverage!",rewardCash:2800,team:[{speciesId:"chief_auditor",level:35},{speciesId:"shadow_coo",level:36},{speciesId:"rainmaker",level:36},{speciesId:"hostile_exec",level:37},{speciesId:"general_counsel",level:37},{speciesId:"megacorp_mogul",level:38,nickname:"Cassandra"}],spriteSheet:"foes",spriteCol:3,spriteRow:3},{rank:1,companyName:"Luminary Global (Evil HQ)",ceoName:"Chairman Sterling",tagline:"Fortune 500 #1 — The rigged monopoly exposed!",biWeaknessNote:"FINAL 6v6 SHOWDOWN! Every DiSC type represented — exploit 2x counters to dethrone Luminary!",rewardCash:5e3,team:[{speciesId:"chief_auditor",level:38,nickname:"VP Evelyn"},{speciesId:"rainmaker",level:38,nickname:"CMO Chloe"},{speciesId:"shadow_coo",level:39,nickname:"COO Arthur"},{speciesId:"hostile_exec",level:39,nickname:"CFO Chet"},{speciesId:"general_counsel",level:40,nickname:"Chief Counsel"},{speciesId:"megacorp_mogul",level:42,nickname:"Chairman Sterling"}],spriteSheet:"foes",spriteCol:2,spriteRow:3}],oe={job_fair:{id:"job_fair",name:"Job Fair",minLv:3,maxLv:6,pool:["eager_bagger","deli_gossip","stubborn_intern","schmoozer","yes_man","spreadsheet_gremlin"]},linkedin_feed:{id:"linkedin_feed",name:"LinkedIn Feed",minLv:8,maxLv:12,pool:["cold_call_rookie","rulebook_karen","deli_gossip","micromanager","quiet_anchor","compliance_hawk"]},happy_hour:{id:"happy_hour",name:"Happy Hour",minLv:14,maxLv:19,pool:["office_hypeman","micromanager","quiet_anchor","compliance_hawk","rulebook_karen","cold_call_rookie"]},exec_mixer:{id:"exec_mixer",name:"Executive Mixer",minLv:22,maxLv:29,pool:["golf_vp","boardroom_banker","general_counsel","hostile_exec","rainmaker","shadow_coo","chief_auditor"]}},A=32,L=24,h=32,j=[{id:"mom_house",name:"Mom's House",shortLabel:"MOM'S HOUSE",x:2,y:17,w:5,h:4,doorX:4,doorY:20,roofColor:"#b45309",wallColor:"#fef3c7",kind:"mom",fastTravelX:4,fastTravelY:21},{id:"coffee_shop",name:"Bean & Heal Coffee Shop",shortLabel:"COFFEE HEAL",x:9,y:11,w:5,h:4,doorX:11,doorY:14,roofColor:"#dc2626",wallColor:"#fee2e2",kind:"coffee",fastTravelX:11,fastTravelY:15},{id:"office_mart",name:"Office Mart",shortLabel:"OFFICE MART",x:18,y:11,w:5,h:4,doorX:20,doorY:14,roofColor:"#2563eb",wallColor:"#dbeafe",kind:"mart",fastTravelX:20,fastTravelY:15},{id:"gym_rick",name:"Slick Rick's Liquors",shortLabel:"GYM 1: RICK'S",x:2,y:9,w:5,h:4,doorX:4,doorY:12,roofColor:"#991b1b",wallColor:"#fca5a5",kind:"gym",gymId:"rick",fastTravelX:4,fastTravelY:13},{id:"gym_freshmart",name:"FreshMart Grocery",shortLabel:"GYM 2: FRESHMART",x:24,y:17,w:6,h:4,doorX:27,doorY:20,roofColor:"#1d4ed8",wallColor:"#bfdbfe",kind:"gym",gymId:"freshmart",fastTravelX:27,fastTravelY:21},{id:"gym_boiler",name:"Boiler Room Call Center",shortLabel:"GYM 3: BOILER RM",x:2,y:2,w:6,h:4,doorX:5,doorY:5,roofColor:"#d97706",wallColor:"#fde68a",kind:"gym",gymId:"boiler",fastTravelX:5,fastTravelY:6},{id:"gym_apex",name:"Apex Synergy Corp",shortLabel:"GYM 4: APEX",x:24,y:2,w:6,h:4,doorX:27,doorY:5,roofColor:"#15803d",wallColor:"#bbf7d0",kind:"gym",gymId:"apex",fastTravelX:27,fastTravelY:6},{id:"luminary_hq",name:"Luminary Global HQ Tower",shortLabel:"LUMINARY HQ (E4)",x:12,y:1,w:8,h:5,doorX:16,doorY:5,roofColor:"#ca8a04",wallColor:"#fef08a",kind:"hq",fastTravelX:16,fastTravelY:6},{id:"player_hq",name:"Your Company HQ",shortLabel:"YOUR HQ (F500)",x:25,y:10,w:5,h:4,doorX:27,doorY:13,roofColor:"#7c3aed",wallColor:"#ede9fe",kind:"player_hq",fastTravelX:27,fastTravelY:14}],me=[{x:15,y:15,title:"Luminary Global Billboard",text:"✨ LUMINARY GLOBAL — #1 Best Place to Work 10 Years Running! 'Making the World a Better Place!' Collect all 4 Job Badges to interview at HQ Tower!"},{x:8,y:19,title:"Job Fair Grass",text:"Networking Tall Grass! Walk in to meet wild Lv 3–6 Personalities and throw Offer Letters to recruit up to 6 employees!"}];function Se(){const i=Array.from({length:L},()=>Array.from({length:A},()=>"grass"));for(let e=0;e<A;e++)i[0][e]="tree",i[L-1][e]="tree";for(let e=0;e<L;e++)i[e][0]="tree",i[e][A-1]="tree";for(let e=2;e<A-2;e++)i[7][e]="road",i[15][e]="road",i[16][e]="road",i[21][e]="road";for(let e=6;e<L-2;e++)i[e][7]="road",i[e][15]="road",i[e][16]="road",i[e][23]="road";for(let e=6;e<=9;e++)for(let t=12;t<=19;t++)i[e][t]="plaza";i[9][15]="water",i[9][16]="water";for(let e=17;e<=20;e++)for(let t=9;t<=14;t++)i[e][t]="tall_job_fair";for(let e=17;e<=20;e++)for(let t=17;t<=22;t++)i[e][t]="tall_linkedin";for(let e=8;e<=10;e++)for(let t=8;t<=11;t++)i[e][t]="tall_happy_hour";for(let e=8;e<=10;e++)for(let t=20;t<=22;t++)i[e][t]="tall_exec_mixer";for(const e of j){for(let t=e.y;t<e.y+e.h;t++)for(let s=e.x;s<e.x+e.w;s++)i[t][s]="building";i[e.doorY][e.doorX]="door",e.doorY+1<L-1&&i[e.doorY+1][e.doorX]==="grass"&&(i[e.doorY+1][e.doorX]="road")}return i}const te=Se();function G(i,e){if(i<0||e<0||i>=A||e>=L)return!1;const t=te[e][i];return t!=="tree"&&t!=="building"&&t!=="water"}function re(i,e){if(i<0||e<0||i>=A||e>=L)return null;const t=te[e][i];return t==="tall_job_fair"?"job_fair":t==="tall_linkedin"?"linkedin_feed":t==="tall_happy_hour"?"happy_hour":t==="tall_exec_mixer"?"exec_mixer":null}function Q(i,e){return j.find(t=>t.doorX===i&&t.doorY===e)??null}function le(i,e){return me.find(t=>t.x===i&&t.y===e)??null}let ne=1;function fe(){return ne+=1,`u_${Date.now().toString(36)}_${ne}`}function ue(i){return Math.floor(24+i*i*7)}function ve(i,e){const t=g[i],s=Math.floor(t.baseHp*2*e/50)+e+16,o=Math.floor(t.baseAtk*2*e/55)+8,a=Math.floor(t.baseDef*2*e/55)+8,r=Math.floor(t.baseSpd*2*e/55)+8;return{maxHp:s,atk:o,def:a,spd:r}}function ae(i,e,t){const s=g[i];if(!s)throw new Error(`Unknown species: ${i}`);const o=ve(i,e),a=s.learnset.filter(r=>r.level<=e).slice(-4).map(r=>{const l=N[r.moveId];return{moveId:l.id,pp:l.maxPp,maxPp:l.maxPp}});return{uid:fe(),speciesId:i,nickname:t,level:e,xp:0,xpToNext:ue(e),hp:o.maxHp,maxHp:o.maxHp,atk:o.atk,def:o.def,spd:o.spd,moves:a}}function Ie(i){return{version:5,playerX:4,playerY:21,facing:"down",party:[ae(i,5)],bench:[],cash:250,bag:{espresso:3,double_shot:0,offer_letter:5,headhunter:1,endorsement:0},keyItems:[],badges:[],defeatedTrainers:[],eliteFourCleared:!1,hasBusinessIntelligence:!1,companyName:null,f500Rank:500,f500DefeatedRanks:[],muted:!1,stats:{battlesWon:0,recruited:0,evolutions:0}}}function B(i){for(const e of i){e.hp=e.maxHp;for(const t of e.moves)t.pp=t.maxPp}}function b(i){return i.nickname?`${i.nickname}`:g[i.speciesId].name}function de(i){const e=Math.max(-3,Math.min(3,i));return e>=0?1+e*.25:1/(1+Math.abs(e)*.25)}function Y(i,e,t,s=0,o=0,a=Math.random){if(t.power<=0)return{damage:0,effectiveness:1,crit:!1,missed:!1};if(a()*100>t.accuracy)return{damage:0,effectiveness:1,crit:!1,missed:!0};const r=g[i.speciesId],l=g[e.speciesId],f=ee(t.type,l.type),u=t.type===r.type?1.2:1,d=a()<.08,n=d?1.45:1,c=.9+a()*.15,m=i.atk*de(s),v=Math.max(4,e.def*de(o)),w=(2*i.level/5+2)*t.power*(m/v)/26+2;return{damage:Math.max(1,Math.round(w*u*f*n*c)),effectiveness:f,crit:d,missed:!1}}function ye(i,e){let t=0,s,o;const a=[];for(i.xp+=e;i.xp>=i.xpToNext&&i.level<50;){i.xp-=i.xpToNext,i.level+=1,t+=1,i.xpToNext=ue(i.level);const r=g[i.speciesId];r.evolveLevel&&r.evolvesTo&&i.level>=r.evolveLevel&&(s=r.name,i.speciesId=r.evolvesTo,o=g[i.speciesId].name);const l=i.maxHp,f=ve(i.speciesId,i.level);i.maxHp=f.maxHp,i.atk=f.atk,i.def=f.def,i.spd=f.spd,i.hp=Math.min(i.maxHp,i.hp+Math.max(2,f.maxHp-l));const u=g[i.speciesId];for(const d of u.learnset)if(d.level<=i.level&&!i.moves.some(n=>n.moveId===d.moveId)){const n=N[d.moveId];i.moves.length<4?i.moves.push({moveId:n.id,pp:n.maxPp,maxPp:n.maxPp}):(i.moves.shift(),i.moves.push({moveId:n.id,pp:n.maxPp,maxPp:n.maxPp})),a.push(n.name)}}return{leveledUp:t>0,levelsGained:t,newLevel:i.level,evolvedFrom:s,evolvedTo:o,learnedMoves:a}}function Z(i,e){const t=g[i.speciesId],s=i.hp/Math.max(1,i.maxHp),o=e==="headhunter"?1.8:1,a=.35+(1-s)*.85,r=t.catchRate*a*o;return Math.max(.08,Math.min(.96,r))}function _e(i,e,t,s=Math.random){if((i.bag[t]??0)<=0)return{success:!1,chance:0,destination:"none"};i.bag[t]-=1;const o=Z(e,t);if(s()<=o){const r={...e,uid:fe(),moves:e.moves.map(l=>({...l}))};return i.stats.recruited+=1,i.party.length<6?(i.party.push(r),{success:!0,chance:o,destination:"party"}):(i.bench.push(r),{success:!0,chance:o,destination:"bench"})}return{success:!1,chance:o,destination:"none"}}function ce(i,e,t){if((i.bag[t]??0)<=0||e.hp<=0||e.hp>=e.maxHp)return{healed:0,ok:!1};i.bag[t]-=1;const s=e.hp;return t==="double_shot"?e.hp=e.maxHp:e.hp=Math.min(e.maxHp,e.hp+45),{healed:e.hp-s,ok:!0}}function $e(i,e){if((i.bag.endorsement??0)<=0||e.level>=50)return null;i.bag.endorsement-=1;const t=Math.max(1,e.xpToNext-e.xp),s=ye(e,t);return s.evolvedTo&&(i.stats.evolutions+=1),s}function Ce(i,e,t=1){const o=T[e].price*t;return i.cash<o?!1:(i.cash-=o,i.bag[e]=(i.bag[e]??0)+t,!0)}function Re(i,e=Math.random){const t=oe[i]??oe.job_fair,s=t.pool[Math.floor(e()*t.pool.length)],o=t.minLv+Math.floor(e()*(t.maxLv-t.minLv+1)),a=ae(s,o);return{kind:"wild",title:`Wild ${g[s].name}`,subtitle:`${t.name} Encounter`,rewardCash:25+o*6,enemyTeam:[a],enemyActiveIdx:0,playerActiveIdx:0,playerAtkStage:0,playerDefStage:0,enemyAtkStage:0,enemyDefStage:0,log:[`A wild ${g[s].name} (Lv ${o}) appeared at the ${t.name}!`],finished:!1,outcome:"ongoing"}}function z(i,e,t){const s=e.team.map(o=>ae(o.speciesId,o.level,o.nickname));return{kind:i,title:(t==null?void 0:t.titleOverride)??e.name,subtitle:e.title,trainerId:e.id,gymId:t==null?void 0:t.gymId,e4Index:t==null?void 0:t.e4Index,f500Rank:t==null?void 0:t.f500Rank,rewardCash:e.rewardCash,quoteAfter:e.quoteAfter,enemyTeam:s,enemyActiveIdx:0,playerActiveIdx:0,playerAtkStage:0,playerDefStage:0,enemyAtkStage:0,enemyDefStage:0,log:[`${e.name}: "${e.quoteBefore}"`,`${e.name} sent out ${b(s[0])}!`],finished:!1,outcome:"ongoing"}}function U(i,e,t=Math.random){const s=g[e.speciesId].type,o=i.moves.filter(r=>r.pp>0).map(r=>N[r.moveId]);if(o.length===0)return N.interrupt;if(i.hp<i.maxHp*.35){const r=o.find(l=>l.effect==="heal");if(r&&t()<.65)return r}const a=o.map(r=>{const l=r.power>0?ee(r.type,s):1;return{move:r,score:r.power>0?r.power*l:38}});return a.sort((r,l)=>l.score-r.score),t()<.72?a[0].move:o[Math.floor(t()*o.length)]}function M(i){return i.findIndex(e=>e.hp>0)}function Me(i){return i.badges.length>=4}function Te(i,e){return i.badges.includes(e)?!1:(i.badges.push(e),!0)}function Le(i){i.eliteFourCleared=!0,i.hasBusinessIntelligence=!0,i.keyItems.includes("business_intelligence")||i.keyItems.push("business_intelligence")}function Ee(i,e){const t=e.trim()||"Finley Ventures";i.companyName=t,(i.f500Rank>500||i.f500Rank<=0)&&(i.f500Rank=500)}function Ae(i){return X.find(e=>!i.f500DefeatedRanks.includes(e.rank))??null}function Be(i,e){i.f500DefeatedRanks.includes(e)||i.f500DefeatedRanks.push(e),e<i.f500Rank&&(i.f500Rank=e)}class Pe{constructor(){k(this,"ctx",null);k(this,"muted",!1)}ensure(){if(this.muted||typeof window>"u")return null;const e=window.AudioContext||window.webkitAudioContext;return e?(this.ctx||(this.ctx=new e),this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx):null}tone(e,t,s="square",o=.08,a=0){const r=this.ensure();if(!r)return;const l=r.currentTime+a,f=r.createOscillator(),u=r.createGain();f.type=s,f.frequency.setValueAtTime(e,l),u.gain.setValueAtTime(o,l),u.gain.exponentialRampToValueAtTime(.001,l+t),f.connect(u),u.connect(r.destination),f.start(l),f.stop(l+t+.01)}blip(){this.tone(660,.05,"square",.05)}step(){this.tone(180,.03,"triangle",.03)}hit(e){e>=2?(this.tone(520,.08,"square",.09,0),this.tone(780,.12,"square",.09,.07),this.tone(1040,.14,"square",.08,.14)):e<=.5?(this.tone(220,.09,"triangle",.07,0),this.tone(160,.12,"triangle",.06,.08)):(this.tone(360,.07,"sawtooth",.07,0),this.tone(240,.08,"square",.06,.06))}heal(){const e=[523.25,523.25,523.25,659.25,783.99],t=[0,.13,.26,.39,.52];e.forEach((s,o)=>this.tone(s,.11,"triangle",.09,t[o]))}wobble(){this.tone(320,.08,"triangle",.06,0),this.tone(420,.08,"triangle",.06,.1)}recruitSuccess(){this.tone(523.25,.1,"square",.08,0),this.tone(659.25,.1,"square",.08,.1),this.tone(783.99,.1,"square",.08,.2),this.tone(1046.5,.26,"square",.09,.32)}levelUp(){[440,554.37,659.25,880].forEach((t,s)=>this.tone(t,.11,"square",.08,s*.09))}badgeFanfare(){const e=[523.25,659.25,783.99,1046.5,783.99,1046.5],t=[0,.11,.22,.33,.48,.6];e.forEach((s,o)=>this.tone(s,.16,"square",.09,t[o]))}encounter(){[330,392,494,587,659].forEach((t,s)=>this.tone(t,.06,"sawtooth",.07,s*.05))}}const p=new Pe;function be(i,e){const t=i.width,s=i.height,o=t<520?1.25:1.5,a=t/o,r=s/o,l=A*h,f=L*h,u=(e.playerX+.5)*h,d=(e.playerY+.5)*h,n=Math.max(0,Math.min(l-a,u-a/2)),c=Math.max(0,Math.min(f-r,d-r/2));return{camX:n,camY:c,scale:o}}function qe(i,e,t,s){const o=i.getBoundingClientRect(),a=i.width/Math.max(1,o.width),r=i.height/Math.max(1,o.height),l=(t-o.left)*a,f=(s-o.top)*r,{camX:u,camY:d,scale:n}=be(i,e),c=l/n+u,m=f/n+d;return{x:Math.max(0,Math.min(A-1,Math.floor(c/h))),y:Math.max(0,Math.min(L-1,Math.floor(m/h)))}}function Ne({canvas:i,state:e,timeMs:t,walkPhase:s,targetTile:o}){const a=i.getContext("2d");if(!a)return;a.imageSmoothingEnabled=!1;const{camX:r,camY:l,scale:f}=be(i,e);a.fillStyle="#14532d",a.fillRect(0,0,i.width,i.height),a.save(),a.scale(f,f),a.translate(-Math.round(r),-Math.round(l));const u=Math.sin(t/340)*1.6;for(let d=0;d<L;d++)for(let n=0;n<A;n++){const c=te[d][n],m=n*h,v=d*h;if(c==="grass"||c==="tree")a.fillStyle=(n+d)%2===0?"#4ade80":"#3fd275",a.fillRect(m,v,h,h),(n*7+d*13)%5===0&&(a.fillStyle="#22c55e",a.fillRect(m+6,v+12,3,5),a.fillRect(m+10,v+14,3,4));else if(c==="road")a.fillStyle="#e2e8f0",a.fillRect(m,v,h,h),a.fillStyle="#cbd5e1",a.fillRect(m,v,h,2),a.fillRect(m,v+h-2,h,2),(n+d)%2===0&&(a.fillStyle="#f1f5f9",a.fillRect(m+12,v+14,8,3));else if(c==="plaza")a.fillStyle=(n+d)%2===0?"#fef9c3":"#fef08a",a.fillRect(m,v,h,h),a.strokeStyle="rgba(180,83,9,0.16)",a.strokeRect(m+.5,v+.5,h-1,h-1);else if(c==="water"){a.fillStyle="#38bdf8",a.fillRect(m,v,h,h),a.fillStyle="#bae6fd";const w=Math.sin(t/400+n)*3;a.fillRect(m+6+w,v+10,14,3),a.fillRect(m+10-w,v+20,12,3)}else if(c.startsWith("tall_")){const w=c==="tall_job_fair"?"#16a34a":c==="tall_linkedin"?"#0284c7":c==="tall_happy_hour"?"#d97706":"#7e22ce",x=c==="tall_job_fair"?"#86efac":c==="tall_linkedin"?"#7dd3fc":c==="tall_happy_hour"?"#fde047":"#e9d5ff";a.fillStyle=w,a.fillRect(m,v,h,h),a.fillStyle=x;for(let S=0;S<4;S++){const _=m+4+S*7+u*(S%2===0?1:-.8);a.fillRect(_,v+6,3,10),a.fillRect(_+1,v+18,3,9)}}else a.fillStyle="#4ade80",a.fillRect(m,v,h,h);c==="tree"&&(a.fillStyle="#78350f",a.fillRect(m+12,v+20,8,10),a.fillStyle="#15803d",a.beginPath(),a.arc(m+16,v+14,13,0,Math.PI*2),a.fill(),a.fillStyle="#22c55e",a.beginPath(),a.arc(m+13,v+11,7,0,Math.PI*2),a.fill())}W(a,11.5*h,18.8*h,"JOB FAIR · Lv 3-6","#14532d"),W(a,19.5*h,18.8*h,"LINKEDIN · Lv 8-12","#0c4a6e"),W(a,9.8*h,9.3*h,"HAPPY HR · Lv 14-19","#78350f"),W(a,21.4*h,9.3*h,"EXEC MIXER · Lv 22+","#4c1d95");for(const d of me){const n=d.x*h,c=d.y*h;a.fillStyle="#78350f",a.fillRect(n+13,c+18,6,12),a.fillStyle="#fde68a",a.fillRect(n+5,c+6,22,14),a.strokeStyle="#78350f",a.lineWidth=2,a.strokeRect(n+5,c+6,22,14),a.fillStyle="#92400e",a.fillRect(n+9,c+10,14,2),a.fillRect(n+9,c+14,10,2)}for(const d of j){const n=d.x*h,c=d.y*h,m=d.w*h,v=d.h*h;a.fillStyle="rgba(15, 23, 42, 0.28)",a.fillRect(n+4,c+6,m,v),a.fillStyle=d.wallColor,a.fillRect(n,c+18,m,v-18);const w=d.kind==="player_hq"&&!!e.companyName,x=d.kind==="hq"&&e.badges.length>=4;a.fillStyle=d.kind==="player_hq"&&!w?"#64748b":d.roofColor,a.fillRect(n-2,c,m+4,26),a.fillStyle="rgba(255,255,255,0.22)",a.fillRect(n,c+2,m,5),(x||w)&&(a.strokeStyle=w?"#a855f7":"#facc15",a.lineWidth=2.5+Math.sin(t/250)*1,a.strokeRect(n-2,c-1,m+4,v+2)),a.fillStyle="#0ea5e9";for(let y=n+12;y<n+m-18;y+=26)a.fillRect(y,c+34,16,16),a.fillStyle="#bae6fd",a.fillRect(y+2,c+36,5,6),a.fillStyle="#0ea5e9";const S=d.doorX*h,_=d.doorY*h;a.fillStyle="#1e293b",a.fillRect(S+4,_+2,h-8,h-2),a.fillStyle="#f59e0b",a.fillRect(S+h-10,_+16,3,3),a.fillStyle="#f97316",a.fillRect(S+5,_+h-3,h-10,4);const C=d.kind==="player_hq"?e.companyName?`${e.companyName.toUpperCase().slice(0,14)} (#${e.f500Rank})`:"FUTURE HQ (BEAT E4)":d.shortLabel;a.font="bold 9px 'Space Grotesk', sans-serif",a.textAlign="center",a.fillStyle="#0f172a",a.fillRect(n+4,c+7,m-8,14),a.fillStyle="#ffffff",a.fillText(C,n+m/2,c+17),d.gymId&&e.badges.includes(d.gymId)&&(a.fillStyle="#22c55e",a.beginPath(),a.arc(n+m-10,c+10,9,0,Math.PI*2),a.fill(),a.fillStyle="#ffffff",a.font="bold 11px sans-serif",a.fillText("✓",n+m-10,c+14))}if(o){const d=(o.x+.5)*h,n=(o.y+.5)*h;a.strokeStyle="#facc15",a.lineWidth=2,a.beginPath(),a.arc(d,n,8+Math.sin(t/150)*2,0,Math.PI*2),a.stroke()}He(a,e.playerX*h,e.playerY*h,e.facing,s),a.restore()}function W(i,e,t,s,o){i.font="bold 8.5px 'Space Grotesk', sans-serif";const a=i.measureText(s).width+10;i.fillStyle=o,i.globalAlpha=.88,i.fillRect(e-a/2,t-7,a,14),i.globalAlpha=1,i.fillStyle="#ffffff",i.textAlign="center",i.fillText(s,e,t+3)}function He(i,e,t,s,o){const a=Math.abs(Math.sin(o*Math.PI))*2.5;i.fillStyle="rgba(15,23,42,0.35)",i.beginPath(),i.ellipse(e+16,t+27,9,4,0,0,Math.PI*2),i.fill(),i.fillStyle="#1e293b",i.fillRect(e+10,t+20-a*.4,5,7),i.fillRect(e+17,t+20+a*.4,5,7),i.fillStyle="#1d4ed8",i.fillRect(e+8,t+12-a,16,10),i.fillStyle="#ef4444",i.fillRect(e+14,t+13-a,4,7),i.fillStyle="#fed7aa",i.fillRect(e+9,t+3-a,14,10),i.fillStyle="#dc2626",i.fillRect(e+8,t+1-a,16,5),i.fillStyle="#facc15",i.fillRect(e+12,t+2-a,8,2),i.fillStyle="#0f172a",s==="down"?(i.fillRect(e+11,t+8-a,2,3),i.fillRect(e+19,t+8-a,2,3)):s==="left"?i.fillRect(e+10,t+8-a,2,3):s==="right"&&i.fillRect(e+20,t+8-a,2,3)}function q(i,e,t){const s=i==="starters"?2:4,o=i==="starters"?2:4,a=s>1?e/(s-1)*100:0,r=o>1?t/(o-1)*100:0;return`background-image:url('${i==="starters"?"./starters.png":"./foes.png"}');background-size:${s*100}% ${o*100}%;background-position:${a}% ${r}%;`}function P(i){const e=g[i];return e?q(e.spriteSheet,e.spriteCol,e.spriteRow):""}const pe="culture_fit_rpg_v5",K=["You're 28, you live in my basement, and you haven't updated your resume since 2021!","Grab ONE personality trait off the kitchen table, go grind the local jobs, and earn all 4 Job Badges!","If you work hard enough, maybe one day you'll make it to Luminary Global — #1 Best Place to Work 10 Years Running, the greatest company in the world!"],J=[{speaker:"CEO Sterling",text:"Hahaha! 'Greatest Company in the World'? That's just our PR campaign! Luminary Global secretly rigs the Fortune 500, crushes small businesses, and hoards everyone's data!"},{speaker:"CEO Sterling",text:"You're ruthless enough to fit right in. Forget those little town jobs — take a corner office and join us on the inside."},{speaker:"You",text:"Forget your corner office! I'm walking out, building my own 6-employee team, and taking Luminary Global down from #500 to #1!"},{speaker:"KEY ITEM OBTAINED!",text:"✨ You snatched Luminary's BUSINESS INTELLIGENCE Core on the way out! It unlocks your own Company HQ and powers your F500 Scouting Radar to expose every rival's DiSC weak spots!"}];class De{constructor(e){k(this,"root");k(this,"screen","title");k(this,"state",null);k(this,"modal",{kind:"none"});k(this,"momStep",0);k(this,"twistStep",0);k(this,"canvas",null);k(this,"walkPhase",0);k(this,"lastMoveAt",0);k(this,"keysHeld",new Set);k(this,"targetTile",null);k(this,"stepsSinceEncounter",0);k(this,"battle",null);k(this,"battleMenu","root");k(this,"animTarget","none");k(this,"evolutionNotice",null);k(this,"loop",e=>{this.screen==="overworld"&&this.state&&this.canvas&&(this.modal.kind==="none"&&this.tickMovement(e),this.resizeCanvasIfNeeded(),Ne({canvas:this.canvas,state:this.state,timeMs:e,walkPhase:this.walkPhase,targetTile:this.targetTile})),requestAnimationFrame(this.loop)});this.root=e,this.bindGlobalKeys(),this.render(),this.loop(performance.now())}loadSave(){try{const e=localStorage.getItem(pe);if(!e)return null;const t=JSON.parse(e);return t&&t.version===5&&Array.isArray(t.party)&&t.party.length>0?t:null}catch{return null}}persist(){if(this.state)try{localStorage.setItem(pe,JSON.stringify(this.state))}catch{}}bindGlobalKeys(){window.addEventListener("keydown",e=>{if(this.screen!=="overworld")return;if(this.modal.kind!=="none"){e.key==="Escape"&&this.closeModal();return}const t=e.key.toLowerCase();["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(t)?(e.preventDefault(),this.keysHeld.add(t),this.targetTile=null,this.tickMovement(performance.now())):(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),this.interactAhead())}),window.addEventListener("keyup",e=>{this.keysHeld.delete(e.key.toLowerCase())})}resizeCanvasIfNeeded(){if(!this.canvas)return;const e=this.canvas.parentElement;if(!e)return;const t=Math.min(window.devicePixelRatio||1,2),s=Math.max(320,Math.floor(e.clientWidth*t)),o=Math.max(240,Math.floor(e.clientHeight*t));(this.canvas.width!==s||this.canvas.height!==o)&&(this.canvas.width=s,this.canvas.height=o)}tickMovement(e){if(!this.state||e-this.lastMoveAt<145)return;let t=0,s=0,o=null;if(this.keysHeld.has("arrowup")||this.keysHeld.has("w"))s=-1,o="up";else if(this.keysHeld.has("arrowdown")||this.keysHeld.has("s"))s=1,o="down";else if(this.keysHeld.has("arrowleft")||this.keysHeld.has("a"))t=-1,o="left";else if(this.keysHeld.has("arrowright")||this.keysHeld.has("d"))t=1,o="right";else if(this.targetTile){const a=this.targetTile.x-this.state.playerX,r=this.targetTile.y-this.state.playerY;if(a===0&&r===0){this.targetTile=null;return}if(Math.abs(a)>=Math.abs(r)?(t=Math.sign(a),o=t>0?"right":"left"):(s=Math.sign(r),o=s>0?"down":"up"),!G(this.state.playerX+t,this.state.playerY+s))if(t!==0&&r!==0&&G(this.state.playerX,this.state.playerY+Math.sign(r)))t=0,s=Math.sign(r),o=s>0?"down":"up";else if(s!==0&&a!==0&&G(this.state.playerX+Math.sign(a),this.state.playerY))s=0,t=Math.sign(a),o=t>0?"right":"left";else{this.targetTile=null;return}}o&&this.stepDirection(o,t,s,e)}stepDirection(e,t,s,o){if(!this.state)return;this.state.facing=e;const a=this.state.playerX+t,r=this.state.playerY+s;if(!G(a,r)){this.targetTile=null;return}this.state.playerX=a,this.state.playerY=r,this.walkPhase+=.5,this.lastMoveAt=o,p.step();const l=Q(a,r);if(l){this.targetTile=null,this.keysHeld.clear(),this.enterBuilding(l);return}const f=re(a,r);if(f&&(this.stepsSinceEncounter+=1,this.stepsSinceEncounter>=3&&Math.random()<.28)){this.stepsSinceEncounter=0,this.targetTile=null,this.keysHeld.clear(),this.startWildBattle(f);return}this.persist()}interactAhead(){if(!this.state)return;const e={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},[t,s]=e[this.state.facing],o=this.state.playerX+t,a=this.state.playerY+s,r=Q(o,a)??Q(this.state.playerX,this.state.playerY);if(r){this.enterBuilding(r);return}const l=le(o,a)??le(this.state.playerX,this.state.playerY);if(l){p.blip(),this.modal={kind:"dialogue",title:l.title,speaker:"Town Sign",text:l.text},this.render();return}const f=re(this.state.playerX,this.state.playerY);f&&this.startWildBattle(f)}enterBuilding(e){if(this.state){if(p.blip(),this.state.playerX=e.fastTravelX,this.state.playerY=e.fastTravelY,this.state.facing="down",this.persist(),e.kind==="mom"){B(this.state.party),p.heal(),this.persist();const t=this.state.companyName?`Mom: "My baby owns ${this.state.companyName} (Fortune 500 #${this.state.f500Rank})! Have some leftovers — your whole team is rested up!"`:`Mom: "No moving back into the basement! Here's a quick pep talk though — your team's Morale is full. Go earn those badges for Luminary Global!"`;this.modal={kind:"dialogue",title:"Mom's House",speaker:"Mom",text:t},this.render();return}if(e.kind==="coffee"){B(this.state.party),p.heal(),this.persist();const t=this.state.eliteFourCleared?`Barista: "I can't believe Luminary Global was evil all along! Fresh espresso on the house — your whole 6-slot team is back to 100% Morale & PP!"`:`Barista: "Welcome to Bean & Heal! Did you know Luminary Global gives employees free oat milk lattes? Your whole team's Morale & PP are fully restored!"`;this.modal={kind:"dialogue",title:"Bean & Heal Coffee Shop",speaker:"Barista",text:t},this.render();return}if(e.kind==="mart"){this.modal={kind:"mart"},this.render();return}if(e.kind==="gym"&&e.gymId){this.modal={kind:"gym",gymId:e.gymId},this.render();return}if(e.kind==="hq"){if(!Me(this.state)){this.modal={kind:"dialogue",title:"Luminary Global HQ Tower",speaker:"Front Desk Receptionist",text:`Welcome to Luminary Global — #1 Best Place to Work 10 Years Running! You need all 4 Job Badges to interview with our Elite Four Board (you have ${this.state.badges.length}/4).`},this.render();return}this.modal={kind:"e4"},this.render();return}if(e.kind==="player_hq"){if(!this.state.companyName){this.modal={kind:"dialogue",title:"Vacant Office Plaza",speaker:"For Lease Sign",text:"Prime startup HQ! Beat the Luminary Global Elite Four Board to unlock your own Company HQ and grind the Fortune 500!"},this.render();return}this.modal={kind:"f500"},this.render()}}}closeModal(){const e=this.modal;this.modal={kind:"none"},e.kind==="dialogue"&&e.onClose&&e.onClose(),this.render()}getObjectiveText(){if(!this.state)return"";if(this.state.badges.length<4){const t=F.find(s=>!this.state.badges.includes(s.id));return t?`Next: ${t.shortName} (${t.levelRange})`:"Earn 4 Badges"}if(!this.state.eliteFourCleared)return"Next: Challenge Luminary Global HQ Tower (Elite Four)!";if(!this.state.companyName)return"Found Your Own Company!";const e=Ae(this.state);return e?`F500 Goal: Beat #${e.rank} ${e.companyName}`:`🏆 ${this.state.companyName} is Fortune 500 #1!`}startWildBattle(e){if(!this.state)return;M(this.state.party)<0&&B(this.state.party),p.encounter(),this.battle=Re(e),this.battle.playerActiveIdx=Math.max(0,M(this.state.party)),this.battleMenu="root",this.screen="battle",this.render()}startGymBattle(e,t){if(!this.state)return;M(this.state.party)<0&&B(this.state.party),p.encounter(),t==="leader"?this.battle=z("gym_leader",e.leader,{gymId:e.id}):this.battle=z("gym_trainer",e.trainers[t],{gymId:e.id}),this.battle.playerActiveIdx=Math.max(0,M(this.state.party)),this.battleMenu="root",this.modal={kind:"none"},this.screen="battle",this.render()}startE4Battle(e){if(!this.state)return;M(this.state.party)<0&&B(this.state.party),p.encounter();const s=O[e];this.battle=z("elite_four",s,{e4Index:e}),this.battle.playerActiveIdx=Math.max(0,M(this.state.party)),this.battleMenu="root",this.modal={kind:"none"},this.screen="battle",this.render()}startF500Battle(e){if(!this.state)return;const t=X.find(o=>o.rank===e);if(!t)return;M(this.state.party)<0&&B(this.state.party),p.encounter(),this.battle=z("f500",{id:`f500_${t.rank}`,name:t.ceoName,title:`Fortune 500 #${t.rank} · ${t.companyName}`,quoteBefore:t.tagline,quoteAfter:t.rank===1?"No! You dismantled Luminary Global and claimed Fortune 500 #1!":`Unbelievable... ${this.state.companyName} just passed us on the Fortune 500!`,rewardCash:t.rewardCash,team:t.team,spriteSheet:t.spriteSheet,spriteCol:t.spriteCol,spriteRow:t.spriteRow},{f500Rank:t.rank,titleOverride:`#${t.rank} ${t.companyName}`}),this.battle.playerActiveIdx=Math.max(0,M(this.state.party)),this.battleMenu="root",this.modal={kind:"none"},this.screen="battle",this.render()}executePlayerMove(e){if(!this.state||!this.battle||this.battle.finished)return;const t=this.battle,s=this.state.party[t.playerActiveIdx],o=t.enemyTeam[t.enemyActiveIdx],a=s.moves[e];if(!a||a.pp<=0)return;a.pp-=1;const r=N[a.moveId],l=U(o,s),f=s.spd>=o.spd;this.battleMenu="busy";const u=d=>{const n=d==="player"?this.state.party[t.playerActiveIdx]:t.enemyTeam[t.enemyActiveIdx],c=d==="player"?t.enemyTeam[t.enemyActiveIdx]:this.state.party[t.playerActiveIdx],m=d==="player"?r:l;if(n.hp<=0||c.hp<=0)return!1;if(t.log.push(`${b(n)} used ${m.name} [${m.type}]!`),m.effect==="heal"){const C=Math.max(10,Math.round(n.maxHp*.45));return n.hp=Math.min(n.maxHp,n.hp+C),p.heal(),t.log.push(`${b(n)} restored +${C} Morale!`),!1}if(m.effect==="atkUp")return d==="player"?t.playerAtkStage=Math.min(3,t.playerAtkStage+1):t.enemyAtkStage=Math.min(3,t.enemyAtkStage+1),p.blip(),t.log.push(`${b(n)}'s Attack rose sharply!`),!1;const v=d==="player"?t.playerAtkStage:t.enemyAtkStage,w=d==="player"?t.enemyDefStage:t.playerDefStage,x=Y(n,c,m,v,w);if(x.missed)return t.log.push(`${b(n)}'s move missed!`),!1;c.hp=Math.max(0,c.hp-x.damage),p.hit(x.effectiveness),this.animTarget=d==="player"?"enemy_hit":"player_hit";let S="";x.effectiveness>=2?S=" It's SUPER EFFECTIVE (2×)!":x.effectiveness<=.5&&(S=" Not very effective (0.5×)...");const _=x.crit?" Critical hit!":"";if(t.log.push(`Dealt ${x.damage} damage!${_}${S}`),m.effect==="drain"&&x.damage>0){const C=Math.max(4,Math.round(x.damage*.35));n.hp=Math.min(n.maxHp,n.hp+C),t.log.push(`${b(n)} recovered +${C} Morale!`)}return m.effect==="defDown"&&(d==="player"?t.enemyDefStage=Math.max(-3,t.enemyDefStage-1):t.playerDefStage=Math.max(-3,t.playerDefStage-1),t.log.push(`${b(c)}'s Defense fell!`)),c.hp<=0};if(f){if(u("player")){this.handleEnemyFainted();return}if(u("enemy")){this.handlePlayerFainted();return}}else{if(u("enemy")){this.handlePlayerFainted();return}if(u("player")){this.handleEnemyFainted();return}}this.battleMenu="root",this.persist(),this.render(),setTimeout(()=>{this.animTarget="none",this.screen==="battle"&&this.render()},300)}handleEnemyFainted(){if(!this.state||!this.battle)return;const e=this.battle,t=e.enemyTeam[e.enemyActiveIdx],s=this.state.party[e.playerActiveIdx];e.log.push(`${b(t)} burned out!`);const o=Math.round(20+t.level*13*(e.kind==="wild"?1:1.35)),a=ye(s,o);e.log.push(`${b(s)} gained +${o} XP!`),a.leveledUp&&(p.levelUp(),e.log.push(`🎉 ${b(s)} reached Lv ${a.newLevel}!`),a.learnedMoves.length>0&&e.log.push(`Learned: ${a.learnedMoves.join(", ")}!`),a.evolvedFrom&&a.evolvedTo&&(this.state.stats.evolutions+=1,this.evolutionNotice={from:a.evolvedFrom,to:a.evolvedTo,speciesId:s.speciesId},e.log.push(`✨ WHAT?! ${a.evolvedFrom} evolved into ${a.evolvedTo}!`)));const r=M(e.enemyTeam);if(r>=0){e.enemyActiveIdx=r,e.enemyAtkStage=0,e.enemyDefStage=0,e.log.push(`${e.title} sent out ${b(e.enemyTeam[r])}!`),this.battleMenu="root",this.persist(),this.render();return}if(e.finished=!0,e.outcome="win",this.state.cash+=e.rewardCash,this.state.stats.battlesWon+=1,e.trainerId&&!this.state.defeatedTrainers.includes(e.trainerId)&&this.state.defeatedTrainers.push(e.trainerId),e.log.push(`🏆 Victory! Earned $${e.rewardCash} Salary Cash!`),e.quoteAfter&&e.log.push(`"${e.quoteAfter}"`),e.kind==="gym_leader"&&e.gymId){const l=Te(this.state,e.gymId),f=F.find(u=>u.id===e.gymId);l&&f&&(p.badgeFanfare(),e.log.push(`🏅 Obtained the ${f.badgeName}!`))}e.kind==="f500"&&e.f500Rank&&(Be(this.state,e.f500Rank),p.badgeFanfare(),e.log.push(`📈 ${this.state.companyName} climbed to Fortune 500 #${this.state.f500Rank}!`)),this.battleMenu="root",this.persist(),this.render()}handlePlayerFainted(){if(!this.state||!this.battle)return;const e=this.battle,t=this.state.party[e.playerActiveIdx];if(e.log.push(`${b(t)} burned out!`),M(this.state.party)>=0){e.log.push("Choose your next Personality/Employee!"),this.battleMenu="forced_switch",this.persist(),this.render();return}e.finished=!0,e.outcome="lose",e.log.push("Your whole team burned out! Rushing back to Bean & Heal Coffee Shop..."),B(this.state.party),this.state.playerX=11,this.state.playerY=15,this.battleMenu="root",this.persist(),this.render()}switchBattleUnit(e,t){if(!this.state||!this.battle)return;const s=this.battle;if(!(e===s.playerActiveIdx||this.state.party[e].hp<=0)){if(s.playerActiveIdx=e,s.playerAtkStage=0,s.playerDefStage=0,p.blip(),s.log.push(`Go, ${b(this.state.party[e])}!`),!t){const o=s.enemyTeam[s.enemyActiveIdx],a=this.state.party[s.playerActiveIdx],r=U(o,a);if(s.log.push(`${b(o)} used ${r.name} [${r.type}]!`),r.power>0){const l=Y(o,a,r,s.enemyAtkStage,s.playerDefStage);if(!l.missed&&(a.hp=Math.max(0,a.hp-l.damage),p.hit(l.effectiveness),s.log.push(`Dealt ${l.damage} damage!`),a.hp<=0)){this.handlePlayerFainted();return}}}this.battleMenu="root",this.persist(),this.render()}}useBattleBagItem(e){if(!this.state||!this.battle)return;const t=this.battle,s=this.state.party[t.playerActiveIdx],o=t.enemyTeam[t.enemyActiveIdx];if(e==="espresso"||e==="double_shot"){const a=ce(this.state,s,e);if(!a.ok){t.log.push("Morale is already full!"),this.render();return}p.heal(),t.log.push(`Used ${T[e].name}! ${b(s)} recovered +${a.healed} Morale!`);const r=U(o,s);if(r.power>0){const l=Y(o,s,r,t.enemyAtkStage,t.playerDefStage);if(!l.missed&&(s.hp=Math.max(0,s.hp-l.damage),p.hit(l.effectiveness),t.log.push(`${b(o)} used ${r.name} for ${l.damage} damage!`),s.hp<=0)){this.handlePlayerFainted();return}}this.battleMenu="root",this.persist(),this.render();return}if(e==="offer_letter"||e==="headhunter"){if(t.kind!=="wild"){t.log.push("Can't poach another manager's employee mid-match! Use Offer Letters on wild Personalities."),this.render();return}this.battleMenu="busy",this.animTarget="wobble",p.wobble(),t.log.push(`You threw a ${T[e].name} at ${b(o)}... wobble... wobble...`),this.render(),setTimeout(()=>{if(!this.state||!this.battle)return;this.animTarget="none";const a=_e(this.state,o,e);if(a.success)p.recruitSuccess(),t.finished=!0,t.outcome="caught",t.log.push(`✨ CLICK! ${b(o)} accepted your ${T[e].name}! Added to your ${a.destination==="party"?"Active 6-Person Team":"HR Bench Roster"}!`),this.battleMenu="root",this.persist(),this.render();else{t.log.push(`Darn! ${b(o)} ghosted your ${T[e].name}! (Try lowering their HP first!)`);const r=U(o,s);if(r.power>0){const l=Y(o,s,r,t.enemyAtkStage,t.playerDefStage);if(!l.missed&&(s.hp=Math.max(0,s.hp-l.damage),p.hit(l.effectiveness),t.log.push(`${b(o)} countered with ${r.name} for ${l.damage} damage!`),s.hp<=0)){this.handlePlayerFainted();return}}this.battleMenu="root",this.persist(),this.render()}},650)}}finishBattleAndExit(){if(!this.state||!this.battle)return;const e=this.battle;if(this.battle=null,this.evolutionNotice=null,e.kind==="elite_four"&&e.e4Index===O.length-1&&e.outcome==="win"&&!this.state.eliteFourCleared){Le(this.state),this.persist(),this.twistStep=0,this.screen="twist_cutscene",this.render();return}if(e.kind==="elite_four"&&e.outcome==="win"){this.screen="overworld",this.modal={kind:"e4"},this.render();return}if(e.kind==="f500"&&e.outcome==="win"){this.screen="overworld",this.modal={kind:"f500"},this.render();return}this.screen="overworld",this.render()}render(){this.screen==="title"?this.renderTitle():this.screen==="intro_mom"?this.renderMomIntro():this.screen==="starter_pick"?this.renderStarterPick():this.screen==="overworld"?this.renderOverworldScreen():this.screen==="battle"?this.renderBattleScreen():this.screen==="twist_cutscene"?this.renderTwistCutscene():this.screen==="company_founding"&&this.renderCompanyFounding()}renderTitle(){var t,s;const e=this.loadSave();this.root.innerHTML=`
      <div class="screen-full">
        <div class="title-card">
          <div class="title-badge">CLASSIC CORPORATE DiSC RPG</div>
          <h1 class="title-logo">CULTURE FIT</h1>
          <p class="title-sub">
            Mom kicked you out of the basement. Build a 6-person squad of DiSC Personalities, grind 4 Job Gyms, conquer Luminary Global's Elite Four Board, uncover their dark secret, and climb the Fortune 500 to #1!
          </p>
          <div class="disc-loop-bar">
            <span class="disc-pill disc-D">D Bulldozer</span> ▶
            <span class="disc-pill disc-S">S Anchor</span> ▶
            <span class="disc-pill disc-C">C Auditor</span> ▶
            <span class="disc-pill disc-I">I Schmoozer</span> ▶
            <span class="disc-pill disc-D">D</span>
            <span style="color:#94a3b8;font-size:11px;margin-left:4px">(2× Super Effective!)</span>
          </div>
          <div class="btn-row">
            ${e?`<button class="btn-primary" id="btn-continue">Continue (${e.companyName?e.companyName+" #"+e.f500Rank:e.badges.length+"/4 Badges"})</button>`:""}
            <button class="${e?"btn-secondary":"btn-primary"}" id="btn-new-game">New Career</button>
          </div>
        </div>
      </div>
    `,(t=this.root.querySelector("#btn-continue"))==null||t.addEventListener("click",()=>{p.blip(),this.state=e,this.state&&(p.muted=this.state.muted),this.screen="overworld",this.render()}),(s=this.root.querySelector("#btn-new-game"))==null||s.addEventListener("click",()=>{p.blip(),this.momStep=0,this.screen="intro_mom",this.render()})}renderMomIntro(){var s;const e=K[this.momStep],t=this.momStep>=K.length-1;this.root.innerHTML=`
      <div class="screen-full">
        <div class="mom-card">
          <img class="mom-art" src="./mom.png" alt="Mom in the basement" />
          <div class="rpg-dialogue">
            <div class="rpg-speaker">MOM · BASEMENT INTERVENTION</div>
            <p class="rpg-text">"${e}"</p>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="color:#94a3b8;font-size:12px">${this.momStep+1} / ${K.length}</span>
              <button class="btn-primary" id="btn-mom-next">${t?"Pick Starter Personality →":"Next ▶"}</button>
            </div>
          </div>
        </div>
      </div>
    `,(s=this.root.querySelector("#btn-mom-next"))==null||s.addEventListener("click",()=>{p.blip(),t?this.screen="starter_pick":this.momStep+=1,this.render()})}renderStarterPick(){const e=xe.map(t=>{const s=g[t],o=D[s.type],a=s.evolvesTo?g[s.evolvesTo]:null,r=a!=null&&a.evolvesTo?g[a.evolvesTo]:null;return`
        <button class="starter-card" data-starter="${t}">
          <div class="portrait" style="${P(t)}"></div>
          <div>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <strong class="font-display" style="font-size:16px">${s.name}</strong>
              <span class="disc-pill disc-${s.type}">${s.type} · ${o.short}</span>
            </div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:4px">${s.flavor}</div>
            <div style="font-size:11px;color:#94a3b8">
              2× vs <strong>[${o.beats}]</strong> · Weak to <strong>[${o.weakTo}]</strong>
              ${a&&r?`<br/>Evolves: ${s.name} → ${a.name} → ${r.name}`:""}
            </div>
          </div>
        </button>
      `}).join("");this.root.innerHTML=`
      <div class="screen-full">
        <div style="text-align:center;max-width:740px">
          <div class="title-badge">MOM'S KITCHEN TABLE · CHOOSE YOUR STARTER</div>
          <h2 class="font-display" style="margin:4px 0 6px;font-size:24px">Pick Your First Personality Trait!</h2>
          <p style="margin:0;color:#94a3b8;font-size:13px">You can recruit all 4 DiSC types into your 6-slot squad out in the Networking Tall Grass.</p>
        </div>
        <div class="starter-grid">${e}</div>
      </div>
    `,this.root.querySelectorAll("[data-starter]").forEach(t=>{t.addEventListener("click",()=>{const s=t.dataset.starter;p.badgeFanfare(),this.state=Ie(s),this.persist(),this.screen="overworld",this.modal={kind:"dialogue",title:"Welcome to Career Town!",speaker:"Mom",text:`You chose ${g[s].name}! Walk into the green Job Fair grass to recruit more Personalities with Offer Letters, heal at Bean & Heal Coffee, and beat Gym 1: Slick Rick's Liquors!`},this.render()})})}renderTwistCutscene(){var s;const e=J[this.twistStep],t=this.twistStep>=J.length-1;this.root.innerHTML=`
      <div class="screen-full">
        <div class="mom-card">
          <div style="padding:24px;background:linear-gradient(135deg,#1e1b4b,#450a0a);display:flex;align-items:center;justify-content:center;gap:18px;border-bottom:2px solid #7c3aed">
            <div class="portrait portrait-lg" style="${q("foes",2,3)}"></div>
            <div>
              <div class="title-badge" style="margin-bottom:6px">${t?"💎 KEY ITEM ACQUIRED":"⚡ LUMINARY PENTHOUSE REVEAL"}</div>
              <h2 class="font-display" style="margin:0;font-size:22px">${t?"BUSINESS INTELLIGENCE":"The Truth About Luminary Global"}</h2>
            </div>
          </div>
          <div class="rpg-dialogue">
            <div class="rpg-speaker">${e.speaker}</div>
            <p class="rpg-text">${e.text}</p>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="color:#94a3b8;font-size:12px">${this.twistStep+1} / ${J.length}</span>
              <button class="btn-primary" id="btn-twist-next">${t?"Launch Your Own Company →":"Continue ▶"}</button>
            </div>
          </div>
        </div>
      </div>
    `,(s=this.root.querySelector("#btn-twist-next"))==null||s.addEventListener("click",()=>{p.blip(),t?(p.badgeFanfare(),this.screen="company_founding"):this.twistStep+=1,this.render()})}renderCompanyFounding(){var e;this.root.innerHTML=`
      <div class="screen-full">
        <div class="title-card">
          <div class="title-badge">ACT 2 UNLOCKED · FORTUNE 500 CLIMB</div>
          <h1 class="font-display" style="margin:6px 0 8px;font-size:30px">Found Your Own Company!</h1>
          <p class="title-sub">
            Armed with Luminary's stolen <strong>Business Intelligence</strong>, you're opening your own HQ on the Overworld. Assemble your 6-Employee DiSC squad and grind the Fortune 500 from <strong>#500 → #1</strong> to dethrone Luminary Global!
          </p>
          <input class="text-input" id="company-name-input" type="text" maxlength="24" value="Finley Ventures" placeholder="Enter your company name..." />
          <div class="btn-row">
            <button class="btn-primary" id="btn-launch-company">Launch Company &amp; Open F500 Ladder →</button>
          </div>
        </div>
      </div>
    `,(e=this.root.querySelector("#btn-launch-company"))==null||e.addEventListener("click",()=>{if(!this.state)return;const t=this.root.querySelector("#company-name-input");Ee(this.state,(t==null?void 0:t.value)||"Finley Ventures"),p.badgeFanfare(),this.persist(),this.screen="overworld",this.modal={kind:"f500"},this.render()})}renderOverworldScreen(){var t,s,o,a,r,l,f;if(!this.state)return;const e=this.state;this.root.innerHTML=`
      <div class="overworld-shell">
        <header class="hud-bar">
          <div class="hud-group">
            <span class="hud-pill gold">🏅 ${e.badges.length}/4 Badges</span>
            <span class="hud-pill">💵 $${e.cash}</span>
            <span class="hud-pill">👥 ${e.party.length}/6 Team</span>
            ${e.hasBusinessIntelligence?'<span class="hud-pill bi">💎 BI Intel</span>':""}
            ${e.companyName?`<span class="hud-pill gold">🏢 ${e.companyName} · F500 #${e.f500Rank}</span>`:""}
          </div>
          <div class="gps-pill">🧭 ${this.getObjectiveText()}</div>
        </header>

        <main class="stage-wrap">
          <canvas id="overworld-canvas"></canvas>
          ${this.renderModalHtml()}
        </main>

        <footer class="bottom-bar">
          <div class="quick-actions">
            <button class="quick-btn" id="q-team">👥 Team</button>
            <button class="quick-btn" id="q-bag">🎒 Bag</button>
            <button class="quick-btn" id="q-map">🗺️ Fast-Travel</button>
            ${e.companyName?`<button class="quick-btn highlight" id="q-f500">📈 F500 #${e.f500Rank}</button>`:""}
            <button class="quick-btn" id="q-mute">${e.muted?"🔇":"🔊"}</button>
          </div>
          <div class="dpad-wrap">
            <div class="dpad">
              <div></div>
              <button class="dpad-btn" data-dir="up">▲</button>
              <div></div>
              <button class="dpad-btn" data-dir="left">◀</button>
              <button class="dpad-btn" data-dir="down">▼</button>
              <button class="dpad-btn" data-dir="right">▶</button>
              <div></div><div></div><div></div>
            </div>
            <button class="ab-btn" id="btn-interact">A</button>
          </div>
        </footer>
      </div>
    `,this.canvas=this.root.querySelector("#overworld-canvas"),(t=this.canvas)==null||t.addEventListener("pointerdown",u=>{if(!this.state||!this.canvas||this.modal.kind!=="none")return;const d=qe(this.canvas,this.state,u.clientX,u.clientY);this.targetTile=d}),(s=this.root.querySelector("#q-team"))==null||s.addEventListener("click",()=>{p.blip(),this.modal={kind:"team"},this.render()}),(o=this.root.querySelector("#q-bag"))==null||o.addEventListener("click",()=>{p.blip(),this.modal={kind:"bag"},this.render()}),(a=this.root.querySelector("#q-map"))==null||a.addEventListener("click",()=>{p.blip(),this.modal={kind:"map"},this.render()}),(r=this.root.querySelector("#q-f500"))==null||r.addEventListener("click",()=>{p.blip(),this.modal={kind:"f500"},this.render()}),(l=this.root.querySelector("#q-mute"))==null||l.addEventListener("click",()=>{this.state&&(this.state.muted=!this.state.muted,p.muted=this.state.muted,this.persist(),this.render())}),(f=this.root.querySelector("#btn-interact"))==null||f.addEventListener("click",()=>this.interactAhead()),this.root.querySelectorAll("[data-dir]").forEach(u=>{const d=u.dataset.dir,n={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},[c,m]=n[d],v=`arrow${d}`;u.addEventListener("pointerdown",x=>{x.preventDefault(),this.targetTile=null,this.keysHeld.add(v),this.stepDirection(d,c,m,performance.now())});const w=()=>this.keysHeld.delete(v);u.addEventListener("pointerup",w),u.addEventListener("pointerleave",w),u.addEventListener("pointercancel",w)}),this.bindModalEvents()}renderModalHtml(){if(!this.state||this.modal.kind==="none")return"";const e=this.state;if(this.modal.kind==="dialogue")return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>${this.modal.title}</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <div class="rpg-speaker">${this.modal.speaker}</div>
            <p style="font-size:15px;line-height:1.55;margin:6px 0 14px">${this.modal.text}</p>
            <button class="btn-primary" data-close-modal>OK</button>
          </div>
        </div>
      `;if(this.modal.kind==="team"){const t=e.party.map((o,a)=>{const r=g[o.speciesId];return`
            <div class="row-card">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="portrait portrait-sm" style="${P(o.speciesId)}"></div>
                <div>
                  <div style="display:flex;align-items:center;gap:6px">
                    <strong>${b(o)}</strong>
                    <span class="disc-pill disc-${r.type}">${r.type}</span>
                    <span style="color:#94a3b8;font-size:12px">Lv ${o.level}</span>
                  </div>
                  <div style="font-size:12px;color:#cbd5e1">HP ${o.hp}/${o.maxHp} · XP ${o.xp}/${o.xpToNext}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px">
                ${a>0?`<button class="btn-secondary" data-lead="${a}">Set Lead</button>`:'<span class="hud-pill gold">Lead</span>'}
                ${e.party.length>1?`<button class="btn-secondary" data-bench-out="${a}">Bench</button>`:""}
              </div>
            </div>
          `}).join(""),s=e.bench.length===0?'<p style="color:#94a3b8;font-size:12px">No benched employees yet. Recruit more than 6 in Networking Tall Grass!</p>':e.bench.map((o,a)=>{const r=g[o.speciesId];return`
                  <div class="row-card">
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="portrait portrait-sm" style="${P(o.speciesId)}"></div>
                      <div>
                        <strong>${b(o)}</strong>
                        <span class="disc-pill disc-${r.type}">${r.type}</span>
                        <span style="color:#94a3b8;font-size:12px">Lv ${o.level}</span>
                      </div>
                    </div>
                    ${e.party.length<6?`<button class="btn-gold" data-bench-in="${a}">Add to Squad</button>`:'<span style="font-size:11px;color:#94a3b8">Squad Full (6/6)</span>'}
                  </div>
                `}).join("");return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>👥 Your 6-Employee Squad (${e.party.length}/6)</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <div class="list-stack">${t}</div>
            <h3 style="margin:14px 0 8px;font-size:14px;color:#cbd5e1">HR Bench Roster (${e.bench.length})</h3>
            <div class="list-stack">${s}</div>
          </div>
        </div>
      `}if(this.modal.kind==="bag"){const t=Object.keys(T).map(o=>{const a=T[o],r=e.bag[o]??0,l=r>0&&(a.category==="heal"||a.category==="xp");return`
            <div class="row-card">
              <div>
                <strong>${a.icon} ${a.name}</strong> <span class="hud-pill">x${r}</span>
                <div style="font-size:12px;color:#94a3b8;margin-top:2px">${a.desc}</div>
              </div>
              ${l?`<button class="btn-gold" data-use-item="${o}">Use on Lead</button>`:""}
            </div>
          `}).join("");return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🎒 Briefcase / Bag</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            ${e.hasBusinessIntelligence?`
          <div class="bi-intel-box" style="margin-bottom:12px">
            <strong>💎 KEY ITEM: BUSINESS INTELLIGENCE</strong><br/>
            Stolen from Luminary Global's Penthouse! Unlocks your Company HQ and powers your F500 Scouting Radar to reveal every rival's DiSC lineup &amp; counters.
          </div>
        `:""}
            <div class="list-stack">${t}</div>
          </div>
        </div>
      `}if(this.modal.kind==="mart"){const t=Object.keys(T).map(s=>{const o=T[s],a=e.bag[s]??0;return`
            <div class="row-card">
              <div>
                <strong>${o.icon} ${o.name}</strong> — <strong style="color:#fde047">$${o.price}</strong>
                <span style="color:#94a3b8;font-size:12px">(Own: ${a})</span>
                <div style="font-size:12px;color:#94a3b8">${o.desc}</div>
              </div>
              <button class="btn-gold" data-buy-item="${s}" ${e.cash<o.price?"disabled":""}>Buy</button>
            </div>
          `}).join("");return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🏪 Office Mart · Cash: $${e.cash}</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <p style="font-size:12px;color:#94a3b8;margin:0 0 10px">Clerk: "Stock up on Offer Letters before hitting the Networking Tall Grass!"</p>
            <div class="list-stack">${t}</div>
          </div>
        </div>
      `}if(this.modal.kind==="map")return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🗺️ Fast-Travel Map</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <div class="list-stack">${j.map(s=>{const o=s.gymId&&e.badges.includes(s.gymId)?" ✓":"";return`
          <div class="row-card">
            <div>
              <strong>${s.name}${o}</strong>
              <div style="font-size:11px;color:#94a3b8">${s.shortLabel}</div>
            </div>
            <button class="btn-secondary" data-travel-x="${s.fastTravelX}" data-travel-y="${s.fastTravelY}">Fast-Travel</button>
          </div>
        `}).join("")}</div>
          </div>
        </div>
      `;if(this.modal.kind==="gym"){const t=this.modal.gymId,s=F.find(l=>l.id===t),o=e.badges.includes(s.id),a=s.trainers.every(l=>e.defeatedTrainers.includes(l.id)),r=s.trainers.map((l,f)=>{const u=e.defeatedTrainers.includes(l.id);return`
            <div class="row-card">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="portrait portrait-sm" style="${q(l.spriteSheet,l.spriteCol,l.spriteRow)}"></div>
                <div>
                  <strong>${l.name}</strong> (${l.title})
                  <div style="font-size:12px;color:#94a3b8">${u?"Defeated ✓":"Floor Trainer"}</div>
                </div>
              </div>
              <button class="${u?"btn-secondary":"btn-gold"}" data-gym-trainer="${f}">${u?"Rematch":"Battle"}</button>
            </div>
          `}).join("");return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>${s.badgeIcon} ${s.name} (${s.levelRange})</h2>
              <button class="btn-secondary" data-close-modal>Leave</button>
            </div>
            <p style="font-size:13px;color:#cbd5e1;margin:0 0 10px">
              ${s.loreBlurb}<br/>
              Specialty: <span class="disc-pill disc-${s.specialty}">${s.specialty}</span> · Counter with: <span class="disc-pill disc-${ie(s.specialty)}">${ie(s.specialty)}</span>
            </p>
            <div class="list-stack">
              ${r}
              <div class="row-card" style="border-color:#f59e0b">
                <div style="display:flex;align-items:center;gap:10px">
                  <div class="portrait portrait-sm" style="${q(s.leader.spriteSheet,s.leader.spriteCol,s.leader.spriteRow)}"></div>
                  <div>
                    <strong>${s.leader.name}</strong> · ${s.badgeName}
                    <div style="font-size:12px;color:#fde047">${o?"Badge Earned ✓":a?"Ready to Challenge!":"Defeat floor trainer first"}</div>
                  </div>
                </div>
                <button class="btn-primary" data-gym-leader ${a||o?"":"disabled"}>Challenge</button>
              </div>
            </div>
          </div>
        </div>
      `}if(this.modal.kind==="e4"){const t=O.map((s,o)=>{const a=e.defeatedTrainers.includes(s.id),r=o===0||e.defeatedTrainers.includes(O[o-1].id);return`
          <div class="row-card" style="${o===4?"border-color:#facc15":""}">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="portrait portrait-sm" style="${q(s.spriteSheet,s.spriteCol,s.spriteRow)}"></div>
              <div>
                <strong>${s.name}</strong>
                <div style="font-size:12px;color:#94a3b8">${s.title} ${a?"✓":""}</div>
              </div>
            </div>
            <button class="${r?"btn-primary":"btn-secondary"}" data-e4-idx="${o}" ${r?"":"disabled"}>${a?"Rematch":"Battle"}</button>
          </div>
        `}).join("");return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🏛️ Luminary Global HQ — Elite Four Board</h2>
              <button class="btn-secondary" data-close-modal>Exit</button>
            </div>
            <p style="font-size:13px;color:#cbd5e1;margin:0 0 10px">
              ${e.eliteFourCleared?"Luminary Global's dark secret is exposed! Rematch the Board anytime for huge XP & Cash.":"Welcome to the greatest company in the world! Defeat all 4 Board Members and CEO Sterling to reach the Penthouse."}
            </p>
            <div class="list-stack">${t}</div>
          </div>
        </div>
      `}if(this.modal.kind==="f500"){const t=X.map((s,o)=>{const a=e.f500DefeatedRanks.includes(s.rank),r=o===0||e.f500DefeatedRanks.includes(X[o-1].rank),l=s.team.map(f=>{const u=g[f.speciesId];return`<span class="disc-pill disc-${u.type}">${u.type} Lv${f.level}</span>`}).join(" ");return`
          <div class="row-card" style="flex-direction:column;align-items:stretch;${s.rank===1?"border-color:#ef4444":""}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="portrait portrait-sm" style="${q(s.spriteSheet,s.spriteCol,s.spriteRow)}"></div>
                <div>
                  <strong>#${s.rank} ${s.companyName}</strong> ${a?"✓":""}
                  <div style="font-size:12px;color:#94a3b8">${s.ceoName} · Reward $${s.rewardCash}</div>
                </div>
              </div>
              <button class="${r?"btn-primary":"btn-secondary"}" data-f500-rank="${s.rank}" ${r?"":"disabled"}>${a?"Rematch":"Challenge"}</button>
            </div>
            <div class="bi-intel-box">
              <strong>💎 BI Radar Intel:</strong> ${s.biWeaknessNote}
              <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px">${l}</div>
            </div>
          </div>
        `}).join("");return`
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>📈 ${e.companyName??"Your Company"} · Fortune 500 (#${e.f500Rank})</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            ${e.f500Rank===1?`<div class="bi-intel-box" style="margin-bottom:10px;border-color:#facc15;color:#fde047">🏆 CONGRATULATIONS! ${e.companyName} dethroned Luminary Global and is the #1 Company on the Fortune 500!</div>`:`<p style="font-size:12px;color:#cbd5e1;margin:0 0 10px">Your stolen <strong>Business Intelligence</strong> reveals each rival's DiSC roster. Bring a balanced 6-employee squad to climb from #500 → #1!</p>`}
            <div class="list-stack">${t}</div>
          </div>
        </div>
      `}return""}bindModalEvents(){var t;if(!this.state)return;const e=this.state;if(this.root.querySelectorAll("[data-close-modal]").forEach(s=>{s.addEventListener("click",()=>{p.blip(),this.closeModal()})}),this.root.querySelectorAll("[data-lead]").forEach(s=>{s.addEventListener("click",()=>{const o=Number(s.dataset.lead),[a]=e.party.splice(o,1);e.party.unshift(a),p.blip(),this.persist(),this.render()})}),this.root.querySelectorAll("[data-bench-out]").forEach(s=>{s.addEventListener("click",()=>{const o=Number(s.dataset.benchOut);if(e.party.length<=1)return;const[a]=e.party.splice(o,1);e.bench.push(a),p.blip(),this.persist(),this.render()})}),this.root.querySelectorAll("[data-bench-in]").forEach(s=>{s.addEventListener("click",()=>{const o=Number(s.dataset.benchIn);if(e.party.length>=6)return;const[a]=e.bench.splice(o,1);e.party.push(a),p.blip(),this.persist(),this.render()})}),this.root.querySelectorAll("[data-buy-item]").forEach(s=>{s.addEventListener("click",()=>{const o=s.dataset.buyItem;Ce(e,o,1)&&(p.blip(),this.persist(),this.render())})}),this.root.querySelectorAll("[data-use-item]").forEach(s=>{s.addEventListener("click",()=>{const o=s.dataset.useItem,a=e.party[0];a&&(o==="espresso"||o==="double_shot"?ce(e,a,o).ok&&p.heal():o==="endorsement"&&$e(e,a)&&p.levelUp(),this.persist(),this.render())})}),this.root.querySelectorAll("[data-travel-x]").forEach(s=>{s.addEventListener("click",()=>{e.playerX=Number(s.dataset.travelX),e.playerY=Number(s.dataset.travelY),e.facing="down",this.targetTile=null,p.blip(),this.modal={kind:"none"},this.persist(),this.render()})}),this.modal.kind==="gym"){const s=this.modal.gymId,o=F.find(a=>a.id===s);this.root.querySelectorAll("[data-gym-trainer]").forEach(a=>{a.addEventListener("click",()=>{this.startGymBattle(o,Number(a.dataset.gymTrainer))})}),(t=this.root.querySelector("[data-gym-leader]"))==null||t.addEventListener("click",()=>{this.startGymBattle(o,"leader")})}this.root.querySelectorAll("[data-e4-idx]").forEach(s=>{s.addEventListener("click",()=>{this.startE4Battle(Number(s.dataset.e4Idx))})}),this.root.querySelectorAll("[data-f500-rank]").forEach(s=>{s.addEventListener("click",()=>{this.startF500Battle(Number(s.dataset.f500Rank))})})}renderBattleScreen(){var m,v,w,x,S,_,C;if(!this.state||!this.battle)return;const e=this.state,t=this.battle,s=e.party[t.playerActiveIdx],o=t.enemyTeam[t.enemyActiveIdx],a=g[s.speciesId],r=g[o.speciesId],l=y=>{const I=Math.max(0,Math.min(100,Math.round(y.hp/Math.max(1,y.maxHp)*100)));return`<div class="hp-track"><div class="hp-fill ${I<=25?"low":I<=55?"mid":""}" style="width:${I}%"></div></div>`},f=y=>`<div class="team-dots">${y.map(I=>`<span class="dot ${I.hp<=0?"fainted":""}"></span>`).join("")}</div>`,u=Math.max(0,Math.min(100,Math.round(s.xp/Math.max(1,s.xpToNext)*100)));let d="";if(t.finished)d=`
        <div style="display:flex;flex-direction:column;justify-content:center;gap:8px">
          <button class="btn-primary" id="btn-battle-exit">${t.outcome==="win"||t.outcome==="caught"?"Continue →":"Back to Coffee Shop →"}</button>
        </div>
      `;else if(this.battleMenu==="root")d=`
        <div class="battle-menu">
          <button class="menu-btn menu-fight" id="bm-fight">⚔️ FIGHT</button>
          <button class="menu-btn menu-team" id="bm-team">👥 TEAM (${e.party.filter(y=>y.hp>0).length}/${e.party.length})</button>
          <button class="menu-btn menu-bag" id="bm-bag">🎒 BAG</button>
          <button class="menu-btn menu-run" id="bm-run">🏃 RUN</button>
        </div>
      `;else if(this.battleMenu==="fight")d=`
        <div>
          <div class="battle-menu" style="margin-bottom:6px">${s.moves.map((I,R)=>{const $=N[I.moveId],E=$.power>0?ee($.type,r.type):1,H=$.power<=0?'<span class="eff-tag eff-neutral">STATUS</span>':E>=2?'<span class="eff-tag eff-super">2× SUPER!</span>':E<=.5?'<span class="eff-tag eff-weak">0.5× WEAK</span>':'<span class="eff-tag eff-neutral">1×</span>';return`
            <button class="move-btn" data-move-idx="${R}" ${I.pp<=0?"disabled":""}>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                <strong style="font-size:12px">${$.name}</strong>
                ${H}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8">
                <span class="disc-pill disc-${$.type}">${$.type}</span>
                <span>Pwr ${$.power||"—"} · PP ${I.pp}/${I.maxPp}</span>
              </div>
            </button>
          `}).join("")}</div>
          <button class="btn-secondary" style="width:100%;padding:6px" id="bm-back">← Back</button>
        </div>
      `;else if(this.battleMenu==="team"||this.battleMenu==="forced_switch"){const y=this.battleMenu==="forced_switch";d=`
        <div>
          <div class="battle-menu" style="margin-bottom:6px">${e.party.map((R,$)=>{const E=g[R.speciesId],H=R.hp<=0||$===t.playerActiveIdx;return`
            <button class="move-btn" data-switch-idx="${$}" ${H?"disabled":""}>
              <div style="display:flex;justify-content:space-between">
                <strong style="font-size:12px">${b(R)}</strong>
                <span class="disc-pill disc-${E.type}">${E.type}</span>
              </div>
              <span style="font-size:11px;color:#94a3b8">Lv ${R.level} · HP ${R.hp}/${R.maxHp}</span>
            </button>
          `}).join("")}</div>
          ${y?"":'<button class="btn-secondary" style="width:100%;padding:6px" id="bm-back">← Back</button>'}
        </div>
      `}else if(this.battleMenu==="bag"){const y=Math.round(Z(o,"offer_letter")*100),I=Math.round(Z(o,"headhunter")*100);d=`
        <div>
          <div class="battle-menu" style="margin-bottom:6px">${[{id:"espresso",extra:"+45 HP"},{id:"double_shot",extra:"Full HP"},{id:"offer_letter",extra:t.kind==="wild"?`${y}% Recruit`:"Wild Only"},{id:"headhunter",extra:t.kind==="wild"?`${I}% Recruit`:"Wild Only"}].map(({id:E,extra:H})=>{const V=T[E],se=e.bag[E]??0,ge=se<=0||V.category==="recruit"&&t.kind!=="wild";return`
            <button class="move-btn" data-bag-item="${E}" ${ge?"disabled":""}>
              <strong style="font-size:12px">${V.icon} ${V.name} (x${se})</strong>
              <span style="font-size:11px;color:#fde047">${H}</span>
            </button>
          `}).join("")}</div>
          <button class="btn-secondary" style="width:100%;padding:6px" id="bm-back">← Back</button>
        </div>
      `}else d='<div style="display:flex;align-items:center;justify-content:center;color:#94a3b8;font-weight:700">Resolving turn...</div>';const n=this.evolutionNotice?`
        <div class="modal-backdrop">
          <div class="modal-box" style="text-align:center">
            <div class="title-badge">✨ EVOLUTION!</div>
            <h2 class="font-display" style="margin:6px 0">What?! ${this.evolutionNotice.from} evolved into ${this.evolutionNotice.to}!</h2>
            <div style="display:flex;justify-content:center;margin:14px 0">
              <div class="portrait portrait-lg" style="${P(this.evolutionNotice.speciesId)}"></div>
            </div>
            <button class="btn-primary" id="btn-evo-ok">Awesome!</button>
          </div>
        </div>
      `:"";this.root.innerHTML=`
      <div class="battle-shell">
        <header class="battle-top-bar">
          <div><strong>${t.title}</strong> · <span style="color:#94a3b8">${t.subtitle}</span></div>
          <div style="display:flex;align-items:center;gap:4px;font-weight:800;font-size:11px">
            <span class="disc-pill disc-D">D</span>▶<span class="disc-pill disc-S">S</span>▶<span class="disc-pill disc-C">C</span>▶<span class="disc-pill disc-I">I</span>▶<span class="disc-pill disc-D">D</span>
            <span style="color:#86efac">(2×)</span>
          </div>
        </header>

        <main class="battle-arena">
          <div class="combatant-row enemy">
            <div class="stat-plate">
              <div class="plate-head">
                <span>${b(o)}</span>
                <span style="display:flex;align-items:center;gap:6px">
                  <span class="disc-pill disc-${r.type}">${r.type}</span>
                  <span>Lv ${o.level}</span>
                </span>
              </div>
              ${l(o)}
              <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;margin-top:4px">
                <span>HP ${o.hp}/${o.maxHp}</span>
                <span>Weak to [${D[r.type].weakTo}]</span>
              </div>
              ${f(t.enemyTeam)}
            </div>
            <div class="sprite-stage">
              <div class="portrait portrait-lg ${this.animTarget==="enemy_hit"?"anim-hit":this.animTarget==="wobble"?"anim-wobble":""}" style="${P(o.speciesId)}"></div>
              <div class="sprite-pad"></div>
            </div>
          </div>

          <div class="combatant-row player">
            <div class="stat-plate">
              <div class="plate-head">
                <span>${b(s)}</span>
                <span style="display:flex;align-items:center;gap:6px">
                  <span class="disc-pill disc-${a.type}">${a.type}</span>
                  <span>Lv ${s.level}</span>
                </span>
              </div>
              ${l(s)}
              <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;margin-top:4px">
                <span>HP ${s.hp}/${s.maxHp}</span>
                <span>XP ${s.xp}/${s.xpToNext}</span>
              </div>
              <div class="xp-track"><div class="xp-fill" style="width:${u}%"></div></div>
              ${f(e.party)}
            </div>
            <div class="sprite-stage">
              <div class="portrait portrait-lg ${this.animTarget==="player_hit"?"anim-hit":""}" style="${P(s.speciesId)}"></div>
              <div class="sprite-pad"></div>
            </div>
          </div>
          ${n}
        </main>

        <footer class="battle-console">
          <div class="battle-log" id="battle-log">
            ${t.log.slice(-5).map(y=>`<div>${y}</div>`).join("")}
          </div>
          ${d}
        </footer>
      </div>
    `;const c=this.root.querySelector("#battle-log");c&&(c.scrollTop=c.scrollHeight),(m=this.root.querySelector("#btn-evo-ok"))==null||m.addEventListener("click",()=>{p.blip(),this.evolutionNotice=null,this.render()}),(v=this.root.querySelector("#btn-battle-exit"))==null||v.addEventListener("click",()=>{p.blip(),this.finishBattleAndExit()}),(w=this.root.querySelector("#bm-fight"))==null||w.addEventListener("click",()=>{p.blip(),this.battleMenu="fight",this.render()}),(x=this.root.querySelector("#bm-team"))==null||x.addEventListener("click",()=>{p.blip(),this.battleMenu="team",this.render()}),(S=this.root.querySelector("#bm-bag"))==null||S.addEventListener("click",()=>{p.blip(),this.battleMenu="bag",this.render()}),(_=this.root.querySelector("#bm-run"))==null||_.addEventListener("click",()=>{if(t.kind!=="wild"){t.log.push("Can't run from a career match!"),this.render();return}p.blip(),t.finished=!0,t.outcome="run",this.finishBattleAndExit()}),(C=this.root.querySelector("#bm-back"))==null||C.addEventListener("click",()=>{p.blip(),this.battleMenu="root",this.render()}),this.root.querySelectorAll("[data-move-idx]").forEach(y=>{y.addEventListener("click",()=>this.executePlayerMove(Number(y.dataset.moveIdx)))}),this.root.querySelectorAll("[data-switch-idx]").forEach(y=>{y.addEventListener("click",()=>this.switchBattleUnit(Number(y.dataset.switchIdx),this.battleMenu==="forced_switch"))}),this.root.querySelectorAll("[data-bag-item]").forEach(y=>{y.addEventListener("click",()=>this.useBattleBagItem(y.dataset.bagItem))})}}const he=document.getElementById("app");he&&new De(he);

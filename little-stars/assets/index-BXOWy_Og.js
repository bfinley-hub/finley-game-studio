var fe=Object.defineProperty;var ue=(e,r,t)=>r in e?fe(e,r,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[r]=t;var E=(e,r,t)=>ue(e,typeof r!="symbol"?r+"":r,t);(function(){const r=document.createElement("link").relList;if(r&&r.supports&&r.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const n of s.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&o(n)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();class he{constructor(){E(this,"ctx",null);E(this,"enabled",!0)}unlock(){try{if(!this.ctx){const r=typeof AudioContext<"u"?AudioContext:globalThis.webkitAudioContext;if(!r)return;this.ctx=new r}this.ctx.state==="suspended"&&this.ctx.resume()}catch{this.ctx=null}}tone(r,t,o,i="sine",s=.18,n){if(!this.enabled||!this.ctx)return;const a=this.ctx,c=a.currentTime+t,h=a.createOscillator(),w=a.createGain();h.type=i,h.frequency.setValueAtTime(r,c),n&&h.frequency.exponentialRampToValueAtTime(Math.max(30,n),c+o),w.gain.setValueAtTime(1e-4,c),w.gain.exponentialRampToValueAtTime(s,c+.015),w.gain.exponentialRampToValueAtTime(1e-4,c+o),h.connect(w).connect(a.destination),h.start(c),h.stop(c+o+.05)}noise(r,t,o=.12,i=1200){if(!this.enabled||!this.ctx)return;const s=this.ctx,n=s.currentTime+r,a=Math.max(1,Math.floor(s.sampleRate*t)),c=s.createBuffer(1,a,s.sampleRate),h=c.getChannelData(0);for(let B=0;B<a;B++)h[B]=(Math.random()*2-1)*(1-B/a);const w=s.createBufferSource();w.buffer=c;const H=s.createBiquadFilter();H.type="bandpass",H.frequency.value=i;const U=s.createGain();U.gain.value=o,w.connect(H).connect(U).connect(s.destination),w.start(n)}tap(){this.tone(660,0,.09,"triangle",.12)}pop(){this.tone(420,0,.12,"sine",.2,900)}chime(){[523.25,659.25,783.99,1046.5].forEach((r,t)=>this.tone(r,t*.08,.35,"sine",.16))}sparkle(){[1318,1568,2093,1760,2349].forEach((r,t)=>this.tone(r,t*.05,.22,"triangle",.08))}gentle(){this.tone(392,0,.18,"sine",.12),this.tone(494,.12,.22,"sine",.1)}xylophone(r){const t=[523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5,1174.66,1318.51],o=t[Math.max(0,Math.min(t.length-1,r-1))];this.tone(o,0,.4,"triangle",.22),this.tone(o*2,0,.25,"sine",.06)}celebrate(){[523.25,659.25,783.99,1046.5,1318.5].forEach((r,t)=>this.tone(r,t*.09,.4,"triangle",.16)),this.sparkle()}firework(){this.noise(0,.25,.1,2500),[880,1174,1568,2093].forEach((r,t)=>this.tone(r,.05+t*.06,.5,"sine",.1))}door(){this.tone(300,0,.16,"square",.05,520),this.tone(700,.1,.12,"triangle",.1)}snap(){this.tone(880,0,.08,"square",.06),this.tone(1320,.05,.12,"sine",.12)}animal(r){switch(r){case"cow":this.tone(180,0,.7,"sawtooth",.12,140),this.tone(90,0,.7,"sine",.12,70);break;case"duck":this.tone(520,0,.12,"square",.08,380),this.tone(520,.18,.12,"square",.08,380);break;case"dog":this.tone(300,0,.1,"sawtooth",.12,160),this.tone(320,.18,.1,"sawtooth",.12,170);break;case"cat":this.tone(600,0,.45,"sine",.12,900),this.tone(900,.3,.3,"sine",.08,650);break;case"frog":this.tone(160,0,.16,"square",.08,120),this.tone(150,.2,.2,"square",.08,110);break;case"lion":this.noise(0,.6,.16,500),this.tone(110,0,.6,"sawtooth",.12,70);break;case"elephant":this.tone(420,0,.6,"sawtooth",.1,980);break;case"pig":this.tone(240,0,.12,"square",.08,180),this.tone(260,.16,.14,"square",.08,170);break;default:this.pop()}}}function Y(){try{const e=globalThis.speechSynthesis;return e&&typeof e.speak=="function"?e:null}catch{return null}}function pe(e){var r;try{const o=(((r=e.getVoices)==null?void 0:r.call(e))??[]).filter(i=>/^en/i.test(i.lang));return o.find(i=>/female|samantha|karen|victoria|zira|google us english/i.test(i.name))??o.find(i=>i.default)??o[0]??null}catch{return null}}class ke{constructor(){E(this,"enabled",!0);E(this,"lastText","")}say(r,t={}){if(this.lastText=r,!this.enabled)return{spoken:!1,text:r};const o=Y();if(!o||typeof SpeechSynthesisUtterance>"u")return{spoken:!1,text:r};try{t.interrupt!==!1&&o.cancel();const i=new SpeechSynthesisUtterance(r);i.rate=t.rate??.9,i.pitch=t.pitch??1.25,i.lang="en-US";const s=pe(o);return s&&(i.voice=s),o.speak(i),{spoken:!0,text:r}}catch{return{spoken:!1,text:r}}}then(r,t={}){return this.say(r,{...t,interrupt:!1})}repeat(){return this.say(this.lastText)}stop(){var r;try{(r=Y())==null||r.cancel()}catch{}}}function T(e,r,t=1){const o=3.2*t;return`
    <g class="face">
      <circle cx="${e-8*t}" cy="${r}" r="${o}" fill="#2b2d42"/>
      <circle cx="${e+8*t}" cy="${r}" r="${o}" fill="#2b2d42"/>
      <circle cx="${e-7*t}" cy="${r-1.2*t}" r="${1.1*t}" fill="#fff"/>
      <circle cx="${e+9*t}" cy="${r-1.2*t}" r="${1.1*t}" fill="#fff"/>
      <circle cx="${e-13*t}" cy="${r+6*t}" r="${3.4*t}" fill="#ff8fab" opacity="0.75"/>
      <circle cx="${e+13*t}" cy="${r+6*t}" r="${3.4*t}" fill="#ff8fab" opacity="0.75"/>
      <path d="M${e-7*t} ${r+7*t} Q${e} ${r+15*t} ${e+7*t} ${r+7*t}" fill="none" stroke="#2b2d42" stroke-width="${2.4*t}" stroke-linecap="round"/>
    </g>`}function ye(e){switch(e){case"Circle":return'<circle cx="50" cy="52" r="38"/>';case"Square":return'<rect x="14" y="16" width="72" height="72" rx="16"/>';case"Triangle":return'<path d="M50 10 L90 84 Q92 90 84 90 L16 90 Q8 90 10 84 Z"/>';case"Star":return'<path d="M50 8 L61 36 L91 37 L68 56 L76 86 L50 69 L24 86 L32 56 L9 37 L39 36 Z"/>';case"Heart":return'<path d="M50 88 C20 66 8 50 12 34 C16 18 34 14 50 30 C66 14 84 18 88 34 C92 50 80 66 50 88 Z"/>';case"Diamond":return'<path d="M50 8 L90 50 L50 92 L10 50 Z"/>'}}function Q(e,r=!0){const t=e.shape==="Triangle"?62:e.shape==="Heart"?48:52;return`<svg viewBox="0 0 100 100" aria-hidden="true" class="shape-svg">
    <g fill="${e.fill}" stroke="${e.shade}" stroke-width="4" stroke-linejoin="round">${ye(e.shape)}</g>
    <ellipse cx="36" cy="30" rx="10" ry="6" fill="#fff" opacity="0.35"/>
    ${r?T(50,t,e.shape==="Star"?.85:1):""}
  </svg>`}function X(e,r){const t=r?'<circle cx="50" cy="54" r="46" fill="#fff3bf" opacity="0.85"/>':"";switch(e){case"bunny":return`<svg viewBox="0 0 100 100" aria-hidden="true">${t}
        <ellipse cx="36" cy="22" rx="9" ry="22" fill="#f8f0fc" stroke="#d0bfff" stroke-width="3"/>
        <ellipse cx="64" cy="22" rx="9" ry="22" fill="#f8f0fc" stroke="#d0bfff" stroke-width="3"/>
        <ellipse cx="36" cy="24" rx="4" ry="14" fill="#ffc9de"/>
        <ellipse cx="64" cy="24" rx="4" ry="14" fill="#ffc9de"/>
        <circle cx="50" cy="60" r="30" fill="#fff" stroke="#d0bfff" stroke-width="3"/>
        ${T(50,58)}
      </svg>`;case"chick":return`<svg viewBox="0 0 100 100" aria-hidden="true">${t}
        <ellipse cx="50" cy="60" rx="32" ry="30" fill="#ffe066" stroke="#f59f00" stroke-width="3"/>
        <path d="M50 14 L56 28 L44 28 Z" fill="#ffe066" stroke="#f59f00" stroke-width="2"/>
        <path d="M46 62 L54 66 L46 70 Z" fill="#ff922b"/>
        ${T(50,54,.9)}
      </svg>`;case"cupcake":return`<svg viewBox="0 0 100 100" aria-hidden="true">${t}
        <path d="M24 58 L32 90 L68 90 L76 58 Z" fill="#ffa8c5" stroke="#e64980" stroke-width="3"/>
        <path d="M22 58 Q28 30 50 28 Q72 30 78 58 Z" fill="#fff0f6" stroke="#e64980" stroke-width="3"/>
        <circle cx="50" cy="24" r="7" fill="#ff6b6b"/>
        ${T(50,50,.8)}
      </svg>`;case"star":return`<svg viewBox="0 0 100 100" aria-hidden="true">${t}
        <path d="M50 8 L61 36 L91 37 L68 56 L76 86 L50 69 L24 86 L32 56 L9 37 L39 36 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="3" stroke-linejoin="round"/>
        ${T(50,50,.8)}
      </svg>`;case"puppy":return`<svg viewBox="0 0 100 100" aria-hidden="true">${t}
        <ellipse cx="22" cy="48" rx="12" ry="20" fill="#c48a4a" transform="rotate(-18 22 48)"/>
        <ellipse cx="78" cy="48" rx="12" ry="20" fill="#c48a4a" transform="rotate(18 78 48)"/>
        <circle cx="50" cy="56" r="30" fill="#f0c48a" stroke="#a86b32" stroke-width="3"/>
        <ellipse cx="50" cy="68" rx="12" ry="9" fill="#fff4e0"/>
        <ellipse cx="50" cy="64" rx="5" ry="3.5" fill="#3d2b1f"/>
        ${T(50,52,.9)}
      </svg>`;case"frog":return`<svg viewBox="0 0 100 100" aria-hidden="true">${t}
        <circle cx="32" cy="32" r="14" fill="#8ce99a" stroke="#2f9e44" stroke-width="3"/>
        <circle cx="68" cy="32" r="14" fill="#8ce99a" stroke="#2f9e44" stroke-width="3"/>
        <ellipse cx="50" cy="62" rx="34" ry="28" fill="#69db7c" stroke="#2f9e44" stroke-width="3"/>
        <circle cx="32" cy="32" r="6" fill="#fff"/>
        <circle cx="68" cy="32" r="6" fill="#fff"/>
        <circle cx="33" cy="33" r="3" fill="#2b2d42"/>
        <circle cx="69" cy="33" r="3" fill="#2b2d42"/>
        <path d="M36 68 Q50 80 64 68" fill="none" stroke="#2b2d42" stroke-width="3" stroke-linecap="round"/>
        <circle cx="30" cy="62" r="4" fill="#ff8fab" opacity="0.7"/>
        <circle cx="70" cy="62" r="4" fill="#ff8fab" opacity="0.7"/>
      </svg>`}}function ee(e){switch(e){case"cow":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="28" cy="42" rx="14" ry="10" fill="#f8f9fa" stroke="#495057" stroke-width="3"/>
        <ellipse cx="92" cy="42" rx="14" ry="10" fill="#f8f9fa" stroke="#495057" stroke-width="3"/>
        <path d="M40 28 Q36 12 46 18" fill="#f1f3f5" stroke="#495057" stroke-width="3"/>
        <path d="M80 28 Q84 12 74 18" fill="#f1f3f5" stroke="#495057" stroke-width="3"/>
        <circle cx="60" cy="64" r="36" fill="#fff" stroke="#495057" stroke-width="3"/>
        <ellipse cx="42" cy="52" rx="12" ry="9" fill="#343a40"/>
        <ellipse cx="78" cy="70" rx="10" ry="8" fill="#343a40"/>
        <ellipse cx="60" cy="82" rx="20" ry="14" fill="#ffc9c9" stroke="#e03131" stroke-width="2"/>
        <circle cx="53" cy="82" r="3" fill="#c92a2a"/>
        <circle cx="67" cy="82" r="3" fill="#c92a2a"/>
        <circle cx="48" cy="58" r="4" fill="#212529"/>
        <circle cx="72" cy="58" r="4" fill="#212529"/>
      </svg>`;case"duck":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="62" cy="74" rx="36" ry="26" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>
        <circle cx="46" cy="46" r="22" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>
        <path d="M26 48 L8 54 L26 60 Z" fill="#ff922b" stroke="#e8590c" stroke-width="2"/>
        <circle cx="42" cy="42" r="4" fill="#212529"/>
        <path d="M78 70 Q96 62 100 78 Q88 84 76 78" fill="#ffd43b" stroke="#f08c00" stroke-width="2"/>
      </svg>`;case"dog":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="30" cy="58" rx="14" ry="24" fill="#a86b32" transform="rotate(-16 30 58)"/>
        <ellipse cx="90" cy="58" rx="14" ry="24" fill="#a86b32" transform="rotate(16 90 58)"/>
        <circle cx="60" cy="66" r="34" fill="#e0b070" stroke="#8d5524" stroke-width="3"/>
        <ellipse cx="60" cy="80" rx="16" ry="12" fill="#fff4e0"/>
        <ellipse cx="60" cy="74" rx="7" ry="5" fill="#3d2b1f"/>
        <circle cx="48" cy="60" r="4.5" fill="#212529"/>
        <circle cx="72" cy="60" r="4.5" fill="#212529"/>
        <path d="M52 86 Q60 94 68 86" fill="#ff8787"/>
      </svg>`;case"cat":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <path d="M32 46 L28 16 L52 36 Z" fill="#ffa94d" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>
        <path d="M88 46 L92 16 L68 36 Z" fill="#ffa94d" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="60" cy="66" r="34" fill="#ffc078" stroke="#e8590c" stroke-width="3"/>
        <circle cx="48" cy="62" r="4.5" fill="#212529"/>
        <circle cx="72" cy="62" r="4.5" fill="#212529"/>
        <path d="M56 74 L64 74 L60 80 Z" fill="#e64980"/>
        <path d="M60 80 Q52 88 46 82 M60 80 Q68 88 74 82" fill="none" stroke="#212529" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M28 72 H44 M28 80 H44 M92 72 H76 M92 80 H76" stroke="#212529" stroke-width="2" stroke-linecap="round"/>
      </svg>`;case"frog":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="40" cy="38" r="16" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="80" cy="38" r="16" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/>
        <ellipse cx="60" cy="72" rx="40" ry="30" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="40" cy="38" r="7" fill="#fff"/>
        <circle cx="80" cy="38" r="7" fill="#fff"/>
        <circle cx="41" cy="39" r="3.5" fill="#212529"/>
        <circle cx="81" cy="39" r="3.5" fill="#212529"/>
        <path d="M42 78 Q60 94 78 78" fill="none" stroke="#212529" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="36" cy="72" r="5" fill="#ff8fab" opacity="0.75"/>
        <circle cx="84" cy="72" r="5" fill="#ff8fab" opacity="0.75"/>
      </svg>`;case"lion":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="64" r="46" fill="#f08c00"/>
        <circle cx="60" cy="64" r="32" fill="#ffd43b" stroke="#e67700" stroke-width="3"/>
        <circle cx="48" cy="60" r="4.5" fill="#212529"/>
        <circle cx="72" cy="60" r="4.5" fill="#212529"/>
        <ellipse cx="60" cy="74" rx="8" ry="6" fill="#fff3bf"/>
        <path d="M56 72 L64 72 L60 78 Z" fill="#c92a2a"/>
        <path d="M60 78 Q52 86 46 80 M60 78 Q68 86 74 80" fill="none" stroke="#212529" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;case"elephant":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="28" cy="62" rx="18" ry="24" fill="#adb5bd" stroke="#495057" stroke-width="3"/>
        <ellipse cx="92" cy="62" rx="18" ry="24" fill="#adb5bd" stroke="#495057" stroke-width="3"/>
        <circle cx="60" cy="60" r="32" fill="#ced4da" stroke="#495057" stroke-width="3"/>
        <path d="M60 70 Q58 96 46 104" fill="none" stroke="#868e96" stroke-width="12" stroke-linecap="round"/>
        <circle cx="48" cy="54" r="4.5" fill="#212529"/>
        <circle cx="72" cy="54" r="4.5" fill="#212529"/>
        <circle cx="40" cy="66" r="5" fill="#ffc9c9" opacity="0.8"/>
        <circle cx="80" cy="66" r="5" fill="#ffc9c9" opacity="0.8"/>
      </svg>`;case"pig":return`<svg viewBox="0 0 120 120" aria-hidden="true">
        <path d="M34 42 L26 20 L50 34 Z" fill="#ffa8c5" stroke="#e64980" stroke-width="3" stroke-linejoin="round"/>
        <path d="M86 42 L94 20 L70 34 Z" fill="#ffa8c5" stroke="#e64980" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="60" cy="66" r="34" fill="#ffc9de" stroke="#e64980" stroke-width="3"/>
        <ellipse cx="60" cy="76" rx="16" ry="12" fill="#ff8fab" stroke="#e64980" stroke-width="2"/>
        <circle cx="54" cy="76" r="3" fill="#c2255c"/>
        <circle cx="66" cy="76" r="3" fill="#c2255c"/>
        <circle cx="48" cy="58" r="4.5" fill="#212529"/>
        <circle cx="72" cy="58" r="4.5" fill="#212529"/>
      </svg>`;default:return'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="30" fill="#ffd43b"/></svg>'}}function ge(e,r){if(e==="barn")return`<svg viewBox="0 0 120 120" aria-hidden="true" class="hider">
      <path d="M10 50 L60 12 L110 50 V108 H10 Z" fill="#e03131" stroke="#9b1c1c" stroke-width="3"/>
      <rect x="18" y="52" width="84" height="54" fill="#7a1f1f"/>
      <g transform="${r?"translate(-28 0) rotate(-18 30 60)":""}"><rect x="20" y="52" width="40" height="54" fill="#fa5252" stroke="#9b1c1c" stroke-width="3"/><path d="M24 56 L56 102 M56 56 L24 102" stroke="#ffe3e3" stroke-width="4"/></g>
      <g transform="${r?"translate(28 0) rotate(18 90 60)":""}"><rect x="60" y="52" width="40" height="54" fill="#fa5252" stroke="#9b1c1c" stroke-width="3"/><path d="M64 56 L96 102 M96 56 L64 102" stroke="#ffe3e3" stroke-width="4"/></g>
      <circle cx="60" cy="36" r="6" fill="#ffe066"/>
    </svg>`;if(e==="bush"){const o=r?16:0;return`<svg viewBox="0 0 120 120" aria-hidden="true" class="hider">
      <ellipse cx="60" cy="96" rx="40" ry="10" fill="#2b8a3e" opacity="0.25"/>
      <g transform="translate(${-o} 0)">
        <circle cx="42" cy="70" r="26" fill="#51cf66" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="34" cy="58" r="8" fill="#8ce99a" opacity="0.7"/>
      </g>
      <g transform="translate(${o} 0)">
        <circle cx="78" cy="70" r="26" fill="#40c057" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="86" cy="56" r="16" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/>
      </g>
      <circle cx="60" cy="48" r="18" fill="#69db7c" stroke="#2b8a3e" stroke-width="3" opacity="${r?.15:1}"/>
    </svg>`}const t=r?22:0;return`<svg viewBox="0 0 120 120" aria-hidden="true" class="hider">
    <g transform="translate(${-t} ${r?-6:0})">
      <ellipse cx="48" cy="68" rx="32" ry="22" fill="#fff" stroke="#d0ebff" stroke-width="3"/>
      <circle cx="36" cy="56" r="16" fill="#fff"/>
    </g>
    <g transform="translate(${t} ${r?-6:0})">
      <ellipse cx="74" cy="66" rx="30" ry="22" fill="#f8f9ff" stroke="#d0ebff" stroke-width="3"/>
      <circle cx="84" cy="54" r="16" fill="#fff"/>
    </g>
  </svg>`}function be(){return'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 L20 12 L30 13 L22.5 19.5 L25 29 L16 23.5 L7 29 L9.5 19.5 L2 13 L12 12 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="1.5" stroke-linejoin="round"/></svg>'}const V=[{id:"red-circle",color:"Red",shape:"Circle",fill:"#ff6b6b",shade:"#e03131"},{id:"blue-star",color:"Blue",shape:"Star",fill:"#4dabf7",shade:"#1c7ed6"},{id:"yellow-triangle",color:"Yellow",shape:"Triangle",fill:"#ffd43b",shade:"#f08c00"},{id:"green-square",color:"Green",shape:"Square",fill:"#69db7c",shade:"#2f9e44"},{id:"purple-heart",color:"Purple",shape:"Heart",fill:"#b197fc",shade:"#7048e8"},{id:"orange-diamond",color:"Orange",shape:"Diamond",fill:"#ffa94d",shade:"#e8590c"}];function R(e){return`${e.color} ${e.shape}`}function xe(e){let r=e>>>0;return()=>{r|=0,r=r+1831565813|0;let t=Math.imul(r^r>>>15,1|r);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function N(e,r){const t=e.slice();for(let o=t.length-1;o>0;o--){const i=Math.floor(r()*(o+1)),s=t[o];t[o]=t[i],t[i]=s}return t}function te(e,r){if(e.length===0)throw new Error("pick from empty list");return e[Math.floor(r()*e.length)]}function me(e){return e<3?3:4}function I(e,r,t){const o=me(r),i=V.filter(c=>c.id!==t),s=te(i.length?i:V,e),n=N(V.filter(c=>c.id!==s.id),e).slice(0,o-1),a=N([s,...n],e);return{target:s,choices:a,prompt:`Tap the ${R(s)}!`,solved:!1}}function we(e,r){const t=e.choices.find(o=>o.id===r);if(!t)return{round:e,result:{kind:"ignored",item:e.target,speech:e.prompt}};if(e.solved)return{round:e,result:{kind:"ignored",item:t,speech:R(t)}};if(t.id===e.target.id){const o=R(t);return{round:{...e,solved:!0},result:{kind:"correct",item:t,speech:`Yay! ${o}!`,praise:`Yay! ${o}!`}}}return{round:e,result:{kind:"gentle",item:t,speech:`That's a ${R(t)}!`}}}const ve=[{kind:"bunny",label:"bunny"},{kind:"chick",label:"chick"},{kind:"cupcake",label:"cupcake"},{kind:"star",label:"star"},{kind:"puppy",label:"puppy"},{kind:"frog",label:"frog"}],$e=["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"];function G(e){return $e[e]??String(e)}function re(e){return e==="1-5"?5:10}function Me(e,r,t){const o=re(e);let i;e==="1-5"?i=r<2?3:r<4?4:5:i=r<2?6:r<4?8:10,i=Math.min(o,Math.max(1,i));const s=e==="1-10"&&r>=2?3:1,n=i-s+1;return s+Math.floor(t()*n)}function F(e,r,t,o){const i=Me(e,r,t),s=Math.max(1,Math.min(re(e),i)),n=te(ve,t).kind,a=Array.from({length:s},(c,h)=>({id:`friend-${h}`,kind:n,counted:!1,order:null}));return{range:e,total:s,friends:a,counted:0,complete:!1,kind:n}}function Le(e,r){const t=e.friends.findIndex(c=>c.id===r);if(t<0)return{round:e,result:{kind:"ignored"}};const o=e.friends[t];if(o.counted&&o.order!==null){const c=G(o.order);return{round:e,result:{kind:"again",order:o.order,word:c,speech:`${c}!`}}}if(e.complete)return{round:e,result:{kind:"ignored"}};const i=e.counted+1,s=e.friends.map((c,h)=>h===t?{...c,counted:!0,order:i}:c),n=i>=e.total,a=G(i);return{round:{...e,friends:s,counted:i,complete:n},result:{kind:"counted",order:i,word:a,speech:n?`${a}! You counted them all!`:`${a}!`,complete:n}}}function Se(e){const r=e<=3?e:e<=6?3:e<=8?4:5,t=Math.ceil(e/r),o=[];for(let i=0;i<e;i++){const s=Math.floor(i/r),n=i%r,a=Math.min(r,e-s*r),c=(n+1)/(a+1)*100,h=(s+1)/(t+1)*100;o.push({x:c,y:h})}return o}const K=[{id:"cow",name:"Cow",sound:"Moo!"},{id:"duck",name:"Duck",sound:"Quack!"},{id:"dog",name:"Dog",sound:"Woof!"},{id:"cat",name:"Cat",sound:"Meow!"},{id:"frog",name:"Frog",sound:"Ribbit!"},{id:"lion",name:"Lion",sound:"Roar!"},{id:"elephant",name:"Elephant",sound:"Toot!"},{id:"pig",name:"Pig",sound:"Oink!"}],J=["barn","bush","cloud"];function Te(e){return`${e.name}! ${e.sound}`}function ie(e){return e<700?4:6}function j(e,r=6){const t=Math.max(3,Math.min(K.length,r));return{doors:N(K,e).slice(0,t).map((s,n)=>({id:`door-${n}`,hider:J[n%J.length],animal:s,open:!1,revealedOnce:!1}))}}function qe(e,r){const t=e.doors.find(i=>i.id===r);if(!t)return{round:e,result:{kind:"ignored"}};if(t.open)return{round:{doors:e.doors.map(i=>i.id===r?{...i,open:!1}:i)},result:{kind:"close",animal:t.animal,speech:"Peek-a-boo!"}};const o=!t.revealedOnce;return{round:{doors:e.doors.map(i=>i.id===r?{...i,open:!0,revealedOnce:!0}:i)},result:{kind:"reveal",animal:t.animal,speech:Te(t.animal),firstTime:o}}}const C={stickers:0,sound:!0};function Ee(e,r){if(!r)return{...C};try{const t=r.getItem(e);if(!t)return{...C};const o=JSON.parse(t);if(!o||typeof o!="object"||Array.isArray(o))return{...C};const i=o,s=typeof i.stickers=="number"&&Number.isFinite(i.stickers)&&i.stickers>=0?Math.floor(i.stickers):0,n=typeof i.sound=="boolean"?i.sound:!0;return{stickers:s,sound:n}}catch{return{...C}}}function Re(e,r,t){if(t)try{t.setItem(e,JSON.stringify({stickers:r.stickers,sound:r.sound}))}catch{}}function Be(){try{return typeof localStorage>"u"?null:localStorage}catch{return null}}const Ce=9999;function Ae(e,r=1){const t=Number.isFinite(e)?Math.max(0,Math.floor(e)):0,o=Number.isFinite(r)?Math.max(0,Math.floor(r)):0;return Math.min(Ce,t+o)}function Pe(e){return e>0&&e%10===0}const oe="little_stars_save_v1",d=new he,M=new ke,se=Be();let l=Ee(oe,se);d.enabled=l.sound;M.enabled=l.sound;let f="home",x=xe(Date.now()%1e6),_=0,p=I(x,0),L="1-5",A=0,v=F(L,0,x),$=j(x,6),S="",m=!1;const u=document.querySelector("#app"),D=document.querySelector("#fx"),y=D.getContext("2d");function ne(){Re(oe,l,se)}function P(e=1){l={...l,stickers:Ae(l.stickers,e)},ne()}function b(e){S=e,M.say(e)}const z='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#5c3d6e"/><path d="M22 11c3 3 3 7 0 10M25 8c5 5 5 11 0 16" fill="none" stroke="#5c3d6e" stroke-width="2.4" stroke-linecap="round"/></svg>',Oe='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#2f9e44"/><path d="M22 11c3 3 3 7 0 10" fill="none" stroke="#2f9e44" stroke-width="2.4" stroke-linecap="round"/></svg>',Fe='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#868e96"/><path d="M22 12l8 8M30 12l-8 8" stroke="#e03131" stroke-width="2.6" stroke-linecap="round"/></svg>',He='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 15 L16 4 L29 15 H25 V28 H19 V20 H13 V28 H7 V15 Z"/></svg>';function Ve(){return`<header class="topbar">
    ${f==="home"?"":`<button class="icon-btn home-btn" data-testid="home-button" aria-label="Home">${He}</button>`}
    <div class="brand">${f==="home"?"Little Stars":Ze()}</div>
    <div class="sticker" data-testid="sticker-counter" aria-label="${l.stickers} sticker stars">${be()}<span data-testid="sticker-count">${l.stickers}</span></div>
    <button class="icon-btn" data-testid="sound-toggle" aria-label="Sound" aria-pressed="${l.sound}">${l.sound?Oe:Fe}</button>
  </header>`}function Ze(){return f==="colors"?"Colors & Shapes":f==="count"?"Count the Friends":f==="peek"?"Peek-a-Boo":"Little Stars"}function Qe(){return`<section class="home" data-testid="home-screen">
    <button class="mode-card mode-shapes" data-testid="mode-colors" aria-label="Colors and Shapes">
      <span class="art">${Q({shape:"Star",fill:"#4dabf7",shade:"#1c7ed6"})}</span>
      <span class="label">Colors &amp; Shapes</span>
    </button>
    <button class="mode-card mode-count" data-testid="mode-count" aria-label="Count the Friends">
      <span class="art">${X("bunny",!1)}</span>
      <span class="label">Count the Friends</span>
    </button>
    <button class="mode-card mode-peek" data-testid="mode-peek" aria-label="Animal Peek-a-Boo">
      <span class="art">${ee("cow")}</span>
      <span class="label">Peek-a-Boo</span>
    </button>
  </section>`}function Ne(){const e=p.choices.length,r=p.choices.map(t=>`<button class="shape-btn" data-testid="shape-choice" data-id="${t.id}" aria-label="${R(t)}">${Q(t)}</button>`).join("");return`<section class="stage" data-testid="colors-screen">
    <div class="prompt">
      <div class="badge glow" data-testid="target-badge">
        <span class="mini">${Q(p.target)}</span>
        <span class="words" data-testid="prompt-text">${p.prompt}</span>
      </div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${z}</button>
    </div>
    <div class="choices n${e}">${r}</div>
    <div class="caption" data-testid="caption">${S}</div>
  </section>`}function _e(){const e=Se(v.total),r=v.friends.map((t,o)=>{const i=e[o],s=t.order?`<span class="num">${t.order}</span>`:"";return`<button class="friend ${t.counted?"lit":""}" data-testid="count-friend" data-id="${t.id}" style="left:${i.x}%;top:${i.y}%" aria-label="${t.kind}">${X(t.kind,t.counted)}${s}</button>`}).join("");return`<section class="stage" data-testid="count-screen">
    <div class="prompt">
      <div class="badge glow">
        <span class="words" data-testid="prompt-text">Tap each friend to count!</span>
      </div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${z}</button>
    </div>
    <div class="range-pills" role="group" aria-label="Counting range">
      <button class="pill" data-testid="range-1-5" data-range="1-5" aria-pressed="${L==="1-5"}">1–5</button>
      <button class="pill" data-testid="range-1-10" data-range="1-10" aria-pressed="${L==="1-10"}">1–10</button>
    </div>
    <div class="meadow" data-testid="meadow">${r}</div>
    <div class="caption" data-testid="caption">${S}</div>
  </section>`}function De(){const e=$.doors.length<=4,r=$.doors.map(t=>`<button class="door ${t.open?"open":""}" data-testid="peek-door" data-id="${t.id}" aria-label="${t.open?t.animal.name:"Open"}">
        <span class="scene animal">${ee(t.animal.id)}</span>
        <span class="cover">${ge(t.hider,t.open)}</span>
        <span class="name">${t.animal.name}</span>
      </button>`).join("");return`<section class="stage" data-testid="peek-screen">
    <div class="prompt">
      <div class="badge glow">
        <span class="words" data-testid="prompt-text">Tap to peek!</span>
      </div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${z}</button>
    </div>
    <div class="doors ${e?"four":""}">${r}</div>
    <div class="caption" data-testid="caption">${S}</div>
  </section>`}function k(){const e=f==="home"?Qe():f==="colors"?Ne():f==="count"?_e():De();u.innerHTML=Ve()+e,Ie()}function Ie(){var e,r,t,o,i,s;(e=u.querySelector("[data-testid=home-button]"))==null||e.addEventListener("click",()=>{g(),d.tap(),f="home",S="",m=!1,M.say("Little Stars! Pick a game!"),k()}),(r=u.querySelector("[data-testid=sound-toggle]"))==null||r.addEventListener("click",()=>{g(),l={...l,sound:!l.sound},d.enabled=l.sound,M.enabled=l.sound,l.sound||M.stop(),ne(),k()}),(t=u.querySelector("[data-testid=speaker-button]"))==null||t.addEventListener("click",()=>{g(),d.tap();const n=je();M.say(n),S=n;const a=u.querySelector("[data-testid=caption]");a&&(a.textContent=n)}),(o=u.querySelector("[data-testid=mode-colors]"))==null||o.addEventListener("click",()=>ze()),(i=u.querySelector("[data-testid=mode-count]"))==null||i.addEventListener("click",()=>We()),(s=u.querySelector("[data-testid=mode-peek]"))==null||s.addEventListener("click",()=>Ue()),u.querySelectorAll("[data-testid=shape-choice]").forEach(n=>{n.addEventListener("click",()=>Ye(n))}),u.querySelectorAll("[data-testid=count-friend]").forEach(n=>{n.addEventListener("click",()=>Ge(n.dataset.id??""))}),u.querySelectorAll("[data-range]").forEach(n=>{n.addEventListener("click",()=>{g(),L=n.dataset.range==="1-10"?"1-10":"1-5",A=0,v=F(L,0,x),b("Tap each friend to count!"),d.tap(),k()})}),u.querySelectorAll("[data-testid=peek-door]").forEach(n=>{n.addEventListener("click",()=>Ke(n.dataset.id??""))})}function je(){return f==="colors"?p.prompt:f==="count"?"Tap each friend to count!":f==="peek"?"Tap to peek!":"Little Stars! Pick a game!"}function g(){d.unlock()}function ze(){g(),d.pop(),f="colors",m=!1,p=I(x,_,p.target.id),b(p.prompt),k()}function We(){g(),d.pop(),f="count",m=!1,v=F(L,A,x),b("Tap each friend to count!"),k()}function Ue(){g(),d.pop(),f="peek",$=j(x,ie(window.innerWidth)),b("Tap to peek!"),k()}function Ye(e){if(m)return;g();const r=e.dataset.id??"",{round:t,result:o}=we(p,r);if(p=t,o.kind==="correct"){m=!0,P(1),d.chime(),ae(e,!0),b(o.speech),e.classList.add("happy"),k();const i=u.querySelector(`[data-id="${r}"]`);i==null||i.classList.add("happy"),W(),window.setTimeout(()=>{_+=1,p=I(x,_,p.target.id),m=!1,b(p.prompt),k()},1600);return}if(o.kind==="gentle"){d.gentle(),b(o.speech),e.classList.remove("wiggle"),e.offsetWidth,e.classList.add("wiggle");const i=u.querySelector("[data-testid=caption]");i&&(i.textContent=o.speech)}}function Ge(e){if(m)return;g();const{round:r,result:t}=Le(v,e);v=r,t.kind!=="ignored"&&(d.xylophone(t.order),t.kind==="counted"?(P(1),b(t.speech),t.complete&&(m=!0,d.celebrate(),le(),P(2))):(M.say(t.speech),S=t.speech),k(),W(),t.kind==="counted"&&t.complete&&window.setTimeout(()=>{A+=1,v=F(L,A,x),m=!1,b("Tap each friend to count!"),k()},2200))}function Ke(e){g();const{round:r,result:t}=qe($,e);if($=r,t.kind==="reveal"){d.door(),window.setTimeout(()=>d.animal(t.animal.id),120),b(t.speech),t.firstTime&&P(1),k(),W();const o=u.querySelector(`[data-id="${e}"]`);o&&ae(o,!1),$.doors.every(i=>i.revealedOnce)&&t.firstTime&&(d.celebrate(),le());return}t.kind==="close"&&(d.tap(),k())}function W(){const e=u.querySelector(".sticker");e==null||e.classList.add("bump"),Pe(l.stickers)&&d.sparkle()}let q=[],Z=!1;function ce(){const e=Math.min(2,window.devicePixelRatio||1);D.width=Math.floor(window.innerWidth*e),D.height=Math.floor(window.innerHeight*e),y==null||y.setTransform(e,0,0,e,0,0)}const O=["#ff6b6b","#ffd43b","#69db7c","#4dabf7","#b197fc","#ffa94d","#ff8fab"];function ae(e,r){const t=e.getBoundingClientRect(),o=t.left+t.width/2,i=t.top+t.height/2,s=r?36:16;for(let n=0;n<s;n++){const a=Math.PI*2*n/s+Math.random()*.3,c=2+Math.random()*(r?7:4);q.push({x:o,y:i,vx:Math.cos(a)*c,vy:Math.sin(a)*c-2,life:1,color:O[n%O.length],size:5+Math.random()*6,star:n%2===0})}de()}function le(){for(let e=0;e<48;e++)q.push({x:Math.random()*window.innerWidth,y:-10-Math.random()*80,vx:(Math.random()-.5)*2,vy:2+Math.random()*3,life:1.2,color:O[e%O.length],size:6+Math.random()*7,star:!0});de()}function de(){if(Z)return;Z=!0;const e=()=>{if(y){y.clearRect(0,0,window.innerWidth,window.innerHeight),q=q.filter(r=>r.life>0);for(const r of q)r.x+=r.vx,r.y+=r.vy,r.vy+=.08,r.life-=.016,y.globalAlpha=Math.max(0,Math.min(1,r.life)),y.fillStyle=r.color,r.star?Je(y,r.x,r.y,r.size):(y.beginPath(),y.arc(r.x,r.y,r.size/2,0,Math.PI*2),y.fill());y.globalAlpha=1,q.length?requestAnimationFrame(e):Z=!1}};requestAnimationFrame(e)}function Je(e,r,t,o){e.beginPath();for(let i=0;i<5;i++){const s=-Math.PI/2+i*2*Math.PI/5,n=s+Math.PI/5;e.lineTo(r+Math.cos(s)*o,t+Math.sin(s)*o),e.lineTo(r+Math.cos(n)*o*.45,t+Math.sin(n)*o*.45)}e.closePath(),e.fill()}window.addEventListener("resize",()=>{if(ce(),f==="peek"){const e=ie(window.innerWidth);e!==$.doors.length&&($=j(x,e),k())}});ce();k();window.__littleStars={screen:()=>f,stickers:()=>l.stickers,colorTarget:()=>p.target.id,countTotal:()=>v.total};

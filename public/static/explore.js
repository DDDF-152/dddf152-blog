window.blogPage((signal,setInterval)=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const read=id=>JSON.parse(document.getElementById(id)?.textContent||'[]');
const store=(k,v)=>{try{localStorage.setItem('journal.'+k,JSON.stringify(v))}catch{}};
const load=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('journal.'+k))??fallback}catch{return fallback}};
const el=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;return item};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!document.querySelector('script[data-online]')){
const menu=$('#explore');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false},{signal});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false},{signal});
}
const clock=$('#clock');
if(clock){
  const tick=()=>clock.textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false});
  tick();setInterval(tick,1000);
}
all('[data-copy],[data-share]').forEach(b=>b.onclick=async()=>{
  const original=b.textContent,word=b.dataset.copy||location.href.split('#')[0];
  try{await navigator.clipboard.writeText(word);b.textContent='已复制';setTimeout(()=>b.textContent=original,1600)}
  catch{prompt('请复制',word)}
});
const lab=$('#memory');
if(lab?.closest('.lab-stage')){
  const items=all('#memory a'),modes=all('[data-mode]');
  // High-clarity Graphic Realism optical ink pigments: [name, mid, deep, glow, textAccent, strap, latch]
  const motifs=[
    ['潮汐','#007acc','#003785','#64dcff','#006bb8','#f2c528','#e6396e'],
    ['星夜','#0b43d6','#001b78','#73a8ff','#0038b8','#f2c528','#e6396e'],
    ['林野','#128f66','#064635','#7ef0bc','#0e7553','#ccff00','#002fa7'],
    ['回声','#cf2b72','#6a0d3b','#ff94c2','#b22060','#f2c528','#00c8ff'],
    ['思辨','#d98412','#6e3a00','#ffd36b','#ad6608','#002fa7','#e6396e'],
    ['书页','#1f58cc','#092875','#94c3ff','#1848ad','#ccff00','#e6396e'],
    ['微光','#0b9496','#044754','#7af2ea','#09787a','#f2c528','#002fa7'],
  ];
  const fmt=n=>n.toLocaleString('zh-CN');
  const stage=lab.closest('.lab-stage');
  const label=stage.querySelector('.lab-readout b'),hint=stage.querySelector('.lab-key span');
  const wire=document.createElementNS('http://www.w3.org/2000/svg','svg');
  wire.setAttribute('aria-hidden','true');wire.classList.add('lab-wire');lab.prepend(wire);
  let total=0;

  // Graphic Realism studio registration frame (perspective hairlines + 4 signature acid-lime '+' fiducials)
  function grFrame(topY=72,botY=184,leftX=24,rightX=196){
    const cross=(cx,cy)=>`<path d="M${cx-6} ${cy}h12M${cx} ${cy-6}v12"/>`;
    return `<g class="lab-gr-grid" fill="none" stroke-width=".7">
      <line x1="12" y1="172" x2="146" y2="224"/>
      <line x1="208" y1="172" x2="74" y2="224"/>
      <line x1="18" y1="196" x2="202" y2="196" stroke-dasharray="2 6"/>
    </g>
    <g class="lab-gr-cross" fill="none" stroke-width="1.35" stroke-linecap="square">
      ${cross(leftX,topY)}${cross(rightX,topY)}${cross(leftX,botY)}${cross(rightX,botY)}
    </g>`;
  }

  // Precision industrial polymer locking cap (modeled on the Graphic Realism Archive ink bottle)
  function grCap(id,strap,latch,cx=110,y=30,scale=1,style=0){
    const bodyW=style===2?40:34,rx=bodyW,ry=Math.round(bodyW*0.34);
    const botY=y+34;
    return `<g transform="translate(${cx} ${y}) scale(${scale}) translate(${-cx} ${-y})">
      <ellipse cx="${cx}" cy="${botY+5}" rx="${rx-3}" ry="${ry-1}" fill="#141b29"/>
      <path d="M${cx-rx+2} ${botY-2} V${botY+4} A${rx-2} ${ry-1} 0 0 0 ${cx+rx-2} ${botY+4} V${botY-2} Z" fill="#182133" stroke="#0c111d" stroke-width=".8"/>
      <path d="M${cx-rx} ${y+11} V${botY} A${rx} ${ry} 0 0 0 ${cx+rx} ${botY} V${y+11} Z" fill="url(#${id}capBody)" style="stroke:var(--lab-cap-edge)" stroke-width=".9"/>
      <ellipse cx="${cx}" cy="${y+11}" rx="${rx}" ry="${ry}" fill="url(#${id}capTop)" style="stroke:var(--lab-cap-edge)" stroke-width=".85"/>
      <path d="M${cx-rx+6} ${y+11} A${rx-6} ${ry-3} 0 0 1 ${cx+rx-6} ${y+11}" fill="none" stroke="#c3cedf" stroke-width=".9" opacity=".8"/>
      ${style===1
        ? `<path d="M${cx-14} ${y+2} L${cx+14} ${y+2} L${cx+16} ${y+20} L${cx-16} ${y+20} Z" fill="#232c3d"/>
           <rect x="${cx-6}" y="${y+18}" width="12" height="19" rx="2" fill="${strap}" stroke="#121824" stroke-width=".7"/>
           <path d="M${cx-4} ${y+24}h8M${cx-4} ${y+28}h8M${cx-4} ${y+32}h8" stroke="#182133" stroke-width="1" opacity=".45"/>
           <rect x="${cx-rx+7}" y="${y+20}" width="6" height="14" rx="1.5" fill="${latch}" stroke="#121824" stroke-width=".6"/>`
        : `<path d="M${cx-20} ${y+6} L${cx-8} ${y+2} L${cx+6} ${y+8} L${cx-12} ${y+16} L${cx-26} ${y+19} L${cx-26} ${botY+4} L${cx-15} ${botY+6} L${cx-15} ${y+21} Z" fill="#222b3d"/>
           <path d="M${cx-12} ${y+3} L${cx+16} ${y+14} L${cx+24} ${y+19} L${cx+24} ${botY+5} L${cx+13} ${botY+7} L${cx+13} ${y+22} L${cx-20} ${y+9} Z" fill="${strap}" stroke="#141b29" stroke-width=".75"/>
           <path d="M${cx+15} ${y+26}h6M${cx+15} ${y+30}h6M${cx+15} ${y+34}h6" stroke="#141b29" stroke-width="1.05" opacity=".42"/>
           <path d="M${cx-24} ${y+21} L${cx-17} ${y+23} V${botY+4} L${cx-24} ${botY+2} Z" fill="${latch}" stroke="#141b29" stroke-width=".65"/>`
      }
      <path d="M${cx-rx+3} ${y+14} Q${cx} ${y+23} ${cx+rx-3} ${y+14}" fill="none" stroke="#ffffff" stroke-width="1.1" opacity=".55"/>
    </g>`;
  }

  // 4 Graphic Realism heavy-glass 3D vessel builders (viewBox 0 0 220 230)
  function buildVessel(shapeType,id,rank,mid,deep,glow,strap,latch,rand){
    const bubbles=(xMin,xMax,yTop,yBot,count)=>Array.from({length:count},(_,bi)=>{
      const bx=(xMin+rand()*(xMax-xMin)).toFixed(1);
      const by=(yTop+rand()*Math.max(8,yBot-yTop)).toFixed(1);
      const br=(0.7+rand()*1.35).toFixed(1);
      const dur=(5.6+rand()*4.2).toFixed(1),del=(-rand()*5).toFixed(1);
      return `<circle class="lab-bubble" cx="${bx}" cy="${by}" r="${br}" fill="${bi%2?glow:'#ffffff'}" opacity="${(0.28+rand()*0.48).toFixed(2)}" style="--bd:${dur}s;--bdel:${del}s"/>`;
    }).join('');

    if(shapeType===0){
      // 0: Isometric Heavy-Glass Ink Cube (signature Graphic Realism cube from archive-day)
      const h=Math.round(20+rank*46);
      const topF=172-h,topS=148-h,topB=124-h;
      const outer='M110 66 L168 91 Q175 94 175 102 V164 Q175 171 168 175 L115 198 Q110 200 105 198 L52 175 Q45 171 45 164 V102 Q45 94 52 91 Z';
      return `${grFrame(72,184,24,196)}
        <ellipse class="lab-caustic-soft" cx="122" cy="197" rx="64" ry="17" fill="url(#${id}shadow)"/>
        <ellipse class="lab-caustic" cx="110" cy="192" rx="52" ry="13" fill="url(#${id}caustic)"/>
        <clipPath id="${id}clip"><path d="${outer}"/></clipPath>
        <path d="${outer}" fill="url(#${id}glassBody)"/>
        <g clip-path="url(#${id}clip)">
          <path d="M45 154 L110 182 V202 L45 174 Z" fill="url(#${id}baseL)"/>
          <path d="M110 182 L175 154 V174 L110 202 Z" fill="url(#${id}baseR)"/>
          <path d="M110 122 L175 94 L110 66 L45 94 Z" fill="url(#${id}shoulder)"/>
          <g class="lab-liq" style="--ld:${(6.4+rand()*2.4).toFixed(1)}s">
            <path d="M57 ${topS} L110 ${topF} V175 L57 151 Z" fill="url(#${id}liqL)"/>
            <path d="M110 ${topF} L163 ${topS} V151 L110 175 Z" fill="url(#${id}liqR)"/>
            <path d="M84 ${topS+12} L110 ${topF+2} L136 ${topS+12} V162 L110 173 L84 162 Z" fill="${deep}" opacity=".34"/>
            <path d="M110 ${topB} L163 ${topS} L110 ${topF} L57 ${topS} Z" fill="url(#${id}liqT)"/>
            <path d="M57 ${topS} L110 ${topF} L163 ${topS}" fill="none" stroke="${glow}" stroke-width="1.5" opacity=".88"/>
            <path d="M74 ${topS+4} L110 ${topF-1} L146 ${topS+4}" fill="none" stroke="#ffffff" stroke-width=".95" opacity=".45"/>
          </g>
          ${bubbles(66,154,topF+4,168,6+Math.round(rank*6))}
          <path d="M46 101 L56 105 V158 L46 154 Z" fill="#ffffff" opacity=".28"/>
          <path d="M164 105 L174 101 V154 L164 158 Z" fill="#ffffff" opacity=".18"/>
          <path d="M56 154 L110 178 L164 154 L110 185 Z" fill="${glow}" opacity=".32"/>
          <path d="M107 122 H113 V197 H107 Z" fill="url(#${id}ridge)"/>
        </g>
        <path d="M54 96 L110 120 L166 96" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".68"/>
        <path d="M56 164 L110 188 L164 164" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity=".52"/>
        <path d="M51 106 V154" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".72"/>
        <path d="M169 108 V152" fill="none" stroke="${glow}" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>
        <path d="${outer}" fill="none" style="stroke:var(--lab-glass-edge)" stroke-width="1.35"/>
        <ellipse cx="110" cy="79" rx="28" ry="10" fill="url(#${id}neck)" style="stroke:var(--lab-glass-edge)" stroke-width="1"/>
        ${grCap(id,strap,latch,110,27,1,0)}`;
    }

    if(shapeType===1){
      // 1: Tall Octagonal Faceted Glass Column
      const h=Math.round(28+rank*66);
      const topY=174-h;
      const outer='M84 62 H136 L156 84 V178 L138 196 H82 L64 178 V84 Z';
      const ticks=Array.from({length:6},(_,i)=>`<path d="M137 ${96+i*14}h${i%2?5:9}" style="stroke:var(--lab-tick)" stroke-width=".95"/>`).join('');
      return `${grFrame(68,186,28,192)}
        <ellipse class="lab-caustic-soft" cx="120" cy="197" rx="54" ry="13" fill="url(#${id}shadow)"/>
        <ellipse class="lab-caustic" cx="110" cy="193" rx="44" ry="9" fill="url(#${id}caustic)"/>
        <clipPath id="${id}clip"><path d="${outer}"/></clipPath>
        <path d="${outer}" fill="url(#${id}glassBody)"/>
        <g clip-path="url(#${id}clip)">
          <path d="M64 176 H156 V196 H64 Z" fill="url(#${id}baseL)"/>
          <g class="lab-liq" style="--ld:${(6+rand()*2.4).toFixed(1)}s">
            <path d="M73 ${topY} L90 ${topY+6} V177 L73 171 Z" fill="url(#${id}liqL)"/>
            <path d="M90 ${topY+6} H130 V177 H90 Z" fill="url(#${id}liqM)"/>
            <path d="M130 ${topY+6} L147 ${topY} V171 L130 177 Z" fill="url(#${id}liqR)"/>
            <ellipse cx="110" cy="${topY}" rx="37" ry="8" fill="url(#${id}liqT)"/>
            <path d="M73 ${topY} Q110 ${topY+11} 147 ${topY}" fill="none" stroke="${glow}" stroke-width="1.5" opacity=".86"/>
            <path d="M84 ${topY+3} Q110 ${topY+9} 136 ${topY+3}" fill="none" stroke="#ffffff" stroke-width=".95" opacity=".46"/>
          </g>
          ${bubbles(78,142,topY+10,170,6+Math.round(rank*6))}
          <path d="M64 84 L84 62 V196 L64 178 Z" fill="#ffffff" opacity=".2"/>
          <path d="M136 62 L156 84 V178 L136 196 Z" fill="#06163a" opacity=".14"/>
          <path d="M88 64 H94 V194 H88 Z" fill="url(#${id}ridge)"/>
          <path d="M74 176 H146 V183 H74 Z" fill="${glow}" opacity=".28"/>
        </g>
        <path d="M71 88 V172" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".76"/>
        <path d="M89 82 V178" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".46"/>
        <path d="M149 90 V170" fill="none" stroke="${glow}" stroke-width="1.3" stroke-linecap="round" opacity=".46"/>
        ${ticks}
        <path d="${outer}" fill="none" style="stroke:var(--lab-glass-edge)" stroke-width="1.35"/>
        <rect x="84" y="54" width="52" height="10" rx="3" fill="url(#${id}neck)" style="stroke:var(--lab-glass-edge)" stroke-width="1"/>
        ${grCap(id,strap,latch,110,19,0.94,1)}`;
    }

    if(shapeType===2){
      // 2: Wide Architectural Reagent Inkwell Block
      const h=Math.round(18+rank*42);
      const topF=174-h,topS=154-h,topB=134-h;
      const outer='M110 80 L177 104 Q184 107 184 114 V166 Q184 173 177 176 L115 198 Q110 200 105 198 L43 176 Q36 173 36 166 V114 Q36 107 43 104 Z';
      return `${grFrame(82,186,20,200)}
        <ellipse class="lab-caustic-soft" cx="122" cy="197" rx="70" ry="17" fill="url(#${id}shadow)"/>
        <ellipse class="lab-caustic" cx="110" cy="193" rx="58" ry="13" fill="url(#${id}caustic)"/>
        <clipPath id="${id}clip"><path d="${outer}"/></clipPath>
        <path d="${outer}" fill="url(#${id}glassBody)"/>
        <g clip-path="url(#${id}clip)">
          <path d="M36 158 L110 184 V202 L36 176 Z" fill="url(#${id}baseL)"/>
          <path d="M110 184 L184 158 V176 L110 202 Z" fill="url(#${id}baseR)"/>
          <path d="M110 128 L184 104 L110 80 L36 104 Z" fill="url(#${id}shoulder)"/>
          <g class="lab-liq" style="--ld:${(6.8+rand()*2.5).toFixed(1)}s">
            <path d="M48 ${topS} L110 ${topF} V177 L48 155 Z" fill="url(#${id}liqL)"/>
            <path d="M110 ${topF} L172 ${topS} V155 L110 177 Z" fill="url(#${id}liqR)"/>
            <path d="M110 ${topB} L172 ${topS} L110 ${topF} L48 ${topS} Z" fill="url(#${id}liqT)"/>
            <path d="M48 ${topS} L110 ${topF} L172 ${topS}" fill="none" stroke="${glow}" stroke-width="1.5" opacity=".88"/>
            <path d="M68 ${topS+4} L110 ${topF-1} L152 ${topS+4}" fill="none" stroke="#ffffff" stroke-width=".95" opacity=".45"/>
          </g>
          ${bubbles(58,162,topF+3,170,6+Math.round(rank*6))}
          <path d="M37 112 L47 116 V160 L37 156 Z" fill="#ffffff" opacity=".28"/>
          <path d="M173 116 L183 112 V156 L173 160 Z" fill="#ffffff" opacity=".18"/>
          <path d="M48 158 L110 180 L172 158 L110 187 Z" fill="${glow}" opacity=".32"/>
          <path d="M107 128 H113 V198 H107 Z" fill="url(#${id}ridge)"/>
        </g>
        <path d="M46 108 L110 130 L174 108" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".68"/>
        <path d="M48 168 L110 190 L172 168" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity=".52"/>
        <path d="M43 118 V158" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
        <path d="${outer}" fill="none" style="stroke:var(--lab-glass-edge)" stroke-width="1.35"/>
        <ellipse cx="110" cy="91" rx="31" ry="10" fill="url(#${id}neck)" style="stroke:var(--lab-glass-edge)" stroke-width="1"/>
        ${grCap(id,strap,latch,110,39,1.02,2)}`;
    }

    // 3: Chamfered Monolith Specimen Vessel
    const h=Math.round(26+rank*62);
    const topY=174-h;
    const outer='M82 64 H138 L162 90 V176 Q162 194 144 194 H76 Q58 194 58 176 V90 Z';
    const ticks=Array.from({length:6},(_,i)=>`<path d="M144 ${98+i*14}h${i%2?5:9}" style="stroke:var(--lab-tick)" stroke-width=".95"/>`).join('');
    return `${grFrame(70,186,26,194)}
      <ellipse class="lab-caustic-soft" cx="120" cy="197" rx="58" ry="13" fill="url(#${id}shadow)"/>
      <ellipse class="lab-caustic" cx="110" cy="193" rx="48" ry="9" fill="url(#${id}caustic)"/>
      <clipPath id="${id}clip"><path d="${outer}"/></clipPath>
      <path d="${outer}" fill="url(#${id}glassBody)"/>
      <g clip-path="url(#${id}clip)">
        <path d="M58 176 H162 V196 H58 Z" fill="url(#${id}baseL)"/>
        <g class="lab-liq" style="--ld:${(6.2+rand()*2.6).toFixed(1)}s">
          <path d="M68 ${topY} H152 V176 Q152 181 144 181 H76 Q68 181 68 176 Z" fill="url(#${id}liqM)"/>
          <path d="M68 ${topY} H96 V181 H76 Q68 181 68 176 Z" fill="url(#${id}liqL)" opacity=".72"/>
          <path d="M126 ${topY} H152 V176 Q152 181 144 181 H126 Z" fill="${deep}" opacity=".36"/>
          <ellipse cx="110" cy="${topY}" rx="42" ry="8.5" fill="url(#${id}liqT)"/>
          <path d="M68 ${topY} Q110 ${topY+11} 152 ${topY}" fill="none" stroke="${glow}" stroke-width="1.5" opacity=".88"/>
          <path d="M82 ${topY+3} Q110 ${topY+9} 138 ${topY+3}" fill="none" stroke="#ffffff" stroke-width=".95" opacity=".46"/>
        </g>
        ${bubbles(74,146,topY+10,172,6+Math.round(rank*6))}
        <path d="M58 90 L70 94 V178 L58 174 Z" fill="#ffffff" opacity=".28"/>
        <path d="M150 94 L162 90 V174 L150 178 Z" fill="#ffffff" opacity=".16"/>
        <path d="M72 178 H148 V184 H72 Z" fill="${glow}" opacity=".32"/>
      </g>
      <path d="M66 94 V172" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity=".76"/>
      <path d="M74 88 L88 70" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".62"/>
      <path d="M154 96 V170" fill="none" stroke="${glow}" stroke-width="1.35" stroke-linecap="round" opacity=".46"/>
      ${ticks}
      <path d="${outer}" fill="none" style="stroke:var(--lab-glass-edge)" stroke-width="1.35"/>
      <rect x="82" y="56" width="56" height="10" rx="3" fill="url(#${id}neck)" style="stroke:var(--lab-glass-edge)" stroke-width="1"/>
      ${grCap(id,strap,latch,110,21,0.96,0)}`;
  }

  const graphics=items.map((node,index)=>{
    const words=Number(node.dataset.words)||0,seed=Number(node.dataset.seed)||index+1;
    total+=words;
    const motifIndex=node.dataset.motif!==undefined&&motifs[node.dataset.motif]?Number(node.dataset.motif):Math.abs(seed)%motifs.length;
    const [name,mid,deep,glow,accent,strap,latch]=motifs[motifIndex];
    const id='df'+index,rank=Math.min(1,Math.log1p(words/160)/3.8);
    const shapeType=Math.abs(seed+index)%4;
    const starScale=0.72+rank*0.62;
    let x=seed||index+1;
    const rand=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);

    const bottle=buildVessel(shapeType,id,rank,mid,deep,glow,strap,latch,rand);

    // Natural telescopic star field & diffraction spikes
    const dust=Array.from({length:16},()=>{
      const sx=(18+rand()*184).toFixed(1),sy=(18+rand()*184).toFixed(1);
      const sr=(0.35+rand()*0.95).toFixed(2),sop=(0.18+rand()*0.58).toFixed(2);
      return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${rand()>.65?glow:'#eef6ff'}" opacity="${sop}"/>`;
    }).join('');

    const orbitCount=1+Math.floor(rank*2.6);
    const orbits=Array.from({length:orbitCount},(_,i)=>{
      const a=Math.round((seed%95)+i*52-35),rx=46+i*15,ry=14+i*6;
      const moonAngle=rand()*Math.PI*2;
      const mx=(110+Math.cos(moonAngle)*rx).toFixed(1),my=(115+Math.sin(moonAngle)*ry).toFixed(1);
      return `<g transform="rotate(${a} 110 115)">
        <ellipse cx="110" cy="115" rx="${rx}" ry="${ry}" fill="none" stroke="${glow}" stroke-width=".75" opacity="${(0.36-i*0.07).toFixed(2)}"/>
        <circle cx="${mx}" cy="${my}" r="${(1.5+i*0.35).toFixed(1)}" fill="#ffffff" opacity=".88"/>
        <circle cx="${mx}" cy="${my}" r="${(4.5+i).toFixed(1)}" fill="${glow}" opacity=".22"/>
      </g>`;
    }).join('');

    const spikeH=(56*starScale).toFixed(1),spikeW=(46*starScale).toFixed(1),diag=(25*starScale).toFixed(1);
    const coreR=(5.5+rank*5).toFixed(1);
    const star=`
      ${dust}
      <circle cx="110" cy="115" r="${(38+rank*34).toFixed(1)}" fill="url(#${id}nebula)"/>
      <circle cx="110" cy="115" r="80" fill="none" stroke="${glow}" stroke-width=".6" stroke-dasharray="2 7" opacity=".2"/>
      ${orbits}
      <g class="lab-star-core" style="--td:${(4.4+rand()*2.8).toFixed(1)}s;--tdel:${(-rand()*5).toFixed(1)}s">
        <line x1="110" y1="${115-Number(spikeH)}" x2="110" y2="${115+Number(spikeH)}" stroke="url(#${id}spikeV)" stroke-width="1.35" stroke-linecap="round"/>
        <line x1="${110-Number(spikeW)}" y1="115" x2="${110+Number(spikeW)}" y2="115" stroke="url(#${id}spikeH)" stroke-width="1.25" stroke-linecap="round"/>
        <g opacity=".45" transform="rotate(45 110 115)">
          <line x1="110" y1="${115-Number(diag)}" x2="110" y2="${115+Number(diag)}" stroke="url(#${id}spikeV)" stroke-width=".85"/>
          <line x1="${110-Number(diag)}" y1="115" x2="${110+Number(diag)}" y2="115" stroke="url(#${id}spikeH)" stroke-width=".85"/>
        </g>
        <circle cx="110" cy="115" r="${(Number(coreR)*2.3).toFixed(1)}" fill="url(#${id}halo)"/>
        <circle cx="110" cy="115" r="${coreR}" fill="#ffffff"/>
      </g>`;

    node.style.setProperty('--signal',glow);
    node.style.setProperty('--signal-mid',mid);
    node.style.setProperty('--signal-ink',accent);
    node.style.setProperty('--drift-y',((index%2?-1:1)*(10+Math.round(rand()*20)))+'px');
    node.style.setProperty('--drift-x',((index%3-1)*(4+Math.round(rand()*10)))+'px');

    const num=document.createElement('em');
    num.className='lab-idx';
    num.textContent=String(index+1).padStart(2,'0');
    node.prepend(num);

    const meta=document.createElement('small');
    meta.innerHTML=`<b class="lab-dot" aria-hidden="true"></b>${name} · ${fmt(words)} 字`;
    node.append(meta);

    const defs=`<defs>
      <linearGradient id="${id}glassBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" style="stop-color:var(--lab-glass-hi)" stop-opacity=".42"/>
        <stop offset="45%" style="stop-color:var(--lab-glass-tint)" stop-opacity=".12"/>
        <stop offset="100%" style="stop-color:var(--lab-glass-lo)" stop-opacity=".3"/>
      </linearGradient>
      <linearGradient id="${id}shoulder" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".62"/>
        <stop offset="55%" stop-color="${glow}" stop-opacity=".18"/>
        <stop offset="100%" style="stop-color:var(--lab-glass-lo)" stop-opacity=".22"/>
      </linearGradient>
      <linearGradient id="${id}neck" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#d8e8ff" stop-opacity=".68"/>
        <stop offset="42%" stop-color="#ffffff" stop-opacity=".86"/>
        <stop offset="78%" stop-color="${glow}" stop-opacity=".36"/>
        <stop offset="100%" stop-color="#8ab0e6" stop-opacity=".55"/>
      </linearGradient>
      <linearGradient id="${id}capBody" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#d8e0ed"/>
        <stop offset="28%" stop-color="#fbfdff"/>
        <stop offset="72%" stop-color="#d2dbe9"/>
        <stop offset="100%" stop-color="#9aa7bd"/>
      </linearGradient>
      <linearGradient id="${id}capTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="65%" stop-color="#e5ecf6"/>
        <stop offset="100%" stop-color="#c4cfe0"/>
      </linearGradient>
      <linearGradient id="${id}liqL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mid}" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity=".97"/>
      </linearGradient>
      <linearGradient id="${id}liqM" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mid}" stop-opacity=".9"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity=".96"/>
      </linearGradient>
      <linearGradient id="${id}liqR" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${deep}" stop-opacity=".88"/>
        <stop offset="100%" stop-color="#030c29" stop-opacity=".96"/>
      </linearGradient>
      <linearGradient id="${id}liqT" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".95"/>
        <stop offset="55%" stop-color="${mid}" stop-opacity=".86"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity=".9"/>
      </linearGradient>
      <linearGradient id="${id}baseL" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".56"/>
        <stop offset="55%" stop-color="${glow}" stop-opacity=".34"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity=".42"/>
      </linearGradient>
      <linearGradient id="${id}baseR" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".28"/>
        <stop offset="60%" stop-color="${mid}" stop-opacity=".26"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity=".35"/>
      </linearGradient>
      <linearGradient id="${id}ridge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="50%" stop-color="#ffffff" stop-opacity=".58"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${id}caustic">
        <stop offset="0%" stop-color="${mid}" stop-opacity=".46"/>
        <stop offset="65%" stop-color="${glow}" stop-opacity=".16"/>
        <stop offset="100%" stop-color="${mid}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}shadow">
        <stop offset="0%" style="stop-color:var(--lab-shadow)" stop-opacity=".3"/>
        <stop offset="100%" style="stop-color:var(--lab-shadow)" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}nebula">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".34"/>
        <stop offset="45%" stop-color="${mid}" stop-opacity=".14"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}halo">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
        <stop offset="38%" stop-color="${glow}" stop-opacity=".55"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}spikeV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="52%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}spikeH" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="52%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </linearGradient>
    </defs>`;
    return mode=>{node.querySelector('i').innerHTML=`<svg viewBox="0 0 220 230" aria-hidden="true">${defs}${mode==='stars'?star:bottle}</svg>`};
  });

  stage.querySelector('.lab-readout span').textContent=items.length+' 篇　/　'+fmt(total)+' 字';

  // Graphic Realism wireframe isometric cube empty state when month has no posts
  if(!items.length){
    const empty=lab.querySelector('p');
    if(empty){
      empty.className='lab-empty';
      empty.innerHTML='<svg viewBox="0 0 140 144" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.15"><path d="M70 30 L108 46 V94 L70 110 L32 94 V46 Z" stroke-dasharray="4 4"/><path d="M32 46 L70 62 L108 46 M70 62 V110" opacity=".45"/><ellipse cx="70" cy="24" rx="18" ry="6.5"/></g><g class="lab-gr-cross" fill="none" stroke-width="1.3"><path d="M16 44h8M20 40v8M116 44h8M120 40v8M16 102h8M20 98v8M116 102h8M120 98v8"/></g></svg><span>本月尚未封存标本器皿，静候新篇落纸。</span>';
    }
  }

  function connect(){
    if(!lab.classList.contains('stars'))return;
    const rect=lab.getBoundingClientRect();
    const w=Math.max(1,rect.width),h=Math.max(1,rect.height);
    wire.setAttribute('viewBox',`0 0 ${w.toFixed(0)} ${h.toFixed(0)}`);
    const cx=w/2,cy=h/2,rad=Math.min(w,h)*0.42;
    const chart=`<g class="lab-astrolabe">
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(rad*1.52).toFixed(1)}" stroke-dasharray="2 8"/>
      <line x1="0" y1="${cy.toFixed(1)}" x2="${w.toFixed(1)}" y2="${cy.toFixed(1)}"/>
      <line x1="${cx.toFixed(1)}" y1="0" x2="${cx.toFixed(1)}" y2="${h.toFixed(1)}"/>
    </g>`;
    const points=items.map(a=>{
      const box=a.querySelector('i').getBoundingClientRect();
      return [box.x-rect.x+box.width/2,box.y-rect.y+box.height/2];
    });
    const arcs=points.slice(1).map(([x,y],i)=>{
      const [px,py]=points[i];
      const mx=(px+x)/2,my=(py+y)/2;
      const dx=x-px,dy=y-py,dist=Math.hypot(dx,dy)||1;
      // Gentle natural astrometric bow proportional to segment length
      const bow=Math.min(34,dist*0.14)*(i%2?-1:1);
      const qx=mx-(dy/dist)*bow,qy=my+(dx/dist)*bow;
      return `<path class="lab-constellation" d="M${px.toFixed(1)} ${py.toFixed(1)} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}"/>`;
    }).join('');
    const nodes=points.map(([x,y])=>`<circle class="lab-node" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2"/>`).join('');
    wire.innerHTML=chart+arcs+nodes;
  }

  function render(mode){
    lab.className=mode;
    const stars=mode==='stars';
    label.textContent=stars?'02 // STAR MAP':'01 // VESSELS';
    hint.textContent=stars?'篇幅越长，星芒越澄澈，轨道越繁复；星色随文中意象而生。':'液面随篇幅缓缓上升，色泽取自文中的意象气韵。';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    graphics.forEach(draw=>draw(mode));
    requestAnimationFrame(connect);
  }
  modes.forEach(btn=>btn.onclick=()=>{if(btn.dataset.mode!==lab.className)render(btn.dataset.mode)});
  render('bottles');
  const observer=new ResizeObserver(connect);observer.observe(lab);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
const lookup=$('#songinfo');
if(lookup)lookup.onclick=async()=>{
  const data=new FormData();
  data.set('id',$('#id_song_id').value);data.set('csrfmiddlewaretoken',lookup.form.elements.csrfmiddlewaretoken.value);
  try{
    const song=await (await fetch('/studio/song/',{method:'POST',body:data})).json();
    if(song.error)return alert(song.error);
    $('#id_title').value=song.title;$('#id_description').value=song.artist;$('#id_image_url').value=song.cover;
  }catch{alert('无法连接，请手动填写。')}
};
const toc=$('#toc');
if(toc){
  all('article .prose :is(h1,h2,h3,h4)').forEach((heading,i)=>{
    heading.id='section-'+i;
    const a=el('a',heading.textContent);a.href='#'+heading.id;
    a.style.marginLeft=Math.max(0,Number(heading.tagName[1])-2)+'em';
    toc.append(a);toc.hidden=false;
  });
  let frame=0;
  const bar=$('.progress'),prose=$('article .prose');
  bar.style.cssText='width:100%;transform-origin:left';
  const progress=()=>{
    frame=0;
    const article=prose.getBoundingClientRect();
    bar.style.transform='scaleX('+Math.min(1,Math.max(0,(innerHeight-article.top)/Math.max(1,article.height)))+')';
  };
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(progress)},{passive:true,signal});
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
  addEventListener('resize',progress,{signal});
  progress();
}
const lightbox=$('#lightbox');
if(lightbox){
  let selected=0;
  const photos=all('[data-photo],.prose img');
  function show(i){
    selected=(i+photos.length)%photos.length;
    const img=photos[selected];
    lightbox.querySelector('img').src=img.src;
    lightbox.querySelector('span').textContent=(selected+1)+' / '+photos.length+'　'+img.alt;
    if(!lightbox.open)lightbox.showModal();
  }
  photos.forEach((p,i)=>{p.tabIndex=0;p.onclick=()=>show(i);p.onkeydown=e=>{if(e.key==='Enter')show(i)}});
  all('[data-photo-step]').forEach(b=>b.onclick=()=>show(selected+Number(b.dataset.photoStep)));
  lightbox.onkeydown=e=>{if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1)};
}
const hero=$('.hero');
if(hero){
  const wallpapers=read('backgrounds');
  let index=0;
  const swap=()=>{
    for(const key of ['day','night']){
      const files=wallpapers[key]||[];
      if(files.length)hero.style.setProperty('--'+key,'url('+JSON.stringify(files[index%files.length])+')');
    }
    index++;
  };
  swap();
  const delay=Number($('#sky').dataset.interval);
  if(!reduced && delay && Object.values(wallpapers).some(files=>files.length>1))setInterval(swap,Math.max(delay,4)*1000);
  const lines=read('announcements').filter(Boolean);
  if(lines.length&&!reduced){
    let n=0;
    const add=()=>{
      if(document.hidden)return;
      const item=el('span',lines[n++%lines.length]);item.style.top=(10+Math.random()*68)+'%';
      $('#sky').append(item);setTimeout(()=>item.remove(),17000);
    };
    add();setInterval(add,5000);
  }
}
all('.reel').forEach(box=>{
  let n=0;
  const slides=Array.from(box.querySelectorAll('.slide'));
  const step=dir=>{
    box.dataset.rotated='';
    slides[n].hidden=true;n=(n+dir+slides.length)%slides.length;slides[n].hidden=false;
  };
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
  const wait=Number(box.dataset.rotate);
  if(!reduced&&wait&&slides.length>1)setInterval(()=>{if(!box.matches(':hover,:focus-within'))step(1)},Math.max(wait,4)*1000);
});

$('#open-contacts')?.addEventListener('click',()=>$('#contact-dialog').showModal());
all('.deck').forEach(deck=>{
  const sheets=Array.from(deck.querySelectorAll('.sheet'));
  const dots=Array.from(deck.querySelectorAll('.pager button'));
  if(!dots.length)return;
  let current=0;
  function select(i){
    deck.dataset.rotated='';
    sheets[current].hidden=true;
    dots[current].setAttribute('aria-pressed','false');
    current=(i+sheets.length)%sheets.length;
    sheets[current].hidden=false;
    dots[current].setAttribute('aria-pressed','true');
  }
  dots.forEach((b,i)=>b.onclick=()=>select(i));
  if(!reduced && sheets.length>1 && Number(deck.dataset.rotate))setInterval(()=>{
    if(!document.hidden && !deck.matches(':hover,:focus-within'))select(current+1);
  },1000*Math.max(4,Number(deck.dataset.rotate)));
});

const pet=$('#companion');
if(!pet)return;
const tools=$('#toolbox'),bubble=$('#bubble');
pet.style.width=pet.style.height=pet.dataset.size+'px';
const position=(x,y)=>{
  pet.style.left=Math.max(0,Math.min(innerWidth-pet.offsetWidth,x))+'px';
  pet.style.top=Math.max(0,Math.min(innerHeight-pet.offsetHeight,y))+'px';
};
const restore=()=>{const coords=load('pet',null);if(coords)position(...coords)};
restore();addEventListener('resize',restore,{signal});
let origin,moved=false;
pet.onpointerdown=e=>{
  origin=[e.clientX,e.clientY,pet.offsetLeft,pet.offsetTop];moved=false;pet.setPointerCapture(e.pointerId);
};
pet.onpointermove=e=>{
  if(!origin)return;
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
  if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
  if(moved)position(origin[2]+dx,origin[3]+dy);
};
pet.onpointerup=()=>{if(moved)store('pet',[pet.offsetLeft,pet.offsetTop]);origin=null};
pet.onpointercancel=()=>origin=null;
pet.onclick=e=>{if(moved&&e.detail){moved=false;return}tools.showModal()};
$('#hide-pet').onclick=()=>{tools.close();pet.hidden=true;bubble.hidden=true};
const phrases=read('pet-lines').filter(Boolean);
let seq=0;
function talk(){return phrases[seq++%phrases.length]||'今天想看什么？'}
if($('#feed')){
  $('#feed').onclick=()=>$('#pet-text').textContent='谢谢你！我会安静陪你读完这一页。';
  $('#pet-chat').onclick=()=>$('#pet-text').textContent=talk();
  $('#random').onclick=()=>window.blogRandom?window.blogRandom():location.assign('/random/');
  const interval=Number(pet.dataset.interval);
  if(interval>0)setInterval(()=>{
    if(tools.open||document.hidden||pet.hidden)return;
    bubble.textContent=talk();bubble.hidden=false;setTimeout(()=>bubble.hidden=true,4500);
  },Math.max(10,interval)*1000);
}
const chat=$('#chat');
if(chat)chat.onsubmit=async e=>{
  e.preventDefault();$('#pet-text').textContent='正在等回复……';
  try{
    const answer=await (await fetch('/api/pet/',{method:'POST',body:new FormData(chat)})).json();
    $('#pet-text').textContent=answer.error||answer.answer;
    if(answer.answer)chat.elements.text.value='';
  }catch{$('#pet-text').textContent='连接失败，请稍后再试。'}
};
if($('#todo')){
  const tasks=load('tasks',[]);
  function list(){
    store('tasks',tasks);$('#tasks').replaceChildren();
    tasks.forEach((task,i)=>{
      const label=el('label',''),cb=el('input',''),remove=el('button','移除'),row=el('div','');
      row.className='actions';cb.type='checkbox';cb.checked=task.done;
      cb.onchange=()=>{task.done=cb.checked;store('tasks',tasks)};
      remove.onclick=()=>{tasks.splice(i,1);list()};
      label.append(cb,el('span',task.text));row.append(label,remove);$('#tasks').append(row);
    });
  }
  $('#todo').onsubmit=e=>{
    e.preventDefault();const field=e.target.querySelector('input');
    if(field.value.trim())tasks.push({text:field.value.trim(),done:false});
    field.value='';list();
  };list();
}
const calc=$('#calc'),display=calc.querySelector('output');
let value='0',op='',acc=0,reset=true;
for(const key of ['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','=']){
  const btn=el('button',key);
  btn.onclick=()=>{
    if(key==='C'){acc=0;value='0';op='';reset=true}
    else if(/[0-9.]/.test(key)){
      if(reset)value='0';reset=false;
      if(key==='.'&&!value.includes('.'))value+='.';
      else if(key!=='.'&&value.length<16)value=value==='0'?key:value+key;
    }else if(key==='⌫')value=value.slice(0,-1)||'0';
    else if(key==='±')value=String(-Number(value));
    else if(key==='%')value=String(Number(value)/100);
    else{
      const n=Number(value);
      if(op&&!reset)acc={'+':acc+n,'−':acc-n,'×':acc*n,'÷':acc/n}[op];
      else acc=n;
      value=Number.isFinite(acc)?String(+acc.toPrecision(12)):'错误';
      op=key==='='?'':key;reset=true;
    }
    display.textContent=value;
  };
  calc.append(btn);
}
if(pet.dataset.effects==='1'&&!reduced){
  document.addEventListener('click',e=>{
    const star=el('span','✧');star.className='spark';star.style.left=e.clientX+'px';star.style.top=e.clientY+'px';
    document.body.append(star);setTimeout(()=>star.remove(),700);
  },{signal});
}
});

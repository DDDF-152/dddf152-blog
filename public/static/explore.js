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
  // Curated mineral & botanical ink pigments: [name, mid, deep, glow, textAccent]
  const motifs=[
    ['潮汐','#2d9dc2','#0b4b75','#8ee6f7','#187ea6'],
    ['星夜','#5f70dc','#1c2a75','#bac3ff','#4b5fd1'],
    ['林野','#469e7c','#1a5543','#a7e6c7','#2c7f61'],
    ['回声','#c46a8f','#752e4f','#f4bfd6','#a64972'],
    ['思辨','#cf913a','#7d4b14','#f5d593','#a86c1c'],
    ['书页','#5182c7','#1f4482','#b5d3fa','#3062ad'],
    ['微光','#3eae9f','#155c58','#9bf0e1','#24857a'],
  ];
  const fmt=n=>n.toLocaleString('zh-CN');
  const stage=lab.closest('.lab-stage');
  const label=stage.querySelector('.lab-readout b'),hint=stage.querySelector('.lab-key span');
  const wire=document.createElementNS('http://www.w3.org/2000/svg','svg');
  wire.setAttribute('aria-hidden','true');wire.classList.add('lab-wire');lab.prepend(wire);
  let total=0;

  // 4 hand-blown apothecary / laboratory glass silhouettes (viewBox 0 0 200 220)
  const vesselShapes=[
    // 0: Classic Apothecary Ink Bottle
    {
      path:'M85 44 V59 C85 73 56 75 56 97 V173 Q56 188 71 188 H129 Q144 188 144 173 V97 C144 75 115 73 115 59 V44 Z',
      lip:'M81 42 Q100 39 119 42 Q121 46 118 48 Q100 46 82 48 Q79 46 81 42 Z',
      stopper:'M88 26 Q100 23 112 26 L110 43 Q100 41 90 43 Z',
      glint:'M66 96 C66 84 82 78 88 64 V50 M65 104 V168',
      rim:'M135 100 V166',
      baseY:188,minY:88,maxY:174,shadowRx:48,ticksX:131,cork:true,
    },
    // 1: Round Florence Alchemy Vial
    {
      path:'M89 38 V72 C89 83 50 93 50 135 C50 169 70 188 100 188 C130 188 150 169 150 135 C150 93 111 83 111 72 V38 Z',
      lip:'M84 36 Q100 33 116 36 Q118 40 115 42 Q100 40 85 42 Q82 40 84 36 Z',
      stopper:'M91 21 Q100 18 109 21 L107 37 Q100 35 93 37 Z',
      glint:'M63 116 C59 132 61 154 74 170 M93 45 V72',
      rim:'M138 118 C142 134 140 154 128 168',
      baseY:188,minY:96,maxY:174,shadowRx:42,ticksX:134,cork:true,
    },
    // 2: Tall Museum Reagent Cylinder
    {
      path:'M81 44 V56 C81 67 61 68 61 84 V174 Q61 188 74 188 H126 Q139 188 139 174 V84 C139 68 119 67 119 56 V44 Z',
      lip:'M77 42 Q100 39 123 42 Q125 46 122 48 Q100 46 78 48 Q75 46 77 42 Z',
      stopper:'M83 25 Q100 22 117 25 L116 43 Q100 41 84 43 Z',
      glint:'M70 86 V170 M86 50 V60',
      rim:'M131 88 V168',
      baseY:188,minY:82,maxY:174,shadowRx:44,ticksX:128,cork:false,
    },
    // 3: Organic Teardrop Decanter
    {
      path:'M88 40 V62 C88 83 53 102 53 145 C53 175 69 188 100 188 C131 188 147 175 147 145 C147 102 112 83 112 62 V40 Z',
      lip:'M83 38 Q100 35 117 38 Q119 42 116 44 Q100 42 84 44 Q81 42 83 38 Z',
      stopper:'M90 23 Q100 20 110 23 L108 39 Q100 37 92 39 Z',
      glint:'M66 126 C62 146 65 164 78 175 M92 48 V66',
      rim:'M135 126 C139 144 136 162 124 173',
      baseY:188,minY:94,maxY:174,shadowRx:46,ticksX:133,cork:true,
    },
  ];

  const graphics=items.map((node,index)=>{
    const words=Number(node.dataset.words)||0,seed=Number(node.dataset.seed)||index+1;
    total+=words;
    const motifIndex=node.dataset.motif!==undefined&&motifs[node.dataset.motif]?Number(node.dataset.motif):Math.abs(seed)%motifs.length;
    const [name,mid,deep,glow,accent]=motifs[motifIndex];
    const id='df'+index,rank=Math.min(1,Math.log1p(words/160)/3.8);
    const shape=vesselShapes[Math.abs(seed+index)%vesselShapes.length];
    const level=Math.round(shape.maxY-rank*(shape.maxY-shape.minY));
    const starScale=0.72+rank*0.62;
    let x=seed||index+1;
    const rand=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);

    // Suspended liquid micro-bubbles (strictly inside liquid below surface)
    const bubbleCount=5+Math.round(rank*9);
    const bubbles=Array.from({length:bubbleCount},(_,bi)=>{
      const bx=68+rand()*64;
      const by=Math.min(shape.baseY-8,level+8+rand()*Math.max(12,shape.baseY-level-16));
      const br=(0.7+rand()*1.45).toFixed(1);
      const op=(0.22+rand()*0.46).toFixed(2);
      const dur=(5.5+rand()*4.5).toFixed(1);
      const del=(-rand()*6).toFixed(1);
      return `<circle class="lab-bubble" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${br}" fill="${bi%3?glow:'#ffffff'}" opacity="${op}" style="--bd:${dur}s;--bdel:${del}s"/>`;
    }).join('');

    // Ultra-delicate graduation hairlines along right glass wall
    const ticks=Array.from({length:6},(_,i)=>{
      const ty=96+i*14;
      const len=i%2?5:9;
      return `<path d="M${shape.ticksX-len} ${ty}h${len}" style="stroke:var(--lab-tick)" stroke-width=".9" stroke-linecap="round"/>`;
    }).join('');

    const bottle=`
      <line x1="16" y1="196" x2="184" y2="196" stroke="url(#${id}shelf)" stroke-width="1"/>
      <ellipse class="lab-caustic-soft" cx="100" cy="195" rx="${shape.shadowRx+14}" ry="8" fill="url(#${id}shadow)"/>
      <ellipse class="lab-caustic" cx="100" cy="193" rx="${shape.shadowRx-2}" ry="5.5" fill="url(#${id}caustic)"/>
      <clipPath id="${id}clip"><path d="${shape.path}"/></clipPath>
      <path d="${shape.path}" fill="url(#${id}wall)"/>
      <g clip-path="url(#${id}clip)">
        <g class="lab-liq-back" style="--ld:${(7+rand()*3).toFixed(1)}s">
          <path d="M22 ${level+3} Q62 ${level-4} 100 ${level+2} T178 ${level+3} V196 H22 Z" fill="${deep}" opacity=".34"/>
        </g>
        <g class="lab-liq" style="--ld:${(5.8+rand()*2.8).toFixed(1)}s">
          <path d="M22 ${level} Q62 ${level+5} 100 ${level} T178 ${level} V196 H22 Z" fill="url(#${id}ink)"/>
          <path d="M22 ${level} Q62 ${level+5} 100 ${level} T178 ${level}" fill="none" stroke="${glow}" stroke-width="1.5" opacity=".78"/>
          <path d="M58 ${level+2} Q100 ${level+5} 142 ${level+2}" fill="none" stroke="#ffffff" stroke-width="1" opacity=".38"/>
        </g>
        ${bubbles}
        <path d="M50 179 Q100 189 150 179 V192 H50 Z" fill="url(#${id}base)"/>
        <path d="${shape.path}" fill="url(#${id}glass)"/>
      </g>
      <path d="${shape.glint}" fill="none" stroke="url(#${id}sheen)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="${shape.rim}" fill="none" stroke="#ffffff" stroke-width="1.15" stroke-linecap="round" opacity=".32"/>
      ${ticks}
      <path d="${shape.path}" fill="none" style="stroke:var(--lab-glass-edge)" stroke-width="1.35"/>
      <path d="${shape.stopper}" fill="url(#${id}${shape.cork?'cork':'cap'})" style="stroke:var(--lab-cap-edge)" stroke-width=".9"/>
      <path d="${shape.lip}" fill="url(#${id}lip)" style="stroke:var(--lab-glass-edge)" stroke-width="1"/>`;

    // Natural telescopic star field & diffraction spikes
    const dust=Array.from({length:16},()=>{
      const sx=(18+rand()*164).toFixed(1),sy=(18+rand()*172).toFixed(1);
      const sr=(0.35+rand()*0.95).toFixed(2),sop=(0.18+rand()*0.58).toFixed(2);
      return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${rand()>.65?glow:'#eef6ff'}" opacity="${sop}"/>`;
    }).join('');

    const orbitCount=1+Math.floor(rank*2.6);
    const orbits=Array.from({length:orbitCount},(_,i)=>{
      const a=Math.round((seed%95)+i*52-35),rx=44+i*14,ry=13+i*6;
      const moonAngle=rand()*Math.PI*2;
      const mx=(100+Math.cos(moonAngle)*rx).toFixed(1),my=(105+Math.sin(moonAngle)*ry).toFixed(1);
      return `<g transform="rotate(${a} 100 105)">
        <ellipse cx="100" cy="105" rx="${rx}" ry="${ry}" fill="none" stroke="${glow}" stroke-width=".75" opacity="${(0.36-i*0.07).toFixed(2)}"/>
        <circle cx="${mx}" cy="${my}" r="${(1.5+i*0.35).toFixed(1)}" fill="#ffffff" opacity=".88"/>
        <circle cx="${mx}" cy="${my}" r="${(4.5+i).toFixed(1)}" fill="${glow}" opacity=".22"/>
      </g>`;
    }).join('');

    const spikeH=(54*starScale).toFixed(1),spikeW=(44*starScale).toFixed(1),diag=(24*starScale).toFixed(1);
    const coreR=(5.5+rank*5).toFixed(1);
    const star=`
      ${dust}
      <circle cx="100" cy="105" r="${(36+rank*34).toFixed(1)}" fill="url(#${id}nebula)"/>
      <circle cx="100" cy="105" r="76" fill="none" stroke="${glow}" stroke-width=".6" stroke-dasharray="2 7" opacity=".2"/>
      ${orbits}
      <g class="lab-star-core" style="--td:${(4.4+rand()*2.8).toFixed(1)}s;--tdel:${(-rand()*5).toFixed(1)}s">
        <line x1="100" y1="${105-Number(spikeH)}" x2="100" y2="${105+Number(spikeH)}" stroke="url(#${id}spikeV)" stroke-width="1.35" stroke-linecap="round"/>
        <line x1="${100-Number(spikeW)}" y1="105" x2="${100+Number(spikeW)}" y2="105" stroke="url(#${id}spikeH)" stroke-width="1.25" stroke-linecap="round"/>
        <g opacity=".45" transform="rotate(45 100 105)">
          <line x1="100" y1="${105-Number(diag)}" x2="100" y2="${105+Number(diag)}" stroke="url(#${id}spikeV)" stroke-width=".85"/>
          <line x1="${100-Number(diag)}" y1="105" x2="${100+Number(diag)}" y2="105" stroke="url(#${id}spikeH)" stroke-width=".85"/>
        </g>
        <circle cx="100" cy="105" r="${(Number(coreR)*2.3).toFixed(1)}" fill="url(#${id}halo)"/>
        <circle cx="100" cy="105" r="${coreR}" fill="#ffffff"/>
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
      <linearGradient id="${id}shelf" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" style="stop-color:var(--lab-shelf)" stop-opacity="0"/>
        <stop offset="26%" style="stop-color:var(--lab-shelf)" stop-opacity="1"/>
        <stop offset="74%" style="stop-color:var(--lab-shelf)" stop-opacity="1"/>
        <stop offset="100%" style="stop-color:var(--lab-shelf)" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}wall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" style="stop-color:var(--lab-glass-tint)" stop-opacity=".28"/>
        <stop offset="22%" style="stop-color:var(--lab-glass-tint)" stop-opacity=".06"/>
        <stop offset="76%" style="stop-color:var(--lab-glass-tint)" stop-opacity=".04"/>
        <stop offset="100%" style="stop-color:var(--lab-glass-tint)" stop-opacity=".24"/>
      </linearGradient>
      <linearGradient id="${id}glass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".36"/>
        <stop offset="18%" stop-color="#ffffff" stop-opacity=".04"/>
        <stop offset="82%" stop-color="#041232" stop-opacity=".06"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity=".26"/>
      </linearGradient>
      <linearGradient id="${id}sheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".68"/>
        <stop offset="75%" stop-color="#ffffff" stop-opacity=".22"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}lip" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#dcebff" stop-opacity=".55"/>
        <stop offset="45%" stop-color="#ffffff" stop-opacity=".75"/>
        <stop offset="100%" stop-color="#9cb9e6" stop-opacity=".42"/>
      </linearGradient>
      <linearGradient id="${id}cork" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#8c6848"/>
        <stop offset="35%" stop-color="#c9a57e"/>
        <stop offset="75%" stop-color="#9e7855"/>
        <stop offset="100%" stop-color="#6e4e35"/>
      </linearGradient>
      <linearGradient id="${id}cap" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#172442"/>
        <stop offset="36%" stop-color="#455d90"/>
        <stop offset="78%" stop-color="#1d2c4f"/>
        <stop offset="100%" stop-color="#0d1730"/>
      </linearGradient>
      <linearGradient id="${id}ink" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".86"/>
        <stop offset="28%" stop-color="${mid}" stop-opacity=".88"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity=".95"/>
      </linearGradient>
      <linearGradient id="${id}base" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".28"/>
        <stop offset="55%" stop-color="${deep}" stop-opacity=".22"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity=".35"/>
      </linearGradient>
      <radialGradient id="${id}caustic">
        <stop offset="0%" stop-color="${mid}" stop-opacity=".52"/>
        <stop offset="65%" stop-color="${glow}" stop-opacity=".18"/>
        <stop offset="100%" stop-color="${mid}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}shadow">
        <stop offset="0%" style="stop-color:var(--lab-shadow)" stop-opacity=".32"/>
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
    return mode=>{node.querySelector('i').innerHTML=`<svg viewBox="0 0 200 212" aria-hidden="true">${defs}${mode==='stars'?star:bottle}</svg>`};
  });

  stage.querySelector('.lab-readout span').textContent=items.length+' 篇　/　'+fmt(total)+' 字';

  // Graceful empty-state glass silhouette when month has no posts
  if(!items.length){
    const empty=lab.querySelector('p');
    if(empty){
      empty.className='lab-empty';
      empty.innerHTML='<svg viewBox="0 0 120 128" aria-hidden="true"><path d="M51 24 V34 C51 42 33 44 33 58 V104 Q33 114 43 114 H77 Q87 114 87 104 V58 C87 44 69 42 69 34 V24 Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 4"/><path d="M48 22 Q60 20 72 22" fill="none" stroke="currentColor" stroke-width="1.2"/><ellipse cx="60" cy="119" rx="28" ry="3.5" fill="currentColor" opacity=".12"/></svg><span>本月尚未封存器皿，静候新篇落纸。</span>';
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

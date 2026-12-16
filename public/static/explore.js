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
const collection=$('.channel .tiles, .channel .masonry, .channel .flow');
const onward={
  '/read/chatter/':['还没有发布杂谈。','读一篇长文','/archive/?kind=article'],
  '/read/moment/':['还没有发布动态。','去留言板坐坐','/messages/'],
  '/read/daily/':['首期选刊尚未发布。','翻阅文章归档','/archive/'],
  '/explore/photowall/':['还没有公开的照片。','去灵境看星图','/lab/'],
  '/explore/projects/':['还没有公开的项目。','看看友链','/explore/friends/'],
  '/explore/friends/':['还没有收录友链。']
};
if(collection&&!$('.edition')&&onward[location.pathname]&&!location.search&&!collection.querySelector('.tile')){
  const [message,label,url]=onward[location.pathname];
  const text=document.createElement('p'),link=document.createElement('a');
  text.className='collection-empty';text.textContent=message;
  if(url){link.href=url;link.textContent=label+' ↗';text.append(link)}
  collection.replaceChildren(text);
  const form=$('.channel .findrow');
  if(form)form.hidden=true;
}
const issueDay=$('.issue-day');
if(issueDay&&!issueDay.dateTime){
  const query=new URLSearchParams(location.search).get('date');
  const date=query&&/^\d{4}-\d{2}-\d{2}$/.test(query)?query:new Date(Date.now()+28800000).toISOString().slice(0,10);
  issueDay.dateTime=date;issueDay.textContent=date.replaceAll('-','.');
}
const lab=$('#memory');
if(lab?.closest('.lab-stage')){
  const items=all('#memory a');
  // High-clarity Graphic Realism optical ink pigments: [name, mid, deep, glow, textAccent]
  const motifs=[
    ['潮汐','#007acc','#003785','#64dcff','#006bb8'],
    ['星夜','#0b43d6','#001b78','#73a8ff','#0038b8'],
    ['林野','#128f66','#064635','#7ef0bc','#0e7553'],
    ['回声','#cf2b72','#6a0d3b','#ff94c2','#b22060'],
    ['思辨','#d98412','#6e3a00','#ffd36b','#ad6608'],
    ['书页','#1f58cc','#092875','#94c3ff','#1848ad'],
    ['微光','#0b9496','#044754','#7af2ea','#09787a'],
  ];
  const fmt=n=>n.toLocaleString('zh-CN');
  const stage=lab.closest('.lab-stage');
  const full=stage.querySelector('.lab-full');
  const header=document.querySelector('header');
  function size(){
    stage.style.setProperty('--bar-height',(header?.getBoundingClientRect().height||0)+'px');
  }
  size();
  const observer=new ResizeObserver(size);
  if(header)observer.observe(header);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  function syncFull(){
    const active=document.fullscreenElement===stage||stage.classList.contains('expanded');
    full.textContent=active?'退出全屏':'全屏';
    full.setAttribute('aria-pressed',String(active));
  }
  function closeFull(){
    stage.classList.remove('expanded');
    if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
    syncFull();
  }
  full.onclick=async()=>{
    if(full.getAttribute('aria-pressed')==='true')return closeFull();
    try{await stage.requestFullscreen()}
    catch{stage.classList.add('expanded')}
    syncFull();
  };
  document.addEventListener('fullscreenchange',syncFull,{signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeFull()},{signal});
  stage.addEventListener('click',e=>{if(e.target.closest('a')&&!e.defaultPrevented)closeFull()},{signal});
  let touched=null;
  stage.addEventListener('pointerdown',e=>{
    if(touched&&!touched.contains(e.target)){touched.classList.remove('reading');touched=null}
  },{signal});

  items.forEach((node,index)=>{
    const words=Number(node.dataset.words)||0,seed=Number(node.dataset.seed)||index+1;
    // Smoothly approach peak luminance without clipping long essays.
    const light=words/(words+2400);
    node.style.setProperty('--light',light);
    let touch=false;
    node.onpointerdown=e=>{touch=e.pointerType==='touch'};
    node.addEventListener('click',e=>{
      if(touch&&e.detail&&e.target.closest('i')&&touched!==node){
        e.preventDefault();touched=node;node.classList.add('reading');
      }
      touch=false;
    });
    const motifIndex=node.dataset.motif!==undefined&&motifs[node.dataset.motif]?Number(node.dataset.motif):Math.abs(seed)%motifs.length;
    const [name,mid,deep,glow,accent]=motifs[motifIndex];
    const id='df'+index,rank=Math.min(1,Math.log1p(words/160)/3.8);
    const starScale=0.58+rank*0.57;
    let x=seed||index+1;
    const rand=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);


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
    const coreR=(2.8+rank*3.6).toFixed(1);
    const star=`
      <circle cx="110" cy="115" r="${(38+rank*34).toFixed(1)}" fill="url(#${id}nebula)"/>
      <circle cx="110" cy="115" r="80" fill="none" stroke="${glow}" stroke-width=".6" stroke-dasharray="2 7" opacity=".06"/>
      <g class="lab-orbits">${orbits}</g>
      <g class="lab-star-core" style="--td:${(10+rand()*7).toFixed(1)}s;--tdel:${(-rand()*5).toFixed(1)}s">
        <line x1="110" y1="${115-Number(spikeH)}" x2="110" y2="${115+Number(spikeH)}" stroke="url(#${id}spikeV)" stroke-width="1.05" stroke-linecap="round"/>
        <line x1="${110-Number(spikeW)}" y1="115" x2="${110+Number(spikeW)}" y2="115" stroke="url(#${id}spikeH)" stroke-width=".85" stroke-linecap="round"/>
        <g opacity=".17" transform="rotate(45 110 115)">
          <line x1="110" y1="${115-Number(diag)}" x2="110" y2="${115+Number(diag)}" stroke="url(#${id}spikeV)" stroke-width=".85"/>
          <line x1="${110-Number(diag)}" y1="115" x2="${110+Number(diag)}" y2="115" stroke="url(#${id}spikeH)" stroke-width=".85"/>
        </g>
        <circle cx="110" cy="115" r="${(Number(coreR)*2.3).toFixed(1)}" fill="url(#${id}halo)"/>
        <circle cx="110" cy="115" r="${coreR}" fill="#ffffff"/>
      </g>`;

    node.style.setProperty('--signal',glow);
    node.style.setProperty('--signal-mid',mid);
    node.style.setProperty('--signal-ink',accent);
    node.style.setProperty('--drift-y',([35,-72,67,-29][index%4]+Math.round(rand()*24))+'px');
    node.style.setProperty('--drift-x',((index%3-1)*(4+Math.round(rand()*10)))+'px');

    const meta=document.createElement('small');
    meta.className="lab-count";
    meta.innerHTML=`<b class="lab-dot" aria-hidden="true"></b>${name} · ${fmt(words)} 字`;
    node.append(meta);

    const defs=`<defs>
      <radialGradient id="${id}nebula">
        <stop offset="0%" stop-color="${glow}" stop-opacity="${0.11+light*0.69}"/>
        <stop offset="45%" stop-color="${mid}" stop-opacity="${0.04+light*0.32}"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}halo">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
        <stop offset="38%" stop-color="${glow}" stop-opacity=".55"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}spikeV" gradientUnits="userSpaceOnUse" x1="110" y1="${115-Number(spikeH)}" x2="110" y2="${115+Number(spikeH)}">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="52%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}spikeH" gradientUnits="userSpaceOnUse" x1="${110-Number(spikeW)}" y1="115" x2="${110+Number(spikeW)}" y2="115">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="52%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </linearGradient>
    </defs>`;
    node.querySelector('i').innerHTML=`<svg viewBox="0 0 220 230" aria-hidden="true">${defs}${star}</svg>`;
  });



  // Graphic Realism wireframe isometric cube empty state when month has no posts
  if(!items.length){
    const empty=lab.querySelector('p');
    if(empty){
      empty.className='lab-empty';
      empty.innerHTML='<svg viewBox="0 0 140 144" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.15"><path d="M70 30 L108 46 V94 L70 110 L32 94 V46 Z" stroke-dasharray="4 4"/><path d="M32 46 L70 62 L108 46 M70 62 V110" opacity=".45"/><ellipse cx="70" cy="24" rx="18" ry="6.5"/></g><g class="lab-gr-cross" fill="none" stroke-width="1.3"><path d="M16 44h8M20 40v8M116 44h8M120 40v8M16 102h8M20 98v8M116 102h8M120 98v8"/></g></svg><span>本月还没有收录作品。</span>';
    }
  }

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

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
  const motifs=[['潮汐','#27e7ff'],['星夜','#ad9aff'],['林野','#ccff00'],['回声','#ff91c8'],['思辨','#ffc74c'],['书页','#91c8ff'],['微光','#62ffcd']];
  const fmt=n=>n.toLocaleString('zh-CN');
  const stage=lab.closest('.lab-stage');
  const label=stage.querySelector('.lab-readout b'),hint=stage.querySelector('.lab-key span');
  const wire=document.createElementNS('http://www.w3.org/2000/svg','svg');
  wire.setAttribute('aria-hidden','true');wire.classList.add('lab-wire');lab.prepend(wire);
  let total=0;
  const graphics=items.map((node,index)=>{
    const words=Number(node.dataset.words)||0,seed=Number(node.dataset.seed)||0;
    total+=words;
    const [name,color]=motifs[node.dataset.motif]||motifs[6];
    const id='df'+index,rank=Math.min(1,Math.log1p(words/160)/3.8);
    const level=169-Math.round(rank*100),r=16+rank*25;
    let x=seed||index+1;
    const rand=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);
    const dots=(count,spread)=>Array.from({length:count},()=>`<circle cx="${(100+(rand()-.5)*spread).toFixed(1)}" cy="${(20+rand()*170).toFixed(1)}" r="${(rand()*1.35+.3).toFixed(1)}" fill="${rand()>.5?color:'#fff'}" opacity="${(.35+rand()*.65).toFixed(1)}"/>`).join('');
    const tick=Array.from({length:11},(_,i)=>`<path d="M58 ${78+i*9}h${i%5?5:11}" stroke="#edffff" opacity=".75"/>`).join('');
    const w=40+seed%9,base=seed%2?12:5;
    const outline=`M80 40V54L${100-w} 77V${182-base}L${100-w+base} 182H${100+w-base}L${100+w} ${182-base}V77L120 54V40Z`;
    const bottle=`<ellipse cx="100" cy="190" rx="73" ry="10" fill="none" stroke="${color}" stroke-dasharray="13 4 1 3" opacity=".55"/>
      <ellipse cx="100" cy="188" rx="52" ry="5" fill="url(#${id}halo)"/>
      <clipPath id="${id}clip"><path d="${outline}"/></clipPath>
      <path d="${outline}" stroke="#c7f8ff" stroke-width="1.6" fill="#183c84" fill-opacity=".55"/>
      <g clip-path="url(#${id}clip)">
      <path d="M48 ${level}q24 -8 52 0t52 0V190H48Z" fill="url(#${id}ink)"/>
      <path d="M48 ${level}q24 -8 52 0t52 0" fill="none" stroke="#fff" stroke-width="2"/>
      ${dots(12+Math.round(rank*22),80)}
      <path d="M50 62L133 181H55Z" fill="#fff" opacity=".09"/>
      <path d="M56 48H145V184H56Z" fill="url(#${id}glass)"/>
      <path d="M85 45V57L${107-w} 80V164M${w+93} 88V158" fill="none" stroke="white" opacity=".72" stroke-width="2"/>
      ${tick}<path d="M55 172H145V185H55Z" fill="#071b49" opacity=".62"/>
      <path d="M64 177H136" stroke="${color}" stroke-width="2"/>
      </g>
      <path d="M78 26H122V49H78Z" fill="#061634" stroke="#fff"/>
      <rect x="74" y="22" width="52" height="17" rx="3" fill="url(#${id}metal)" stroke="#eafcff"/>
      <path d="M78 31H123" stroke="#081733" stroke-width="11" stroke-dasharray="1.4 3.4"/>
      <path d="M78 44H122" stroke="${color}" stroke-width="3"/>
      <path d="M78 103H122V131H78Z" fill="#051538" stroke="${color}"/>
      <text x="100" y="122" text-anchor="middle" fill="white" font-size="14" font-family="monospace">#${String(index+1).padStart(2,'0')}</text>
      <path d="M28 ${level}h19l-6 -4v8l6 -4" fill="${color}" stroke="${color}"/>`;
    const orbit=Array.from({length:1+Math.floor(rank*3)},(_,i)=>{
      const a=(seed%116)+i*57,rx=57+9*i;
      return `<g transform="rotate(${a} 100 105)"><ellipse cx="100" cy="105" rx="${rx}" ry="${16+i*6}" stroke="${color}" opacity=".73" fill="none" stroke-width="1"/><circle cx="${100-rx}" cy="105" r="${2+i}" fill="white"/></g>`;
    }).join('');
    const star=`${dots(32,188)}<circle cx="100" cy="105" r="87" stroke="${color}" opacity=".38" stroke-dasharray="1 6" fill="none"/>
      <circle cx="100" cy="105" r="${r*2.2}" fill="url(#${id}halo)"/>${orbit}
      <g transform="translate(100 105) rotate(${seed%35-17}) scale(${r/26})">
      <path d="M0 -53L5 -8 24 -23 9 -4 47 0 9 4 24 23 5 8 0 53 -5 8 -24 23 -9 4 -47 0 -9 -4 -24 -23 -5 -8Z" fill="${color}"/>
      <path d="M0 -37L5 -4 32 0 5 4 0 37 -5 4 -32 0 -5 -4Z" fill="white"/></g>`;
    node.style.setProperty('--signal',color);
    node.style.setProperty('--drift',(index%2?-1:1)*(12+seed%20)+'px');
    const meta=document.createElement('small');
    meta.textContent=name+'　/　'+fmt(words)+' 字';node.append(meta);
    const defs=`<defs><linearGradient id="${id}glass"><stop stop-color="#efffff" stop-opacity=".55"/><stop offset=".22" stop-color="#cefaff" stop-opacity=".08"/><stop offset=".72" stop-color="#000a38" stop-opacity=".1"/><stop offset="1" stop-color="#e7ffff" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${id}metal"><stop stop-color="#4969a8"/><stop offset=".32" stop-color="white"/><stop offset=".8" stop-color="#5574ab"/><stop offset="1" stop-color="white"/></linearGradient>
    <linearGradient id="${id}ink" x2="0" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#1643be"/></linearGradient>
    <radialGradient id="${id}halo"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`;
    return mode=>{node.querySelector('i').innerHTML=`<svg viewBox="0 0 200 210" aria-hidden="true">${defs}${mode==='stars'?star:bottle}</svg>`};
  });
  stage.querySelector('.lab-readout span').textContent=items.length+' 篇　/　'+fmt(total)+' 字';
  function connect(){
    if(!lab.classList.contains('stars'))return;
    const rect=lab.getBoundingClientRect();
    const points=items.map(a=>{
      const box=a.querySelector('i').getBoundingClientRect();
      return [box.x-rect.x+box.width/2,box.y-rect.y+box.height/2];
    });
    wire.innerHTML=points.slice(1).map(([x,y],i)=>{
      const [px,py]=points[i],from=px>x?points.slice(0,i+1).reverse().find(p=>Math.abs(p[0]-x)<2):null;
      const gap=points.length>1?Math.abs(points[1][0]-points[0][0])/2:0;
      if(from||px===x){
        const top=from?from[1]:py,edge=gap?x+gap:rect.width-14;
        return `<path d="M${x} ${top}L${edge} ${top+42}V${y-42}L${x} ${y}"/>`;
      }
      return `<path d="M${px} ${py}L${x} ${y}"/>`;
    }).join('');
  }
  function render(mode){
    lab.className=mode;
    const stars=mode==='stars';
    label.textContent=stars?'02 // STAR MAP':'01 // VESSELS';
    hint.textContent=stars?'篇幅越长，星核越大，轨道越多。颜色对应文中意象。':'液面高度随字数上升，色彩取自文中的意象。';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    graphics.forEach(draw=>draw(mode));connect();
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

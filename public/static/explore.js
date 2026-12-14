(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const read=id=>JSON.parse(document.getElementById(id)?.textContent||'[]');
const store=(k,v)=>{try{localStorage.setItem('journal.'+k,JSON.stringify(v))}catch{}};
const load=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('journal.'+k))??fallback}catch{return fallback}};
const el=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;return item};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu=$('#explore');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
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
all('[data-mode]').forEach(btn=>btn.onclick=()=>{
  $('#memory').className=btn.dataset.mode;
  all('[data-mode]').forEach(b=>b.classList.toggle('btn',btn===b));
});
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
  const progress=()=>{
    const article=$('article .prose').getBoundingClientRect();
    $('.progress').style.width=Math.min(100,Math.max(0,100*(innerHeight-article.top)/article.height))+'%';
  };
  addEventListener('scroll',progress,{passive:true});progress();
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
  if(!reduced && delay)setInterval(swap,Math.max(delay,4)*1000);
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
    sheets[current].hidden=true;
    dots[current].setAttribute('aria-pressed','false');
    current=(i+sheets.length)%sheets.length;
    sheets[current].hidden=false;
    dots[current].setAttribute('aria-pressed','true');
  }
  dots.forEach((b,i)=>b.onclick=()=>select(i));
  if(!reduced && Number(deck.dataset.rotate))setInterval(()=>{
    if(!document.hidden && !deck.matches(':hover,:focus-within'))select(current+1);
  },1000*Math.max(4,Number(deck.dataset.rotate)));
});

function music(){
  const tracks=read('tracks'), player=$('#player'),audio=$('audio'),lyrics=$('#lyrics');
  const radio=$('#home-radio');
  if(radio && !tracks.length){
    tracks.push(
      {id:'ambient-a',title:'长廊微光',artist:'钢琴 · 纯音乐',url:'/static/preview/atrium.wav',cover:'/static/night.jpg',lyrics:''},
      {id:'ambient-b',title:'潮汐之间',artist:'钢琴 · 纯音乐',url:'/static/preview/tide.wav',cover:'/static/day.jpg',lyrics:''}
    );
  }
  if(!player||!tracks.length)return;
  let current=0,order=load('order',0),lines=[],active=-1;
  const labels=['顺序','单曲','随机'];
  const line=$('#song-line'),seek=$('#track-seek');
  const lengthLabel=t=>Number.isFinite(t)?[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':'):'--:--';
  function updateProgress(){
    if(!radio)return;
    $('#elapsed').textContent=lengthLabel(audio.currentTime);
    $('#duration').textContent=lengthLabel(audio.duration);
    seek.disabled=!(audio.duration>0 && Number.isFinite(audio.duration));
    seek.value=seek.disabled?0:audio.currentTime*100/audio.duration;
    seek.style.setProperty('--played',seek.value+'%');
    seek.setAttribute('aria-valuetext',lengthLabel(audio.currentTime));
  }
  function state(){
    const button=$('#play-toggle');
    if(!button)return;
    const running=!audio.paused;
    button.setAttribute('aria-label',running?'暂停':'播放');
    button.querySelector('path').setAttribute('d',running?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16l13-8Z');
    radio.classList.toggle('on-air',running);
    $('#line-strip').classList.toggle('on-air',running);
    if(running && active<0)line.textContent=tracks[current].title+'　·　'+(tracks[current].artist||'音乐馆');
  }
  function failed(){
    const message='无法播放，请检查音源或切换下一曲。';
    $('#verse').textContent=message;
    if(line)line.textContent=message;
  }
  $('#order').textContent=labels[order];
  $('#order').onclick=()=>{order=(order+1)%3;store('order',order);$('#order').textContent=labels[order]};
  let picked=false;
  const save=()=>{if(picked&&!player.hidden)sessionStorage.setItem('playlist',JSON.stringify({id:tracks[current].id,time:audio.currentTime,play:!audio.paused}))};
  function play(i,start=0,resume=true){
    current=(i+tracks.length)%tracks.length;
    const track=tracks[current];player.hidden=false;
    if(radio){
      audio.preload=track.url.startsWith('/')?'metadata':'none';
      $('#artwork').src=track.cover||'/static/night.jpg';
      $('#track-name').textContent=track.title;
      $('#track-artist').textContent=track.artist||'音乐馆';
      line.textContent=line.dataset.default;
    }
    $('#playing').textContent=track.title+(track.artist?' · '+track.artist:'');
    $('#verse').textContent='';active=-1;
    lines=[];
    for(const row of track.lyrics.split('\n')){
      for(const m of row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g))
        lines.push({time:+m[1]*60+Number(m[2]),text:row.replace(/\[[^\]]+\]/g,'').trim()});
    }
    lines.sort((a,b)=>a.time-b.time);
    if(lyrics){
      lyrics.replaceChildren(...lines.map(l=>el('span',l.text)));
      if(!lines.length)lyrics.textContent=track.lyrics||'这首歌没有附带歌词。';
    }
    // Restore the position once the selected file's duration is available.
    audio.onloadedmetadata=()=>{
      if(start>0 && start<audio.duration)audio.currentTime=start;
      updateProgress();
    };
    audio.src=track.url;
    if(radio && audio.preload==='metadata')audio.load();
    if(resume){picked=true;audio.play().catch(e=>{if(e.name!=='AbortError')failed()})}
    updateProgress();
  }
  audio.ontimeupdate=()=>{
    updateProgress();
    const i=lines.findLastIndex(row=>row.time<=audio.currentTime);
    if(i===active)return;
    active=i;$('#verse').textContent=lines[i]?.text||'';
    if(line)line.textContent=lines[i]?.text||tracks[current].title;
    if(lyrics){
      lyrics.querySelector('.active')?.classList.remove('active');
      const line=lyrics.children[i];
      if(line){line.classList.add('active');lyrics.scrollTop=line.offsetTop-lyrics.offsetTop-100}
    }
  };
  all('[data-track]').forEach(b=>b.onclick=()=>play(tracks.findIndex(t=>t.id==b.dataset.track)));
  $('#previous').onclick=()=>play(current-1);$('#next').onclick=()=>play(current+1);
  audio.onended=()=>play(order===1?current:order===2?Math.floor(Math.random()*tracks.length):current+1);
  audio.volume=load('volume',.65);audio.onvolumechange=()=>store('volume',audio.volume);
  if(radio){
    audio.ondurationchange=updateProgress;
    audio.onplaying=state;audio.onpause=state;
    audio.onerror=failed;
    $('#go-prev').onclick=()=>$('#previous').click();
    $('#go-next').onclick=()=>$('#next').click();
    $('#play-toggle').onclick=()=>{
      picked=true;
      if(audio.paused)audio.play().catch(failed);else audio.pause();
    };
    seek.oninput=()=>{audio.currentTime=audio.duration*Number(seek.value)/100;updateProgress()};
    const updateMode=()=>{
      const b=$('#cycle-mode');
      b.title=labels[order]+'播放';
      b.setAttribute('aria-label',b.title);
      b.dataset.order=order;
    };
    updateMode();
    $('#cycle-mode').onclick=()=>{$('#order').click();updateMode()};
    $('#sound').onclick=()=>{
      audio.muted=!audio.muted;
      if(!audio.muted && !audio.volume)audio.volume=.65;
      $('#sound').setAttribute('aria-label',audio.muted?'取消静音':'静音');
      $('#sound').classList.toggle('muted',audio.muted);
    };
  }
  $('#stop').onclick=()=>{audio.pause();player.hidden=true;sessionStorage.removeItem('playlist');if(lyrics)lyrics.textContent='选一首歌开始播放。'};
  addEventListener('pagehide',save);
  const previous=JSON.parse(sessionStorage.getItem('playlist')||'null');
  const i=previous?tracks.findIndex(t=>t.id===previous.id):-1;
  if(i>=0){
    picked=true;
    play(i,previous.time,previous.play);
  }else if(radio){
    play(0,0,false);
  }
}
music();

const pet=$('#companion');
if(!pet)return;
const tools=$('#toolbox'),bubble=$('#bubble');
pet.style.width=pet.style.height=pet.dataset.size+'px';
const position=(x,y)=>{
  pet.style.left=Math.max(0,Math.min(innerWidth-pet.offsetWidth,x))+'px';
  pet.style.top=Math.max(0,Math.min(innerHeight-pet.offsetHeight,y))+'px';
};
const restore=()=>{const coords=load('pet',null);if(coords)position(...coords)};
restore();addEventListener('resize',restore);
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
  $('#random').onclick=()=>location.assign('/random/');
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
  });
}
})();

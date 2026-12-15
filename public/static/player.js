(()=>{
'use strict';
const online=document.currentScript.hasAttribute('data-online');
const $=s=>document.querySelector(s);
const player=$('#player'),audio=player?.querySelector('audio');
if(!audio)return;
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
function button(text,handler,cls){
  const b=el('button',text,cls);b.type='button';b.onclick=handler;return b;
}
const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('journal.'+key))??fallback}catch{return fallback}};
const put=(key,data)=>{try{localStorage.setItem('journal.'+key,JSON.stringify(data))}catch{}};
const library=new Map(),modes=['顺序','单曲','随机'];
let lists=[],queue=[],allIds=[],current=null,selected=false,mode=Number(get('order',0))||0;
let lines=[],plainFirst='',active=-1,from=0,retry=0,failed=false,skipTimer,loadTimer,lastSave=0,master=true,lastShownLine='';
const label=t=>t.title+(t.artist?' · '+t.artist:'');
const url=t=>t.url||'';
const time=t=>Number.isFinite(t)?[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':'):'--:--';
const note=el('div','','music-notice');note.hidden=true;note.setAttribute('role','status');player.before(note);
const dialog=el('dialog','','music-dialog');dialog.id='music-queue';dialog.setAttribute('aria-label','播放队列');
player.before(dialog);
function save(){
  if(!selected||!current||failed)return;
  put('now',{id:current.id,time:audio.currentTime||from||0});
}
function saveQueue(){
  put('playqueue',master?null:queue);save();
}
function info(message,track){
  note.replaceChildren(el('span',message));note.hidden=!message;
  if(track&&queue.length>1)note.append(button('下一首',()=>step(1)));
  note.append(button('关闭',()=>{note.hidden=true;clearTimeout(skipTimer)}));
}
function renderLyricsBar(){
  const line=$('#song-line');
  if(!line)return;
  let text;
  if(!current){
    text='暂无曲目 · 请前往管理后台上传 R2 音乐';
  }else{
    const playing=!audio.paused;
    if(lines.length){
      if(active>=0&&lines[active]?.text)text=lines[active].text;
      else text=playing?('♪ '+label(current)+(lines[0]?.text?' · '+lines[0].text:'')):(lines[0]?.text||label(current));
    }else if(plainFirst){
      text=plainFirst;
    }else{
      text=playing?('♪ '+label(current)+'（暂无同步歌词）'):('已就绪 · '+label(current)+'（暂无歌词）');
    }
  }
  if(text===lastShownLine)return;
  lastShownLine=text;
  line.textContent=text;
}
function state(){
  const playing=Boolean(current&&!audio.paused);
  const radio=$('#home-radio');
  if(radio){
    const b=$('#play-toggle');
    b.setAttribute('aria-label',playing?'暂停':'播放');
    b.querySelector('path').setAttribute('d',playing?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16l13-8Z');
    radio.classList.toggle('on-air',playing);
    $('#line-strip')?.classList.toggle('on-air',playing);
    $('#cycle-mode').dataset.order=mode;
    $('#cycle-mode').title=modes[mode]+'播放';
    $('#cycle-mode').setAttribute('aria-label',$('#cycle-mode').title);
    $('#sound').classList.toggle('muted',audio.muted||audio.volume===0);
    $('#sound').setAttribute('aria-label',audio.muted||!audio.volume?'取消静音':'静音');
  }
  renderLyricsBar();
  $('#order').textContent=modes[mode];
  if(!current)return;
  for(const row of document.querySelectorAll('[data-song]')){
    const same=row.dataset.song===current.id;
    row.classList.toggle('now-playing',same);
    const b=row.querySelector('.song-play');
    if(b)b.textContent=same&&playing?'暂停':'播放';
  }
}
function lyrics(){
  lines=[];plainFirst='';active=-1;
  const text=current?.lyrics||'',box=$('#lyrics');
  const offset=Number(/\[offset:([+-]?\d+)\]/i.exec(text)?.[1]||0)/1000;
  for(const row of text.split('\n')){
    for(const m of row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)){
      lines.push({time:Number(m[1])*60+Number(m[2])+offset,text:row.replace(/\[[^\]]+\]/g,'').trim()});
    }
  }
  lines.sort((a,b)=>a.time-b.time);
  if(!lines.length&&text){
    plainFirst=text.split('\n').map(s=>s.trim()).find(Boolean)||'';
  }
  if(box){
    box.replaceChildren(...lines.map(l=>el('span',l.text)));
    if(!lines.length)box.textContent=text||(current?'这首歌暂未添加歌词。':'曲库为空，请在管理后台上传 R2 音乐。');
    box.scrollTop=0;
  }
  $('#verse').textContent='';
  renderLyricsBar();
}
function progress(){
  if(!current)return;
  const seek=$('#track-seek');
  if(seek){
    $('#elapsed').textContent=time(audio.currentTime||from);
    $('#duration').textContent=time(audio.duration);
    seek.disabled=!(audio.duration>0&&Number.isFinite(audio.duration));
    seek.value=seek.disabled?0:audio.currentTime*100/audio.duration;
    seek.style.setProperty('--played',seek.value+'%');
    seek.setAttribute('aria-valuetext',time(audio.currentTime));
  }
  if(!audio.paused&&Date.now()-lastSave>2500){save();lastSave=Date.now()}
  const i=lines.findLastIndex(l=>l.time<=audio.currentTime);
  if(i===active)return;
  active=i;$('#verse').textContent=lines[i]?.text||'';
  const box=$('#lyrics');
  if(box){
    box.querySelector('.active')?.classList.remove('active');
    const line=box.children[i];
    if(line){line.classList.add('active');box.scrollTop=line.offsetTop-box.offsetTop-90}
  }
  renderLyricsBar();
}
function draw(){
  const art=$('#artwork');
  if(!current){
    if(art){
      art.src='/static/night.jpg';
      $('#track-name').textContent='暂无曲目';$('#track-name').title='';
      $('#track-artist').textContent='请在管理后台上传 R2 音乐';
      $('#home-radio .signal').textContent='音乐馆　/　R2 曲库';
    }
    const now=$('#music-current');
    if(now)now.replaceChildren(el('strong','暂无曲目'));
    lyrics();state();return;
  }
  $('#playing').textContent=label(current);
  if(art){
    art.referrerPolicy='no-referrer';art.onerror=()=>{art.onerror=null;art.src='/static/night.jpg'};
    art.src=current.cover||'/static/night.jpg';
    $('#track-name').textContent=current.title;$('#track-name').title=current.title;
    $('#track-artist').textContent=current.artist||'R2 曲库';
    $('#home-radio .signal').textContent='音乐馆　/　PLAYLIST';
  }
  const now=$('#music-current');
  if(now){
    now.replaceChildren(el('strong',label(current)));
  }
  lyrics();state();progress();
}
function clearTimers(){clearTimeout(skipTimer);clearTimeout(loadTimer)}
function error(){
  if(failed||!current||!selected)return;
  failed=true;clearTimers();
  const advance=mode!==1&&queue.length>1&&retry<Math.min(2,queue.length-1);
  const msg='音频暂不可用';
  info(msg+(advance?'，即将尝试下一首。':'，请换一首或检查曲库文件。'),current);
  if(advance)skipTimer=setTimeout(()=>{retry++;step(1,true)},2600);
  state();
}
function start(){
  selected=true;player.hidden=false;note.hidden=true;clearTimers();failed=false;
  const src=audio.src;
  loadTimer=setTimeout(()=>{if(audio.src===src&&audio.readyState<2){audio.pause();error()}},15000);
  audio.play().catch(e=>{
    if(audio.src!==src||e.name==='AbortError')return;
    if(e.name==='NotAllowedError'){clearTimers();info('请点击播放按钮继续。');return}
    error();
  });
}
function choose(id,resume=true,position=0,auto=false){
  if(!library.has(id))return;
  clearTimers();note.hidden=true;failed=false;
  if(!auto)retry=0;
  if(!queue.includes(id)){
    queue=allIds.slice();
    if(!queue.includes(id))queue.unshift(id);
    master=true;saveQueue();
  }
  current=library.get(id);from=Number(position)||0;
  audio.preload=current.url?.startsWith('/')?'metadata':'none';
  audio.src=url(current);
  draw();
  if(resume)start();
  if(dialog.open)showQueue();
}
function step(dir,auto=false){
  if(!current)return;
  const index=queue.indexOf(current.id);
  const delta=mode===2&&dir===1&&queue.length>1?1+Math.floor(Math.random()*(queue.length-1)):dir;
  choose(queue[(index+queue.length+delta)%queue.length],true,0,auto);
}
function toggle(id){
  if(id!==current?.id)return choose(id);
  if(!audio.paused){audio.pause();return}
  retry=0;
  if(failed)choose(id);else start();
}
audio.onloadedmetadata=()=>{if(from>0&&from<audio.duration)audio.currentTime=from;from=0;progress()};
audio.ontimeupdate=audio.ondurationchange=progress;
audio.onplaying=()=>{retry=0;clearTimers();failed=false;note.hidden=true;save();state()};
audio.onpause=()=>{state();save()};
audio.onerror=error;
audio.onended=()=>mode===1?choose(current.id):step(1);
audio.volume=Math.min(1,Math.max(0,Number(get('volume',.65))||0));
audio.onvolumechange=()=>{put('volume',audio.volume);state();const slider=$('#queue-volume');if(slider)slider.value=audio.muted?0:audio.volume};
$('#previous').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#order').onclick=()=>{mode=(mode+1)%3;put('order',mode);state()};
$('#stop').onclick=()=>{clearTimers();audio.pause();selected=false;put('now',null);player.hidden=true;note.hidden=true};
addEventListener('pagehide',save);
function queueNext(id){
  if(current.id===id)return;
  queue=queue.filter(k=>k!==id);queue.splice(queue.indexOf(current.id)+1,0,id);
  master=false;saveQueue();info('已加入下一首 · '+library.get(id).title);
  setTimeout(()=>{if(note.textContent.startsWith('已加入'))note.hidden=true},2300);
}
function showQueue(){
  if(!current)return;
  const head=el('div','','mq-head');
  head.append(el('strong','播放队列 · '+queue.length),button('关闭 ×',()=>dialog.close()));
  const volume=el('input','');volume.type='range';volume.min=0;volume.max=1;volume.step=.01;volume.value=audio.muted?0:audio.volume;volume.id='queue-volume';
  volume.oninput=()=>{audio.muted=false;audio.volume=Number(volume.value)};
  const range=el('label','音量 ');range.append(volume);
  const box=el('div','','mq-list');
  const restore=button('恢复全部',()=>{queue=allIds.slice();if(!queue.includes(current.id))queue.unshift(current.id);master=true;saveQueue();showQueue()});
  dialog.replaceChildren(head,range,restore,box);
  const index=queue.indexOf(current.id);
  let startIndex=Math.max(index-12,0),limit=startIndex+40;
  function render(){
    box.replaceChildren();
    if(startIndex)box.append(button('显示前面的歌曲',()=>{startIndex=Math.max(0,startIndex-40);render()}));
    for(const id of queue.slice(startIndex,limit)){
      const t=library.get(id),row=el('div','','mq-row');
      row.dataset.song=id;row.classList.toggle('now-playing',id===current.id);
      row.append(button(label(t),()=>toggle(id)));
      if(id!==current.id)row.append(button('下一首',()=>{queueNext(id);showQueue()}),
        button('移除',()=>{queue=queue.filter(k=>k!==id);master=false;saveQueue();render()}));
      box.append(row);
    }
    if(limit<queue.length)box.append(button('显示更多',()=>{limit+=40;render()}));
  }
  render();
  if(!dialog.open)dialog.showModal();
  box.querySelector('.now-playing')?.scrollIntoView({block:'center'});
}
$('#queue-open').onclick=showQueue;
function gallery(){
  const lyricBox=$('#lyrics');if(!lyricBox)return;
  const tiles=$('.subpage .tiles'),form=$('.subpage .findrow'),search=form.querySelector('[name=q]');
  const section=tiles.closest('.subpage');
  section.classList.add('music-room');
  const heading=section.querySelector('h1');
  heading.textContent='音乐馆';
  const controls=el('div','','music-controls'),count=el('small','');
  const now=el('div','','music-current');now.id='music-current';
  lyricBox.before(now);
  const frame=el('div','','music-grid'),lyricsCard=lyricBox.closest('.tile');
  tiles.before(controls,frame);frame.append(tiles,lyricsCard);tiles.className='music-results';
  const params=new URLSearchParams(location.search);
  search.value=params.get('q')||'';
  let visible=[],take=30;
  function render(){
    const q=search.value.trim().toLowerCase();
    visible=allIds.filter(id=>{
      const t=library.get(id);
      return label(t).toLowerCase().includes(q);
    });
    count.textContent=visible.length+' 首';
    tiles.replaceChildren();
    for(const id of visible.slice(0,take)){
      const t=library.get(id),row=el('div','','music-row'),art=el('img',''),names=el('div','','music-names');
      art.alt='';art.loading='lazy';art.referrerPolicy='no-referrer';
      art.onerror=()=>{art.onerror=null;art.src='/static/night.jpg'};
      art.src=t.cover||'/static/night.jpg';
      row.dataset.song=id;
      names.append(el('strong',t.title),el('small',t.artist||'R2 曲库'));
      row.append(art,names,button('播放',()=>toggle(id),'song-play'),button('下一首',()=>queueNext(id)));
      tiles.append(row);
    }
    if(visible.length>take)tiles.append(button('显示更多',()=>{take+=30;render()},'btn'));
    if(!visible.length)tiles.append(el('p','R2 曲库暂为空，请前往管理后台上传你的音乐。'));
    state();
  }
  controls.append(button('播放全部',()=>{
    if(!visible.length)return;
    queue=visible.slice();master=false;choose(queue[0]);saveQueue();
  },'btn'),button('播放队列',showQueue),count);
  const filter=()=>{
    take=30;const query=new URLSearchParams();
    if(search.value)query.set('q',search.value);
    history.replaceState(history.state,'',location.pathname+(query.size?'?'+query:''));
    render();
  };
  search.placeholder='搜索歌名或歌手';search.oninput=filter;
  form.onsubmit=e=>{e.preventDefault();filter()};
  render();
}
function mount(){
  gallery();draw();
  if($('#home-radio')){
    const hasTracks=Boolean(current);
    for(const id of ['#play-toggle','#go-prev','#go-next','#home-queue']){
      const elBtn=$(id);if(elBtn)elBtn.disabled=!hasTracks;
    }
    if(!hasTracks)return;
    $('#go-prev').onclick=()=>step(-1);$('#go-next').onclick=()=>step(1);
    $('#play-toggle').onclick=()=>toggle(current.id);
    $('#cycle-mode').onclick=()=>$('#order').click();
    $('#home-queue').onclick=showQueue;
    $('#sound').onclick=()=>{audio.muted=audio.volume>0&&!audio.muted;if(!audio.volume)audio.volume=.65};
    $('#track-seek').oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/100};
  }
}
async function init(){
  const play=$('#play-toggle');
  if(play)play.disabled=true;
  if(online&&$('#track-name')){$('#track-name').textContent='正在加载曲库…';$('#track-artist').textContent=''}
  if(online&&$('#lyrics'))$('.subpage .tiles').textContent='正在加载曲库…';
  const local=JSON.parse($('#tracks')?.textContent||'[]');
  let items=[];
  if(online){
    try{
      const res=await fetch('/api/music',{signal:AbortSignal.timeout(12000)});
      if(!res.ok)throw Error();
      const data=await res.json();items=data.items;lists=data.lists;
    }catch{if($('#home-radio')||$('#lyrics'))info('在线曲库暂不可用，请稍后刷新重试。')}
  }
  for(const t of [...items,...local]){
    if(t.url&&!String(t.url).includes('music.163.com'))library.set(String(t.id),{...t,id:String(t.id)});
  }
  allIds=[...library.keys()];
  const saved=get('playqueue',null),last=get('now',{});
  queue=Array.isArray(saved)?saved.filter(id=>library.has(id)):[];
  master=!queue.length;
  if(master)queue=allIds.slice();
  if(play)play.disabled=!queue.length;
  const restore=Boolean(last.id&&library.has(last.id));
  selected=restore;
  player.hidden=!restore;
  const initialId=restore?last.id:(queue[0]||null);
  if(initialId)choose(initialId,false,restore?last.time:0);
  else current=null;
  mount();
}
init().catch(()=>info('曲库加载失败，请刷新重试。'));

// Only intercept public, same-origin navigation while the persistent player is in use.
if(!online)return;
const publicPath=/^\/(?:$|archive\/|article\/\d+\/|about\/|messages\/|explore\/[\w-]+\/|read\/[\w-]+\/|lab\/(?:[\w-]+\/)?)$/;
let pending,loaded=location.pathname;
async function visit(target,back=false){
  pending?.abort();
  const task=pending=new AbortController();
  try{
    const r=await fetch(target,{signal:task.signal,redirect:'error'});
    if(!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))throw Error('page');
    const next=new DOMParser().parseFromString(await r.text(),'text/html');
    if(task.signal.aborted)return;
    if(!next.querySelector('main')||!next.querySelector('#player')||!next.querySelector('script[data-online]'))throw Error('layout');
    const css=['/static/home.css','/static/reading.css'];
    for(const path of css){
      const match='link[href="'+path+'"]',link=next.querySelector(match);
      if(link&&!$(match))document.head.insertBefore(link,$('link[href="/static/player.css"]'));
      if(!link)$(match)?.remove();
    }
    const reading=next.querySelector('script[src="/static/reading.js"]');
    $('#search-index')?.remove();
    const index=next.querySelector('#search-index');if(index)document.head.append(index);
    if(!back){
      history.replaceState({...history.state,scroll:scrollY},'');
      history.pushState({musicPage:true},'',target);
    }
    loaded=target.pathname;
    if(dialog.open)dialog.close();
    document.title=next.title;
    document.body.className=next.body.className;
    // Never disconnect the active <audio> while switching documents.
    for(const child of [...document.body.childNodes])if(![player,note,dialog].includes(child))child.remove();
    next.querySelector('#player').remove();
    note.before(...Array.from(next.body.childNodes));
    window.remountBlog();
    if(reading){
      if(window.typeset)document.querySelectorAll('.prose').forEach(window.typeset);
      else if(!$('script[src="/static/reading.js"]')){
        const script=el('script','');script.src='/static/reading.js';document.head.append(script);
      }
    }
    mount();
    const anchor=document.getElementById(target.hash.slice(1));
    if(anchor)anchor.scrollIntoView();else scrollTo({top:back?history.state?.scroll||0:0,behavior:'instant'});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('main')?.animate([{opacity:.35},{opacity:1}],{duration:190});
  }catch(e){if(!task.signal.aborted)location.assign(target.href)}
}
window.blogRandom=async()=>{
  let path='/archive/';
  try{const r=await fetch('/api/articles'),items=(await r.json()).items;
    if(items.length)path='/article/'+items[Math.floor(Math.random()*items.length)].id+'/';
  }catch{}
  visit(new URL(path,location.origin));
};
document.addEventListener('click',e=>{
  if((!selected&&!history.state?.musicPage)||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');
  if(!a||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href);
  if(u.origin!==location.origin)return;
  if(u.pathname==='/random/'){e.preventDefault();window.blogRandom();return}
  if(!publicPath.test(u.pathname)||(u.hash&&u.pathname===location.pathname&&u.search===location.search))return;
  e.preventDefault();visit(u);
});
document.addEventListener('submit',e=>{
  const f=e.target;
  if(!selected||e.defaultPrevented||f.method!=='get')return;
  const u=new URL(f.action);
  if(u.origin!==location.origin||!publicPath.test(u.pathname))return;
  u.search=new URLSearchParams(new FormData(f));if(u.pathname==='/'&&u.searchParams.get('q'))u.pathname='/archive/';
  e.preventDefault();visit(u);
});
addEventListener('popstate',()=>{
  if(!publicPath.test(location.pathname)||(!selected&&!pending))return;
  if(location.pathname===loaded&&location.hash)return;
  visit(new URL(location.href),true);
});
})();

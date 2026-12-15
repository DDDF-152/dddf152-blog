(()=>{
'use strict';
const online=document.currentScript.hasAttribute('data-online');
const $=s=>document.querySelector(s);
const player=$('#player'),audio=player?.querySelector('audio');
if(!audio)return;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
function button(text,handler,cls){
  const b=el('button',text,cls);b.type='button';b.onclick=handler;return b;
}
const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('journal.'+key))??fallback}catch{return fallback}};
const put=(key,data)=>{try{localStorage.setItem('journal.'+key,JSON.stringify(data))}catch{}};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

const library=new Map(),modes=['顺序','单曲','随机'];
const RING_C=2*Math.PI*26;
let lists=[],queue=[],allIds=[],current=null,selected=false,mode=Number(get('order',0))||0;
let lines=[],plainLines=[],active=-1,from=0,retry=0,failed=false,skipTimer,loadTimer,lastSave=0,master=true;
let typeTimer=null,lastLyricSig='';
let compact=Boolean(get('vinylCompact',false)),drawerOpen=false,dismissed=false;

const label=t=>t.title+(t.artist?' · '+t.artist:'');
const url=t=>t.url||'';
const time=t=>Number.isFinite(t)?[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':'):'--:--';
const hasCJK=s=>/[\u4e00-\u9fff\u3400-\u4dbf]/.test(s);
const hasOtherScript=s=>/[A-Za-z\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff]/.test(s);

const note=el('div','','music-notice');note.hidden=true;note.setAttribute('role','status');player.before(note);
const dialog=el('dialog','','music-dialog');dialog.id='music-queue';dialog.setAttribute('aria-label','播放队列');
player.before(dialog);

function splitInlineBilingual(raw){
  const s=raw.trim();
  if(!s||/^\/+$/.test(s))return [];
  for(const sep of [/\s+\/\/\s+/,/\s+\/\s+/,/\s+[｜|]\s+/,/\t+/]){
    if(sep.test(s)){
      const parts=s.split(sep).map(p=>p.trim()).filter(p=>p&&!/^\/+$/.test(p));
      if(parts.length>=2&&parts.some(hasCJK)&&parts.some(p=>!hasCJK(p)||hasOtherScript(p))){
        return parts;
      }
    }
  }
  return [s];
}

function parseLyrics(raw){
  const text=String(raw||'').replace(/\r\n?/g,'\n');
  const offset=Number(/\[offset:([+-]?\d+)\]/i.exec(text)?.[1]||0)/1000;
  const entries=[];
  let seq=0;
  for(const row of text.split('\n')){
    const stamps=[...row.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    if(!stamps.length)continue;
    const cleaned=row
      .replace(/\[[^\]]+\]/g,'')
      .replace(/<\d+:\d+(?:[.:]\d+)?>/g,'')
      .trim();
    for(const m of stamps){
      const sec=Number(String(m[2]).replace(':','.'));
      const t=Number(m[1])*60+sec+offset;
      if(Number.isFinite(t))entries.push({time:t,text:cleaned,seq:seq++});
    }
  }
  entries.sort((a,b)=>a.time-b.time||a.seq-b.seq);
  const merged=[];
  for(const item of entries){
    const parts=splitInlineBilingual(item.text);
    const prev=merged[merged.length-1];
    if(prev&&Math.abs(item.time-prev.time)<=0.08){
      for(const p of parts){
        if(p&&!prev.texts.includes(p))prev.texts.push(p);
      }
    }else if(parts.length){
      merged.push({time:item.time,texts:parts});
    }else if(prev&&prev.texts.length){
      // Keep explicit instrumental gap only when distinct from previous cue
      merged.push({time:item.time,texts:[]});
    }
  }
  let plain=[];
  if(!merged.length&&text.trim()){
    const rows=text.split('\n')
      .map(s=>s.replace(/\[[^\]]+\]/g,'').trim())
      .filter(Boolean);
    if(rows.length){
      const firstParts=splitInlineBilingual(rows[0]);
      if(firstParts.length>1)plain=firstParts;
      else if(rows.length>=2&&((hasCJK(rows[0])&&hasOtherScript(rows[1]))||(hasOtherScript(rows[0])&&hasCJK(rows[1])))){
        plain=[rows[0],rows[1]];
      }else{
        plain=[rows[0]];
      }
    }
  }
  return {cues:merged,plain};
}

function activeCueTexts(){
  if(!current)return ['暂无曲目 · 请前往管理后台上传 R2 音乐'];
  const playing=!audio.paused;
  if(lines.length){
    if(active>=0&&lines[active]?.texts?.length)return lines[active].texts;
    const first=lines.find(l=>l.texts.length)?.texts||[];
    if(playing&&first.length)return ['♪ '+label(current),...first.slice(0,1)];
    if(first.length)return first;
  }
  if(plainLines.length)return plainLines;
  return [playing?('♪ '+label(current)+'（暂无同步歌词）'):('已就绪 · '+label(current)+'（暂无歌词）')];
}

function stopTypewriter(){
  if(typeTimer){clearTimeout(typeTimer);typeTimer=null}
}

function renderLyricsBar(force=false){
  const line=$('#song-line');
  if(!line||document.hidden)return;
  const texts=activeCueTexts().filter(Boolean);
  const display=texts.length?texts:['♪ '+(current?label(current):'暂无曲目')];
  const sig=display.join('\u0001');
  if(!force&&sig===lastLyricSig)return;
  lastLyricSig=sig;
  stopTypewriter();

  const segments=display.map(s=>Array.from(s));
  const rowNodes=segments.map((_,idx)=>el('span','','lyric-line '+(idx===0?'lyric-primary':'lyric-secondary')));
  const cursor=el('span','','lyric-cursor');
  cursor.setAttribute('aria-hidden','true');

  line.replaceChildren(...rowNodes);

  const totalChars=segments.reduce((n,arr)=>n+arr.length,0);
  if(reduced()||totalChars===0){
    segments.forEach((chars,idx)=>{rowNodes[idx].textContent=chars.join('')});
    rowNodes[rowNodes.length-1].append(cursor);
    return;
  }

  // Dynamic typing cadence: ~44ms/char for short lines, accelerated gracefully for long bilingual cues
  const stepMs=Math.max(18,Math.min(44,Math.floor(1350/Math.max(totalChars,1))));
  let segIdx=0,charIdx=0;
  rowNodes[0].append(cursor);

  const tick=()=>{
    if(segIdx>=segments.length){typeTimer=null;return}
    const chars=segments[segIdx];
    if(charIdx<chars.length){
      charIdx++;
      rowNodes[segIdx].textContent=chars.slice(0,charIdx).join('');
      rowNodes[segIdx].append(cursor);
      typeTimer=setTimeout(tick,stepMs);
    }else{
      segIdx++;
      charIdx=0;
      if(segIdx<segments.length){
        rowNodes[segIdx].append(cursor);
        typeTimer=setTimeout(tick,Math.min(90,stepMs*2));
      }else{
        typeTimer=null;
      }
    }
  };
  typeTimer=setTimeout(tick,25);
}

function renderMiniLyrics(){
  const verse=$('#verse');
  const drawerLyric=$('#vf-lyric');
  const cue=(active>=0&&lines[active]?.texts?.length)?lines[active].texts:(plainLines.length?plainLines:[]);
  if(verse){
    verse.replaceChildren();
    if(cue.length){
      verse.append(el('span',cue[0],'vf-v1'));
      if(cue.length>1)verse.append(el('span',cue.slice(1).join(' / '),'vf-v2'));
    }else if(current){
      verse.append(el('span',current.artist||'R2 曲库','vf-v1'));
    }
  }
  if(drawerLyric){
    drawerLyric.replaceChildren();
    if(cue.length){
      drawerLyric.append(el('span',cue[0],'vf-l1'));
      for(const sub of cue.slice(1))drawerLyric.append(el('span',sub,'vf-l2'));
    }else{
      drawerLyric.append(el('span',current?(current.artist||'R2 曲库 · 暂无同步歌词'):'暂无曲目','vf-l1'));
    }
  }
}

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

function syncPlayerVisibility(){
  if(!current||dismissed){
    player.hidden=true;
    return;
  }
  player.hidden=false;
  player.classList.toggle('is-compact',compact);
  player.classList.toggle('is-open',drawerOpen&&!compact);
  const drawer=$('#vf-drawer');
  if(drawer)drawer.hidden=!(drawerOpen&&!compact);
  const exp=$('#vf-expand');
  if(exp)exp.setAttribute('aria-expanded',String(drawerOpen&&!compact));
  updateDrawerDirection();
}

function updateDrawerDirection(){
  if(!player||player.hidden)return;
  const rect=player.getBoundingClientRect();
  player.classList.toggle('drop-down',rect.top<250);
  player.classList.toggle('align-right',rect.left>innerWidth-320&&rect.left>innerWidth/2);
}

function clampFloatPosition(x,y){
  const w=player.offsetWidth||58,h=player.offsetHeight||58;
  const maxX=Math.max(8,innerWidth-w-8);
  const maxY=Math.max(8,innerHeight-h-8);
  return {
    x:Math.min(Math.max(8,x),maxX),
    y:Math.min(Math.max(8,y),maxY),
  };
}

function applySavedPosition(){
  const pos=get('vinylPos',null);
  if(!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.y))return;
  const c=clampFloatPosition(pos.x,pos.y);
  player.style.left=c.x+'px';
  player.style.top=c.y+'px';
  player.style.bottom='auto';
  player.style.right='auto';
  updateDrawerDirection();
}

function setupDrag(){
  const pill=$('#vf-pill');
  if(!pill||pill.dataset.dragReady)return;
  pill.dataset.dragReady='1';
  let dragging=false,moved=false,startX=0,startY=0,origX=0,origY=0;
  pill.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.target.closest('a,#vf-play,#vf-next,#vf-expand'))return;
    dragging=true;moved=false;
    const r=player.getBoundingClientRect();
    startX=e.clientX;startY=e.clientY;origX=r.left;origY=r.top;
    pill.setPointerCapture(e.pointerId);
  });
  pill.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const dx=e.clientX-startX,dy=e.clientY-startY;
    if(!moved&&Math.hypot(dx,dy)>5){
      moved=true;
      player.classList.add('is-dragging');
    }
    if(!moved)return;
    const c=clampFloatPosition(origX+dx,origY+dy);
    player.style.left=c.x+'px';
    player.style.top=c.y+'px';
    player.style.bottom='auto';
    player.style.right='auto';
    player.classList.toggle('drop-down',c.y<250);
  });
  const finish=e=>{
    if(!dragging)return;
    dragging=false;
    player.classList.remove('is-dragging');
    try{pill.releasePointerCapture(e.pointerId)}catch{}
    if(moved){
      const r=player.getBoundingClientRect();
      put('vinylPos',{x:Math.round(r.left),y:Math.round(r.top)});
      // Suppress synthetic click after dragging the disc
      pill.dataset.suppressClick=String(Date.now()+250);
    }
  };
  pill.addEventListener('pointerup',finish);
  pill.addEventListener('pointercancel',finish);
  addEventListener('resize',()=>{
    if(player.style.top&&player.style.top!=='auto'){
      const r=player.getBoundingClientRect();
      const c=clampFloatPosition(r.left,r.top);
      player.style.left=c.x+'px';
      player.style.top=c.y+'px';
      updateDrawerDirection();
    }
  });
}

function state(){
  const playing=Boolean(current&&!audio.paused);
  player.classList.toggle('on-air',playing);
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
  const vfPlay=$('#vf-play');
  if(vfPlay){
    vfPlay.setAttribute('aria-label',playing?'暂停':'播放');
    vfPlay.querySelector('path')?.setAttribute('d',playing?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16l13-8Z');
  }
  const vfSub=$('#vf-play-sub');
  if(vfSub){
    vfSub.textContent=playing?'⏸':'▶';
    vfSub.setAttribute('aria-label',playing?'暂停':'播放');
  }
  const vfVol=$('#vf-volume');
  if(vfVol){
    const v=audio.muted?0:audio.volume;
    vfVol.value=v;
    vfVol.style.setProperty('--played',Math.round(v*100)+'%');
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
  lines=[];plainLines=[];active=-1;lastLyricSig='';
  const parsed=parseLyrics(current?.lyrics||'');
  lines=parsed.cues;
  plainLines=parsed.plain;
  const box=$('#lyrics');
  if(box){
    if(lines.length){
      box.replaceChildren(...lines.map(l=>{
        const cue=el('div','','lyric-cue');
        if(l.texts.length){
          cue.append(el('span',l.texts[0],'lyric-main'));
          for(const sub of l.texts.slice(1))cue.append(el('span',sub,'lyric-sub'));
        }else{
          cue.append(el('span','· · ·','lyric-main'));
        }
        return cue;
      }));
    }else{
      const raw=current?.lyrics||'';
      box.textContent=raw||(current?'这首歌暂未添加歌词。':'曲库为空，请在管理后台上传 R2 音乐。');
    }
    box.scrollTop=0;
  }
  renderMiniLyrics();
  renderLyricsBar(true);
}

function setTimeText(node,value){if(node.textContent!==value)node.textContent=value}
function progress(){
  if(!current||document.hidden)return;
  const hasDur=audio.duration>0&&Number.isFinite(audio.duration);
  const pct=hasDur?Math.min(100,Math.max(0,audio.currentTime*100/audio.duration)):0;
  const elapsed=time(audio.currentTime||from),duration=time(audio.duration);
  const seek=$('#track-seek');
  if(seek){
    setTimeText($('#elapsed'),elapsed);
    setTimeText($('#duration'),duration);
    seek.disabled=!hasDur;
    seek.value=pct;
    seek.style.setProperty('--played',pct+'%');
    seek.setAttribute('aria-valuetext',time(audio.currentTime));
  }
  const vfSeek=$('#vf-seek');
  if(vfSeek){
    setTimeText($('#vf-elapsed'),elapsed);
    setTimeText($('#vf-duration'),duration);
    vfSeek.disabled=!hasDur;
    vfSeek.value=pct;
    vfSeek.style.setProperty('--played',pct+'%');
  }
  const ring=$('#vf-ring-fg');
  if(ring){
    ring.style.strokeDashoffset=String(RING_C*(1-pct/100));
  }
  if(!audio.paused&&Date.now()-lastSave>2500){save();lastSave=Date.now()}
  let lo=0,hi=lines.length;
  const now=audio.currentTime;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(lines[mid].time<=now)lo=mid+1;else hi=mid;
  }
  const i=lo-1;
  if(i===active)return;
  active=i;
  renderMiniLyrics();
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
  const vfCover=$('#vf-cover');
  if(!current){
    if(art){
      art.src='/static/disc.webp';
      $('#track-name').textContent='暂无曲目';$('#track-name').title='';
      $('#track-artist').textContent='请在管理后台上传 R2 音乐';
      $('#home-radio .signal').textContent='音乐馆　/　R2 曲库';
    }
    if(vfCover)vfCover.src='/static/disc.webp';
    const now=$('#music-current');
    if(now)now.replaceChildren(el('strong','暂无曲目'));
    syncPlayerVisibility();
    lyrics();state();return;
  }
  const coverSrc=current.cover||'/static/disc.webp';
  $('#playing').textContent=label(current);
  $('#playing').title=label(current);
  if(vfCover){
    vfCover.referrerPolicy='no-referrer';
    vfCover.onerror=()=>{vfCover.onerror=null;vfCover.src='/static/disc.webp'};
    if(vfCover.getAttribute('src')!==coverSrc)vfCover.src=coverSrc;
  }
  if(art){
    art.referrerPolicy='no-referrer';art.onerror=()=>{art.onerror=null;art.src='/static/disc.webp'};
    if(art.getAttribute('src')!==coverSrc)art.src=coverSrc;
    $('#track-name').textContent=current.title;$('#track-name').title=current.title;
    $('#track-artist').textContent=current.artist||'R2 曲库';
    $('#home-radio .signal').textContent='音乐馆　/　PLAYLIST';
  }
  const now=$('#music-current');
  if(now){
    now.replaceChildren(el('strong',label(current)));
  }
  syncPlayerVisibility();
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
  selected=true;dismissed=false;note.hidden=true;clearTimers();failed=false;
  if(get('vinylCompact',null)===null)compact=false;
  syncPlayerVisibility();
  const src=audio.src;
  loadTimer=setTimeout(()=>{if(audio.src===src&&audio.readyState<2){audio.pause();error()}},15000);
  if(online&&typeof AbortSignal.timeout==='function')warmIndexes();
  audio.play().catch(e=>{
    if(audio.src!==src||e.name==='AbortError')return;
    if(e.name==='NotAllowedError'){clearTimers();info('请点击播放按钮继续。');return}
    error();
  });
}
function choose(id,resume=true,position=0,auto=false,deferDraw=false){
  if(!library.has(id))return;
  clearTimers();note.hidden=true;failed=false;
  if(!auto)retry=0;
  if(!queue.includes(id)){
    queue=allIds.slice();
    if(!queue.includes(id))queue.unshift(id);
    master=true;saveQueue();
  }
  current=library.get(id);from=Number(position)||0;
  audio.preload='none';
  audio.src=url(current);
  if(!deferDraw)draw();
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
  if(!id&&current)id=current.id;
  if(!id)return;
  if(id!==current?.id)return choose(id);
  if(!audio.paused){audio.pause();return}
  retry=0;
  if(failed)choose(id);else start();
}

audio.onloadedmetadata=()=>{if(from>0&&from<audio.duration)audio.currentTime=from;from=0;progress()};
audio.ontimeupdate=audio.ondurationchange=progress;
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopTypewriter();save()}else{progress();renderLyricsBar(true)}});
audio.onplaying=()=>{retry=0;clearTimers();failed=false;note.hidden=true;save();state()};
audio.onpause=()=>{state();save()};
audio.onerror=error;
audio.onended=()=>mode===1?choose(current.id):step(1);
audio.volume=Math.min(1,Math.max(0,Number(get('volume',.65))||0));
audio.onvolumechange=()=>{put('volume',audio.volume);state();const slider=$('#queue-volume');if(slider)slider.value=audio.muted?0:audio.volume};

$('#previous').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#vf-next').onclick=()=>step(1);
$('#vf-play').onclick=()=>toggle(current?.id);
$('#vf-play-sub').onclick=()=>toggle(current?.id);
$('#order').onclick=()=>{mode=(mode+1)%3;put('order',mode);state()};
$('#vf-seek').oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/100};
$('#vf-volume').oninput=e=>{audio.muted=false;audio.volume=Number(e.target.value)};
$('#vf-expand').onclick=()=>{
  if(compact){compact=false;put('vinylCompact',false)}
  drawerOpen=!drawerOpen;
  syncPlayerVisibility();
};
$('#vf-fold').onclick=()=>{
  drawerOpen=false;compact=true;put('vinylCompact',true);
  syncPlayerVisibility();
};
$('#vf-disc').onclick=()=>{
  const sup=Number($('#vf-pill')?.dataset.suppressClick||0);
  if(sup&&Date.now()<sup)return;
  if(compact){
    compact=false;put('vinylCompact',false);
  }else{
    drawerOpen=false;compact=true;put('vinylCompact',true);
  }
  syncPlayerVisibility();
};
$('#stop').onclick=()=>{
  clearTimers();audio.pause();selected=false;dismissed=true;drawerOpen=false;
  put('now',null);player.hidden=true;note.hidden=true;
};
document.addEventListener('click',e=>{
  if(drawerOpen&&!player.contains(e.target)){
    drawerOpen=false;syncPlayerVisibility();
  }
});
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
      art.onerror=()=>{art.onerror=null;art.src='/static/disc.webp'};
      art.src=t.cover||'/static/disc.webp';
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
  setupDrag();
  gallery();
  lastLyricSig='';
  draw();
  applySavedPosition();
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
  dismissed=false;
  const initialId=restore?last.id:(queue[0]||null);
  if(initialId){
    // On non-home pages with tracks available, show compact vinyl disc standby if not actively playing yet
    if(!restore&&get('vinylCompact',null)===null)compact=true;
    choose(initialId,false,restore?last.time:0,false,true);
  }else{
    current=null;
  }
  mount();
}
init().catch(()=>info('曲库加载失败，请刷新重试。'));

// Warm public menu pages without blocking normal links or music startup.
if(!online)return;
const publicPath=/^\/(?:$|archive\/|article\/\d+\/|about\/|messages\/|explore\/[\w-]+\/|read\/[\w-]+\/|lab\/(?:[\w-]+\/)?)$/;
let pending,loaded=location.pathname;
// Start both live index requests before the large audio stream competes for bandwidth.
// Only reuse plain URLs briefly. Searches and filtered archives always fetch separately.
const indexes=new Map();
async function fetchPage(url,signal){
  const r=await fetch(url,{signal,redirect:'error',priority:'high'});
  if(!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))throw Error('page');
  return r.text();
}
function warmIndexes(){
  warmMenu();
  for(const path of ['/','/archive/']){
    if(indexes.has(path))continue;
    const request=fetchPage(path,AbortSignal.timeout(6500)).catch(()=>{
      indexes.delete(path);
      return null;
    });
    indexes.set(path,request);
    setTimeout(()=>{if(indexes.get(path)===request)indexes.delete(path)},60000);
  }
}
let pages={};
let warming=false;
function warmMenu(){
  if(warming)return;
  warming=true;
  fetch('/static/nav-pages.json?v=perf1',{priority:'low'})
    .then(r=>r.json()).then(data=>{
      const {chunks,paths}=data;
      if(paths&&chunks)for(const [path,ids] of Object.entries(paths)){
        pages[path]=ids.map(i=>chunks[i]).join('');
      }
    }).catch(()=>{warming=false});
}
for(const event of ['pointerover','focusin','pointerdown']){
  document.querySelector('header')?.addEventListener(event,warmMenu,{once:true,passive:true});
}
if(!navigator.connection?.saveData)setTimeout(warmMenu,1500);
function cancelVisit(){
  pending?.abort();
  pending=null;
  document.documentElement.classList.remove('page-pending');
}
async function visit(target,back=false){
  if(!back&&pending?.href===target.href)return;
  pending?.abort();
  const task=pending=new AbortController();
  task.href=target.href;
  document.documentElement.classList.add('page-pending');
  const fallback=()=>{
    if(pending!==task)return;
    task.abort();
    pending=null;
    document.documentElement.classList.remove('page-pending');
    if(back||location.href===target.href)location.reload();
    else location.assign(target.href);
  };
  const timer=setTimeout(fallback,8000);
  try{
    let html=pages[target.pathname];
    if(!target.search&&indexes.has(target.pathname))html=await indexes.get(target.pathname);
    if(task.signal.aborted)return;
    if(!html)html=await fetchPage(target,task.signal);
    const next=new DOMParser().parseFromString(html,'text/html');
    if(task.signal.aborted)return;
    if(!next.querySelector('main')||!next.querySelector('#player')||!next.querySelector('script[data-online]'))throw Error('layout');
    const css=['/static/home.css'];
    for(const path of css){
      const match='link[href="'+path+'"]',link=next.querySelector(match);
      if(link&&!$(match))document.head.insertBefore(link,$('link[href="/static/player.css"]'));
      if(!link)$(match)?.remove();
    }
    $('#search-index')?.remove();
    const index=next.querySelector('#search-index');if(index)document.head.append(index);
    if(!back){
      history.replaceState({...history.state,scroll:scrollY},'');
      history.pushState({musicPage:true},'',target);
    }
    loaded=target.pathname;
    if(dialog.open)dialog.close();
    drawerOpen=false;
    document.title=next.title;
    document.body.className=next.body.className;
    // Never disconnect the active <audio> while switching documents.
    for(const child of [...document.body.childNodes])if(![player,note,dialog].includes(child))child.remove();
    next.querySelector('#player').remove();
    note.before(...Array.from(next.body.childNodes));
    window.remountBlog();
    mount();
    const anchor=document.getElementById(target.hash.slice(1));
    if(anchor)anchor.scrollIntoView();else scrollTo({top:back?history.state?.scroll||0:0,behavior:'instant'});

  }catch(e){if(!task.signal.aborted)fallback()}
  finally{
    clearTimeout(timer);
    if(pending===task){pending=null;document.documentElement.classList.remove('page-pending')}
  }
}
window.blogRandom=async()=>{
  let path='/archive/';
  try{const r=await fetch('/api/articles'),items=(await r.json()).items;
    if(items.length)path='/article/'+items[Math.floor(Math.random()*items.length)].id+'/';
  }catch{}
  visit(new URL(path,location.origin));
};
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');
  if(!a||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href);
  if(u.origin!==location.origin)return;
  // Let the browser follow the original href on retry or a cold, idle player.
  if(pending?.href===u.href||(audio.paused&&!(a.closest('header nav')&&pages[u.pathname]))){
    cancelVisit();
    return;
  }
  if(u.pathname==='/random/'){e.preventDefault();window.blogRandom();return}
  if(!publicPath.test(u.pathname)||(u.hash&&u.pathname===location.pathname&&u.search===location.search))return;
  e.preventDefault();
  const menu=$('#explore');if(menu)menu.open=false;
  visit(u);
});
document.addEventListener('submit',e=>{
  const f=e.target;
  if(audio.paused||e.defaultPrevented||f.method!=='get')return;
  const u=new URL(f.action);
  if(u.origin!==location.origin||!publicPath.test(u.pathname))return;
  u.search=new URLSearchParams(new FormData(f));if(u.pathname==='/'&&u.searchParams.get('q'))u.pathname='/archive/';
  e.preventDefault();visit(u);
});
addEventListener('popstate',()=>{
  if(!publicPath.test(location.pathname)||(!history.state?.musicPage&&!pending&&location.pathname===loaded))return;
  if(location.pathname===loaded&&location.hash)return;
  visit(new URL(location.href),true);
});
})();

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
if(window.blogInitialIndex){
  const {path,html,archive}=window.blogInitialIndex;
  delete window.blogInitialIndex;
  indexes.set(path,Promise.resolve(html));
  if(archive){
    try{
      const preview=JSON.parse(archive);
      if(typeof preview==='string')indexes.set('/archive/',Promise.resolve(preview));
    }catch{}
  }
  for(const key of indexes.keys())setTimeout(()=>indexes.delete(key),60000);
}
async function fetchPage(url,signal){
  const r=await fetch(url,{signal,redirect:'error',priority:'high'});
  if(!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))throw Error('page');
  return r.text();
}
function warmIndexes(){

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
// The static exporter inserts the small shared menu here, with no extra round trip.
const menuBundle={"chunks":["<!doctype html>\n","<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n","<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n","<title>关于 · DDDF152</title>\n","<script>try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}</script>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/jetbrains-mono-latin-700-normal.woff2\" crossorigin>\n","<link rel=\"stylesheet\" href=\"/static/site.css?v=nav2\">\n","<script defer src=\"/static/site.js?v=perf3\"></script><link rel=\"stylesheet\" href=\"/static/explore.css\">\n","\n","<script defer src=\"/static/explore.js?v=perf1\"></script>\n","<link rel=\"stylesheet\" href=\"/static/motion.css?v=perf1\">\n","<script defer src=\"/static/motion.js?v=perf1\"></script>\n","<script defer src=\"/static/published.js\"></script>\n","<script defer src=\"/static/responses.js?v=perf1\"></script>\n","<link rel=\"stylesheet\" href=\"/static/player.css\">\n","<script defer src=\"/static/player.js?v=perf3\" data-online></script></head>\n","<body>\n","<header><div class=\"wrap bar\">\n","<a class=\"brand\" href=\"/\">\n","<svg viewBox=\"0 0 42 42\" fill=\"none\" aria-hidden=\"true\">\n","<circle cx=\"21\" cy=\"21\" r=\"16\" stroke=\"currentColor\" stroke-width=\"2.2\"/>\n","<circle cx=\"21\" cy=\"21\" r=\"5.5\" fill=\"var(--lime)\" stroke=\"currentColor\" stroke-width=\"1.6\"/>\n","<path d=\"M21 1v7M21 34v7M1 21h7M34 21h7\" stroke=\"currentColor\" stroke-width=\"2\"/>\n","</svg>\n","<span class=\"brand-word\">DDDF152</span>\n","<em class=\"brand-tag\" aria-hidden=\"true\">LOG.07</em>\n","</a>\n","<nav><a href=\"/\" >首页</a>\n","<a href=\"/archive/\" >归档</a>\n","<details id=\"explore\"><summary>探索</summary><div class=\"navgrid\">\n","<a href=\"/read/chatter/\">杂谈</a><a href=\"/read/moment/\">说说</a><a href=\"/read/daily/\">每日选刊</a>\n","<a href=\"/explore/photowall/\">照片墙</a><a href=\"/explore/music/\">音乐馆</a><a href=\"/explore/projects/\">项目</a><a href=\"/explore/friends/\">友链</a><a href=\"/lab/\">灵境</a><a href=\"/messages/\">留言</a>\n","</div></details>\n","<a href=\"/about/\" aria-current=\"page\">关于</a></nav>\n","<div class=\"tools\"><button type=\"button\" id=\"search\" aria-label=\"搜索文章\" title=\"搜索文章\"><svg viewBox=\"0 0 24 24\"><circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"m15 15 6 6\"/></svg></button>\n","<button type=\"button\" id=\"theme\" aria-label=\"切换昼夜主题\" title=\"切换昼夜主题\"><svg viewBox=\"0 0 24 24\"><path d=\"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z\"/></svg></button></div>\n","</div></header>\n","<dialog id=\"find\"><form action=\"/archive/\"><label>搜索文章<input name=\"q\" type=\"search\" placeholder=\"标题、正文或标签…\" value=\"\" required autofocus></label>\n","<button class=\"btn\">搜索</button> <button type=\"button\" onclick=\"this.closest('dialog').close()\">取消</button></form></dialog>\n","<main>\n","<section class=\"panel\"><div class=\"kicker\">ABOUT</div><section class=\"profile\">\n","<div><a href=\"/about/\"><b>DDDF152</b></a>\n","<div class=\"actions\"><a href=\"/archive/?kind=article\">文章 0</a><a href=\"/read/chatter/\">杂谈 0</a><a href=\"/explore/photowall/\">照片 0</a></div></div>\n","<div class=\"clock\"><time id=\"clock\"></time><small>始于 2026.12.14 · <span data-started=\"2026-12-14\">已运行 1 天</span></small></div></section>\n","<div class=\"prose\"><p>这里收录我写的文章，关于文学，也关于日常生活里的哲学问题。</p>\n","</div>\n","<div class=\"actions\"></div>\n","<h2>创作足迹</h2><p>近 26 周 · 颜色越深，当天发布越多</p>\n","<div class=\"heat\"><i class=\"h0\" title=\"2026-06-17 · 0 条\"></i><i class=\"h0\" title=\"2026-06-18 · 0 条\"></i><i class=\"h0\" title=\"2026-06-19 · 0 条\"></i><i class=\"h0\" title=\"2026-06-20 · 0 条\"></i><i class=\"h0\" title=\"2026-06-21 · 0 条\"></i><i class=\"h0\" title=\"2026-06-22 · 0 条\"></i><i class=\"h0\" title=\"2026-06-23 · 0 条\"></i><i class=\"h0\" title=\"2026-06-24 · 0 条\"></i><i class=\"h0\" title=\"2026-06-25 · 0 条\"></i><i class=\"h0\" title=\"2026-06-26 · 0 条\"></i><i class=\"h0\" title=\"2026-06-27 · 0 条\"></i><i class=\"h0\" title=\"2026-06-28 · 0 条\"></i><i class=\"h0\" title=\"2026-06-29 · 0 条\"></i><i class=\"h0\" title=\"2026-06-30 · 0 条\"></i><i class=\"h0\" title=\"2026-07-01 · 0 条\"></i><i class=\"h0\" title=\"2026-07-02 · 0 条\"></i><i class=\"h0\" title=\"2026-07-03 · 0 条\"></i><i class=\"h0\" title=\"2026-07-04 · 0 条\"></i><i class=\"h0\" title=\"2026-07-05 · 0 条\"></i><i class=\"h0\" title=\"2026-07-06 · 0 条\"></i><i class=\"h0\" title=\"2026-07-07 · 0 条\"></i><i class=\"h0\" title=\"2026-07-08 · 0 条\"></i><i class=\"h0\" title=\"2026-07-09 · 0 条\"></i><i class=\"h0\" title=\"2026-07-10 · 0 条\"></i><i class=\"h0\" title=\"2026-07-11 · 0 条\"></i><i class=\"h0\" title=\"2026-07-12 · 0 条\"></i><i class=\"h0\" title=\"2026-07-13 · 0 条\"></i><i class=\"h0\" title=\"2026-07-14 · 0 条\"></i><i class=\"h0\" title=\"2026-07-15 · 0 条\"></i><i class=\"h0\" title=\"2026-07-16 · 0 条\"></i><i class=\"h0\" title=\"2026-07-17 · 0 条\"></i><i class=\"h0\" title=\"2026-07-18 · 0 条\"></i><i class=\"h0\" title=\"2026-07-19 · 0 条\"></i><i class=\"h0\" title=\"2026-07-20 · 0 条\"></i><i class=\"h0\" title=\"2026-07-21 · 0 条\"></i><i class=\"h0\" title=\"2026-07-22 · 0 条\"></i><i class=\"h0\" title=\"2026-07-23 · 0 条\"></i><i class=\"h0\" title=\"2026-07-24 · 0 条\"></i><i class=\"h0\" title=\"2026-07-25 · 0 条\"></i><i class=\"h0\" title=\"2026-07-26 · 0 条\"></i><i class=\"h0\" title=\"2026-07-27 · 0 条\"></i><i class=\"h0\" title=\"2026-07-28 · 0 条\"></i><i class=\"h0\" title=\"2026-07-29 · 0 条\"></i><i class=\"h0\" title=\"2026-07-30 · 0 条\"></i><i class=\"h0\" title=\"2026-07-31 · 0 条\"></i><i class=\"h0\" title=\"2026-08-01 · 0 条\"></i><i class=\"h0\" title=\"2026-08-02 · 0 条\"></i><i class=\"h0\" title=\"2026-08-03 · 0 条\"></i><i class=\"h0\" title=\"2026-08-04 · 0 条\"></i><i class=\"h0\" title=\"2026-08-05 · 0 条\"></i><i class=\"h0\" title=\"2026-08-06 · 0 条\"></i><i class=\"h0\" title=\"2026-08-07 · 0 条\"></i><i class=\"h0\" title=\"2026-08-08 · 0 条\"></i><i class=\"h0\" title=\"2026-08-09 · 0 条\"></i><i class=\"h0\" title=\"2026-08-10 · 0 条\"></i><i class=\"h0\" title=\"2026-08-11 · 0 条\"></i><i class=\"h0\" title=\"2026-08-12 · 0 条\"></i><i class=\"h0\" title=\"2026-08-13 · 0 条\"></i><i class=\"h0\" title=\"2026-08-14 · 0 条\"></i><i class=\"h0\" title=\"2026-08-15 · 0 条\"></i><i class=\"h0\" title=\"2026-08-16 · 0 条\"></i><i class=\"h0\" title=\"2026-08-17 · 0 条\"></i><i class=\"h0\" title=\"2026-08-18 · 0 条\"></i><i class=\"h0\" title=\"2026-08-19 · 0 条\"></i><i class=\"h0\" title=\"2026-08-20 · 0 条\"></i><i class=\"h0\" title=\"2026-08-21 · 0 条\"></i><i class=\"h0\" title=\"2026-08-22 · 0 条\"></i><i class=\"h0\" title=\"2026-08-23 · 0 条\"></i><i class=\"h0\" title=\"2026-08-24 · 0 条\"></i><i class=\"h0\" title=\"2026-08-25 · 0 条\"></i><i class=\"h0\" title=\"2026-08-26 · 0 条\"></i><i class=\"h0\" title=\"2026-08-27 · 0 条\"></i><i class=\"h0\" title=\"2026-08-28 · 0 条\"></i><i class=\"h0\" title=\"2026-08-29 · 0 条\"></i><i class=\"h0\" title=\"2026-08-30 · 0 条\"></i><i class=\"h0\" title=\"2026-08-31 · 0 条\"></i><i class=\"h0\" title=\"2026-09-01 · 0 条\"></i><i class=\"h0\" title=\"2026-09-02 · 0 条\"></i><i class=\"h0\" title=\"2026-09-03 · 0 条\"></i><i class=\"h0\" title=\"2026-09-04 · 0 条\"></i><i class=\"h0\" title=\"2026-09-05 · 0 条\"></i><i class=\"h0\" title=\"2026-09-06 · 0 条\"></i><i class=\"h0\" title=\"2026-09-07 · 0 条\"></i><i class=\"h0\" title=\"2026-09-08 · 0 条\"></i><i class=\"h0\" title=\"2026-09-09 · 0 条\"></i><i class=\"h0\" title=\"2026-09-10 · 0 条\"></i><i class=\"h0\" title=\"2026-09-11 · 0 条\"></i><i class=\"h0\" title=\"2026-09-12 · 0 条\"></i><i class=\"h0\" title=\"2026-09-13 · 0 条\"></i><i class=\"h0\" title=\"2026-09-14 · 0 条\"></i><i class=\"h0\" title=\"2026-09-15 · 0 条\"></i><i class=\"h0\" title=\"2026-09-16 · 0 条\"></i><i class=\"h0\" title=\"2026-09-17 · 0 条\"></i><i class=\"h0\" title=\"2026-09-18 · 0 条\"></i><i class=\"h0\" title=\"2026-09-19 · 0 条\"></i><i class=\"h0\" title=\"2026-09-20 · 0 条\"></i><i class=\"h0\" title=\"2026-09-21 · 0 条\"></i><i class=\"h0\" title=\"2026-09-22 · 0 条\"></i><i class=\"h0\" title=\"2026-09-23 · 0 条\"></i><i class=\"h0\" title=\"2026-09-24 · 0 条\"></i><i class=\"h0\" title=\"2026-09-25 · 0 条\"></i><i class=\"h0\" title=\"2026-09-26 · 0 条\"></i><i class=\"h0\" title=\"2026-09-27 · 0 条\"></i><i class=\"h0\" title=\"2026-09-28 · 0 条\"></i><i class=\"h0\" title=\"2026-09-29 · 0 条\"></i><i class=\"h0\" title=\"2026-09-30 · 0 条\"></i><i class=\"h0\" title=\"2026-10-01 · 0 条\"></i><i class=\"h0\" title=\"2026-10-02 · 0 条\"></i><i class=\"h0\" title=\"2026-10-03 · 0 条\"></i><i class=\"h0\" title=\"2026-10-04 · 0 条\"></i><i class=\"h0\" title=\"2026-10-05 · 0 条\"></i><i class=\"h0\" title=\"2026-10-06 · 0 条\"></i><i class=\"h0\" title=\"2026-10-07 · 0 条\"></i><i class=\"h0\" title=\"2026-10-08 · 0 条\"></i><i class=\"h0\" title=\"2026-10-09 · 0 条\"></i><i class=\"h0\" title=\"2026-10-10 · 0 条\"></i><i class=\"h0\" title=\"2026-10-11 · 0 条\"></i><i class=\"h0\" title=\"2026-10-12 · 0 条\"></i><i class=\"h0\" title=\"2026-10-13 · 0 条\"></i><i class=\"h0\" title=\"2026-10-14 · 0 条\"></i><i class=\"h0\" title=\"2026-10-15 · 0 条\"></i><i class=\"h0\" title=\"2026-10-16 · 0 条\"></i><i class=\"h0\" title=\"2026-10-17 · 0 条\"></i><i class=\"h0\" title=\"2026-10-18 · 0 条\"></i><i class=\"h0\" title=\"2026-10-19 · 0 条\"></i><i class=\"h0\" title=\"2026-10-20 · 0 条\"></i><i class=\"h0\" title=\"2026-10-21 · 0 条\"></i><i class=\"h0\" title=\"2026-10-22 · 0 条\"></i><i class=\"h0\" title=\"2026-10-23 · 0 条\"></i><i class=\"h0\" title=\"2026-10-24 · 0 条\"></i><i class=\"h0\" title=\"2026-10-25 · 0 条\"></i><i class=\"h0\" title=\"2026-10-26 · 0 条\"></i><i class=\"h0\" title=\"2026-10-27 · 0 条\"></i><i class=\"h0\" title=\"2026-10-28 · 0 条\"></i><i class=\"h0\" title=\"2026-10-29 · 0 条\"></i><i class=\"h0\" title=\"2026-10-30 · 0 条\"></i><i class=\"h0\" title=\"2026-10-31 · 0 条\"></i><i class=\"h0\" title=\"2026-11-01 · 0 条\"></i><i class=\"h0\" title=\"2026-11-02 · 0 条\"></i><i class=\"h0\" title=\"2026-11-03 · 0 条\"></i><i class=\"h0\" title=\"2026-11-04 · 0 条\"></i><i class=\"h0\" title=\"2026-11-05 · 0 条\"></i><i class=\"h0\" title=\"2026-11-06 · 0 条\"></i><i class=\"h0\" title=\"2026-11-07 · 0 条\"></i><i class=\"h0\" title=\"2026-11-08 · 0 条\"></i><i class=\"h0\" title=\"2026-11-09 · 0 条\"></i><i class=\"h0\" title=\"2026-11-10 · 0 条\"></i><i class=\"h0\" title=\"2026-11-11 · 0 条\"></i><i class=\"h0\" title=\"2026-11-12 · 0 条\"></i><i class=\"h0\" title=\"2026-11-13 · 0 条\"></i><i class=\"h0\" title=\"2026-11-14 · 0 条\"></i><i class=\"h0\" title=\"2026-11-15 · 0 条\"></i><i class=\"h0\" title=\"2026-11-16 · 0 条\"></i><i class=\"h0\" title=\"2026-11-17 · 0 条\"></i><i class=\"h0\" title=\"2026-11-18 · 0 条\"></i><i class=\"h0\" title=\"2026-11-19 · 0 条\"></i><i class=\"h0\" title=\"2026-11-20 · 0 条\"></i><i class=\"h0\" title=\"2026-11-21 · 0 条\"></i><i class=\"h0\" title=\"2026-11-22 · 0 条\"></i><i class=\"h0\" title=\"2026-11-23 · 0 条\"></i><i class=\"h0\" title=\"2026-11-24 · 0 条\"></i><i class=\"h0\" title=\"2026-11-25 · 0 条\"></i><i class=\"h0\" title=\"2026-11-26 · 0 条\"></i><i class=\"h0\" title=\"2026-11-27 · 0 条\"></i><i class=\"h0\" title=\"2026-11-28 · 0 条\"></i><i class=\"h0\" title=\"2026-11-29 · 0 条\"></i><i class=\"h0\" title=\"2026-11-30 · 0 条\"></i><i class=\"h0\" title=\"2026-12-01 · 0 条\"></i><i class=\"h0\" title=\"2026-12-02 · 0 条\"></i><i class=\"h0\" title=\"2026-12-03 · 0 条\"></i><i class=\"h0\" title=\"2026-12-04 · 0 条\"></i><i class=\"h0\" title=\"2026-12-05 · 0 条\"></i><i class=\"h0\" title=\"2026-12-06 · 0 条\"></i><i class=\"h0\" title=\"2026-12-07 · 0 条\"></i><i class=\"h0\" title=\"2026-12-08 · 0 条\"></i><i class=\"h0\" title=\"2026-12-09 · 0 条\"></i><i class=\"h0\" title=\"2026-12-10 · 0 条\"></i><i class=\"h0\" title=\"2026-12-11 · 0 条\"></i><i class=\"h0\" title=\"2026-12-12 · 0 条\"></i><i class=\"h0\" title=\"2026-12-13 · 0 条\"></i><i class=\"h0\" title=\"2026-12-14 · 0 条\"></i><i class=\"h0\" title=\"2026-12-15 · 0 条\"></i></div>\n","</section></main>\n","<script id=\"backgrounds\" type=\"application/json\">{\"day\": [], \"night\": []}</script><script id=\"tracks\" type=\"application/json\">[]</script><script id=\"announcements\" type=\"application/json\">[]</script><script id=\"pet-lines\" type=\"application/json\">[\"\\u613f\\u4f60\\u4eca\\u5929\\u8bfb\\u5230\\u559c\\u6b22\\u7684\\u53e5\\u5b50\\u3002\", \"\\u7d2f\\u4e86\\u5c31\\u671b\\u4e00\\u671b\\u7a97\\u5916\\u5427\\u3002\"]</script>\n","<dialog id=\"lightbox\"><form method=\"dialog\"><button>关闭</button></form><img alt=\"\"><div class=\"actions\"><button data-photo-step=\"-1\">上一张</button><span></span><button data-photo-step=\"1\">下一张</button></div></dialog>\n","<div id=\"player\" class=\"vinyl-float\" hidden aria-label=\"悬浮黑胶播放器\">\n","<div class=\"vf-drawer\" id=\"vf-drawer\" hidden>\n","<div class=\"vf-drawer-head\">\n","<span class=\"vf-tag\">VINYL // DECK</span>\n","<div class=\"vf-head-actions\">\n","<button type=\"button\" id=\"vf-fold\" aria-label=\"收起为迷你黑胶\" title=\"收起为迷你黑胶\">─</button>\n","<button type=\"button\" id=\"stop\" aria-label=\"关闭音乐\" title=\"关闭播放器\">×</button>\n","<div class=\"vf-drawer-lyric\" id=\"vf-lyric\"></div>\n","<div class=\"vf-seek-row\"><time id=\"vf-elapsed\">00:00</time><input id=\"vf-seek\" type=\"range\" min=\"0\" max=\"100\" value=\"0\" step=\".1\" aria-label=\"播放进度\"><time id=\"vf-duration\">--:--</time></div>\n","<div class=\"vf-drawer-controls\">\n","<button type=\"button\" id=\"previous\" aria-label=\"上一首\" title=\"上一首\">◀</button>\n","<button type=\"button\" id=\"vf-play-sub\" aria-label=\"播放\" title=\"播放/暂停\">▶</button>\n","<button type=\"button\" id=\"next\" aria-label=\"下一首\" title=\"下一首\">▶|</button>\n","<button type=\"button\" id=\"order\" aria-label=\"切换播放模式\" title=\"播放模式\">顺序</button>\n","<button type=\"button\" id=\"queue-open\" aria-label=\"查看播放队列\" title=\"播放队列\">队列</button>\n","<label class=\"vf-vol-row\"><span class=\"vf-vol-label\">VOL</span><input id=\"vf-volume\" type=\"range\" min=\"0\" max=\"1\" step=\".01\" value=\".65\" aria-label=\"音量\"></label>\n","<div class=\"vf-pill\" id=\"vf-pill\">\n","<button type=\"button\" class=\"vf-disc\" id=\"vf-disc\" aria-label=\"展开或收起迷你播放器\" title=\"点击切换展开/收起 · 可拖拽移动\">\n","<svg class=\"vf-ring\" viewBox=\"0 0 56 56\" aria-hidden=\"true\"><circle class=\"vf-ring-bg\" cx=\"28\" cy=\"28\" r=\"26\"/><circle class=\"vf-ring-fg\" id=\"vf-ring-fg\" cx=\"28\" cy=\"28\" r=\"26\"/></svg>\n","<span class=\"vf-platter\"><img id=\"vf-cover\" src=\"/static/disc.webp\" alt=\"\" draggable=\"false\"><i class=\"vf-spindle\" aria-hidden=\"true\"></i></span>\n","</button>\n","<div class=\"vf-info\"><a href=\"/explore/music/\" id=\"playing\"></a><small id=\"verse\"></small></div>\n","<div class=\"vf-actions\">\n","<button type=\"button\" id=\"vf-play\" aria-label=\"播放\" title=\"播放/暂停\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M7 4v16l13-8Z\"/></svg></button>\n","<button type=\"button\" id=\"vf-next\" aria-label=\"下一首\" title=\"下一首\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"m6 5 10 7-10 7Zm12 0v14h2V5z\"/></svg></button>\n","<button type=\"button\" id=\"vf-expand\" aria-label=\"展开控制台\" title=\"更多控制\" aria-expanded=\"false\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" d=\"M6 15l6-6 6 6\"/></svg></button>\n","<audio preload=\"none\"></audio>\n","<button id=\"companion\" class=\"cat\" data-size=\"42\" data-interval=\"0\" data-effects=\"0\" aria-label=\"打开随身工具\" title=\"随身工具 · 可拖动\">\n","<svg viewBox=\"0 0 52 52\"><path fill=\"#11294a\" stroke=\"#92dbff\" d=\"M7 23 8 4 21 14Q26 12 31 14L45 4 46 23Q53 45 26 47 0 46 7 23Z\"/><g fill=\"#c8fa32\" stroke=\"none\"><ellipse cx=\"18\" cy=\"28\" rx=\"2.3\" ry=\"4\"/><ellipse cx=\"34\" cy=\"28\" rx=\"2.3\" ry=\"4\"/></g><path d=\"M23 35Q26 39 29 35\" stroke=\"#fff\"/></svg>\n","</button><output id=\"bubble\" hidden></output>\n","<dialog id=\"toolbox\"><form method=\"dialog\"><button class=\"close\">关闭 ×</button></form><h2>随身工具</h2>\n","<p id=\"pet-text\">你好，今天想读点什么？</p><div class=\"actions\"><button id=\"feed\">喂食</button><button id=\"pet-chat\">聊一句</button><button id=\"random\">随机阅读</button></div>\n","<details><summary>本机待办</summary><form id=\"todo\"><input maxlength=\"140\" required placeholder=\"写下待办\"><button class=\"btn\">添加</button></form><div id=\"tasks\"></div></details>\n","<details><summary>计算器</summary><div id=\"calc\"><output>0</output></div></details>\n","<div class=\"actions\"><button onclick=\"window.scrollTo({top:0,behavior:'smooth'})\">回到顶部</button><button id=\"hide-pet\">本次收起</button></div></dialog>\n","<footer class=\"wrap gr-footer\">\n","<div class=\"foot-left\">\n","<svg class=\"globe-mark\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"18\" r=\"15\" stroke=\"currentColor\" stroke-width=\"1.3\"/><ellipse cx=\"18\" cy=\"18\" rx=\"7.5\" ry=\"15\" stroke=\"currentColor\" stroke-width=\"1.1\"/><path d=\"M3 18h30M5.5 10.5h25M5.5 25.5h25M18 3v30\" stroke=\"currentColor\" stroke-width=\"1\"/></svg>\n","<span class=\"px-meta\">© 2026 DDDF152 // THOUGHT ARCHIVE</span>\n","<div class=\"foot-right\">\n","<i class=\"gr-barcode\" aria-hidden=\"true\"></i>\n","<span class=\"foot-code\" aria-hidden=\"true\">LOG // 06</span>\n","<button type=\"button\" class=\"foot-top\" onclick=\"scrollTo({top:0,behavior:'smooth'})\">TOP ↑</button>\n","</footer>\n","</body></html>\n","<title>留言板 · DDDF152</title>\n","<a href=\"/about/\" >关于</a></nav>\n","<section class=\"panel\"><div class=\"kicker\">GUESTBOOK</div><h1>留言板</h1><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"board\" data-author=\"DDDF152\">\n","<form id=\"respond\" hidden>\n","<input name=\"nickname\" maxlength=\"32\" aria-label=\"昵称\" placeholder=\"你的昵称\" required>\n","<textarea name=\"text\" maxlength=\"1500\" rows=\"4\" aria-label=\"内容\" placeholder=\"写下你的想法……\" required></textarea>\n","<button class=\"btn\">提交留言</button>\n","<small>审核后公开昵称和内容。本站用随机浏览器标识记录互动，在本页提醒你查看回复。请勿填写私人信息。</small></form>\n","<p role=\"status\">正在连接互动服务…</p><div id=\"responses-list\"></div>\n","<button type=\"button\" id=\"load-more\" hidden>查看更多</button></div>\n","</section>\n","<title>灵境 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">CREATIVE WORKSHOP</div><h1>灵境</h1>\n","<div class=\"actions taglist\"><a href=\"/lab/2026-12/\" aria-current=\"true\">2026-12</a></div>\n","<div class=\"actions\"><button class=\"btn\" data-mode=\"bottles\">记忆瓶</button><button data-mode=\"stars\">星图</button></div>\n","<div id=\"memory\" class=\"bottles\"><p>本月还没有发布内容。</p></div>\n","<section class=\"panel\"><h2>2026-12 的留言簿</h2><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"lab-2026-12\" data-author=\"DDDF152\">\n","</section></section></main>\n","<title>杂谈 · DDDF152</title>\n","<script id=\"search-index\" type=\"application/json\">{}</script>\n","<section class=\"wrap subpage\"><div class=\"kicker\">CHATTER</div><h1>杂谈</h1>\n","<form class=\"findrow\"><input name=\"q\" type=\"search\" aria-label=\"搜索\" placeholder=\"搜索杂谈\" value=\"\">\n","<select aria-label=\"排序\" name=\"sort\"><option value=\"\">最新在前</option><option value=\"old\" >最早在前</option></select><button class=\"btn\">查找</button>\n","<a href=\"/read/chatter/\">重置</a></form>\n","<div class=\"masonry\">\n","<p>暂无杂谈。</p></div></section></main>\n","<title>说说 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">MOMENT</div><h1>说说</h1>\n","<form class=\"findrow\"><input name=\"q\" type=\"search\" aria-label=\"搜索\" placeholder=\"搜索说说\" value=\"\">\n","<a href=\"/read/moment/\">重置</a></form>\n","<div class=\"flow\">\n","<p>暂无说说。</p></div></section></main>\n","<title>每日选刊 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">DAILY</div><h1>每日选刊</h1>\n","<form class=\"findrow\"><input name=\"q\" type=\"search\" aria-label=\"搜索\" placeholder=\"搜索每日选刊\" value=\"\">\n","<input type=\"date\" aria-label=\"翻阅日期\" name=\"date\" value=\"\"><button class=\"btn\">查找</button>\n","<a href=\"/read/daily/\">重置</a></form>\n","<p>暂无每日选刊。</p></div></section></main>\n","<title>项目 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">PROJECTS</div><h1>项目</h1>\n","<form class=\"findrow\"><input name=\"q\" value=\"\" type=\"search\" aria-label=\"关键词\" placeholder=\"搜索名称、描述或分组\">\n","<button class=\"btn\">查找</button><a href=\"/explore/projects/\">全部</a>\n","</form>\n","<div class=\"tiles\"><p>暂时没有匹配的项目内容。</p></div>\n","<title>友链 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">FRIENDS</div><h1>友链</h1>\n","<button class=\"btn\">查找</button><a href=\"/explore/friends/\">全部</a>\n","<div class=\"tiles\"><p>暂时没有匹配的友链内容。</p></div>\n","<section class=\"panel\">\n","<h2>申请友链</h2><p>按下面的格式留言，博主审核后可将你的网站加入友链。</p><pre>站点名：\n","网址：\n","简介：\n","头像：</pre><button class=\"btn\" data-copy=\"站点名：\n","头像：\">复制申请格式</button>\n","<h2>留言</h2><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"friends\" data-author=\"DDDF152\">\n","<title>照片墙 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">PHOTOWALL</div><h1>照片墙</h1>\n","<button class=\"btn\">查找</button><a href=\"/explore/photowall/\">全部</a>\n","<div class=\"actions taglist\"></div>\n","<div class=\"tiles\"><p>暂时没有匹配的照片墙内容。</p></div>\n","<title>音乐 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">MUSIC</div><h1>音乐</h1>\n","<button class=\"btn\">查找</button><a href=\"/explore/music/\">全部</a>\n","<div class=\"tiles\"><p>暂时没有匹配的音乐内容。</p></div>\n","<section class=\"tile\"><h2>播放与歌词</h2><p id=\"lyrics\">选一首歌开始播放。</p></section>\n","<div id=\"responses\" data-topic=\"music\" data-author=\"DDDF152\">\n"],"paths":{"/about/":[0,1,2,3,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,33,34,35,36,37,38,8,39,40,8,41,42,43,8,44,45,46,47,48,8,49,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/messages/":[0,1,2,97,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,99,100,101,102,103,104,105,106,107,8,8,108,49,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/lab/":[0,1,2,109,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,110,111,112,113,114,115,101,102,103,104,105,106,107,8,8,108,116,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/read/chatter/":[0,1,2,117,4,5,6,7,8,8,8,9,10,11,8,118,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,119,120,121,122,8,8,123,124,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/read/moment/":[0,1,2,125,4,5,6,7,8,8,8,9,10,11,8,118,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,126,127,121,128,8,8,129,130,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/read/daily/":[0,1,2,131,4,5,6,7,8,8,8,9,10,11,8,118,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,132,133,134,135,8,8,129,136,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/explore/projects/":[0,1,2,137,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,138,139,140,141,8,142,8,49,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/explore/friends/":[0,1,2,143,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,144,139,145,141,8,146,8,147,148,149,150,151,149,150,152,153,154,101,102,103,104,105,106,107,8,8,108,116,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/explore/photowall/":[0,1,2,155,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,156,139,157,141,158,159,8,49,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96],"/explore/music/":[0,1,2,160,4,5,6,7,8,8,8,9,10,11,8,8,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,8,29,30,31,32,98,34,35,36,37,38,8,39,161,139,162,141,8,163,164,147,8,153,165,101,102,103,104,105,106,107,8,8,108,116,50,51,52,53,54,55,56,57,58,45,45,59,60,61,62,63,64,65,66,45,67,45,68,69,70,71,72,73,74,75,76,77,45,45,78,45,79,80,81,82,83,8,84,85,86,8,87,88,89,90,8,8,45,91,92,93,8,94,45,95,96]}};
const pages={};
function unpackMenu(data){
  if(!data?.paths)return;
  for(const [path,ids] of Object.entries(data.paths)){
    pages[path]=ids.map(i=>data.chunks[i]).join('');
  }
}
if(menuBundle)unpackMenu(menuBundle);
else fetch('/static/nav-pages.json?v=perf2',{priority:'low'}).then(r=>r.json()).then(unpackMenu).catch(()=>{});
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
  if(pending?.href===u.href||(audio.paused&&!(a.closest('header')&&(pages[u.pathname]||(!u.search&&indexes.has(u.pathname)))))){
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

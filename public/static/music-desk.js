const soundDesk=(()=>{
  const $=byId, pane=$('music-pane'), editor=$('music-edit'), browser=$('music-browser');
  const api=data=>call('',data,'/api/studio/music');
  const fields=['title','artist','url','cover','priority','lyrics'];
  let tracks=[],current=null,count=30,busy=false,dirty=false,scope='all';
  const selected=new Set();

  function feedback(text,error=false){
    $('music-note').textContent=text;
    $('music-note').style.color=error?'#9d2241':'';
  }
  const leave=()=>!busy&&(!dirty||confirm('放弃未保存的歌曲修改？'));
  window.addEventListener('beforeunload',e=>{if(busy||dirty){e.preventDefault();e.returnValue=''}});

  async function task(job){
    if(busy)return;
    busy=true;pane.inert=true;$('music-open').disabled=true;
    if($('music-quick-add'))$('music-quick-add').disabled=true;
    if($('music-batch-upload'))$('music-batch-upload').disabled=true;
    feedback('正在处理…');
    try{feedback(await job()||'')}catch(e){feedback(e.message||'处理失败，请重试。',true)}
    finally{
      busy=false;pane.inert=false;$('music-open').disabled=false;
      if($('music-quick-add'))$('music-quick-add').disabled=false;
      if($('music-batch-upload'))$('music-batch-upload').disabled=false;
    }
  }
  function button(label,action){
    const b=el('button',label);b.className='secondary';b.onclick=action;return b;
  }
  function parseFileName(name){
    const base=name.replace(/\.[^.]+$/,'').trim();
    const parts=base.split(/\s+-\s+/);
    if(parts.length>=2){
      return {artist:parts[0].trim().slice(0,200),title:parts.slice(1).join(' - ').trim().slice(0,180)};
    }
    return {artist:'',title:base.slice(0,180)};
  }
  function filtered(){
    const q=$('music-filter').value.trim().toLowerCase();
    return tracks.filter(t=>{
      if(scope==='public'&&t.hidden)return false;
      if(scope==='hidden'&&!t.hidden)return false;
      return [t.title,t.artist].join(' ').toLowerCase().includes(q);
    });
  }
  function syncBatchBar(visibleItems){
    const bar=$('music-batch');
    if(!bar)return;
    bar.hidden=!visibleItems.length;
    const validIds=new Set(tracks.map(t=>t.id));
    for(const id of [...selected])if(!validIds.has(id))selected.delete(id);
    const shown=visibleItems.slice(0,count);
    const shownSelected=shown.filter(t=>selected.has(t.id)).length;
    $('music-select-all').checked=shown.length>0&&shownSelected===shown.length;
    $('music-selected').textContent='已选 '+selected.size+' 首';
    const disabled=selected.size===0;
    for(const id of ['music-batch-show','music-batch-hide','music-batch-pin','music-batch-remove']){
      if($(id))$(id).disabled=disabled;
    }
  }
  function render(){
    const items=filtered();
    $('music-total').textContent=items.length+' 首 R2 曲目';
    $('music-more').hidden=items.length<=count;
    const rows=$('music-rows');rows.replaceChildren();
    for(const t of items.slice(0,count)){
      const li=el('li','');
      const pick=el('input','');
      pick.type='checkbox';pick.className='row-pick';pick.checked=selected.has(t.id);
      pick.setAttribute('aria-label','选择 '+t.title);
      pick.onchange=()=>{if(pick.checked)selected.add(t.id);else selected.delete(t.id);syncBatchBar(items)};
      const label=el('span',t.title+(t.artist?' · '+t.artist:''));
      const badge=el('small',t.hidden?'未公开 · R2':'公开 · R2');
      li.append(pick,label,badge,button('编辑',()=>edit(t)));
      rows.append(li);
    }
    if(!items.length){
      const empty=el('li','');
      empty.textContent='R2 曲库为空，点击「＋ 添加歌曲」或「＋ 批量上传到 R2」添加你自己的音乐。';
      rows.append(empty);
    }
    syncBatchBar(items);
  }
  function edit(track){
    current=track;dirty=false;editor.hidden=!track;browser.hidden=!!track;
    $('music-new').hidden=!!track;
    const purgeBtn=$('music-purge-r2');if(purgeBtn)purgeBtn.hidden=!!track;
    for(const name of fields)$('music-'+name).value=track?.[name]??(name==='priority'?(track?.id?0:10):'');
    for(const name of ['file','picture','lrc'])$('music-'+name).value='';
    $('music-hidden').checked=!!track?.hidden;
    $('music-remove').hidden=!track?.id;
    $('music-caption').textContent=track?.id?'编辑 R2 歌曲':'新增 R2 歌曲';
    feedback('');
    if(track)$('music-title').focus();
  }
  function reset(){
    tracks=[];selected.clear();scope='all';edit(null);pane.hidden=true;$('music-open').textContent='管理曲库';
    for(const b of document.querySelectorAll('[data-music-scope]'))b.setAttribute('aria-pressed',String(b.dataset.musicScope==='all'));
    $('music-filter').value='';
    $('music-rows').replaceChildren();
  }
  async function load(){
    const data=await api();tracks=data.items;
    render();pane.hidden=false;$('music-open').textContent='收起曲库';
  }
  async function upload(file,kind,labelPrefix=''){
    const ext=file.name.split('.').pop().toLowerCase().replace(/^jpeg$/,'jpg');
    const audio=kind==='file',limit=audio?60:5;
    if(!(audio?['mp3','wav','m4a','flac','ogg']:['png','jpg','gif','webp']).includes(ext)||!file.size||file.size>limit*1024*1024)
      throw Error(file.name+' 格式或大小不支持（最大 '+limit+' MB）。');
    feedback((labelPrefix||'正在上传 ')+file.name+' …');
    const res=await fetch('/api/studio/audio?ext='+ext,{method:'POST',headers:{Authorization:'Bearer '+key.value.trim()},body:file});
    const result=await res.json();if(!res.ok)throw Error(result.error);return result.url;
  }

  $('music-open').onclick=()=>{if(pane.hidden)task(load);else if(leave())reset()};
  if($('music-quick-add'))$('music-quick-add').onclick=()=>task(async()=>{if(pane.hidden)await load();edit({});return ''});
  if($('music-batch-upload'))$('music-batch-upload').onclick=()=>{$('music-multi-files').click()};
  $('music-multi-files').onchange=()=>{
    const files=[...$('music-multi-files').files];
    $('music-multi-files').value='';
    if(!files.length)return;
    task(async()=>{
      if(pane.hidden)await load();
      edit(null);
      let ok=0;
      for(let i=0;i<files.length;i++){
        const file=files[i];
        const url=await upload(file,'file','批量上传 ('+(i+1)+'/'+files.length+') ');
        const meta=parseFileName(file.name);
        await api({action:'save',title:meta.title||file.name,artist:meta.artist,url,cover:'',priority:10,lyrics:'',hidden:false});
        ok++;
      }
      await load();
      if(typeof overview==='function')await overview();
      return '批量上传完成：成功上线 '+ok+' / '+files.length+' 首 R2 歌曲。';
    });
  };
  if($('music-purge-r2'))$('music-purge-r2').onclick=()=>{
    if(!confirm('确定永久删除 R2 中的所有音乐与音乐封面文件？\n（不会影响博客文章插图和壁纸，删除后无法恢复。）'))return;
    task(async()=>{
      const r=await api({action:'purge_r2_music'});
      selected.clear();
      await load();
      if(typeof overview==='function')await overview();
      return '已清空 R2 音乐：删除 '+r.deletedFiles+' 个文件，清理 '+r.updatedTracks+' 条曲目记录。';
    });
  };
  for(const b of document.querySelectorAll('[data-music-scope]')){
    b.onclick=()=>{
      scope=b.dataset.musicScope;count=30;
      for(const x of document.querySelectorAll('[data-music-scope]'))x.setAttribute('aria-pressed',String(x===b));
      render();
    };
  }
  $('music-select-all').onchange=e=>{
    const items=filtered().slice(0,count);
    for(const t of items){if(e.target.checked)selected.add(t.id);else selected.delete(t.id)}
    render();
  };
  async function runBatch(op,label,danger=false){
    const ids=[...selected];
    if(!ids.length)return;
    if(danger&&!confirm('确定批量删除选中的 '+ids.length+' 首歌曲并物理释放对应 R2 存储空间？删除后无法恢复。'))return;
    if(!danger&&!confirm('确定对选中的 '+ids.length+' 首歌曲执行「'+label+'」？'))return;
    await task(async()=>{
      const r=await api({action:'batch',op,ids,deleteFile:op==='remove'});
      if(op==='remove')selected.clear();
      await load();
      if(typeof overview==='function')await overview();
      return '批量「'+label+'」完成：共处理 '+r.affected+' 首'+(r.deletedFiles?'，释放 '+r.deletedFiles+' 个 R2 文件':'')+'。';
    });
  }
  $('music-batch-show').onclick=()=>runBatch('show','公开');
  $('music-batch-hide').onclick=()=>runBatch('hide','隐藏');
  $('music-batch-pin').onclick=()=>runBatch('pin','置顶');
  $('music-batch-remove').onclick=()=>runBatch('remove','删除并释放 R2',true);

  $('music-new').onclick=()=>edit({});
  $('music-file').onchange=()=>{
    const file=$('music-file').files[0];
    if(file){
      const meta=parseFileName(file.name);
      if(!$('music-title').value.trim())$('music-title').value=meta.title;
      if(!$('music-artist').value.trim()&&meta.artist)$('music-artist').value=meta.artist;
    }
    dirty=true;
  };
  $('music-filter').oninput=()=>{count=30;render()};
  $('music-more').onclick=()=>{count+=30;render()};
  editor.oninput=()=>{dirty=true};
  $('music-cancel').onclick=()=>{if(leave())edit(null)};
  $('music-lrc').onchange=()=>task(async()=>{
    const file=$('music-lrc').files[0];if(!file)return;
    if(file.size>200000)throw Error('歌词文件过大。');
    const value=await file.text();if(value.length>50000)throw Error('歌词不能超过 5 万字。');
    $('music-lyrics').value=value;dirty=true;return '已读取歌词，保存后生效。';
  });
  $('music-save').onclick=()=>task(async()=>{
    const data={action:'save',id:current.id,hidden:$('music-hidden').checked};
    for(const name of fields)data[name]=$('music-'+name).value.trim();
    if(!data.title)throw Error('请先填写歌名。');
    if(!data.url&&!$('music-file').files[0])throw Error('请选择要上传到 R2 的本地音频文件。');
    for(const [kind,field] of [['file','url'],['picture','cover']]){
      const input=$('music-'+kind);
      if(input.files[0]){
        data[field]=$('music-'+field).value=await upload(input.files[0],kind);input.value='';
      }
    }
    await api(data);edit(null);await load();if(typeof overview==='function')await overview();
    return '已保存并上线到 R2 曲库，刷新博客即可播放。';
  });
  $('music-remove').onclick=()=>{
    if(confirm('移除该歌曲并同时删除它占用的 R2 音频文件？'))task(async()=>{
      await api({action:'remove',id:current.id,deleteFile:true});
      selected.delete(current.id);
      edit(null);await load();
      if(typeof overview==='function')await overview();
      return '已移除并释放对应 R2 存储空间。';
    });
  };
  return {reset,leave,load};
})();

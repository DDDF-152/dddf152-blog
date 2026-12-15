const soundDesk=(()=>{
  const $=byId, pane=$('music-pane'), editor=$('music-edit'), browser=$('music-browser');
  const api=data=>call('',data,'/api/studio/music');
  const fields=['title','artist','number','url','cover','priority','lyrics'];
  let tracks=[],current=null,count=30,busy=false,dirty=false,scope='all';
  function feedback(text,error=false){
    $('music-note').textContent=text;
    $('music-note').style.color=error?'#9d2241':'';
  }
  const leave=()=>!busy&&(!dirty||confirm('放弃未保存的歌曲修改？'));
  window.addEventListener('beforeunload',e=>{if(busy||dirty){e.preventDefault();e.returnValue=''}});
  async function task(job){
    if(busy)return;
    busy=true;pane.inert=true;$('music-open').disabled=true;
    feedback('正在处理…');
    try{feedback(await job()||'')}catch(e){feedback(e.message||'处理失败，请重试。',true)}
    finally{busy=false;pane.inert=false;$('music-open').disabled=false}
  }
  function number(value,kind){
    if(!value)return '';
    const v=value.trim();
    if(/163cn\.tv/i.test(v))throw Error('手机短链不含歌曲 ID，请先在浏览器打开短链，复制跳转后带 id=数字 的完整链接。');
    const n=v.match(/^\d+$/)?.[0]||v.match(/[?&#]id=(\d+)/)?.[1];
    if(!n||(/playlist/.test(v)&&kind==='song')||(/\/song\?/.test(v)&&kind==='list'))throw Error('请检查网易云链接或数字 ID。');
    return n;
  }
  function button(label,action){
    const b=el('button',label);b.className='secondary';b.onclick=action;return b;
  }
  function render(){
    const q=$('music-filter').value.trim().toLowerCase();
    const items=tracks.filter(t=>{
      const isCustom=Boolean(t.url);
      if(scope==='custom'&&!isCustom)return false;
      if(scope==='netease'&&isCustom)return false;
      return [t.title,t.artist,t.number].join(' ').toLowerCase().includes(q);
    });
    $('music-total').textContent=items.length+' 首';
    $('music-more').hidden=items.length<=count;
    const rows=$('music-rows');rows.replaceChildren();
    for(const t of items.slice(0,count)){
      const li=el('li','');
      li.append(el('span',t.title+' · '+(t.artist||'未知歌手')),el('small',t.hidden?'未公开':t.url?.startsWith('/')?'R2':t.url?'直链':'网易云'),
        button('编辑',()=>edit(t)));
      rows.append(li);
    }
    if(!items.length){
      const empty=el('li','');
      empty.textContent=scope==='custom'?'还没有你自己添加的歌曲，点击上方「＋ 添加歌曲」上传音频或填写直链。':'没有匹配的歌曲。';
      rows.append(empty);
    }
  }
  function edit(track){
    current=track;dirty=false;editor.hidden=!track;browser.hidden=!!track;
    $('music-new').hidden=!!track;$('music-import').hidden=!!track;
    const purgeBtn=$('music-purge-r2');if(purgeBtn)purgeBtn.hidden=!!track;
    for(const name of fields)$('music-'+name).value=track?.[name]??(name==='priority'?(track?.id?0:10):'');
    for(const name of ['file','picture','lrc'])$('music-'+name).value='';
    $('music-hidden').checked=!!track?.hidden;
    $('music-remove').hidden=!track?.id;
    $('music-remove').textContent=track?.id?.startsWith('n:')?'恢复歌单原信息':'移除歌曲并释放 R2';
    $('music-caption').textContent=track?.id?'编辑歌曲':'新增歌曲（上传音频或填直链）';
    feedback('');
    if(track)$('music-title').focus();
  }
  function reset(){
    tracks=[];scope='all';edit(null);pane.hidden=true;$('music-open').textContent='管理曲库';
    for(const b of document.querySelectorAll('[data-music-scope]'))b.setAttribute('aria-pressed',String(b.dataset.musicScope==='all'));
    for(const name of ['music-filter','list-number'])$(name).value='';
    $('music-rows').replaceChildren();$('music-lists').replaceChildren();
  }
  async function sync(id){
    if(!id)throw Error('请填写歌单链接或 ID。');
    feedback('正在分批读取网易云歌单，请保持页面打开…');
    const r=await api({action:'import',number:id});
    await load();$('list-number').value='';
    return r.total&&r.count<r.total
      ?'已同步 '+r.count+' 首（歌单共 '+r.total+' 首，受网易云未登录接口限制返回了部分公开曲目）。'
      :'已同步 '+r.count+' 首歌曲。';
  }
  async function load(){
    const data=await api();tracks=data.items;
    const box=$('music-lists');box.replaceChildren();
    for(const l of data.lists){
      const row=el('div','');row.className='music-tools';
      row.append(el('span',l.name+' · '+l.count+' 首'),button('同步',()=>task(()=>sync(l.id))),
        button('移除歌单',()=>{if(confirm('从博客移除「'+l.name+'」？不会更改网易云原歌单。'))task(async()=>{
          await api({action:'drop',number:l.id});await load();return '已移除歌单。';
        })}));box.append(row);
    }
    render();pane.hidden=false;$('music-open').textContent='收起曲库';
  }
  $('music-open').onclick=()=>{if(pane.hidden)task(load);else if(leave())reset()};
  const quickAdd=$('music-quick-add');
  if(quickAdd)quickAdd.onclick=()=>task(async()=>{if(pane.hidden)await load();edit({});return ''});
  const purgeR2=$('music-purge-r2');
  if(purgeR2)purgeR2.onclick=()=>{
    if(!confirm('确定永久删除 R2 中的所有音乐与音乐封面文件？\n（不会影响博客文章插图和壁纸，删除后无法恢复。）'))return;
    task(async()=>{
      const r=await api({action:'purge_r2_music'});
      await load();
      if(typeof overview==='function')await overview();
      return '已清空 R2 音乐：删除 '+r.deletedFiles+' 个文件，清理 '+r.updatedTracks+' 条曲目关联。';
    });
  };
  for(const b of document.querySelectorAll('[data-music-scope]')){
    b.onclick=()=>{
      scope=b.dataset.musicScope;count=30;
      for(const x of document.querySelectorAll('[data-music-scope]'))x.setAttribute('aria-pressed',String(x===b));
      render();
    };
  }
  $('list-add').onclick=()=>task(()=>sync(number($('list-number').value,'list')));
  $('music-new').onclick=()=>edit({});
  $('music-file').onchange=()=>{
    const file=$('music-file').files[0];
    if(file&&!$('music-title').value.trim()){
      $('music-title').value=file.name.replace(/\.[^.]+$/,'').slice(0,180);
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
  $('song-lookup').onclick=()=>task(async()=>{
    const t=await api({action:'lookup',number:number($('music-number').value,'song')});
    for(const name of ['title','artist','cover','number'])$('music-'+name).value=t[name];
    dirty=true;return '已获取歌曲信息。';
  });
  async function upload(file,kind){
    const ext=file.name.split('.').pop().toLowerCase().replace(/^jpeg$/,'jpg');
    const audio=kind==='file',limit=audio?60:5;
    if(!(audio?['mp3','wav','m4a','flac','ogg']:['png','jpg','gif','webp']).includes(ext)||!file.size||file.size>limit*1024*1024)
      throw Error('请检查文件格式和大小，最大 '+limit+' MB。');
    feedback('正在上传 '+file.name+' …');
    const res=await fetch('/api/studio/audio?ext='+ext,{method:'POST',headers:{Authorization:'Bearer '+key.value.trim()},body:file});
    const result=await res.json();if(!res.ok)throw Error(result.error);return result.url;
  }
  $('music-save').onclick=()=>task(async()=>{
    const data={action:'save',id:current.id,hidden:$('music-hidden').checked};
    for(const name of fields)data[name]=$('music-'+name).value.trim();
    data.number=number(data.number,'song');
    if(!data.title)throw Error('请先填写歌名。');
    if(!data.number&&!data.url&&!$('music-file').files[0])throw Error('请选择音频文件、填写直链或网易云歌曲 ID。');
    for(const [kind,field] of [['file','url'],['picture','cover']]){
      const input=$('music-'+kind);
      if(input.files[0]){
        data[field]=$('music-'+field).value=await upload(input.files[0],kind);input.value='';
      }
    }
    await api(data);edit(null);await load();if(typeof overview==='function')await overview();return '已保存并上线，刷新博客即可播放最新曲库。';
  });
  $('music-remove').onclick=()=>{
    const action=current.id.startsWith('n:')?'restore':'remove';
    if(confirm(action==='restore'?'清除这首歌的自定义修改并恢复歌单信息？':'移除该歌曲并同时删除它占用的 R2 音频文件？'))task(async()=>{
      await api({action,id:current.id,deleteFile:action==='remove'});edit(null);await load();
      if(typeof overview==='function')await overview();
      return '已移除并释放对应 R2 存储空间。';
    });
  };
  return {reset,leave,load};
})();

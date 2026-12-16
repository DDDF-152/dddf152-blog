// Uses the management page's in-memory authorization. Never store the key or drafts in Web Storage.
const desk=(()=>{
  const $=byId;
  const title=$('headline'),body=$('markdown'),category=$('genre'),tags=$('keywords'),summary=$('abstract');
  const proof=$('proof'),status=$('writing-note'),work=$('workspace'),picker=$('picture');
  let current={},cover='',items=[],scope='all',dirty=false,busy=false,coverUpload=false,generation=0;
  const selectedPosts=new Set();
  const objects=new Map();
  const api=(data,path='')=>call(path,data,'/api/studio');
  function feedback(message,bad=false){
    status.textContent=message;status.classList.toggle('error',bad);
  }
  function leave(){
    if(busy){feedback('正在处理中，请稍等。');return false}
    return !dirty||confirm('还有未保存的修改。要放弃这些修改吗？');
  }
  function release(){
    generation++;
    for(const url of objects.values())URL.revokeObjectURL(url);
    objects.clear();proof.replaceChildren();$('cover-view').removeAttribute('src');
  }
  function reset(){
    release();items=[];selectedPosts.clear();current={};cover='';dirty=false;busy=false;
    for(const input of [title,body,tags,summary,picker])input.value='';
    $('manuscripts').replaceChildren();work.hidden=true;$('desk-list').hidden=false;
    if($('post-batch'))$('post-batch').hidden=true;
    $('compose').hidden=false;feedback('');
  }
  const channel=$('channel'),issue=$('issue'),link=$('external-link'),filter=$('kind-filter');
  const kindOf=p=>p.kind==='chatter'?'moment':p.kind||'article';
  const channels=Object.fromEntries([...channel.options].map(o=>[o.value,o.text]));
  for(const option of channel.options)filter.append(option.cloneNode(true));
  function fields(){
    const external=['projects','friends'].includes(channel.value);
    const moment=channel.value==='moment';
    $('lab-field').hidden=external;link.hidden=!external;
    $('issue-field').hidden=!['daily','article'].includes(channel.value);
    category.hidden=channel.value!=='article';
    summary.hidden=moment&&!summary.value;
    const prompts={
      essay:'从想讨论的问题开始，用小标题组织长文…',
      book:'写下书名、摘录和你对这段文字的理解…',
      life:'记下一件事、一个场景，或一段随想…'
    };
    $('cover-pick').hidden=moment&&!cover;
    $('publish').textContent=current.published?'发布更新':moment?'发布动态':'公开发布';
    if(channel.value==='daily'&&!issue.value)issue.value=new Date(Date.now()+28800000).toISOString().slice(0,10);
    title.placeholder=channel.value==='moment'?'标题（留空取正文开头）':external?'网站或项目名称':'写下标题';
    body.placeholder=moment?'写下此刻的想法，也可以插入图片…':external?'简介（选填）':prompts[category.value]||'从这里开始写作…';
  }
  category.onchange=channel.onchange=()=>{fields();change()};
  $('in-lab').onchange=link.oninput=issue.oninput=change;
  filter.onchange=()=>{selectedPosts.clear();renderList()};
  for(const button of document.querySelectorAll('[data-create]'))button.onclick=()=>{edit({kind:button.dataset.create});(channel.value==='moment'?body:title).focus()};
  const matches=p=>(!filter.value||kindOf(p)===filter.value)&&(scope==='all'||(scope==='live'?p.published:!p.published||p.modified));
  const label=p=>p.published?(p.modified?'已发布 · 有修改稿':'已发布'):'草稿';
  function syncPostBatch(visible){
    const bar=$('post-batch');if(!bar)return;
    bar.hidden=!visible.length;
    const valid=new Set(items.map(p=>p.id));
    for(const id of [...selectedPosts])if(!valid.has(id))selectedPosts.delete(id);
    const hit=visible.filter(p=>selectedPosts.has(p.id)).length;
    $('post-select-all').checked=visible.length>0&&hit===visible.length;
    $('post-selected').textContent='已选 '+selectedPosts.size+' 篇';
    $('post-batch-withdraw').disabled=!selectedPosts.size;
    $('post-batch-delete').disabled=!selectedPosts.size;
  }
  function renderList(){
    filter.querySelector('[value="daily"]').hidden=!items.some(p=>p.kind==='daily');
    const ul=$('manuscripts');ul.replaceChildren();
    const visible=items.filter(matches);
    for(const p of visible){
      const row=el('li',''),open=el('button',(p.kind==='article'||!p.kind?({essay:'长文',life:'随笔',book:'读书'}[p.category]||'文章'):channels[kindOf(p)])+' · '+(p.title||'未命名草稿'));
      const pick=el('input','');pick.type='checkbox';pick.className='row-pick';pick.checked=selectedPosts.has(p.id);
      pick.setAttribute('aria-label','选择 '+(p.title||'未命名草稿'));
      pick.onchange=()=>{if(pick.checked)selectedPosts.add(p.id);else selectedPosts.delete(p.id);syncPostBatch(visible)};
      open.className='open-post';open.onclick=()=>task(async()=>{edit(await api(undefined,'?id='+p.id))});
      const badge=el('span',label(p));badge.className=p.published?'live':'draft';
      row.append(pick,badge,open,el('time',new Date(p.updated).toLocaleDateString('zh-CN')));
      ul.append(row);
    }
    $('writing-total').textContent=items.filter(p=>p.published).length+' 篇已发布 · '+items.filter(p=>p.modified).length+' 篇草稿';
    if(!visible.length)ul.append(el('li',scope==='all'?'还没有在线文章。点击「＋ 写文章」开始创作。':'此分类下暂无文章。'));
    syncPostBatch(visible);
  }
  if($('post-select-all'))$('post-select-all').onchange=e=>{
    const visible=items.filter(matches);
    for(const p of visible){if(e.target.checked)selectedPosts.add(p.id);else selectedPosts.delete(p.id)}
    renderList();
  };
  async function runPostBatch(op){
    const ids=[...selectedPosts];if(!ids.length)return;
    const msg=op==='delete'
      ?'确定批量删除选中的 '+ids.length+' 篇文章及其草稿？删除后无法恢复。'
      :'确定批量撤回选中的 '+ids.length+' 篇已发布文章？（稿件内容仍保留为草稿）';
    if(!confirm(msg))return;
    await task(async()=>{
      const r=await api({action:'batch',op,ids});
      selectedPosts.clear();
      await load();
      feedback('批量'+(op==='delete'?'删除':'撤回')+'完成：共处理 '+r.affected+' 篇。');
    });
  }
  if($('post-batch-withdraw'))$('post-batch-withdraw').onclick=()=>runPostBatch('withdraw');
  if($('post-batch-delete'))$('post-batch-delete').onclick=()=>runPostBatch('delete');
  async function load(){
    try{items=(await api()).items;renderList()}catch(e){feedback('文章列表加载失败。'+e.message,true)}
  }
  for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>{
    scope=b.dataset.scope;
    for(const other of document.querySelectorAll('[data-scope]'))other.setAttribute('aria-pressed',String(other===b));
    renderList();
  };
  async function task(fn){
    if(busy)return;
    busy=true;work.inert=true;$('desk-list').inert=true;$('compose').disabled=true;
    feedback('正在处理…');
    try{await fn();if(status.textContent==='正在处理…')feedback('')}
    catch(e){feedback(e.message||'操作未完成，请重试。',true)}
    finally{busy=false;work.inert=false;$('desk-list').inert=false;$('compose').disabled=false}
  }
  function count(){
    $('count').textContent=body.value.length.toLocaleString()+' / 60,000 字'+(dirty?' · 未保存':'');
  }
  function change(){dirty=true;count();feedback('')}
  for(const input of [title,body,tags,summary,category])input.oninput=change;
  window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}});
  async function media(url){
    if(objects.has(url))return objects.get(url);
    const gen=generation;
    const r=await fetch('/api/studio/image?path='+encodeURIComponent(url),
      {headers:{Authorization:'Bearer '+key.value.trim()},cache:'no-store'});
    if(!r.ok)throw Error('图片读取失败。');
    const blob=await r.blob();
    if(gen!==generation)throw Error('已关闭预览。');
    if(!objects.has(url))objects.set(url,URL.createObjectURL(blob));
    return objects.get(url);
  }
  function drawCover(){
    $('cover-row').hidden=!cover;
    $('cover-pick').textContent=cover?'更换封面':'上传封面';
    const src=cover;
    $('cover-view').removeAttribute('src');
    if(src)media(src).then(url=>{if(src===cover)$('cover-view').src=url}).catch(()=>{});
  }
  function preview(on){
    proof.hidden=!on;body.hidden=on;
    $('preview-toggle').setAttribute('aria-pressed',String(on));
    $('preview-toggle').textContent=on?'返回编辑':'预览';
  }
  function update(p){
    if(p.autoTitle)title.value='';
    current=p;dirty=false;count();
    $('state').textContent=p.id?label(p)+' · '+new Date(p.updated).toLocaleString('zh-CN'):'新文章';
    $('remove').hidden=!p.id;$('withdraw').hidden=$('visit').hidden=!p.published;
    $('publish').textContent=p.published?'发布更新':channel.value==='moment'?'发布动态':'公开发布';
    if(p.published)$('visit').href=p.link?'/explore/'+p.kind+'/':'/article/'+p.id+'/';
    else $('visit').removeAttribute('href');
  }
  function edit(p={}){
    release();feedback('');preview(false);$('desk-list').hidden=true;
    work.hidden=false;$('compose').hidden=true;
    $('in-lab').checked=p.inLab!==false;
    channel.value=kindOf(p);issue.value=p.issue||'';link.value=p.link||'';
    title.value=p.autoTitle?'':p.title||'';body.value=p.body||'';summary.value=p.summary||'';
    tags.value=p.tags||'';category.value=p.category||'essay';cover=p.cover||'';
    fields();drawCover();update(p);$('studio').scrollIntoView({block:'start'});
  }
  $('compose').onclick=()=>{edit();title.focus()};
  $('back').onclick=()=>{if(leave()){reset();load()}};
  function save(action){
    if(action==='delete'&&!confirm('确定删除「'+(current.title||'未命名草稿')+'」及其修改稿？删除后无法在后台恢复。'))return;
    if(action==='withdraw'&&(dirty||!confirm('撤回后读者无法访问文章，当前保存的稿件会保留。继续吗？'))){
      if(dirty)feedback('请先保存修改稿，再撤回文章。',true);
      return;
    }
    task(async()=>{
      const p=await api({action,id:current.id||0,version:current.version||0,title:title.value,
        kind:channel.value,inLab:$('in-lab').checked,issue:issue.value,link:link.value.trim(),body:body.value,category:category.value,tags:tags.value,summary:summary.value,cover});
      if(p.deleted){reset();feedback('文章已删除。');await load();return}
      update(p);
      feedback(action==='publish'?'已发布。点击「查看原文」即可阅读。':action==='withdraw'?'已撤回并保留草稿。':
        p.published?'已保存修改稿，读者仍看到上次发布的版本。':'草稿已保存，仅管理员可见。');
    });
  }
  $('save').onclick=()=>save('draft');$('publish').onclick=()=>save('publish');
  $('withdraw').onclick=()=>save('withdraw');$('remove').onclick=()=>save('delete');
  document.addEventListener('keydown',e=>{
    if(!panel.hidden&&!work.hidden&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
      e.preventDefault();save('draft');
    }
  });
  $('preview-toggle').onclick=()=>{
    if(!proof.hidden){preview(false);body.focus();return}
    task(async()=>{
      const {html}=await api({action:'preview',body:body.value});
      const template=document.createElement('template');
      template.innerHTML=html;
      for(const link of template.content.querySelectorAll('a')){link.target='_blank';link.rel='noopener noreferrer'}
      await Promise.all([...template.content.querySelectorAll('img')].map(async img=>{
        const src=img.getAttribute('src');
        if(src.startsWith('/api/images/'))img.src=await media(src);
        else img.replaceWith(el('small','外部图片 · '+img.alt));
      }));
      proof.replaceChildren(el('h2',title.value||'未命名'),template.content);
      preview(true);
    });
  };
  function insert(text){
    preview(false);
    body.setRangeText(text,body.selectionStart,body.selectionEnd,'end');body.focus();change();
  }
  for(const b of document.querySelectorAll('[data-insert]'))b.onclick=()=>{
    const selected=body.value.slice(body.selectionStart,body.selectionEnd);
    const line=body.selectionStart&&body.value[body.selectionStart-1]!=='\n'?'\n':'';
    insert({heading:line+'## '+(selected||'小标题')+'\n',bold:'**'+(selected||'重点')+'**',
      quote:line+'> '+(selected||'引文').replaceAll('\n','\n> ')+'\n',
      list:line+'- '+(selected||'条目').replaceAll('\n','\n- ')+'\n',
      link:'['+(selected||'链接文字')+'](https://)'}[b.dataset.insert]);
  };
  function upload(file,asCover){
    if(!file)return;
    task(async()=>{
      if(file.size>5*1024*1024)throw Error('请将图片压缩到 5 MB 以内。');
      const response=await fetch('/api/studio/image',{method:'POST',
        headers:{Authorization:'Bearer '+key.value.trim(),'Content-Type':file.type},body:file});
      const data=await response.json();
      if(!response.ok)throw Error(data.error||'上传失败。');
      if(!objects.has(data.url))objects.set(data.url,URL.createObjectURL(file));
      if(asCover){cover=data.url;drawCover();change()}
      else insert('\n\n![插图]('+data.url+')\n\n');
      feedback('已上传，请保存稿件。');
    });
  }
  $('clear-cover').onclick=()=>{cover='';change();drawCover()};
  $('cover-pick').onclick=()=>{coverUpload=true;picker.click()};
  $('image-pick').onclick=()=>{coverUpload=false;picker.click()};
  picker.onchange=()=>{upload(picker.files[0],coverUpload);picker.value=''};
  body.onpaste=e=>{const file=e.clipboardData?.files[0];if(file?.type.startsWith('image/')){e.preventDefault();upload(file,false)}};
  return {reset,leave,load};
})();

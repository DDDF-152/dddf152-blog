// Management credentials remain in memory. Local recovery copies are encrypted.
const desk=(()=>{
  const $=byId;
  const title=$('headline'),body=$('markdown'),category=$('genre'),tags=$('keywords'),summary=$('abstract');
  const proof=$('proof'),status=$('writing-note'),work=$('workspace'),picker=$('picture');
  let current={},cover='',items=[],scope='all',dirty=false,busy=false,coverUpload=false,generation=0;
  const selectedPosts=new Set();
  const objects=new Map();
  const api=(data,path='')=>call(path,data,'/api/studio');

  const extraKeys=['subtitle','series','fragment','mood','stage','related','changeNote','position']
  let autoTimer,localTimer,proofTimer,revision=0,side=false,renderSeq=0
  function extras(){
    return {...Object.fromEntries(extraKeys.map(n=>[n,$(n).value.trim()])),pin:$('pin').checked}
  }
  function capture(){
    const moment=channel.value==='moment'
    const metadata=moment?{...(kindOf(current)==='moment'?extras():{}),subtitle:''}:extras()
    return {...metadata,id:current.id||0,version:current.version||0,title:moment?'':title.value,kind:channel.value,
      inLab:$('in-lab').checked,issue:issue.value,link:link.value.trim(),body:body.value,category:category.value,tags:tags.value,summary:moment?'':summary.value,cover}
  }
  const cacheName=()=> 'df.wip.'+(current.id||'new-'+channel.value)
  function clean(){
    clearTimeout(autoTimer);clearTimeout(proofTimer);clearTimeout(localTimer)
    try{localStorage.removeItem(cacheName())}catch{}
  }
  async function protect(){
    if(!dirty||work.hidden||panel.hidden)return
    const id=cacheName(),mark=revision,epoch=generation,login=session
    try{
      const encrypted=await control.encrypt(JSON.stringify(capture()),key.value.trim())
      if(dirty&&revision===mark&&epoch===generation&&session===login)localStorage.setItem(id,encrypted)
    }catch{if(session===login)feedback('本地草稿不可用，请手动保存至云端。',true)}
  }
  async function recover(){
    const id=cacheName(),epoch=generation
    try{
      const token=localStorage.getItem(id)
      if(!token)return
      const data=JSON.parse(await control.decrypt(token,key.value.trim()))
      if(epoch!==generation||dirty||!confirm('发现本机未同步的修改。载入到编辑器中查看？'))return
      if(data.version!==(current.version||0)){data.id=0;data.version=0}
      edit({...current,...data,autoTitle:false},true);dirty=true;count()
      feedback('已载入本地副本。请核对后手动保存。')
    }catch{}
  }
  function queueDraft(){
    clearTimeout(autoTimer);clearTimeout(localTimer)
    localTimer=setTimeout(protect,900)
    if(side)syncProof()
    if(current.releaseAt||$('release-at').value)return
    autoTimer=setTimeout(async()=>{
      if(busy&&dirty){queueDraft();return}
      if(!dirty||panel.hidden||work.hidden||(!body.value.trim()&&!title.value.trim()))return
      if(!navigator.onLine){feedback('已离线，联网后重试。');return}
      const snap=capture(),mark=revision,epoch=generation
      busy=true
      try{
        const p=await api({...snap,action:'draft'})
        if(epoch!==generation)return
        clean()
        current=p
        if(mark===revision){update(p);feedback('已自动保存至云端 · '+new Date().toLocaleTimeString())}
        else queueDraft()
      }catch(e){feedback('自动保存未完成 · '+e.message,true)}
      finally{busy=false}
    },18000)
  }
  addEventListener('online',()=>{if(dirty&&!work.hidden)queueDraft()})
  for(const k of [...extraKeys,'pin'])$(k).oninput=change
  $('release-at').oninput=()=>{clearTimeout(autoTimer)}
  $('schedule-save').onclick=()=>{
    if(!$('release-at').value){feedback('请先选择发布时间。',true);return}
    save('schedule')
  }
  $('history-open').onclick=()=>task(async()=>{
    if(!current.id)throw Error('请先保存这篇稿件。')
    const {items}=await control.library('history&id='+current.id)
    const host=$('versions')
    host.replaceChildren(el('p',items.length?'最近 30 个版本。载入只会更改编辑器，保存后才写入数据库。':'暂无更早版本。'))
    for(const r of items){
      const d=el('details',''),summary=el('summary','V'+r.version+'　'+new Date(r.updated).toLocaleString()+'　'+r.draft.title)
      const old=r.draft.body.split('\n'),now=body.value.split('\n')
      const diff=el('pre',[...old.filter(x=>!now.includes(x)).map(x=>'− '+x),...now.filter(x=>!old.includes(x)).map(x=>'+ '+x)].join('\n')||'没有增删行')
      const restore=el('button','将此版本载入编辑器')
      restore.onclick=()=>{
        if(!leave())return
        edit({...current,...r.draft,releaseAt:''},true);dirty=true;count()
        feedback('请核对历史版本后手动保存。')
      }
      d.append(summary,el('p','相对当前稿的行差异'),diff,el('pre',r.draft.body),restore);host.append(d)
    }
  })
  $('insert-note').onclick=()=>{
    const id=1+Math.max(0,...[...body.value.matchAll(/\[\^(\d{1,4})\]/g)].map(m=>+m[1]))
    insert('[^'+id+']')
    body.value+='\n\n[^'+id+']: 作者、书名、页码\n';change()
  }
  $('insert-table').onclick=()=>insert('\n\n| 项目 | 内容 |\n| --- | --- |\n|  |  |\n')
  $('insert-rule').onclick=()=>insert('\n\n---\n\n')
  $('find-text').onclick=()=>{
    const q=prompt('查找正文中的文字')
    if(!q)return
    const replacement=prompt('替换所有匹配的文字为')
    if(replacement!==null){body.value=body.value.replaceAll(q,()=>replacement);change()}
  }
  $('fullscreen-write').onclick=()=>work.classList.toggle('focus-desk')
  addEventListener('keydown',e=>{if(e.key==='Escape')work.classList.remove('focus-desk')})
  function syncProof(){
    clearTimeout(proofTimer)
    const seq=++renderSeq,epoch=generation
    proofTimer=setTimeout(async()=>{
      try{
        const result=await api({action:'preview',body:body.value})
        if(!side||seq!==renderSeq||epoch!==generation)return
        const tpl=document.createElement('template');tpl.innerHTML=result.html
        for(const img of tpl.content.querySelectorAll('img')){
          const src=img.getAttribute('src')
          if(src.startsWith('/api/images/'))img.src=await media(src)
          else img.replaceWith(el('small','外部图片 · '+img.alt))
        }
        for(const a of tpl.content.querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}
        if(side&&seq===renderSeq&&epoch===generation)proof.replaceChildren(...previewHeading(),tpl.content)
      }catch(e){if(epoch===generation)feedback(e.message,true)}
    },850)
  }
  $('split-live').onclick=()=>{
    side=!side
    $('editor-grid').classList.toggle('split',side);body.hidden=false;proof.hidden=!side
    $('split-live').textContent=side?'收起双栏':'双栏预览'
    if(side)syncProof()
  }
  body.ondragover=e=>e.preventDefault()
  body.ondrop=e=>{if(e.dataTransfer.files.length){e.preventDefault();upload(e.dataTransfer.files[0],false)}}

  // A rich block editor inserts Markdown without rewriting the surrounding source.
  $('visual-text').onclick=()=>{
    const dialog=el('dialog',''),rich=el('div',''),a=body.selectionStart,b=body.selectionEnd
    const old=body.value.slice(a,b);rich.contentEditable='true';rich.className='rich-block'
    rich.setAttribute('aria-label','可视化撰写');rich.textContent=old
    rich.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
    rich.ondrop=e=>e.preventDefault()
    dialog.className='rich-dialog';dialog.append(el('strong',old?'修改选中的文字':'撰写新段落'),el('p','采用可视化排版，完成后将这一段转换成 Markdown。'))
    for(const [name,cmd,v] of [['正文','formatBlock','p'],['标题','formatBlock','h2'],['小标题','formatBlock','h3'],['加粗','bold'],['斜体','italic'],['引用','formatBlock','blockquote'],['列表','insertUnorderedList'],['撤销','undo']]){
      const button=el('button',name)
      button.onmousedown=e=>e.preventDefault()
      button.onclick=()=>{rich.focus();document.execCommand(cmd,false,v)}
      dialog.append(button)
    }
    function md(n){
      if(n.nodeType===3)return n.textContent
      const inner=[...n.childNodes].map(md).join('')
      switch(n.tagName){
        case 'BR':return '\n'
        case 'B':case 'STRONG':return '**'+inner+'**'
        case 'I':case 'EM':return '*'+inner+'*'
        case 'H2':case 'H3':return '\n'+'#'.repeat(Number(n.tagName[1]))+' '+inner.trim()+'\n\n'
        case 'BLOCKQUOTE':return '\n> '+inner.trim().replaceAll('\n','\n> ')+'\n\n'
        case 'LI':return '- '+inner.trim()+'\n'
        case 'P':case 'DIV':return '\n'+inner+'\n'
        default:return inner
      }
    }
    const ok=el('button','应用到稿件'),cancel=el('button','取消')
    ok.onclick=()=>{dialog.close();body.setSelectionRange(a,b);insert([...rich.childNodes].map(md).join('').trim())}
    cancel.onclick=()=>dialog.close()
    dialog.append(rich,ok,cancel);dialog.onclose=()=>dialog.remove()
    document.body.append(dialog);dialog.showModal();rich.focus()
  }
  function feedback(message,bad=false){
    status.textContent=message;status.classList.toggle('error',bad);
  }
  function leave(){
    if(busy){feedback('正在处理中，请稍等。');return false}
    return !dirty||confirm('还有未保存的修改。要放弃这些修改吗？');
  }
  function release(){
    document.querySelector('.rich-dialog')?.remove();generation++;clearTimeout(autoTimer);clearTimeout(localTimer);clearTimeout(proofTimer)
    $('versions').replaceChildren();work.classList.remove('focus-desk')
    for(const k of extraKeys)$(k).value=''
    $('release-at').value='';$('pin').checked=false
    side=false;$('editor-grid').classList.remove('split');$('split-live').textContent='双栏预览'
    for(const url of objects.values())URL.revokeObjectURL(url);
    objects.clear();proof.replaceChildren();$('cover-view').removeAttribute('src');
  }
  function reset(){
    release();$('tag-options').replaceChildren();items=[];selectedPosts.clear();current={};cover='';dirty=false;busy=false;
    for(const input of [title,body,tags,summary,picker])input.value='';
    $('manuscripts').replaceChildren();work.hidden=true;$('desk-list').hidden=false;
    if($('post-batch'))$('post-batch').hidden=true;
    $('compose').hidden=false;feedback('');
  }
  const channel=$('channel'),issue=$('issue'),link=$('external-link'),filter=$('kind-filter');
  const kindOf=p=>p.kind==='chatter'?'moment':p.kind||'article';
  const channels=Object.fromEntries([...channel.options].map(o=>[o.value,o.text]));
  for(const option of channel.options)filter.append(option.cloneNode(true));
  function previewHeading(){
    if(channel.value!=='moment')return [el('h2',title.value||'未命名')];
    const labels=[...new Set(tags.value.split(/[，,\s#]+/).filter(Boolean))];
    return labels.length?[el('small',labels.map(t=>'#'+t).join(' '))]:[];
  }
  function fields(){
    const external=['projects','friends'].includes(channel.value);
    const moment=channel.value==='moment';
    $('lab-field').hidden=external;link.hidden=!external;
    $('issue-field').hidden=channel.value!=='daily';
    category.hidden=channel.value!=='article';
    title.hidden=$('subtitle').hidden=summary.hidden=$('post-extra').hidden=moment;
    tags.closest('.meta-row').classList.toggle('tags-only',moment);
    const prompts={
      essay:'从想讨论的问题开始，用小标题组织长文…',
      book:'写下书名、摘录和你对这段文字的理解…',
      life:'记下一件事、一个场景，或一段随想…'
    };
    $('cover-pick').hidden=moment;
    $('publish').textContent=current.published?'发布更新':moment?'发布动态':'公开发布';
    if(channel.value==='daily'&&!issue.value)issue.value=new Date(Date.now()+28800000).toISOString().slice(0,10);
    title.placeholder=external?'网站或项目名称':'写下标题';
    body.placeholder=moment?'写下此刻的想法，也可以插入图片…':external?'简介（选填）':prompts[category.value]||'从这里开始写作…';
  }
  category.onchange=channel.onchange=()=>{fields();change()};
  $('in-lab').onchange=link.oninput=issue.oninput=change;
  filter.onchange=()=>{selectedPosts.clear();renderList()};
  for(const button of document.querySelectorAll('[data-create]'))button.onclick=()=>{edit({kind:button.dataset.create});(channel.value==='moment'?body:title).focus()};
  const matches=p=>(!filter.value||kindOf(p)===filter.value)&&(scope==='all'||(scope==='live'?p.published:!p.published||p.modified));
  const label=p=>p.releaseAt?'定时 · '+new Date(p.releaseAt).toLocaleString():p.published?(p.modified?'已发布 · 有修改稿':'已发布'):'草稿';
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
      const name=kindOf(p)==='moment'?(p.tags||new Date(p.updated).toLocaleTimeString('zh-CN')):(p.title||'未命名草稿');
      const row=el('li',''),open=el('button',(p.kind==='article'||!p.kind?({essay:'长文',life:'随笔',book:'读书'}[p.category]||'文章'):channels[kindOf(p)])+' · '+name);
      const pick=el('input','');pick.type='checkbox';pick.className='row-pick';pick.checked=selectedPosts.has(p.id);
      pick.setAttribute('aria-label','选择 '+name);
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
    try{items=(await api()).items
      const hints=[...new Set(items.flatMap(x=>(x.tags||'').split(/[，,\s#]+/)).filter(Boolean))]
      $('tag-options').replaceChildren(...hints.map(t=>new Option(t,t)))
      renderList()}catch(e){feedback('文章列表加载失败。'+e.message,true)}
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
    $('count').textContent=body.value.length.toLocaleString()+' / 60,000 字 · 约 '+Math.max(1,Math.ceil(body.value.length/400))+' 分钟'+(dirty?' · 未保存':'');
  }
  function change(){dirty=true;revision++;count();feedback('');queueDraft()}
  for(const input of [title,body,tags,summary,category])input.oninput=change;
  window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}});
  async function media(url){
    if(objects.has(url))return objects.get(url);
    const gen=generation;
    const r=await fetch('/api/studio/image?path='+encodeURIComponent(url),
      {headers:{Authorization:'Bearer '+key.value.trim(),'X-Grant':grant},cache:'no-store'});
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
    $('state').textContent=p.id?label(p)+' · '+new Date(p.updated).toLocaleString('zh-CN'):channel.value==='moment'?'新动态':'新文章';
    $('remove').hidden=!p.id;$('withdraw').hidden=$('visit').hidden=!p.published;
    $('publish').textContent=p.published?'发布更新':channel.value==='moment'?'发布动态':'公开发布';
    if(p.published)$('visit').href=p.link?'/explore/'+p.kind+'/':'/article/'+p.id+'/';
    else $('visit').removeAttribute('href');
  }
  function edit(p={},loaded=false){
    release();feedback('');preview(false);$('desk-list').hidden=true;
    work.hidden=false;$('compose').hidden=true;
    $('in-lab').checked=p.inLab!==false;
    channel.value=kindOf(p);issue.value=p.issue||'';link.value=p.link||'';
    title.value=p.autoTitle?'':p.title||'';body.value=p.body||'';summary.value=p.summary||'';
    tags.value=p.tags||'';category.value=p.category||'essay';cover=p.cover||'';
    for(const k of extraKeys)$(k).value=p[k]||''
    $('pin').checked=!!p.pin
    $('release-at').value=p.releaseAt?new Date(Date.parse(p.releaseAt)-new Date(p.releaseAt).getTimezoneOffset()*60000).toISOString().slice(0,16):''
    fields();drawCover();update(p);if(!loaded)recover();$('studio').scrollIntoView({block:'start'});
  }
  $('compose').onclick=()=>{edit();title.focus()};
  $('back').onclick=()=>{if(leave()){reset();load()}};
  function save(action){
    if(action==='draft'&&current.releaseAt&&!confirm('改存普通草稿将取消当前的定时发布，是否继续？'))return
    if(action==='delete'&&!confirm('确定删除「'+(kindOf(current)==='moment'?'这条动态':current.title||'未命名草稿')+'」及其修改稿？删除后无法在后台恢复。'))return;
    if(action==='withdraw'&&(dirty||!confirm('撤回后读者无法访问文章，当前保存的稿件会保留。继续吗？'))){
      if(dirty)feedback('请先保存修改稿，再撤回文章。',true);
      return;
    }
    task(async()=>{
      const p=await api({action,...capture(),releaseAt:action==='schedule'?new Date($('release-at').value).toISOString():''})
      clean()
      if(action!=='schedule')$('release-at').value=''
      if(p.deleted){reset();feedback('文章已删除。');await load();return}
      update(p);
      feedback(action==='schedule'?'已定时，将在设定时间后的下一次例行检查发布。':action==='publish'?'已发布。点击「查看原文」即可阅读。':action==='withdraw'?'已撤回并保留草稿。':
        p.published?'已保存修改稿，读者仍看到上次发布的版本。':'草稿已保存，仅管理员可见。');
    });
  }
  $('save').onclick=()=>save('draft');$('publish').onclick=()=>save('publish');
  $('withdraw').onclick=()=>save('withdraw');$('remove').onclick=()=>save('delete');
  document.addEventListener('keydown',e=>{
    if(!panel.hidden&&!work.hidden&&!document.querySelector('.rich-dialog')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
      e.preventDefault();save('draft');
    }
  });
  $('preview-toggle').onclick=()=>{
    if(side){$('split-live').click();return}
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
      proof.replaceChildren(...previewHeading(),template.content);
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
      if(file.size>5*1024*1024||file.type==='image/jpeg')file=await control.photo(file);
      const response=await fetch('/api/studio/image',{method:'POST',
        headers:{Authorization:'Bearer '+key.value.trim(),'X-Grant':grant,'Content-Type':file.type},body:file});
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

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
      const encrypted=await control.encrypt(JSON.stringify(capture()),credential)
      if(dirty&&revision===mark&&epoch===generation&&session===login)localStorage.setItem(id,encrypted)
    }catch{if(session===login)feedback('本地草稿不可用，请手动保存至云端。',true)}
  }
  async function recover(){
    const id=cacheName(),epoch=generation
    try{
      const token=localStorage.getItem(id)
      if(!token)return
      const data=JSON.parse(await control.decrypt(token,credential))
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
  function compareVersion(old,now){
    const fields={title:'标题',subtitle:'副标题',tags:'标签',category:'分类',kind:'栏目',summary:'摘要',cover:'封面',series:'专题',position:'顺序',pin:'置顶',fragment:'思想切片',related:'关联',changeNote:'修订说明',inLab:'灵境',link:'链接',mood:'心情',stage:'状态',issue:'期次'}
    const lines=[]
    for(const [key,label] of Object.entries(fields)){
      const before=String(old[key]??''),after=String(now[key]??'')
      if(before!==after)lines.push('− '+label+'　'+(before||'空'),'+ '+label+'　'+(after||'空'))
    }
    const a=old.body.split('\n'),b=now.body.split('\n')
    let start=0,endA=a.length,endB=b.length
    while(start<endA&&start<endB&&a[start]===b[start])start++
    while(endA>start&&endB>start&&a[endA-1]===b[endB-1]){endA--;endB--}
    if(endA>start||endB>start){
      lines.push('正文变动范围 · 从第 '+(start+1)+' 行开始')
      for(let j=start;j<endA;j++)lines.push('− '+a[j])
      for(let j=start;j<endB;j++)lines.push('+ '+b[j])
    }
    return lines.join('\n')||'与当前编辑内容一致。'
  }
  async function showVersions(){
    if(!current.id)throw Error('请先保存这篇稿件。')
    const {items,releases=[]}=await control.library('history&id='+current.id)
    const host=$('versions'),close=el('button','收起记录')
    host.hidden=false;close.className='subtle';close.onclick=()=>{host.hidden=true}
    const rows=[...items,...releases].sort((a,b)=>b.version-a.version)
    const info=el('p',rows.length?'保留最近 30 次修改，另存最近 10 个发布版本。载入后请核对内容，再保存或发布。':'暂无更早记录。首次修改后，上一版会保存在这里。')
    host.replaceChildren(close,info)
    if(current.modified&&current.published&&!rows.some(r=>r.version===current.liveVersion))
      host.append(el('p','未找到当前公开版的 Markdown 源稿，可点「查看原文」核对线上内容。'))
    for(const r of rows){
      const d=el('details',''),state=r.version===current.liveVersion?'线上版本':r.released?'曾发布':'历史稿'
      const summary=el('summary','V'+r.version+'　'+state+'　'+new Date(r.updated).toLocaleString('zh-CN')+'　'+(kindOf(r.draft)==='moment'?r.draft.tags:r.draft.title))
      const diff=el('pre',''),source=el('details','')
      source.append(el('summary','查看当时的完整正文'))
      source.ontoggle=()=>{if(source.open&&source.childElementCount===1)source.append(el('pre',r.draft.body))}
      d.ontoggle=()=>{if(d.open)diff.textContent=compareVersion(r.draft,capture())}
      const restore=el('button','将此版本载入编辑器')
      restore.onclick=()=>{
        if(!leave())return
        const latest=current
        edit({...latest,...r.draft,releaseAt:latest.releaseAt||''},true);dirty=true;revision++;count()
        feedback('已载入 V'+r.version+'，还未保存。请核对后保存修改稿或发布更新。')
      }
      d.append(summary,el('small','− 历史版本　 /　 + 当前编辑内容'),diff,source,restore);host.append(d)
    }
    host.scrollIntoView({block:'nearest'})
  }
  $('history-open').onclick=()=>task(showVersions)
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
    $('versions').replaceChildren();$('versions').hidden=true;work.classList.remove('focus-desk')
    for(const k of extraKeys)$(k).value=''
    $('release-at').value='';$('pin').checked=false
    side=false;$('editor-grid').classList.remove('split');$('split-live').textContent='双栏预览'
    for(const url of objects.values())URL.revokeObjectURL(url);
    objects.clear();proof.replaceChildren();$('cover-view').removeAttribute('src');
  }
  function reset(){
    listRequest++;recent.reset();past.reset();$('desk-list').prepend(past.box);fromLibrary=false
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
  const archive=$('article-library'),results=$('library-results'),year=$('library-year')
  let archiveRows=[],page=0,ticket=0,fromLibrary=false
  const dateLabel=t=>new Date(Date.parse(t)+28800000).toISOString().slice(0,10)
  const genres={essay:'长文',book:'读书',life:'随笔',literature:'文学',thought:'哲思',people:'人物',cinema:'映像'}
  function renderArchive(){
    const term=$('library-search').value.trim().toLowerCase().replace(/^#/,'')
    const sort=$('library-sort').value,mode=$('library-status').value
    const found=archiveRows.filter(p=>{
      const edited=p.live_version!==p.version
      if(mode==='editing'&&!edited||mode==='live'&&edited||mode==='scheduled'&&!p.releaseAt)return false
      if(year.value&&!dateLabel(p.published).startsWith(year.value))return false
      return !term||[p.title,p.working,p.series,p.keywords,...p.tags,p.id,genres[p.category]].some(t=>String(t??'').toLowerCase().includes(term))
    })
    if(sort==='old')found.reverse()
    if(sort==='edited')found.sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated))
    const size=10,pages=Math.ceil(found.length/size)
    page=Math.max(0,Math.min(page,pages-1))
    $('library-pages').hidden=pages<=1
    $('library-page').textContent=(page+1)+' / '+pages
    $('library-prev').disabled=!page;$('library-next').disabled=page+1>=pages
    $('library-info').textContent=!archiveRows.length?'还没有已发布的文章。':!found.length?'没有匹配的文章，请调整筛选条件。':'找到 '+found.length+' 篇 · 仅显示已发布文章'
    results.replaceChildren()
    for(const p of found.slice(page*size,(page+1)*size)){
      const li=el('li',''),copy=el('div',''),tools=el('div','')
      const state=p.releaseAt?'定时更新':p.version!==p.live_version?'有修改稿':'已发布'
      const info=el('small',dateLabel(p.published)+'　/　'+(genres[p.category]||'文章')+'　·　'+state)
      const name=el('button',p.title),open=el('button',state==='已发布'?'编辑':'继续编辑')
      name.className='open-post'
      const link=el('a','查看原文 ↗');link.href='/article/'+p.id+'/';link.target='_blank';link.rel='noopener'
      const versions=el('button','版本记录');versions.className='secondary'
      function enter(history){
        task(async()=>{
          const post=await api(undefined,'?id='+p.id)
          fromLibrary=true
          edit(post)
          if(history)await showVersions()
        })
      }
      name.onclick=open.onclick=()=>enter(false)
      versions.onclick=()=>enter(true)
      copy.append(info,name)
      if(p.working&&p.working!==p.title)copy.append(el('small','修改稿 · '+p.working))
      copy.append(el('small',[p.series,...p.tags.map(t=>'#'+t),'最近编辑 '+dateLabel(p.updated)].filter(Boolean).join('　')))
      tools.append(link,versions,open);li.append(copy,tools);results.append(li)
    }
  }
  async function refreshArchive(){
    const seq=++ticket
    $('library-info').textContent='正在读取历史文章…'
    try{
      const data=await control.library('articles')
      if(ticket!==seq)return
      archiveRows=data.items
      const prev=year.value,years=[...new Set(archiveRows.map(p=>dateLabel(p.published).slice(0,4)))]
      year.replaceChildren(new Option('全部年份',''),...years.map(y=>new Option(y+' 年',y)))
      year.value=years.includes(prev)?prev:''
      $('library-count').textContent=' / '+archiveRows.length+' 篇'
      renderArchive()
    }catch(e){if(ticket===seq)$('library-info').textContent='加载失败，请刷新。'+e.message}
  }
  archive.ontoggle=()=>{if(archive.open)refreshArchive()}
  $('reload-articles').onclick=refreshArchive
  $('library-link').onclick=e=>{
    e.preventDefault()
    if(!work.hidden){
      if(!leave())return
      reset();load()
    }
    if(archive.open)refreshArchive();else archive.open=true
    archive.scrollIntoView({block:'start'})
  }
  for(const k of ['search','year','status','sort'])$('library-'+k).oninput=()=>{page=0;renderArchive()}
  for(const k of ['prev','next'])$('library-'+k).onclick=()=>{page+=k==='prev'?-1:1;renderArchive();archive.scrollIntoView()}
  function resetArchive(){
    ticket++;fromLibrary=false;archiveRows=[];results.replaceChildren()
    $('library-info').textContent='';$('library-count').textContent=''
    archive.open=false;page=0
    year.replaceChildren(new Option('全部年份',''))
    $('library-search').value='';$('library-status').value='';$('library-sort').value='new'
  }
  let listRequest=0
  function openOld(p){
    if(!leave())return
    return task(async()=>{
      const entry=await api(undefined,'?id='+p.id)
      fromLibrary=false
      edit(entry)
    })
  }
  const past=rewind($('desk-list'),'全部稿件',openOld)
  const recent=rewind($('find-results'),'全部稿件',openOld)
  recent.box.querySelector('summary').onclick=e=>e.preventDefault()
  for(const view of [past,recent])view.refreshWith(load)
  function find(group){
    recent.reveal(group)
    $('find-old').scrollIntoView({block:'start'})
  }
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
      if(archive.open)refreshArchive()
      feedback('批量'+(op==='delete'?'删除':'撤回')+'完成：共处理 '+r.affected+' 篇。');
    });
  }
  if($('post-batch-withdraw'))$('post-batch-withdraw').onclick=()=>runPostBatch('withdraw');
  if($('post-batch-delete'))$('post-batch-delete').onclick=()=>runPostBatch('delete');
  async function load(){
    const request=++listRequest
    recent.box.open=true
    for(const view of [past,recent])view.message('正在读取稿件…')
    try{
      const data=await contentList('posts',()=>api())
      if(request!==listRequest)return
      items=data.items.map(p=>({...p,tags:Array.isArray(p.tags)?p.tags.join('，'):String(p.tags||'')}))
      const records=items.map(p=>({
        item:p,date:p.published||p.updated,extra:[p.updated,p.publishedTitle,genres[p.category]].join(' '),
        group:({article:'文章',moment:'动态',daily:'选刊',projects:'项目',friends:'友链'})[kindOf(p)]||kindOf(p),
        title:p.title||p.publishedTitle||p.excerpt||p.tags||'未命名草稿',
        detail:[p.publishedTitle&&p.title!==p.publishedTitle?'原名 '+p.publishedTitle:'',p.tags,p.series,p.excerpt].filter(Boolean).join(' · '),
        state:label(p),action:'编辑稿件'
      }))
      for(const view of [past,recent])view.set(records)
      const hints=[...new Set(items.flatMap(x=>x.tags.split(/[，,\s#]+/)).filter(Boolean))]
      $('tag-options').replaceChildren(...hints.map(t=>new Option(t,t)))
      renderList()
    }catch(e){
      if(request!==listRequest)return
      for(const view of [past,recent])view.message('稿件读取失败。'+e.message)
      feedback('稿件读取失败。'+e.message,true)
    }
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
      {headers:{Authorization:'Bearer '+credential,'X-Grant':grant},cache:'no-store'});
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
    $('revision-bar').hidden=!p.id
    $('versions').hidden=true
    $('revision-info').textContent=p.id?((p.published?'首发于 '+dateLabel(p.published)+' · 线上 V'+p.liveVersion+'　/　':'')+'当前 V'+p.version+(p.published&&p.modified?' · 修改尚未公开':'')):''
    $('back').textContent=fromLibrary?'← 历史文章':'← 创作列表'
    $('save').textContent=p.published?'保存修改稿':'保存草稿'
    $('state').textContent=p.id?label(p)+' · '+new Date(p.updated).toLocaleString('zh-CN'):channel.value==='moment'?'新动态':'新文章';
    $('remove').hidden=!p.id;$('withdraw').hidden=$('visit').hidden=!p.published;
    $('publish').textContent=p.published?'发布更新':channel.value==='moment'?'发布动态':'公开发布';
    if(p.published)$('visit').href=p.link?'/explore/'+p.kind+'/':'/article/'+p.id+'/';
    else $('visit').removeAttribute('href');
  }
  function edit(p={},loaded=false){
    release();feedback('');preview(false);$('desk-list').hidden=true;
    past.box.open=false;work.prepend(past.box)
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
  $('back').onclick=()=>{
    if(!leave())return
    const returning=fromLibrary
    reset();load()
    if(archive.open)refreshArchive()
    if(returning)archive.scrollIntoView({block:'start'})
  };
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
      if(p.deleted){reset();if(archive.open)refreshArchive();feedback('文章已删除。');await load();return}
      update(p);load();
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
        headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':file.type},body:file});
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
  return {reset(){resetArchive();reset()},leave,load,find};
})();

export const adminPage=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>站点管理 · DDDF152</title>
<style>
body{background:#edf4fa;color:#102344;max-width:960px;margin:5vh auto;padding:0 18px;font:16px/1.7 sans-serif}
body:before{content:"";position:fixed;inset:0 0 auto;height:4px;background:linear-gradient(90deg,#1452cc,#28c8ee,#c8fa32)}
.label{color:#1452cc;font:13px/1.3 Consolas,monospace;letter-spacing:2px}
.cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0}
.cards section{background:white;padding:14px 17px;border-top:3px solid #1452cc;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.cards b,.cards small{display:block}.cards strong{color:#1452cc;font:700 22px/1.8 Consolas,monospace}
summary{cursor:pointer;font-weight:600;padding:12px 0}details{border-top:1px solid #bacce3}
ul{list-style:none;padding:0;margin:0 0 14px}li{padding:8px 12px;background:white;border-bottom:1px solid #edf4fa;overflow-wrap:anywhere}
li a{color:#1452cc;text-decoration:none}li time{color:#526681;font-size:13px;margin-left:14px}
button:disabled{opacity:.6}.secondary{color:#1452cc;background:white}
@media(max-width:720px){.cards{grid-template-columns:1fr 1fr}.cards section{padding:10px}}
h1{font:700 28px serif;border-left:6px solid #124fcb;padding-left:16px}
article{background:white;border-top:3px solid #28c8ee;padding:16px 22px;margin:18px 0}
input,textarea,select,button{font:inherit;padding:7px 12px;margin:5px 8px 5px 0;border:1px solid #b7cbe2;max-width:100%;box-sizing:border-box}
textarea{width:100%;height:100px}
button{background:#1452cc;color:white;cursor:pointer}
p{white-space:pre-wrap;overflow-wrap:anywhere}small{color:#466289}
.quota-box{background:white;border-top:3px solid #1452cc;padding:16px 18px;margin:14px 0}
.quota-box.warn{border-top-color:#e68a00}.quota-box.tripped{border-top-color:#e01e5a}
.quota-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.quota-badge{font:700 13px/1 Consolas,monospace;padding:4px 9px;background:#e6f0ff;color:#1452cc}
.quota-box.warn .quota-badge{background:#fff3d6;color:#995c00}.quota-box.tripped .quota-badge{background:#ffe0ea;color:#b81447}
.quota-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0 12px}
.quota-item{background:#f5f8fd;padding:10px 12px;border-left:3px solid #1452cc}
.quota-item.warn{border-left-color:#e68a00}.quota-item.tripped{border-left-color:#e01e5a}
.quota-item b{display:block;font-size:13px}.quota-item strong{display:block;font:700 16px/1.5 Consolas,monospace;color:#102344}
.quota-bar{height:5px;background:#dce6f4;margin:6px 0 4px;overflow:hidden}
.quota-bar i{display:block;height:100%;background:#1452cc}.quota-item.warn .quota-bar i{background:#e68a00}.quota-item.tripped .quota-bar i{background:#e01e5a}
@media(max-width:720px){.quota-grid{grid-template-columns:1fr 1fr}}
</style><link rel="stylesheet" href="/static/desk.css">
<div class="label">DDDF152　 /　 JOURNAL</div>
<h1>写作与站点管理</h1>
<form id="auth"><input type="password" placeholder="管理口令" aria-label="管理口令" required autocomplete="off">
<select aria-label="审核状态"><option value="pending">待审核</option><option value="visible">已公开</option><option value="hidden">已隐藏</option></select>
<button>进入后台</button><button type="button" id="logout" class="secondary">退出</button></form>
<small>口令只在此页面使用。公开后的回复会随评论一起显示。</small>
<div id="panel" hidden>
<section id="studio">
<div class="studio-top"><div><div class="label">01 / WRITING</div><h2>我的文章</h2></div>
<button id="compose">＋ 写文章</button></div>
<div id="desk-list"><small id="writing-total"></small><div class="filters"><button data-scope="all" aria-pressed="true">全部</button><button data-scope="draft">草稿</button><button data-scope="live">已发布</button></div>
<div class="batch-bar" id="post-batch" hidden>
<label class="batch-check"><input type="checkbox" id="post-select-all">全选当前</label>
<span id="post-selected">已选 0 篇</span>
<button type="button" id="post-batch-withdraw" class="secondary" disabled>批量撤回</button>
<button type="button" id="post-batch-delete" class="secondary danger-btn" disabled>批量删除</button>
</div>
<ul id="manuscripts"></ul></div>
<section id="workspace" hidden>
<div class="studio-top"><button class="subtle" id="back">← 文章列表</button><small id="state"></small></div>
<input id="headline" autocomplete="off" aria-label="文章标题" maxlength="120" placeholder="写下标题">
<div class="meta-row"><select id="genre" aria-label="分类"><option value="essay">长文</option><option value="book">读书</option><option value="life">随笔</option></select>
<input id="keywords" autocomplete="off" placeholder="标签，用空格或逗号分隔" aria-label="标签" maxlength="180">
<button id="cover-pick" class="secondary">上传封面</button></div>
<div id="cover-row" hidden><img id="cover-view" alt="封面预览"><button id="clear-cover" class="subtle">移除封面</button></div>
<input id="abstract" aria-label="摘要" autocomplete="off" maxlength="180" placeholder="摘要（留空则自动摘取正文）">
<div class="toolbar"><button data-insert="heading">小标题</button><button data-insert="bold"><b>加粗</b></button><button data-insert="quote">引用</button><button data-insert="list">列表</button><button data-insert="link">链接</button>
<button id="image-pick">＋ 插图</button><button id="preview-toggle" aria-pressed="false">预览</button></div>
<input type="file" id="picture" hidden accept="image/jpeg,image/png,image/gif,image/webp">
<textarea id="markdown" autocomplete="off" placeholder="从这里开始写作… 支持 Markdown 和粘贴图片。" aria-label="Markdown 正文" maxlength="60000"></textarea>
<div id="proof" hidden></div>
<div class="studio-top"><small id="count"></small><small>图片 ≤ 5 MB · 请手动保存草稿</small></div>
<div class="paper-actions"><button id="publish">公开发布</button><button id="save" class="secondary">保存草稿</button>
<a id="visit" target="_blank" rel="noopener" hidden>查看原文 ↗</a><button id="withdraw" class="subtle">撤回</button><button id="remove" class="subtle">删除</button></div>
</section>
<p id="writing-note" role="status"></p>
</section>
<section id="sound-desk">
<div class="studio-top"><div><div class="label">02 / SOUNDTRACK · R2</div><h2>音乐管理（R2 私有曲库）</h2></div>
<div class="music-head-actions"><button id="music-quick-add">＋ 添加歌曲</button><button id="music-batch-upload" class="secondary">＋ 批量上传到 R2</button><button id="music-open" class="secondary">管理曲库</button></div></div>
<input type="file" id="music-multi-files" hidden multiple accept=".mp3,.m4a,.flac,.ogg,.wav">
<div id="music-pane" hidden>
<div class="music-tools"><button id="music-new">＋ 添加歌曲</button><a href="/explore/music/" target="_blank" rel="noopener">查看音乐馆 ↗</a><button id="music-purge-r2" class="secondary danger-btn">清空 R2 全部音乐</button></div>
<section id="music-edit" hidden>
<h3 id="music-caption"></h3>
<div class="music-fields">
<label>歌名 *<input id="music-title" maxlength="180" placeholder="选完音频文件可自动填充"></label><label>歌手 / 作曲者<input id="music-artist" maxlength="200" placeholder="例如：椎名林檎"></label>
<label>上传本地音频到 R2 * · 最大 60 MB<input type="file" id="music-file" accept=".mp3,.m4a,.flac,.ogg,.wav"></label>
<label>已上传 R2 音频地址<input id="music-url" maxlength="2048" readonly placeholder="选择本地音频后自动上传到 R2"></label>
<label>上传封面到 R2 · 最大 5 MB<input type="file" id="music-picture" accept=".png,.jpg,.jpeg,.webp,.gif"></label>
<label>已上传 R2 封面地址<input id="music-cover" maxlength="2048" readonly placeholder="可选，上传后自动填入"></label>
<label>排序权重 · 大者靠前<input type="number" id="music-priority" min="-99999" max="99999"></label>
<label>导入歌词文件<input type="file" id="music-lrc" accept=".lrc,.txt"></label>
</div>
<label>歌词 · 支持 LRC 时间轴<textarea id="music-lyrics" maxlength="50000" placeholder="[00:01.20] 第一行歌词"></textarea></label>
<label><input type="checkbox" id="music-hidden">暂不公开</label>
<p><small>已移除全部网易云外链，仅托管你上传至 Cloudflare R2 的音频（受 8 GiB 免费熔断保护）。删除歌曲会同步物理释放 R2 空间。</small></p>
<button id="music-save">保存并上线歌曲</button><button class="secondary" id="music-cancel">取消</button><button class="secondary danger-btn" id="music-remove">移除歌曲并释放 R2</button>
</section>
<div id="music-browser">
<div class="music-tools"><div class="music-scope" role="group" aria-label="曲库状态筛选"><button type="button" data-music-scope="all" aria-pressed="true">全部</button><button type="button" data-music-scope="public" aria-pressed="false">已公开</button><button type="button" data-music-scope="hidden" aria-pressed="false">未公开</button></div><input id="music-filter" type="search" placeholder="搜索歌名或歌手" aria-label="搜索曲库"><span id="music-total"></span></div>
<div class="batch-bar" id="music-batch" hidden>
<label class="batch-check"><input type="checkbox" id="music-select-all">全选当前</label>
<span id="music-selected">已选 0 首</span>
<button type="button" id="music-batch-show" class="secondary" disabled>批量公开</button>
<button type="button" id="music-batch-hide" class="secondary" disabled>批量隐藏</button>
<button type="button" id="music-batch-pin" class="secondary" disabled>批量置顶</button>
<button type="button" id="music-batch-remove" class="secondary danger-btn" disabled>批量删除并释放 R2</button>
</div>
<ul id="music-rows"></ul><button class="secondary" id="music-more">更多歌曲</button></div>
</div><p role="status" id="music-note"></p></section>
<div class="label">03 / SYSTEM</div>
<div class="cards">
<section><b>D1 · 文章与用户</b><strong id="articles"></strong><small id="users"></small></section>
<section><b>R2 · 静态图片</b><strong id="images"></strong><small>本机导出的图片，不含在线插图</small></section>
<section><b>KV · 文章缓存</b><strong id="cache"></strong><small>公开文章 · 15 分钟</small></section>
<section><b>Queues · 通知</b><strong id="queue"></strong><small id="queued"></small></section>
</div>
<button id="sync">同步静态文章和图片</button><button id="refresh" class="secondary">刷新状态</button>
<small id="mode"></small><p id="op" role="status"></p>
<section id="quota-box" class="quota-box" hidden>
<div class="quota-head"><div><div class="label">04 / FREE-TIER GUARD</div><h2 style="margin:2px 0 0;font-size:19px">Cloudflare 免费额度监控与熔断</h2></div><span id="quota-status" class="quota-badge"></span></div>
<div id="quota-grid" class="quota-grid"></div>
<div><button id="breaker-toggle" class="secondary"></button><button id="reconcile-r2" class="secondary">校准 R2 实占空间</button><small id="quota-meta"></small></div>
</section>
<details open><summary>站内通知</summary><ul id="inbox"></ul><button id="read" class="secondary">全部标为已读</button></details>
<details><summary>本机导出的静态文章</summary><ul id="posts"></ul></details>
<details><summary>最近互动的读者</summary><ul id="people"></ul></details>
<h2>评论与留言审核</h2>
<div class="batch-bar" id="msg-batch" hidden>
<label class="batch-check"><input type="checkbox" id="msg-select-all">全选本页</label>
<span id="msg-selected">已选 0 条</span>
<button type="button" id="msg-batch-visible" class="secondary" disabled>批量公开</button>
<button type="button" id="msg-batch-hidden" class="secondary danger-btn" disabled>批量隐藏</button>
</div>
</div>
<p role="status" id="notice"></p><main></main><button hidden id="next">查看更多</button>
<script>
const auth=document.querySelector('form'),key=auth.querySelector('input'),state=auth.querySelector('select');
const list=document.querySelector('main'),note=document.querySelector('#notice'),next=document.querySelector('#next');
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const byId=id=>document.getElementById(id);
const panel=byId('panel'),op=byId('op');
let session=0;
async function call(path,body,endpoint='/api/moderate'){
  const started=session;
  const headers={'Authorization':'Bearer '+key.value.trim()};
  if(body)headers['Content-Type']='application/json';
  const res=await fetch(endpoint+path,{method:body?'POST':'GET',headers,body:JSON.stringify(body)});
  const result=await res.json();
  if(started!==session)throw Error('登录已结束。');
  if(!res.ok)throw new Error(result.error);
  return result;
}
const ops=body=>call('',body,'/api/ops');
const topicName=t=>({board:'留言板',music:'音乐馆',friends:'友链'}[t]||t.replace('article-','文章 #').replace('lab-','灵境 '));
const when=t=>el('time',new Date(t*1000).toLocaleString('zh-CN'));
function draw(id,rows,render){
  const ul=byId(id);ul.replaceChildren();
  for(const row of rows){const li=el('li','');render(li,row);ul.append(li)}
  if(!rows.length)ul.append(el('li','暂无记录'));
}
async function overview(){
  const s=await ops();
  panel.hidden=false;
  byId('mode').textContent=s.local?'本机模拟 · 未连接云端':'Cloudflare';
  byId('articles').textContent=s.published+' / '+s.total;
  byId('users').textContent='静态文章 · '+s.readers+' 位互动读者';
  byId('images').textContent=s.r2?s.stored+' / '+s.images:'未绑定';
  byId('queue').textContent=s.queue?s.unread+' 未读':'未绑定';
  byId('queued').textContent=s.queued+' 条等待投递';
  byId('cache').textContent=s.kv?'已绑定':'未绑定';
  draw('inbox',s.inbox,(li,item)=>{
    li.textContent=(item.seen?'':'● ')+topicName(item.topic)+(item.kind==='like'?' 收到点赞':' 有新留言待查看');
    li.append(when(item.created));
  });
  draw('people',s.people,(li,p)=>{li.textContent=p.nickname||'匿名读者';li.append(when(p.last_seen))});
  draw('posts',s.posts,(li,p)=>{const link=el('a','#'+p.id+'　'+p.title);link.href='/article/'+p.id+'/';li.append(link)});
  byId('read').disabled=!s.unread;
  byId('read').onclick=()=>operate(async()=>{await ops({action:'read',through:s.inbox[0].id})});
  renderQuota(s.quota);
}
function fmtBytes(n){
  if(n>=1073741824)return (n/1073741824).toFixed(2)+' GB';
  if(n>=1048576)return (n/1048576).toFixed(1)+' MB';
  if(n>=1024)return (n/1024).toFixed(1)+' KB';
  return n+' B';
}
function fmtVal(n,unit){return unit==='bytes'?fmtBytes(n):Number(n).toLocaleString('en-US')}
function renderQuota(q){
  const box=byId('quota-box'),grid=byId('quota-grid');
  if(!q){box.hidden=true;return}
  box.hidden=false;
  box.className='quota-box'+(q.status==='ok'?'':' '+q.status);
  byId('quota-status').textContent=q.manual?'手动紧急熔断中':q.status==='tripped'?'已自动熔断保护':q.status==='warn'?'接近安全阈值 (≥70%)':'正常 · 免费安全区内';
  const rows=[
    ['R2 总存储（防扣费）',q.meters.r2Bytes],
    ['R2 月写入 Class A',q.meters.r2ClassA],
    ['R2 月读取 Class B',q.meters.r2ClassB],
    ['Worker 日请求',q.meters.workerReq],
    ['KV 日写入',q.meters.kvWrites],
    ['Queues 日操作',q.meters.queueOps]
  ];
  grid.replaceChildren();
  for(const [title,m] of rows){
    const card=el('div','');
    card.className='quota-item'+(m.tripped?' tripped':m.warn?' warn':'');
    const bar=el('div','');bar.className='quota-bar';
    const fill=el('i','');fill.style.width=Math.min(100,m.pct)+'%';bar.append(fill);
    card.append(el('b',title),el('strong',fmtVal(m.used,m.unit)+' / '+fmtVal(m.cap,m.unit)),bar,
      el('small','熔断占比 '+m.pct+'% · 免费上限 '+fmtVal(m.free,m.unit)));
    grid.append(card);
  }
  const btn=byId('breaker-toggle');
  btn.textContent=q.manual?'解除紧急熔断':'开启紧急熔断（纯静态保底）';
  btn.onclick=()=>operate(async()=>{await ops({action:'breaker',tripped:!q.manual})});
  byId('reconcile-r2').onclick=()=>operate(async()=>{
    const r=await ops({action:'reconcile_r2'});
    op.textContent=r.supported?'已校准 R2：'+r.objects+' 个对象，共 '+fmtBytes(r.bytes):'当前环境不支持 R2 列举。';
  });
  byId('quota-meta').textContent='统计日 '+q.day+' · 统计月 '+q.month+' · 已登记 R2 对象 '+q.r2Objects+' 个';
}
async function operate(fn){
  const btn=byId('sync');btn.disabled=true;op.textContent='正在处理…';
  try{await fn();await overview();op.textContent='已更新。'}
  catch(e){op.textContent=e.message}
  finally{btn.disabled=false}
}
byId('refresh').onclick=()=>operate(async()=>{});
byId('sync').onclick=()=>operate(async()=>{
  let remaining=Infinity;
  while(remaining>0){
    const result=await ops({action:'sync'});
    if(result.remaining>=remaining)throw Error('同步没有进展，请检查图片存储绑定。');
    remaining=result.remaining;op.textContent='剩余 '+remaining+' 项';
  }
});
let msgSelected=new Set();
function syncMsgBatch(){
  const boxes=[...list.querySelectorAll('.msg-pick')];
  const bar=byId('msg-batch');
  bar.hidden=!boxes.length;
  const checked=boxes.filter(b=>b.checked).map(b=>Number(b.value));
  msgSelected=new Set(checked);
  byId('msg-selected').textContent='已选 '+checked.length+' 条';
  byId('msg-select-all').checked=boxes.length>0&&checked.length===boxes.length;
  byId('msg-batch-visible').disabled=!checked.length;
  byId('msg-batch-hidden').disabled=!checked.length;
}
byId('msg-select-all').onchange=e=>{
  for(const b of list.querySelectorAll('.msg-pick'))b.checked=e.target.checked;
  syncMsgBatch();
};
async function batchModerate(target){
  const ids=[...msgSelected];if(!ids.length)return;
  if(!confirm('确定将选中的 '+ids.length+' 条留言批量设为「'+(target==='visible'?'公开':'隐藏')+'」？'))return;
  note.textContent='正在批量处理…';
  try{
    const r=await call('',{action:'batch',state:target,ids});
    await show();
    note.textContent='已批量更新 '+r.affected+' 条留言。';
  }catch(e){note.textContent=e.message}
}
byId('msg-batch-visible').onclick=()=>batchModerate('visible');
byId('msg-batch-hidden').onclick=()=>batchModerate('hidden');
async function show(before=''){
  if(!before){list.replaceChildren();msgSelected.clear()}
  note.textContent='正在读取…';next.hidden=true;
  try{
    const result=await call('?state='+state.value+'&before='+before);
    for(const item of result.items){
      const card=el('article',''),reply=el('textarea','');
      const head=el('div','');head.className='msg-card-head';
      const pick=el('input','');pick.type='checkbox';pick.className='msg-pick';pick.value=String(item.id);
      pick.onchange=syncMsgBatch;
      head.append(pick,el('small',topicName(item.topic)+' · '+new Date(item.created*1000).toLocaleString()));
      reply.value=item.reply;reply.placeholder='回复（可选）';reply.maxLength=1500;
      card.append(head,el('h3',item.nickname),el('p',item.body),reply);
      for(const [label,target] of [['公开并保存回复','visible'],['隐藏','hidden']]){
        const btn=el('button',label);
        btn.onclick=async()=>{
          btn.disabled=true;
          try{await call('',{id:item.id,state:target,reply:reply.value});await show()}
          catch(e){note.textContent=e.message;btn.disabled=false}
        };
        card.append(btn);
      }
      list.append(card);
    }
    syncMsgBatch();
    note.textContent=list.children.length?'已显示 '+list.children.length+' 条':'这里暂时没有内容。';
    next.hidden=!result.more;
    next.onclick=()=>show(result.items.at(-1).id);
  }catch(e){note.textContent=e.message}
}
auth.onsubmit=async e=>{
  e.preventDefault();if(!desk.leave()||!soundDesk.leave())return;soundDesk.reset();session++;desk.reset();panel.hidden=true;list.replaceChildren();op.textContent='';
  try{await overview();await Promise.all([desk.load(),soundDesk.load(),show()])}catch(error){note.textContent=error.message}
};
state.onchange=()=>{if(key.value)show()};
document.querySelector('#logout').onclick=()=>{
  if(!desk.leave()||!soundDesk.leave())return;
  soundDesk.reset();desk.reset();
  session++;key.value='';panel.hidden=true;list.replaceChildren();next.hidden=true;
  for(const id of ['inbox','people','posts'])byId(id).replaceChildren();
  note.textContent='已退出。';
};
</script><script src="/static/desk.js"></script><script src="/static/music-desk.js"></script></html>`;

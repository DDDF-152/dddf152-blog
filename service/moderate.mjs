export const adminPage=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>站点管理 · DDDF152</title>
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/static/favicon-32.png?v=2">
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
#photos{background:white;border-top:3px solid #1452cc;padding:4px 18px;margin:18px 0}
#photos summary{color:#1452cc}#photo-preview{max-width:100%;max-height:220px}
#photo-list li{display:flex;align-items:center;gap:12px;border-top:1px solid #dce6f4}
#photo-list img{width:64px;height:54px;object-fit:cover}#photo-list span{flex:1}
#channels{display:flex;flex-wrap:wrap;gap:5px;margin:12px 0}
#channels button{margin:0}#channels a{padding:5px;color:#1452cc}
#photo-queue li{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#photo-queue input{flex:1;min-width:110px;width:130px}
#photo-queue img{width:54px;height:54px;object-fit:cover}
#photo-queue small{width:100%}
#edition{margin:16px 0;background:white;border-top:3px solid #1452cc;padding:4px 18px}
#edition summary{color:#1452cc}
#edition form{padding-bottom:12px}
#edition select{display:block;width:100%;margin:6px 0 12px;color:#102344;background:white}
#edition-current{padding:10px 14px;border-left:3px solid #1452cc;background:#eef5ff;overflow-wrap:anywhere}
#edition a{color:#1452cc}#edition-view{display:inline-block;margin-block:6px;white-space:nowrap}#edition-view[hidden]{display:none}
#edition-status{display:block;overflow-wrap:anywhere}

#site-settings summary{color:#1452cc}
#site-form fieldset{padding:0;margin:0;border:0;min-width:0}
.site-grid,.site-files{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:12px 0}
.site-files{grid-template-columns:repeat(3,minmax(0,1fr))}
#site-form input{display:block;width:100%;margin-right:0}
#site-form textarea{height:76px;resize:vertical}
.site-card{background:linear-gradient(140deg,#f3fcff,#d6e7ff);border:1px solid #aec9ed;color:#103992;padding:18px;overflow-wrap:anywhere;font:bold 16px/1.45 monospace}
.site-card strong{display:block;font-size:28px;margin-top:20px}
.site-card p{font:15px/1.55 sans-serif;white-space:pre-line;color:#203959}
.site-tab{background:white;padding:6px;margin:8px 0 14px;font:14px sans-serif}
.site-card img{vertical-align:middle;object-fit:contain;width:30px;height:30px;margin-right:8px}
#sample-icon{width:16px;height:16px}#sample-avatar{width:46px;height:46px;object-fit:cover;border-radius:50%}
@media(max-width:690px){.site-files,.site-grid{grid-template-columns:minmax(0,1fr)}}
#studio .meta-row.tags-only{display:block}#studio .tags-only #keywords{width:100%}
</style><link rel="stylesheet" href="/static/desk.css"><link rel="stylesheet" href="/static/control.css?v=music1"><link rel="stylesheet" href="/static/diary.css?v=1">
<div class="label">DDDF152　 /　 JOURNAL</div>
<h1>写作与站点管理</h1>
<form id="auth"><input type="password" placeholder="管理口令" aria-label="管理口令" required autocomplete="off">
<select aria-label="审核状态"><option value="pending">待审核</option><option value="visible">已公开</option><option value="hidden">已隐藏</option></select>
<input type="text" inputmode="numeric" id="otp" hidden maxlength="6" placeholder="六位动态验证码" aria-label="动态验证码" autocomplete="one-time-code"><button>进入后台</button><button type="button" id="logout" class="secondary">退出</button></form>
<small>口令只在此页面使用。公开后的回复会随评论一起显示。</small>
<div id="panel" hidden>
<nav id="control-nav"><b>DF / CONTROL</b>
<a href="#insights">概览与统计</a><a href="#studio">写作与稿件</a><a href="#diary-desk">日记</a><a href="#article-library" id="library-link">历史文章</a><a href="#site-settings">站点与布局</a><a href="#photos">照片墙</a><a href="#music-picks">音乐推荐</a><a href="#media-library">图片资源</a><a href="#edition">每日选刊</a><a href="#moderation">互动审核</a><a href="#vault">备份与文集</a><a href="#quota-box">用量</a></nav>
<details id="diary-desk"><summary>日记　/　写日记与我的星图</summary><div id="diary-owner"></div></details>
<details id="music-picks"><summary>音乐推荐　/　选曲与推荐语</summary><div id="pick-manager"></div></details>
<details id="insights"><summary>创作概览　/　访问分析与私信</summary><div id="dashboard-data"></div></details>
<details id="vault"><summary>数据备份　/　恢复草稿与年度文集</summary><div id="vault-body"></div></details>
<details id="media-library"><summary>图片资源　/　使用位置与回收站</summary><div id="media-body"></div></details>
<details id="site-settings">
<summary>站点设置　/　图标、头像与个性签名</summary>
<form id="site-form"><fieldset disabled>
<div class="site-grid"><div>
<label>网站名称<input id="site-title" required maxlength="32"></label>
<label>网站简介<textarea id="site-intro" maxlength="150" placeholder="显示在首页标题下方，最多 150 字"></textarea></label>
<label>个性签名<textarea id="site-signature" maxlength="80" placeholder="显示在首页作者名下，最多 80 字"></textarea></label></div>
<div class="site-card"><small>实时预览</small>
<div class="site-tab"><img id="sample-icon" hidden alt=""><span id="sample-tab"></span></div>
<div><img id="sample-logo" hidden alt=""><span id="default-logo">✧ </span>DDDF152　<small>DF // 152</small></div>
<strong id="sample-title"></strong><small>152 HZ</small><p id="sample-intro"></p>
<div><img id="sample-avatar" hidden alt=""><span id="default-avatar">◎ </span>DDDF152</div>
<p id="sample-signature"></p></div></div>
<small>支持 PNG、JPG、WebP、GIF、ICO 和 AVIF，每张最多 20 MB。大图会自动缩小，网页图标转为 PNG，缩小或转换格式时仅保留静态画面。</small>
<div class="site-files"><div><label>网页图标<input id="site-icon" type="file" accept="image/png,image/jpeg,image/webp,image/gif,.ico,.avif"></label><button type="button" class="secondary" id="clear-icon">恢复默认</button></div><div><label>左上角 Logo<input id="site-logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif,.ico,.avif"></label><button type="button" class="secondary" id="clear-logo">恢复默认</button></div><div><label>个人头像<input id="site-avatar" type="file" accept="image/png,image/jpeg,image/webp,image/gif,.ico,.avif"></label><button type="button" class="secondary" id="clear-avatar">恢复默认</button></div></div>
<div id="layout-panel"></div><button>保存站点设置</button><button type="button" class="secondary" id="site-reset">撤销修改</button>
</fieldset></form>
<p role="status" id="site-status"></p><button type="button" id="site-retry" hidden>重新加载</button>
</details>
<details id="photos">
<summary>＋ 上传照片　/　批量上传与管理</summary>
<form id="photo-form">
<small>支持多选。JPG、PNG、WebP 最高 20 MB，发布前会重编码去除原始元数据并缩小至最长边 2400 像素。GIF 限 5 MB，原样上传。地点等选填信息会公开。</small><br>
<input id="photo-file" multiple type="file" required accept="image/jpeg,image/png,image/gif,image/webp" aria-label="选择照片"><br>
<ul id="photo-queue"></ul><img id="photo-preview" hidden alt="照片预览"><br>
<input id="photo-title" maxlength="100" placeholder="照片标题" aria-label="照片标题" required>
<input id="photo-album" maxlength="40" placeholder="统一分组（选填）" aria-label="照片分组">
<div class="control-fields"><label>拍摄时间<input type="date" id="photo-taken"></label><label>地点<input maxlength="70" id="photo-place"></label><label>设备<input maxlength="70" id="photo-camera"></label><label><input type="checkbox" id="photo-download"> 显示下载入口</label></div>
<textarea id="photo-description" maxlength="300" placeholder="统一照片说明（选填）" aria-label="照片说明"></textarea>
<button id="photo-submit">发布到照片墙</button> <a href="/explore/photowall/" target="_blank" rel="noopener">查看照片墙 ↗</a>
</form>
<p id="photo-status" role="status"></p>
<small>重复上传同一张照片会更新其信息。撤下只移除照片墙展示，保留存储文件和文章引用。</small>
<ul id="photo-list"></ul></details>
<details id="edition">
<summary>每日选刊　/　选择推荐文章</summary>
<form id="edition-form">
<label>选刊日期（北京时间） <input type="date" required id="edition-day"></label>
<button type="button" id="edition-today" class="secondary">今天</button>
<button type="button" id="edition-refresh" class="secondary">刷新</button>
<p id="edition-current"></p>
<label>已发布文章<select id="edition-post" required disabled></select></label>
<label>本期封面（选填）<input id="edition-art" type="file" accept="image/jpeg,image/png,image/gif,image/webp"></label><label><input id="edition-clear" type="checkbox"> 恢复文章封面</label><small id="edition-info"></small>
<textarea id="edition-note" maxlength="600" placeholder="编者按 · 为什么推荐这篇文章？"></textarea><button id="edition-save" disabled>保存选刊</button>
<button type="button" id="edition-auto" class="secondary" disabled>恢复自动轮选</button>
<a id="edition-view" target="_blank" rel="noopener" hidden>查看当期 ↗</a>
<p id="edition-status" role="status"></p>
<small>每天可指定一篇文章，重新选择会替换当天的推荐。未来日期会在当天生效。未指定或原文撤回时，系统自动轮选。</small>
</form></details>
<section id="studio">
<div class="studio-top"><div><div class="label">01 / WRITING</div><h2>我的创作</h2></div>
<button id="compose">＋ 写文章</button></div>
<div id="desk-list">
<details id="article-library">
<summary>历史文章 <small id="library-count"></small></summary>
<div class="library-tools">
<input id="library-search" type="search" placeholder="搜标题、标签、专题或编号" aria-label="搜索历史文章">
<select id="library-year" aria-label="发表年份"><option value="">全部年份</option></select>
<select id="library-status" aria-label="稿件状态"><option value="">全部状态</option><option value="editing">有修改稿</option><option value="scheduled">定时更新</option><option value="live">无修改稿</option></select>
<select id="library-sort" aria-label="文章顺序"><option value="new">发表从新到旧</option><option value="old">发表从旧到新</option><option value="edited">最近编辑</option></select>
</div>
<div class="studio-top"><small id="library-info" role="status"></small><button id="reload-articles" class="subtle">刷新列表</button></div>
<ol id="library-results"></ol>
<div class="studio-top" id="library-pages" hidden><button class="secondary" id="library-prev">上一页</button><small id="library-page"></small><button class="secondary" id="library-next">下一页</button></div>
</details>
<div class="label">EXPLORE　/　探索管理</div>
<div id="channels">
<button data-create="moment">＋ 发动态</button>
<button data-create="projects">＋ 项目</button><button data-create="friends">＋ 友链</button>
<a href="/lab/" target="_blank" rel="noopener">灵境 ↗</a><a href="#moderation">留言审核 ↓</a></div>
<small>按主题分类，原有文章的分类可以继续使用。动态适合随手记录。每日选刊自动轮选公开文章，可在上方「每日选刊」中指定文章。</small><br>
<select id="kind-filter" aria-label="按栏目筛选"><option value="">所有栏目</option></select><small id="writing-total"></small><div class="filters"><button data-scope="all" aria-pressed="true">全部</button><button data-scope="draft">草稿</button><button data-scope="live">已发布</button></div>
<div class="batch-bar" id="post-batch" hidden>
<label class="batch-check"><input type="checkbox" id="post-select-all">全选当前</label>
<span id="post-selected">已选 0 篇</span>
<button type="button" id="post-batch-withdraw" class="secondary" disabled>批量撤回</button>
<button type="button" id="post-batch-delete" class="secondary danger-btn" disabled>批量删除</button>
</div>
<ul id="manuscripts"></ul></div>
<section id="workspace" hidden>
<div class="studio-top"><button class="subtle" id="back">← 创作列表</button><small id="state"></small></div>
<div class="studio-top" id="revision-bar" hidden><small id="revision-info"></small><button id="history-open" class="secondary">历史版本与对比</button></div>
<div id="versions" hidden></div>
<label>发布到 <select id="channel"><option value="article">文章</option><option value="moment">动态</option><option value="daily" hidden>往期选刊</option><option value="projects">项目</option><option value="friends">友链</option></select></label>
<label id="lab-field"><input id="in-lab" type="checkbox" checked>收录到灵境</label>
<label id="issue-field" hidden>往期选刊日期 <input type="date" id="issue"></label>
<input id="external-link" type="url" aria-label="站点网址" placeholder="完整网址 https://…" hidden>
<input id="headline" autocomplete="off" aria-label="文章标题" maxlength="120" placeholder="写下标题">
<div class="meta-row"><select id="genre" aria-label="分类"><option value="essay">长文</option><option value="book">读书</option><option value="life">随笔</option><option value="literature">文学</option><option value="thought">哲思</option><option value="cinema">映像</option><option value="people">人物</option></select>
<datalist id="tag-options"></datalist><input list="tag-options" id="keywords" autocomplete="off" placeholder="标签，用空格或逗号分隔" aria-label="标签" maxlength="180">
<button id="cover-pick" class="secondary">上传封面</button></div>
<div id="cover-row" hidden><img id="cover-view" alt="封面预览"><button id="clear-cover" class="subtle">移除封面</button></div>
<input id="subtitle" maxlength="120" aria-label="副标题" placeholder="副标题 / 项目版本 / 友链推荐语">
<details id="post-extra"><summary>专题、关联、思想切片与修订</summary>
<div class="control-fields"><label>专题名<input id="series" maxlength="60"></label><label>篇章顺序<input id="position" type="number" min="1" max="9999"></label>
<label>关联文章（标题或编号，逗号分隔）<input id="related" maxlength="240"></label>
<label>动态心情<input id="mood" maxlength="60"></label><label>项目状态或友链作者<input id="stage" maxlength="60"></label>
<label>公开修订说明<input id="changeNote" maxlength="160"></label>
<label><input type="checkbox" id="pin"> 首页优先推荐 / 置顶动态</label></div>
<textarea id="fragment" maxlength="350" placeholder="思想切片 · 由你选取，随文章公开"></textarea></details>
<input id="abstract" aria-label="摘要" autocomplete="off" maxlength="180" placeholder="摘要（留空则自动摘取正文）">
<div class="toolbar"><button data-insert="heading">小标题</button><button data-insert="bold"><b>加粗</b></button><button data-insert="quote">引用</button><button data-insert="list">列表</button><button data-insert="link">链接</button>
<button id="visual-text">可视化撰写</button><button id="insert-note">脚注</button><button id="insert-table">表格</button><button id="insert-rule">分隔线</button><button id="find-text">替换</button><button id="split-live">双栏预览</button><button id="fullscreen-write">全屏写作</button><button id="image-pick">＋ 插图</button><button id="preview-toggle" aria-pressed="false">预览</button></div>
<input type="file" id="picture" hidden accept="image/jpeg,image/png,image/gif,image/webp">
<div id="editor-grid"><textarea id="markdown" autocomplete="off" placeholder="从这里开始写作… 支持 Markdown 和粘贴图片。" aria-label="Markdown 正文" maxlength="60000"></textarea>
<div id="proof" hidden></div></div>
<div class="studio-top"><small id="count"></small><small>图片 ≤ 5 MB · 自动保存不会公开</small></div>
<details id="schedule-box"><summary>定时发布 / 时间胶囊</summary><label>按本机时区选择<input id="release-at" type="datetime-local"></label><button id="schedule-save">保存定时稿</button><small>每 15 分钟检查一次。再次手动保存普通草稿会取消定时。</small></details><div class="paper-actions"><button id="publish">公开发布</button><button id="save" class="secondary">保存草稿</button>
<a id="visit" target="_blank" rel="noopener" hidden>查看原文 ↗</a><button id="withdraw" class="subtle">撤回</button><button id="remove" class="subtle">删除</button></div>
</section>
<p id="writing-note" role="status"></p>
</section>
<div class="label">02 / SYSTEM</div>
<div class="cards">
<section><b>D1 · 文章与用户</b><strong id="articles"></strong><small id="users"></small></section>
<section><b>R2 · 静态图片</b><strong id="images"></strong><small>本机导出的图片，不含在线插图</small></section>
<section><b>KV · 文章缓存</b><strong id="cache"></strong><small>公开文章 · 15 分钟</small></section>
<section><b>Queues · 通知</b><strong id="queue"></strong><small id="queued"></small></section>
</div>
<button id="sync">同步静态文章和图片</button><button id="refresh" class="secondary">刷新状态</button><button id="backup-json" class="secondary">导出全库备份 (JSON)</button><button id="backup-md" class="secondary">导出文章归档 (Markdown)</button>
<small id="mode"></small><p id="op" role="status"></p>
<section id="quota-box" class="quota-box" hidden>
<div class="quota-head"><div><div class="label">03 / FREE-TIER GUARD</div><h2 style="margin:2px 0 0;font-size:19px">Cloudflare 免费额度监控与熔断</h2></div><span id="quota-status" class="quota-badge"></span></div>
<div id="quota-grid" class="quota-grid"></div>
<div><button id="breaker-toggle" class="secondary"></button><button id="reconcile-r2" class="secondary">校准 R2 实占空间</button><small id="quota-meta"></small></div>
</section>
<details open><summary>站内通知</summary><ul id="inbox"></ul><button id="read" class="secondary">全部标为已读</button></details>
<details><summary>本机导出的静态文章</summary><ul id="posts"></ul></details>
<details><summary>最近互动的读者</summary><ul id="people"></ul></details>
<h2 id="moderation">评论与留言审核</h2>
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
let grant='';
const panel=byId('panel'),op=byId('op');
let session=0;
async function call(path,body,endpoint='/api/moderate'){
  const started=session;
  const headers={'Authorization':'Bearer '+key.value.trim(),'X-Grant':grant};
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
function downloadFile(name,content,mime){
  const blob=new Blob([content],{type:mime});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
async function runBackup(mode){
  const btn=byId(mode==='json'?'backup-json':'backup-md');
  btn.disabled=true;op.textContent='正在打包导出云端数据…';
  try{
    const data=await call('?export=backup',undefined,'/api/ops');
    const stamp=new Date().toISOString().slice(0,10).replaceAll('-','');
    if(mode==='json'){
      downloadFile('dddf152-backup-'+stamp+'.json',JSON.stringify(data,null,2),'application/json;charset=utf-8');
      op.textContent='已导出完整 JSON 备份（云端作品 '+data.counts.online_posts+' 篇、照片 '+data.counts.wall_photos+' 张、留言 '+data.counts.messages+' 条）。';
    }else{
      const chunks=['# DDDF152 文章与创作备份\\n\\n> 导出时间：'+data.exported_at+'\\n'];
      for(const p of (data.online_posts||[])){
        const d=p.draft&&typeof p.draft==='object'?p.draft:{};
        const title=d.title||p.live?.title||'无题';
        const tags=Array.isArray(p.live?.tags)?p.live.tags.join(', '):(d.tags||'');
        chunks.push([
          '---',
          'id: '+p.id,
          'title: '+JSON.stringify(title),
          'kind: '+(d.kind||p.live?.kind||'article'),
          'category: '+(d.category||p.live?.category||'essay'),
          'status: '+(p.published?'published':'draft'),
          'published: '+(p.published||''),
          'updated: '+(p.updated||''),
          'tags: '+JSON.stringify(tags),
          '---','',
          d.body||'',
          ''
        ].join('\\n'));
      }
      for(const p of (data.static_articles||[])){
        chunks.push([
          '---',
          'id: '+p.id,
          'title: '+JSON.stringify(p.title||'无题'),
          'kind: '+(p.kind||'article'),
          'status: static',
          'published: '+(p.published||''),
          'tags: '+JSON.stringify((p.tags||[]).join(', ')),
          '---','',
          p.body||'',
          ''
        ].join('\\n'));
      }
      downloadFile('dddf152-articles-'+stamp+'.md',chunks.join('\\n'),'text/markdown;charset=utf-8');
      op.textContent='已导出 Markdown 归档（共 '+(data.counts.online_posts+data.counts.static_articles)+' 篇）。';
    }
  }catch(e){op.textContent=e.message}
  finally{btn.disabled=false}
}
byId('backup-json').onclick=()=>runBackup('json');
byId('backup-md').onclick=()=>runBackup('md');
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
      if(item.website||item.avatar||item.parent)card.append(el('small',[item.parent?'回复 #'+item.parent:'',item.website,item.avatar].filter(Boolean).join(' · ')));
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
const photoDesk=(()=>{
  const form=byId('photo-form'),file=byId('photo-file'),preview=byId('photo-preview'),msg=byId('photo-status');
  const api=data=>call('',data,'/api/studio/photos');
  let queue=[];
  const submit=byId('photo-submit'),title=byId('photo-title');
  function lock(value){
    for(const node of form.elements)node.disabled=value;
    if(!value)for(const row of queue)row.input.disabled=row.done;
  }
  function clear(){
    for(const row of queue)URL.revokeObjectURL(row.src);
    queue=[];byId('photo-queue').replaceChildren();
    title.hidden=false;title.required=true;title.value='';submit.textContent='发布到照片墙';
    if(preview.src)URL.revokeObjectURL(preview.src);
    preview.removeAttribute('src');preview.hidden=true;
  }
  function reset(){
    clear();lock(false);form.reset();byId('photos').open=false;msg.textContent='';
    byId('photo-list').replaceChildren();byId('photo-submit').disabled=false;
  }
  async function load(){
    const {items}=await api();
    draw('photo-list',items,(li,item)=>{
      const img=el('img',''),btn=el('button','撤下');
      img.src=item.card||item.url;img.loading='lazy';img.alt=item.title;btn.className='secondary';
      btn.onclick=async()=>{
        if(!confirm('从照片墙撤下「'+item.title+'」？'))return;
        const started=session;btn.disabled=true;
        try{await api({action:'remove',id:item.id});msg.textContent='已撤下。';await load()}
        catch(err){if(started===session)msg.textContent=err.message;btn.disabled=false}
      };
      const edit=el('details',''),save=el('button','保存资料');
      edit.append(el('summary','编辑资料'));
      const inputs={};
      for(const [k,label,max] of [['title','标题',100],['album','相册',40],['description','说明',300],['taken','拍摄日期',10],['place','地点',70],['camera','设备',70],['download','显示下载',0]]){
        const line=el('label',label),input=inputs[k]=el('input','');
        if(k==='taken')input.type='date';
        if(k==='download'){input.type='checkbox';input.checked=!!item.download}
        else{input.maxLength=max;input.value=item[k]||''}
        line.append(input);edit.append(line);
      }
      save.onclick=async()=>{
        save.disabled=true;
        try{
          const values=Object.fromEntries(Object.entries(inputs).map(([k,n])=>[k,n.type==='checkbox'?n.checked:n.value]));
          await api({action:'publish',url:item.url,...values});await load()
        }catch(e){msg.textContent=e.message}finally{save.disabled=false}
      };
      edit.append(save);
      li.append(img,el('span',item.title+(item.album?' · '+item.album:'')),edit,btn);
    });
  }
  byId('photos').ontoggle=e=>{
    const started=session;
    if(e.target.open)load().catch(err=>{if(started===session)msg.textContent=err.message});
  };
  file.onchange=()=>{
    clear();msg.textContent='';
    const many=file.files.length>1;
    title.hidden=many;title.required=!many;
    for(const f of file.files){
      const src=URL.createObjectURL(f),input=many?el('input',''):title,status=el('small',f.name+' · 待上传');
      input.maxLength=100;input.value=f.name.replace(/[.][^.]+$/,'').slice(0,100);
      const img=many?el('img',''):preview;
      img.src=src;img.hidden=false;
      if(many){
        const li=el('li','');input.setAttribute('aria-label',f.name+' 的标题');
        li.append(img,input,status);byId('photo-queue').append(li);
      }
      queue.push({f,src,input,status,done:false});
    }
    if(many)submit.textContent='发布 '+queue.length+' 张照片';
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!queue.length||submit.disabled)return;
    const started=session,rows=queue;
    const album=byId('photo-album').value,description=byId('photo-description').value;
    lock(true);
    try{
      for(const [index,row] of rows.entries()){
        if(started!==session)return;
        if(row.done)continue;
        const {f,input,status}=row;
        msg.textContent='正在上传 '+(index+1)+' / '+rows.length;
        status.textContent=f.name+' · 上传中…';
        try{
          if(!input.value.trim())throw Error('请填写标题。');
          if(f.size>20971520)throw Error('图片超过 20 MB。');
          if(!row.url){
            const clean=await control.photo(f);
            if(started!==session)return;
            const r=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+key.value.trim(),'X-Grant':grant,'Content-Type':clean.type},body:clean});
            const result=await r.json();
            if(started!==session)return;
            if(!r.ok)throw Error(result.error);
            row.url=result.url;
          }
          if(!row.card&&f.size>160000&&['image/jpeg','image/png','image/webp'].includes(f.type)){
            let img;
            try{
              img=await createImageBitmap(f);
              const scale=Math.min(1,960/Math.max(img.width,img.height)),c=document.createElement('canvas');
              c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
              const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);
              const small=await new Promise(done=>c.toBlob(done,'image/webp',0.82));
              if(started!==session)return;
              if(small?.type==='image/webp'&&small.size<f.size*0.8){
                const r=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+key.value.trim(),'X-Grant':grant,'Content-Type':small.type},body:small});
                if(r.ok)row.card=(await r.json()).url;
              }
            }catch{}finally{img?.close()}
          }
          if(started!==session)return;
          await api({action:'publish',url:row.url,card:row.card,title:input.value.trim(),album,description,taken:byId('photo-taken').value,place:byId('photo-place').value,camera:byId('photo-camera').value,download:byId('photo-download').checked});
          row.done=true;status.textContent=f.name+' · 已发布';
        }catch(err){row.error=err.message;status.textContent=f.name+' · '+err.message}
      }
      if(started!==session)return;
      const failed=rows.filter(r=>!r.done).length;
      if(failed){
        msg.textContent=rows.length===1?rows[0].error:'已发布 '+(rows.length-failed)+' 张，失败 '+failed+' 张。';
        submit.textContent='重试失败的 '+failed+' 张';
      }else{
        msg.textContent='已发布到照片墙，共 '+rows.length+' 张。';clear();form.reset();
      }
      await load();
    }catch(err){if(started===session)msg.textContent+=' 刷新列表失败，请重新打开照片管理。'}
    finally{if(started===session)lock(false)}
  };
  return {reset};
})();

const siteDesk=(()=>{
  const box=byId('site-settings'),form=byId('site-form'),lock=form.querySelector('fieldset');
  const status=byId('site-status'),retry=byId('site-retry'),endpoint='/api/studio/site';
  const names=['title','intro','signature'],slots=['icon','logo','avatar'];
  const input=k=>byId('site-'+k),sample=k=>byId('sample-'+k);
  let saved=null,pending={},busy=false;
  const labels={icon:'网页图标',logo:'左上角 Logo',avatar:'个人头像'};
  const notes={};
  const defaultIcons=Array.from(document.querySelectorAll('link[rel=icon]'),el=>el.cloneNode());
  function updateIcon(path){
    document.querySelectorAll('link[rel=icon]').forEach(el=>el.remove());
    if(!path){document.head.append(...defaultIcons.map(el=>el.cloneNode()));return}
    const link=document.createElement('link');link.rel='icon';link.href=path;document.head.append(link);
  }
  async function prepare(k,item){
    const img=new Image();
    img.src=item.src;
    try{await img.decode()}catch{throw Error(labels[k]+'无法读取，请换一张 PNG 或 JPG 图片。')}
    const max=k==='icon'?192:k==='logo'?256:384;
    const w=img.naturalWidth,h=img.naturalHeight;
    if(k!=='icon'&&Math.max(w,h)<=max&&item.file.size<=5242880&&
       ['image/png','image/jpeg','image/webp','image/gif'].includes(item.file.type)){
      const b=new Uint8Array(await item.file.slice(0,12).arrayBuffer());
      const format=b[0]===137?'image/png':b[0]===255?'image/jpeg':b[0]===71?'image/gif':b[0]===82?'image/webp':'';
      if(format===item.file.type)return item.file;
    }
    const ratio=Math.min(1,max/Math.max(w,h)),canvas=document.createElement('canvas');
    const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
    canvas.width=k==='icon'?Math.max(width,height):width;
    canvas.height=k==='icon'?canvas.width:height;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,(canvas.width-width)/2,(canvas.height-height)/2,width,height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,k==='icon'?'image/png':'image/webp',0.9));
    if(!blob||blob.size>5242880)throw Error(labels[k]+'转换失败，请换一张较小的图片。');
    return blob;
  }
  function preview(){
    for(const k of names)sample(k).textContent=input(k).value;
    sample('tab').textContent=input('title').value+' · DDDF152';
    for(const k of slots){
      const src=pending[k]?.src??saved?.[k];
      notes[k].textContent=pending[k]?.error||(pending[k]?(src?'待保存 · '+pending[k].file.name:'待恢复默认'):(src?'已保存 · 自定义图片':'当前使用默认图案'));
      const img=sample(k);
      img.hidden=!src;
      if(src)img.src=src;else img.removeAttribute('src');
      if(k!=='icon')byId('default-'+k).hidden=!!src;
    }
  }
  function clear(k){
    if(pending[k]?.src)URL.revokeObjectURL(pending[k].src);
    delete pending[k];
  }
  function restore(){
    window.dfControl?.restore(saved?.layout||{});
    for(const k of slots){clear(k);input(k).value=''}
    for(const k of names)input(k).value=saved?.[k]||'';
    status.textContent='';
    preview();
  }
  for(const k of names)input(k).oninput=preview;
  for(const k of slots){
    const note=notes[k]=el('div','');
    note.style.cssText='overflow-wrap:anywhere;font-size:14px;color:#1749aa';
    byId('clear-'+k).before(note);
    byId('clear-'+k).onclick=()=>{clear(k);input(k).value='';pending[k]={src:''};preview()};
    input(k).onchange=()=>{
      const file=input(k).files[0];
      if(!file)return;
      clear(k);
      if(file.size>20971520||!file.size){
        input(k).value='';pending[k]={error:labels[k]+'文件为空或超过 20 MB，请重新选择。'};
        status.textContent=pending[k].error;
      }else{pending[k]={file,src:URL.createObjectURL(file)};status.textContent=''}
      preview();
    };
  }
  async function sync(save){
    if(busy||panel.hidden)return;
    const started=session;
    busy=lock.disabled=retry.hidden=true;
    status.textContent=save?'正在保存…':'正在读取…';
    try{
      let body;
      if(save){
        for(const k of slots)if(pending[k]?.error)throw Error(pending[k].error);
        body={version:saved.version,layout:await control.layout()};if(started!==session)return;
        for(const k of names)body[k]=input(k).value;
        for(const k of slots){
          const item=pending[k];
          if(item?.file&&!item.url){
            status.textContent='正在处理'+labels[k]+'…';
            const file=await prepare(k,item);
            if(started!==session)return;
            const res=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+key.value.trim(),'X-Grant':grant,'Content-Type':file.type},body:file});
            const result=await res.json().catch(()=>null);
            if(started!==session)return;
            if(!res.ok||!result?.url)throw Error(labels[k]+'上传失败，'+(result?.error||'请重试（HTTP '+res.status+'）。'));
            item.url=result.url;
          }
          body[k]=item?item.url||'':saved[k];
        }
      }
      const profile=await call('',body,endpoint);
      if(started!==session)return;
      if(save&&slots.some(k=>body[k]!==profile[k]))throw Error('图片设置与提交内容不一致，请重新加载核对。');
      saved=profile;restore();updateIcon(saved.icon);
      if(save){
        try{localStorage.setItem('blog.site.version',String(saved.version))}catch{}
        status.textContent='已保存。当前图片见上方预览，文件选择框已清空，可继续更换。';
      }
    }catch(e){
      if(started===session){status.textContent=e.message;retry.hidden=false}
    }finally{if(started===session){busy=false;lock.disabled=!saved}}
  }
  box.ontoggle=()=>{if(box.open&&!saved)sync(false)};
  retry.onclick=()=>sync(false);
  byId('site-reset').onclick=restore;
  form.onsubmit=e=>{e.preventDefault();if(saved)sync(true)};
  return {reset(){saved=null;busy=false;box.open=false;lock.disabled=retry.hidden=true;restore()}};
})();
const editionDesk=(()=>{
  const box=byId('edition'),form=byId('edition-form'),day=byId('edition-day');
  const select=byId('edition-post'),save=byId('edition-save'),auto=byId('edition-auto');
  const current=byId('edition-current'),status=byId('edition-status'),view=byId('edition-view');
  const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
  const types={essay:'长文',life:'随笔',literature:'文学',thought:'哲思',cinema:'映像',people:'人物',book:'读书'};
  let sequence=0,art='';
  function lock(busy){
    day.disabled=byId('edition-today').disabled=byId('edition-refresh').disabled=byId('edition-art').disabled=byId('edition-clear').disabled=byId('edition-note').disabled=busy;
  }
  function reset(){
    sequence++;box.open=false;day.value=today();byId('edition-note').value='';art=byId('edition-art').value=byId('edition-info').textContent='';byId('edition-clear').checked=false;lock(false);
    select.replaceChildren();select.disabled=save.disabled=auto.disabled=view.hidden=true;
    current.replaceChildren();status.textContent='';
  }
  async function refresh(action){
    const date=day.value,request=++sequence;
    const body=action?{action,day:date,id:Number(select.value),note:byId('edition-note').value}:undefined;
    select.disabled=save.disabled=auto.disabled=view.hidden=true;
    current.replaceChildren();select.replaceChildren();
    if(!date){status.textContent='请选择日期。';return}
    lock(!!action);status.textContent=action?'正在保存…':'正在读取选刊…';
    try{
      if(action==='pick'){
        const image=byId('edition-art').files[0]
        body.art=byId('edition-clear').checked?'':image?await control.upload(image):art
        if(request!==sequence)return
      }
      const result=await call('?date='+encodeURIComponent(date),body,'/api/studio/edition');
      if(sequence!==request)return;
      const {manual,pick,items}=result;byId('edition-note').value=result.note||'';
      art=result.art||'';byId('edition-art').value='';byId('edition-clear').checked=false;byId('edition-info').textContent=art?'已单独设置封面':'';
      current.append(el('strong',manual?'作者选荐　':'自动轮选　'));
      if(pick){
        const link=el('a',pick.title);link.href='/article/'+pick.id+'/';link.target='_blank';link.rel='noopener';
        current.append(link);
      }else current.append('这一天暂无可推荐的文章。');
      select.add(new Option(items.length?'选择一篇文章':'暂无已发布文章',''));
      for(const item of items)select.add(new Option(item.day+' · '+types[item.category]+' · '+item.title,String(item.id)));
      if(manual&&pick)select.value=String(pick.id);
      select.disabled=!items.length;save.disabled=!select.value;auto.disabled=!manual;
      view.href='/read/daily/?date='+date;view.hidden=date>today();
      status.textContent=action==='pick'?'已保存 '+date+' 的推荐。':action==='auto'?'已恢复自动轮选。':'';
    }catch(err){if(sequence===request)status.textContent=err.message+' 请点击刷新。'}
    finally{if(sequence===request)lock(false)}
  }
  select.onchange=()=>{save.disabled=!select.value;status.textContent=''};
  day.onchange=()=>refresh();
  byId('edition-today').onclick=()=>{day.value=today();refresh()};
  byId('edition-refresh').onclick=()=>refresh();
  box.ontoggle=()=>{if(box.open&&!panel.hidden&&!day.disabled)refresh()};
  form.onsubmit=e=>{e.preventDefault();if(!save.disabled)refresh('pick')};
  auto.onclick=()=>refresh('auto');
  return {reset};
})();
auth.onsubmit=async e=>{
  e.preventDefault();if(!desk.leave())return;session++;control.reset();siteDesk.reset();editionDesk.reset();photoDesk.reset();desk.reset();panel.hidden=true;list.replaceChildren();op.textContent='';
  grant='';
  const login=session;
  try{
    if(byId('otp').value){
      const r=await fetch('/api/ops?unlock=1',{headers:{Authorization:'Bearer '+key.value.trim(),'X-OTP':byId('otp').value}});
      const result=await r.json();
      if(login!==session)return;
      byId('otp').value='';
      if(!r.ok)throw Error(result.error);
      grant=result.token;
    }
    await overview();await Promise.all([desk.load(),show()])
  }catch(error){
    if(login!==session)return;
    if(error.message.includes('动态验证码')){byId('otp').hidden=false;byId('otp').focus()}
    note.textContent=error.message
  }
};
state.onchange=()=>{if(key.value)show()};
document.querySelector('#logout').onclick=()=>{
  if(!desk.leave())return;
  desk.reset();
  control.reset();siteDesk.reset();editionDesk.reset();photoDesk.reset();session++;key.value='';grant='';byId('otp').value='';panel.hidden=true;list.replaceChildren();next.hidden=true;
  for(const id of ['inbox','people','posts'])byId(id).replaceChildren();
  note.textContent='已退出。';
};
</script><script src="/static/diary.js?v=1"></script><script src="/static/control.js?v=diary1"></script><script src="/static/desk.js?v=library1"></script></html>`;

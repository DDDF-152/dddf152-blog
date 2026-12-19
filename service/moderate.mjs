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
details.rewind{margin:14px 0;padding:12px;border:1px solid #6f9dd455;border-radius:12px;background:#83b1ff09;color:inherit}
.rewind summary{cursor:pointer;font-weight:700}
.rewind .rv-tools,.rewind .rv-foot{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}
.rewind .rv-tools>*{width:auto;min-width:0;max-width:100%;flex:1 1 115px}
.rewind .rv-tools input{flex-grow:3}
.rewind .rv-item{display:flex;gap:10px;align-items:center;padding:12px 0;border-top:1px solid #82a6cb42}
.rewind .rv-item>div{flex:1;min-width:0;overflow-wrap:anywhere}
.rewind .rv-item b,.rewind .rv-item small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rewind button{flex:none;width:auto;font-size:13px}
.rewind .rv-foot{justify-content:space-between}
#find-old{padding:16px;background:white;border-top:3px solid var(--blue)}
#find-kinds{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#find-kinds button{margin:0;padding:8px 12px}
#find-results .rewind{margin-bottom:0}
#find-results .rewind>summary{list-style:none;pointer-events:none}
.rewind .rv-tools button{flex:0 1 auto}
</style><link rel="stylesheet" href="/static/desk.css"><link rel="stylesheet" href="/static/control.css?v=music1"><link rel="stylesheet" href="/static/diary.css?v=1">
<div class="label">DDDF152　 /　 JOURNAL</div>
<h1>写作与站点管理</h1>
<form id="auth"><input type="password" placeholder="管理口令" aria-label="管理口令" required autocomplete="off">
<select aria-label="审核状态"><option value="pending">待审核</option><option value="visible">已公开</option><option value="hidden">已隐藏</option></select>
<input type="text" inputmode="numeric" id="otp" hidden maxlength="6" placeholder="六位动态验证码" aria-label="动态验证码" autocomplete="one-time-code"><button>进入后台</button><button type="button" id="logout" class="secondary">退出</button></form>
<div id="login-status" role="status"></div>
<small>口令只在此页面使用。公开后的回复会随评论一起显示。</small>
<div id="panel" hidden>
<nav id="control-nav"><b>DF / CONTROL</b>
<a href="#insights">概览与统计</a><a href="#studio">写作与稿件</a><a href="#diary-desk">日记</a><a href="#article-library" id="library-link">已发布文章与版本</a><a href="#site-settings">站点与布局</a><a href="#photos">照片墙</a><a href="#music-picks">音乐推荐</a><a href="#media-library">图片资源</a><a href="#edition">每日选刊</a><a href="#moderation">互动审核</a><a href="#vault">备份与文集</a><a href="#quota-box">用量</a></nav>
<section id="find-old" aria-label="找回往期内容">
<strong>查找与编辑往期内容</strong>
<div id="find-kinds">
<button type="button" data-find="studio">全部稿件</button>
<button type="button" data-find="studio" data-kind="文章">文章</button>
<button type="button" data-find="studio" data-kind="动态">动态</button>
<button type="button" data-find="diary-desk">日记</button>
<button type="button" data-find="music-picks">音乐推荐</button>
<button type="button" data-find="photos">照片</button>
<button type="button" data-find="edition">手动选刊</button>
</div>
<div id="find-results"></div>
</section>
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
<div id="photo-history"></div><ul id="photo-list"></ul></details>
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
// Authenticated, local-only index. No diary or draft data goes into browser storage.
function rewind(parent,name,open){
  const box=el('details',''),head=el('summary',''),tools=el('div',''),rows=el('div',''),foot=el('div','');
  box.className='rewind';tools.className='rv-tools';foot.className='rv-foot';
  const q=el('input',''),month=el('select',''),kind=el('select',''),info=el('small','');
  q.type='search';q.placeholder='搜索'+name+'、日期或关键词';
  for(const [n,t] of [[q,q.placeholder],[month,'月份'],[kind,'分类']])n.setAttribute('aria-label',name+' · '+t);
  function button(text,fn){
    const b=el('button',text);b.type='button';b.className='secondary';b.onclick=fn;return b;
  }
  let data=[],page=0,loading='',reload=null;
  const clear=button('清空筛选',()=>reveal(''));
  const retry=button('刷新列表',()=>reload?.());retry.hidden=true;
  function reveal(group){
    if(group&&!Array.from(kind.options).some(o=>o.value===group))kind.add(new Option(group,group));
    q.value=month.value='';kind.value=group||'';page=0;
    box.open=true;paint();
  }
  const prev=button('上一页',()=>{page--;paint()}),nextPage=button('下一页',()=>{page++;paint()});
  tools.append(q,month,kind,clear,retry);foot.append(prev,info,nextPage);box.append(head,tools,rows,foot);parent.prepend(box);
  function paint(){
    rows.replaceChildren();
    if(!box.open)return;
    if(loading){rows.append(el('small',loading));foot.hidden=true;return}
    foot.hidden=false;
    const term=q.value.trim().toLowerCase();
    const hits=data.filter(r=>(!month.value||r.date.startsWith(month.value))&&(!kind.value||kind.value===r.group)&&r.search.includes(term));
    const pages=Math.ceil(hits.length/6);
    page=Math.max(0,Math.min(pages-1,page));
    info.textContent=hits.length+' 条'+(pages?'　·　'+(page+1)+' / '+pages:'');
    prev.hidden=nextPage.hidden=pages<2;prev.disabled=!page;nextPage.disabled=page>=pages-1;
    for(const r of hits.slice(page*6,page*6+6)){
      const line=el('div',''),copy=el('div','');line.className='rv-item';
      copy.append(el('small',[r.date,r.group,r.state].filter(Boolean).join('　·　')),el('b',r.title));
      if(r.detail)copy.append(el('small',r.detail));
      const go=button(r.action||'打开',async()=>{
        go.disabled=true;
        try{await open(r.item)}catch(e){info.textContent=e.message}finally{go.disabled=false}
      });
      line.append(copy,go);rows.append(line);
    }
    if(!hits.length)rows.append(el('small',data.length?'没有匹配记录，试试其他月份或关键词。':'暂无往期记录。'));
  }
  box.ontoggle=paint;
  for(const n of [q,month,kind])n.oninput=()=>{page=0;paint()};
  function set(records){
    loading='';
    data=records.map(r=>{
      const date=typeof r.date==='string'&&r.date.includes('T')&&Number.isFinite(Date.parse(r.date))?new Date(Date.parse(r.date)+28800000).toISOString().slice(0,10):String(r.date||'');
      return {...r,date,search:[date,r.title,r.detail,r.group,r.state,r.item?.id,r.extra].join(' ').toLowerCase()};
    }).sort((a,b)=>b.date.localeCompare(a.date));
    head.textContent='往期回顾　/　'+name+' · '+data.length;
    for(const [n,title,values] of [[month,'全部月份',data.map(r=>r.date.slice(0,7))],[kind,'全部分类',data.map(r=>r.group)]]){
      const value=n.value;
      n.replaceChildren(new Option(title,''),...Array.from(new Set(values.filter(Boolean)),v=>new Option(v,v)));
      if(value&&!values.includes(value))n.add(new Option(value,value));
      n.value=value;
    }
    paint();
  }
  set([]);
  return {box,set,reveal,refreshWith(fn){reload=fn;retry.hidden=false},
    message(text){loading=text;head.textContent=name+' · '+text;paint()},
    reset(){q.value=month.value=kind.value='';box.open=false;page=0;set([])}};
}
for(const b of document.querySelectorAll('[data-find]'))b.onclick=()=>{
  const dest=byId(b.dataset.find);
  if(dest.id==='studio'){
    desk.find(b.dataset.kind||'');
    return;
  }
  dest.open=true;
  function showReview(){
    const review=dest.querySelector('.rewind');
    if(!review)return false;
    review.open=true;
    review.querySelector('.rv-tools button').click();
    review.scrollIntoView({block:'start'});
    return true;
  }
  if(!showReview()){
    dest.scrollIntoView({block:'start'});
    const watcher=new MutationObserver(()=>{if(panel.hidden||!dest.open||showReview())watcher.disconnect()});
    watcher.observe(dest,{childList:true,subtree:true});
    setTimeout(()=>watcher.disconnect(),10000);
  }
};
let grant='',credential='';
const panel=byId('panel'),op=byId('op');
let session=0;
async function call(path,body,endpoint='/api/moderate'){
  const started=session;
  const headers={'Authorization':'Bearer '+credential,'X-Grant':grant};
  if(body)headers['Content-Type']='application/json';
  const res=await fetch(endpoint+path,{method:body?'POST':'GET',cache:'no-store',headers,body:JSON.stringify(body)});
  const result=await res.json().catch(()=>{throw Error('服务响应异常（HTTP '+res.status+'），请刷新重试。')});
  if(started!==session)throw Error('登录已结束。');
  if(!res.ok)throw new Error(result.error);
  return result;
}
const ops=body=>call('',body,'/api/ops');
async function contentList(source,legacy){
  const epoch=session;
  let data;
  try{
    data=await ops({action:'content-list',source});
    if(!Array.isArray(data?.items))throw Error('列表数据不完整');
  }catch(e){
    if(epoch!==session||panel.hidden)throw e;
    data=await legacy();
    if(!Array.isArray(data?.items))throw Error('未能读取内容，请刷新列表。');
  }
  if(epoch!==session||panel.hidden)throw Error('登录已结束。');
  return data;
}
const topicName=t=>({board:'留言板',music:'音乐馆',friends:'友链'}[t]||t.replace('article-','文章 #').replace('lab-','灵境 '));
const when=t=>el('time',new Date(t*1000).toLocaleString('zh-CN'));
function draw(id,rows,render){
  const ul=byId(id);ul.replaceChildren();
  for(const row of rows){const li=el('li','');render(li,row);ul.append(li)}
  if(!rows.length)ul.append(el('li','暂无记录'));
}
async function overview(){
  const s=await ops();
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
  const past=rewind(byId('photo-history'),'照片',item=>{
    const edit=byId('photo-list').children[item.index].querySelector('details');
    edit.open=true;edit.scrollIntoView({block:'center'});
  });
  function reset(){
    past.reset();clear();lock(false);form.reset();byId('photos').open=false;msg.textContent='';
    byId('photo-list').replaceChildren();byId('photo-submit').disabled=false;
  }
  async function load(){
    past.message('正在读取照片…');
    const {items}=await contentList('photos',()=>api());
    past.set(items.map((p,index)=>({item:{index},date:p.taken||'',title:p.title,group:p.album||'未分组',detail:[p.place,p.description].filter(Boolean).join(' · ')})));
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
  past.refreshWith(()=>load().catch(e=>past.message(e.message)));
  byId('photos').ontoggle=e=>{
    const started=session;
    if(e.target.open)load().catch(err=>{if(started===session){past.message(err.message);msg.textContent=err.message}});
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
            const r=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':clean.type},body:clean});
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
                const r=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':small.type},body:small});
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
            const res=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':file.type},body:file});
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
  const past=rewind(form.parentElement,'手动选刊',p=>{
    if(day.disabled||!confirm('打开这期选刊？当前未保存的选刊修改会丢失。'))return;
    day.value=p.day;refresh();form.scrollIntoView({block:'nearest'});
  });
  form.before(past.box);
  let sequence=0,art='';
  async function loadPast(){
    try{
      const {items}=await contentList('edition-history',()=>control.library('edition-history'));
      past.set(items.map(p=>({item:p,date:p.day,title:p.title||'原文已撤回',group:p.day>today()?'预定':'往期'})));
    }catch(e){if(!panel.hidden)past.message('选刊读取失败。'+e.message)}
  }
  past.refreshWith(loadPast);
  past.box.ontoggle=((draw)=>()=>{draw();if(past.box.open)loadPast()})(past.box.ontoggle);
  function lock(busy){
    day.disabled=byId('edition-today').disabled=byId('edition-refresh').disabled=byId('edition-art').disabled=byId('edition-clear').disabled=byId('edition-note').disabled=busy;
  }
  function reset(){
    past.reset();sequence++;box.open=false;day.value=today();byId('edition-note').value='';art=byId('edition-art').value=byId('edition-info').textContent='';byId('edition-clear').checked=false;lock(false);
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
      if(action&&past.box.open)loadPast();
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
const loginStatus=byId('login-status'),enter=auth.querySelector('button');
auth.onsubmit=async e=>{
  e.preventDefault();
  if(enter.disabled)return;
  const login=++session;
  enter.disabled=true;
  loginStatus.textContent='正在验证口令…';
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),18000);
  try{
    if(!panel.hidden)throw Error('已登录。如需重新登录，请先退出。');
    const candidate=key.value.trim();
    const headers={Authorization:'Bearer '+candidate};
    if(byId('otp').value)headers['X-OTP']=byId('otp').value;
    const r=await fetch('/api/ops?unlock=1',{headers,signal:controller.signal,cache:'no-store'});
    const result=await r.json().catch(()=>null);
    if(login!==session)return;
    byId('otp').value='';
    if(!r.ok||typeof result?.token!=='string')throw Error(result?.error||'验证服务响应异常（HTTP '+r.status+'），请稍后重试。');
    try{
      control.reset();siteDesk.reset();editionDesk.reset();photoDesk.reset();desk.reset();
    }catch(err){
      console.error(err);
      throw Error('后台组件未加载完整，请刷新页面后重试。');
    }
    credential=candidate;key.value='';grant=result.token;
    loginStatus.textContent='';
    op.textContent='';
    panel.hidden=false;
    desk.load();
    show();
    overview().catch(()=>{if(login===session)loginStatus.textContent='概览暂时无法加载，仍可使用写作和日记。'});
  }catch(error){
    if(login!==session)return;
    if(error.message.includes('动态验证码')){byId('otp').hidden=false;byId('otp').focus()}
    loginStatus.textContent=controller.signal.aborted?'验证超时，请检查网络后重试。':
      error instanceof TypeError?'无法连接验证服务，请检查网络和口令格式。':error.message;
  }finally{
    clearTimeout(timeout);
    if(login===session)enter.disabled=!panel.hidden;
  }
};
state.onchange=()=>{if(!panel.hidden)show()};
document.querySelector('#logout').onclick=()=>{
  if(panel.hidden){
    session++;enter.disabled=false;key.value='';byId('otp').value='';loginStatus.textContent='';return;
  }
  if(!desk.leave())return;
  enter.disabled=false;loginStatus.textContent='';
  desk.reset();
  control.reset();siteDesk.reset();editionDesk.reset();photoDesk.reset();session++;key.value='';credential='';grant='';byId('otp').value='';panel.hidden=true;list.replaceChildren();next.hidden=true;
  for(const id of ['inbox','people','posts'])byId(id).replaceChildren();
  note.textContent='已退出。';
};
</script><script>${"(()=>{\n'use strict'\nfunction node(tag,cls,text){\n  const n=document.createElement(tag)\n  if(cls)n.className=cls\n  if(text!==undefined)n.textContent=text\n  return n\n}\nfunction button(text,fn,cls=''){\n  const b=node('button',cls,text);b.type='button';b.onclick=fn;return b\n}\nconst stamp=d=>d.replaceAll('-','.')\nconst today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)\nfunction mountDiary(host,signal,manage){\n  const owner=!!manage\n  async function read(id){\n    if(owner)return manage(id)\n    const r=await fetch('/api/diary'+(id?'?id='+encodeURIComponent(id):''),{signal,cache:'no-store'})\n    if(!r.ok)throw Error(r.status===404?'日记已转为私密或已移除。':'暂时无法读取日记，请重试。')\n    return r.json()\n  }\n  const root=node('div','dy'),sky=node('div','dy-sky'),head=node('div','dy-head')\n  const count=node('small','dy-count','…'),tip=node('div','dy-hint')\n  const map=node('div','dy-map'),field=node('div','dy-field'),bar=node('div','dy-bar')\n  const list=node('div','dy-grid'),status=node('p','dy-status'),query=node('input','dy-search')\n  const dialog=node('dialog','dy-dialog')\n  status.setAttribute('role','status')\n  head.append(node('span','','10　/　DIARY　·　152 Hz'),node(owner?'h2':'h1','',owner?'我的日记':'日记星图'),count)\n  map.append(field);sky.append(head,map,tip)\n  query.type='search';query.placeholder='搜索日期、标题、心情或开头';query.setAttribute('aria-label','搜索日记')\n  const refresh=button('刷新',reload,'dy-small')\n  if(owner){\n    const link=node('a','dy-link','访客星图 ↗')\n    link.href='/explore/diary/';link.target='_blank';link.rel='noopener'\n    bar.append(button('＋ 写日记',()=>edit(), 'dy-primary'),link)\n  }\n  bar.append(query,refresh)\n  root.append(sky,bar,status,list,dialog);host.replaceChildren(root)\n  const past=owner?window.rewind(root,'日记',openEntry):null\n  if(past)bar.after(past.box)\n  let items=[],points=[],cards=[],selected='',seq=0,opening=0,dirty=false,busy=false,frame=0\n  const label=p=>stamp(p.day)+(p.title?' · '+p.title:'')+(p.mood?' · '+p.mood:'')\n  const resetTip=()=>{tip.textContent=items.length?'选择一颗星，读那天的日记。':owner?'写下第一篇日记，点亮第一颗星。':'还没有公开的日记。'}\n  function highlight(i){\n    if(selected!==''){\n      points[selected]?.classList.remove('dy-hot')\n      cards[selected]?.classList.remove('dy-hot')\n    }\n    selected=i\n    if(i===''){resetTip();return}\n    points[i]?.classList.add('dy-hot')\n    cards[i]?.classList.add('dy-hot')\n    tip.textContent=label(items[i])\n  }\n  function bind(n,i){\n    n.onpointerenter=n.onfocus=()=>highlight(i)\n    n.onpointerleave=n.onblur=()=>highlight('')\n    n.onclick=()=>openEntry(items[i])\n  }\n  // Place each UUID in a stable, collision-free cell, then join entries in date order.\n  let plottedWidth=0\n  function plot(){\n    const width=map.clientWidth\n    if(!width||width===plottedWidth)return\n    plottedWidth=width\n    const cols=Math.max(1,Math.floor(width/46)),height=Math.max(width>640?326:294,Math.ceil(items.length/cols)*46)\n    const rows=Math.floor(height/46),cells=rows*cols,used=new Set(),path=[]\n    field.style.height=height+'px'\n    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')\n    svg.setAttribute('aria-hidden','true')\n    const line=document.createElementNS(svg.namespaceURI,'polyline')\n    svg.append(line)\n    points.forEach((b,i)=>{\n      let seed=2166136261\n      for(const c of items[i].id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0\n      let slot=seed%cells\n      while(used.has(slot))slot=(slot+1)%cells\n      used.add(slot)\n      const x=(slot%cols+.5)*width/cols,y=(Math.floor(slot/cols)+.5)*height/rows\n      b.style.left=x+'px';b.style.top=y+'px'\n      path.push(x.toFixed(1)+','+y.toFixed(1))\n    })\n    line.setAttribute('points',path.join(' '))\n    field.querySelector('svg')?.remove();field.prepend(svg)\n  }\n  const resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(plot)})\n  resize.observe(map)\n  function filter(){\n    const q=query.value.trim().toLowerCase()\n    let total=0\n    items.forEach((p,i)=>{\n      const hit=!q||[p.day,label(p),p.excerpt].join(' ').toLowerCase().includes(q)\n      cards[i].hidden=!hit\n      points[i].classList.toggle('dy-dim',!hit)\n      if(hit)total++\n    })\n    status.textContent=q?'匹配 '+total+' 篇':owner?'仅自己可见的日记不会出现在访客星图。':''\n  }\n  query.oninput=filter\n  function render(){\n    field.replaceChildren();list.replaceChildren()\n    selected='';resetTip()\n    count.textContent=items.length+' 篇'+(owner?'　/　'+items.filter(p=>p.visible).length+' 篇公开':'')\n    points=[];cards=[]\n    items.forEach((p,i)=>{\n      const star=button('',null,'dy-star')\n      star.setAttribute('aria-label',label(p)+'，第 '+(i+1)+' 篇')\n      star.style.setProperty('--size',Math.min(13,5+Math.sqrt(p.words)*.24)+'px')\n      star.style.setProperty('--delay',-(i*1.37%5)+'s')\n      const card=button('',null,'dy-card'),top=node('span','dy-top')\n      top.append(node('time','',stamp(p.day)),node('span','',owner?(p.visible?'公开':'仅自己'):'✦'))\n      card.append(top)\n      if(p.title)card.append(node('strong','',p.title))\n      card.append(node('span','dy-excerpt',p.excerpt),node('span','dy-bottom',(p.mood||'')+'　↗'))\n      if(owner&&p.visible){star.classList.add('dy-public');card.classList.add('dy-public')}\n      bind(star,i);bind(card,i)\n      points.push(star);cards.push(card)\n      field.append(star);list.append(card)\n    })\n    past?.set(items.map(p=>({item:p,date:p.day,title:p.title||p.excerpt||'日记',group:p.visible?'公开':'仅自己',state:p.mood,detail:p.excerpt,action:'阅读'})))\n    plottedWidth=0;plot();filter()\n  }\n  async function reload(){\n    const id=++seq\n    refresh.disabled=true;status.textContent='正在读取日记…';past?.message(status.textContent)\n    try{\n      const result=await read()\n      if(signal.aborted||id!==seq)return\n      items=result.items;render()\n    }catch(e){if(!signal.aborted&&id===seq){status.textContent=e.message;past?.message('日记读取失败。'+e.message)}}\n    finally{if(id===seq)refresh.disabled=false}\n  }\n  past?.refreshWith(reload)\n  function close(){\n    if(busy||dirty&&!confirm('放弃本次未保存的修改？'))return\n    dirty=false;opening++;dialog.close();dialog.replaceChildren()\n  }\n  dialog.oncancel=e=>{e.preventDefault();close()}\n  function show(...content){\n    const x=button('关闭 ×',close,'dy-close')\n    dialog.replaceChildren(x,...content)\n    if(!dialog.open)dialog.showModal()\n    dialog.scrollTop=0\n  }\n  async function openEntry(entry){\n    const id=++opening\n    show(node('p','','读取中…'))\n    try{\n      const p=await read(entry.id)\n      if(signal.aborted||id!==opening)return\n      const header=node('div','dy-date',stamp(p.day)+(p.mood?'　/　'+p.mood:''))\n      const title=node('h2','',p.title||'日记')\n      const body=node('div','dy-body',p.body)\n      const tools=node('div','dy-actions')\n      if(owner)tools.append(node('small','',p.visible?'已公开':'仅自己可见'),button('编辑日记',()=>edit(p),'dy-primary'))\n      show(header,title,body,tools)\n      dialog.setAttribute('aria-label',label(p))\n    }catch(e){if(!signal.aborted&&id===opening){show(node('p','',e.message));reload()}}\n  }\n  function edit(p={}){\n    if(!owner||busy)return\n    const form=node('form','dy-form')\n    const add=(name,label,max,kind='text')=>{\n      const wrap=node('label','',label),input=node(kind==='area'?'textarea':'input')\n      if(kind!=='area')input.type=kind\n      input.name=name;input.value=p[name]||''\n      if(max)input.maxLength=max\n      wrap.append(input);form.append(wrap);return input\n    }\n    const day=add('day','日期',0,'date')\n    if(!p.id)day.value=today()\n    const mood=add('mood','心情 / 天气（选填）',24)\n    const title=add('title','标题（选填）',100)\n    const body=add('body','正文',30000,'area')\n    day.required=body.required=true;body.placeholder='今天，想记住什么？'\n    const msg=node('small','dy-feedback',p.visible?'这篇日记已公开。':'仅自己可见，公开后才会进入访客星图。')\n    msg.setAttribute('role','status')\n    const tools=node('div','dy-actions')\n    const privateSave=button(p.visible?'转为私密并保存':'保存为私密',()=>submit('save',false),'dy-primary')\n    const publish=button(p.visible?'更新公开日记':'公开发布',()=>submit('save',true),'dy-out')\n    if(p.id)tools.append(button('删除',()=>submit('delete',false),'dy-remove'))\n    tools.append(privateSave,publish);form.append(msg,tools)\n    form.onsubmit=e=>e.preventDefault()\n    form.oninput=()=>{dirty=true}\n    dialog.setAttribute('aria-label',p.id?'编辑日记':'写日记')\n    show(node('h2','',p.id?'编辑日记':'写日记'),form)\n    body.focus({preventScroll:true})\n    async function submit(action,visible){\n      if(busy)return\n      if(action==='delete'){\n        if(!confirm('永久删除这篇日记？删除后无法在日记列表中恢复。'))return\n      }else{\n        if(!form.reportValidity())return\n        if(!body.value.trim()){msg.textContent='请写下正文。';return}\n        if(visible&&!p.visible&&!confirm('确认公开这篇日记？所有访客都能阅读完整内容。'))return\n      }\n      busy=true;tools.inert=true;msg.textContent='正在保存…'\n      form.inert=true\n      try{\n        await manage(null,{action,id:p.id||'',version:p.version||0,day:day.value,title:title.value,mood:mood.value,body:body.value,visible})\n        if(signal.aborted)return\n        busy=false;dirty=false;close();query.value=''\n        await reload()\n      }catch(e){msg.textContent=e.message}\n      finally{busy=false;tools.inert=false;form.inert=false}\n    }\n  }\n  if(!owner)window.addEventListener('pageshow',e=>{\n    if(!e.persisted)return\n    close();items=[];render();reload()\n  },{signal})\n  if(owner)window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}},{signal})\n  signal.addEventListener('abort',()=>{\n    resize.disconnect();cancelAnimationFrame(frame);opening++;seq++\n    dialog.close();root.remove();items=[];cards=[];points=[]\n  },{once:true})\n  reload()\n}\nwindow.mountDiary=mountDiary\nwindow.blogPage?.(signal=>{\n  const host=document.getElementById('diary-public')\n  if(host)mountDiary(host,signal)\n})\n})()\n"}</script><script>${"const control=window.dfControl=(()=>{\nconst $=byId\nconst library=(mode,body)=>call('?mode='+mode,body,'/api/studio/library')\nconst btn=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){alert(e.message)}finally{b.disabled=false}};return b}\nconst field=(label,id,type='text',parent=$('layout-panel'))=>{\n  const line=el('label',label),node=el(type==='area'?'textarea':Array.isArray(type)?'select':'input','')\n  if(Array.isArray(type))for(const item of type)node.add(new Option(...(Array.isArray(item)?item:[item,item])))\n  else if(type!=='area')node.type=type\n  node.id=id;line.append(node);parent.append(line);return node\n}\nconst encoder=new TextEncoder(),decoder=new TextDecoder()\nconst b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)}\nconst bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))\nasync function derive(pass,salt){\n  const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey'])\n  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])\n}\nasync function encrypt(content,pass){\n  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))\n  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pass,salt),encoder.encode(content))\n  return JSON.stringify({format:'df-lock-1',salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(data))})\n}\nasync function decrypt(content,pass){\n  const {salt,iv,data}=JSON.parse(content)\n  try{return decoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv)},await derive(pass,bytes(salt)),bytes(data)))}\n  catch{throw Error('解密失败，请检查备份密码和文件。')}\n}\nfunction download(name,data,mime='application/octet-stream'){\n  const a=el('a','');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;a.click()\n  setTimeout(()=>URL.revokeObjectURL(a.href),30000)\n}\nasync function photo(file){\n  if(file.type==='image/gif')return file\n  if(file.size>20971520)throw Error('请使用小于 20 MB 的图片。')\n  const img=await createImageBitmap(file)\n  const ratio=Math.min(1,2400/Math.max(img.width,img.height))\n  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio))\n  const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);img.close()\n  const blob=await new Promise(resolve=>c.toBlob(resolve,file.type==='image/png'&&file.size<1048576?'image/png':'image/webp',.9))\n  if(!blob||blob.size>5242880)throw Error('处理后超过 5 MB，请缩小图片。')\n  return blob\n}\nasync function upload(file){\n  if(!file||file.size>5242880)throw Error('请使用不超过 5 MB 的图片。')\n  const started=session\n  const result=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':file.type},body:file})\n  const r=await result.json()\n  if(started!==session)throw Error('已退出。')\n  if(!result.ok)throw Error(r.error)\n  return r.url\n}\nasync function getImage(path){\n  const started=session\n  const r=await fetch('/api/studio/image?path='+encodeURIComponent(path),{headers:{Authorization:'Bearer '+credential,'X-Grant':grant}})\n  if(!r.ok||started!==session)throw Error('无法下载图片，请重新登录后再试。')\n  return r.blob()\n}\nconst modules={hero:'主视觉',feature:'重点文章',articles:'文章列表',fragment:'思想切片',series:'专题',books:'书架',saved:'本机收藏',extras:'栏目卡片',daily:'每日选刊',photos:'照片墙',notes:'动态',projects:'项目',profile:'作者信息',status:'时间栏'}\nconst nav=Object.fromEntries(['首页','动态','日记','每日选刊','照片墙','音乐','项目','友链','灵境','留言'].map(x=>[x,x]))\nconst layoutFields={},lists={},images={}\nconst area=$('layout-panel')\nfunction group(title,inside=area){\n  const d=el('details','');d.append(el('summary',title));const body=el('div','');body.className='control-fields';d.append(body);inside.append(d);return body\n}\nfunction config(k,t,type,parent){\n  layoutFields[k]=field(t,'layout-'+k,type,parent);return layoutFields[k]\n}\nconfig('modernHome','开启新版首页（默认使用经典首页，仅影响首页布局）','checkbox',area)\narea.append(el('small','新版首页启用后，首页模块排序、书架、专题和重点文章设置生效。保存后刷新首页查看。'))\nconst mode=group('作者状态与签名')\nconfig('status','作者状态',['ARCHIVIST','WRITING','READING','THINKING','AWAY','RESTING'],mode)\nconfig('signMode','签名方式',[['固定','fixed'],['随机','random'],['每日','daily'],['文章切片','fragment']],mode)\nconfig('signs','轮换签名，每行一句','area',mode)\nconst feature=group('重点文章与封面')\nconst pick=config('feature','推荐文章',[['自动选择','']],feature)\nconfig('featureUntil','推荐截止日期（北京时间）','date',feature)\nconfig('featureTitle','自定义标题','text',feature)\nconfig('featureSubtitle','自定义副标题','text',feature)\nconst crop=config('featureY','封面垂直取景','range',feature)\nconfig('showSummary','无副标题时展示摘要','checkbox',feature)\nconst limit=config('limit','首页文章数（留空显示全部）','number',feature);limit.min=1;limit.max=9999\nconfig('compact','卡片高度',[['正常','normal'],['紧凑','mini']],feature)\nconst pics=group('日间 / 夜间背景与重点封面')\nfor(const [k,name] of Object.entries({day:'日间',night:'夜间',featureCover:'推荐封面'})){\n  const wrap=el('div',''),input=field(name,'bg-'+k,'file',wrap),sample=el('img','')\n  input.accept='image/jpeg,image/png,image/webp,image/gif';sample.alt='';sample.hidden=true\n  const state=images[k]={input,sample,url:'',object:''}\n  const update=()=>{\n    if(state.object)URL.revokeObjectURL(state.object)\n    state.object=input.files[0]?URL.createObjectURL(input.files[0]):''\n    sample.hidden=!(state.object||state.url)\n    if(!sample.hidden)sample.src=state.object||state.url;else sample.removeAttribute('src')\n  }\n  input.onchange=update\n  wrap.append(sample,btn('恢复默认',()=>{state.url=input.value='';update()}));pics.append(wrap)\n}\ncrop.oninput=()=>images.featureCover.sample.style.objectPosition='center '+crop.value+'%'\nfunction sortBox(id,title,options){\n  const parent=group(title);parent.className='order-panel'\n  parent.append(el('small','拖动调整顺序，或用箭头移动。自动模式会隐藏空模块。'))\n  const host=el('div','');parent.append(host)\n  lists[id]={options,host}\n}\nsortBox('modules','首页模块与卡片顺序',modules)\nsortBox('mobile','手机端独立顺序',modules)\nsortBox('nav','导航顺序与开关',nav)\nconst more=group('专题、阅读书架和栏目名称')\nconfig('labels','导航别名，每行如「动态=近况」','area',more)\nconfig('collections','专题，每行填写 专题名|简介|状态|封面网址。使用文章编辑器中的同名专题和顺序。','area',more)\nconfig('books','书架，每行填写 书名|作者|状态及进度|摘录|关联文章标题|封面网址|出版社|日期|评分','area',more)\nfunction renderOrder({options,host},value){\n  const seq=(value||'').split(','),seen=new Set()\n  host.replaceChildren()\n  let drag\n  for(const raw of [...seq,...Object.keys(options)]){\n    const k=raw.replace(/^[-+]/,'')\n    if(!Object.hasOwn(options,k)||seen.has(k))continue\n    seen.add(k)\n    const item=el('div','');item.dataset.key=k;item.draggable=true\n    item.ondragstart=()=>{drag=item};item.ondragend=()=>drag=null\n    item.ondragover=e=>e.preventDefault()\n    item.ondrop=e=>{e.preventDefault();if(drag&&drag!==item)item.before(drag)}\n    const select=el('select','')\n    for(const [text,v] of [['自动',''],['显示','+'],['隐藏','-']])select.add(new Option(text,v))\n    select.value=/^[-+]/.test(raw)?raw[0]:''\n    const up=btn('↑',()=>item.previousElementSibling?.before(item))\n    const down=btn('↓',()=>item.nextElementSibling?.after(item))\n    item.append(el('span','⠿　'+options[k]),select,up,down)\n    host.append(item)\n  }\n}\nlet layoutEpoch=0\nfunction restore(data={}){\n  const seq=++layoutEpoch\n  for(const [k,n] of Object.entries(layoutFields)){\n    if(n.type==='checkbox')n.checked=!!data[k]\n    else n.value=data[k]||(k==='featureY'?'50':n.options?.[0]?.value||'')\n  }\n  for(const [k,v] of Object.entries(images)){v.input.value='';v.url=data[k]||'';v.input.onchange()}\n  crop.oninput()\n  for(const [k,list] of Object.entries(lists))renderOrder(list,data[k])\n  pick.replaceChildren(new Option('自动选择',''))\n  if(data.feature){pick.add(new Option('当前推荐 #'+data.feature,data.feature));pick.value=data.feature}\n  if($('site-settings').open)call('',undefined,'/api/studio').then(({items})=>{\n    if(seq!==layoutEpoch)return\n    for(const p of items.filter(p=>p.kind==='article'&&p.published)){\n      if(String(p.id)===data.feature)pick.options[1].text=p.title\n      else pick.add(new Option(p.title,p.id))\n    }\n  }).catch(()=>{})\n}\nasync function layout(){\n  const data={}\n  for(const [k,n] of Object.entries(layoutFields))data[k]=n.type==='checkbox'?n.checked:n.value\n  for(const [k,v] of Object.entries(lists))data[k]=[...v.host.children].map(item=>item.querySelector('select').value+item.dataset.key).join(',')\n  const started=session\n  for(const [k,v] of Object.entries(images)){\n    if(session!==started)throw Error('已退出。')\n    data[k]=v.input.files[0]?await upload(v.input.files[0]):v.url\n  }\n  return data\n}\nfor(const a of $('control-nav').querySelectorAll('a'))a.onclick=()=>{const dest=$(a.hash.slice(1));if(dest.tagName==='DETAILS')dest.open=true}\nfunction chart(host,title,buckets){\n  const m=Math.max(1,...Object.values(buckets))\n  const wrap=el('section','');wrap.append(el('b',title));host.append(wrap)\n  for(const [name,n] of Object.entries(buckets).slice(0,25)){\n    const row=el('div',''),bar=el('meter','');bar.max=m;bar.value=n\n    row.append(el('small',name),bar,el('strong',n.toLocaleString()));wrap.append(row)\n  }\n}\nfunction groupBy(items,field,amount=()=>1){\n  const output=Object.create(null)\n  for(const x of items){const k=field(x);output[k]=(output[k]||0)+amount(x)}\n  return output\n}\nconst localDate=t=>new Date(Date.parse(t)+28800000).toISOString()\nasync function insights(host){\n  const {posts,views,votes,logs,privateNotes}=await library('stats')\n  const articles=posts.filter(x=>x.kind==='article'),words=p=>p.signature?.words||0\n  host.replaceChildren(btn('刷新',()=>insights(host)),el('h3','公开文章　'+articles.length+' 篇　/　'+articles.reduce((a,p)=>a+words(p),0).toLocaleString()+' 字'))\n  host.append(el('p','创作 '+new Set(articles.map(p=>localDate(p.published).slice(0,10))).size+' 天　最长 '+Math.max(0,...articles.map(words))+' 字'))\n  const charts=el('div','');charts.className='df-charts';host.append(charts)\n  const cats={essay:'长文',book:'读书',life:'随笔',literature:'文学',thought:'哲思',cinema:'映像',people:'人物'}\n  chart(charts,'点赞',groupBy(votes,v=>posts.find(p=>'article-'+p.id===v.topic)?.title||v.topic,v=>v.total))\n  chart(charts,'每月字数',groupBy(articles,p=>localDate(p.published).slice(0,7),words))\n  chart(charts,'主题 · 篇数',groupBy(articles,p=>cats[p.category]||p.category))\n  chart(charts,'历年字数',groupBy(articles,p=>localDate(p.published).slice(0,4),words))\n  chart(charts,'发布时间（北京时间）',groupBy(articles,p=>localDate(p.published).slice(11,13)+' 时'))\n  chart(charts,'标签',groupBy(articles.flatMap(p=>p.tags),x=>x))\n  const dates=groupBy(articles,p=>localDate(p.published).slice(0,10))\n  const heat=el('div','');heat.className='df-heat'\n  for(let i=181;i>=0;i--){\n    const d=new Date(Date.now()+28800000-i*86400000).toISOString().slice(0,10),n=dates[d]||0\n    const cell=el('i','');cell.title=d+'　'+n+' 篇';cell.style.opacity=n?Math.min(1,.4+n*.2):.07;heat.append(cell)\n  }\n  host.append(el('h4','近 26 周创作足迹'),heat,el('h3','读者自愿分享的阅读样本'))\n  const sum=k=>views.reduce((a,x)=>a+x[k],0)\n  host.append(el('small','每日按文章与浏览器去重，最多显示最近 1200 条。停留和完成度均为估计值。'))\n  if(views.length){\n    host.append(el('p','平均停留 '+Math.round(sum('seconds')/views.length)+' 秒 · 读至末尾 '+Math.round(views.filter(x=>x.progress>=97).length*100/views.length)+'% · 分享点击 '+sum('shares')))\n    const traffic=el('div','');traffic.className='df-charts';host.append(traffic)\n    const dailyVisitors={}\n    for(const v of views)(dailyVisitors[v.day]??=new Set()).add(v.visitor)\n    chart(traffic,'每日独立浏览器',Object.fromEntries(Object.entries(dailyVisitors).map(([k,v])=>[k,v.size])))\n    chart(traffic,'阅读趋势',groupBy(views,v=>v.day))\n    chart(traffic,'文章',groupBy(views,v=>posts.find(p=>'article-'+p.id===v.topic)?.title||'其他'))\n    chart(traffic,'设备',groupBy(views,v=>v.device));chart(traffic,'来源',groupBy(views,v=>v.source))\n  }\n  host.append(el('h3','仅博主可见的留言 · '+privateNotes.length))\n  for(const m of privateNotes)host.append(el('b',m.nickname+' · '+topicName(m.topic)),when(m.created),el('p',m.body))\n  const log=group('管理请求记录（含未完成的请求）',host);log.className=''\n  for(const r of logs)log.append(el('p',new Date(r.stamp).toLocaleString()+'　'+r.action+'　'+r.target))\n}\n\nconst previews=new Set()\nfunction clearImages(){for(const url of previews)URL.revokeObjectURL(url);previews.clear()}\nasync function media(host){\n  const {items}=await library('media')\n  clearImages()\n  const filter=el('input',''),sort=el('select',''),files=el('input',''),grid=el('div',''),progress=el('p','')\n  grid.className='media-grid';filter.placeholder='搜索名称、分组、使用位置'\n  files.type='file';files.accept='image/png,image/jpeg,image/gif,image/webp';files.multiple=true\n  for(const t of ['全部','使用中','未使用','回收站'])sort.add(new Option(t,t))\n  host.replaceChildren(el('small','同一文件按内容去重。移入回收站仅作标记，保留原图和历史版本。未发布的图片链接仅管理员可读。'),files,\n    btn('批量上传',async()=>{\n      const epoch=session\n      for(const f of files.files){\n        if(epoch!==session)return\n        progress.textContent='上传中 · '+f.name\n        const path=await upload(f)\n        if(!items.some(x=>x.path===path))await library('media',{path,name:f.name.slice(0,90),group:''})\n      }\n      await media(host)\n    }),filter,sort,progress,grid)\n  function draw(){\n    clearImages();grid.replaceChildren()\n    const chosen=items.filter(p=>(sort.value==='回收站'?p.trash:!p.trash)&&(sort.value!=='使用中'||p.used.length)&&(sort.value!=='未使用'||!p.used.length)&&[p.name,p.group,p.folder,p.path,...p.used].join(' ').includes(filter.value))\n    progress.textContent=chosen.length+' 张 · '+Math.ceil(chosen.reduce((t,p)=>t+p.size,0)/1024)+' KB'\n    for(const p of chosen){\n      const wrap=el('section',''),name=el('input',''),folder=el('input',''),img=el('img','')\n      name.value=p.name||p.key.slice(8,20);name.maxLength=90\n      folder.value=p.folder||'';folder.placeholder='分组';folder.maxLength=40;img.alt='';img.hidden=true\n      const commit=async trash=>{\n        await library('media',{path:p.path,name:name.value,group:folder.value,trash})\n        await media(host)\n      }\n      wrap.append(img,el('small',Math.ceil(p.size/1024)+' KB · '+new Date(p.updated*1000).toLocaleDateString()),name,folder,el('p',p.used.join('、')||'当前未引用'),\n        btn('预览',async()=>{const blob=await getImage(p.path);img.src=URL.createObjectURL(blob);previews.add(img.src);img.hidden=false}),\n        btn('复制路径',()=>navigator.clipboard.writeText(p.path)),btn('保存',()=>commit(!!p.trash)))\n      if(!p.used.length||p.trash)wrap.append(btn(p.trash?'恢复':'回收',()=>commit(!p.trash)))\n      grid.append(wrap)\n    }\n  }\n  sort.onchange=filter.oninput=draw;draw()\n}\n// Store-only ZIP, UTF-8 names, CRC32. The EPUB mimetype must come first.\nfunction zip(files){\n  const parts=[],central=[]\n  let offset=0,length=0\n  const crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n})\n  for(const [path,data] of files){\n    const body=typeof data==='string'?encoder.encode(data):data,name=encoder.encode(path)\n    let crc=-1;for(const b of body)crc=(crc>>>8)^crcTable[(crc^b)&255];crc=(crc^-1)>>>0\n    const h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46))\n    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(12,33,true)\n    h.setUint32(14,crc,true);h.setUint32(18,body.length,true);h.setUint32(22,body.length,true);h.setUint16(26,name.length,true)\n    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);new Uint8Array(c.buffer).set(new Uint8Array(h.buffer,4),6);c.setUint32(42,offset,true)\n    parts.push(h,name,body);central.push(c,name)\n    offset+=30+name.length+body.length;length+=46+name.length\n  }\n  const end=new DataView(new ArrayBuffer(22))\n  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,length,true);end.setUint32(16,offset,true)\n  return new Blob([...parts,...central,end])\n}\nconst escapeXML=s=>String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&apos;'}[c]))\nasync function anthology(year,foreword,afterword,format){\n  const {tables}=await library('export')\n  const items=tables.online_posts.filter(r=>r.live&&localDate(r.published).startsWith(year)&&JSON.parse(r.live).kind==='article').sort((a,b)=>a.published.localeCompare(b.published))\n  if(!items.length)throw Error('这一年没有已公开的文章。')\n  const title='DDDF152 · '+year+' 年文集',id='urn:uuid:'+crypto.randomUUID()\n  const chapters=items.map(row=>{\n    const p=JSON.parse(row.live)\n    const template=document.createElement('template');template.innerHTML=row.html\n    for(const img of template.content.querySelectorAll('img'))img.replaceWith(el('p','〔'+img.alt+'〕'))\n    for(const br of template.content.querySelectorAll('br'))br.replaceWith('\\n')\n    const text=[...template.content.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join('\\n\\n')\n    return {title:p.title,text:[p.subtitle,localDate(row.published).slice(0,10),text].filter(Boolean).join('\\n\\n')}\n  })\n  const note=items.length+' 篇　·　'+items.reduce((sum,r)=>sum+(JSON.parse(r.live).signature?.words||0),0)+' 字'\n  const pages=[{title,text:[note,foreword].join('\\n\\n')},...chapters,...(afterword?[{title:'后记',text:afterword}]:[])]\n  if(format==='md')return download(year+'.md',pages.map(p=>'# '+p.title+'\\n\\n'+p.text).join('\\n\\n---\\n\\n'),'text/markdown')\n  const body=pages.map((p,i)=>'<section id=\"p'+i+'\"><h1>'+escapeXML(p.title)+'</h1>'+p.text.split('\\n').map(x=>'<p>'+escapeXML(x)+'</p>').join('')+'</section>')\n  const toc='<ol>'+pages.map((p,i)=>'<li><a href=\"book.xhtml#p'+i+'\">'+escapeXML(p.title)+'</a></li>').join('')+'</ol>'\n  if(format==='pdf'){\n    const frame=el('iframe','');frame.hidden=true;document.body.append(frame)\n    frame.contentDocument.write('<!doctype html><meta charset=\"utf-8\"><style>body{font:18px/1.9 serif}section{break-before:page}h1{color:#123796}</style>'+body[0]+toc.replaceAll('book.xhtml','')+body.slice(1).join(''))\n    frame.contentDocument.close();frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),60000);return\n  }\n  const xml='<?xml version=\"1.0\" encoding=\"UTF-8\"?>'\n  const xhtml=x=>xml+'<html xmlns=\"http://www.w3.org/1999/xhtml\" xmlns:epub=\"http://www.idpf.org/2007/ops\" xml:lang=\"zh\"><head><title>'+title+'</title></head><body>'+x+'</body></html>'\n  const opf=xml+'<package xmlns=\"http://www.idpf.org/2007/opf\" version=\"3.0\" unique-identifier=\"id\"><metadata xmlns:dc=\"http://purl.org/dc/elements/1.1/\"><dc:identifier id=\"id\">'+id+'</dc:identifier><dc:title>'+title+'</dc:title><dc:creator>DDDF152</dc:creator><dc:language>zh-CN</dc:language><meta property=\"dcterms:modified\">'+new Date().toISOString().slice(0,19)+'Z</meta></metadata><manifest><item id=\"nav\" properties=\"nav\" href=\"nav.xhtml\" media-type=\"application/xhtml+xml\"/><item id=\"book\" href=\"book.xhtml\" media-type=\"application/xhtml+xml\"/></manifest><spine><itemref idref=\"nav\"/><itemref idref=\"book\"/></spine></package>'\n  const files=[['mimetype','application/epub+zip'],['META-INF/container.xml',xml+'<container xmlns=\"urn:oasis:names:tc:opendocument:xmlns:container\" version=\"1.0\"><rootfiles><rootfile full-path=\"book.opf\" media-type=\"application/oebps-package+xml\"/></rootfiles></container>'],['book.opf',opf],['nav.xhtml',xhtml('<nav epub:type=\"toc\"><h1>目录</h1>'+toc+'</nav>')],['book.xhtml',xhtml(body.join(''))]]\n  download(year+'.epub',zip(files),'application/epub+zip')\n}\nfunction vault(host){\n  host.replaceChildren()\n  const snapshots=el('div','')\n  async function listCopies(){\n    const {items}=await library('snapshots')\n    snapshots.replaceChildren()\n    for(const r of items)snapshots.append(btn(r.stamp+' / '+r.slot+' · 下载文字快照',async()=>{\n      const data=await library('snapshots&slot='+r.slot)\n      download('DF-'+r.stamp+'.json',JSON.stringify(data),'application/json')\n    }))\n  }\n  host.append(el('p','云端文字快照每天北京时间 03 时检查。有变化时保存，每周日另存，循环保留 6 个日份、4 个周份。图片请另行下载完整备份。'),el('small','快照使用 BACKUP_KEY 或当前管理口令加密。更换密钥前请先下载备份。手动快照会替换上次手动快照。'),btn('立即保存文字快照',async()=>{await library('snapshots',{action:'snapshot'});await listCopies()}),snapshots)\n  listCopies().catch(e=>snapshots.textContent=e.message)\n  const pass=field('备份密码（请独立保管，至少 12 位）','vault-pass','password',host);pass.autocomplete='new-password'\n  const status=el('p',''),preview=el('div','')\n  host.append(el('p','备份包含私密日记、文章、设置、版本、留言和图片。ZIP 是明文，请妥善保管。'),status)\n  async function backup(encrypted){\n    if(encrypted&&pass.value.length<12)throw Error('请输入至少 12 位的备份密码。')\n    const started=session,secret=pass.value\n    status.textContent='正在汇总…'\n    const data=await library('export'),{items}=await library('media')\n    const files=[['backup.json',JSON.stringify(data)]]\n    for(const row of data.tables.online_posts)files.push(['drafts/'+row.id+'.md',JSON.parse(row.draft).body])\n    data.images=[]\n    for(const [i,item] of items.entries()){\n      if(started!==session)return\n      status.textContent='图片 '+(i+1)+' / '+items.length\n      const blob=await getImage(item.path)\n      const raw=new Uint8Array(await blob.arrayBuffer())\n      if(encrypted)data.images.push({path:item.path,type:blob.type,body:b64(raw)})\n      else files.push(['images/'+item.key.slice(8),raw])\n    }\n    const file=encrypted?await encrypt(JSON.stringify(data),secret):zip(files)\n    if(started!==session)return\n    download('DF152-'+data.created.slice(0,10)+(encrypted?'.dfbackup':'.zip'),file)\n    status.textContent='备份已生成，共 '+items.length+' 张图片。'\n  }\n  host.append(btn('下载加密备份',()=>backup(true)),btn('下载明文 ZIP',()=>backup(false)))\n  const file=field('恢复预览 · 选择加密包或 ZIP 中的 backup.json','vault-file','file',host)\n  host.append(btn('解密并预览',async()=>{\n    const started=session\n    if(!file.files.length)return\n    preview.replaceChildren()\n    const txt=await file.files[0].text()\n    let d=JSON.parse(txt)\n    if(d.format==='df-lock-1')d=JSON.parse(await decrypt(txt,pass.value))\n    if(started!==session)return\n    const rows=d.tables?.online_posts||d.online_posts\n    if(!Array.isArray(rows))throw Error('找不到可恢复的文章。')\n    preview.append(el('p',rows.length+' 篇。仅复制选中稿件为新草稿，不覆盖现有文章、设置和互动。'))\n    if(d.images?.length)preview.append(btn('重新上传备份中的 '+d.images.length+' 张图片',async()=>{\n      if(!confirm('将按内容去重上传图片，是否继续？'))return\n      for(const image of d.images){\n        if(started!==session)return\n        const path=await upload(new Blob([bytes(image.body)],{type:image.type}))\n        if(path!==image.path)throw Error('图片校验失败。')\n      }\n      status.textContent='图片已恢复。'\n    }))\n    for(const row of rows){\n      const draft=typeof row.draft==='string'?JSON.parse(row.draft):row.draft\n      const wrap=el('details','')\n      wrap.append(el('summary',draft.title||'未命名'),el('pre',draft.body),btn('恢复为新草稿',async()=>{\n        if(!confirm('确认将此篇恢复为新草稿？'))return\n        if(started!==session)return\n        await call('',{...draft,id:0,version:0,action:'draft',releaseAt:''},'/api/studio')\n        await desk.load();status.textContent='已恢复为新草稿。'\n      }))\n      preview.append(wrap)\n    }\n  }),preview)\n  host.append(el('h3','年度文集 · 纯文字版'))\n  const y=field('年份','year-book','number',host);y.value=new Date().getFullYear()\n  const fore=field('前言','fore','area',host),after=field('后记','after','area',host)\n  for(const [f,t] of [['epub','EPUB'],['md','Markdown'],['pdf','打印 / PDF']])host.append(btn(t,()=>anthology(y.value,fore.value,after.value,f)))\n}\nlet musicEvents=new AbortController()\nasync function songManager(host){\n  const epoch=session\n  const form=el('form',''),list=el('div',''),message=el('p','')\n  const view=el('a','查看音乐推荐页 ↗')\n  view.href='/explore/listening/';view.target='_blank';view.rel='noopener'\n  const title=field('歌名','pick-title','text',form),artist=field('歌手 / 音乐人','pick-artist','text',form)\n  title.required=artist.required=true;title.maxLength=artist.maxLength=120\n  const note=field('推荐语','pick-note','area',form)\n  const lyrics=field('歌词（选填，可粘贴 LRC 或纯文本）','pick-lyrics','area',form)\n  lyrics.rows=7;lyrics.maxLength=50000\n  lyrics.placeholder='[00:05.00]第一句\\n[00:09.50]第二句'\n  const lyricFile=field('导入歌词文件（.lrc / .txt）','pick-lyric-file','file',form)\n  lyricFile.accept='.lrc,.txt'\n  const hint=el('small','');form.append(hint)\n  let importing=0\n  function describeLyrics(){\n    const n=lyrics.value.split('\\n').filter(t=>/^\\s*\\[\\d{1,3}:[0-5]?\\d(?:[.:]\\d{1,3})?\\]/.test(t)).length\n    hint.textContent=(n?'已识别 '+n+' 行同步歌词':lyrics.value.trim()?'纯文本歌词，读者可以滚动查看。':'不填歌词也能发布。')+'　'+lyrics.value.length+' / 50000'\n  }\n  lyrics.oninput=()=>{importing++;describeLyrics()}\n  lyricFile.onchange=async()=>{\n    const f=lyricFile.files[0];if(!f)return\n    lyricFile.value=''\n    const mark=++importing\n    try{\n      if(f.size>220000)throw Error('文件过大，请使用 50,000 字以内的歌词文件。')\n      const bytes=await f.arrayBuffer()\n      let text\n      try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}\n      catch{text=new TextDecoder('gb18030',{fatal:true}).decode(bytes)}\n      if(mark!==importing||session!==epoch)return\n      if(text.includes('\\0')||text.length>50000)throw Error('请使用 UTF-8 编码且不超过 50,000 字的文本文件。')\n      if(lyrics.value.trim()&&!confirm('用文件内容替换当前编辑框内的歌词？'))return\n      changed=true;lyrics.value=text;describeLyrics()\n    }catch(e){hint.textContent='导入失败。'+e.message}\n  }\n  const file=field('上传音频（最大 60 MB）','pick-file','file',form)\n  file.accept='.mp3,.m4a,.ogg,.wav,.flac'\n  const link=field('或填写 HTTPS 音频直链','pick-link','url',form)\n  const source=el('small',''),listen=el('audio','')\n  listen.preload='none';listen.controls=true;listen.hidden=true\n  let local='',uploaded='',saved=''\n  function stop(){\n    listen.pause();listen.removeAttribute('src');listen.load();listen.hidden=true\n    if(local)URL.revokeObjectURL(local)\n    local=''\n  }\n  function preview(){\n    stop()\n    const f=file.files[0]\n    file.disabled=!!link.value.trim()\n    link.disabled=!!f\n    source.textContent=f?'已选择 '+f.name:link.value.trim()?'外部音频，发布后读者可见此地址。':saved?'保留已上传的音频，重新选择文件即可替换。':'请选择音频来源。'\n    if(f)local=URL.createObjectURL(f)\n    const src=local||(/^https:\\/\\//i.test(link.value.trim())?link.value.trim():!link.value.trim()&&current.visible?saved:'')\n    if(src){listen.src=src;listen.hidden=false}\n  }\n  file.onchange=()=>{uploaded='';preview()}\n  link.oninput=preview\n  form.append(source,listen)\n  const clear=btn('重新选择音源',()=>{file.value='';link.value='';uploaded='';preview()})\n  clear.className='secondary';form.append(clear)\n  $('music-picks').addEventListener('toggle',()=>{if(!$('music-picks').open)listen.pause()},{signal:musicEvents.signal})\n  musicEvents.signal.addEventListener('abort',stop,{once:true})\n  note.maxLength=1200;link.maxLength=2048;note.rows=4\n  note.placeholder='你在什么时候听到这首歌？';link.placeholder='https://…'\n  const pinned=field('置顶推荐','pick-pin','checkbox',form)\n  const post=el('button','发布推荐'),draft=el('button','保存草稿'),cancel=el('button','取消编辑')\n  form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()})\n  draft.className=cancel.className='secondary';draft.value='draft';cancel.type='button'\n  message.setAttribute('role','status')\n  form.append(post,draft,cancel)\n  host.replaceChildren(view,el('p','上传你有权分享的音频，或填写可直接播放的音频地址。支持 MP3、M4A、OGG、WAV、FLAC，推荐 MP3。请试听后再发布。'),form,message,list)\n  let current={},saving=false,changed=false\n  form.addEventListener('input',()=>{changed=true})\n  const past=rewind(host,'音乐推荐',openSong)\n  async function openSong(p){\n    if(saving||changed&&!confirm('打开这首推荐？尚未保存的内容会丢失。'))return\n    saving=true;form.inert=list.inert=true\n    try{\n      const song=await library('song-index&id='+p.id)\n      if(epoch!==session)return\n      message.textContent='';edit(song)\n    }finally{saving=false;form.inert=list.inert=false}\n  }\n  function edit(p={}){\n    changed=false;importing++;lyrics.value=p.lyrics||'';describeLyrics()\n    current=p;title.value=p.title||'';artist.value=p.artist||'';note.value=p.note||'';pinned.checked=!!p.pinned\n    saved=p.link?.startsWith('/api/listening/')?p.link:''\n    file.value='';uploaded='';link.value=saved?'':p.link||'';preview()\n    cancel.hidden=!p.id;post.textContent=p.visible?'发布更新':'发布推荐';draft.textContent=p.visible?'撤下并存为草稿':'保存草稿'\n    if(p.id){title.focus();form.scrollIntoView({block:'nearest'})}\n  }\n  async function refresh(){\n    const {items}=await contentList('song-index',()=>library('song-index'))\n    if(epoch!==session)return\n    past.set(items.map(p=>({item:p,date:p.updated,group:p.visible?'已发布':'草稿',title:p.title+' · '+p.artist,detail:p.note,state:p.pinned?'置顶':'',action:'编辑推荐'})))\n    list.replaceChildren(el('h3','我的推荐 · '+items.length))\n    for(const p of items){\n      const row=el('div','');row.className='pick-row'\n      row.append(el('span',(p.visible?'已发布':'草稿')+(p.pinned?' ★':'')+'　'+p.title+' · '+p.artist))\n      row.append(btn('编辑',()=>openSong(p)))\n      const remove=btn('删除',async()=>{\n        if(saving||!confirm('删除「'+p.title+'」的推荐？已上传的音频仍保存在存储桶中。'))return\n        await library('song-picks',{action:'remove',id:p.id,version:p.version})\n        if(current.id===p.id)edit()\n        message.textContent='已删除推荐。';await refresh()\n      })\n      remove.className='secondary';row.append(remove);list.append(row)\n    }\n  }\n  cancel.onclick=()=>{edit();message.textContent=''}\n  form.onsubmit=async e=>{\n    e.preventDefault()\n    if(saving)return\n    const visible=e.submitter===post\n    if(current.visible&&!visible&&!confirm('撤下公开推荐并保存为草稿？'))return\n    saving=true;form.inert=list.inert=true\n    try{\n      const f=file.files[0]\n      if(!title.value.trim()||!artist.value.trim())throw Error('请填写歌名和歌手。')\n      if(f&&!uploaded){\n        if(f.size>60*1024*1024)throw Error('音频不能超过 60 MB。')\n        const ext=f.name.split('.').pop().toLowerCase()\n        message.textContent='正在上传音频，请稍候…'\n        const res=await fetch('/api/studio/audio?for=listening&ext='+encodeURIComponent(ext),{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant},body:f})\n        const data=await res.json()\n        if(epoch!==session)return\n        if(!res.ok)throw Error(data.error)\n        uploaded=data.url\n      }\n      await library('song-picks',{action:'save',id:current.id||0,version:current.version||0,title:title.value,artist:artist.value,note:note.value,lyrics:lyrics.value,link:uploaded||link.value.trim()||saved,pinned:pinned.checked,visible})\n      message.textContent=visible?'已发布到音乐推荐页。':'已保存为草稿，仅自己可见。'\n      edit();await reloadSongs()\n    }catch(e){message.textContent=e.message}finally{saving=false;form.inert=list.inert=false}\n  }\n  async function reloadSongs(){\n    past.message('正在读取推荐…')\n    try{await refresh()}catch(e){if(epoch===session)past.message('音乐读取失败。'+e.message)}\n  }\n  past.refreshWith(reloadSongs)\n  edit();await reloadSongs()\n}\nlet diaryEvents=new AbortController()\n$('diary-desk').ontoggle=()=>{\n  const host=$('diary-owner')\n  if(!panel.hidden&&$('diary-desk').open&&!host.childElementCount){\n    window.mountDiary(host,diaryEvents.signal,(id,data)=>!id&&!data?contentList('diary',()=>library('diary')):library('diary'+(id?'&id='+encodeURIComponent(id):''),data))\n  }\n}\nconst panels=[['music-picks','pick-manager',songManager],['media-library','media-body',media],['vault','vault-body',vault],['insights','dashboard-data',insights]]\nfor(const [id,target,fn] of panels)$(id).ontoggle=async()=>{\n  if(panel.hidden||!$(id).open||id==='music-picks'&&$(target).querySelector('form'))return\n  const epoch=session\n  $(target).textContent='读取中…'\n  try{await fn($(target))}catch(e){if(epoch===session)$(target).textContent=e.message}\n}\nfunction reset(){\n  diaryEvents.abort();diaryEvents=new AbortController()\n  $('diary-owner').replaceChildren();$('diary-desk').open=false\n  musicEvents.abort();musicEvents=new AbortController()\n  clearImages()\n  for(const [id,target] of panels){$(id).open=false;$(target).replaceChildren()}\n}\nreturn {library,restore,layout,reset,encrypt,decrypt,photo,upload}\n})()\n"}</script><script>${"// Management credentials remain in memory. Local recovery copies are encrypted.\nconst desk=(()=>{\n  const $=byId;\n  const title=$('headline'),body=$('markdown'),category=$('genre'),tags=$('keywords'),summary=$('abstract');\n  const proof=$('proof'),status=$('writing-note'),work=$('workspace'),picker=$('picture');\n  let current={},cover='',items=[],scope='all',dirty=false,busy=false,coverUpload=false,generation=0;\n  const selectedPosts=new Set();\n  const objects=new Map();\n  const api=(data,path='')=>call(path,data,'/api/studio');\n\n  const extraKeys=['subtitle','series','fragment','mood','stage','related','changeNote','position']\n  let autoTimer,localTimer,proofTimer,revision=0,side=false,renderSeq=0\n  function extras(){\n    return {...Object.fromEntries(extraKeys.map(n=>[n,$(n).value.trim()])),pin:$('pin').checked}\n  }\n  function capture(){\n    const moment=channel.value==='moment'\n    const metadata=moment?{...(kindOf(current)==='moment'?extras():{}),subtitle:''}:extras()\n    return {...metadata,id:current.id||0,version:current.version||0,title:moment?'':title.value,kind:channel.value,\n      inLab:$('in-lab').checked,issue:issue.value,link:link.value.trim(),body:body.value,category:category.value,tags:tags.value,summary:moment?'':summary.value,cover}\n  }\n  const cacheName=()=> 'df.wip.'+(current.id||'new-'+channel.value)\n  function clean(){\n    clearTimeout(autoTimer);clearTimeout(proofTimer);clearTimeout(localTimer)\n    try{localStorage.removeItem(cacheName())}catch{}\n  }\n  async function protect(){\n    if(!dirty||work.hidden||panel.hidden)return\n    const id=cacheName(),mark=revision,epoch=generation,login=session\n    try{\n      const encrypted=await control.encrypt(JSON.stringify(capture()),credential)\n      if(dirty&&revision===mark&&epoch===generation&&session===login)localStorage.setItem(id,encrypted)\n    }catch{if(session===login)feedback('本地草稿不可用，请手动保存至云端。',true)}\n  }\n  async function recover(){\n    const id=cacheName(),epoch=generation\n    try{\n      const token=localStorage.getItem(id)\n      if(!token)return\n      const data=JSON.parse(await control.decrypt(token,credential))\n      if(epoch!==generation||dirty||!confirm('发现本机未同步的修改。载入到编辑器中查看？'))return\n      if(data.version!==(current.version||0)){data.id=0;data.version=0}\n      edit({...current,...data,autoTitle:false},true);dirty=true;count()\n      feedback('已载入本地副本。请核对后手动保存。')\n    }catch{}\n  }\n  function queueDraft(){\n    clearTimeout(autoTimer);clearTimeout(localTimer)\n    localTimer=setTimeout(protect,900)\n    if(side)syncProof()\n    if(current.releaseAt||$('release-at').value)return\n    autoTimer=setTimeout(async()=>{\n      if(busy&&dirty){queueDraft();return}\n      if(!dirty||panel.hidden||work.hidden||(!body.value.trim()&&!title.value.trim()))return\n      if(!navigator.onLine){feedback('已离线，联网后重试。');return}\n      const snap=capture(),mark=revision,epoch=generation\n      busy=true\n      try{\n        const p=await api({...snap,action:'draft'})\n        if(epoch!==generation)return\n        clean()\n        current=p\n        if(mark===revision){update(p);feedback('已自动保存至云端 · '+new Date().toLocaleTimeString())}\n        else queueDraft()\n      }catch(e){feedback('自动保存未完成 · '+e.message,true)}\n      finally{busy=false}\n    },18000)\n  }\n  addEventListener('online',()=>{if(dirty&&!work.hidden)queueDraft()})\n  for(const k of [...extraKeys,'pin'])$(k).oninput=change\n  $('release-at').oninput=()=>{clearTimeout(autoTimer)}\n  $('schedule-save').onclick=()=>{\n    if(!$('release-at').value){feedback('请先选择发布时间。',true);return}\n    save('schedule')\n  }\n  function compareVersion(old,now){\n    const fields={title:'标题',subtitle:'副标题',tags:'标签',category:'分类',kind:'栏目',summary:'摘要',cover:'封面',series:'专题',position:'顺序',pin:'置顶',fragment:'思想切片',related:'关联',changeNote:'修订说明',inLab:'灵境',link:'链接',mood:'心情',stage:'状态',issue:'期次'}\n    const lines=[]\n    for(const [key,label] of Object.entries(fields)){\n      const before=String(old[key]??''),after=String(now[key]??'')\n      if(before!==after)lines.push('− '+label+'　'+(before||'空'),'+ '+label+'　'+(after||'空'))\n    }\n    const a=old.body.split('\\n'),b=now.body.split('\\n')\n    let start=0,endA=a.length,endB=b.length\n    while(start<endA&&start<endB&&a[start]===b[start])start++\n    while(endA>start&&endB>start&&a[endA-1]===b[endB-1]){endA--;endB--}\n    if(endA>start||endB>start){\n      lines.push('正文变动范围 · 从第 '+(start+1)+' 行开始')\n      for(let j=start;j<endA;j++)lines.push('− '+a[j])\n      for(let j=start;j<endB;j++)lines.push('+ '+b[j])\n    }\n    return lines.join('\\n')||'与当前编辑内容一致。'\n  }\n  async function showVersions(){\n    if(!current.id)throw Error('请先保存这篇稿件。')\n    const {items,releases=[]}=await control.library('history&id='+current.id)\n    const host=$('versions'),close=el('button','收起记录')\n    host.hidden=false;close.className='subtle';close.onclick=()=>{host.hidden=true}\n    const rows=[...items,...releases].sort((a,b)=>b.version-a.version)\n    const info=el('p',rows.length?'保留最近 30 次修改，另存最近 10 个发布版本。载入后请核对内容，再保存或发布。':'暂无更早记录。首次修改后，上一版会保存在这里。')\n    host.replaceChildren(close,info)\n    if(current.modified&&current.published&&!rows.some(r=>r.version===current.liveVersion))\n      host.append(el('p','未找到当前公开版的 Markdown 源稿，可点「查看原文」核对线上内容。'))\n    for(const r of rows){\n      const d=el('details',''),state=r.version===current.liveVersion?'线上版本':r.released?'曾发布':'历史稿'\n      const summary=el('summary','V'+r.version+'　'+state+'　'+new Date(r.updated).toLocaleString('zh-CN')+'　'+(kindOf(r.draft)==='moment'?r.draft.tags:r.draft.title))\n      const diff=el('pre',''),source=el('details','')\n      source.append(el('summary','查看当时的完整正文'))\n      source.ontoggle=()=>{if(source.open&&source.childElementCount===1)source.append(el('pre',r.draft.body))}\n      d.ontoggle=()=>{if(d.open)diff.textContent=compareVersion(r.draft,capture())}\n      const restore=el('button','将此版本载入编辑器')\n      restore.onclick=()=>{\n        if(!leave())return\n        const latest=current\n        edit({...latest,...r.draft,releaseAt:latest.releaseAt||''},true);dirty=true;revision++;count()\n        feedback('已载入 V'+r.version+'，还未保存。请核对后保存修改稿或发布更新。')\n      }\n      d.append(summary,el('small','− 历史版本　 /　 + 当前编辑内容'),diff,source,restore);host.append(d)\n    }\n    host.scrollIntoView({block:'nearest'})\n  }\n  $('history-open').onclick=()=>task(showVersions)\n  $('insert-note').onclick=()=>{\n    const id=1+Math.max(0,...[...body.value.matchAll(/\\[\\^(\\d{1,4})\\]/g)].map(m=>+m[1]))\n    insert('[^'+id+']')\n    body.value+='\\n\\n[^'+id+']: 作者、书名、页码\\n';change()\n  }\n  $('insert-table').onclick=()=>insert('\\n\\n| 项目 | 内容 |\\n| --- | --- |\\n|  |  |\\n')\n  $('insert-rule').onclick=()=>insert('\\n\\n---\\n\\n')\n  $('find-text').onclick=()=>{\n    const q=prompt('查找正文中的文字')\n    if(!q)return\n    const replacement=prompt('替换所有匹配的文字为')\n    if(replacement!==null){body.value=body.value.replaceAll(q,()=>replacement);change()}\n  }\n  $('fullscreen-write').onclick=()=>work.classList.toggle('focus-desk')\n  addEventListener('keydown',e=>{if(e.key==='Escape')work.classList.remove('focus-desk')})\n  function syncProof(){\n    clearTimeout(proofTimer)\n    const seq=++renderSeq,epoch=generation\n    proofTimer=setTimeout(async()=>{\n      try{\n        const result=await api({action:'preview',body:body.value})\n        if(!side||seq!==renderSeq||epoch!==generation)return\n        const tpl=document.createElement('template');tpl.innerHTML=result.html\n        for(const img of tpl.content.querySelectorAll('img')){\n          const src=img.getAttribute('src')\n          if(src.startsWith('/api/images/'))img.src=await media(src)\n          else img.replaceWith(el('small','外部图片 · '+img.alt))\n        }\n        for(const a of tpl.content.querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}\n        if(side&&seq===renderSeq&&epoch===generation)proof.replaceChildren(...previewHeading(),tpl.content)\n      }catch(e){if(epoch===generation)feedback(e.message,true)}\n    },850)\n  }\n  $('split-live').onclick=()=>{\n    side=!side\n    $('editor-grid').classList.toggle('split',side);body.hidden=false;proof.hidden=!side\n    $('split-live').textContent=side?'收起双栏':'双栏预览'\n    if(side)syncProof()\n  }\n  body.ondragover=e=>e.preventDefault()\n  body.ondrop=e=>{if(e.dataTransfer.files.length){e.preventDefault();upload(e.dataTransfer.files[0],false)}}\n\n  // A rich block editor inserts Markdown without rewriting the surrounding source.\n  $('visual-text').onclick=()=>{\n    const dialog=el('dialog',''),rich=el('div',''),a=body.selectionStart,b=body.selectionEnd\n    const old=body.value.slice(a,b);rich.contentEditable='true';rich.className='rich-block'\n    rich.setAttribute('aria-label','可视化撰写');rich.textContent=old\n    rich.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}\n    rich.ondrop=e=>e.preventDefault()\n    dialog.className='rich-dialog';dialog.append(el('strong',old?'修改选中的文字':'撰写新段落'),el('p','采用可视化排版，完成后将这一段转换成 Markdown。'))\n    for(const [name,cmd,v] of [['正文','formatBlock','p'],['标题','formatBlock','h2'],['小标题','formatBlock','h3'],['加粗','bold'],['斜体','italic'],['引用','formatBlock','blockquote'],['列表','insertUnorderedList'],['撤销','undo']]){\n      const button=el('button',name)\n      button.onmousedown=e=>e.preventDefault()\n      button.onclick=()=>{rich.focus();document.execCommand(cmd,false,v)}\n      dialog.append(button)\n    }\n    function md(n){\n      if(n.nodeType===3)return n.textContent\n      const inner=[...n.childNodes].map(md).join('')\n      switch(n.tagName){\n        case 'BR':return '\\n'\n        case 'B':case 'STRONG':return '**'+inner+'**'\n        case 'I':case 'EM':return '*'+inner+'*'\n        case 'H2':case 'H3':return '\\n'+'#'.repeat(Number(n.tagName[1]))+' '+inner.trim()+'\\n\\n'\n        case 'BLOCKQUOTE':return '\\n> '+inner.trim().replaceAll('\\n','\\n> ')+'\\n\\n'\n        case 'LI':return '- '+inner.trim()+'\\n'\n        case 'P':case 'DIV':return '\\n'+inner+'\\n'\n        default:return inner\n      }\n    }\n    const ok=el('button','应用到稿件'),cancel=el('button','取消')\n    ok.onclick=()=>{dialog.close();body.setSelectionRange(a,b);insert([...rich.childNodes].map(md).join('').trim())}\n    cancel.onclick=()=>dialog.close()\n    dialog.append(rich,ok,cancel);dialog.onclose=()=>dialog.remove()\n    document.body.append(dialog);dialog.showModal();rich.focus()\n  }\n  function feedback(message,bad=false){\n    status.textContent=message;status.classList.toggle('error',bad);\n  }\n  function leave(){\n    if(busy){feedback('正在处理中，请稍等。');return false}\n    return !dirty||confirm('还有未保存的修改。要放弃这些修改吗？');\n  }\n  function release(){\n    document.querySelector('.rich-dialog')?.remove();generation++;clearTimeout(autoTimer);clearTimeout(localTimer);clearTimeout(proofTimer)\n    $('versions').replaceChildren();$('versions').hidden=true;work.classList.remove('focus-desk')\n    for(const k of extraKeys)$(k).value=''\n    $('release-at').value='';$('pin').checked=false\n    side=false;$('editor-grid').classList.remove('split');$('split-live').textContent='双栏预览'\n    for(const url of objects.values())URL.revokeObjectURL(url);\n    objects.clear();proof.replaceChildren();$('cover-view').removeAttribute('src');\n  }\n  function reset(){\n    listRequest++;recent.reset();past.reset();$('desk-list').prepend(past.box);fromLibrary=false\n    release();$('tag-options').replaceChildren();items=[];selectedPosts.clear();current={};cover='';dirty=false;busy=false;\n    for(const input of [title,body,tags,summary,picker])input.value='';\n    $('manuscripts').replaceChildren();work.hidden=true;$('desk-list').hidden=false;\n    if($('post-batch'))$('post-batch').hidden=true;\n    $('compose').hidden=false;feedback('');\n  }\n  const channel=$('channel'),issue=$('issue'),link=$('external-link'),filter=$('kind-filter');\n  const kindOf=p=>p.kind==='chatter'?'moment':p.kind||'article';\n  const channels=Object.fromEntries([...channel.options].map(o=>[o.value,o.text]));\n  for(const option of channel.options)filter.append(option.cloneNode(true));\n  function previewHeading(){\n    if(channel.value!=='moment')return [el('h2',title.value||'未命名')];\n    const labels=[...new Set(tags.value.split(/[，,\\s#]+/).filter(Boolean))];\n    return labels.length?[el('small',labels.map(t=>'#'+t).join(' '))]:[];\n  }\n  function fields(){\n    const external=['projects','friends'].includes(channel.value);\n    const moment=channel.value==='moment';\n    $('lab-field').hidden=external;link.hidden=!external;\n    $('issue-field').hidden=channel.value!=='daily';\n    category.hidden=channel.value!=='article';\n    title.hidden=$('subtitle').hidden=summary.hidden=$('post-extra').hidden=moment;\n    tags.closest('.meta-row').classList.toggle('tags-only',moment);\n    const prompts={\n      essay:'从想讨论的问题开始，用小标题组织长文…',\n      book:'写下书名、摘录和你对这段文字的理解…',\n      life:'记下一件事、一个场景，或一段随想…'\n    };\n    $('cover-pick').hidden=moment;\n    $('publish').textContent=current.published?'发布更新':moment?'发布动态':'公开发布';\n    if(channel.value==='daily'&&!issue.value)issue.value=new Date(Date.now()+28800000).toISOString().slice(0,10);\n    title.placeholder=external?'网站或项目名称':'写下标题';\n    body.placeholder=moment?'写下此刻的想法，也可以插入图片…':external?'简介（选填）':prompts[category.value]||'从这里开始写作…';\n  }\n  category.onchange=channel.onchange=()=>{fields();change()};\n  $('in-lab').onchange=link.oninput=issue.oninput=change;\n  filter.onchange=()=>{selectedPosts.clear();renderList()};\n  for(const button of document.querySelectorAll('[data-create]'))button.onclick=()=>{edit({kind:button.dataset.create});(channel.value==='moment'?body:title).focus()};\n  const archive=$('article-library'),results=$('library-results'),year=$('library-year')\n  let archiveRows=[],page=0,ticket=0,fromLibrary=false\n  const dateLabel=t=>new Date(Date.parse(t)+28800000).toISOString().slice(0,10)\n  const genres={essay:'长文',book:'读书',life:'随笔',literature:'文学',thought:'哲思',people:'人物',cinema:'映像'}\n  function renderArchive(){\n    const term=$('library-search').value.trim().toLowerCase().replace(/^#/,'')\n    const sort=$('library-sort').value,mode=$('library-status').value\n    const found=archiveRows.filter(p=>{\n      const edited=p.live_version!==p.version\n      if(mode==='editing'&&!edited||mode==='live'&&edited||mode==='scheduled'&&!p.releaseAt)return false\n      if(year.value&&!dateLabel(p.published).startsWith(year.value))return false\n      return !term||[p.title,p.working,p.series,p.keywords,...p.tags,p.id,genres[p.category]].some(t=>String(t??'').toLowerCase().includes(term))\n    })\n    if(sort==='old')found.reverse()\n    if(sort==='edited')found.sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated))\n    const size=10,pages=Math.ceil(found.length/size)\n    page=Math.max(0,Math.min(page,pages-1))\n    $('library-pages').hidden=pages<=1\n    $('library-page').textContent=(page+1)+' / '+pages\n    $('library-prev').disabled=!page;$('library-next').disabled=page+1>=pages\n    $('library-info').textContent=!archiveRows.length?'还没有已发布的文章。':!found.length?'没有匹配的文章，请调整筛选条件。':'找到 '+found.length+' 篇 · 仅显示已发布文章'\n    results.replaceChildren()\n    for(const p of found.slice(page*size,(page+1)*size)){\n      const li=el('li',''),copy=el('div',''),tools=el('div','')\n      const state=p.releaseAt?'定时更新':p.version!==p.live_version?'有修改稿':'已发布'\n      const info=el('small',dateLabel(p.published)+'　/　'+(genres[p.category]||'文章')+'　·　'+state)\n      const name=el('button',p.title),open=el('button',state==='已发布'?'编辑':'继续编辑')\n      name.className='open-post'\n      const link=el('a','查看原文 ↗');link.href='/article/'+p.id+'/';link.target='_blank';link.rel='noopener'\n      const versions=el('button','版本记录');versions.className='secondary'\n      function enter(history){\n        task(async()=>{\n          const post=await api(undefined,'?id='+p.id)\n          fromLibrary=true\n          edit(post)\n          if(history)await showVersions()\n        })\n      }\n      name.onclick=open.onclick=()=>enter(false)\n      versions.onclick=()=>enter(true)\n      copy.append(info,name)\n      if(p.working&&p.working!==p.title)copy.append(el('small','修改稿 · '+p.working))\n      copy.append(el('small',[p.series,...p.tags.map(t=>'#'+t),'最近编辑 '+dateLabel(p.updated)].filter(Boolean).join('　')))\n      tools.append(link,versions,open);li.append(copy,tools);results.append(li)\n    }\n  }\n  async function refreshArchive(){\n    const seq=++ticket\n    $('library-info').textContent='正在读取历史文章…'\n    try{\n      const data=await control.library('articles')\n      if(ticket!==seq)return\n      archiveRows=data.items\n      const prev=year.value,years=[...new Set(archiveRows.map(p=>dateLabel(p.published).slice(0,4)))]\n      year.replaceChildren(new Option('全部年份',''),...years.map(y=>new Option(y+' 年',y)))\n      year.value=years.includes(prev)?prev:''\n      $('library-count').textContent=' / '+archiveRows.length+' 篇'\n      renderArchive()\n    }catch(e){if(ticket===seq)$('library-info').textContent='加载失败，请刷新。'+e.message}\n  }\n  archive.ontoggle=()=>{if(archive.open)refreshArchive()}\n  $('reload-articles').onclick=refreshArchive\n  $('library-link').onclick=e=>{\n    e.preventDefault()\n    if(!work.hidden){\n      if(!leave())return\n      reset();load()\n    }\n    if(archive.open)refreshArchive();else archive.open=true\n    archive.scrollIntoView({block:'start'})\n  }\n  for(const k of ['search','year','status','sort'])$('library-'+k).oninput=()=>{page=0;renderArchive()}\n  for(const k of ['prev','next'])$('library-'+k).onclick=()=>{page+=k==='prev'?-1:1;renderArchive();archive.scrollIntoView()}\n  function resetArchive(){\n    ticket++;fromLibrary=false;archiveRows=[];results.replaceChildren()\n    $('library-info').textContent='';$('library-count').textContent=''\n    archive.open=false;page=0\n    year.replaceChildren(new Option('全部年份',''))\n    $('library-search').value='';$('library-status').value='';$('library-sort').value='new'\n  }\n  let listRequest=0\n  function openOld(p){\n    if(!leave())return\n    return task(async()=>{\n      const entry=await api(undefined,'?id='+p.id)\n      fromLibrary=false\n      edit(entry)\n    })\n  }\n  const past=rewind($('desk-list'),'全部稿件',openOld)\n  const recent=rewind($('find-results'),'全部稿件',openOld)\n  recent.box.querySelector('summary').onclick=e=>e.preventDefault()\n  for(const view of [past,recent])view.refreshWith(load)\n  function find(group){\n    recent.reveal(group)\n    $('find-old').scrollIntoView({block:'start'})\n  }\n  const matches=p=>(!filter.value||kindOf(p)===filter.value)&&(scope==='all'||(scope==='live'?p.published:!p.published||p.modified));\n  const label=p=>p.releaseAt?'定时 · '+new Date(p.releaseAt).toLocaleString():p.published?(p.modified?'已发布 · 有修改稿':'已发布'):'草稿';\n  function syncPostBatch(visible){\n    const bar=$('post-batch');if(!bar)return;\n    bar.hidden=!visible.length;\n    const valid=new Set(items.map(p=>p.id));\n    for(const id of [...selectedPosts])if(!valid.has(id))selectedPosts.delete(id);\n    const hit=visible.filter(p=>selectedPosts.has(p.id)).length;\n    $('post-select-all').checked=visible.length>0&&hit===visible.length;\n    $('post-selected').textContent='已选 '+selectedPosts.size+' 篇';\n    $('post-batch-withdraw').disabled=!selectedPosts.size;\n    $('post-batch-delete').disabled=!selectedPosts.size;\n  }\n  function renderList(){\n    filter.querySelector('[value=\"daily\"]').hidden=!items.some(p=>p.kind==='daily');\n    const ul=$('manuscripts');ul.replaceChildren();\n    const visible=items.filter(matches);\n    for(const p of visible){\n      const name=kindOf(p)==='moment'?(p.tags||new Date(p.updated).toLocaleTimeString('zh-CN')):(p.title||'未命名草稿');\n      const row=el('li',''),open=el('button',(p.kind==='article'||!p.kind?({essay:'长文',life:'随笔',book:'读书'}[p.category]||'文章'):channels[kindOf(p)])+' · '+name);\n      const pick=el('input','');pick.type='checkbox';pick.className='row-pick';pick.checked=selectedPosts.has(p.id);\n      pick.setAttribute('aria-label','选择 '+name);\n      pick.onchange=()=>{if(pick.checked)selectedPosts.add(p.id);else selectedPosts.delete(p.id);syncPostBatch(visible)};\n      open.className='open-post';open.onclick=()=>task(async()=>{edit(await api(undefined,'?id='+p.id))});\n      const badge=el('span',label(p));badge.className=p.published?'live':'draft';\n      row.append(pick,badge,open,el('time',new Date(p.updated).toLocaleDateString('zh-CN')));\n      ul.append(row);\n    }\n    $('writing-total').textContent=items.filter(p=>p.published).length+' 篇已发布 · '+items.filter(p=>p.modified).length+' 篇草稿';\n    if(!visible.length)ul.append(el('li',scope==='all'?'还没有在线文章。点击「＋ 写文章」开始创作。':'此分类下暂无文章。'));\n    syncPostBatch(visible);\n  }\n  if($('post-select-all'))$('post-select-all').onchange=e=>{\n    const visible=items.filter(matches);\n    for(const p of visible){if(e.target.checked)selectedPosts.add(p.id);else selectedPosts.delete(p.id)}\n    renderList();\n  };\n  async function runPostBatch(op){\n    const ids=[...selectedPosts];if(!ids.length)return;\n    const msg=op==='delete'\n      ?'确定批量删除选中的 '+ids.length+' 篇文章及其草稿？删除后无法恢复。'\n      :'确定批量撤回选中的 '+ids.length+' 篇已发布文章？（稿件内容仍保留为草稿）';\n    if(!confirm(msg))return;\n    await task(async()=>{\n      const r=await api({action:'batch',op,ids});\n      selectedPosts.clear();\n      await load();\n      if(archive.open)refreshArchive()\n      feedback('批量'+(op==='delete'?'删除':'撤回')+'完成：共处理 '+r.affected+' 篇。');\n    });\n  }\n  if($('post-batch-withdraw'))$('post-batch-withdraw').onclick=()=>runPostBatch('withdraw');\n  if($('post-batch-delete'))$('post-batch-delete').onclick=()=>runPostBatch('delete');\n  async function load(){\n    const request=++listRequest\n    recent.box.open=true\n    for(const view of [past,recent])view.message('正在读取稿件…')\n    try{\n      const data=await contentList('posts',()=>api())\n      if(request!==listRequest)return\n      items=data.items.map(p=>({...p,tags:Array.isArray(p.tags)?p.tags.join('，'):String(p.tags||'')}))\n      const records=items.map(p=>({\n        item:p,date:p.published||p.updated,extra:[p.updated,p.publishedTitle,genres[p.category]].join(' '),\n        group:({article:'文章',moment:'动态',daily:'选刊',projects:'项目',friends:'友链'})[kindOf(p)]||kindOf(p),\n        title:p.title||p.publishedTitle||p.excerpt||p.tags||'未命名草稿',\n        detail:[p.publishedTitle&&p.title!==p.publishedTitle?'原名 '+p.publishedTitle:'',p.tags,p.series,p.excerpt].filter(Boolean).join(' · '),\n        state:label(p),action:'编辑稿件'\n      }))\n      for(const view of [past,recent])view.set(records)\n      const hints=[...new Set(items.flatMap(x=>x.tags.split(/[，,\\s#]+/)).filter(Boolean))]\n      $('tag-options').replaceChildren(...hints.map(t=>new Option(t,t)))\n      renderList()\n    }catch(e){\n      if(request!==listRequest)return\n      for(const view of [past,recent])view.message('稿件读取失败。'+e.message)\n      feedback('稿件读取失败。'+e.message,true)\n    }\n  }\n  for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>{\n    scope=b.dataset.scope;\n    for(const other of document.querySelectorAll('[data-scope]'))other.setAttribute('aria-pressed',String(other===b));\n    renderList();\n  };\n  async function task(fn){\n    if(busy)return;\n    busy=true;work.inert=true;$('desk-list').inert=true;$('compose').disabled=true;\n    feedback('正在处理…');\n    try{await fn();if(status.textContent==='正在处理…')feedback('')}\n    catch(e){feedback(e.message||'操作未完成，请重试。',true)}\n    finally{busy=false;work.inert=false;$('desk-list').inert=false;$('compose').disabled=false}\n  }\n  function count(){\n    $('count').textContent=body.value.length.toLocaleString()+' / 60,000 字 · 约 '+Math.max(1,Math.ceil(body.value.length/400))+' 分钟'+(dirty?' · 未保存':'');\n  }\n  function change(){dirty=true;revision++;count();feedback('');queueDraft()}\n  for(const input of [title,body,tags,summary,category])input.oninput=change;\n  window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}});\n  async function media(url){\n    if(objects.has(url))return objects.get(url);\n    const gen=generation;\n    const r=await fetch('/api/studio/image?path='+encodeURIComponent(url),\n      {headers:{Authorization:'Bearer '+credential,'X-Grant':grant},cache:'no-store'});\n    if(!r.ok)throw Error('图片读取失败。');\n    const blob=await r.blob();\n    if(gen!==generation)throw Error('已关闭预览。');\n    if(!objects.has(url))objects.set(url,URL.createObjectURL(blob));\n    return objects.get(url);\n  }\n  function drawCover(){\n    $('cover-row').hidden=!cover;\n    $('cover-pick').textContent=cover?'更换封面':'上传封面';\n    const src=cover;\n    $('cover-view').removeAttribute('src');\n    if(src)media(src).then(url=>{if(src===cover)$('cover-view').src=url}).catch(()=>{});\n  }\n  function preview(on){\n    proof.hidden=!on;body.hidden=on;\n    $('preview-toggle').setAttribute('aria-pressed',String(on));\n    $('preview-toggle').textContent=on?'返回编辑':'预览';\n  }\n  function update(p){\n    if(p.autoTitle)title.value='';\n    current=p;dirty=false;count();\n    $('revision-bar').hidden=!p.id\n    $('versions').hidden=true\n    $('revision-info').textContent=p.id?((p.published?'首发于 '+dateLabel(p.published)+' · 线上 V'+p.liveVersion+'　/　':'')+'当前 V'+p.version+(p.published&&p.modified?' · 修改尚未公开':'')):''\n    $('back').textContent=fromLibrary?'← 历史文章':'← 创作列表'\n    $('save').textContent=p.published?'保存修改稿':'保存草稿'\n    $('state').textContent=p.id?label(p)+' · '+new Date(p.updated).toLocaleString('zh-CN'):channel.value==='moment'?'新动态':'新文章';\n    $('remove').hidden=!p.id;$('withdraw').hidden=$('visit').hidden=!p.published;\n    $('publish').textContent=p.published?'发布更新':channel.value==='moment'?'发布动态':'公开发布';\n    if(p.published)$('visit').href=p.link?'/explore/'+p.kind+'/':'/article/'+p.id+'/';\n    else $('visit').removeAttribute('href');\n  }\n  function edit(p={},loaded=false){\n    release();feedback('');preview(false);$('desk-list').hidden=true;\n    past.box.open=false;work.prepend(past.box)\n    work.hidden=false;$('compose').hidden=true;\n    $('in-lab').checked=p.inLab!==false;\n    channel.value=kindOf(p);issue.value=p.issue||'';link.value=p.link||'';\n    title.value=p.autoTitle?'':p.title||'';body.value=p.body||'';summary.value=p.summary||'';\n    tags.value=p.tags||'';category.value=p.category||'essay';cover=p.cover||'';\n    for(const k of extraKeys)$(k).value=p[k]||''\n    $('pin').checked=!!p.pin\n    $('release-at').value=p.releaseAt?new Date(Date.parse(p.releaseAt)-new Date(p.releaseAt).getTimezoneOffset()*60000).toISOString().slice(0,16):''\n    fields();drawCover();update(p);if(!loaded)recover();$('studio').scrollIntoView({block:'start'});\n  }\n  $('compose').onclick=()=>{edit();title.focus()};\n  $('back').onclick=()=>{\n    if(!leave())return\n    const returning=fromLibrary\n    reset();load()\n    if(archive.open)refreshArchive()\n    if(returning)archive.scrollIntoView({block:'start'})\n  };\n  function save(action){\n    if(action==='draft'&&current.releaseAt&&!confirm('改存普通草稿将取消当前的定时发布，是否继续？'))return\n    if(action==='delete'&&!confirm('确定删除「'+(kindOf(current)==='moment'?'这条动态':current.title||'未命名草稿')+'」及其修改稿？删除后无法在后台恢复。'))return;\n    if(action==='withdraw'&&(dirty||!confirm('撤回后读者无法访问文章，当前保存的稿件会保留。继续吗？'))){\n      if(dirty)feedback('请先保存修改稿，再撤回文章。',true);\n      return;\n    }\n    task(async()=>{\n      const p=await api({action,...capture(),releaseAt:action==='schedule'?new Date($('release-at').value).toISOString():''})\n      clean()\n      if(action!=='schedule')$('release-at').value=''\n      if(p.deleted){reset();if(archive.open)refreshArchive();feedback('文章已删除。');await load();return}\n      update(p);load();\n      feedback(action==='schedule'?'已定时，将在设定时间后的下一次例行检查发布。':action==='publish'?'已发布。点击「查看原文」即可阅读。':action==='withdraw'?'已撤回并保留草稿。':\n        p.published?'已保存修改稿，读者仍看到上次发布的版本。':'草稿已保存，仅管理员可见。');\n    });\n  }\n  $('save').onclick=()=>save('draft');$('publish').onclick=()=>save('publish');\n  $('withdraw').onclick=()=>save('withdraw');$('remove').onclick=()=>save('delete');\n  document.addEventListener('keydown',e=>{\n    if(!panel.hidden&&!work.hidden&&!document.querySelector('.rich-dialog')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){\n      e.preventDefault();save('draft');\n    }\n  });\n  $('preview-toggle').onclick=()=>{\n    if(side){$('split-live').click();return}\n    if(!proof.hidden){preview(false);body.focus();return}\n    task(async()=>{\n      const {html}=await api({action:'preview',body:body.value});\n      const template=document.createElement('template');\n      template.innerHTML=html;\n      for(const link of template.content.querySelectorAll('a')){link.target='_blank';link.rel='noopener noreferrer'}\n      await Promise.all([...template.content.querySelectorAll('img')].map(async img=>{\n        const src=img.getAttribute('src');\n        if(src.startsWith('/api/images/'))img.src=await media(src);\n        else img.replaceWith(el('small','外部图片 · '+img.alt));\n      }));\n      proof.replaceChildren(...previewHeading(),template.content);\n      preview(true);\n    });\n  };\n  function insert(text){\n    preview(false);\n    body.setRangeText(text,body.selectionStart,body.selectionEnd,'end');body.focus();change();\n  }\n  for(const b of document.querySelectorAll('[data-insert]'))b.onclick=()=>{\n    const selected=body.value.slice(body.selectionStart,body.selectionEnd);\n    const line=body.selectionStart&&body.value[body.selectionStart-1]!=='\\n'?'\\n':'';\n    insert({heading:line+'## '+(selected||'小标题')+'\\n',bold:'**'+(selected||'重点')+'**',\n      quote:line+'> '+(selected||'引文').replaceAll('\\n','\\n> ')+'\\n',\n      list:line+'- '+(selected||'条目').replaceAll('\\n','\\n- ')+'\\n',\n      link:'['+(selected||'链接文字')+'](https://)'}[b.dataset.insert]);\n  };\n  function upload(file,asCover){\n    if(!file)return;\n    task(async()=>{\n      if(file.size>5*1024*1024||file.type==='image/jpeg')file=await control.photo(file);\n      const response=await fetch('/api/studio/image',{method:'POST',\n        headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':file.type},body:file});\n      const data=await response.json();\n      if(!response.ok)throw Error(data.error||'上传失败。');\n      if(!objects.has(data.url))objects.set(data.url,URL.createObjectURL(file));\n      if(asCover){cover=data.url;drawCover();change()}\n      else insert('\\n\\n![插图]('+data.url+')\\n\\n');\n      feedback('已上传，请保存稿件。');\n    });\n  }\n  $('clear-cover').onclick=()=>{cover='';change();drawCover()};\n  $('cover-pick').onclick=()=>{coverUpload=true;picker.click()};\n  $('image-pick').onclick=()=>{coverUpload=false;picker.click()};\n  picker.onchange=()=>{upload(picker.files[0],coverUpload);picker.value=''};\n  body.onpaste=e=>{const file=e.clipboardData?.files[0];if(file?.type.startsWith('image/')){e.preventDefault();upload(file,false)}};\n  return {reset(){resetArchive();reset()},leave,load,find};\n})();\n"}</script></html>`;

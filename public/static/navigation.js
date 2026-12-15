(()=>{
'use strict';
if(window.blogNavigationReady||!window.mountPublicPage||!document.currentScript.hasAttribute('data-online'))return;
window.blogNavigationReady=true;
const $=selector=>document.querySelector(selector);
const publicPath=/^\/(?:$|archive\/|article\/\d+\/|about\/|messages\/|explore\/[\w-]+\/|read\/[\w-]+\/|lab\/(?:[\w-]+\/)?)$/;
// Only the homepage category tabs manage their own query-string history.
const pageKey=url=>url.pathname==='/'?'/':url.pathname+url.search;
let pending,loaded=pageKey(location);
const homeSelector='link[href="/static/home.css"]';
let loadingHome;
function ensureHomeStyle(){
  const existing=$(homeSelector);
  if(existing?.sheet)return Promise.resolve(existing);
  if(loadingHome)return loadingHome;
  loadingHome=new Promise((resolve,reject)=>{
    const link=existing||document.createElement('link');
    link.onload=()=>resolve(link);
    link.onerror=()=>{link.remove();reject(Error('home stylesheet'))};
    if(!existing){
      link.rel='stylesheet';
      link.media='not all';
      link.href='/static/home.css';
      document.head.append(link);
    }
  }).finally(()=>{loadingHome=null});
  return loadingHome;
}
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
// The static exporter inserts the small shared menu here, with no extra round trip.
const menuBundle={"chunks":["<!doctype html>\n","<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n","<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n","<title>留言板 · DDDF152</title>\n","<script>try{var r=document.documentElement;r.dataset.theme=localStorage.theme||'light';var v=JSON.parse(sessionStorage.getItem('journal.vt')||'null');if(v&&Date.now()-v.t<8000&&v.href===location.href){r.dataset.vtEntry=''}sessionStorage.removeItem('journal.vt')}catch{}</script>\n","<link rel=\"preconnect\" href=\"https://fontsapi.zeoseven.com\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-700-normal.woff2\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-400-normal.woff2\" crossorigin>\n","<link rel=\"stylesheet\" href=\"https://fontsapi.zeoseven.com/389/bold/result.css\">\n","<link rel=\"stylesheet\" href=\"https://fontsapi.zeoseven.com/389/main/result.css\">\n","<link rel=\"stylesheet\" href=\"/static/site.css?v=font2\">\n","<script defer src=\"/static/site.js?v=vue1\"></script><link rel=\"stylesheet\" href=\"/static/explore.css?v=font1\">\n","\n","<script defer src=\"/static/explore.js?v=vt5\"></script>\n","<link rel=\"stylesheet\" href=\"/static/motion.css?v=vt7\">\n","<script defer src=\"/static/motion.js?v=vt7\"></script>\n","<script defer src=\"/static/published.js?v=vue1\"></script>\n","<script defer src=\"/static/blog.js?v=1\"></script>\n","<script defer src=\"/static/navigation.js?v=vt7\" data-online></script></head>\n","<body>\n","<header><div class=\"wrap bar\">\n","<a class=\"brand\" href=\"/\">\n","<svg viewBox=\"0 0 42 42\" fill=\"none\" aria-hidden=\"true\">\n","<circle cx=\"21\" cy=\"21\" r=\"16\" stroke=\"currentColor\" stroke-width=\"2.2\"/>\n","<circle cx=\"21\" cy=\"21\" r=\"5.5\" fill=\"var(--lime)\" stroke=\"currentColor\" stroke-width=\"1.6\"/>\n","<path d=\"M21 1v7M21 34v7M1 21h7M34 21h7\" stroke=\"currentColor\" stroke-width=\"2\"/>\n","</svg>\n","<span class=\"brand-word\">DDDF152</span>\n","<em class=\"brand-tag\" aria-hidden=\"true\">LOG.07</em>\n","</a>\n","<nav><a href=\"/\" >首页</a>\n","<a href=\"/archive/\" >归档</a>\n","<details id=\"explore\"><summary>探索</summary><div class=\"navgrid\">\n","<a href=\"/read/chatter/\">杂谈</a><a href=\"/read/moment/\">说说</a><a href=\"/read/daily/\">每日选刊</a>\n","<a href=\"/explore/photowall/\">照片墙</a><a href=\"/explore/projects/\">项目</a><a href=\"/explore/friends/\">友链</a><a href=\"/lab/\">灵境</a><a href=\"/messages/\">留言</a>\n","</div></details>\n","<a href=\"/about/\" >关于</a></nav>\n","<div class=\"tools\"><button type=\"button\" id=\"search\" aria-label=\"搜索文章\" title=\"搜索文章\"><svg viewBox=\"0 0 24 24\"><circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"m15 15 6 6\"/></svg></button>\n","<button type=\"button\" id=\"theme\" aria-label=\"切换昼夜主题\" title=\"切换昼夜主题\"><svg viewBox=\"0 0 24 24\"><path d=\"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z\"/></svg></button></div>\n","</div></header>\n","<dialog id=\"find\"><form action=\"/archive/\"><label>搜索文章<input name=\"q\" type=\"search\" placeholder=\"标题、正文或标签…\" value=\"\" required autofocus></label>\n","<button class=\"btn\">搜索</button> <button type=\"button\" onclick=\"this.closest('dialog').close()\">取消</button></form></dialog>\n","<main>\n","<section class=\"panel\"><div class=\"kicker\">GUESTBOOK</div><h1>留言板</h1><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"board\" data-author=\"DDDF152\">\n","<form id=\"respond\" hidden>\n","<input name=\"nickname\" maxlength=\"32\" aria-label=\"昵称\" placeholder=\"你的昵称\" required>\n","<textarea name=\"text\" maxlength=\"1500\" rows=\"4\" aria-label=\"内容\" placeholder=\"写下你的想法……\" required></textarea>\n","<button class=\"btn\">提交留言</button>\n","<small>审核后公开昵称和内容。本站用随机浏览器标识记录互动，在本页提醒你查看回复。请勿填写私人信息。</small></form>\n","<p role=\"status\">正在连接互动服务…</p><div id=\"responses-list\"></div>\n","<button type=\"button\" id=\"load-more\" hidden>查看更多</button></div>\n","</section>\n","</section></main>\n","<script id=\"backgrounds\" type=\"application/json\">{\"day\": [], \"night\": []}</script><script id=\"announcements\" type=\"application/json\">[]</script><script id=\"pet-lines\" type=\"application/json\">[\"\\u613f\\u4f60\\u4eca\\u5929\\u8bfb\\u5230\\u559c\\u6b22\\u7684\\u53e5\\u5b50\\u3002\", \"\\u7d2f\\u4e86\\u5c31\\u671b\\u4e00\\u671b\\u7a97\\u5916\\u5427\\u3002\"]</script>\n","<dialog id=\"lightbox\"><form method=\"dialog\"><button>关闭</button></form><img alt=\"\"><div class=\"actions\"><button data-photo-step=\"-1\">上一张</button><span></span><button data-photo-step=\"1\">下一张</button></div></dialog>\n","<button id=\"companion\" class=\"cat\" data-size=\"42\" data-interval=\"0\" data-effects=\"0\" aria-label=\"打开随身工具\" title=\"随身工具 · 可拖动\">\n","<svg viewBox=\"0 0 52 52\"><path fill=\"#11294a\" stroke=\"#92dbff\" d=\"M7 23 8 4 21 14Q26 12 31 14L45 4 46 23Q53 45 26 47 0 46 7 23Z\"/><g fill=\"#c8fa32\" stroke=\"none\"><ellipse cx=\"18\" cy=\"28\" rx=\"2.3\" ry=\"4\"/><ellipse cx=\"34\" cy=\"28\" rx=\"2.3\" ry=\"4\"/></g><path d=\"M23 35Q26 39 29 35\" stroke=\"#fff\"/></svg>\n","</button><output id=\"bubble\" hidden></output>\n","<dialog id=\"toolbox\"><form method=\"dialog\"><button class=\"close\">关闭 ×</button></form><h2>随身工具</h2>\n","<p id=\"pet-text\">你好，今天想读点什么？</p><div class=\"actions\"><button id=\"feed\">喂食</button><button id=\"pet-chat\">聊一句</button><button id=\"random\">随机阅读</button></div>\n","<details><summary>本机待办</summary><form id=\"todo\"><input maxlength=\"140\" required placeholder=\"写下待办\"><button class=\"btn\">添加</button></form><div id=\"tasks\"></div></details>\n","<details><summary>计算器</summary><div id=\"calc\"><output>0</output></div></details>\n","<div class=\"actions\"><button onclick=\"window.scrollTo({top:0,behavior:'smooth'})\">回到顶部</button><button id=\"hide-pet\">本次收起</button></div></dialog>\n","<footer class=\"wrap gr-footer\">\n","<div class=\"foot-left\">\n","<svg class=\"globe-mark\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"18\" r=\"15\" stroke=\"currentColor\" stroke-width=\"1.3\"/><ellipse cx=\"18\" cy=\"18\" rx=\"7.5\" ry=\"15\" stroke=\"currentColor\" stroke-width=\"1.1\"/><path d=\"M3 18h30M5.5 10.5h25M5.5 25.5h25M18 3v30\" stroke=\"currentColor\" stroke-width=\"1\"/></svg>\n","<span class=\"px-meta\">© 2026 DDDF152 // THOUGHT ARCHIVE</span>\n","</div>\n","<div class=\"foot-right\">\n","<i class=\"gr-barcode\" aria-hidden=\"true\"></i>\n","<span class=\"foot-code\" aria-hidden=\"true\">LOG // 06</span>\n","<button type=\"button\" class=\"foot-top\" onclick=\"scrollTo({top:0,behavior:'smooth'})\">TOP ↑</button>\n","</footer>\n","</body></html>\n","<title>灵境 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">CREATIVE WORKSHOP</div><h1>灵境</h1>\n","<div class=\"actions taglist\"><a href=\"/lab/2026-12/\" aria-current=\"true\">2026-12</a></div>\n","<div class=\"actions\"><button class=\"btn\" data-mode=\"bottles\">记忆瓶</button><button data-mode=\"stars\">星图</button></div>\n","<div id=\"memory\" class=\"bottles\"><p>本月还没有发布内容。</p></div>\n","<section class=\"panel\"><h2>2026-12 的留言簿</h2><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"lab-2026-12\" data-author=\"DDDF152\">\n","</section></section></main>\n","<title>杂谈 · DDDF152</title>\n","<script id=\"search-index\" type=\"application/json\">{}</script>\n","<section class=\"wrap subpage\"><div class=\"kicker\">CHATTER</div><h1>杂谈</h1>\n","<form class=\"findrow\"><input name=\"q\" type=\"search\" aria-label=\"搜索\" placeholder=\"搜索杂谈\" value=\"\">\n","<select aria-label=\"排序\" name=\"sort\"><option value=\"\">最新在前</option><option value=\"old\" >最早在前</option></select><button class=\"btn\">查找</button>\n","<a href=\"/read/chatter/\">重置</a></form>\n","<div class=\"masonry\">\n","<p>暂无杂谈。</p></div></section></main>\n","<title>说说 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">MOMENT</div><h1>说说</h1>\n","<form class=\"findrow\"><input name=\"q\" type=\"search\" aria-label=\"搜索\" placeholder=\"搜索说说\" value=\"\">\n","<a href=\"/read/moment/\">重置</a></form>\n","<div class=\"flow\">\n","<p>暂无说说。</p></div></section></main>\n","<title>每日选刊 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">DAILY</div><h1>每日选刊</h1>\n","<form class=\"findrow\"><input name=\"q\" type=\"search\" aria-label=\"搜索\" placeholder=\"搜索每日选刊\" value=\"\">\n","<input type=\"date\" aria-label=\"翻阅日期\" name=\"date\" value=\"\"><button class=\"btn\">查找</button>\n","<a href=\"/read/daily/\">重置</a></form>\n","<p>暂无每日选刊。</p></div></section></main>\n","<title>项目 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">PROJECTS</div><h1>项目</h1>\n","<form class=\"findrow\"><input name=\"q\" value=\"\" type=\"search\" aria-label=\"关键词\" placeholder=\"搜索名称、描述或分组\">\n","<button class=\"btn\">查找</button><a href=\"/explore/projects/\">全部</a>\n","</form>\n","<div class=\"tiles\"><p>暂时没有匹配的项目内容。</p></div>\n","<title>友链 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">FRIENDS</div><h1>友链</h1>\n","<button class=\"btn\">查找</button><a href=\"/explore/friends/\">全部</a>\n","<div class=\"tiles\"><p>暂时没有匹配的友链内容。</p></div>\n","<section class=\"panel\">\n","<h2>申请友链</h2><p>按下面的格式留言，博主审核后可将你的网站加入友链。</p><pre>站点名：\n","网址：\n","简介：\n","头像：</pre><button class=\"btn\" data-copy=\"站点名：\n","头像：\">复制申请格式</button>\n","<h2>留言</h2><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"friends\" data-author=\"DDDF152\">\n","<title>照片墙 · DDDF152</title>\n","<section class=\"wrap subpage\"><div class=\"kicker\">PHOTOWALL</div><h1>照片墙</h1>\n","<button class=\"btn\">查找</button><a href=\"/explore/photowall/\">全部</a>\n","<div class=\"actions taglist\"></div>\n","<div class=\"tiles\"><p>暂时没有匹配的照片墙内容。</p></div>\n"],"paths":{"/messages/":[0,1,2,3,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,12,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,43,44,45,46,47,48,49,50,51,12,12,52,53,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/lab/":[0,1,2,75,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,12,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,76,77,78,79,80,81,45,46,47,48,49,50,51,12,12,52,82,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/read/chatter/":[0,1,2,83,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,84,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,85,86,87,88,12,12,89,90,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/read/moment/":[0,1,2,91,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,84,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,92,93,87,94,12,12,95,96,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/read/daily/":[0,1,2,97,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,84,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,98,99,100,101,12,12,95,102,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/explore/projects/":[0,1,2,103,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,12,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,104,105,106,107,12,108,12,53,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/explore/friends/":[0,1,2,109,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,12,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,110,105,111,107,12,112,12,113,114,115,116,117,115,116,118,119,120,45,46,47,48,49,50,51,12,12,52,82,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74],"/explore/photowall/":[0,1,2,121,4,5,6,7,8,9,10,11,12,12,12,13,14,15,12,12,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,12,32,33,34,35,36,37,38,39,40,41,12,42,122,105,123,107,124,125,12,53,54,55,56,57,58,59,60,12,61,62,63,12,64,65,66,67,12,12,68,69,70,71,12,72,68,73,74]}};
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
async function visit(target,back=false,origin=null){
  if(!back&&pending?.href===target.href)return;
  pending?.abort();
  const task=pending=new AbortController();
  task.href=target.href;
  let committed=false;
  const progress=setTimeout(()=>{
    if(pending===task&&!committed)document.documentElement.classList.add('page-pending');
  },250);
  const fallback=()=>{
    if(pending!==task||committed)return;
    task.abort();
    pending=null;
    document.documentElement.classList.remove('page-pending');
    if(!back)window.blogTransition?.rememberDestination?.(target.href);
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
    if(!next.querySelector('main')||!next.querySelector('script[data-online]'))throw Error('layout');
    const needsHome=!!next.querySelector(homeSelector);
    const homeSheet=needsHome?await ensureHomeStyle():$(homeSelector);
    if(task.signal.aborted)return;
    const commit=()=>{
      if(task.signal.aborted||committed)return false;
      clearTimeout(timer);
      clearTimeout(progress);
      document.documentElement.classList.remove('page-pending');
      if(!back){
        history.replaceState({...history.state,scroll:scrollY},'');
        history.pushState({blogPage:true},'',target);
      }
      committed=true;
      loaded=pageKey(target);
      if(homeSheet)homeSheet.media=needsHome?'all':'not all';
      $('#search-index')?.remove();
      const index=next.querySelector('#search-index');if(index)document.head.append(index);
      document.title=next.title;
      window.unmountPublicPage();
      document.body.className=next.body.className;
      document.body.replaceChildren(...next.body.childNodes);
      window.mountPublicPage();
      loaded=pageKey(location);
      const anchor=document.getElementById(target.hash.slice(1));
      if(anchor)anchor.scrollIntoView();else scrollTo({top:back?history.state?.scroll||0:0,behavior:'instant'});
      return true;
    };
    if(window.blogTransition?.swap)await window.blogTransition.swap(commit,origin,back,task.signal);
    else commit();

  }catch(e){
    if(!task.signal.aborted){
      if(committed)console.error('Page mount failed',e);
      else fallback();
    }
  }
  finally{
    clearTimeout(progress);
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
  if(u.pathname==='/'&&u.searchParams.get('q')?.trim())u.pathname='/archive/';
  if(pending?.href===u.href||e.detail>1&&publicPath.test(u.pathname)&&!u.hash){
    e.preventDefault();
    return;
  }
  // Handle current-page links before checking the menu cache (also on direct visits).
  if(!publicPath.test(u.pathname)){cancelVisit();return}
  if(u.pathname===location.pathname&&u.search===location.search){
    cancelVisit();
    if(u.hash)return;
    e.preventDefault();
    const menu=$('#explore');if(menu)menu.open=false;
    if(location.hash)history.replaceState(history.state,'',u);
    if(scrollY)scrollTo({top:0,behavior:'smooth'});
    return;
  }
  // Cards, counters, menus and article links all use the same single commit.
  // A cache miss changes only where HTML comes from, never the transition.
  e.preventDefault();
  const menu=$('#explore');if(menu)menu.open=false;
  const origin={x:e.clientX,y:e.clientY};
  visit(u,false,origin);
});
addEventListener('pagehide',cancelVisit);
addEventListener('popstate',()=>{
  cancelVisit();
  // Hash changes and homepage category history belong to the current document.
  if(pageKey(location)===loaded||!publicPath.test(location.pathname))return;
  visit(new URL(location.href),true);
});
})();

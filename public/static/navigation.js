(()=>{
'use strict';
if(window.blogNavigationReady||!window.mountPublicPage||!document.currentScript.hasAttribute('data-online'))return;
window.blogNavigationReady=true;
const $=selector=>document.querySelector(selector);
const publicPath=/^\/(?:$|article\/\d+\/|messages\/|explore\/[\w-]+\/|read\/[\w-]+\/|lab\/(?:[\w-]+\/)?)$/;
// Only the homepage category tabs manage their own query-string history.
const pageKey=url=>url.pathname==='/'&&!/[?&](q|tag|date)=[^&]+/.test(url.search)?'/':url.pathname+url.search;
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
  const {path,html}=window.blogInitialIndex;
  delete window.blogInitialIndex;
  indexes.set(path,Promise.resolve(html));
  for(const key of indexes.keys())setTimeout(()=>indexes.delete(key),60000);
}
async function fetchPage(url,signal){
  const r=await fetch(url,{signal,redirect:'error',priority:'high'});
  if(!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))throw Error('page');
  return r.text();
}
// The static exporter inserts the small shared menu here, with no extra round trip.
const menuBundle={"chunks":["<!doctype html>\n","<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n","<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n","<title>留言板 · DDDF152</title>\n","<meta name=\"description\" content=\"DF_ARCHIVE · 个人文学、阅读与思考档案馆\">\n","<meta property=\"og:site_name\" content=\"DDDF152\">\n","<meta property=\"og:type\" content=\"website\">\n","<meta property=\"og:title\" content=\"DF_ARCHIVE · DDDF152\">\n","<meta property=\"og:description\" content=\"DF_ARCHIVE · 个人文学、阅读与思考档案馆\">\n","<meta property=\"og:image\" content=\"/static/icon-512.png\">\n","<meta name=\"twitter:card\" content=\"summary\">\n","<link rel=\"alternate\" type=\"application/rss+xml\" title=\"DDDF152 RSS\" href=\"/rss.xml\">\n","<script>try{var r=document.documentElement;r.dataset.theme=localStorage.theme||'light';var v=JSON.parse(sessionStorage.getItem('journal.vt')||'null');if(v&&Date.now()-v.t<8000&&v.href===location.href){r.dataset.vtEntry=''}sessionStorage.removeItem('journal.vt')}catch{}</script>\n","<link rel=\"preconnect\" href=\"https://fontsapi.zeoseven.com\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-700-normal.woff2\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-400-normal.woff2\" crossorigin>\n","<link rel=\"stylesheet\" href=\"https://fontsapi.zeoseven.com/389/bold/result.css\">\n","<link rel=\"stylesheet\" href=\"https://fontsapi.zeoseven.com/389/main/result.css\">\n","<link rel=\"stylesheet\" href=\"/static/site.css?v=feat1\">\n","<script defer src=\"/static/site.js?v=feat1\"></script><link rel=\"stylesheet\" href=\"/static/explore.css?v=writing1\">\n","<link rel=\"icon\" href=\"/favicon.ico?v=2\" sizes=\"any\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/static/favicon-32.png?v=2\"><link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"/static/favicon-192.png?v=2\"><link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/static/apple-touch-icon.png?v=2\">\n","\n","<script defer src=\"/static/explore.js?v=nav8a\"></script>\n","<link rel=\"stylesheet\" href=\"/static/motion.css?v=vt7\">\n","<script defer src=\"/static/motion.js?v=vt7\"></script>\n","<script defer src=\"/static/published.js?v=nav8a\"></script>\n","<script defer src=\"/static/blog.js?v=nav8a\"></script>\n","<script defer src=\"/static/navigation.js?v=nav8a\" data-online></script></head>\n","<body>\n","<header><div class=\"wrap bar\">\n","<a class=\"brand\" href=\"/\">\n","<svg viewBox=\"0 0 42 42\" fill=\"none\" aria-hidden=\"true\">\n","<ellipse cx=\"21\" cy=\"21\" rx=\"18\" ry=\"8.5\" transform=\"rotate(-24 21 21)\" stroke=\"currentColor\" stroke-width=\"1.35\" opacity=\".72\"/>\n","<ellipse cx=\"21\" cy=\"21\" rx=\"14.5\" ry=\"6.5\" transform=\"rotate(28 21 21)\" stroke=\"currentColor\" stroke-width=\"1.15\" opacity=\".45\"/>\n","<path d=\"M11.5 13h6.8c4.2 0 6.7 2.9 6.7 8s-2.5 8-6.7 8h-6.8V13Zm3.2 2.9v10.2h3.3c2.4 0 3.7-1.7 3.7-5.1s-1.3-5.1-3.7-5.1h-3.3Zm11.5-2.9h9.2v2.9h-6v3.9h5.1v2.8h-5.1V29h-3.2V13Z\" fill=\"currentColor\"/>\n","<circle cx=\"15.5\" cy=\"11.2\" r=\"2.6\" fill=\"var(--lime)\" stroke=\"currentColor\" stroke-width=\"1\"/>\n","<circle cx=\"33.5\" cy=\"25.5\" r=\"1.9\" fill=\"currentColor\"/>\n","</svg>\n","<span class=\"brand-word\">DDDF152</span>\n","<em class=\"brand-tag\" aria-hidden=\"true\">DF // 152</em>\n","</a>\n","<nav><a href=\"/\" >首页</a>\n","<a href=\"/read/moment/\">动态</a><a href=\"/read/daily/\">每日选刊</a>\n","<a href=\"/explore/photowall/\">照片墙</a><a href=\"/explore/projects/\">项目</a><a href=\"/explore/friends/\">友链</a><a href=\"/lab/\">灵境</a><a href=\"/messages/\">留言</a>\n","</nav>\n","<div class=\"tools\"><button type=\"button\" id=\"cmd-open\" class=\"cmd-trigger\" aria-label=\"打开终端命令面板 (Ctrl+K)\" title=\"命令面板 (Ctrl+K)\"><span>⌘K</span></button><button type=\"button\" id=\"search\" aria-label=\"搜索文章\" title=\"搜索文章\"><svg viewBox=\"0 0 24 24\"><circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"m15 15 6 6\"/></svg></button>\n","<button type=\"button\" id=\"theme\" aria-label=\"切换昼夜主题\" title=\"切换昼夜主题\"><svg viewBox=\"0 0 24 24\"><path d=\"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z\"/></svg></button></div>\n","</div></header>\n","<dialog id=\"find\"><form action=\"/#articles\"><label>搜索文章<input name=\"q\" type=\"search\" placeholder=\"标题、正文或标签…\" value=\"\" required autofocus></label>\n","<button class=\"btn\">搜索</button> <button type=\"button\" onclick=\"this.closest('dialog').close()\">取消</button></form></dialog>\n","<main>\n","<section class=\"wrap subpage channel ch-board\"><div class=\"channel-title\">\n","<div class=\"section-code\">08　/　GUESTBOOK</div><h1>留言板</h1><p>如果你愿意，留几句话给我。</p>\n","<svg class=\"channel-art\" viewBox=\"0 0 280 175\" aria-hidden=\"true\" stroke=\"currentColor\" fill=\"none\"><g transform=\"rotate(-9 140 85)\"><path d=\"M40 29H231V150H40Z\" fill=\"#ebf2ff\"/><path d=\"M40 150L136 63L231 150\" fill=\"#b3ceff\" stroke=\"#22469e\"/><path d=\"M40 29L136 110L231 29Z\" fill=\"#fff\" stroke=\"#22469e\"/><circle cx=\"136\" cy=\"101\" r=\"14\" fill=\"#ccff00\" stroke=\"#22469e\"/></g><path d=\"M175 33Q196 14 219 26T266 22M175 41Q196 22 219 34T266 30M175 49Q196 30 219 42T266 38\"/></svg>\n","</div><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"board\" data-author=\"DDDF152\">\n","<form id=\"respond\" hidden>\n","<input name=\"nickname\" maxlength=\"32\" aria-label=\"昵称\" placeholder=\"你的昵称\" required>\n","<textarea name=\"text\" maxlength=\"1500\" rows=\"4\" aria-label=\"内容\" placeholder=\"写下你的想法……\" required></textarea>\n","<button class=\"btn\">提交留言</button>\n","<small>审核后公开昵称和内容。本站用随机浏览器标识记录互动，在本页提醒你查看回复。请勿填写私人信息。</small></form>\n","<p role=\"status\">正在连接互动服务…</p><div id=\"responses-list\"></div>\n","<button type=\"button\" id=\"load-more\" hidden>查看更多</button></div>\n","</section>\n","</section></main>\n","<script id=\"backgrounds\" type=\"application/json\">{\"day\": [], \"night\": []}</script><script id=\"announcements\" type=\"application/json\">[]</script><script id=\"pet-lines\" type=\"application/json\">[\"\\u613f\\u4f60\\u4eca\\u5929\\u8bfb\\u5230\\u559c\\u6b22\\u7684\\u53e5\\u5b50\\u3002\", \"\\u7d2f\\u4e86\\u5c31\\u671b\\u4e00\\u671b\\u7a97\\u5916\\u5427\\u3002\"]</script>\n","<dialog id=\"lightbox\"><form method=\"dialog\"><button>关闭</button></form><img alt=\"\"><div class=\"actions\"><button data-photo-step=\"-1\">上一张</button><span></span><button data-photo-step=\"1\">下一张</button></div></dialog>\n","<dialog id=\"cmd-palette\" class=\"cmd-dialog\" aria-label=\"终端命令面板\">\n","<div class=\"cmd-head\"><span class=\"cmd-badge\">CMD // 152</span><input id=\"cmd-input\" type=\"search\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"搜索文章或输入指令（如：灵境、暗黑、随机、RSS）…\"><kbd>ESC</kbd></div>\n","<ul id=\"cmd-list\" class=\"cmd-list\" role=\"listbox\"></ul>\n","<div class=\"cmd-foot\"><span>↑↓ 选择</span><span>↵ 执行</span><span>⌘K / Ctrl+K 呼出</span></div>\n","</dialog>\n","<dialog id=\"quote-dialog\" class=\"quote-dialog\" aria-label=\"生成金句摘录卡片\">\n","<div class=\"quote-head\"><span class=\"cmd-badge\">EXCERPT // CARD</span><div class=\"quote-modes\"><button type=\"button\" data-qtheme=\"light\" aria-pressed=\"true\">日间白底</button><button type=\"button\" data-qtheme=\"dark\" aria-pressed=\"false\">夜间靛蓝</button></div><button type=\"button\" class=\"quote-close\" aria-label=\"关闭\">×</button></div>\n","<div class=\"quote-stage\"><canvas id=\"quote-canvas\" width=\"1080\" height=\"720\"></canvas></div>\n","<div class=\"quote-actions\"><button type=\"button\" id=\"quote-download\" class=\"btn\">下载 PNG 卡片</button><button type=\"button\" id=\"quote-copy-text\" class=\"quote-sec\">复制摘录文案</button></div>\n","<footer class=\"wrap gr-footer\">\n","<div class=\"foot-left\">\n","<svg class=\"globe-mark\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"18\" r=\"15\" stroke=\"currentColor\" stroke-width=\"1.3\"/><ellipse cx=\"18\" cy=\"18\" rx=\"7.5\" ry=\"15\" stroke=\"currentColor\" stroke-width=\"1.1\"/><path d=\"M3 18h30M5.5 10.5h25M5.5 25.5h25M18 3v30\" stroke=\"currentColor\" stroke-width=\"1\"/></svg>\n","<span class=\"px-meta\">© 2026 DDDF152 // THOUGHT ARCHIVE</span>\n","</div>\n","<div class=\"foot-right\">\n","<a class=\"foot-rss\" href=\"/rss.xml\" target=\"_blank\" rel=\"noopener\" title=\"RSS 2.0 订阅\">RSS ↗</a>\n","<span class=\"foot-code\" aria-hidden=\"true\">DF // 152</span>\n","<button type=\"button\" class=\"foot-top\" onclick=\"scrollTo({top:0,behavior:'smooth'})\">TOP ↑</button>\n","</footer>\n","</body></html>\n"],"paths":{"/messages/":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,21,22,23,24,21,21,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,21,50,51,21,52,53,21,54,55,56,57,58,59,60,61,62,21,21,63,64,65,66,21,67,68,69,70,71,72,73,74,75,71,21,76,77,78,79,21,21,80,81,82,83,21,84,80,85,86]}};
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
document.addEventListener('submit',e=>{
  if(!e.target.matches('#find form'))return;
  e.preventDefault();
  const url=new URL('/#articles',location.origin);
  const q=e.target.elements.q.value.trim();
  if(q)url.searchParams.set('q',q);
  $('#find').close();
  visit(url);
});
window.blogRandom=async()=>{
  let path='/#articles';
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
    if(location.hash)history.replaceState(history.state,'',u);
    if(scrollY)scrollTo({top:0,behavior:'smooth'});
    return;
  }
  // Cards, counters, menus and article links all use the same single commit.
  // A cache miss changes only where HTML comes from, never the transition.
  e.preventDefault();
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

import {livePosts,onlineId} from './writer.mjs';
import shell,{archiveShell} from './shell.mjs';

const names={essay:'长文',book:'读书',life:'随笔'};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=p=>new Date(Date.parse(p.published)+28800000).toISOString().slice(0,10).replaceAll('-','.');
const tags=p=>p.tags.map(t=>`<span class="tag-px">#${esc(t)}</span>`).join('');
const cover=(p,cls)=>p.cover?`<img class="${cls}" src="${esc(p.cover)}" alt="" loading="lazy" decoding="async" fetchpriority="low">`:'';
const serial=i=>String(i+1).padStart(3,'0');
function reader(p){
  const extra=p.tags.map(t=>`<a class="tag-px" href="/archive/?tag=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')+cover(p,'wide');
  const values={EXTRA:extra,BODY:p.body,TITLE:esc(p.title),CATEGORY:names[p.category],DATE:date(p),
    ID:p.id,CLASS:p.category,MINUTES:p.minutes};
  return shell.replace(/@@([A-Z]+)@@/g,(_,k)=>values[k]??'');
}
function about(html,posts){
  // Keep exported entries (including chatter) alongside public D1 articles.
  const days=new Map();
  const result=html.replace(/<!--activity-->([\s\S]*?)<!--\/activity-->/,(_,local)=>{
    const entries=Array.from(local.matchAll(/<a [^>]*><time>([\d.]+)<\/time>.*?<\/a>/gs),
      ([row,day])=>({row,day}));
    for(const post of posts){
      const day=date(post);
      entries.push({day,row:'<a href="/article/'+post.id+'/" class="line"><time>'+day+'</time>文章　'+esc(post.title)+'</a>'});
    }
    for(const {day} of entries)days.set(day,(days.get(day)||0)+1);
    return entries.sort((a,b)=>b.day.localeCompare(a.day)).map(e=>e.row).join('');
  });
  const now=Date.now()+28800000;
  const cells=Array.from({length:182},(_,i)=>{
    const day=new Date(now-(181-i)*86400000).toISOString().slice(0,10);
    const n=days.get(day.replaceAll('-','.'))||0;
    return '<i class="h'+Math.min(n,4)+'" title="'+day+' · '+n+' 条"></i>';
  });
  return result.replace(/<div class="heat">[\s\S]*?<\/div>/,()=>'<div class="heat">'+cells.join('')+'</div>')
    .replace(/(<a href="\/archive\/\?kind=article">文章 )(\d+)/,(_,label,n)=>label+(Number(n)+posts.length));
}
function home(html,posts){
  // Reuse this request's public D1 rows; searches still request a fresh full index.
  if(archiveShell&&posts.length<=30){
    const preview=archive(archiveShell,posts);
    if(preview.length<=32000){
      const payload=JSON.stringify(preview).replaceAll('<','\\u003c');
      html=html.replace('</head>',()=>'<script id="initial-archive" type="application/json">'+payload+'</script></head>');
    }
  }
  const first=posts[0];
  const feature=`<section class="deck feature" aria-label="最新文章"><a class="sheet" href="/article/${first.id}/">
    ${cover(first,'')}<div class="sheet-copy"><div class="sheet-info"><span>01 // 最新文章</span>
    <time>${date(first)}</time></div><h2>${esc(first.title)}</h2><p>${esc(first.summary.slice(0,58))}</p></div></a></section>`;
  const rows=posts.map((p,i)=>`<a class="row ${p.category}" href="/article/${p.id}/">
    <div class="meta"><span class="row-idx">${serial(i)}</span><span class="cat">${names[p.category]}</span>
    <time>${date(p)}</time><span class="read-dur">${p.minutes} MIN</span></div>
    <div>${cover(p,'thumb')}<h3>${esc(p.title)}</h3><p>${esc(p.summary.slice(0,72))}</p>${tags(p)}</div>
    <svg class="arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`).join('');
  return html.replace(/<a (?:class="is-empty" )?href="\/archive\/\?kind=article"[^>]*><strong>(\d+)<\/strong>/,
      (_,n)=>`<a href="/archive/?kind=article"><strong>${Number(n)+posts.length}</strong>`)
    .replace(/<span class="px-meta standby-chip">[^<]*<\/span>/,'')
    .replace(/<!--feature-->[\s\S]*?<!--\/feature-->/,()=>feature)
    .replace(/<!--online-rows-->(?:<p class="empty">.*?<\/p>)?/,()=>rows);
}
function archive(html,posts){
  const extra={},counts=new Map();
  const rows=posts.map((p,i)=>{
    for(const tag of p.tags)counts.set(tag,(counts.get(tag)||0)+1);
    extra[p.id]={title:p.title,kind:p.kind,category:p.category,year:date(p).slice(0,4),summary:p.summary,
      labels:p.tags,cover:p.cover,day:'',body:(p.body||'').replace(/<[^>]+>/g,' ')};
    return `<a href="/article/${p.id}/" data-entry="${p.id}" class="line"><span class="arch-idx">${serial(i)}</span>
      <time>${date(p)}</time> <small>文章</small> <strong>${esc(p.title)}</strong>${tags(p)}</a>`;
  }).join('');
  const links=[...counts].map(([t,n])=>`<a href="?tag=${encodeURIComponent(t)}">#${esc(t)} · ${n}</a>`).join('');
  return html.replace(/(<script id="search-index" type="application\/json">)([\s\S]*?)(<\/script>)/,
      (_,open,index,end)=>open+JSON.stringify({...JSON.parse(index),...extra}).replaceAll('<','\\u003c')+end)
    .replace('<!--online-tags-->',()=>links?'<div class="actions taglist"><a href="/archive/">全部标签</a>'+links+'</div>':'')
    .replace(/<!--online-entries-->(?:<p>暂无匹配内容。.*?<\/p>)?/,()=>rows);
}
export async function onlinePage(request,env,url){
  const response=(html,status=200)=>new Response(request.method==='HEAD'?null:html,{status,
    headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  if(url.pathname.startsWith('/article/')){
    const match=/^\/article\/([1-9]\d{12})\/?$/.exec(url.pathname);
    if(!match||!onlineId(Number(match[1])))return env.ASSETS.fetch(request);
    const [post]=await livePosts(env.DB,Number(match[1]),true);
    return post?response(reader(post)):response('<meta charset="utf-8"><p>文章未公开或已移除。</p><a href="/archive/">返回归档</a>',404);
  }
  const isAbout=url.pathname==='/about/';
  const isArchive=url.pathname==='/archive/';
  try{
    const [file,posts]=await Promise.all([
      env.ASSETS.fetch(new Request(url.origin+url.pathname,{method:request.method})),
      livePosts(env.DB,null,isArchive&&!!url.searchParams.get('q'))
    ]);
    if((!isAbout&&!posts.length)||!file.ok||request.method==='HEAD')return file;
    return response((isAbout?about:isArchive?archive:home)(await file.text(),posts));
  }catch(err){console.warn('Using static index fallback',err.name)}
  return env.ASSETS.fetch(request);
}

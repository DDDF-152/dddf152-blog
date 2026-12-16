import {photos,livePosts,onlineId} from './writer.mjs';
import shell,{archiveShell} from './shell.mjs';

const kinds={article:'文章',chatter:'动态',moment:'动态',daily:'每日选刊',projects:'项目',friends:'友链'};
const names={essay:'长文',book:'读书',life:'随笔'};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=p=>new Date(Date.parse(p.published)+28800000).toISOString().slice(0,10).replaceAll('-','.');
const tags=p=>p.tags.map(t=>`<span class="tag-px">#${esc(t)}</span>`).join('');
const cover=(p,cls)=>p.cover?`<img class="${cls}" src="${esc(p.cover)}" alt="" loading="lazy" decoding="async" fetchpriority="low">`:'';
const serial=i=>String(i+1).padStart(3,'0');
function reader(p){
  const extra=p.tags.map(t=>`<a class="tag-px" href="/archive/?tag=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')+cover(p,'wide');
  const values={EXTRA:extra,BODY:p.body,TITLE:esc(p.title),CATEGORY:p.kind==='article'?names[p.category]:kinds[p.kind],DATE:date(p),
    ID:p.id,CLASS:p.category,MINUTES:p.minutes};
  return shell.replace(/@@([A-Z]+)@@/g,(_,k)=>values[k]??'');
}
function photoWall(html,items){
  const groups=new Map();
  const tiles=items.map(({url,title,album,description})=>{
    if(album)groups.set(album,(groups.get(album)||0)+1);
    return '<section class="tile" data-group="'+esc(album)+'"><img src="'+esc(url)+'" loading="lazy" alt="'+esc(title)+'" data-photo tabindex="0" role="button">'+
      '<small>'+esc(album)+'</small><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p></section>';
  }).join('');
  const tags=[...groups].map(([group,n])=>'<a href="?group='+encodeURIComponent(group)+'">'+esc(group)+' · '+n+'</a>').join('');
  return html.replace('<div class="actions taglist">',m=>m+tags)
    .replace(/<div class="tiles">(?:<p>暂时没有匹配的照片墙内容。<\/p>)?/,()=>'<div class="tiles">'+tiles);
}
function photoSummary(html,latest){
  if(!latest)return html;
  return html.replace(/<a (?:class="is-empty" )?href="\/explore\/photowall\/"><strong>(\d+)<\/strong>/,
    (_,n)=>'<a href="/explore/photowall/"><strong>'+(Number(n)+latest.total)+'</strong>')
    .replace(/(<a href="\/explore\/photowall\/">照片 )(\d+)/,(_,prefix,n)=>prefix+(Number(n)+latest.total))
    .replace(/<a class="sheet sample-wall"[^>]*>.*?<\/a>/,()=>'<a class="sheet" href="/explore/photowall/"><img src="'+esc(latest.url)+'" alt=""><div class="sheet-copy"><div class="sheet-info">02 // 照片墙</div><h2>'+esc(latest.title)+'</h2></div></a>');
}
function edition(html,posts,url){
  const today=new Date(Date.now()+28800000).toISOString().slice(0,10);
  const q=url.searchParams.get('date')||today;
  const day=/^\d{4}-\d{2}-\d{2}$/.test(q)&&Number.isFinite(Date.parse(q))&&new Date(q).toISOString().startsWith(q)&&q<=today?q:today;
  const original=p=>date(p).replaceAll('.','-');
  const chosen=posts.find(p=>p.issue===day||p.kind==='daily'&&!p.issue&&original(p)===day);
  const eligible=posts.filter(p=>p.kind==='article'&&original(p)<=day).reverse();
  const pick=chosen||(eligible.length?eligible[Math.floor(Date.parse(day)/86400000)%eligible.length]:null);
  const link=pick?'/article/'+pick.id+'/':'';
  const card=pick?'<section class="tile">'+cover(pick,'')+'<time>'+ (chosen?'作者选荐':'每日重读')+'　/　'+(pick.kind==='daily'?'往期选刊':names[pick.category])+'</time>'+
    '<h2><a href="'+link+'">'+esc(pick.title)+'</a></h2><p>'+esc(pick.summary)+'</p>'+
    '<small>原文发布于 '+original(pick)+'</small><a class="readlink" href="'+link+'">阅读原文 ↗</a></section>':
    '<p>这一天还没有可选的作品。 <a href="/archive/">浏览归档 ↗</a></p>';
  const past=posts.filter(p=>p.kind==='daily'&&p!==pick).map(p=>'<a class="line" href="/article/'+p.id+'/"><time>'+esc(p.issue||original(p))+'</time>'+esc(p.title)+'</a>').join('');
  return html.replace('<input type="date" aria-label="翻阅日期" name="date" required>',()=>'<input type="date" aria-label="翻阅日期" name="date" max="'+today+'" value="'+day+'" required>')
    .replace('<time class="issue-day"></time>',()=>'<time class="issue-day" datetime="'+day+'">'+day.replaceAll('-','.')+'</time>')
    .replace(/<div class="flow">\s*(?:<p>暂无[^<]*<\/p>)?/,()=>'<div class="flow edition-pick">'+card+(past?'<details><summary>往期选刊</summary>'+past+'</details>':''));
}
function stream(html,posts,kind){

  function day(p){return date(p).replaceAll('.','-')}
  const index={},labels=new Set();
  const rows=posts.map(p=>{
    p.tags.forEach(t=>labels.add(t));
    index[p.id]={title:p.title,summary:p.summary,body:(p.body||'').replace(/<[^>]+>/g,' '),labels:p.tags,kind,category:p.category,day:day(p)};
    const href='/article/'+p.id+'/';
    const heading=p.autoTitle?'':'<h2><a href="'+href+'">'+esc(p.title)+'</a></h2>';
    return '<section class="tile" data-entry="'+p.id+'">'+cover(p,'')+'<time>'+day(p)+'</time>'+heading+
      (kind==='moment'?'<div class="prose">'+p.body+'</div>':'<p>'+esc(p.summary)+'</p>')+tags(p)+
      '<a class="readlink" href="'+href+'">'+(kind==='moment'?'评论与点赞':'阅读全文')+'</a></section>';
  }).join('');
  const links=[...labels].map(t=>'<a href="?tag='+encodeURIComponent(t)+'">#'+esc(t)+'</a>').join('');
  return html.replace(/(<script id="search-index" type="application\/json">)([\s\S]*?)(<\/script>)/,
    (_,open,old,end)=>open+JSON.stringify({...JSON.parse(old),...index}).replaceAll('<','\\u003c')+end)
    .replace(/(<div class="(?:flow|masonry)">)\s*(?:<p>暂无[^<]*<\/p>)?/,(_,start)=>start+rows)
    .replace('</form>',end=>end+(links?'<div class="actions taglist">'+links+'</div>':''));
}
function directory(html,items){
  const rows=items.map(p=>'<section class="tile" data-group="'+esc(p.tags.join(' '))+'">'+cover(p,'')+
    '<small>'+esc(p.tags.join(' · '))+'</small><h2><a href="'+esc(p.link)+'" target="_blank" rel="noopener noreferrer">'+esc(p.title)+' ↗</a></h2><p>'+esc(p.summary)+'</p></section>').join('');
  return html.replace(/<div class="tiles">(?:<p>暂时没有匹配的[^<]*<\/p>)?/,()=>'<div class="tiles">'+rows);
}
function lab(html,posts,wanted){
  const now=new Date(Date.now()+28800000).toISOString().slice(0,7);
  const monthOf=p=>date(p).slice(0,7).replace('.','-');
  const months=[...new Set([now,...posts.map(monthOf)])].sort().reverse();
  const month=months.includes(wanted)?wanted:now;
  const links=months.map(m=>'<a href="/lab/'+m+'/"'+(month===m?' aria-current="true"':'')+'>'+m+'</a>').join('');
  const rows=posts.filter(p=>monthOf(p)===month).map(p=>'<a href="/article/'+p.id+'/" class="'+p.category+'" data-words="'+p.signature.words+'" data-seed="'+p.signature.seed+'" data-motif="'+p.signature.motif+'"><i></i><time>'+date(p).slice(5)+'</time><strong>'+esc(p.title)+'</strong></a>').join('');
  return html.replace(/<div class="actions taglist">.*?<\/div>/,()=>'<div class="actions taglist">'+links+'</div>')
    .replace(/\d{4}-\d\d 的留言簿/,month+' 的留言簿').replace(/data-topic="lab-[\d-]+"/,'data-topic="lab-'+month+'"')
    .replace(/<div id="memory" class="stars">[\s\S]*?<\/div>/,()=>'<div id="memory" class="stars">'+(rows||'<p>本月还没有发布内容。</p>')+'</div>');
}
function moments(html,posts){
  const notes=posts.filter(p=>p.kind==='moment'),p=notes[0];
  if(!p)return html;
  return html.replace(/<a (?:class="is-empty" )?href="\/read\/moment\/"><strong>(\d+)<\/strong>/,(_,n)=>'<a href="/read/moment/"><strong>'+(Number(n)+notes.length)+'</strong>')
    .replace(/(<a href="\/read\/moment\/">动态 )(\d+)/,(_,prefix,n)=>prefix+(Number(n)+notes.length))
    .replace(/<a class="sheet" href="\/read\/moment\/">.*?<\/a>/,()=>'<a class="sheet" href="/article/'+p.id+'/">'+cover(p,'')+'<div class="sheet-copy"><div class="sheet-info">03 // 动态</div><h2>'+esc(p.title)+'</h2><div class="note-preview"><span class="note-ts">'+date(p)+'</span><p>'+esc(p.summary.slice(0,52))+'</p></div></div></a>');
}
function about(html,posts){
  // Keep exported entries (including chatter) alongside public D1 articles.
  const days=new Map();
  const result=html.replace(/<!--activity-->([\s\S]*?)<!--\/activity-->/,(_,local)=>{
    const entries=Array.from(local.matchAll(/<a [^>]*><time>([\d.]+)<\/time>.*?<\/a>/gs),
      ([row,day])=>({row,day}));
    for(const post of posts){
      const day=date(post);
      entries.push({day,row:'<a href="/article/'+post.id+'/" class="line"><time>'+day+'</time>'+kinds[post.kind]+'　'+esc(post.title)+'</a>'});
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
    .replace(/(<a href="\/archive\/\?kind=article">文章 )(\d+)/,(_,label,n)=>label+(Number(n)+posts.filter(p=>p.kind==='article').length));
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
  posts=posts.filter(p=>p.kind==='article');
  if(!posts.length)return html;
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
  if(!posts.some(p=>p.kind==='daily'))html=html.replace(/<option value="daily"[^>]*>往期选刊<\/option>/,'');
  if(!posts.length)return html;
  const extra={},counts=new Map();
  const rows=posts.map((p,i)=>{
    for(const tag of p.tags)counts.set(tag,(counts.get(tag)||0)+1);
    extra[p.id]={title:p.title,kind:p.kind,category:p.category,year:date(p).slice(0,4),summary:p.summary,
      labels:p.tags,cover:p.cover,day:'',body:(p.body||'').replace(/<[^>]+>/g,' ')};
    return `<a href="/article/${p.id}/" data-entry="${p.id}" class="line"><span class="arch-idx">${serial(i)}</span>
      <time>${date(p)}</time> <small>${kinds[p.kind]}</small> <strong>${esc(p.title)}</strong>${tags(p)}</a>`;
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
  const section=/^\/(?:read\/(chatter|daily|moment)|explore\/(projects|friends))\/$/.exec(url.pathname);
  const feed=section?.[1];
  const daily=feed==='daily',moment=feed==='moment'||feed==='chatter';
  if(url.pathname==='/archive/'&&url.searchParams.get('kind')==='chatter'){
    const target=new URL(url);target.searchParams.set('kind','moment');
    return Response.redirect(target.href,302);
  }
  const memory=/^\/lab\/(?:(\d{4}-\d\d)\/)?$/.exec(url.pathname);
  const wall=url.pathname==='/explore/photowall/';
  const isAbout=url.pathname==='/about/';
  const isArchive=url.pathname==='/archive/';
  try{
    const [file,posts,pictures]=await Promise.all([
      env.ASSETS.fetch(new Request(url.origin+(memory?'/lab/':moment?'/read/moment/':url.pathname),{method:request.method})),
      wall?[]:livePosts(env.DB,null,memory?'lab':moment||isArchive&&!!url.searchParams.get('q'),moment?['chatter','moment']:daily?['daily','article']:section?.[2]),
      isArchive||section||memory?[]:photos(env.DB,wall?'all':'summary')
    ]);
    if((!memory&&!daily&&!isAbout&&!posts.length&&!pictures.length)||!file.ok||request.method==='HEAD')return file;
    const html=await file.text();
    if(wall)return response(photoWall(html,pictures));
    if(daily)return response(edition(html,posts,url));
    if(moment)return response(posts.length?stream(html,posts,'moment'):html);
    if(section){
      const items=posts.filter(p=>p.kind===(section[1]||section[2]));
      if(!items.length)return response(html);
      return response(directory(html,items));
    }
    const writing=posts.filter(p=>!p.link);
    if(memory)return response(lab(html,writing.filter(p=>p.inLab!==false),memory[1]));
    const page=moments(photoSummary(html,pictures[0]),writing);
    if(isAbout)return response(about(page,writing));
    if(isArchive)return response(archive(page,writing));
    return response(writing.length?home(page,writing):page);
  }catch(err){console.warn('Using static index fallback',err.name)}
  return env.ASSETS.fetch(request);
}

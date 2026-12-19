import {preview} from './previews.mjs';
import {songPicks,publicProfile,editionArt,notesFor,editionChoice,photos,livePosts,onlineId} from './writer.mjs';
import shell from './shell.mjs';

const kinds={article:'文章',chatter:'动态',moment:'动态',daily:'每日选刊',projects:'项目',friends:'友链'};
const names={essay:'长文',book:'读书',life:'随笔',literature:'文学',thought:'哲思',cinema:'映像',people:'人物'};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=p=>new Date(Date.parse(p.published)+28800000).toISOString().slice(0,10).replaceAll('-','.');
const tags=p=>p.tags.map(t=>`<span class="tag-px">#${esc(t)}</span>`).join('');
const cover=(p,cls)=>p.cover?`<img class="${cls}" src="${esc(cls==='wide'?p.cover:preview(p.cover))}" alt="" loading="lazy" decoding="async" fetchpriority="low">`:'';
const serial=i=>String(i+1).padStart(3,'0');
function reader(p,origin=''){
  const moment=p.kind==='moment';
  const extra=(moment?'':(p.subtitle?'<p class="book-sub">'+esc(p.subtitle)+'</p>':'')+
    '<div class="record-id">DF-'+String(p.id-1000000000000).padStart(4,'0')+'　 /　 '+(p.signature?.words||0)+' 字</div>'+
    (p.series?'<a class="tag-px" href="/?series='+encodeURIComponent(p.series)+'#articles">专题 · '+esc(p.series)+'</a>':''))+
    p.tags.map(t=>`<a class="tag-px" href="/?tag=${encodeURIComponent(t)}#articles">#${esc(t)}</a>`).join('')+cover(p,'wide');
  const desc=esc(p.summary||p.title);
  const rawImg=p.cover||'/static/icon-512.png';
  const img=esc(/^https?:\/\//i.test(rawImg)?rawImg:origin+rawImg);
  const card=p.cover?'summary_large_image':'summary';
  const values={EXTRA:extra,BODY:p.body,TITLE:esc(p.title),CATEGORY:p.kind==='article'?names[p.category]:kinds[p.kind],DATE:date(p),
    ID:p.id,CLASS:p.category,MINUTES:p.minutes,SUMMARY:desc};
  const template=moment?shell.replace('<h1>@@TITLE@@</h1>','').replace('文章 · @@CATEGORY@@','动态'):shell;
  let html=template.replace(/@@([A-Z]+)@@/g,(_,k)=>values[k]??'');
  html=html
    .replace(/(<meta property="og:image" content=")[^"]*(")/,`$1${img}$2`)
    .replace(/(<meta name="twitter:card" content=")[^"]*(")/,`$1${card}$2`);
  if(origin){
    html=html.replace('</head>',`<meta property="og:url" content="${esc(origin+'/article/'+p.id+'/')}"></head>`);
  }
  return html;
}
function photoWall(html,items){
  const groups=new Map();
  const tiles=items.map(({url,title,album,description,taken,place,camera,download,card})=>{
    if(album)groups.set(album,(groups.get(album)||0)+1);
    return '<section class="tile" data-group="'+esc(album)+'"><img src="'+esc(card||preview(url))+'" data-original="'+esc(url)+'" decoding="async" loading="lazy" alt="'+esc(title)+'" data-photo tabindex="0" role="button">'+
      '<small data-taken="'+esc(taken||'')+'">'+esc([album,taken,place,camera].filter(Boolean).join(' · '))+'</small>'+(download?'<a download href="'+esc(url)+'">下载原图 ↓</a>':'')+'<h2>'+esc(title)+'</h2><p>'+esc(description)+'</p></section>';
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
    .replace(/<a class="sheet sample-wall"[^>]*>.*?<\/a>/,()=>'<a class="sheet" href="/explore/photowall/"><img src="'+esc(latest.card||preview(latest.url))+'" loading="lazy" decoding="async" fetchpriority="low" alt=""><div class="sheet-copy"><div class="sheet-info">02 // 照片墙</div><h2>'+esc(latest.title)+'</h2></div></a>');
}
async function edition(html,posts,url,db){
  const today=new Date(Date.now()+28800000).toISOString().slice(0,10);
  const q=url.searchParams.get('date')||today;
  const day=/^\d{4}-\d{2}-\d{2}$/.test(q)&&Number.isFinite(Date.parse(q))&&new Date(q).toISOString().startsWith(q)&&q<=today?q:today;
  const original=p=>date(p).replaceAll('.','-');
  const {pick,manual:chosen}=await editionChoice(db,posts,day);
  const link=pick?'/article/'+pick.id+'/':'';
  const note=chosen?await notesFor(db,day):'';
  const art=chosen?await editionArt(db,day):'';
  const card=pick?'<section class="tile">'+cover(art?{cover:art}:pick,'')+'<time>'+ (chosen?'作者选荐':'每日重读')+'　/　'+(pick.kind==='daily'?'往期选刊':names[pick.category])+'</time>'+
    '<h2><a href="'+link+'">'+esc(pick.title)+'</a></h2><p>'+esc(pick.summary)+'</p>'+
    (note?'<blockquote>编者按　'+esc(note)+'</blockquote>':'')+'<small>原文发布于 '+original(pick)+'</small><a class="readlink" href="'+link+'">阅读原文 ↗</a></section>':
    '<p>这一天还没有可选的作品。 <a href="/#articles">浏览文章 ↗</a></p>';
  const past=posts.filter(p=>p.kind==='daily'&&p!==pick).map(p=>'<a class="line" href="/article/'+p.id+'/"><time>'+esc(p.issue||original(p))+'</time>'+esc(p.title)+'</a>').join('');
  return html.replace('<input type="date" aria-label="翻阅日期" name="date" required>',()=>'<input type="date" aria-label="翻阅日期" name="date" max="'+today+'" value="'+day+'" required>')
    .replace('<time class="issue-day"></time>',()=>'<time class="issue-day" datetime="'+day+'">'+day.replaceAll('-','.')+'</time>')
    .replace(/<div class="flow">\s*(?:<p>暂无[^<]*<\/p>)?/,()=>'<div class="flow edition-pick">'+card+(past?'<details><summary>往期选刊</summary>'+past+'</details>':''));
}
function stream(html,posts,kind){

  function day(p){return date(p).replaceAll('.','-')}
  const index={},labels=new Set();
  const rows=[...posts].sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)).map(p=>{
    p.tags.forEach(t=>labels.add(t));
    index[p.id]={title:p.title,summary:p.summary,body:(p.body||'').replace(/<[^>]+>/g,' '),labels:p.tags,kind,category:p.category,day:day(p)};
    const href='/article/'+p.id+'/';
    const heading=kind==='moment'||p.autoTitle?'':'<h2><a href="'+href+'">'+esc(p.title)+'</a></h2>';
    return '<section class="tile" data-entry="'+p.id+'">'+cover(p,'')+'<time>'+day(p)+'</time>'+heading+(kind!=='moment'&&p.mood?'<small>'+esc(p.mood)+'</small>':'')+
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
    '<small>'+esc(p.tags.join(' · '))+'</small><h2><a href="'+esc(p.link)+'" target="_blank" rel="noopener noreferrer">'+esc(p.title)+' ↗</a></h2><small>'+esc([p.stage,p.subtitle,date(p)].filter(Boolean).join(' · '))+'</small><p>'+esc(p.summary)+'</p></section>').join('');
  return html.replace(/<div class="tiles">(?:<p>暂时没有匹配的[^<]*<\/p>)?/,()=>'<div class="tiles">'+rows);
}
function lab(html,posts,wanted){
  const now=new Date(Date.now()+28800000).toISOString().slice(0,7);
  const monthOf=p=>date(p).slice(0,7).replace('.','-');
  const months=[...new Set([now,...posts.map(monthOf)])].sort().reverse();
  const month=months.includes(wanted)?wanted:now;
  const links=months.map(m=>'<a href="/lab/'+m+'/"'+(month===m?' aria-current="true"':'')+'>'+m+'</a>').join('');
  const rows=posts.filter(p=>!wanted||monthOf(p)===month).map(p=>'<a href="/article/'+p.id+'/" class="'+p.category+'" data-day="'+date(p)+'" data-labels="'+esc(JSON.stringify(p.tags))+'" data-words="'+p.signature.words+'" data-seed="'+p.signature.seed+'" data-motif="'+p.signature.motif+'"><i></i><time>'+date(p).slice(5)+'</time><strong>'+esc(p.title)+'</strong></a>').join('');
  return html.replace(/<div class="actions taglist">.*?<\/div>/,()=>'<div class="actions taglist">'+links+'</div>')
    .replace(/\d{4}-\d\d 的留言簿/,month+' 的留言簿').replace(/data-topic="lab-[\d-]+"/,'data-topic="lab-'+month+'"')
    .replace(/<div id="memory" class="stars">[\s\S]*?<\/div>/,()=>'<div id="memory" class="stars">'+(rows||'<p>本月还没有发布内容。</p>')+'</div>');
}
function moments(html,posts){
  const notes=posts.filter(p=>p.kind==='moment'),p=notes.find(p=>p.pin)||notes[0];
  if(!p)return html;
  return html.replace(/<a (?:class="is-empty" )?href="\/read\/moment\/"><strong>(\d+)<\/strong>/,(_,n)=>'<a href="/read/moment/"><strong>'+(Number(n)+notes.length)+'</strong>')
    .replace(/(<a href="\/read\/moment\/">动态 )(\d+)/,(_,prefix,n)=>prefix+(Number(n)+notes.length))
    .replace(/<a class="sheet" href="\/read\/moment\/">.*?<\/a>/,()=>'<a class="sheet" href="/article/'+p.id+'/">'+cover(p,'')+'<div class="sheet-copy"><div class="sheet-info">03 // 动态</div>'+tags(p)+'<div class="note-preview"><span class="note-ts">'+date(p)+'</span><p>'+esc(p.summary.slice(0,52))+'</p></div></div></a>');
}
function home(html,writing,url){
  const posts=writing.filter(p=>p.kind==='article');
  const params=url.searchParams;
  const query=params.get('q')?.trim().toLowerCase(), tag=params.get('tag'), day=params.get('date');
  const series=params.get('series');
  const results=query||tag||day||series?writing.filter(p=>
    (!series||p.series===series)&&
    (!tag||p.tags.includes(tag))&&(!day||date(p)===day.replaceAll('-','.'))&&
    (!query||[p.title,p.subtitle,p.series,p.summary,...p.tags,(p.body||'').replace(/<[^>]+>/g,' ')].some(t=>t?.toLowerCase().includes(query)))):posts;
  if(series)results.sort((a,b)=>Number(a.position||0)-Number(b.position||0));
  const first=posts[0];
  const feature=first&&`<section class="deck feature" aria-label="最新文章"><a class="sheet" href="/article/${first.id}/">
    ${cover(first,'')}<div class="sheet-copy"><div class="sheet-info"><span>01 // 最新文章</span>
    <time>${date(first)}</time></div><h2>${esc(first.title)}</h2><p>${esc(first.summary.slice(0,58))}</p></div></a></section>`;
  const rows=results.map((p,i)=>`<a class="row ${p.category}" href="/article/${p.id}/">
    <div class="meta"><span class="row-idx">${serial(i)}</span><span class="cat">${p.kind==='article'?names[p.category]:kinds[p.kind]}</span>
    <time>${date(p)}</time><span class="read-dur">${p.minutes} MIN</span></div>
    <div>${cover(p,'thumb')}<h3>${esc(p.title)}</h3>${tags(p)}</div>
    <svg class="arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`).join('');
  return html.replace(/<a (?:class="is-empty" )?href="\/#articles"[^>]*><strong>(\d+)<\/strong>/,
      (_,n)=>`<a href="/#articles"><strong>${Number(n)+posts.length}</strong>`)
    .replace(/<span class="px-meta standby-chip">[^<]*<\/span>/,'')
    .replace(/<!--feature-->[\s\S]*?<!--\/feature-->/,match=>feature||match)
    .replace(/<!--online-rows-->(?:<p class="empty">.*?<\/p>)?/,match=>rows||match);
}
export async function onlinePage(request,env,url){
  // Resolve in parallel with content. Never serialize drafts or admin-only fields.
  const profile=request.method==='GET'&&(url.pathname==='/'||!request.headers.has('X-Page-Fragment'))&&url.pathname!=='/archive/'
    ?publicProfile(env.DB).catch(()=>null):null;
  const response=async(html,status=200)=>{
    const site=status===200?await profile:null;
    if(site){
      const data=JSON.stringify(site).replace(/</g,'\\u003c');
      html=html.replace('</head>',()=>'<script type="application/json" id="public-profile">'+data+'</script></head>');
    }
    return new Response(request.method==='HEAD'?null:html,{status,
    headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  };
  if(url.pathname==='/explore/diary/'){
    const file=await env.ASSETS.fetch(new Request(url.origin+url.pathname));
    return file.ok?response(await file.text()):file;
  }
  if(url.pathname==='/explore/listening/'){
    const [file,items]=await Promise.all([env.ASSETS.fetch(new Request(url.origin+url.pathname)),songPicks(env.DB)]);
    if(!file.ok)return file;
    const html=await file.text();
    if(!items.length)return response(html);
    const rows=items.map((p,i)=>{
      return '<section class="listen-song" id="track-'+p.id+'"><div class="listen-number">'+(p.pinned?'★ ':'')+serial(i+1)+'</div>'+
        '<div class="listen-copy"><h2>'+esc(p.title)+'</h2><div class="listen-artist">'+esc(p.artist)+'</div>'+
        (p.note?'<p>'+esc(p.note)+'</p>':'')+'</div>'+
        '<button type="button" class="listen-play" data-track="'+p.id+'" data-version="'+p.version+'" data-src="'+esc(p.link)+'" aria-label="播放 '+esc(p.title)+'" aria-pressed="false">▶ 播放</button></section>';
    }).join('');
    return response(html.replace(/<p class="listen-empty">[^<]*<\/p>/,()=>rows));
  }
  if(url.pathname.startsWith('/article/')){
    const match=/^\/article\/([1-9]\d{12})\/?$/.exec(url.pathname);
    if(!match||!onlineId(Number(match[1])))return env.ASSETS.fetch(request);
    const [post]=await livePosts(env.DB,Number(match[1]),true);
    return post?response(reader(post,url.origin)):response('<meta charset="utf-8"><p>文章未公开或已移除。</p><a href="/#articles">返回文章列表</a>',404);
  }
  const section=/^\/(?:read\/(chatter|daily|moment)|explore\/(projects|friends))\/$/.exec(url.pathname);
  const feed=section?.[1];
  const daily=feed==='daily',moment=feed==='moment'||feed==='chatter';
  if(url.pathname==='/archive/'){
    const target=new URL(url),kind=target.searchParams.get('kind');
    const filtered=['q','tag','date'].some(key=>target.searchParams.get(key));
    target.pathname=!filtered&&['moment','chatter'].includes(kind)?'/read/moment/':
      !filtered&&kind==='daily'?'/read/daily/':'/';
    for(const key of ['kind','view','sort'])target.searchParams.delete(key);
    if(target.pathname==='/')target.hash='articles';
    return Response.redirect(target.href,302);
  }
  const memory=/^\/lab\/(?:(\d{4}-\d\d)\/)?$/.exec(url.pathname);
  const wall=url.pathname==='/explore/photowall/';
  try{
    const [file,posts,pictures]=await Promise.all([
      env.ASSETS.fetch(new Request(url.origin+(memory?'/lab/':moment?'/read/moment/':url.pathname),{method:request.method})),
      wall?[]:livePosts(env.DB,null,memory?'lab':moment||url.pathname==='/'&&!!url.searchParams.get('q'),moment?['chatter','moment']:daily?['daily','article']:section?.[2]),
      section||memory?[]:photos(env.DB,wall?'all':'summary')
    ]);
    if((!memory&&!daily&&!posts.length&&!pictures.length)||!file.ok||request.method==='HEAD')return file;
    const html=await file.text();
    if(wall)return response(photoWall(html,pictures));
    if(daily)return response(await edition(html,posts,url,env.DB));
    if(moment)return response(posts.length?stream(html,posts,'moment'):html);
    if(section){
      const items=posts.filter(p=>p.kind===(section[1]||section[2]));
      if(!items.length)return response(html);
      return response(directory(html,items));
    }
    const writing=posts.filter(p=>!p.link);
    if(memory)return response(lab(html,writing.filter(p=>p.inLab!==false),memory[1]));
    let page=moments(photoSummary(html,pictures[0]),writing);
    if((await profile)?.layout?.modernHome){
      const publicIndex=posts.filter(p=>!p.link||(!url.search&&p.kind==='projects')).map(({id,title,kind,published,tags,category,series,position,subtitle,fragment,cover,summary,minutes,signature,related,changeNote,pin,link})=>({id,title,kind,published,tags,category,series,position,subtitle,fragment,cover:preview(cover),summary,minutes,words:signature?.words,related,changeNote,pin,link}));
      page=page.replace('</main>',()=>'<script type="application/json" id="folio-index">'+JSON.stringify(publicIndex).replaceAll('<','\\u003c')+'</script></main>');
    }
    return response(writing.length?home(page,writing,url):page);
  }catch(err){console.warn('Using static index fallback',err.name)}
  return env.ASSETS.fetch(request);
}

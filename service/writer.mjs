import MarkdownIt from './markdown.mjs';
import {variants,preview} from './previews.mjs';
import catalog from './catalog.mjs';
import {allowR2Write,allowR2Read,recordR2Object} from './quota.mjs';

// Online IDs have a separate range so future Django exports cannot overwrite them.
export const OFFSET = 1000000000000;
export const onlineId = n => Number.isSafeInteger(n) && n > OFFSET;
const md = new MarkdownIt({html:false, breaks:true, linkify:false});
const imagePath = /^\/api\/images\/([a-f0-9]{64}\.(?:png|jpg|gif|webp))$/;
const imageRule = md.renderer.rules.image;
md.renderer.rules.image = (tokens,i,...args) => {
  const src=tokens[i].attrGet('src')||'';
  if(!imagePath.test(src) && !/^https:\/\//i.test(src))return md.utils.escapeHtml(tokens[i].content);
  return imageRule(tokens,i,...args);
};
const schema = `CREATE TABLE IF NOT EXISTS online_posts (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 version INTEGER NOT NULL, updated TEXT NOT NULL, draft TEXT NOT NULL,
 published TEXT, live TEXT, html TEXT, live_version INTEGER
)`;
const categories = new Set(['essay','book','life','literature','thought','cinema','people']);
export const author = catalog.author || 'DDDF152';
const maxBytes=5*1024*1024;
const mime={png:'image/png',jpg:'image/jpeg',gif:'image/gif',webp:'image/webp'};
const error=(message,status=400)=>Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}});
const json=value=>Response.json(value,{headers:{'Cache-Control':'no-store'}});
const missing=()=>error('文章不存在。',404);
const conflict=()=>error('文章已有新版本或已被删除。请先复制未保存的文字，再重新打开文章。',409);

async function readPublished(db,query,...args){
  try{
    const stmt=db.prepare(query);
    return (await (args.length?stmt.bind(...args):stmt).all()).results;
  }
  catch(e){if(/no such table: (?:main\.)?online_posts/i.test(e.message))return [];throw e}
}
// Use only text rendered in the public article, never a pending draft.
function signature(html,title,tags){
  const text=html.replace(/<[^>]*>/g,' ').replace(/&(?:amp|lt|gt|quot|#\d+);/g,' ');
  const words=(text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\d]+|[\p{L}\p{N}]/gu)||[]).length;
  const patterns=[/海|潮|河|湖|雨|水|浪|舟|岛|岸/g,/夜|星|月|宇宙|天空|光|银河|太阳/g,/树|花|草|山|林|春|秋|雪|叶|风/g,/记忆|曾经|过去|时间|回忆|故乡|童年|梦|岁月/g,/存在|自由|意识|意义|真理|世界|生命|死亡|孤独|灵魂/g,/书|诗|读|作者|文学|小说|故事|文字/g];
  const scores=patterns.map(re=>new Set(text.match(re)).size+4*new Set((title+' '+tags.join(' ')).match(re)).size);
  let hash=2166136261;
  for(const c of text)hash=Math.imul(hash^c.codePointAt(0),16777619);
  return {words,motif:Math.max(...scores)?scores.indexOf(Math.max(...scores)):6,seed:hash>>>0};
}
export async function livePosts(db,id=null,full=false,kind=null){
  const columns=full==='lab'?",CASE WHEN json_extract(live,'$.signature') IS NULL THEN html END AS html":full?',html':'';
  const types=kind?(Array.isArray(kind)?kind:[kind]):[];
  const filter=types.length?"AND COALESCE(json_extract(live,'$.kind'),'article') IN ("+types.map(()=>'?').join(',')+") ":'';
  const sql='SELECT id,live,published'+columns+' FROM online_posts WHERE live IS NOT NULL '+
    (id!==null?'AND id=?':filter+'ORDER BY published DESC,id DESC');
  const rows=await readPublished(db,sql,...(id!==null?[id-OFFSET]:types));
  return rows.map(row=>{
    const p={kind:'article',...JSON.parse(row.live),id:row.id+OFFSET,author,published:row.published};
    if(p.kind==='chatter')p.kind='moment';
    if(p.kind==='moment'){
      // Browsers, feeds and the star map need an accessible link label.
      p.title=p.tags.map(t=>'#'+t).join(' ')||'动态 · '+new Date(Date.parse(row.published)+28800000).toISOString().slice(0,10);
      p.subtitle='';
      p.autoTitle=true;
    }
    if(full==='lab')p.signature??=signature(row.html||'',p.title,p.tags);
    else if(full)p.body=row.html;
    return p;
  });
}
export async function labMonth(db,topic){
  if(!/^lab-20\d\d-(0[1-9]|1[0-2])$/.test(topic))return false;
  const month=topic.slice(4);
  if(month===new Date(Date.now()+28800000).toISOString().slice(0,7))return true;
  const rows=await readPublished(db,"SELECT 1 FROM online_posts WHERE live IS NOT NULL AND COALESCE(json_extract(live,'$.inLab'),1)=1 AND strftime('%Y-%m',published,'+8 hours')=? LIMIT 1",month);
  return rows.length>0;
}
const editionTable='CREATE TABLE IF NOT EXISTS edition_picks (day TEXT PRIMARY KEY,post_id INTEGER)';
const publishedDay=p=>new Date(Date.parse(p.published)+28800000).toISOString().slice(0,10);
export async function editionChoice(db,posts,day){
  let entry;
  try{entry=await db.prepare('SELECT post_id FROM edition_picks WHERE day=?').bind(day).first()}
  catch(e){if(!/no such table: (?:main\.)?edition_picks/i.test(e.message))throw e}
  // A null override explicitly cancels any old date embedded in the article.
  const chosen=entry?posts.find(p=>p.kind==='article'&&p.id===entry.post_id):
    posts.find(p=>p.issue===day||p.kind==='daily'&&!p.issue&&publishedDay(p)===day);
  const eligible=posts.filter(p=>p.kind==='article'&&publishedDay(p)<=day).reverse();
  const pick=chosen||(eligible.length?eligible[Math.floor(Date.parse(day)/86400000)%eligible.length]:null);
  return {pick,manual:!!chosen};
}
export async function editionStudio(env,url,post,data){
  const db=env.DB,day=post?data.day:url.searchParams.get('date');
  if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||
    !new Date(day).toISOString().startsWith(day))return error('请填写有效的选刊日期。');
  if(post){
    const {id,action}=data;
    if(action!=='auto'&&(action!=='pick'||!Number.isSafeInteger(id)||!onlineId(id)))return error('请选择已发布的文章。');
    if(data.note!==undefined&&(typeof data.note!=='string'||data.note.length>600))return error('编者按最多 600 字。');
    if(data.art){
      if(typeof data.art!=='string'||!imagePath.test(data.art))return error('请检查选刊封面。');
      const gate=await allowR2Read(env,1);
      if(!gate.allowed)return error(gate.error,503);
      if(!await env.IMAGES.head('writing/'+imagePath.exec(data.art)[1]))return error('请重新上传选刊封面。');
    }
    await db.prepare(editionTable).run();
    if(action==='auto'){
      await db.prepare('INSERT INTO edition_picks(day,post_id) VALUES(?,NULL) ON CONFLICT(day) DO UPDATE SET post_id=NULL').bind(day).run();
    }else{
      const result=await db.prepare("INSERT INTO edition_picks(day,post_id) SELECT ?,? FROM online_posts WHERE id=? AND live IS NOT NULL AND COALESCE(json_extract(live,'$.kind'),'article')='article' ON CONFLICT(day) DO UPDATE SET post_id=excluded.post_id")
        .bind(day,id,id-OFFSET).run();
      if(!result.meta.changes)return error('文章已撤回或不可用，请刷新列表。',409);
    }
    await db.prepare('CREATE TABLE IF NOT EXISTS edition_art(day TEXT PRIMARY KEY,path TEXT)').run();
    await db.prepare('INSERT OR REPLACE INTO edition_art VALUES(?,?)').bind(day,action==='auto'?'':data.art||'').run();
    await db.prepare('CREATE TABLE IF NOT EXISTS edition_notes(day TEXT PRIMARY KEY,note TEXT)').run();
    await db.prepare('INSERT OR REPLACE INTO edition_notes VALUES(?,?)').bind(day,action==='auto'?'':data.note||'').run();
  }
  const posts=await livePosts(db,null,false,['article','daily']);
  const {pick,manual}=await editionChoice(db,posts,day);
  const compact=p=>({id:p.id,title:p.title,category:p.category,day:publishedDay(p)});
  return json({day,manual,art:await editionArt(db,day),note:await notesFor(db,day),pick:pick?compact(pick):null,items:posts.filter(p=>p.kind==='article').map(compact)});
}
export async function hasLive(db,id){
  return onlineId(id) && (await readPublished(db,'SELECT id FROM online_posts WHERE id=? AND live IS NOT NULL',id-OFFSET)).length===1;
}
export async function combinedArticles(env,id,staticArticles){
  if(onlineId(id)){
    const items=await livePosts(env.DB,id,true);
    return items.length?json({items}):missing();
  }
  const base=await staticArticles(env,id);
  if(id!==null)return base;
  const posts=(await livePosts(env.DB)).filter(p=>!p.link);
  if(!posts.length)return base;
  const other=base.ok?(await base.json()).items:[];
  return json({items:[...posts,...other].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published))});
}
export async function photos(db,mode='all',path=''){
  const query=mode==='exists'?'SELECT 1 FROM wall_photos WHERE url=?':
    mode==='summary'?'SELECT url,title,(SELECT COUNT(*) FROM wall_photos) AS total FROM wall_photos ORDER BY id DESC LIMIT 1':
    'SELECT * FROM wall_photos ORDER BY id DESC';
  try{
    const join=mode==='exists'?'SELECT 1 FROM wall_photos w LEFT JOIN wall_cards c ON w.url=c.original WHERE w.url=? OR c.card=? LIMIT 1':
      mode==='summary'?'SELECT w.url,w.title,c.card,(SELECT COUNT(*) FROM wall_photos) AS total FROM wall_photos w LEFT JOIN wall_cards c ON w.url=c.original ORDER BY w.id DESC LIMIT 1':
      'SELECT w.*,c.card FROM wall_photos w LEFT JOIN wall_cards c ON w.url=c.original ORDER BY w.id DESC';
    async function lookup(sql){
      const stmt=db.prepare(sql);
      return (await (mode==='exists'?(sql===join?stmt.bind(path,path):stmt.bind(path)):stmt).all()).results;
    }
    let rows;
    try{rows=await lookup(join)}catch(e){
      if(!/no such table: (?:main\.)?wall_cards/i.test(e.message))throw e;
      rows=await lookup(query);
    }
    if(mode!=='all')return rows;
    const details=new Map((await optional(db,'SELECT * FROM photo_info')).map(x=>[x.path,x]));
    return rows.map(p=>({...p,...details.get(p.url)}));
  }catch(e){if(/no such table: (?:main\.)?wall_photos/i.test(e.message))return [];throw e}
}
export async function photoStudio(env,post,data){
  const db=env.DB;
  if(!post)return json({items:await photos(db)});
  if(data.action==='remove'&&Number.isSafeInteger(data.id)){
    await db.prepare('DELETE FROM wall_photos WHERE id=?').bind(data.id).run();
    return json({ok:true});
  }
  const meta=['taken','place','camera'].map(k=>typeof data[k]==='string'?data[k].slice(0,70):'');
  const {url,title,album='',description=''}=data;
  const file=typeof url==='string'&&imagePath.exec(url);
  if(data.action!=='publish'||!file||typeof title!=='string'||!title.trim()||title.length>100||
     typeof album!=='string'||album.length>40||typeof description!=='string'||description.length>300)
    return error('请检查照片、标题和分组。');
  const gate=await allowR2Read(env,1);
  if(!gate.allowed)return error(gate.error,503);
  if(!await env.IMAGES.head('writing/'+file[1]))return error('图片不存在，请重新上传。');
  await db.prepare('CREATE TABLE IF NOT EXISTS wall_photos (id INTEGER PRIMARY KEY AUTOINCREMENT,url TEXT UNIQUE NOT NULL,title TEXT NOT NULL,album TEXT NOT NULL,description TEXT NOT NULL)').run();
  await db.prepare('INSERT INTO wall_photos(url,title,album,description) VALUES(?,?,?,?) ON CONFLICT(url) DO UPDATE SET title=excluded.title,album=excluded.album,description=excluded.description')
    .bind(url,title.trim(),album.trim(),description.trim()).run();
  if(typeof data.card==='string'&&imagePath.test(data.card)&&data.card.endsWith('.webp')&&data.card!==url){
    const cardGate=await allowR2Read(env,1);
    if(cardGate.allowed && await env.IMAGES.head('writing/'+data.card.slice(12))){
      await db.prepare('CREATE TABLE IF NOT EXISTS wall_cards(original TEXT PRIMARY KEY,card TEXT NOT NULL)').run();
      await db.prepare('INSERT OR REPLACE INTO wall_cards VALUES(?,?)').bind(url,data.card).run();
    }
  }
  if(meta.some(Boolean)||data.download!==undefined){
    await db.prepare('CREATE TABLE IF NOT EXISTS photo_info(path TEXT PRIMARY KEY,taken TEXT,place TEXT,camera TEXT,download INTEGER)').run();
    await db.prepare('INSERT OR REPLACE INTO photo_info VALUES(?,?,?,?,?)').bind(url,...meta,data.download?1:0).run();
  }
  return json({ok:true});
}
export async function uploadImage(req,env){
  if(!req.body||Number(req.headers.get('Content-Length'))>maxBytes)return error('请上传 5 MB 以内的图片。',413);
  const reader=req.body.getReader(),chunks=[];
  let length=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    length+=value.byteLength;
    if(length>maxBytes){await reader.cancel();return error('请上传 5 MB 以内的图片。',413)}
    chunks.push(value);
  }
  if(length<12)return error('图片未完整上传。');
  const bytes=new Uint8Array(length);
  let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  const starts=(...sig)=>sig.every((b,i)=>bytes[i]===b);
  const ext=starts(137,80,78,71,13,10,26,10)?'png':starts(255,216,255)?'jpg':
    starts(71,73,70,56)&&(bytes[4]===55||bytes[4]===57)&&bytes[5]===97?'gif':
    starts(82,73,70,70)&&[87,69,66,80].every((b,i)=>bytes[i+8]===b)?'webp':'';
  if(!ext||mime[ext]!==req.headers.get('Content-Type'))return error('支持 JPG、PNG、GIF 或 WebP 图片。',415);
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  const key=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')+'.'+ext;
  const r2Key='writing/'+key;
  const gate=await allowR2Write(env,bytes.byteLength,r2Key);
  if(!gate.allowed)return error(gate.error,gate.status||503);
  await env.IMAGES.put(r2Key,bytes,{httpMetadata:{contentType:mime[ext]}});
  await recordR2Object(env.DB,r2Key,bytes.byteLength);
  return json({url:'/api/images/'+key});
}
export async function uploadedImage(request,env,path,admin=false){
  const key=imagePath.exec(path)?.[1];
  if(!key)return missing();
  if(!admin){
    const rows=await readPublished(env.DB,`SELECT id FROM online_posts WHERE live IS NOT NULL AND
      (instr(html,?)>0 OR json_extract(live,'$.cover')=?) LIMIT 1`,'src="'+path+'"',path);
    if(!rows.length&&!(await photos(env.DB,"exists",path)).length&&!(await siteImages(env.DB)).includes(path)&&
      !(await optional(env.DB,"SELECT 1 FROM edition_art a JOIN edition_picks p ON a.day=p.day JOIN online_posts o ON p.post_id=o.id+1000000000000 WHERE a.path=? AND a.day<=? AND o.live IS NOT NULL LIMIT 1",path,new Date(Date.now()+28800000).toISOString().slice(0,10))).length)return missing();
  }
  // Revalidate publication before letting a browser reuse a content-addressed image.
  const webp=!admin && new URL(request.url).searchParams.get('view')==='card1' && variants[path];
  const cache=admin?{'Cache-Control':'private, no-store'}:
    {'Cache-Control':'private, no-cache',ETag:'"'+key+(webp?'-card1':'')+'"'};
  if(!admin&&request.headers.get('If-None-Match')===cache.ETag)
    return new Response(null,{status:304,headers:cache});
  if(webp){
    const bytes=Uint8Array.from(atob(webp),c=>c.charCodeAt(0));
    return new Response(request.method==='HEAD'?null:bytes,{headers:{...cache,
      'Content-Type':'image/webp','Content-Length':String(bytes.length),'X-Content-Type-Options':'nosniff'}});
  }
  const readGate=await allowR2Read(env,1);
  if(!readGate.allowed)return error(readGate.error,503);
  const obj=await env.IMAGES.get('writing/'+key);
  if(!obj)return missing();
  return new Response(request.method==='HEAD'?null:obj.body,{headers:{
    'Content-Type':mime[key.split('.').pop()],'X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'; sandbox",...cache,
    'X-Image-Source':'R2','Content-Length':String(obj.size)}});
}
function fields(data){
  const {title='',body,category,summary='',tags='',cover=''}=data;
  if(![title,body,summary,tags,cover].every(v=>typeof v==='string')||!categories.has(category)||
      title.length>120||summary.length>180||tags.length>180||body.length>60000||
      (cover&&!imagePath.test(cover)))return null;
  const {kind='article',issue='',link=''}=data;
  if(!['article','chatter','moment','daily','friends','projects'].includes(kind))return null;
  const external=kind==='projects'||kind==='friends';
  if(external){
    if(typeof link!=='string'||link.length>2048||!/^https?:\/\//i.test(link)||!URL.canParse(link))return null;
  }
  if((kind==='daily'||kind==='article')&&(typeof issue!=='string'||issue&&(!/^\d{4}-\d\d-\d\d$/.test(issue)||!Number.isFinite(Date.parse(issue))||
    new Date(issue).toISOString().slice(0,10)!==issue)))return null;
  const extra={};
  for(const [k,n] of Object.entries({subtitle:120,series:60,fragment:350,mood:60,stage:60,related:240,changeNote:160,position:8})){
    const v=data[k]??'';
    if(typeof v!=='string'||v.length>n)return null;
    extra[k]=v.trim();
  }
  extra.pin=!!data.pin;
  extra.releaseAt='';
  return {...extra,title:title.trim(),body,category,summary:summary.trim(),tags,cover,kind,inLab:!external&&data.inLab!==false,
    issue:kind==='daily'||kind==='article'?issue:'',link:external?new URL(link).href:''};
}
function unpack(row){
  return {...JSON.parse(row.draft),id:row.id+OFFSET,version:row.version,published:row.published,
    liveVersion:row.live_version,modified:row.live_version!==row.version,updated:row.updated};
}
export async function studio(env,url,post,data){
  const db=env.DB;
  if(post && data.action==='preview'){
    if(typeof data.body!=='string'||data.body.length>60000)return error('正文最多 60000 字。');
    return json({html:renderText(data.body)});
  }
  // First authenticated visit upgrades existing installations without a manual migration.
  if((!post&&!url.searchParams.has('id'))||(post&&data.id===0))await db.prepare(schema).run();
  const id=post?data.id:Number(url.searchParams.get('id'));
  if(!post && !url.searchParams.has('id')){
    const rows=await db.prepare(`SELECT id,version,updated,published,live_version,
      json_extract(live,'$.title') publishedTitle,substr(json_extract(draft,'$.body'),1,160) excerpt,json_extract(draft,'$.releaseAt') releaseAt,json_extract(draft,'$.tags') tags,json_extract(draft,'$.series') series,json_extract(draft,'$.kind') kind,json_extract(draft,'$.category') category,json_extract(draft,'$.title') title FROM online_posts ORDER BY updated DESC,id DESC`).all();
    return json({items:rows.results.map(r=>({...r,id:r.id+OFFSET,modified:r.live_version!==r.version}))});
  }
  if(!post){
    if(!onlineId(id))return missing();
    const row=await db.prepare('SELECT * FROM online_posts WHERE id=?').bind(id-OFFSET).first();
    return row?json(unpack(row)):missing();
  }
  const {action,version}=data;
  if(id||action==='batch')await ensureVersions(db);
  if(action==='batch'){
    const op=data.op;
    if(!['withdraw','delete'].includes(op))return error('未知批量操作。');
    if(!Array.isArray(data.ids)||!data.ids.length||data.ids.length>100)return error('请选择 1 到 100 篇文章。');
    const rowIds=[...new Set(data.ids.filter(n=>onlineId(n)).map(n=>n-OFFSET))];
    if(!rowIds.length)return error('没有有效的文章编号。');
    const now=new Date().toISOString();
    let affected=0;
    for(const rid of rowIds){
      if(op==='delete'){
        const r=await db.prepare('DELETE FROM online_posts WHERE id=?').bind(rid).run();
        affected+=Number(r.meta?.changes||0);
      }else{
        const r=await db.prepare('UPDATE online_posts SET published=NULL, live=NULL, html=NULL, live_version=NULL, draft=json_remove(draft,\'$.releaseAt\'), updated=?, version=version+1 WHERE id=? AND live IS NOT NULL').bind(now,rid).run();
        affected+=Number(r.meta?.changes||0);
      }
    }
    return json({ok:true,op,affected});
  }
  if(!['schedule','draft','publish','withdraw','delete'].includes(action))return error('未知操作。');
  if(!Number.isSafeInteger(version)||!(onlineId(id)&&version>0||id===0&&version===0))return error('文章版本无效。');
  const now=new Date().toISOString();
  if(action==='delete'||action==='withdraw'){
    if(!id)return missing();
    if(action==='delete'){
      const result=await db.prepare('DELETE FROM online_posts WHERE id=? AND version=?').bind(id-OFFSET,version).run();
      return result.meta.changes?json({deleted:true}):conflict();
    }
    const row=await db.prepare(`UPDATE online_posts SET published=NULL, live=NULL, html=NULL, live_version=NULL,
      draft=json_remove(draft,'$.releaseAt'), updated=?, version=version+1 WHERE id=? AND version=? RETURNING *`).bind(now,id-OFFSET,version).first();
    return row?json(unpack(row)):conflict();
  }
  // Older editors omit metadata. Keep it intact when saving the same revision.
  if(id && !Object.hasOwn(data,'subtitle')){
    const prior=await db.prepare('SELECT draft FROM online_posts WHERE id=? AND version=?').bind(id-OFFSET,version).first();
    if(!prior)return conflict();
    const saved=JSON.parse(prior.draft);
    for(const k of ['subtitle','series','fragment','mood','stage','related','changeNote','position','pin']){
      if(!Object.hasOwn(data,k))data[k]=saved[k];
    }
    if(action==='draft' && saved.releaseAt)return error('定时稿件仍在等待发布，旧版编辑器无法修改定时计划。');
  }
  const draft=fields(data);
  if(!draft)return error('请检查标题、正文、日期和封面。项目及友链需填写完整的 http 或 https 地址。');
  const moment=['chatter','moment'].includes(draft.kind);
  if(moment){
    if(!draft.body.trim())return error('请填写动态正文或插入图片。');
    draft.title=draft.subtitle='';
  }
  if(!draft.title&&!draft.body.trim())return error('请填写标题或正文。');
  const publish=action==='publish';
  if(action==='schedule'){
    const t=Date.parse(data.releaseAt);
    if(!Number.isFinite(t)||t<=Date.now())return error('请选择将来的发布时间。');
    draft.releaseAt=new Date(t).toISOString();
  }
  if((publish||action==='schedule')&&((!moment&&!draft.title)||(!draft.body.trim()&&!draft.link)))return error('发布前请填写标题和正文。');
  if(publish&&draft.kind==='article'&&draft.issue){
    const used=await db.prepare("SELECT id FROM online_posts WHERE live IS NOT NULL AND id<>? AND json_extract(live,'$.issue')=? LIMIT 1").bind(id?id-OFFSET:0,draft.issue).first();
    if(used)return error('这一天已有选刊，请换一天或先清除原文的选刊日期。',409);
  }
  const text=JSON.stringify(draft);
  let live=null,html=null;
  if(publish){
    html=renderText(draft.body);
    if(new TextEncoder().encode(html).length>600000)return error('文章格式过于复杂，请拆成两篇。');
    const summary=draft.summary||draft.body.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/[#>*_`\s]+/g,' ').trim().slice(0,110);
    const tags=[...new Set(draft.tags.split(/[，,\s#]+/).filter(Boolean))];
    const {subtitle,series,fragment,mood,stage,related,changeNote,position,pin}=draft;
    live=JSON.stringify({subtitle,series,fragment,mood,stage,related,changeNote,position,pin,autoTitle:!!draft.autoTitle,signature:signature(html,draft.title,tags),kind:draft.kind,inLab:draft.inLab,issue:draft.issue,link:draft.link,title:draft.title,category:draft.category,summary,tags,cover:draft.cover,
      minutes:Math.max(1,Math.ceil(draft.body.length/400))});
  }
  let stmt;
  if(!id){
    stmt=db.prepare(`INSERT INTO online_posts (version,updated,draft,published,live,html,live_version)
      VALUES(1,?,?,?,?,?,?) RETURNING *`).bind(now,text,publish?now:null,live,html,publish?1:null);
  }else{
    const changes=publish?',published=COALESCE(published,?),live=?,html=?,live_version=version+1':'';
    stmt=db.prepare('UPDATE online_posts SET version=version+1,updated=?,draft=?'+changes+
      ' WHERE id=? AND version=? RETURNING *').bind(now,text,...(publish?[now,live,html]:[]),id-OFFSET,version);
  }
  const row=await stmt.first();
  return row?json(unpack(row)):conflict();
}

const slots=['icon','logo','avatar'];
async function readSite(db){
  let row;
  try{row=await db.prepare('SELECT version,config FROM site_profile WHERE id=1').first()}
  catch(e){if(!/no such table: (?:main\.)?site_profile/i.test(e.message))throw e}
  return row?{...JSON.parse(row.config),version:row.version}:
    {version:0,title:'DF_ARCHIVE',intro:'',signature:'',avatar:'',icon:'',logo:''};
}
export async function publicProfile(db){
  const {version,title,intro,signature,icon,avatar,logo,layout={}}=await readSite(db);
  return {version,title,intro,signature,layout:layout.modernHome?layout:{nav:layout.nav,labels:layout.labels},icon:preview(icon),avatar:preview(avatar),logo:preview(logo)};
}
async function siteImages(db){
  const site=await readSite(db);
  return [...slots.map(name=>site[name]),site.layout?.day,site.layout?.night,site.layout?.featureCover];
}
export async function siteSettings(env,post,data){
  const db=env.DB;
  if(!post)return json(await readSite(db));
  const config={},version=data?.version;
  if(!Number.isSafeInteger(version)||version<0)return error('请重新加载设置。');
  for(const [name,max] of Object.entries({title:32,intro:150,signature:80})){
    if(typeof data[name]!=='string'||data[name].length>max)return error('请检查文字长度。');
    config[name]=data[name].trim();
  }
  if(!config.title)return error('请填写网站名称。');
  for(const name of slots){
    const path=data[name];
    if(typeof path!=='string'||(path&&!imagePath.test(path)))return error('图片地址无效。');
    config[name]=path;
  }
  const previous=await readSite(db);
  if(previous.layout)config.layout=previous.layout;
  if(data.layout){
    const layout={};
    for(const [name,len] of Object.entries({status:14,signMode:18,signs:1200,modules:500,nav:400,mobile:500,feature:20,featureUntil:10,featureTitle:120,featureSubtitle:120,books:12000,collections:12000,limit:4,featureY:3,labels:300,compact:8})){
      const v=data.layout[name]??'';
      if(typeof v!=='string'||v.length>len)return error('请检查布局、书架或专题文字长度。');
      layout[name]=v.trim();
    }
    layout.modernHome=data.layout.modernHome===true;
    layout.showSummary=!!data.layout.showSummary;
    for(const k of ['day','night','featureCover']){
      const path=data.layout[k]||'';
      if(typeof path!=='string'||path&&!imagePath.test(path))return error('背景图片地址无效。');
      layout[k]=path;
    }
    config.layout=layout;
  }
  for(const path of new Set([...slots.map(k=>config[k]),config.layout?.day,config.layout?.night,config.layout?.featureCover].filter(Boolean))){
    const gate=await allowR2Read(env,1);
    if(!gate.allowed)return error(gate.error,503);
    if(!await env.IMAGES.head('writing/'+imagePath.exec(path)[1]))return error('图片不存在，请重新上传。');
  }
  if(!version)await db.prepare('CREATE TABLE IF NOT EXISTS site_profile(id INTEGER PRIMARY KEY,version INTEGER NOT NULL,config TEXT NOT NULL)').run();
  const value=JSON.stringify(config);
  const result=await (version?
    db.prepare('UPDATE site_profile SET config=?,version=version+1 WHERE id=1 AND version=?').bind(value,version):
    db.prepare('INSERT OR IGNORE INTO site_profile(id,version,config) VALUES(1,1,?)').bind(value)).run();
  if(!result.meta.changes)return error('设置已在别处更新，请重新加载后再编辑。',409);
  return json({...config,version:version+1});
}

function renderText(source){
  const notes=new Map();
  let fence='';
  const text=source.split('\n').map(line=>{
    const marker=line.match(/^ {0,3}(`{3,}|~{3,})/);
    if(marker){fence=fence&&marker[1].startsWith(fence)?'':fence||marker[1];return line}
    if(fence)return line;
    const match=line.match(/^\[\^([\w-]{1,32})\]:\s*(.+)$/);
    if(match){notes.set(match[1],match[2]);return ''}
    return line;
  }).join('\n');
  if(!notes.size)return md.render(source);
  const ids=[...notes.keys()];
  const body=md.render(text.replace(/\[\^([\w-]{1,32})\]/g,(token,id)=>notes.has(id)?'[〔'+(ids.indexOf(id)+1)+'〕](#fn-'+id+')':token));
  return body+'<section class="footnotes"><h3>注释与参考</h3><ol>'+ids.map(id=>'<li id="fn-'+id+'">'+md.renderInline(notes.get(id))+'</li>').join('')+'</ol></section>';
}
async function ensureVersions(db){
  await db.prepare('CREATE TABLE IF NOT EXISTS draft_versions(post INTEGER,version INTEGER,updated TEXT,draft TEXT,PRIMARY KEY(post,version))').run();
  await db.prepare(`CREATE TRIGGER IF NOT EXISTS save_revision BEFORE UPDATE ON online_posts BEGIN
    INSERT OR IGNORE INTO draft_versions VALUES(OLD.id,OLD.version,OLD.updated,OLD.draft);
    DELETE FROM draft_versions WHERE post=OLD.id AND version<=OLD.version-30;
  END`).run();
  // Keep published source separately so automatic draft saves cannot evict it.
  await db.prepare('CREATE TABLE IF NOT EXISTS article_releases(post INTEGER,version INTEGER,updated TEXT,draft TEXT,PRIMARY KEY(post,version))').run();
  await db.prepare(`CREATE TRIGGER IF NOT EXISTS remember_article BEFORE UPDATE ON online_posts
    WHEN OLD.live_version IS NOT NULL AND COALESCE(json_extract(OLD.live,'$.kind'),'article')='article'
    BEGIN
      INSERT OR IGNORE INTO article_releases(post,version,updated,draft)
      SELECT OLD.id,OLD.version,OLD.updated,OLD.draft WHERE OLD.version=OLD.live_version
      UNION ALL SELECT post,version,updated,draft FROM draft_versions WHERE post=OLD.id AND version=OLD.live_version;
      DELETE FROM article_releases WHERE post=OLD.id AND version NOT IN
        (SELECT version FROM article_releases WHERE post=OLD.id ORDER BY version DESC LIMIT 10);
    END`).run();
  await db.prepare('CREATE TRIGGER IF NOT EXISTS remove_article_releases AFTER DELETE ON online_posts BEGIN DELETE FROM article_releases WHERE post=OLD.id; END').run();
  await db.prepare('CREATE TRIGGER IF NOT EXISTS clear_revisions AFTER DELETE ON online_posts BEGIN DELETE FROM draft_versions WHERE post=OLD.id; END').run();
}
export async function due(env){
  const rows=await readPublished(env.DB,"SELECT id,version,draft FROM online_posts WHERE json_extract(draft,'$.releaseAt') > '' AND json_extract(draft,'$.releaseAt')<=? LIMIT 5",new Date().toISOString());
  for(const row of rows){
    const result=await studio(env,null,true,{...JSON.parse(row.draft),id:row.id+OFFSET,version:row.version,action:'publish'});
    if(!result.ok)console.warn('Scheduled post pending',row.id,result.status);
  }
}
async function optional(db,sql,...args){
  try{const stmt=db.prepare(sql);return (await (args.length?stmt.bind(...args):stmt).all()).results}
  catch(e){if(/no such table/i.test(e.message))return [];throw e}
}
export async function editionArt(db,day){
  return (await optional(db,'SELECT path FROM edition_art WHERE day=?',day))[0]?.path||'';
}
export async function notesFor(db,day){
  return (await optional(db,'SELECT note FROM edition_notes WHERE day=?',day))[0]?.note||'';
}
// Diary entries never enter the article index, feed, public search or lab.
export async function readDiary(db,id,owner=false){
  const visible=owner?'1=1':'visible=1'
  if(id!==null){
    if(!/^[a-f0-9-]{36}$/.test(id))return error('找不到这篇日记。',404)
    const [item]=await optional(db,'SELECT id,day,title,mood,body'+(owner?',version,visible':'')+' FROM diary_entries WHERE '+visible+' AND id=?',id)
    return item?json(item):error('找不到这篇日记。',404)
  }
  const items=await optional(db,'SELECT id,day,title,mood,substr(body,1,156) AS excerpt,length(body) AS words'+(owner?',visible,version':'')+
    ' FROM diary_entries WHERE '+visible+' ORDER BY day DESC,created DESC,id DESC')
  return json({items})
}
async function writeDiary(db,data){
  const {id='',version=0,action}=data
  if(typeof id!=='string'||(id&&!/^[a-f0-9-]{36}$/.test(id))||!Number.isSafeInteger(version)||(id?version<1:version!==0))
    return error('日记版本无效。')
  const stale=()=>error('日记已在其他窗口修改或删除，请先复制未保存的内容，再刷新列表。',409)
  await db.prepare('CREATE TABLE IF NOT EXISTS diary_entries(id TEXT PRIMARY KEY,version INTEGER NOT NULL,created TEXT NOT NULL,updated TEXT NOT NULL,day TEXT NOT NULL,title TEXT NOT NULL,mood TEXT NOT NULL,body TEXT NOT NULL,visible INTEGER NOT NULL DEFAULT 0)').run()
  if(action==='delete'&&id){
    const r=await db.prepare('DELETE FROM diary_entries WHERE id=? AND version=?').bind(id,version).run()
    return r.meta.changes?json({deleted:true}):stale()
  }
  const {title='',mood='',day,body}=data
  if(action!=='save'||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)
    return error('请选择正确的日记日期。')
  if(typeof title!=='string'||title.length>100||typeof mood!=='string'||mood.length>24||typeof body!=='string'||!body.trim()||body.length>30000)
    return error('请填写正文，最多 30,000 字。标题限 100 字，心情限 24 字。')
  const now=new Date().toISOString(),fields=[now,day,title.trim(),mood.trim(),body.trim(),data.visible===true?1:0]
  const result=id?await db.prepare('UPDATE diary_entries SET updated=?,day=?,title=?,mood=?,body=?,visible=?,version=version+1 WHERE id=? AND version=? RETURNING id,version,visible').bind(...fields,id,version).first():
    await db.prepare('INSERT INTO diary_entries(id,version,created,updated,day,title,mood,body,visible) VALUES(?,1,?,?,?,?,?,?,?) RETURNING id,version,visible').bind(crypto.randomUUID(),now,...fields).first()
  return result?json(result):stale()
}
export async function songPicks(db,manage=false){
  const sql=(manage?'SELECT * FROM song_picks':'SELECT id,title,artist,link,note,pinned,version FROM song_picks WHERE visible=1')+' ORDER BY pinned DESC, id DESC';
  return optional(db,sql);
}
export async function songLyrics(db,id){
  if(!Number.isSafeInteger(id)||id<1)return missing();
  const [row]=await optional(db,'SELECT * FROM song_picks WHERE id=? AND visible=1',id);
  return row?json({lyrics:row.lyrics||'',version:row.version}):missing();
}
async function saveSongPick(env,data){
  const db=env.DB;
  const {id=0,version=0,action}=data;
  if(!Number.isSafeInteger(id)||id<0||!Number.isSafeInteger(version)||version<0)return error('请重新打开推荐。');
  await db.prepare(`CREATE TABLE IF NOT EXISTS song_picks(
    id INTEGER PRIMARY KEY AUTOINCREMENT,version INTEGER NOT NULL,title TEXT NOT NULL,artist TEXT NOT NULL,
    note TEXT NOT NULL,link TEXT NOT NULL,visible INTEGER NOT NULL,pinned INTEGER NOT NULL,updated TEXT NOT NULL,lyrics TEXT NOT NULL DEFAULT '')`).run();
  if(action==='remove'&&id){
    const r=await db.prepare('DELETE FROM song_picks WHERE id=? AND version=?').bind(id,version).run();
    return r.meta.changes?json({ok:true}):conflict();
  }
  if(action!=='save')return error('无法识别的操作。');
  if(data.lyrics!==undefined&&(typeof data.lyrics!=='string'||data.lyrics.length>50000))return error('歌词最多 50,000 字。');
  const fields=[];
  for(const [k,max] of [['title',120],['artist',120],['note',1200],['link',2048]]){
    const v=data[k]??'';
    if(typeof v!=='string'||v.length>max)return error('请检查曲目信息和长度。');
    fields.push(v.trim());
  }
  if(!fields[0]||!fields[1])return error('请填写歌名和歌手。');
  if(!fields[3]&&data.visible===true)return error('请先上传音频或填写可直接播放的音频地址。');
  if(/^\/api\/listening\/[a-f0-9-]{36}\.(mp3|m4a|ogg|flac|wav)$/.test(fields[3])){
    const gate=await allowR2Read(env,1);
    if(!gate.allowed)return error(gate.error,503);
    if(!await env.IMAGES.head(fields[3].slice(5)))return error('找不到音频，请重新上传。');
  }else if(fields[3]){
    let u;
    try{u=new URL(fields[3])}catch{}
    if(!u||u.protocol!=='https:'||u.username||u.password)return error('请填写 HTTPS 音频直链。');
    if(/(?:^|\.)(music\.163\.com|y\.qq\.com|open\.spotify\.com|music\.apple\.com)$/i.test(u.hostname)&&!(/\.(mp3|m4a|ogg|wav|flac)$/i.test(u.pathname)))return error('歌曲分享页不能直接播放，请上传音频或使用音频直链。');
    fields[3]=u.href;
  }
  fields.push(Number(data.visible===true),Number(data.pinned===true),new Date().toISOString());
  const columns=await db.prepare('PRAGMA table_info(song_picks)').all();
  if(!columns.results.some(c=>c.name==='lyrics')){
    try{await db.prepare("ALTER TABLE song_picks ADD COLUMN lyrics TEXT NOT NULL DEFAULT ''").run()}
    catch(e){if(!/duplicate column name/i.test(e.message))throw e}
  }
  const lyrics=data.lyrics?.replace(/\r\n?/g,'\n').trim();
  const row=id?await db.prepare('UPDATE song_picks SET version=version+1,title=?,artist=?,note=?,link=?,visible=?,pinned=?,updated=?,lyrics=COALESCE(?,lyrics) WHERE id=? AND version=? RETURNING id').bind(...fields,lyrics??null,id,version).first():
    await db.prepare('INSERT INTO song_picks(version,title,artist,note,link,visible,pinned,updated,lyrics) VALUES(1,?,?,?,?,?,?,?,?) RETURNING id').bind(...fields,lyrics||'').first();
  return row?json(row):conflict();
}
export async function library(env,url,post,data){
  const db=env.DB;
  const mode=url.searchParams.get('mode');
  if(mode==='diary')return post?writeDiary(db,data):readDiary(db,url.searchParams.get('id'),true);
  if(mode==='edition-history'){
    return json({items:await optional(db,`SELECT e.day,json_extract(p.live,'$.title') title
      FROM edition_picks e LEFT JOIN online_posts p ON p.id=e.post_id-?
      WHERE e.post_id IS NOT NULL ORDER BY e.day DESC`,OFFSET)});
  }
  if(mode==='song-index'){
    const id=url.searchParams.get('id');
    if(id!==null){
      const [song]=await optional(db,'SELECT * FROM song_picks WHERE id=?',Number(id));
      return song?json(song):missing();
    }
    return json({items:await optional(db,'SELECT id,title,artist,note,visible,pinned,updated,version FROM song_picks ORDER BY pinned DESC,id DESC')});
  }
  if(mode==='song-picks')return post?saveSongPick(env,data):json({items:await songPicks(db,true)});
  if(mode==='snapshots'){
    if(post&&data.action==='snapshot')return await snapshot(env,true)||error('未配置存储。');
    if(url.searchParams.has('slot'))return getSnapshot(env,url.searchParams.get('slot'));
    return json({items:await optional(db,'SELECT slot,stamp,size FROM df_snapshots ORDER BY stamp DESC')});
  }
  if(mode==='articles'){
    const rows=await optional(db,`SELECT id,version,updated,published,live_version,
      json_extract(live,'$.title') title,json_extract(live,'$.category') category,
      json_extract(live,'$.tags') labels,json_extract(live,'$.series') series,
      json_extract(draft,'$.title') working,json_extract(draft,'$.tags') keywords,
      json_extract(draft,'$.releaseAt') releaseAt
      FROM online_posts WHERE live IS NOT NULL AND COALESCE(json_extract(live,'$.kind'),'article')='article'
      ORDER BY published DESC,id DESC`);
    return json({items:rows.map(({id,labels,...row})=>({...row,id:id+OFFSET,tags:JSON.parse(labels||'[]')}))});
  }
  if(mode==='history'){
    const id=Number(url.searchParams.get('id'));
    if(!onlineId(id))return error('请先保存稿件。');
    const rows=await optional(db,'SELECT * FROM draft_versions WHERE post=? ORDER BY version DESC LIMIT 30',id-OFFSET);
    const versions=await optional(db,'SELECT * FROM article_releases WHERE post=? ORDER BY version DESC LIMIT 10',id-OFFSET);
    const released=new Set(versions.map(r=>r.version));
    const decode=r=>({...r,draft:JSON.parse(r.draft),released:released.has(r.version)});
    return json({items:rows.map(decode),releases:versions.filter(v=>!rows.some(r=>r.version===v.version)).map(decode)});
  }
  if(mode==='media'){
    const list=await optional(db,"SELECT key,size,updated FROM r2_objects WHERE key LIKE 'writing/%' ORDER BY updated DESC");
    const all=await optional(db,'SELECT id,draft,live,html FROM online_posts');
    const wall=await photos(db),site=await siteImages(db);
    const used=new Map();
    function mark(path,name){if(!used.has(path))used.set(path,new Set());used.get(path).add(name)}
    for(const row of all)for(const path of ((row.draft+' '+row.live+' '+row.html).match(/\/api\/images\/[a-f0-9]{64}\.(?:png|gif|jpg|webp)/g)||[]))mark(path,JSON.parse(row.draft).title||'稿件');
    for(const {path} of await optional(db,'SELECT path FROM edition_art'))if(path)mark(path,'每日选刊');
    for(const p of wall){mark(p.url,'照片墙');if(p.card)mark(p.card,'照片墙预览')}
    for(const path of site)if(path)mark(path,'站点设置');
    if(post){
      if(!imagePath.test(data.path)||typeof data.name!=='string'||data.name.length>90||typeof data.group!=='string'||data.group.length>40)return error('请检查媒体信息。');
      if(data.trash&&used.has(data.path))return error('图片正在使用，无法移入回收站。');
      await db.prepare('CREATE TABLE IF NOT EXISTS media_labels(path TEXT PRIMARY KEY,name TEXT,folder TEXT,trash INTEGER)').run();
      await db.prepare('INSERT OR REPLACE INTO media_labels VALUES(?,?,?,?)').bind(data.path,data.name,data.group,data.trash?1:0).run();
    }
    const labels=new Map((await optional(db,'SELECT * FROM media_labels')).map(x=>[x.path,x]));
    return json({items:list.map(x=>{
      const path='/api/images/'+x.key.slice(8);
      return {...x,path,...labels.get(path),used:[...(used.get(path)||[])]};
    })});
  }
  if(mode==='stats'){
    const posts=await livePosts(db);
    const views=await optional(db,'SELECT * FROM visit_daily ORDER BY day DESC LIMIT 1200');
    const votes=await optional(db,'SELECT topic,COUNT(*) AS total FROM reactions GROUP BY topic');
    const logs=await optional(db,'SELECT * FROM desk_log ORDER BY id DESC LIMIT 60');
    const privateNotes=await optional(db,'SELECT * FROM inbox_private ORDER BY id DESC LIMIT 100');
    return json({posts,views,votes,logs,privateNotes});
  }
  if(mode==='export'){
    const tables={};
    for(const name of ['online_posts','draft_versions','article_releases','wall_photos','wall_cards','song_picks','diary_entries','site_profile','messages','reactions','edition_picks','edition_notes','edition_art','media_labels','inbox_private','reader_votes','photo_info','guest_meta']){
      tables[name]=await optional(db,'SELECT * FROM '+name);
    }
    return json({format:'DF-152/1',created:new Date().toISOString(),tables});
  }
  return error('未知管理项目。');
}
export async function deskLog(db,path,data){
  await db.prepare('CREATE TABLE IF NOT EXISTS desk_log(id INTEGER PRIMARY KEY,stamp TEXT,action TEXT,target TEXT)').run();
  await db.prepare('INSERT INTO desk_log(stamp,action,target) VALUES(?,?,?)').bind(new Date().toISOString(),path.split('/').pop(),String(data.action||'save').slice(0,20)+' '+(Number(data.id)||'')).run();
}

const enc=new TextEncoder();
async function backupKey(env){
  const bytes=await crypto.subtle.digest('SHA-256',enc.encode('DF152/snapshot/v1/'+(env.BACKUP_KEY||env.ADMIN_KEY)));
  return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt']);
}
export async function snapshot(env,manual=false){
  if(!env.IMAGES||!env.ADMIN_KEY||env.ADMIN_KEY.length<32)return;
  const db=env.DB,date=new Date(Date.now()+28800000),day=date.toISOString().slice(0,10);
  if(!manual&&date.getUTCHours()!==3)return;
  await db.prepare('CREATE TABLE IF NOT EXISTS df_snapshots(slot TEXT PRIMARY KEY,stamp TEXT,size INTEGER,hash TEXT)').run();
  const last=await db.prepare('SELECT * FROM df_snapshots ORDER BY stamp DESC LIMIT 1').first();
  if(!manual&&last?.stamp===day)return;
  const source=await (await library(env,new URL('https://local/?mode=export'),false,{})).json();
  if(!manual&&!Object.values(source.tables).some(rows=>rows.length))return;
  const raw=enc.encode(JSON.stringify(source.tables));
  if(raw.length>24000000)return error('数据量较大，请使用手动备份。');
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).join('.');
  const weekly=date.getUTCDay()===0;
  if(!manual&&!weekly&&last?.hash===hash)return json({unchanged:true});
  const slot=manual?'manual':weekly?'week'+(Math.floor(date.getTime()/604800000)%4):'day'+date.getUTCDay();
  const object='private/v1/'+slot+'.bin',iv=crypto.getRandomValues(new Uint8Array(12));
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(slot)},await backupKey(env),raw);
  const file=new Uint8Array(12+ciphertext.byteLength);
  file.set(iv);file.set(new Uint8Array(ciphertext),12);
  const gate=await allowR2Write(env,file.length,object);
  if(!gate.allowed)return error(gate.error,gate.status||503);
  await env.IMAGES.put(object,file);
  await recordR2Object(db,object,file.length);
  await db.prepare('INSERT OR REPLACE INTO df_snapshots VALUES(?,?,?,?)').bind(slot,day,file.length,hash).run();
  return json({slot,day});
}
async function getSnapshot(env,slot){
  if(!/^(?:day[1-6]|week[0-3]|manual)$/.test(slot))return error('快照无效。');
  const gate=await allowR2Read(env,1);
  if(!gate.allowed)return error(gate.error,503);
  const obj=await env.IMAGES.get('private/v1/'+slot+'.bin');
  if(!obj)return missing();
  const file=new Uint8Array(await new Response(obj.body).arrayBuffer());
  try{
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:file.slice(0,12),additionalData:enc.encode(slot)},await backupKey(env),file.slice(12));
    return json({format:'DF-152/1',tables:JSON.parse(new TextDecoder().decode(raw))});
  }catch{return error('无法解密，请检查创建快照时使用的密钥。')}
}

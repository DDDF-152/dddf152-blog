import MarkdownIt from './markdown.mjs';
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
const categories = new Set(['essay','book','life']);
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
    await db.prepare(editionTable).run();
    if(action==='auto'){
      await db.prepare('INSERT INTO edition_picks(day,post_id) VALUES(?,NULL) ON CONFLICT(day) DO UPDATE SET post_id=NULL').bind(day).run();
    }else{
      const result=await db.prepare("INSERT INTO edition_picks(day,post_id) SELECT ?,? FROM online_posts WHERE id=? AND live IS NOT NULL AND COALESCE(json_extract(live,'$.kind'),'article')='article' ON CONFLICT(day) DO UPDATE SET post_id=excluded.post_id")
        .bind(day,id,id-OFFSET).run();
      if(!result.meta.changes)return error('文章已撤回或不可用，请刷新列表。',409);
    }
  }
  const posts=await livePosts(db,null,false,['article','daily']);
  const {pick,manual}=await editionChoice(db,posts,day);
  const compact=p=>({id:p.id,title:p.title,category:p.category,day:publishedDay(p)});
  return json({day,manual,pick:pick?compact(pick):null,items:posts.filter(p=>p.kind==='article').map(compact)});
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
    const stmt=db.prepare(query);
    return (await (mode==='exists'?stmt.bind(path):stmt).all()).results;
  }catch(e){if(/no such table: (?:main\.)?wall_photos/i.test(e.message))return [];throw e}
}
export async function photoStudio(env,post,data){
  const db=env.DB;
  if(!post)return json({items:await photos(db)});
  if(data.action==='remove'&&Number.isSafeInteger(data.id)){
    await db.prepare('DELETE FROM wall_photos WHERE id=?').bind(data.id).run();
    return json({ok:true});
  }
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
    if(!rows.length&&!(await photos(env.DB,"exists",path)).length&&!(await siteImages(env.DB)).includes(path))return missing();
  }
  // Revalidate publication before letting a browser reuse a content-addressed image.
  const cache=admin?{'Cache-Control':'private, no-store'}:
    {'Cache-Control':'private, no-cache',ETag:'"'+key+'"'};
  if(!admin&&request.headers.get('If-None-Match')===cache.ETag)
    return new Response(null,{status:304,headers:cache});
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
  const {title,body,category,summary='',tags='',cover=''}=data;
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
  return {title:title.trim(),body,category,summary:summary.trim(),tags,cover,kind,inLab:!external&&data.inLab!==false,
    issue:kind==='daily'||kind==='article'?issue:'',link:external?new URL(link).href:''};
}
function unpack(row){
  return {...JSON.parse(row.draft),id:row.id+OFFSET,version:row.version,published:row.published,
    modified:row.live_version!==row.version,updated:row.updated};
}
export async function studio(env,url,post,data){
  const db=env.DB;
  if(post && data.action==='preview'){
    if(typeof data.body!=='string'||data.body.length>60000)return error('正文最多 60000 字。');
    return json({html:md.render(data.body)});
  }
  // First authenticated visit upgrades existing installations without a manual migration.
  if((!post&&!url.searchParams.has('id'))||(post&&data.id===0))await db.prepare(schema).run();
  const id=post?data.id:Number(url.searchParams.get('id'));
  if(!post && !url.searchParams.has('id')){
    const rows=await db.prepare(`SELECT id,version,updated,published,live_version,
      json_extract(draft,'$.kind') kind,json_extract(draft,'$.category') category,json_extract(draft,'$.title') title FROM online_posts ORDER BY updated DESC,id DESC`).all();
    return json({items:rows.results.map(r=>({...r,id:r.id+OFFSET,modified:r.live_version!==r.version}))});
  }
  if(!post){
    if(!onlineId(id))return missing();
    const row=await db.prepare('SELECT * FROM online_posts WHERE id=?').bind(id-OFFSET).first();
    return row?json(unpack(row)):missing();
  }
  const {action,version}=data;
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
        const r=await db.prepare('UPDATE online_posts SET published=NULL, live=NULL, html=NULL, live_version=NULL, updated=?, version=version+1 WHERE id=? AND live IS NOT NULL').bind(now,rid).run();
        affected+=Number(r.meta?.changes||0);
      }
    }
    return json({ok:true,op,affected});
  }
  if(!['draft','publish','withdraw','delete'].includes(action))return error('未知操作。');
  if(!Number.isSafeInteger(version)||!(onlineId(id)&&version>0||id===0&&version===0))return error('文章版本无效。');
  const now=new Date().toISOString();
  if(action==='delete'||action==='withdraw'){
    if(!id)return missing();
    if(action==='delete'){
      const result=await db.prepare('DELETE FROM online_posts WHERE id=? AND version=?').bind(id-OFFSET,version).run();
      return result.meta.changes?json({deleted:true}):conflict();
    }
    const row=await db.prepare(`UPDATE online_posts SET published=NULL, live=NULL, html=NULL, live_version=NULL,
      updated=?, version=version+1 WHERE id=? AND version=? RETURNING *`).bind(now,id-OFFSET,version).first();
    return row?json(unpack(row)):conflict();
  }
  const draft=fields(data);
  if(!draft)return error('请检查标题、正文、日期和封面。项目及友链需填写完整的 http 或 https 地址。');
  if(!draft.title&&!draft.body.trim())return error('请填写标题或正文。');
  const publish=action==='publish';
  if(draft.kind==='moment'&&!draft.title){
    draft.autoTitle=true;
    draft.title=draft.body.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/[#>*_]+/g,'').trim().slice(0,32)||'图片动态';
  }
  if(publish&&(!draft.title||(!draft.body.trim()&&!draft.link)))return error('发布前请填写标题和正文。');
  if(publish&&draft.kind==='article'&&draft.issue){
    const used=await db.prepare("SELECT id FROM online_posts WHERE live IS NOT NULL AND id<>? AND json_extract(live,'$.issue')=? LIMIT 1").bind(id?id-OFFSET:0,draft.issue).first();
    if(used)return error('这一天已有选刊，请换一天或先清除原文的选刊日期。',409);
  }
  const text=JSON.stringify(draft);
  let live=null,html=null;
  if(publish){
    html=md.render(draft.body);
    if(new TextEncoder().encode(html).length>600000)return error('文章格式过于复杂，请拆成两篇。');
    const summary=draft.summary||draft.body.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/[#>*_`\s]+/g,' ').trim().slice(0,110);
    const tags=[...new Set(draft.tags.split(/[，,\s#]+/).filter(Boolean))];
    live=JSON.stringify({autoTitle:!!draft.autoTitle,signature:signature(html,draft.title,tags),kind:draft.kind,inLab:draft.inLab,issue:draft.issue,link:draft.link,title:draft.title,category:draft.category,summary,tags,cover:draft.cover,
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
async function siteImages(db){
  const site=await readSite(db);
  return slots.map(name=>site[name]);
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
  for(const path of new Set(slots.map(k=>config[k]).filter(Boolean))){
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

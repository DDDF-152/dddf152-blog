import catalog from './catalog.mjs';
import {allowR2Write,allowR2Read,allowKvWrite,allowQueueOps,recordR2Object,quotaSummary} from './quota.mjs';

const {revision,ids,images}=catalog;
const known=new Set(ids);
const imageNames=Object.keys(images);
const mediaTypes={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'};
const assetURL=path=>'https://assets.internal'+path.split('/').map(encodeURIComponent).join('/');
async function sha(bytes){
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}

export function userStatement(db,id,nickname,now){
  return db.prepare("INSERT INTO users(id,role,nickname,created,last_seen) VALUES(?,'reader',?,?,?) "+
    "ON CONFLICT(id) DO UPDATE SET last_seen=excluded.last_seen, nickname=COALESCE(NULLIF(excluded.nickname,''),users.nickname)")
    .bind(id,nickname,now,now);
}

// Sync only a bounded chunk per invocation. Interrupted work can be resumed.
export async function sync(env,force=false){
  const db=env.DB;
  const old=await db.prepare("SELECT id FROM articles WHERE revision=?").bind(revision).all();
  const have=new Set(old.results.map(row=>row.id));
  const missing=ids.filter(id=>!have.has(id));
  if(missing.length || !ids.length || force){
    const response=await env.ASSETS.fetch(assetURL('/catalog.json'));
    const payload=await response.arrayBuffer();
    if(!response.ok||await sha(payload)!==revision)throw Error('Catalog version mismatch');
    const {articles,author}=JSON.parse(new TextDecoder().decode(payload));
    const commands=[db.prepare("INSERT INTO users(id,role,nickname,created,last_seen) VALUES('owner','author',?,unixepoch(),unixepoch()) "+
      "ON CONFLICT(id) DO UPDATE SET nickname=excluded.nickname,last_seen=unixepoch()").bind(author)];
    for(const p of articles.filter(p=>!have.has(p.id)).slice(0,20)){
      commands.push(db.prepare("INSERT INTO articles(id,revision,author_id,title,kind,summary,body,published,tags) "+
        "VALUES(?,?,'owner',?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,title=excluded.title,"+
        "kind=excluded.kind,summary=excluded.summary,body=excluded.body,published=excluded.published,tags=excluded.tags")
        .bind(p.id,revision,p.title,p.kind,p.summary,p.body,p.published,JSON.stringify(p.tags)));
    }
    await db.batch(commands);
  }
  // Old revisions cannot be queried by the public API, even before synchronization.
  const rows=await db.prepare('SELECT digest FROM image_sync').all();
  const recorded=new Set(rows.results.map(r=>r.digest));
  const pending=imageNames.filter(name=>!recorded.has(images[name]));
  if(env.IMAGES){
    for(const name of pending.slice(0,6)){
      const digest=images[name],key='published/'+digest;
      if(!(await allowR2Read(env,1)).allowed)break;
      const existing=await env.IMAGES.head(key);
      if(!existing){
        const response=await env.ASSETS.fetch(assetURL(name));
        const bytes=await response.arrayBuffer();
        if(!response.ok||await sha(bytes)!==digest)throw Error('Image digest mismatch');
        if(!(await allowR2Write(env,bytes.byteLength,key)).allowed)break;
        const contentType=mediaTypes[name.split('.').at(-1).toLowerCase()];
        await env.IMAGES.put(key,bytes,{httpMetadata:{contentType}});
        await recordR2Object(db,key,bytes.byteLength);
      }else{
        await recordR2Object(db,key,existing.size||0);
      }
      await db.prepare('INSERT OR IGNORE INTO image_sync(digest,synced) VALUES(?,unixepoch())').bind(digest).run();
    }
  }
  return {remaining:Math.max(0,missing.length-20)+Math.max(0,pending.length-(env.IMAGES?6:0))};
}

export async function serveImage(request,env){
  const path=decodeURIComponent(new URL(request.url).pathname);
  if(!Object.hasOwn(images,path)||!env.IMAGES||request.headers.has('Range'))return env.ASSETS.fetch(request);
  if(!(await allowR2Read(env,1)).allowed)return env.ASSETS.fetch(request);
  try{
    const obj=await env.IMAGES.get('published/'+images[path]);
    if(obj){
      const headers={'Content-Type':mediaTypes[path.split('.').at(-1).toLowerCase()],
        'Content-Length':String(obj.size),'ETag':obj.httpEtag,'X-Content-Type-Options':'nosniff',
        'Cache-Control':'public, max-age=300','X-Image-Source':'R2'};
      if(request.headers.get('If-None-Match')===obj.httpEtag)return new Response(null,{status:304,headers});
      return new Response(request.method==='HEAD'?null:obj.body,{headers});
    }
  }catch{/* The static release also carries the original image. */}
  return env.ASSETS.fetch(request);
}

export async function articles(env,id){
  if(id!==null&&!known.has(id))return Response.json({error:'文章不存在。'},{status:404});
  const key='articles:'+revision+':'+(id??'list');
  const result=(data,status)=>Response.json(data,{headers:{'X-Blog-Cache':status,'Cache-Control':'no-store'}});
  try{
    const hit=await env.CACHE?.get(key,'json');
    if(hit)return result(hit,'HIT');
  }catch{/* KV failure should not hide public articles. */}
  const fields='a.id,a.title,a.kind,a.summary,a.published,a.tags,u.nickname AS author';
  const sql=' FROM articles a JOIN users u ON u.id=a.author_id WHERE a.revision=?';
  const stmt=id===null?env.DB.prepare('SELECT '+fields+sql+' ORDER BY a.published DESC,a.id DESC').bind(revision):
    env.DB.prepare('SELECT '+fields+',a.body'+sql+' AND a.id=?').bind(revision,id);
  const rows=(await stmt.all()).results.filter(row=>known.has(row.id));
  if(rows.length!==(id===null?ids.length:1))return Response.json({error:'内容同步中，请直接访问静态文章。'},{status:503});
  const data={items:rows.map(row=>({...row,tags:JSON.parse(row.tags)}))};
  try{if(env.CACHE&&(await allowKvWrite(env)).allowed)await env.CACHE.put(key,JSON.stringify(data),{expirationTtl:900})}catch{/* Best effort. */}
  return result(data,'MISS');
}

// Queue retries and concurrent producers are safe: delivery is one conditional update.
export async function flush(env){
  if(!env.NOTIFICATIONS)return;
  const jobs=await env.DB.prepare('SELECT id FROM notices WHERE delivered IS NULL AND (sent IS NULL OR sent<unixepoch()-600) ORDER BY id LIMIT 30').all();
  if(!jobs.results.length)return;
  if(!(await allowQueueOps(env,jobs.results.length)).allowed)return;
  await env.NOTIFICATIONS.sendBatch(jobs.results.map(({id})=>({body:{id}})));
  const marks=jobs.results.map(()=>'?').join(',');
  await env.DB.prepare('UPDATE notices SET sent=unixepoch() WHERE id IN ('+marks+')').bind(...jobs.results.map(j=>j.id)).run();
}
export async function deliver(batch,env){
  for(const msg of batch.messages){
    if(!Number.isSafeInteger(msg.body?.id)){msg.ack();continue}
    try{
      await env.DB.prepare('UPDATE notices SET delivered=unixepoch() WHERE id=? AND delivered IS NULL').bind(msg.body.id).run();
      msg.ack();
    }catch{msg.retry({delaySeconds:60})}
  }
}

export async function dashboard(env){
  const db=env.DB;
  const [stats,assets,people,inbox,posts]=await db.batch([
    db.prepare("SELECT (SELECT COUNT(*) FROM users WHERE role='reader') AS readers,"+
      "(SELECT COUNT(*) FROM notices WHERE delivered IS NULL) AS queued,"+
      "(SELECT COUNT(*) FROM notices WHERE delivered IS NOT NULL AND seen IS NULL AND recipient='owner') AS unread,"+
      "(SELECT COUNT(*) FROM articles WHERE revision=?) AS published").bind(revision),
    db.prepare('SELECT digest FROM image_sync'),
    db.prepare("SELECT nickname,last_seen FROM users WHERE role='reader' ORDER BY last_seen DESC LIMIT 12"),
    db.prepare("SELECT id,kind,topic,created,seen FROM notices WHERE recipient='owner' AND delivered IS NOT NULL ORDER BY id DESC LIMIT 30"),
    db.prepare('SELECT id,title FROM articles WHERE revision=? ORDER BY published DESC LIMIT 20').bind(revision)
  ]);
  const synced=new Set(assets.results.map(r=>r.digest));
  const quota=await quotaSummary(env);
  return {...stats.results[0],total:ids.length,images:imageNames.length,
    stored:imageNames.filter(n=>synced.has(images[n])).length,
    kv:!!env.CACHE,r2:!!env.IMAGES,queue:!!env.NOTIFICATIONS,local:env.LOCAL_PREVIEW===true,
    quota,people:people.results,inbox:inbox.results,posts:posts.results};
}

async function safeAll(db,sql,...args){
  try{
    const stmt=db.prepare(sql);
    return (await (args.length?stmt.bind(...args):stmt).all()).results||[];
  }catch(e){
    if(/no such table/i.test(e.message))return [];
    throw e;
  }
}

export async function exportBackup(env){
  const db=env.DB;
  const [onlineRows,staticRows,photoRows,editionRows,profileRows,msgRows,reactionRows,musicRows]=await Promise.all([
    safeAll(db,'SELECT id,version,updated,draft,published,live,live_version FROM online_posts ORDER BY id DESC'),
    safeAll(db,'SELECT id,revision,title,kind,summary,body,published,tags FROM articles WHERE revision=? ORDER BY published DESC,id DESC',revision),
    safeAll(db,'SELECT id,url,title,album,description FROM wall_photos ORDER BY id DESC'),
    safeAll(db,'SELECT day,post_id FROM edition_picks ORDER BY day DESC'),
    safeAll(db,'SELECT version,config FROM site_profile WHERE id=1'),
    safeAll(db,'SELECT id,topic,nickname,body,created,state,reply FROM messages ORDER BY id DESC'),
    safeAll(db,'SELECT topic,COUNT(*) AS likes FROM reactions GROUP BY topic ORDER BY topic'),
    safeAll(db,'SELECT rev,slot,data FROM music_library ORDER BY rev DESC'),
  ]);
  const online_posts=onlineRows.map(r=>{
    let draft=null,live=null;
    try{draft=JSON.parse(r.draft)}catch{draft=r.draft}
    try{live=r.live?JSON.parse(r.live):null}catch{live=r.live}
    return {id:r.id+1000000000000,raw_id:r.id,version:r.version,live_version:r.live_version,
      updated:r.updated,published:r.published,draft,live};
  });
  const static_articles=staticRows.map(r=>{
    let tags=[];try{tags=JSON.parse(r.tags||'[]')}catch{}
    return {...r,tags};
  });
  let site_profile=null;
  if(profileRows[0]){
    try{site_profile={version:profileRows[0].version,...JSON.parse(profileRows[0].config)}}
    catch{site_profile=profileRows[0]}
  }
  const music_tracks=musicRows.filter(r=>r.slot.startsWith('track:u:')).map(r=>{
    try{return {slot:r.slot,...JSON.parse(r.data)}}catch{return r}
  });
  return {
    schema_version:2,
    exported_at:new Date().toISOString(),
    author:catalog.author||'DDDF152',
    site_profile,
    counts:{
      online_posts:online_posts.length,
      static_articles:static_articles.length,
      wall_photos:photoRows.length,
      messages:msgRows.length,
      music_tracks:music_tracks.length,
    },
    online_posts,
    static_articles,
    wall_photos:photoRows,
    edition_picks:editionRows,
    messages:msgRows,
    reactions:reactionRows,
    music_tracks,
  };
}

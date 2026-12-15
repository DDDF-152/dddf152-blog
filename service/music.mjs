import seed from './music-seed.mjs';
import {allowR2Write,allowR2Read,allowKvWrite,recordR2Object,removeR2Object} from './quota.mjs';

// The bundled public metadata is the initial snapshot only. Edits survive future deployments.
const schema=`CREATE TABLE IF NOT EXISTS music_library (
  rev INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT NOT NULL UNIQUE, data TEXT NOT NULL
)`;
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(error,status=400)=>json({error},status);
const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const digits=/^[1-9]\d{0,16}$/;
const media=/^\/api\/music\/file\/([a-f0-9-]{36})\.(mp3|m4a|ogg|flac|wav|jpg|png|webp|gif)$/;
const types={mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',flac:'audio/flac',wav:'audio/wav',
  jpg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'};
const seedSlot='list:'+seed.id;
const replace='INSERT OR REPLACE INTO music_library(slot,data) VALUES(?,?)';
async function init(db){
  await db.prepare(schema).run();
  if(!await db.prepare('SELECT rev FROM music_library WHERE slot=?').bind(seedSlot).first()){
    await db.prepare('INSERT OR IGNORE INTO music_library(slot,data) VALUES(?,?)').bind(seedSlot,JSON.stringify(seed)).run();
  }
}
function build(rows,admin){
  const lists=[],tracks=new Map(),changes=[];
  for(const {slot,data} of rows){
    const item=JSON.parse(data);
    if(slot.startsWith('list:')){
      if(item.removed)continue;
      lists.push({id:item.id,name:item.name,total:item.total,count:item.tracks.length});
      for(const t of item.tracks){
        const id='n:'+t.number;
        if(!tracks.has(id))tracks.set(id,{...t,id,lists:[]});
        tracks.get(id).lists.push(item.id);
      }
    }else changes.push(item);
  }
  for(const t of changes){
    const old=tracks.get(t.id);
    if(t.original||(t.id.startsWith('n:')&&!old))continue;
    if(t.removed||(!admin&&t.hidden))tracks.delete(t.id);
    else tracks.set(t.id,{...t,lists:old?.lists||[]});
  }
  const items=[...tracks.values()].sort((a,b)=>(b.priority||0)-(a.priority||0));
  return {lists,items};
}
let seedData;
const initial=()=>seedData??=build([{slot:seedSlot,data:JSON.stringify(seed)}],false);
const readRows=async db=>(await db.prepare('SELECT slot,data FROM music_library ORDER BY rev').all()).results;
export async function playlist(env){
  const exists=await env.DB.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='music_library'").first();
  if(!exists)return json(initial());
  const revision=(await env.DB.prepare('SELECT MAX(rev) AS n FROM music_library').first()).n;
  if(!revision)return json(initial());
  const cacheKey='music:v1:'+revision;
  try{const hit=await env.CACHE?.get(cacheKey,'json');if(hit)return json(hit)}catch{}
  const data=build(await readRows(env.DB),false);
  try{if(env.CACHE&&(await allowKvWrite(env)).allowed)await env.CACHE.put(cacheKey,JSON.stringify(data),{expirationTtl:900})}catch{}
  return json(data);
}
const NETEASE_HEADERS={
  'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Referer':'https://music.163.com/',
  'Origin':'https://music.163.com',
  'Accept':'application/json, text/plain, */*',
  'Accept-Language':'zh-CN,zh;q=0.9,en;q=0.8'
};
function cleanCover(raw){
  const cover=String(raw||'').replace(/^http:/,'https:');
  return /^https:\/\/[a-z0-9-]+\.music\.126\.net\//i.test(cover)?cover:'';
}
function mapSong(s){
  const artists=Array.isArray(s?.artists)?s.artists:(Array.isArray(s?.ar)?s.ar:[]);
  const album=s?.album||s?.al||{};
  return {
    number:String(s?.id||''),
    title:clean(s?.name,180),
    artist:clean(artists.map(a=>a?.name).filter(Boolean).join(' / '),200),
    cover:cleanCover(album.picUrl)
  };
}
async function metadata(path,init={}){
  const r=await fetch('https://music.163.com/api/'+path,{
    redirect:'follow',
    headers:{...NETEASE_HEADERS,...(init.headers||{})},
    method:init.method||'GET',
    body:init.body,
    signal:AbortSignal.timeout(12000)
  });
  if(r.url){
    try{
      const host=new URL(r.url).hostname.toLowerCase();
      if(host!=='music.163.com'&&!host.endsWith('.music.163.com'))throw Error('redirect');
    }catch{throw Error('redirect')}
  }
  if(!r.ok)throw Error('HTTP '+r.status);
  const data=await r.json();
  if(data.code!==200)throw Error('code '+data.code);
  return data;
}
function decodeHtml(s){
  return String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
}
async function lookupFromPage(id){
  const r=await fetch('https://music.163.com/song?id='+encodeURIComponent(id),{
    redirect:'follow',
    headers:{...NETEASE_HEADERS,Accept:'text/html,application/xhtml+xml'},
    signal:AbortSignal.timeout(12000)
  });
  if(!r.ok)throw Error('page HTTP '+r.status);
  const html=await r.text();
  const meta=prop=>{
    const m=html.match(new RegExp(`<meta[^>]+property=["']${prop}["'][^>]+content=["']([^"']+)["']`,'i'))
      ||html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${prop}["']`,'i'));
    return m?decodeHtml(m[1]):'';
  };
  let title=meta('og:title'),artist=meta('og:music:artist'),cover=meta('og:image');
  if(!title){
    const ld=html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if(ld){
      try{
        const doc=JSON.parse(ld[1]);
        title=doc.title||doc.name||'';
        if(!cover&&Array.isArray(doc.images))cover=doc.images[0]||'';
      }catch{}
    }
  }
  if(!title)throw Error('page empty');
  return {number:String(id),title:clean(title,180),artist:clean(artist,200),cover:cleanCover(cover)};
}
async function songs(numbers){
  const list=numbers.map(String).filter(v=>digits.test(v));
  if(!list.length)return [];
  const attempts=[
    ()=>metadata('song/detail/?ids='+encodeURIComponent('['+list.join(',')+']')),
    ()=>metadata('v3/song/detail',{
      method:'POST',
      headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:'c='+encodeURIComponent(JSON.stringify(list.map(id=>({id:Number(id)}))))
    })
  ];
  let lastErr;
  for(const run of attempts){
    try{
      const result=await run();
      const mapped=(result.songs||[]).map(mapSong).filter(t=>digits.test(t.number)&&t.title);
      if(mapped.length)return mapped;
    }catch(e){lastErr=e}
  }
  if(list.length===1){
    try{return [await lookupFromPage(list[0])]}catch(e){lastErr=e}
  }
  throw lastErr||Error('unavailable');
}
async function importList(id){
  let p;
  for(const ep of ['v6/playlist/detail?id='+id+'&n=1000','playlist/detail?id='+id]){
    try{
      const res=await metadata(ep);
      if(res?.playlist&&String(res.playlist.id)===id){p=res.playlist;break}
    }catch{}
  }
  if(!p)return null;
  const rawIds=Array.isArray(p.trackIds)&&p.trackIds.length
    ?p.trackIds.map(t=>String(t.id))
    :(Array.isArray(p.tracks)?p.tracks.map(t=>String(t.id)):[]);
  const numbers=[...new Set(rawIds.filter(v=>digits.test(v)))];
  if(!numbers.length||numbers.length>3000)return null;
  const found=new Map();
  // Seed from inline playlist.tracks when present (reduces extra song/detail requests)
  if(Array.isArray(p.tracks)){
    for(const s of p.tracks){
      const mapped=mapSong(s);
      if(digits.test(mapped.number)&&mapped.title)found.set(mapped.number,mapped);
    }
  }
  const missing=numbers.filter(n=>!found.has(n));
  for(let i=0;i<missing.length;i+=80){
    try{
      for(const track of await songs(missing.slice(i,i+80)))found.set(track.number,track);
    }catch{/* Keep successfully fetched tracks even if a later batch is rate-limited */}
  }
  const tracks=numbers.map(n=>found.get(n)).filter(Boolean);
  if(!tracks.length)return null;
  return {id,name:clean(p.name,120)||'网易云歌单',total:Number(p.trackCount)||tracks.length,tracks};
}
function validUrl(value,image){
  if(!value)return true;
  const file=media.exec(value);
  if(file)return types[file[2]].startsWith(image?'image/':'audio/');
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}
export async function musicStudio(env,post,data){
  const db=env.DB;
  await init(db);
  if(!post)return json(build(await readRows(db),true));
  const {action}=data;
  if(action==='lookup'||action==='import'||action==='drop'){
    const number=clean(data.number,32);
    if(!digits.test(number))return fail('请填写网易云数字 ID 或完整歌单链接。');
    if(action==='drop'){
      await db.prepare(replace).bind('list:'+number,'{"removed":true}').run();
      return json({ok:true});
    }
    let item;
    try{item=action==='lookup'?(await songs([number]))[0]:await importList(number)}
    catch(e){
      const reason=e?.message&&e.message!=='unavailable'?'（'+e.message+'）':'';
      return fail('网易云接口暂时拦截了云端节点请求'+reason+'，请直接手动填写歌名并上传本地音频或 HTTPS 直链。原有数据已保留。',502);
    }
    if(!item)return fail('无法读取网易云歌单（可能为私密歌单或被网易云接口风控拦截），原歌单已保留。');
    if(action==='lookup')return json(item);
    await db.prepare(replace).bind('list:'+number,JSON.stringify(item)).run();
    return json({count:item.tracks.length,total:item.total});
  }
  if(action==='purge_r2_music'){
    let deletedFiles=0;
    const keysToDelete=new Set();
    if(env.IMAGES&&typeof env.IMAGES.list==='function'){
      let cursor,pages=0;
      while(pages<50){
        const batch=await env.IMAGES.list({prefix:'music/',cursor,limit:1000});
        pages++;
        for(const obj of batch.objects||[])keysToDelete.add(obj.key);
        if(!batch.truncated||!batch.cursor)break;
        cursor=batch.cursor;
      }
    }
    const rows=await readRows(db);
    let updatedTracks=0;
    for(const {slot,data:raw} of rows){
      if(!slot.startsWith('track:'))continue;
      const item=JSON.parse(raw);
      if(item.removed||item.original)continue;
      const uMatch=typeof item.url==='string'?media.exec(item.url):null;
      const cMatch=typeof item.cover==='string'?media.exec(item.cover):null;
      if(uMatch)keysToDelete.add('music/'+uMatch[1]+'.'+uMatch[2]);
      if(cMatch)keysToDelete.add('music/'+cMatch[1]+'.'+cMatch[2]);
      if(!uMatch&&!cMatch)continue;
      updatedTracks++;
      if(item.id.startsWith('u:')&&uMatch&&!item.number){
        await db.prepare(replace).bind(slot,JSON.stringify({id:item.id,removed:true})).run();
      }else{
        const next={...item,url:uMatch?'':item.url,cover:cMatch?'':item.cover};
        if(!next.url&&!next.number)await db.prepare(replace).bind(slot,JSON.stringify({id:item.id,removed:true})).run();
        else await db.prepare(replace).bind(slot,JSON.stringify(next)).run();
      }
    }
    for(const key of keysToDelete){
      try{if(env.IMAGES)await env.IMAGES.delete(key);deletedFiles++}catch{}
      await removeR2Object(db,key);
    }
    return json({ok:true,deletedFiles,updatedTracks});
  }
  if(!['save','remove','restore'].includes(action))return fail('未知音乐操作。');
  const id=data.id||(action==='save'?'u:'+crypto.randomUUID():'');
  if(typeof id!=='string'||!/^(?:u:[a-f0-9-]{36}|n:[1-9]\d{0,16})$/.test(id))return fail('曲目编号不正确。');
  let item={id,removed:true};
  let cleanupPaths=[];
  if(action==='remove'&&data.deleteFile===true){
    const prevRow=await db.prepare('SELECT data FROM music_library WHERE slot=?').bind('track:'+id).first();
    if(prevRow){
      const prev=JSON.parse(prevRow.data);
      for(const field of ['url','cover']){
        if(typeof prev[field]==='string'&&media.test(prev[field]))cleanupPaths.push(prev[field]);
      }
    }
  }
  if(action==='restore'){
    if(!id.startsWith('n:'))return fail('只能恢复歌单曲目。');
    // Removing a per-song override exposes the list metadata again. Keep a fresh revision.
    item={id,original:true};
  }
  if(action==='save'){
    const title=clean(data.title,180),artist=clean(data.artist,200),url=clean(data.url,2048),cover=clean(data.cover,2048);
    const number=clean(data.number,32),priority=Number(data.priority||0);
    if(!title||(!url&&!number)||number&&!digits.test(number))return fail('请填写歌名和有效音源。');
    if(!validUrl(url,false)||!validUrl(cover,true))return fail('音频和封面请使用 HTTPS 直链或上传文件。');
    if(!Number.isInteger(priority)||Math.abs(priority)>99999||data.lyrics?.length>50000)return fail('排序值或歌词长度超出限制。');
    item={id,title,artist,url,cover,number,priority,lyrics:clean(data.lyrics,50000),hidden:data.hidden===true};
  }
  await db.prepare(replace).bind('track:'+id,JSON.stringify(item)).run();
  if(cleanupPaths.length&&env.IMAGES){
    const remaining=await readRows(db);
    const inUse=new Set();
    for(const {slot,data:raw} of remaining){
      if(!slot.startsWith('track:'))continue;
      const t=JSON.parse(raw);
      if(t.removed||t.original)continue;
      if(typeof t.url==='string'&&media.test(t.url))inUse.add(t.url);
      if(typeof t.cover==='string'&&media.test(t.cover))inUse.add(t.cover);
    }
    for(const p of cleanupPaths){
      if(inUse.has(p))continue;
      const m=media.exec(p);
      if(!m)continue;
      const key='music/'+m[1]+'.'+m[2];
      try{await env.IMAGES.delete(key)}catch{}
      await removeR2Object(db,key);
    }
  }
  return json({ok:true,id});
}

function sniff(bytes,ext){
  const sig=(start,len)=>String.fromCharCode(...bytes.slice(start,start+len));
  if(bytes.length<12)return false;
  switch(ext){
    case 'mp3':return sig(0,3)==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224);
    case 'm4a':return sig(4,4)==='ftyp';
    case 'wav':return sig(0,4)==='RIFF'&&sig(8,4)==='WAVE';
    case 'ogg':return sig(0,4)==='OggS';
    case 'flac':return sig(0,4)==='fLaC';
    case 'jpg':return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    case 'png':return bytes[0]===137&&sig(1,3)==='PNG';
    case 'gif':return /^GIF8[79]a$/.test(sig(0,6));
    case 'webp':return sig(0,4)==='RIFF'&&sig(8,4)==='WEBP';
  }
}
export async function musicUpload(request,env,url){
  const ext=url.searchParams.get('ext');
  if(!Object.hasOwn(types,ext)||!request.body)return fail('不支持的文件格式。',415);
  await init(env.DB);
  const size=Number(request.headers.get('Content-Length'));
  if(!size||size>(types[ext].startsWith('audio/')?60:5)*1024*1024)return fail('音频上限 60 MB，封面上限 5 MB。',413);
  // Stream the fixed-length request into private R2, avoiding a second in-memory copy.
  const file=crypto.randomUUID()+'.'+ext,key='music/'+file;
  const gate=await allowR2Write(env,size,key);
  if(!gate.allowed)return fail(gate.error,gate.status||503);
  await env.IMAGES.put(key,request.body,{httpMetadata:{contentType:types[ext]}});
  const prefix=await env.IMAGES.get(key,{range:{offset:0,length:Math.min(16,size)}});
  if(!prefix||!sniff(new Uint8Array(await new Response(prefix.body).arrayBuffer()),ext)){
    await env.IMAGES.delete(key);
    await removeR2Object(env.DB,key);
    return fail('文件内容与扩展名不匹配。',415);
  }
  await recordR2Object(env.DB,key,size);
  return json({url:'/api/music/file/'+file});
}
export async function musicFile(request,env,path){
  const match=media.exec(path);
  if(!match)return fail('文件不存在。',404);
  const row=await env.DB.prepare(`SELECT slot FROM music_library AS t WHERE slot LIKE 'track:%'
    AND (json_extract(data,'$.url')=? OR json_extract(data,'$.cover')=?)
    AND COALESCE(json_extract(data,'$.hidden'),0)=0
    AND (slot LIKE 'track:u:%' OR EXISTS (
      SELECT 1 FROM music_library AS l, json_each(l.data,'$.tracks') AS song
      WHERE l.slot LIKE 'list:%' AND json_extract(song.value,'$.number')=substr(t.slot,9)
    )) LIMIT 1`).bind(path,path).first();
  if(!row)return fail('文件未公开。',404);
  const readGate=await allowR2Read(env,request.method==='HEAD'?1:2);
  if(!readGate.allowed)return fail(readGate.error,503);
  const key='music/'+match[1]+'.'+match[2],meta=await env.IMAGES.head(key);
  if(!meta)return fail('文件不存在。',404);
  const size=meta.size,headers=new Headers({'Content-Type':types[match[2]],'Accept-Ranges':'bytes',
    'Cache-Control':'private, max-age=300','X-Content-Type-Options':'nosniff',ETag:meta.httpEtag});
  const range=request.method==='GET'&&request.headers.get('Range');
  let start=0,end=size-1;
  if(range){
    const parts=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(parts){
      start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
      if(parts[1]&&parts[2])end=Math.min(end,Number(parts[2]));
    }
    if(!parts||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
    headers.set('Content-Range',`bytes ${start}-${end}/${size}`);
  }
  const length=end-start+1;
  headers.set('Content-Length',String(length));
  const body=request.method==='HEAD'?null:(await env.IMAGES.get(key,{range:{offset:start,length}})).body;
  return new Response(body,{headers,status:range?206:200});
}

// R2-only music library (NetEase playlists & external NetEase links removed).
// Supports single/batch uploads into private R2, batch visibility/pin/delete with R2 cleanup,
// and quota circuit-breaker enforcement via quota.mjs.
import {allowR2Write,allowR2Read,allowKvWrite,recordR2Object,removeR2Object} from './quota.mjs';

const schema=`CREATE TABLE IF NOT EXISTS music_library (
  rev INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT NOT NULL UNIQUE, data TEXT NOT NULL
)`;
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(error,status=400)=>json({error},status);
const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const media=/^\/api\/music\/file\/([a-f0-9-]{36})\.(mp3|m4a|ogg|flac|wav|jpg|png|webp|gif)$/;
const types={mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',flac:'audio/flac',wav:'audio/wav',
  jpg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'};
const replace='INSERT OR REPLACE INTO music_library(slot,data) VALUES(?,?)';
const trackIdRe=/^u:[a-f0-9-]{36}$/;

async function init(db){
  await db.prepare(schema).run();
}

function isR2Audio(url){
  const m=typeof url==='string'?media.exec(url):null;
  return Boolean(m&&types[m[2]].startsWith('audio/'));
}

function isR2Image(url){
  const m=typeof url==='string'?media.exec(url):null;
  return Boolean(m&&types[m[2]].startsWith('image/'));
}

function build(rows,admin){
  const tracks=new Map();
  for(const {slot,data} of rows){
    // Ignore all legacy NetEase playlists (list:*) and legacy NetEase track overrides (track:n:*)
    if(!slot.startsWith('track:u:'))continue;
    const item=JSON.parse(data);
    if(item.removed||item.original)continue;
    // Keep only R2-hosted audio tracks
    if(!isR2Audio(item.url))continue;
    if(!admin&&item.hidden)continue;
    const cover=isR2Image(item.cover)?item.cover:'';
    tracks.set(item.id,{
      id:item.id,
      title:item.title,
      artist:item.artist||'',
      url:item.url,
      cover,
      priority:Number(item.priority||0),
      lyrics:item.lyrics||'',
      hidden:item.hidden===true,
      lists:[]
    });
  }
  const items=[...tracks.values()].sort((a,b)=>(b.priority||0)-(a.priority||0));
  return {lists:[],items};
}

const readRows=async db=>(await db.prepare('SELECT slot,data FROM music_library ORDER BY rev').all()).results;

export async function playlist(env){
  const exists=await env.DB.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='music_library'").first();
  if(!exists)return json({lists:[],items:[]});
  const revision=(await env.DB.prepare('SELECT MAX(rev) AS n FROM music_library').first()).n;
  if(!revision)return json({lists:[],items:[]});
  const cacheKey='music:r2:v2:'+revision;
  try{const hit=await env.CACHE?.get(cacheKey,'json');if(hit)return json(hit)}catch{}
  const data=build(await readRows(env.DB),false);
  try{if(env.CACHE&&(await allowKvWrite(env)).allowed)await env.CACHE.put(cacheKey,JSON.stringify(data),{expirationTtl:900})}catch{}
  return json(data);
}

async function cleanupUnusedFiles(env,paths){
  if(!paths.length||!env.IMAGES)return 0;
  const remaining=await readRows(env.DB);
  const inUse=new Set();
  for(const {slot,data:raw} of remaining){
    if(!slot.startsWith('track:u:'))continue;
    const t=JSON.parse(raw);
    if(t.removed||t.original)continue;
    if(typeof t.url==='string'&&media.test(t.url))inUse.add(t.url);
    if(typeof t.cover==='string'&&media.test(t.cover))inUse.add(t.cover);
  }
  let deleted=0;
  for(const p of new Set(paths)){
    if(inUse.has(p))continue;
    const m=media.exec(p);
    if(!m)continue;
    const key='music/'+m[1]+'.'+m[2];
    try{await env.IMAGES.delete(key);deleted++}catch{}
    await removeR2Object(env.DB,key);
  }
  return deleted;
}

export async function musicStudio(env,post,data){
  const db=env.DB;
  await init(db);
  if(!post){
    // Automatically sweep any legacy NetEase rows (list:* / track:n:*) from D1 on admin load
    try{await db.prepare("DELETE FROM music_library WHERE slot LIKE 'list:%' OR slot LIKE 'track:n:%'").run()}catch{}
    return json(build(await readRows(db),true));
  }
  const {action}=data;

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
      if(uMatch||cMatch){
        updatedTracks++;
        await db.prepare(replace).bind(slot,JSON.stringify({id:item.id,removed:true})).run();
      }
    }
    await db.prepare("DELETE FROM music_library WHERE slot LIKE 'list:%' OR slot LIKE 'track:n:%'").run();
    for(const key of keysToDelete){
      try{if(env.IMAGES)await env.IMAGES.delete(key);deletedFiles++}catch{}
      await removeR2Object(db,key);
    }
    return json({ok:true,deletedFiles,updatedTracks});
  }

  if(action==='batch'){
    const op=data.op;
    if(!['show','hide','pin','remove'].includes(op))return fail('未知批量操作。');
    if(!Array.isArray(data.ids)||!data.ids.length||data.ids.length>200)return fail('请选择 1 到 200 首歌曲。');
    const uniqueIds=[...new Set(data.ids.filter(id=>typeof id==='string'&&trackIdRe.test(id)))];
    if(!uniqueIds.length)return fail('没有有效的曲目编号。');
    const cleanupPaths=[];
    let affected=0;
    let maxPriority=10;
    if(op==='pin'){
      const current=build(await readRows(db),true).items;
      maxPriority=Math.min(99990,Math.max(10,...current.map(t=>Number(t.priority||0)))+1);
    }
    for(const id of uniqueIds){
      const row=await db.prepare('SELECT data FROM music_library WHERE slot=?').bind('track:'+id).first();
      if(!row)continue;
      const prev=JSON.parse(row.data);
      if(prev.removed||prev.original)continue;
      if(op==='remove'){
        if(data.deleteFile!==false){
          if(typeof prev.url==='string'&&media.test(prev.url))cleanupPaths.push(prev.url);
          if(typeof prev.cover==='string'&&media.test(prev.cover))cleanupPaths.push(prev.cover);
        }
        await db.prepare(replace).bind('track:'+id,JSON.stringify({id,removed:true})).run();
      }else if(op==='show'){
        await db.prepare(replace).bind('track:'+id,JSON.stringify({...prev,hidden:false})).run();
      }else if(op==='hide'){
        await db.prepare(replace).bind('track:'+id,JSON.stringify({...prev,hidden:true})).run();
      }else if(op==='pin'){
        await db.prepare(replace).bind('track:'+id,JSON.stringify({...prev,priority:maxPriority})).run();
      }
      affected++;
    }
    const deletedFiles=op==='remove'?await cleanupUnusedFiles(env,cleanupPaths):0;
    return json({ok:true,op,affected,deletedFiles});
  }

  if(!['save','remove'].includes(action))return fail('未知音乐操作。');
  const id=data.id||(action==='save'?'u:'+crypto.randomUUID():'');
  if(typeof id!=='string'||!trackIdRe.test(id))return fail('曲目编号不正确。');

  let item={id,removed:true};
  const cleanupPaths=[];
  if(action==='remove'&&data.deleteFile===true){
    const prevRow=await db.prepare('SELECT data FROM music_library WHERE slot=?').bind('track:'+id).first();
    if(prevRow){
      const prev=JSON.parse(prevRow.data);
      for(const field of ['url','cover']){
        if(typeof prev[field]==='string'&&media.test(prev[field]))cleanupPaths.push(prev[field]);
      }
    }
  }
  if(action==='save'){
    const title=clean(data.title,180),artist=clean(data.artist,200),url=clean(data.url,2048),cover=clean(data.cover,2048);
    const priority=Number(data.priority||0);
    if(!title)return fail('请填写歌名。');
    if(!isR2Audio(url))return fail('请先上传音频文件到 R2（仅支持 MP3、M4A、FLAC、OGG、WAV）。');
    if(cover&&!isR2Image(cover))return fail('封面仅支持上传到 R2 的图片文件。');
    if(!Number.isInteger(priority)||Math.abs(priority)>99999||data.lyrics?.length>50000)return fail('排序值或歌词长度超出限制。');
    item={id,title,artist,url,cover,priority,lyrics:clean(data.lyrics,50000),hidden:data.hidden===true};
  }
  await db.prepare(replace).bind('track:'+id,JSON.stringify(item)).run();
  await cleanupUnusedFiles(env,cleanupPaths);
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
  const pick=url.searchParams.get('for')==='listening';
  if(pick&&!types[ext].startsWith('audio/'))return fail('请选择音频文件。',415);
  const file=crypto.randomUUID()+'.'+ext,key=(pick?'listening/':'music/')+file;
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
  return json({url:(pick?'/api/listening/':'/api/music/file/')+file});
}

export async function listeningFile(request,env,path){
  const match=/^\/api\/listening\/([a-f0-9-]{36})\.(mp3|m4a|ogg|flac|wav)$/.exec(path);
  if(!match)return fail('音频不存在。',404);
  let row;
  try{row=await env.DB.prepare('SELECT 1 FROM song_picks WHERE visible=1 AND link=? LIMIT 1').bind(path).first()}
  catch(e){if(!/no such table/i.test(e.message))throw e}
  if(!row)return fail('音频未公开。',404);
  return streamAudio(request,env,match,'listening/');
}

export async function musicFile(request,env,path){
  const match=media.exec(path);
  if(!match)return fail('文件不存在。',404);
  const row=await env.DB.prepare(`SELECT slot FROM music_library AS t WHERE slot LIKE 'track:u:%'
    AND (json_extract(data,'$.url')=? OR json_extract(data,'$.cover')=?)
    AND COALESCE(json_extract(data,'$.hidden'),0)=0
    AND COALESCE(json_extract(data,'$.removed'),0)=0 LIMIT 1`).bind(path,path).first();
  if(!row)return fail('文件未公开。',404);
  return streamAudio(request,env,match,'music/');
}
async function streamAudio(request,env,match,prefix){
  const readGate=await allowR2Read(env,request.method==='HEAD'?1:2);
  if(!readGate.allowed)return fail(readGate.error,503);
  const key=prefix+match[1]+'.'+match[2],meta=await env.IMAGES.head(key);
  if(!meta)return fail('文件不存在。',404);
  const size=meta.size,headers=new Headers({'Content-Type':types[match[2]],'Accept-Ranges':'bytes',
    'Cache-Control':prefix==='listening/'?'private, no-cache':'private, max-age=300','X-Content-Type-Options':'nosniff',ETag:meta.httpEtag});
  const range=request.method==='GET'&&request.headers.get('Range');
  let start=0,end=size-1;
  if(range){
    const parts=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(parts){
      start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
      if(parts[1]&&parts[2])end=Math.min(end,Number(parts[2]));
    }
    if(!parts||(!parts[1]&&!parts[2])||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
    headers.set('Content-Range',`bytes ${start}-${end}/${size}`);
  }
  const length=end-start+1;
  headers.set('Content-Length',String(length));
  const body=request.method==='HEAD'?null:(await env.IMAGES.get(key,{range:{offset:start,length}})).body;
  return new Response(body,{headers,status:range?206:200});
}

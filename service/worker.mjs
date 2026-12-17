import {musicStudio,musicUpload} from './music.mjs';
import topics from './topics.mjs';
import {adminPage} from './moderate.mjs';
import {siteSettings,editionStudio,labMonth,photoStudio,studio,uploadImage,uploadedImage,combinedArticles,hasLive} from './writer.mjs';
import {onlinePage} from './pages.mjs';
import {sync,articles,serveImage,flush,deliver,dashboard,userStatement,exportBackup} from './platform.mjs';
import {rssFeed,sitemapXml} from './feeds.mjs';
import {allowWorkerRequest,setManualTrip,reconcileR2,isManualTripped} from './quota.mjs';

const allowed = new Set(topics);
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const send=(data,status=200)=>Response.json(data,{status,headers});
const fail=(msg,status=400)=>send({error:msg},status);
const encoder=new TextEncoder();
async function digest(value){
  const hash=await crypto.subtle.digest('SHA-256',encoder.encode(value));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
async function limited(db,ip,type,now,secret){
  const [seconds,max]=type==='message'?[300,5]:[60,24];
  const slot=Math.floor(now/seconds);
  const key=await digest(JSON.stringify([secret,ip,type,slot]));
  const result=await db.prepare(
    'INSERT INTO rate_window(bucket,expires,hits) VALUES (?,?,1) '+
    'ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<?'
  ).bind(key,(slot+1)*seconds,max).run();
  if(Math.random()<0.04)await db.prepare('DELETE FROM rate_window WHERE expires<?').bind(now).run();
  return result.meta.changes!==1;
}
async function handle(request,env){
  const url=new URL(request.url), path=url.pathname, db=env.DB;
  if((path==='/about/'||path==='/about')&&['GET','HEAD'].includes(request.method))return Response.redirect(url.origin+'/',302);
  const isAdminPath=path==='/api/manage/'||path==='/api/ops'||path==='/api/moderate'||path.startsWith('/api/studio');
  if(!isAdminPath&&db){
    const gate=await allowWorkerRequest(env);
    if(!gate.allowed){
      if(!path.startsWith('/api/')){
        if(!['GET','HEAD'].includes(request.method))return fail('不支持的请求。',405);
        if(env.ASSETS)return env.ASSETS.fetch(request);
      }
      return Response.json({error:'已触发 Cloudflare 免费额度保护熔断，暂仅提供静态页面访问。',reason:gate.reason},
        {status:503,headers:{...headers,'Retry-After':'3600'}});
    }
  }
  if(!path.startsWith('/api/')){
    if(!['GET','HEAD'].includes(request.method))return fail('不支持的请求。',405);
    if(path==='/rss.xml'||path==='/feed.xml')return rssFeed(request,env,url);
    if(path==='/sitemap.xml')return sitemapXml(request,env,url);
    if(path==='/'||/^\/(read|lab|explore)\//.test(path)||path==='/archive/'||path.startsWith('/article/'))return onlinePage(request,env,url);
    return serveImage(request,env);
  }
  if(path==='/api/site'&&request.method==='GET')return siteSettings(env,false);
  if(path.startsWith('/api/images/')&&['GET','HEAD'].includes(request.method))
    return uploadedImage(request,env,path);
  const articleRoute=/^\/api\/articles(?:\/(\d+))?$/.exec(path);
  if(articleRoute&&request.method==='GET')return combinedArticles(env,articleRoute[1]?Number(articleRoute[1]):null,articles);
  if(path==='/api/manage/'&&request.method==='GET'){
    return new Response(adminPage,{headers:{...headers,'Content-Type':'text/html;charset=UTF-8',
      'Content-Security-Policy':"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
  }
  if(!db||!env.ADMIN_KEY||env.ADMIN_KEY.length<32)return fail('互动服务尚未配置。',503);
  if(!['/api/community','/api/moderate','/api/ops','/api/studio/site','/api/studio/edition','/api/studio/photos','/api/studio/music','/api/studio/audio','/api/studio','/api/studio/image'].includes(path))return fail('没有这个接口。',404);
  const ip=request.headers.get('CF-Connecting-IP')||'local';
  const now=Math.floor(Date.now()/1000);
  const post=request.method==='POST';
  if(!post&&request.method!=='GET')return fail('不支持的请求。',405);
  if(post && (request.headers.get('Origin')!==url.origin ||
      (!['/api/studio/image','/api/studio/audio'].includes(path)&&request.headers.get('Content-Type')?.split(';')[0]!=='application/json')))return fail('请求来源不正确。',403);
  if(path!=='/api/community'){
    const auth=request.headers.get('Authorization')||'';
    if(await digest(auth)!==await digest('Bearer '+env.ADMIN_KEY)){
      if(await limited(db,ip,'admin',now,env.ADMIN_KEY))return fail('请稍后重试。',429);
      return fail('管理口令无效。',403);
    }
  }
  if(path==='/api/studio/image')return post?uploadImage(request,env):
    uploadedImage(request,env,url.searchParams.get('path')||'',true);
  if(path==='/api/studio/audio')return post?musicUpload(request,env,url):fail('请上传文件。',405);
  const limit=path.startsWith('/api/studio')?300000:16384;
  let data={};
  if(post){
    if(Number(request.headers.get('Content-Length'))>limit)return fail('内容过长。',413);
    const reader=request.body?.getReader();
    if(!reader)return fail('缺少内容。');
    let body='',size=0;
    const decoder=new TextDecoder();
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>limit){await reader.cancel();return fail('内容过长。',413)}
      body+=decoder.decode(value,{stream:true});
    }
    try{data=JSON.parse(body+decoder.decode())}catch{return fail('无效内容。')}
    if(!data||typeof data!=='object')return fail('无效内容。');
  }
  if(path==='/api/studio/site')return siteSettings(env,post,data);
  if(path==='/api/studio/edition')return editionStudio(env,url,post,data);
  if(path==='/api/studio/photos')return photoStudio(env,post,data);
  if(path==='/api/studio/music')return musicStudio(env,post,data);
  if(path==='/api/studio')return studio(env,url,post,data);
  const before=Number(url.searchParams.get('before'))||Number.MAX_SAFE_INTEGER;
  if(!Number.isSafeInteger(before)||before<1)return fail('翻页参数有误。');
  if(path==='/api/ops'){
    if(!post){
      if(url.searchParams.get('export')==='backup')return send(await exportBackup(env));
      return send(await dashboard(env));
    }
    if(data.action==='sync'){
      const progress=await sync(env,true);
      await flush(env);
      return send(progress);
    }
    if(data.action==='read'&&Number.isSafeInteger(data.through)){
      await db.prepare("UPDATE notices SET seen=? WHERE recipient='owner' AND delivered IS NOT NULL AND seen IS NULL AND id<=?")
        .bind(now,data.through).run();
      return send({ok:true});
    }
    if(data.action==='breaker'&&typeof data.tripped==='boolean'){
      const manual=await setManualTrip(db,data.tripped);
      return send({ok:true,manual});
    }
    if(data.action==='reconcile_r2'){
      return send(await reconcileR2(env));
    }
    return fail('未知操作。');
  }
  if(path==='/api/moderate'){
    if(!post){
      const state=url.searchParams.get('state')||'pending';
      if(!['pending','visible','hidden'].includes(state))return fail('未知状态。');
      const rows=await db.prepare('SELECT * FROM messages WHERE state=? AND id<? ORDER BY id DESC LIMIT 31').bind(state,before).all();
      return send({items:rows.results.slice(0,30),more:rows.results.length>30});
    }
    if(data.action==='batch'){
      if(!['visible','hidden'].includes(data.state)||!Array.isArray(data.ids)||!data.ids.length||data.ids.length>100)
        return fail('批量审核参数有误。');
      const ids=[...new Set(data.ids.filter(n=>Number.isSafeInteger(n)&&n>0))];
      if(!ids.length)return fail('没有有效的留言编号。');
      const marks=ids.map(()=>'?').join(',');
      const result=await db.prepare('UPDATE messages SET state=? WHERE id IN ('+marks+')').bind(data.state,...ids).run();
      if(result.meta.changes)await dispatch(env);
      return send({ok:true,affected:result.meta.changes});
    }
    if(!['visible','hidden'].includes(data.state)||!Number.isSafeInteger(data.id)||
       typeof data.reply!=='string'||data.reply.length>1500)return fail('审核参数有误。');
    const result=await db.prepare('UPDATE messages SET state=?,reply=? WHERE id=?')
      .bind(data.state,data.reply.trim(),data.id).run();
    if(result.meta.changes)await dispatch(env);
    return result.meta.changes?send({ok:true}):fail('找不到这条留言。',404);
  }
  const topic=url.searchParams.get('topic');
  if(!allowed.has(topic)&&!await labMonth(db,topic)&&!(/^article-[1-9]\d{12}$/.test(topic)&&await hasLive(db,Number(topic.slice(8)))))return fail('该页面没有开放互动。',404);
  const article=topic.startsWith('article-');
  const token=request.headers.get('X-Reader')||'';
  const reader=/^[a-f0-9]{64}$/.test(token)?await digest(topic+':'+token):null;
  const user=reader?await digest('user:'+token):null;
  if(post){
    if(data.action==='message'){
      const nickname=typeof data.nickname==='string'?data.nickname.trim():'';
      const text=typeof data.text==='string'?data.text.trim():'';
      if(!nickname||nickname.length>32||!text||text.length>1500)return fail('请填写有效昵称和内容。');
      if(await limited(db,ip,'message',now,env.ADMIN_KEY))return fail('提交过于频繁，请稍后再试。',429);
      const message=db.prepare('INSERT INTO messages(topic,nickname,body,created) VALUES (?,?,?,?)')
        .bind(topic,nickname,text,now);
      if(user){
        // The message insert and author lookup share a single serialized D1 transaction.
        await db.batch([userStatement(db,user,nickname,now),message,
          db.prepare('INSERT INTO message_authors(message_id,user_id) SELECT MAX(id),? FROM messages').bind(user)]);
      }else await message.run();
      await dispatch(env);
      return send({ok:true},201);
    }
    if(data.action==='seen'&&user&&Number.isSafeInteger(data.through)){
      await db.prepare('UPDATE notices SET seen=? WHERE recipient=? AND topic=? AND delivered IS NOT NULL AND seen IS NULL AND id<=?')
        .bind(now,user,topic,data.through).run();
      return send({ok:true});
    }
    if(!article||!reader||data.action!=='like'||typeof data.liked!=='boolean')return fail('无效的点赞请求。');
    if(await limited(db,ip,'like',now,env.ADMIN_KEY))return fail('操作过于频繁，请稍后再试。',429);
    await db.batch([userStatement(db,user,'',now),
      db.prepare(data.liked?'INSERT OR IGNORE INTO reactions(topic,reader) VALUES (?,?)':
        'DELETE FROM reactions WHERE topic=? AND reader=?').bind(topic,reader)]);
    await dispatch(env);
  }
  const likes=article?await db.prepare('SELECT COUNT(*) AS count, MAX(reader=?) AS liked FROM reactions WHERE topic=?')
    .bind(reader||'',topic).first():{count:0};
  const tally={count:likes.count,liked:Boolean(likes.liked)};
  if(post)return send(tally);
  const rows=await db.prepare("SELECT id,nickname,body,created,reply FROM messages WHERE topic=? AND state='visible' AND id<? ORDER BY id DESC LIMIT 21")
    .bind(topic,before).all();
  const alerts=user?await db.prepare("SELECT n.id,m.reply FROM notices n JOIN messages m ON n.message_id=m.id "+
    "WHERE n.recipient=? AND n.topic=? AND n.delivered IS NOT NULL AND n.seen IS NULL AND m.state='visible' AND m.reply<>'' ORDER BY n.id DESC LIMIT 5")
    .bind(user,topic).all():{results:[]};
  return send({...tally,items:rows.results.slice(0,20),more:rows.results.length>20,alerts:alerts.results});
}
async function dispatch(env){
  // A producer outage must not turn an already committed message into a failed submission.
  try{await flush(env)}catch{console.warn('Notification saved for the next scheduled retry.')}
}
export default {
  queue:deliver,
  async scheduled(event,env){
    if(env.DB&&await isManualTripped(env.DB))return;
    await Promise.all([sync(env),flush(env)]);
  },
  async fetch(request,env){
    try{return await handle(request,env)}
    catch{return fail('暂时无法访问互动服务，请稍后再试。',503)}
  }
};

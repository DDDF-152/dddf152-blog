export const adminPage=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>站点管理 · DDDF152</title>
<style>
body{background:#edf4fa;color:#102344;max-width:960px;margin:5vh auto;padding:0 18px;font:16px/1.7 sans-serif}
body:before{content:"";position:fixed;inset:0 0 auto;height:4px;background:linear-gradient(90deg,#1452cc,#28c8ee,#c8fa32)}
.label{color:#1452cc;font:13px/1.3 Consolas,monospace;letter-spacing:2px}
.cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0}
.cards section{background:white;padding:14px 17px;border-top:3px solid #1452cc;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.cards b,.cards small{display:block}.cards strong{color:#1452cc;font:700 22px/1.8 Consolas,monospace}
summary{cursor:pointer;font-weight:600;padding:12px 0}details{border-top:1px solid #bacce3}
ul{list-style:none;padding:0;margin:0 0 14px}li{padding:8px 12px;background:white;border-bottom:1px solid #edf4fa;overflow-wrap:anywhere}
li a{color:#1452cc;text-decoration:none}li time{color:#526681;font-size:13px;margin-left:14px}
button:disabled{opacity:.6}.secondary{color:#1452cc;background:white}
@media(max-width:720px){.cards{grid-template-columns:1fr 1fr}.cards section{padding:10px}}
h1{font:700 28px serif;border-left:6px solid #124fcb;padding-left:16px}
article{background:white;border-top:3px solid #28c8ee;padding:16px 22px;margin:18px 0}
input,textarea,select,button{font:inherit;padding:7px 12px;margin:5px 8px 5px 0;border:1px solid #b7cbe2;max-width:100%;box-sizing:border-box}
textarea{width:100%;height:100px}
button{background:#1452cc;color:white;cursor:pointer}
p{white-space:pre-wrap;overflow-wrap:anywhere}small{color:#466289}
</style>
<div class="label">DDDF152　 /　 JOURNAL</div>
<h1>站点管理</h1>
<form id="auth"><input type="password" placeholder="管理口令" aria-label="管理口令" required autocomplete="off">
<select aria-label="审核状态"><option value="pending">待审核</option><option value="visible">已公开</option><option value="hidden">已隐藏</option></select>
<button>查看</button><button type="button" id="logout" class="secondary">退出</button></form>
<small>口令只在此页面使用。公开后的回复会随评论一起显示。</small>
<div id="panel" hidden>
<div class="cards">
<section><b>D1 · 文章与用户</b><strong id="articles"></strong><small id="users"></small></section>
<section><b>R2 · 站点图片</b><strong id="images"></strong><small>已同步 / 公开图片</small></section>
<section><b>KV · 文章缓存</b><strong id="cache"></strong><small>公开文章 · 15 分钟</small></section>
<section><b>Queues · 通知</b><strong id="queue"></strong><small id="queued"></small></section>
</div>
<button id="sync">同步文章和图片</button><button id="refresh" class="secondary">刷新状态</button>
<small id="mode"></small><p id="op" role="status"></p>
<details open><summary>站内通知</summary><ul id="inbox"></ul><button id="read" class="secondary">全部标为已读</button></details>
<details><summary>最近发布的文章</summary><ul id="posts"></ul></details>
<details><summary>最近互动的读者</summary><ul id="people"></ul></details>
<h2>评论与留言审核</h2>
</div>
<p role="status" id="notice"></p><main></main><button hidden id="next">查看更多</button>
<script>
const auth=document.querySelector('form'),key=auth.querySelector('input'),state=auth.querySelector('select');
const list=document.querySelector('main'),note=document.querySelector('#notice'),next=document.querySelector('#next');
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const byId=id=>document.getElementById(id);
const panel=byId('panel'),op=byId('op');
let session=0;
async function call(path,body,endpoint='/api/moderate'){
  const started=session;
  const headers={'Authorization':'Bearer '+key.value.trim()};
  if(body)headers['Content-Type']='application/json';
  const res=await fetch(endpoint+path,{method:body?'POST':'GET',headers,body:JSON.stringify(body)});
  const result=await res.json();
  if(started!==session)throw Error('登录已结束。');
  if(!res.ok)throw new Error(result.error);
  return result;
}
const ops=body=>call('',body,'/api/ops');
const topicName=t=>({board:'留言板',music:'音乐馆',friends:'友链'}[t]||t.replace('article-','文章 #').replace('lab-','灵境 '));
const when=t=>el('time',new Date(t*1000).toLocaleString('zh-CN'));
function draw(id,rows,render){
  const ul=byId(id);ul.replaceChildren();
  for(const row of rows){const li=el('li','');render(li,row);ul.append(li)}
  if(!rows.length)ul.append(el('li','暂无记录'));
}
async function overview(){
  const s=await ops();
  panel.hidden=false;
  byId('mode').textContent=s.local?'本机模拟 · 未连接云端':'Cloudflare';
  byId('articles').textContent=s.published+' / '+s.total;
  byId('users').textContent='已同步文章 · '+s.readers+' 位互动读者';
  byId('images').textContent=s.r2?s.stored+' / '+s.images:'未绑定';
  byId('queue').textContent=s.queue?s.unread+' 未读':'未绑定';
  byId('queued').textContent=s.queued+' 条等待投递';
  byId('cache').textContent=s.kv?'已绑定':'未绑定';
  draw('inbox',s.inbox,(li,item)=>{
    li.textContent=(item.seen?'':'● ')+topicName(item.topic)+(item.kind==='like'?' 收到点赞':' 有新留言待查看');
    li.append(when(item.created));
  });
  draw('people',s.people,(li,p)=>{li.textContent=p.nickname||'匿名读者';li.append(when(p.last_seen))});
  draw('posts',s.posts,(li,p)=>{const link=el('a','#'+p.id+'　'+p.title);link.href='/article/'+p.id+'/';li.append(link)});
  byId('read').disabled=!s.unread;
  byId('read').onclick=()=>operate(async()=>{await ops({action:'read',through:s.inbox[0].id})});
}
async function operate(fn){
  const btn=byId('sync');btn.disabled=true;op.textContent='正在处理…';
  try{await fn();await overview();op.textContent='已更新。'}
  catch(e){op.textContent=e.message}
  finally{btn.disabled=false}
}
byId('refresh').onclick=()=>operate(async()=>{});
byId('sync').onclick=()=>operate(async()=>{
  let remaining=Infinity;
  while(remaining>0){
    const result=await ops({action:'sync'});
    if(result.remaining>=remaining)throw Error('同步没有进展，请检查图片存储绑定。');
    remaining=result.remaining;op.textContent='剩余 '+remaining+' 项';
  }
});
async function show(before=''){
  if(!before)list.replaceChildren();
  note.textContent='正在读取…';next.hidden=true;
  try{
    const result=await call('?state='+state.value+'&before='+before);
    for(const item of result.items){
      const card=el('article',''),reply=el('textarea','');
      reply.value=item.reply;reply.placeholder='回复（可选）';reply.maxLength=1500;
      card.append(el('small',topicName(item.topic)+' · '+new Date(item.created*1000).toLocaleString()),el('h3',item.nickname),el('p',item.body),reply);
      for(const [label,target] of [['公开并保存回复','visible'],['隐藏','hidden']]){
        const btn=el('button',label);
        btn.onclick=async()=>{
          btn.disabled=true;
          try{await call('',{id:item.id,state:target,reply:reply.value});await show()}
          catch(e){note.textContent=e.message;btn.disabled=false}
        };
        card.append(btn);
      }
      list.append(card);
    }
    note.textContent=list.children.length?'已显示 '+list.children.length+' 条':'这里暂时没有内容。';
    next.hidden=!result.more;
    next.onclick=()=>show(result.items.at(-1).id);
  }catch(e){note.textContent=e.message}
}
auth.onsubmit=async e=>{
  e.preventDefault();session++;panel.hidden=true;list.replaceChildren();op.textContent='';
  try{await overview();await show()}catch(error){note.textContent=error.message}
};
state.onchange=()=>{if(key.value)show()};
document.querySelector('#logout').onclick=()=>{
  session++;key.value='';panel.hidden=true;list.replaceChildren();next.hidden=true;
  for(const id of ['inbox','people','posts'])byId(id).replaceChildren();
  note.textContent='已退出。';
};
</script></html>`;

export const adminPage=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>互动审核 · DDDF152</title>
<style>
body{background:#edf4fa;color:#102344;max-width:760px;margin:5vh auto;padding:0 18px;font:16px/1.7 sans-serif}
h1{font:700 28px serif;border-left:6px solid #124fcb;padding-left:16px}
article{background:white;border-top:3px solid #28c8ee;padding:16px 22px;margin:18px 0}
input,textarea,select,button{font:inherit;padding:7px 12px;margin:5px 8px 5px 0;border:1px solid #b7cbe2;max-width:100%;box-sizing:border-box}
textarea{width:100%;height:100px}
button{background:#1452cc;color:white;cursor:pointer}
p{white-space:pre-wrap;overflow-wrap:anywhere}small{color:#466289}
</style>
<h1>评论与留言审核</h1>
<form id="auth"><input type="password" placeholder="管理口令" aria-label="管理口令" required autocomplete="off">
<select aria-label="审核状态"><option value="pending">待审核</option><option value="visible">已公开</option><option value="hidden">已隐藏</option></select>
<button>查看</button><button type="button" id="logout">退出</button></form>
<small>口令只在此页面使用。公开后的回复会随评论一起显示。</small>
<p role="status" id="notice"></p><main></main><button hidden id="next">查看更多</button>
<script>
const auth=document.querySelector('form'),key=auth.querySelector('input'),state=auth.querySelector('select');
const list=document.querySelector('main'),note=document.querySelector('#notice'),next=document.querySelector('#next');
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
async function call(path,body){
  const headers={'Authorization':'Bearer '+key.value.trim()};
  if(body)headers['Content-Type']='application/json';
  const res=await fetch('/api/moderate'+path,{method:body?'POST':'GET',headers,body:JSON.stringify(body)});
  const result=await res.json();
  if(!res.ok)throw new Error(result.error);
  return result;
}
async function show(before=''){
  if(!before)list.replaceChildren();
  note.textContent='正在读取…';next.hidden=true;
  try{
    const result=await call('?state='+state.value+'&before='+before);
    for(const item of result.items){
      const card=el('article',''),reply=el('textarea','');
      reply.value=item.reply;reply.placeholder='回复（可选）';reply.maxLength=1500;
      card.append(el('small',item.topic+' · '+new Date(item.created*1000).toLocaleString()),el('h3',item.nickname),el('p',item.body),reply);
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
auth.onsubmit=e=>{e.preventDefault();show()};
state.onchange=()=>{if(key.value)show()};
document.querySelector('#logout').onclick=()=>{key.value='';list.replaceChildren();next.hidden=true;note.textContent='已退出。'};
</script></html>`;

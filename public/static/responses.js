window.blogPage((signal)=>{
  const box=document.querySelector('#responses');
  if(!box)return;
  const form=box.querySelector('form'),status=box.querySelector('[role=status]');
  const like=document.querySelector('#reaction'),more=box.querySelector('#load-more');
  const list=box.querySelector('#responses-list');
  const address='/api/community?topic='+encodeURIComponent(box.dataset.topic);
  let id='';
  try{
    const key='journal.reader.v1';
    id=localStorage.getItem(key)||'';
    if(!/^[a-f0-9]{64}$/.test(id)){
      const bytes=crypto.getRandomValues(new Uint8Array(32));
      id=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(key,id);
    }
  }catch{id=''}
  async function api(body,before){
    const headers={};
    if(id)headers['X-Reader']=id;
    if(body)headers['Content-Type']='application/json';
    let response,data;
    try{
      response=await fetch(address+(before?'&before='+before:''),{
        method:body?'POST':'GET',headers,body:JSON.stringify(body),credentials:'omit',
        signal:!body&&AbortSignal.any?AbortSignal.any([signal,AbortSignal.timeout(10000)]):AbortSignal.timeout(10000),cache:'no-store'
      });
      data=await response.json();
    }catch{throw Error('互动服务暂不可用，阅读不受影响。')}
    if(!response.ok)throw Error(data.error||'请稍后再试。');
    return data;
  }
  function update(data){
    if(!like)return;
    like.textContent=(data.liked?'♥ 已赞':'♡ 点赞')+' · '+(data.count+Number(like.dataset.existing));
    like.setAttribute('aria-pressed',String(data.liked));
    like.disabled=!id;
    if(!id)like.title='允许本站使用本地存储后即可点赞。';
  }
  const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
  async function load(before){
    more.disabled=true;
    try{
      const data=await api(undefined,before);
      if(!Array.isArray(data.items))throw Error('互动服务暂不可用。');
      form.hidden=false;
      status.textContent='';
      update(data);
      if(!before && data.alerts?.length){
        const notice=el('aside','');
        notice.append(el('strong','博主回复了你'));
        for(const alert of data.alerts)notice.append(el('blockquote',alert.reply));
        const read=el('button','标为已读');
        read.type='button';read.className='btn';
        read.onclick=async()=>{
          try{await api({action:'seen',through:data.alerts[0].id});notice.remove()}
          catch(e){status.textContent=e.message}
        };
        notice.append(read);box.prepend(notice);
      }
      for(const item of data.items){
        const row=el('div','');row.className='comment';
        const text=el('p',item.body);text.style.whiteSpace='pre-wrap';
        row.append(el('b',item.nickname),el('time',new Date(item.created*1000).toLocaleDateString('zh-CN')),text);
        if(item.reply){
          const quote=el('blockquote','');quote.style.whiteSpace='pre-wrap';
          quote.append(el('strong',box.dataset.author+' · 博主回复　'),document.createTextNode(item.reply));row.append(quote);
        }
        list.append(row);
      }
      more.hidden=!data.more;
      more.onclick=()=>load(data.items.at(-1).id);
    }catch(e){
      status.textContent=e.message;
      if(!before){
        more.hidden=false;more.textContent='重新连接';more.onclick=()=>{more.textContent='查看更多';load()};
      }
    }finally{more.disabled=false}
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const submit=form.querySelector('button');
    submit.disabled=true;
    try{
      await api({action:'message',nickname:form.elements.nickname.value,text:form.elements.text.value});
      form.elements.text.value='';
      status.textContent='已经收到，博主审核后会公开显示。';
    }catch(err){status.textContent=err.message}finally{submit.disabled=false}
  };
  if(like)like.onclick=async()=>{
    like.disabled=true;
    try{update(await api({action:'like',liked:like.getAttribute('aria-pressed')!=='true'}))}
    catch(e){status.textContent=e.message}finally{like.disabled=false}
  };
  load();
});

// All search results come from the public export, including the full article text.
window.blogPage(()=>{
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const url=new URL(location.href), params=url.searchParams;
  const value=name=>params.get(name)||'';
  const query=value('q').trim().toLocaleLowerCase();
  const form=$('.findrow');
  const make=(name,text)=>{const item=document.createElement(name);item.textContent=text;return item};
  function empty(parent,href){
    const row=make('p','没有找到匹配的内容。 ');
    row.className='empty';
    const link=make('a','清除筛选');link.href=href;row.append(link);parent.append(row);
  }
  for(const el of all('[data-started]')){
    const today=Math.floor((Date.now()+8*3600000)/86400000);
    const age=today-Math.floor(Date.parse(el.dataset.started)/86400000);
    el.textContent=age>0?'建站 '+age+' 天':'建站首日';
  }
  if($('.journal-home')){
    if(query){location.replace('/archive/'+location.search);return}
    return;
  }
  if(location.pathname==='/archive/')return;
  if(!form||form.classList.contains('edition'))return;
  for(const input of form.querySelectorAll('[name]'))input.value=value(input.name);
  for(const key of ['group','tag']){
    if(!value(key))continue;
    const field=document.createElement('input');
    field.type='hidden';field.name=key;field.value=value(key);form.append(field);
  }
  for(const a of all('.taglist a')){
    const initial=new URL(a.href).searchParams;
    const key=location.pathname.startsWith('/explore/')?'group':'tag';
    const next=new URL(url);
    const wanted=initial.get(key)||'';
    if(wanted)next.searchParams.set(key,wanted);else next.searchParams.delete(key);
    a.href=next;
    if(value(key)===wanted)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  }
  if(location.pathname.startsWith('/explore/')){
    const items=all('[data-group]');
    for(const tile of items){
      if((value('group')&&value('group')!==tile.dataset.group)||!tile.textContent.toLocaleLowerCase().includes(query))tile.remove();
    }
    if(items.length&&!$('[data-group]'))empty($('.tiles'),location.pathname);
    return;
  }
  const source=$('#search-index');
  if(!source)return;
  const index=JSON.parse(source.textContent);
  const container=$('.flow,.masonry');
  if(!container)return;
  const rows=all('[data-entry]');
  if(!rows.length)return;
  container.replaceChildren();
  if(value('sort')==='old')rows.reverse();
  for(const row of rows){
    const item=index[row.dataset.entry];
    if(value('kind')&&item.kind!==value('kind'))continue;
    if(value('tag')&&!item.labels.includes(value('tag')))continue;
    if(value('date')&&item.day!==value('date'))continue;
    if(value('cat')&&item.category!==value('cat'))continue;
    if(query&&![item.title,item.body,item.summary,...item.labels].some(v=>v.toLocaleLowerCase().includes(query)))continue;
    container.append(row);
  }
  if(!container.childElementCount)empty(container,location.pathname);
});

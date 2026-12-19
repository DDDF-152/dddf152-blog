(()=>{
'use strict'
function node(tag,cls,text){
  const n=document.createElement(tag)
  if(cls)n.className=cls
  if(text!==undefined)n.textContent=text
  return n
}
function button(text,fn,cls=''){
  const b=node('button',cls,text);b.type='button';b.onclick=fn;return b
}
const stamp=d=>d.replaceAll('-','.')
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
function mountDiary(host,signal,manage){
  const owner=!!manage
  async function read(id){
    if(owner)return manage(id)
    const r=await fetch('/api/diary'+(id?'?id='+encodeURIComponent(id):''),{signal,cache:'no-store'})
    if(!r.ok)throw Error(r.status===404?'日记已转为私密或已移除。':'暂时无法读取日记，请重试。')
    return r.json()
  }
  const root=node('div','dy'),sky=node('div','dy-sky'),head=node('div','dy-head')
  const count=node('small','dy-count','…'),tip=node('div','dy-hint')
  const map=node('div','dy-map'),field=node('div','dy-field'),bar=node('div','dy-bar')
  const list=node('div','dy-grid'),status=node('p','dy-status'),query=node('input','dy-search')
  const dialog=node('dialog','dy-dialog')
  status.setAttribute('role','status')
  head.append(node('span','','10　/　DIARY　·　152 Hz'),node(owner?'h2':'h1','',owner?'我的日记':'日记星图'),count)
  map.append(field);sky.append(head,map,tip)
  query.type='search';query.placeholder='搜索日期、标题、心情或开头';query.setAttribute('aria-label','搜索日记')
  const refresh=button('刷新',reload,'dy-small')
  if(owner){
    const link=node('a','dy-link','访客星图 ↗')
    link.href='/explore/diary/';link.target='_blank';link.rel='noopener'
    bar.append(button('＋ 写日记',()=>edit(), 'dy-primary'),link)
  }
  bar.append(query,refresh)
  root.append(sky,bar,status,list,dialog);host.replaceChildren(root)
  const past=owner?window.rewind(root,'日记',openEntry):null
  if(past)bar.after(past.box)
  let items=[],points=[],cards=[],selected='',seq=0,opening=0,dirty=false,busy=false,frame=0
  const label=p=>stamp(p.day)+(p.title?' · '+p.title:'')+(p.mood?' · '+p.mood:'')
  const resetTip=()=>{tip.textContent=items.length?'选择一颗星，读那天的日记。':owner?'写下第一篇日记，点亮第一颗星。':'还没有公开的日记。'}
  function highlight(i){
    if(selected!==''){
      points[selected]?.classList.remove('dy-hot')
      cards[selected]?.classList.remove('dy-hot')
    }
    selected=i
    if(i===''){resetTip();return}
    points[i]?.classList.add('dy-hot')
    cards[i]?.classList.add('dy-hot')
    tip.textContent=label(items[i])
  }
  function bind(n,i){
    n.onpointerenter=n.onfocus=()=>highlight(i)
    n.onpointerleave=n.onblur=()=>highlight('')
    n.onclick=()=>openEntry(items[i])
  }
  // Place each UUID in a stable, collision-free cell, then join entries in date order.
  let plottedWidth=0
  function plot(){
    const width=map.clientWidth
    if(!width||width===plottedWidth)return
    plottedWidth=width
    const cols=Math.max(1,Math.floor(width/46)),height=Math.max(width>640?326:294,Math.ceil(items.length/cols)*46)
    const rows=Math.floor(height/46),cells=rows*cols,used=new Set(),path=[]
    field.style.height=height+'px'
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('aria-hidden','true')
    const line=document.createElementNS(svg.namespaceURI,'polyline')
    svg.append(line)
    points.forEach((b,i)=>{
      let seed=2166136261
      for(const c of items[i].id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0
      let slot=seed%cells
      while(used.has(slot))slot=(slot+1)%cells
      used.add(slot)
      const x=(slot%cols+.5)*width/cols,y=(Math.floor(slot/cols)+.5)*height/rows
      b.style.left=x+'px';b.style.top=y+'px'
      path.push(x.toFixed(1)+','+y.toFixed(1))
    })
    line.setAttribute('points',path.join(' '))
    field.querySelector('svg')?.remove();field.prepend(svg)
  }
  const resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(plot)})
  resize.observe(map)
  function filter(){
    const q=query.value.trim().toLowerCase()
    let total=0
    items.forEach((p,i)=>{
      const hit=!q||[p.day,label(p),p.excerpt].join(' ').toLowerCase().includes(q)
      cards[i].hidden=!hit
      points[i].classList.toggle('dy-dim',!hit)
      if(hit)total++
    })
    status.textContent=q?'匹配 '+total+' 篇':owner?'仅自己可见的日记不会出现在访客星图。':''
  }
  query.oninput=filter
  function render(){
    field.replaceChildren();list.replaceChildren()
    selected='';resetTip()
    count.textContent=items.length+' 篇'+(owner?'　/　'+items.filter(p=>p.visible).length+' 篇公开':'')
    points=[];cards=[]
    items.forEach((p,i)=>{
      const star=button('',null,'dy-star')
      star.setAttribute('aria-label',label(p)+'，第 '+(i+1)+' 篇')
      star.style.setProperty('--size',Math.min(13,5+Math.sqrt(p.words)*.24)+'px')
      star.style.setProperty('--delay',-(i*1.37%5)+'s')
      const card=button('',null,'dy-card'),top=node('span','dy-top')
      top.append(node('time','',stamp(p.day)),node('span','',owner?(p.visible?'公开':'仅自己'):'✦'))
      card.append(top)
      if(p.title)card.append(node('strong','',p.title))
      card.append(node('span','dy-excerpt',p.excerpt),node('span','dy-bottom',(p.mood||'')+'　↗'))
      if(owner&&p.visible){star.classList.add('dy-public');card.classList.add('dy-public')}
      bind(star,i);bind(card,i)
      points.push(star);cards.push(card)
      field.append(star);list.append(card)
    })
    past?.set(items.map(p=>({item:p,date:p.day,title:p.title||p.excerpt||'日记',group:p.visible?'公开':'仅自己',state:p.mood,detail:p.excerpt,action:'阅读'})))
    plottedWidth=0;plot();filter()
  }
  async function reload(){
    const id=++seq
    refresh.disabled=true;status.textContent='正在读取日记…';past?.message(status.textContent)
    try{
      const result=await read()
      if(signal.aborted||id!==seq)return
      items=result.items;render()
    }catch(e){if(!signal.aborted&&id===seq){status.textContent=e.message;past?.message('日记读取失败。'+e.message)}}
    finally{if(id===seq)refresh.disabled=false}
  }
  past?.refreshWith(reload)
  function close(){
    if(busy||dirty&&!confirm('放弃本次未保存的修改？'))return
    dirty=false;opening++;dialog.close();dialog.replaceChildren()
  }
  dialog.oncancel=e=>{e.preventDefault();close()}
  function show(...content){
    const x=button('关闭 ×',close,'dy-close')
    dialog.replaceChildren(x,...content)
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  async function openEntry(entry){
    const id=++opening
    show(node('p','','读取中…'))
    try{
      const p=await read(entry.id)
      if(signal.aborted||id!==opening)return
      const header=node('div','dy-date',stamp(p.day)+(p.mood?'　/　'+p.mood:''))
      const title=node('h2','',p.title||'日记')
      const body=node('div','dy-body',p.body)
      const tools=node('div','dy-actions')
      if(owner)tools.append(node('small','',p.visible?'已公开':'仅自己可见'),button('编辑日记',()=>edit(p),'dy-primary'))
      show(header,title,body,tools)
      dialog.setAttribute('aria-label',label(p))
    }catch(e){if(!signal.aborted&&id===opening){show(node('p','',e.message));reload()}}
  }
  function edit(p={}){
    if(!owner||busy)return
    const form=node('form','dy-form')
    const add=(name,label,max,kind='text')=>{
      const wrap=node('label','',label),input=node(kind==='area'?'textarea':'input')
      if(kind!=='area')input.type=kind
      input.name=name;input.value=p[name]||''
      if(max)input.maxLength=max
      wrap.append(input);form.append(wrap);return input
    }
    const day=add('day','日期',0,'date')
    if(!p.id)day.value=today()
    const mood=add('mood','心情 / 天气（选填）',24)
    const title=add('title','标题（选填）',100)
    const body=add('body','正文',30000,'area')
    day.required=body.required=true;body.placeholder='今天，想记住什么？'
    const msg=node('small','dy-feedback',p.visible?'这篇日记已公开。':'仅自己可见，公开后才会进入访客星图。')
    msg.setAttribute('role','status')
    const tools=node('div','dy-actions')
    const privateSave=button(p.visible?'转为私密并保存':'保存为私密',()=>submit('save',false),'dy-primary')
    const publish=button(p.visible?'更新公开日记':'公开发布',()=>submit('save',true),'dy-out')
    if(p.id)tools.append(button('删除',()=>submit('delete',false),'dy-remove'))
    tools.append(privateSave,publish);form.append(msg,tools)
    form.onsubmit=e=>e.preventDefault()
    form.oninput=()=>{dirty=true}
    dialog.setAttribute('aria-label',p.id?'编辑日记':'写日记')
    show(node('h2','',p.id?'编辑日记':'写日记'),form)
    body.focus({preventScroll:true})
    async function submit(action,visible){
      if(busy)return
      if(action==='delete'){
        if(!confirm('永久删除这篇日记？删除后无法在日记列表中恢复。'))return
      }else{
        if(!form.reportValidity())return
        if(!body.value.trim()){msg.textContent='请写下正文。';return}
        if(visible&&!p.visible&&!confirm('确认公开这篇日记？所有访客都能阅读完整内容。'))return
      }
      busy=true;tools.inert=true;msg.textContent='正在保存…'
      form.inert=true
      try{
        await manage(null,{action,id:p.id||'',version:p.version||0,day:day.value,title:title.value,mood:mood.value,body:body.value,visible})
        if(signal.aborted)return
        busy=false;dirty=false;close();query.value=''
        await reload()
      }catch(e){msg.textContent=e.message}
      finally{busy=false;tools.inert=false;form.inert=false}
    }
  }
  if(!owner)window.addEventListener('pageshow',e=>{
    if(!e.persisted)return
    close();items=[];render();reload()
  },{signal})
  if(owner)window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}},{signal})
  signal.addEventListener('abort',()=>{
    resize.disconnect();cancelAnimationFrame(frame);opening++;seq++
    dialog.close();root.remove();items=[];cards=[];points=[]
  },{once:true})
  reload()
}
window.mountDiary=mountDiary
window.blogPage?.(signal=>{
  const host=document.getElementById('diary-public')
  if(host)mountDiary(host,signal)
})
})()

(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const el=(tag,t='',cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=t;return n}
const link=(text,href,cls='')=>{const a=el('a',text,cls);a.href=href;return a}
const url=p=>'/article/'+p.id+'/'
const day=t=>new Date(new Date(t).getTime()+28800000).toISOString().slice(0,10)
const split=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean)
const today=day(Date.now()),dateSeed=Math.floor((Date.now()+28800000)/86400000)
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b}
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
const save=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
function order(str,entries){
  const known=new Map(entries),seen=new Set()
  for(const raw of (str||'').split(',')){
    const key=raw.replace(/^[-+]/,'')
    if(!known.has(key)||seen.has(key))continue
    const node=known.get(key)
    node.hidden=raw.startsWith('-')||(!raw.startsWith('+')&&node.dataset.empty==='1')
    node.style.order=seen.size;seen.add(key)
  }
  for(const [k,node] of entries)if(!seen.has(k)){node.style.order=seen.size;seen.add(k);node.hidden=node.dataset.empty==='1'}
}
function front(signal){
  const data=JSON.parse($('#folio-index')?.textContent||'[]')
  const articles=data.filter(p=>p.kind==='article'),project=data.find(p=>p.kind==='projects')
  const main=$('main'),home=$('.journal-home .dashboard')
  const nav=all('header nav a').map(n=>[n.textContent.trim(),n])
  const mobile=matchMedia('(max-width:680px)')
  let config={}
  let place=()=>{}
  function arrange(){
    if(document.querySelector('header nav'))document.querySelector('header nav').classList.toggle('custom-order',!!config.nav)
    const labels=split(config.labels)
    order(config.nav,nav)
    for(const [name,n] of nav)n.textContent=labels.find(t=>t.startsWith(name+'='))?.split('=')[1]?.slice(0,8)||name
    place()
  }
  if(home){
    const feature=$('.deck.feature'),desk=$('.desk-status'),grid=$('.home-grid'),profile=$('.author-pane')
    const articlesBox=$('#articles'),hero=$('.hero')
    const orbit=el('div','','df-orbit');orbit.setAttribute('aria-hidden','true')
    orbit.append(el('i'),el('i'),el('i'));hero.append(orbit)
    if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)
      hero.addEventListener('pointermove',e=>orbit.style.translate=((e.clientX/innerWidth-.5)*18)+'px '+((e.clientY/innerHeight-.3)*12)+'px',{signal})
    const counts=$('.author-counts'),stats=el('span','','word-total'),words=articles.reduce((sum,p)=>sum+(p.words||0),0)
    stats.append(el('strong',words.toLocaleString('zh-CN')),'创作字数')
    stats.title='约 '+articles.reduce((sum,p)=>sum+p.minutes,0)+' 分钟阅读'
    if(words)counts.append(stats)
    const daily=link('','/read/daily/','df-daily')
    daily.append(el('small','DAILY EDITION　/　'+today),el('strong','每日选刊 ↗'))
    const series=el('section','','df-library'),books=el('section','','df-library')
    const fragment=el('section','','df-fragment'),bookmarks=el('section','','df-library')
    const shelf=read('df.shelf',[])
    bookmarks.append(el('h2','本机收藏'))
    for(const p of shelf)if(/^\/article\/\d+\/$/.test(p.path))bookmarks.append(link(p.title+' ↗',p.path))
    grid.prepend(daily)
    const extras=[['daily',daily],['photos',$('.deck.gallery')],['notes',$('.deck.notes')],['projects',$('.projects-card')]]
    const sections=[['hero',hero],['feature',feature],['articles',articlesBox],['fragment',fragment],['series',series],['books',books],['saved',bookmarks],['extras',grid],['profile',profile],['status',desk]]
    for(const [,n] of sections)if(n!==hero)n.classList.add('wrap')
    home.before(feature,articlesBox,fragment,series,books,bookmarks,grid,profile,desk)
    home.hidden=true
    main.classList.add('front-page')
    const status=$('.strip-status')
    const auto=(node,empty)=>node.dataset.empty=empty?'1':'0'
    auto(bookmarks,!shelf.length)
    auto(extras[1][1],!!$('.sample-wall'))
    auto(extras[2][1],!data.some(p=>p.kind==='moment'))
    auto(extras[3][1],!project)
    if(project){
      const card=extras[3][1]
      card.querySelector('h2').textContent=project.title
      card.querySelector('p').textContent=project.stage||project.summary
    }
    const fragments=data.filter(p=>p.fragment&&!p.link)
    auto(fragment,!fragments.length)
    if(fragments.length){
      let i=dateSeed%fragments.length
      function change(){
        const p=fragments[i++%fragments.length]
        fragment.replaceChildren(el('small','FRAGMENT / '+String(i).padStart(3,'0')),el('blockquote',p.fragment),link('《'+p.title+'》 ↗',url(p)))
        if(fragments.length>1)fragment.append(button('换一句',change))
      }
      change()
    }
    const mark=$('.hero-telemetry')
    if(mark)mark.append(link('浏览文章 ↓','/#articles','df-jump'))
    const info=el('section','','df-info')
    articlesBox.before(info)
    info.hidden=true
    function library(){
      info.hidden=true
      const titles=[...new Set(data.map(p=>p.series).filter(Boolean))]
      series.replaceChildren(el('h2','写作专题'))
      const current=new URL(location.href).searchParams.get('series')
      for(const title of titles){
        const [name,desc,state,cover]=split(config.collections).map(x=>x.split('|')).find(x=>x[0]===title)||[title]
        const a=link('','/?series='+encodeURIComponent(name)+'#articles')
        a.append(el('strong',title+'　↗'),el('small',[state,desc].filter(Boolean).join('　')))
        if(/^https:\/\/|^\/api\/images\//.test(cover||'')){
          const img=new Image();img.loading='lazy';img.alt='';img.src=cover;a.prepend(img)
        }
        series.append(a)
        if(current===title){info.hidden=false;info.replaceChildren(el('h2',name),el('p',desc||''))}
      }
      auto(series,!titles.length)
      books.replaceChildren(el('h2','阅读书架'))
      for(const row of split(config.books)){
        const [name,author,state,notes,id,cover,...rest]=row.split('|')
        const n=el('details'),sum=el('summary',name+'　'+(author||''))
        if(/^https:\/\/|^\/api\/images\//.test(cover||'')){const img=new Image();img.src=cover;img.alt='';img.loading='lazy';sum.prepend(img)}
        n.append(sum,el('small',[state,...rest].filter(Boolean).join(' · ')),el('p',notes||''))
        const p=articles.find(p=>String(p.id)===id||p.title===id)
        if(p)n.append(link('阅读书评 ↗',url(p)))
        books.append(n)
      }
      auto(books,!config.books)
    }
    function featured(){
      const picked=(!config.featureUntil||config.featureUntil>=today)&&articles.find(x=>String(x.id)===config.feature)
      const p=picked||articles.find(x=>x.pin)||articles[0]
      auto(feature,!p)
      if(!p)return
      feature.dataset.category=p.category
      const a=link('',url(p),'sheet'),copy=el('div','','sheet-copy')
      const cover=picked&&config.featureCover||p.cover
      if(cover){
        const image=new Image();image.src=cover;image.alt='';image.style.objectPosition='center '+(Number(config.featureY||50))+'%';a.append(image)
      }else{
        const art=el('div','','df-art')
        art.setAttribute('aria-hidden','true')
        art.append(el('i'),el('i'),el('i'),el('b',String(p.id-1e12).padStart(3,'0')))
        a.append(art)
      }
      copy.append(el('div',(picked||p.pin?'01  /  作者推荐':'01  /  最新文章')+'　　'+day(p.published)+'　·　'+p.minutes+' MIN','sheet-info'),el('h2',picked&&config.featureTitle||p.title))
      const sub=picked&&config.featureSubtitle||p.subtitle
      if(sub||config.showSummary)copy.append(el('p',sub||p.summary))
      copy.append(el('span','阅读全文　↗','feature-open'))
      a.append(copy);feature.replaceChildren(a)
    }
    place=()=>{
      featured();library()
      const sequence=mobile.matches&&config.mobile?config.mobile:config.modules
      order(sequence,sections.concat(extras))
      if(new URLSearchParams(location.search).toString()){articlesBox.hidden=false;articlesBox.style.order=0}
      grid.hidden=grid.hidden||extras.every(([,node])=>node.hidden)
      if(config.nav){
        const links=nav.filter(([,n])=>!n.hidden)
        if(!links.length)nav[0][1].hidden=false
      }
      info.style.order=articlesBox.style.order
      grid.classList.toggle('mini',config.compact==='mini')
      if(status)status.replaceChildren(el('i'),config.status||'ARCHIVIST')
      const signs=config.signMode==='fragment'?fragments.map(p=>p.fragment):split(config.signs)
      if(signs.length&&config.signMode&&config.signMode!=='fixed'){
        const text=signs[config.signMode==='random'?Math.floor(Math.random()*signs.length):dateSeed%signs.length]
        let node=$('.site-signature')
        if(!node){node=el('p','','site-signature');$('.id-name').after(node)}
        node.textContent=text
      }
      for(const k of ['day','night']){
        if(config[k])hero.style.setProperty('--custom-'+k,'url("'+config[k]+'")')
        else hero.style.removeProperty('--custom-'+k)
        hero.classList.toggle('bg-'+k,!!config[k])
      }
    }
    place()
    if(location.hash==='#articles')requestAnimationFrame(()=>{if(!signal.aborted)articlesBox.scrollIntoView({behavior:'instant'})})
  }
  window.addEventListener('df-profile',e=>{config=e.detail.layout||{};arrange()},{signal})
  mobile.addEventListener('change',arrange,{signal})
}

function reader(signal){
  const article=$('article.panel'),prose=$('article.panel .prose')
  if(!article||!prose)return
  const path=location.pathname, key='df.read.'+path, prior=read(key,{}),title=article.querySelector(':scope > h1')?.textContent||document.title
  const btn=$('#font-cycle'),nav=el('div','','read-tools'),settings=el('dialog','','read-prefs')
  const head=all('article .prose :is(h1,h2,h3,h4)')
  const set=button('排版',()=>settings.showModal()),focus=button('沉浸',toggle),percent=el('small','0%')
  const toc=button('目录',()=>index.showModal()),index=el('dialog','','read-prefs chapters')
  function toggle(){
    const active=document.body.classList.toggle('deep-read')
    focus.textContent=active?'退出':'沉浸'
    wake()
  }
  let hide
  function wake(){
    clearTimeout(hide)
    nav.classList.remove('quiet')
    if(document.body.classList.contains('deep-read'))hide=setTimeout(()=>nav.classList.add('quiet'),3000)
  }
  document.addEventListener('pointermove',wake,{signal,passive:true})
  document.addEventListener('pointerdown',wake,{signal,passive:true})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('dialog[open]')&&document.body.classList.contains('deep-read'))toggle()
  },{signal})
  index.append(button('关闭 ×',()=>index.close()),el('h3','文章目录'))
  const entries=head.map(h=>{
    const b=button(h.textContent,()=>{index.close();h.scrollIntoView();history.replaceState(history.state,'','#'+h.id)})
    b.style.paddingLeft=(Number(h.tagName[1])-1)*12+'px';index.append(b);return b
  })
  const shelf=read('df.shelf',[])
  const saved=()=>shelf.some(x=>x.path===path)
  const star=button(saved()?'已收藏':'收藏',()=>{
    if(saved())shelf.splice(shelf.findIndex(x=>x.path===path),1)
    else shelf.unshift({title,path})
    save('df.shelf',shelf);star.textContent=saved()?'已收藏':'收藏'
  })
  if(head.length)nav.append(toc)
  nav.append(set,focus,star,percent)
  document.body.append(nav,settings,index)
  if(btn){btn.textContent='阅读设置';btn.onclick=set.onclick}
  const start={font:'宋体',size:innerWidth<680?18:19,space:1.98,width:720,bg:'跟随主题'}
  let prefs={...start,...read('df.prefs',{})}
  const fonts={'黑体':'var(--font-body)','宋体':'"Songti SC","Noto Serif SC",SimSun,serif','楷体':'"Kaiti SC",KaiTi,STKaiti,serif'}
  const colors={'跟随主题':['',''],'白纸':['#fff','#161b2b'],'米白':['#f6f0df','#322b1e'],'浅灰':['#e3e8ed','#0d1930'],'墨黑':['#0b1222','#e6edf7']}
  function apply(){
    const s=article.style
    s.setProperty('--reading',fonts[prefs.font]||fonts['宋体'])
    s.setProperty('--point',prefs.size+'px');s.setProperty('--leading',prefs.space)
    s.setProperty('--column',prefs.width+'px')
    const [bg,ink]=colors[prefs.bg]||['','']
    s.backgroundColor=bg;s.color=ink
    if(bg){s.setProperty('--ink',ink);s.setProperty('--paper',bg);s.setProperty('--muted',ink)}else for(const p of ['--ink','--paper','--muted'])s.removeProperty(p)
    save('df.prefs',prefs)
  }
  function controls(){
    settings.replaceChildren(button('关闭 ×',()=>settings.close()),el('h3','阅读设置'))
    for(const [k,label,options] of [['font','字体',Object.keys(fonts)],['size','字号',[16,17,18,19,20,21,22,24,26]],['space','行距',[1.65,1.85,1.98,2.1,2.3]],['width','正文宽度',[600,680,720,760,840]],['bg','纸张',Object.keys(colors)]]){
      const row=el('label',label),input=el('select')
      for(const v of options)input.add(new Option(v,v))
      input.value=prefs[k];input.onchange=()=>{prefs[k]=input.value;apply()}
      row.append(input);settings.append(row)
    }
    const consent=el('label','分享匿名阅读统计'),check=el('input');check.type='checkbox'
    check.checked=read('df.opt',false);check.onchange=()=>save('df.opt',check.checked)
    consent.append(check);settings.append(consent,el('small','默认关闭。开启后记录阅读时长、进度、设备类型、来源类别与分享点击，用每日标识去重。'))
    settings.append(button('恢复默认',()=>{prefs={...start};apply();controls()}))
  }
  controls();apply()
  const meter=$('.progress')
  let frame=0,active=-1,touched=false,shared=false,writing=0,seconds=0,last=Date.now()
  function scroll(){
    frame=0
    const r=prose.getBoundingClientRect()
    const progress=Math.max(0,Math.min(100,Math.round((innerHeight-r.top)*100/Math.max(1,r.height))))
    const locationY=innerHeight*.32
    let lo=0,hi=head.length
    while(lo<hi){
      const mid=(lo+hi)>>>1
      if(head[mid].getBoundingClientRect().top<locationY)lo=mid+1
      else hi=mid
    }
    const h=head[lo-1],offset=touched&&h?locationY-h.getBoundingClientRect().top:0
    if(percent.textContent!==progress+'%'){
      percent.textContent=progress+'%'
      if(meter)meter.style.transform='scaleX('+progress/100+')'
    }
    if(active!==lo-1){
      entries[active]?.classList.remove('here')
      active=lo-1
      entries[active]?.classList.add('here')
    }
    if(touched){
      const snapshot={percent:progress,ratio:(locationY-r.top)/r.height,chapter:h?.textContent,offset}
      clearTimeout(writing);writing=setTimeout(()=>save(key,snapshot),220)
    }
  }
  scroll()
  window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scroll)},{signal,passive:true})
  for(const ev of ['wheel','touchmove','keydown'])window.addEventListener(ev,()=>touched=true,{signal,passive:true})
  const share=article.querySelector('[data-share]')
  if(share)share.addEventListener('click',()=>shared=true,{signal})
  const readingTimer=setInterval(()=>{const t=Date.now();if(!document.hidden)seconds+=Math.min(t-last,2000);last=t},1000)
  function report(){
    if(!read('df.opt',false)||!navigator.onLine||seconds<3000)return
    let id;try{id=localStorage.getItem('journal.reader.v1')}catch{return}
    if(!id)return
    const source=document.referrer?(document.referrer.startsWith(location.origin+'/')?'站内':'站外'):'直接'
    fetch('/api/community?topic=article-'+path.split('/')[2],{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Reader':id},body:JSON.stringify({action:'visit',mobile:innerWidth<700,source,shared,seconds:Math.round(seconds/1000),progress:parseInt(percent.textContent)})}).catch(()=>{})
  }
  addEventListener('pagehide',report,{signal})
  if(prior.percent>4&&prior.percent<97&&!location.hash){
    const resume=el('div','上次读至 '+prior.percent+'%　','resume')
    resume.append(button('继续阅读',()=>{
      resume.remove()
      const h=head.find(n=>n.textContent===prior.chapter)
      const r=prose.getBoundingClientRect()
      scrollBy(0,(h?h.getBoundingClientRect().top+prior.offset:r.top+r.height*prior.ratio)-innerHeight*.32)
      touched=true
    }),button('从头开始',()=>{resume.remove();save(key,{});scrollTo(0,0)}))
    prose.before(resume)
  }
  for(const ref of prose.querySelectorAll('a[href^="#fn-"]')){
    const note=document.getElementById(ref.hash.slice(1))
    if(!note)continue
    ref.title=note.textContent
    ref.onclick=e=>{
      e.preventDefault()
      const d=el('dialog','','read-prefs')
      d.append(button('关闭 ×',()=>d.close()),el('p',note.textContent),button('查看文末注释',()=>{d.close();note.scrollIntoView()}))
      d.onclose=()=>d.remove();document.body.append(d);d.showModal()
    }
  }
  const tail=el('section','','df-tail'),neighbors=$('.neighbors')
  tail.append(el('small','✦　 END OF TEXT　 /　 DDDF152'))
  prose.after(tail)
  fetch('/api/articles',{signal}).then(r=>r.json()).then(({items})=>{
    if(signal.aborted||!items)return
    const current=items.find(x=>url(x)===path)
    if(!current)return
    const list=items.filter(x=>x.kind===current.kind)
    const i=list.indexOf(current)
    if(neighbors)for(const [j,label] of [[i+1,'上一篇'],[i-1,'下一篇']])if(list[j])neighbors.append(link(label+' · '+list[j].title,url(list[j])))
    if(current.changeNote)tail.append(el('p','修订说明　'+current.changeNote))
    const explicit=(current.related||'').split(/[，,]/).map(x=>x.trim())
    const score=x=>100*Number(explicit.includes(String(x.id))||explicit.includes(x.title))+20*Number(!!x.series&&x.series===current.series)+5*(x.tags||[]).filter(t=>current.tags.includes(t)).length+Number(x.category===current.category)
    const related=items.filter(p=>p!==current&&score(p)>0&&p.kind==='article'&&!neighbors?.querySelector('a[href="'+url(p)+'"]')).sort((a,b)=>score(b)-score(a)).slice(0,3)
    if(related.length){tail.append(el('h3','延伸阅读'));for(const r of related)tail.append(link(r.title+' ↗',url(r)))}
  }).catch(()=>{})
  signal.addEventListener('abort',()=>{report();clearInterval(readingTimer);clearTimeout(hide);cancelAnimationFrame(frame);document.body.classList.remove('deep-read');nav.remove();settings.remove();index.remove()},{once:true})
}

function galaxy(signal){
  const sky=$('#memory'),stars=all('#memory a')
  if(!sky||!stars.length)return
  const coords=[],stage=$('.lab-stage'),key='df.sky.'+location.pathname
  const control=el('details','','galaxy-tools'),box=el('div'),year=el('select'),cat=el('select'),search=el('input'),time=el('input'),caption=el('small')
  const canvas=el('canvas'),ctx=canvas.getContext('2d')
  const dates=[...new Set(stars.map(n=>n.dataset.day))].sort()
  const types={essay:'长文',life:'随笔',book:'读书',thought:'哲思',cinema:'映像',people:'人物',literature:'文学'}
  const viewport=el('div','','universe')
  sky.before(control,viewport);viewport.append(sky);sky.prepend(canvas)
  control.append(el('summary','观测　＋'),box)
  search.type='search';search.placeholder='按标题定位';search.setAttribute('aria-label','按标题定位')
  year.add(new Option('全部年份',''));cat.add(new Option('全部分类',''))
  for(const y of new Set(dates.map(t=>t.slice(0,4))))year.add(new Option(y,y))
  for(const c of new Set(stars.map(n=>n.classList[0])))cat.add(new Option(types[c]||c,c))
  time.type='range';time.min=0;time.max=dates.length-1;time.value=time.max;time.setAttribute('aria-label','回溯至')
  let [x,y,z]=read(key,[0,0,1]),selected=null,interval
  const tags=n=>JSON.parse(n.dataset.labels||'[]')
  let seed=0
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const n of [...stars].reverse()){
    seed=Number(n.pathname.split('/')[2])>>>0
    rand();rand()
    let a,b
    for(let j=0;j<150;j++){
      a=.12+.76*rand();b=.14+.67*rand()
      if(!coords.some(c=>Math.hypot(c[0]-a,c[1]-b)<.25/(1+j/48)))break
    }
    coords.push([a,b])
    n.style.left=a*100+'%';n.style.top=b*100+'%'
    const tint={thought:10,literature:0,cinema:45,people:162,life:-30}
    n.style.setProperty('--rotate',(tint[n.className]||0)+'deg')
    n.onmouseenter=n.onfocus=()=>draw(n)
    n.onmouseleave=n.onblur=()=>draw(null)
    n.addEventListener('click',()=>{save(key,[x,y,z]);draw(n)})
  }
  function draw(node){
    selected=node;canvas.width=sky.clientWidth;canvas.height=sky.clientHeight
    if(!node||node.hidden)return
    ctx.strokeStyle='rgba(158,205,255,.38)';ctx.lineWidth=.8;ctx.setLineDash([3,6])
    const match=new Set(tags(node))
    for(const n of stars)if(!n.hidden&&n!==node&&tags(n).some(t=>match.has(t))){
      ctx.beginPath();ctx.moveTo(node.offsetLeft,node.offsetTop);ctx.lineTo(n.offsetLeft,n.offsetTop);ctx.stroke()
    }
  }
  function move(){
    z=Math.min(6,Math.max(.65,z))
    const w=viewport.clientWidth*z*.55,h=viewport.clientHeight*z*.55
    x=Math.max(-w,Math.min(x,w));y=Math.max(-h,Math.min(y,h))
    sky.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
    sky.style.setProperty('--inv',1/z)
  }
  function filter(){
    for(const n of stars)n.hidden=!(n.dataset.day.startsWith(year.value)&&(!cat.value||n.classList.contains(cat.value))&&n.dataset.day<=dates[time.value]&&n.querySelector('strong').textContent.toLowerCase().includes(search.value.trim().toLowerCase()))
    caption.textContent='截至 '+dates[time.value]+'　/　'+stars.filter(n=>!n.hidden).length+' 篇'
    draw(null)
  }
  function locate(random){
    const visible=stars.filter(n=>!n.hidden)
    if(!visible.length)return
    const n=visible[random?Math.floor(Math.random()*visible.length):0]
    z=1.5;x=(sky.clientWidth/2-n.offsetLeft)*z;y=(sky.clientHeight/2-n.offsetTop)*z
    control.open=false;move();n.focus({preventScroll:true});draw(n)
  }
  for(const input of [time,year,cat,search])input.oninput=filter
  const play=button('回放',()=>{
    if(interval){stop();return}
    time.value=0;filter();play.textContent='暂停'
    interval=setInterval(()=>{time.stepUp();filter();if(time.value===time.max)stop()},1100)
  })
  function stop(){clearInterval(interval);interval=0;play.textContent='回放'}
  const reset=()=>{x=y=0;z=1;move();save(key,[x,y,z])}
  box.append(search,year,cat,button('定位',()=>locate(false)),button('随机',()=>locate(true)),button('复位',reset),time,caption,play,button('−',()=>{z/=1.25;move()}),button('+',()=>{z*=1.25;move()}))
  sky.ondblclick=reset
  viewport.onwheel=e=>{if(!stage.matches(':fullscreen,.expanded')&&!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();z*=Math.exp(-e.deltaY*.001);move()}
  const points=new Map()
  let dragged=false
  const distance=()=>{const [a,b]=[...points.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0}
  viewport.onpointerdown=e=>{dragged=false;points.set(e.pointerId,e)}
  viewport.onpointermove=e=>{
    const prev=points.get(e.pointerId)
    if(!prev)return
    const d=distance(),dx=e.x-prev.x,dy=e.y-prev.y
    if(!dragged&&!d&&Math.hypot(dx,dy)<5)return
    dragged=true;viewport.setPointerCapture(e.pointerId);points.set(e.pointerId,e)
    if(d)z*=distance()/d;else{x+=dx;y+=dy}
    move()
  }
  viewport.onpointerup=viewport.onpointercancel=e=>{points.delete(e.pointerId);save(key,[x,y,z])}
  viewport.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopPropagation()}},true)
  const ro=new ResizeObserver(()=>{move();draw(selected)});ro.observe(viewport)
  signal.addEventListener('abort',()=>{stop();ro.disconnect()},{once:true})
  filter();move()
}
function lyricPanel(audio,signal){
  const box=$('#song-lyrics'),list=$('#lyric-lines'),mode=$('#lyric-mode')
  if(!box)return ()=>{}
  let lines=[],active=-1,pending,holdUntil=0
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  function parse(raw){
    const offset=Number(raw.match(/\[offset:\s*([+-]?\d{1,8})\s*\]/i)?.[1]||0)
    const grouped=new Map()
    for(const line of raw.split(/\r?\n/)){
      const prefix=line.match(/^\s*((?:\[\d{1,3}:[0-5]?\d(?:[.:]\d{1,3})?\]\s*)+)/)
      if(!prefix)continue
      const value=line.slice(prefix[0].length).replace(/<\d{1,3}:\d{1,2}\.\d{1,3}>/g,'').trim()
      if(!value)continue
      for(const stamp of prefix[1].matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g)){
        const at=Math.max(0,(+stamp[1]*60+ +stamp[2])*1000+Number((stamp[3]||'').padEnd(3,'0'))-offset)
        if(!grouped.has(at))grouped.set(at,[])
        grouped.get(at).push(value)
      }
    }
    return Array.from(grouped,([at,text])=>({at,text:text.join('\n')})).sort((a,b)=>a.at-b.at)
  }
  function follow(force=false){
    if(!lines.length||!box.open)return
    const ms=Math.round(audio.currentTime*1000)
    let lo=0,hi=lines.length
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(lines[mid].at<=ms)lo=mid+1;else hi=mid
    }
    if(active===lo-1&&!force)return
    lines[active]?.node.removeAttribute('aria-current')
    active=lo-1
    const node=lines[active]?.node
    node?.setAttribute('aria-current','true')
    if(!force&&Date.now()<holdUntil)return
    list.scrollTo({top:node?node.offsetTop-(list.clientHeight-node.offsetHeight)/2:0,behavior:force||reduced.matches?'instant':'smooth'})
  }
  for(const name of ['wheel','touchstart','keydown'])list.addEventListener(name,()=>{holdUntil=Date.now()+4500},{signal,passive:true})
  audio.addEventListener('timeupdate',()=>follow(),{signal})
  audio.addEventListener('seeked',()=>follow(true),{signal})
  box.ontoggle=()=>follow(true)
  signal.addEventListener('abort',()=>pending?.abort(),{once:true})
  return async function load(button){
    pending?.abort()
    const ctrl=pending=new AbortController()
    lines=[];active=-1;holdUntil=0;list.scrollTop=0
    box.hidden=false;mode.textContent='读取中…';list.replaceChildren()
    try{
      const res=await fetch('/api/listening/lyrics/'+button.dataset.track,{signal:ctrl.signal})
      if(!res.ok)throw Error()
      const {lyrics,version}=await res.json()
      if(ctrl.signal.aborted)return
      if(String(version)!==button.dataset.version){mode.textContent='曲目已更新，请刷新页面';return}
      if(!lyrics.trim()){mode.textContent='暂无歌词';return}
      const parsed=parse(lyrics)
      if(!parsed.length||parsed.length>2500){
        mode.textContent='纯文本';list.textContent=lyrics;return
      }
      lines=parsed
      mode.textContent='同步 · 点击歌词跳转'
      const frag=document.createDocumentFragment()
      for(const row of lines){
        const node=row.node=el('button',row.text)
        node.type='button'
        node.onclick=()=>{
          if(!Number.isFinite(audio.duration))return
          holdUntil=0;audio.currentTime=Math.min(row.at/1000,audio.duration)
          follow(true)
        }
        frag.append(node)
      }
      list.append(frag);follow(true)
    }catch{
      if(ctrl.signal.aborted)return
      mode.textContent='加载失败'
      list.replaceChildren(buttonRetry())
      function buttonRetry(){const b=el('button','重新加载歌词');b.type='button';b.onclick=()=>load(button);return b}
    }
  }
}
function listening(signal){
  const audio=$('#listen-audio')
  if(!audio)return
  const showLyrics=lyricPanel(audio,signal)
  const rows=all('.listen-song'),deck=$('.player-deck'),hero=$('.listen-head')
  const state=$('#listen-state'),query=$('#listen-find')
  const buttons=rows.map(row=>row.querySelector('.listen-play'))
  let current=-1,request=0
  const wave=hero.querySelector('.listen-wave')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const progress=hero.querySelector('.record-progress')
  let playing=false,offscreen=false,swap
  function motion(){
    hero.classList.toggle('spinning',playing&&!audio.paused&&!audio.ended)
    hero.classList.toggle('frozen',document.hidden||offscreen)
  }
  if(wave){
    const bars=[4,8,6,14,10,6,18,24,12,5,11,17,8,12,20,15,10,6,15,12,5,9,6,3]
    wave.replaceChildren(...bars.map((h,i)=>{
      const bar=el('i')
      bar.style.height=h+'px'
      bar.style.setProperty('--beat',(530+(i*137)%420)+'ms')
      bar.style.animationDelay=(-i*83)+'ms'
      return bar
    }))
  }
  rows.slice(0,6).forEach((row,i)=>row.style.setProperty('--cue',i*45+'ms'))
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{offscreen=!entry.isIntersecting;motion()})
    observer.observe(hero)
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
  }
  document.addEventListener('visibilitychange',motion,{signal})
  function tick(){
    if(!progress)return
    const ratio=audio.duration>0&&Number.isFinite(audio.duration)?audio.currentTime/audio.duration:0
    progress.style.strokeDashoffset=String(100*(1-Math.min(1,ratio)))
  }
  for(const evt of ['timeupdate','durationchange','seeking','ended'])audio.addEventListener(evt,tick,{signal})
  signal.addEventListener('abort',()=>swap?.cancel(),{once:true})
  function filter(){
    const term=query.value.trim().toLowerCase()
    for(const row of rows)row.hidden=!row.querySelector('.listen-copy').textContent.toLowerCase().includes(term)
    const n=rows.filter(r=>!r.hidden).length
    $('#listen-count').textContent=n+' 首'
    $('#listen-none').hidden=!!n||!rows.length
    for(const id of ['#listen-prev','#listen-next'])$(id).disabled=n<2
  }
  function sync(){
    motion()
    buttons.forEach((b,i)=>{
      const active=i===current&&!audio.paused
      b.textContent=active?'Ⅱ 暂停':'▶ 播放'
      b.setAttribute('aria-pressed',String(active))
      b.setAttribute('aria-label',(active?'暂停 ':'播放 ')+rows[i].querySelector('h2').textContent)
      rows[i].classList.toggle('selected',i===current)
    })
  }
  async function play(i){
    if(i<0||!buttons[i])return
    const token=++request
    if(current===i&&!audio.paused){audio.pause();return}
    if(current!==i||audio.error){
      const direction=current>=0&&i<current?-1:1
      current=i;playing=false;motion()
      hero.classList.add('has-track')
      if(progress)progress.style.strokeDashoffset='100'
      swap?.cancel()
      if(!reduced.matches)swap=deck.querySelector('.now-playing').animate?.([
        {opacity:.15,transform:'translateX('+direction*14+'px)'},
        {opacity:1,transform:'translateX(0)'}
      ],{duration:340,easing:'cubic-bezier(.18,.8,.28,1)'})
      $('#track-name').textContent=rows[i].querySelector('h2').textContent
      $('#track-artist').textContent=rows[i].querySelector('.listen-artist').textContent
      audio.src=buttons[i].dataset.src
      showLyrics(buttons[i])
    }
    state.textContent='正在缓冲…'
    try{await audio.play()}catch(e){
      if(token===request&&!signal.aborted&&e.name!=='AbortError')state.textContent='暂时无法播放，请重试或选择其他曲目。'
    }
    sync()
  }
  function skip(step,repeat=true){
    const ids=rows.map((r,i)=>r.hidden?-1:i).filter(i=>i>=0)
    if(!ids.length)return
    const at=ids.indexOf(current)
    if(!repeat&&(at===-1||at===ids.length-1))return
    const next=at<0?0:(at+step+ids.length)%ids.length
    play(ids[next])
  }
  query.oninput=filter;filter()
  if(!rows.length){$('.listen-bar').hidden=true;return}
  deck.hidden=false
  $('#track-name').textContent='选择一首歌'
  $('#listen-prev').onclick=()=>skip(-1)
  $('#listen-next').onclick=()=>skip(1)
  buttons.forEach((b,i)=>b.onclick=()=>play(i))
  audio.onplaying=()=>{playing=true;state.textContent='';sync()}
  audio.onpause=()=>{playing=false;state.textContent='';sync()}
  audio.onwaiting=()=>{playing=false;motion();state.textContent='正在缓冲…'}
  audio.onerror=()=>{playing=false;state.textContent='音频不可用或浏览器不支持此格式。';sync()}
  audio.onended=()=>skip(1,false)
  signal.addEventListener('abort',()=>{request++;audio.pause();audio.removeAttribute('src');audio.load()},{once:true})
}
function channels(signal){
  listening(signal)
  const path=location.pathname,grid=$('.channel .tiles')
  document.body.dataset.channel=path.split('/')[2]||path.split('/')[1]
  if(!grid)return
  const tiles=Array.from(grid.querySelectorAll('.tile'))
  if(!tiles.length)return
  if(path.includes('friends')){
    const sites=tiles.map(t=>t.querySelector('a[href^="http"]')).filter(Boolean)
    if(sites.length)grid.before(button('随机拜访 ↗',()=>window.open(sites[Math.floor(Math.random()*sites.length)].href,'_blank','noopener,noreferrer')))
  }
  if(!path.includes('photowall'))return
  const tools=el('div','','actions gallery-tools')
  tools.append(button('瀑布流',()=>{grid.classList.toggle('waterfall');grid.append(...tiles)}),button('按拍摄日期',()=>{
    grid.classList.remove('waterfall')
    grid.append(...[...tiles].sort((a,b)=>(b.querySelector('[data-taken]')?.dataset.taken||'').localeCompare(a.querySelector('[data-taken]')?.dataset.taken||'')))
  }),button('画廊',()=>grid.querySelector('[data-photo]')?.click()))
  grid.before(tools)
  const img=$('#lightbox img')
  if(!img)return
  let x=0;img.ontouchstart=e=>x=e.touches[0].clientX
  img.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>50)$('#lightbox [data-photo-step="'+(dx<0?1:-1)+'"]')?.click()}
  img.ondblclick=()=>img.classList.toggle('zoomed')
}
window.blogPage(signal=>{
  const classic=document.body.classList.contains('journal-home')&&!$('#folio-index')
  const styles=$('link[data-folio]')
  if(styles)styles.media=classic?'not all':'all'
  delete document.body.dataset.channel
  if(classic)return
  front(signal);reader(signal);galaxy(signal);channels(signal)
  let prev=scrollY
  window.addEventListener('scroll',()=>{
    if(Math.abs(scrollY-prev)<12)return
    document.querySelector('header')?.classList.toggle('tucked',scrollY>180&&scrollY>prev&&!document.querySelector('header:focus-within'))
    prev=scrollY
  },{passive:true,signal})
})
})()

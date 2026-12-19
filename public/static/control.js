const control=window.dfControl=(()=>{
const $=byId
const library=(mode,body)=>call('?mode='+mode,body,'/api/studio/library')
const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){alert(e.message)}finally{b.disabled=false}};return b}
const field=(label,id,type='text',parent=$('layout-panel'))=>{
  const line=el('label',label),node=el(type==='area'?'textarea':Array.isArray(type)?'select':'input','')
  if(Array.isArray(type))for(const item of type)node.add(new Option(...(Array.isArray(item)?item:[item,item])))
  else if(type!=='area')node.type=type
  node.id=id;line.append(node);parent.append(line);return node
}
const encoder=new TextEncoder(),decoder=new TextDecoder()
const b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function derive(pass,salt){
  const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function encrypt(content,pass){
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pass,salt),encoder.encode(content))
  return JSON.stringify({format:'df-lock-1',salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(data))})
}
async function decrypt(content,pass){
  const {salt,iv,data}=JSON.parse(content)
  try{return decoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv)},await derive(pass,bytes(salt)),bytes(data)))}
  catch{throw Error('解密失败，请检查备份密码和文件。')}
}
function download(name,data,mime='application/octet-stream'){
  const a=el('a','');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function photo(file){
  if(file.type==='image/gif')return file
  if(file.size>20971520)throw Error('请使用小于 20 MB 的图片。')
  const img=await createImageBitmap(file)
  const ratio=Math.min(1,2400/Math.max(img.width,img.height))
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio))
  const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);img.close()
  const blob=await new Promise(resolve=>c.toBlob(resolve,file.type==='image/png'&&file.size<1048576?'image/png':'image/webp',.9))
  if(!blob||blob.size>5242880)throw Error('处理后超过 5 MB，请缩小图片。')
  return blob
}
async function upload(file){
  if(!file||file.size>5242880)throw Error('请使用不超过 5 MB 的图片。')
  const started=session
  const result=await fetch('/api/studio/image',{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant,'Content-Type':file.type},body:file})
  const r=await result.json()
  if(started!==session)throw Error('已退出。')
  if(!result.ok)throw Error(r.error)
  return r.url
}
async function getImage(path){
  const started=session
  const r=await fetch('/api/studio/image?path='+encodeURIComponent(path),{headers:{Authorization:'Bearer '+credential,'X-Grant':grant}})
  if(!r.ok||started!==session)throw Error('无法下载图片，请重新登录后再试。')
  return r.blob()
}
const modules={hero:'主视觉',feature:'重点文章',articles:'文章列表',fragment:'思想切片',series:'专题',books:'书架',saved:'本机收藏',extras:'栏目卡片',daily:'每日选刊',photos:'照片墙',notes:'动态',projects:'项目',profile:'作者信息',status:'时间栏'}
const nav=Object.fromEntries(['首页','动态','日记','每日选刊','照片墙','音乐','项目','友链','灵境','留言'].map(x=>[x,x]))
const layoutFields={},lists={},images={}
const area=$('layout-panel')
function group(title,inside=area){
  const d=el('details','');d.append(el('summary',title));const body=el('div','');body.className='control-fields';d.append(body);inside.append(d);return body
}
function config(k,t,type,parent){
  layoutFields[k]=field(t,'layout-'+k,type,parent);return layoutFields[k]
}
config('modernHome','开启新版首页（默认使用经典首页，仅影响首页布局）','checkbox',area)
area.append(el('small','新版首页启用后，首页模块排序、书架、专题和重点文章设置生效。保存后刷新首页查看。'))
const mode=group('作者状态与签名')
config('status','作者状态',['ARCHIVIST','WRITING','READING','THINKING','AWAY','RESTING'],mode)
config('signMode','签名方式',[['固定','fixed'],['随机','random'],['每日','daily'],['文章切片','fragment']],mode)
config('signs','轮换签名，每行一句','area',mode)
const feature=group('重点文章与封面')
const pick=config('feature','推荐文章',[['自动选择','']],feature)
config('featureUntil','推荐截止日期（北京时间）','date',feature)
config('featureTitle','自定义标题','text',feature)
config('featureSubtitle','自定义副标题','text',feature)
const crop=config('featureY','封面垂直取景','range',feature)
config('showSummary','无副标题时展示摘要','checkbox',feature)
const limit=config('limit','首页文章数（留空显示全部）','number',feature);limit.min=1;limit.max=9999
config('compact','卡片高度',[['正常','normal'],['紧凑','mini']],feature)
const pics=group('日间 / 夜间背景与重点封面')
for(const [k,name] of Object.entries({day:'日间',night:'夜间',featureCover:'推荐封面'})){
  const wrap=el('div',''),input=field(name,'bg-'+k,'file',wrap),sample=el('img','')
  input.accept='image/jpeg,image/png,image/webp,image/gif';sample.alt='';sample.hidden=true
  const state=images[k]={input,sample,url:'',object:''}
  const update=()=>{
    if(state.object)URL.revokeObjectURL(state.object)
    state.object=input.files[0]?URL.createObjectURL(input.files[0]):''
    sample.hidden=!(state.object||state.url)
    if(!sample.hidden)sample.src=state.object||state.url;else sample.removeAttribute('src')
  }
  input.onchange=update
  wrap.append(sample,btn('恢复默认',()=>{state.url=input.value='';update()}));pics.append(wrap)
}
crop.oninput=()=>images.featureCover.sample.style.objectPosition='center '+crop.value+'%'
function sortBox(id,title,options){
  const parent=group(title);parent.className='order-panel'
  parent.append(el('small','拖动调整顺序，或用箭头移动。自动模式会隐藏空模块。'))
  const host=el('div','');parent.append(host)
  lists[id]={options,host}
}
sortBox('modules','首页模块与卡片顺序',modules)
sortBox('mobile','手机端独立顺序',modules)
sortBox('nav','导航顺序与开关',nav)
const more=group('专题、阅读书架和栏目名称')
config('labels','导航别名，每行如「动态=近况」','area',more)
config('collections','专题，每行填写 专题名|简介|状态|封面网址。使用文章编辑器中的同名专题和顺序。','area',more)
config('books','书架，每行填写 书名|作者|状态及进度|摘录|关联文章标题|封面网址|出版社|日期|评分','area',more)
function renderOrder({options,host},value){
  const seq=(value||'').split(','),seen=new Set()
  host.replaceChildren()
  let drag
  for(const raw of [...seq,...Object.keys(options)]){
    const k=raw.replace(/^[-+]/,'')
    if(!Object.hasOwn(options,k)||seen.has(k))continue
    seen.add(k)
    const item=el('div','');item.dataset.key=k;item.draggable=true
    item.ondragstart=()=>{drag=item};item.ondragend=()=>drag=null
    item.ondragover=e=>e.preventDefault()
    item.ondrop=e=>{e.preventDefault();if(drag&&drag!==item)item.before(drag)}
    const select=el('select','')
    for(const [text,v] of [['自动',''],['显示','+'],['隐藏','-']])select.add(new Option(text,v))
    select.value=/^[-+]/.test(raw)?raw[0]:''
    const up=btn('↑',()=>item.previousElementSibling?.before(item))
    const down=btn('↓',()=>item.nextElementSibling?.after(item))
    item.append(el('span','⠿　'+options[k]),select,up,down)
    host.append(item)
  }
}
let layoutEpoch=0
function restore(data={}){
  const seq=++layoutEpoch
  for(const [k,n] of Object.entries(layoutFields)){
    if(n.type==='checkbox')n.checked=!!data[k]
    else n.value=data[k]||(k==='featureY'?'50':n.options?.[0]?.value||'')
  }
  for(const [k,v] of Object.entries(images)){v.input.value='';v.url=data[k]||'';v.input.onchange()}
  crop.oninput()
  for(const [k,list] of Object.entries(lists))renderOrder(list,data[k])
  pick.replaceChildren(new Option('自动选择',''))
  if(data.feature){pick.add(new Option('当前推荐 #'+data.feature,data.feature));pick.value=data.feature}
  if($('site-settings').open)call('',undefined,'/api/studio').then(({items})=>{
    if(seq!==layoutEpoch)return
    for(const p of items.filter(p=>p.kind==='article'&&p.published)){
      if(String(p.id)===data.feature)pick.options[1].text=p.title
      else pick.add(new Option(p.title,p.id))
    }
  }).catch(()=>{})
}
async function layout(){
  const data={}
  for(const [k,n] of Object.entries(layoutFields))data[k]=n.type==='checkbox'?n.checked:n.value
  for(const [k,v] of Object.entries(lists))data[k]=[...v.host.children].map(item=>item.querySelector('select').value+item.dataset.key).join(',')
  const started=session
  for(const [k,v] of Object.entries(images)){
    if(session!==started)throw Error('已退出。')
    data[k]=v.input.files[0]?await upload(v.input.files[0]):v.url
  }
  return data
}
for(const a of $('control-nav').querySelectorAll('a'))a.onclick=()=>{const dest=$(a.hash.slice(1));if(dest.tagName==='DETAILS')dest.open=true}
function chart(host,title,buckets){
  const m=Math.max(1,...Object.values(buckets))
  const wrap=el('section','');wrap.append(el('b',title));host.append(wrap)
  for(const [name,n] of Object.entries(buckets).slice(0,25)){
    const row=el('div',''),bar=el('meter','');bar.max=m;bar.value=n
    row.append(el('small',name),bar,el('strong',n.toLocaleString()));wrap.append(row)
  }
}
function groupBy(items,field,amount=()=>1){
  const output=Object.create(null)
  for(const x of items){const k=field(x);output[k]=(output[k]||0)+amount(x)}
  return output
}
const localDate=t=>new Date(Date.parse(t)+28800000).toISOString()
async function insights(host){
  const {posts,views,votes,logs,privateNotes}=await library('stats')
  const articles=posts.filter(x=>x.kind==='article'),words=p=>p.signature?.words||0
  host.replaceChildren(btn('刷新',()=>insights(host)),el('h3','公开文章　'+articles.length+' 篇　/　'+articles.reduce((a,p)=>a+words(p),0).toLocaleString()+' 字'))
  host.append(el('p','创作 '+new Set(articles.map(p=>localDate(p.published).slice(0,10))).size+' 天　最长 '+Math.max(0,...articles.map(words))+' 字'))
  const charts=el('div','');charts.className='df-charts';host.append(charts)
  const cats={essay:'长文',book:'读书',life:'随笔',literature:'文学',thought:'哲思',cinema:'映像',people:'人物'}
  chart(charts,'点赞',groupBy(votes,v=>posts.find(p=>'article-'+p.id===v.topic)?.title||v.topic,v=>v.total))
  chart(charts,'每月字数',groupBy(articles,p=>localDate(p.published).slice(0,7),words))
  chart(charts,'主题 · 篇数',groupBy(articles,p=>cats[p.category]||p.category))
  chart(charts,'历年字数',groupBy(articles,p=>localDate(p.published).slice(0,4),words))
  chart(charts,'发布时间（北京时间）',groupBy(articles,p=>localDate(p.published).slice(11,13)+' 时'))
  chart(charts,'标签',groupBy(articles.flatMap(p=>p.tags),x=>x))
  const dates=groupBy(articles,p=>localDate(p.published).slice(0,10))
  const heat=el('div','');heat.className='df-heat'
  for(let i=181;i>=0;i--){
    const d=new Date(Date.now()+28800000-i*86400000).toISOString().slice(0,10),n=dates[d]||0
    const cell=el('i','');cell.title=d+'　'+n+' 篇';cell.style.opacity=n?Math.min(1,.4+n*.2):.07;heat.append(cell)
  }
  host.append(el('h4','近 26 周创作足迹'),heat,el('h3','读者自愿分享的阅读样本'))
  const sum=k=>views.reduce((a,x)=>a+x[k],0)
  host.append(el('small','每日按文章与浏览器去重，最多显示最近 1200 条。停留和完成度均为估计值。'))
  if(views.length){
    host.append(el('p','平均停留 '+Math.round(sum('seconds')/views.length)+' 秒 · 读至末尾 '+Math.round(views.filter(x=>x.progress>=97).length*100/views.length)+'% · 分享点击 '+sum('shares')))
    const traffic=el('div','');traffic.className='df-charts';host.append(traffic)
    const dailyVisitors={}
    for(const v of views)(dailyVisitors[v.day]??=new Set()).add(v.visitor)
    chart(traffic,'每日独立浏览器',Object.fromEntries(Object.entries(dailyVisitors).map(([k,v])=>[k,v.size])))
    chart(traffic,'阅读趋势',groupBy(views,v=>v.day))
    chart(traffic,'文章',groupBy(views,v=>posts.find(p=>'article-'+p.id===v.topic)?.title||'其他'))
    chart(traffic,'设备',groupBy(views,v=>v.device));chart(traffic,'来源',groupBy(views,v=>v.source))
  }
  host.append(el('h3','仅博主可见的留言 · '+privateNotes.length))
  for(const m of privateNotes)host.append(el('b',m.nickname+' · '+topicName(m.topic)),when(m.created),el('p',m.body))
  const log=group('管理请求记录（含未完成的请求）',host);log.className=''
  for(const r of logs)log.append(el('p',new Date(r.stamp).toLocaleString()+'　'+r.action+'　'+r.target))
}

const previews=new Set()
function clearImages(){for(const url of previews)URL.revokeObjectURL(url);previews.clear()}
async function media(host){
  const {items}=await library('media')
  clearImages()
  const filter=el('input',''),sort=el('select',''),files=el('input',''),grid=el('div',''),progress=el('p','')
  grid.className='media-grid';filter.placeholder='搜索名称、分组、使用位置'
  files.type='file';files.accept='image/png,image/jpeg,image/gif,image/webp';files.multiple=true
  for(const t of ['全部','使用中','未使用','回收站'])sort.add(new Option(t,t))
  host.replaceChildren(el('small','同一文件按内容去重。移入回收站仅作标记，保留原图和历史版本。未发布的图片链接仅管理员可读。'),files,
    btn('批量上传',async()=>{
      const epoch=session
      for(const f of files.files){
        if(epoch!==session)return
        progress.textContent='上传中 · '+f.name
        const path=await upload(f)
        if(!items.some(x=>x.path===path))await library('media',{path,name:f.name.slice(0,90),group:''})
      }
      await media(host)
    }),filter,sort,progress,grid)
  function draw(){
    clearImages();grid.replaceChildren()
    const chosen=items.filter(p=>(sort.value==='回收站'?p.trash:!p.trash)&&(sort.value!=='使用中'||p.used.length)&&(sort.value!=='未使用'||!p.used.length)&&[p.name,p.group,p.folder,p.path,...p.used].join(' ').includes(filter.value))
    progress.textContent=chosen.length+' 张 · '+Math.ceil(chosen.reduce((t,p)=>t+p.size,0)/1024)+' KB'
    for(const p of chosen){
      const wrap=el('section',''),name=el('input',''),folder=el('input',''),img=el('img','')
      name.value=p.name||p.key.slice(8,20);name.maxLength=90
      folder.value=p.folder||'';folder.placeholder='分组';folder.maxLength=40;img.alt='';img.hidden=true
      const commit=async trash=>{
        await library('media',{path:p.path,name:name.value,group:folder.value,trash})
        await media(host)
      }
      wrap.append(img,el('small',Math.ceil(p.size/1024)+' KB · '+new Date(p.updated*1000).toLocaleDateString()),name,folder,el('p',p.used.join('、')||'当前未引用'),
        btn('预览',async()=>{const blob=await getImage(p.path);img.src=URL.createObjectURL(blob);previews.add(img.src);img.hidden=false}),
        btn('复制路径',()=>navigator.clipboard.writeText(p.path)),btn('保存',()=>commit(!!p.trash)))
      if(!p.used.length||p.trash)wrap.append(btn(p.trash?'恢复':'回收',()=>commit(!p.trash)))
      grid.append(wrap)
    }
  }
  sort.onchange=filter.oninput=draw;draw()
}
// Store-only ZIP, UTF-8 names, CRC32. The EPUB mimetype must come first.
function zip(files){
  const parts=[],central=[]
  let offset=0,length=0
  const crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n})
  for(const [path,data] of files){
    const body=typeof data==='string'?encoder.encode(data):data,name=encoder.encode(path)
    let crc=-1;for(const b of body)crc=(crc>>>8)^crcTable[(crc^b)&255];crc=(crc^-1)>>>0
    const h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46))
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(12,33,true)
    h.setUint32(14,crc,true);h.setUint32(18,body.length,true);h.setUint32(22,body.length,true);h.setUint16(26,name.length,true)
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);new Uint8Array(c.buffer).set(new Uint8Array(h.buffer,4),6);c.setUint32(42,offset,true)
    parts.push(h,name,body);central.push(c,name)
    offset+=30+name.length+body.length;length+=46+name.length
  }
  const end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,length,true);end.setUint32(16,offset,true)
  return new Blob([...parts,...central,end])
}
const escapeXML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
async function anthology(year,foreword,afterword,format){
  const {tables}=await library('export')
  const items=tables.online_posts.filter(r=>r.live&&localDate(r.published).startsWith(year)&&JSON.parse(r.live).kind==='article').sort((a,b)=>a.published.localeCompare(b.published))
  if(!items.length)throw Error('这一年没有已公开的文章。')
  const title='DDDF152 · '+year+' 年文集',id='urn:uuid:'+crypto.randomUUID()
  const chapters=items.map(row=>{
    const p=JSON.parse(row.live)
    const template=document.createElement('template');template.innerHTML=row.html
    for(const img of template.content.querySelectorAll('img'))img.replaceWith(el('p','〔'+img.alt+'〕'))
    for(const br of template.content.querySelectorAll('br'))br.replaceWith('\n')
    const text=[...template.content.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join('\n\n')
    return {title:p.title,text:[p.subtitle,localDate(row.published).slice(0,10),text].filter(Boolean).join('\n\n')}
  })
  const note=items.length+' 篇　·　'+items.reduce((sum,r)=>sum+(JSON.parse(r.live).signature?.words||0),0)+' 字'
  const pages=[{title,text:[note,foreword].join('\n\n')},...chapters,...(afterword?[{title:'后记',text:afterword}]:[])]
  if(format==='md')return download(year+'.md',pages.map(p=>'# '+p.title+'\n\n'+p.text).join('\n\n---\n\n'),'text/markdown')
  const body=pages.map((p,i)=>'<section id="p'+i+'"><h1>'+escapeXML(p.title)+'</h1>'+p.text.split('\n').map(x=>'<p>'+escapeXML(x)+'</p>').join('')+'</section>')
  const toc='<ol>'+pages.map((p,i)=>'<li><a href="book.xhtml#p'+i+'">'+escapeXML(p.title)+'</a></li>').join('')+'</ol>'
  if(format==='pdf'){
    const frame=el('iframe','');frame.hidden=true;document.body.append(frame)
    frame.contentDocument.write('<!doctype html><meta charset="utf-8"><style>body{font:18px/1.9 serif}section{break-before:page}h1{color:#123796}</style>'+body[0]+toc.replaceAll('book.xhtml','')+body.slice(1).join(''))
    frame.contentDocument.close();frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),60000);return
  }
  const xml='<?xml version="1.0" encoding="UTF-8"?>'
  const xhtml=x=>xml+'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh"><head><title>'+title+'</title></head><body>'+x+'</body></html>'
  const opf=xml+'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">'+id+'</dc:identifier><dc:title>'+title+'</dc:title><dc:creator>DDDF152</dc:creator><dc:language>zh-CN</dc:language><meta property="dcterms:modified">'+new Date().toISOString().slice(0,19)+'Z</meta></metadata><manifest><item id="nav" properties="nav" href="nav.xhtml" media-type="application/xhtml+xml"/><item id="book" href="book.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="nav"/><itemref idref="book"/></spine></package>'
  const files=[['mimetype','application/epub+zip'],['META-INF/container.xml',xml+'<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container" version="1.0"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],['book.opf',opf],['nav.xhtml',xhtml('<nav epub:type="toc"><h1>目录</h1>'+toc+'</nav>')],['book.xhtml',xhtml(body.join(''))]]
  download(year+'.epub',zip(files),'application/epub+zip')
}
function vault(host){
  host.replaceChildren()
  const snapshots=el('div','')
  async function listCopies(){
    const {items}=await library('snapshots')
    snapshots.replaceChildren()
    for(const r of items)snapshots.append(btn(r.stamp+' / '+r.slot+' · 下载文字快照',async()=>{
      const data=await library('snapshots&slot='+r.slot)
      download('DF-'+r.stamp+'.json',JSON.stringify(data),'application/json')
    }))
  }
  host.append(el('p','云端文字快照每天北京时间 03 时检查。有变化时保存，每周日另存，循环保留 6 个日份、4 个周份。图片请另行下载完整备份。'),el('small','快照使用 BACKUP_KEY 或当前管理口令加密。更换密钥前请先下载备份。手动快照会替换上次手动快照。'),btn('立即保存文字快照',async()=>{await library('snapshots',{action:'snapshot'});await listCopies()}),snapshots)
  listCopies().catch(e=>snapshots.textContent=e.message)
  const pass=field('备份密码（请独立保管，至少 12 位）','vault-pass','password',host);pass.autocomplete='new-password'
  const status=el('p',''),preview=el('div','')
  host.append(el('p','备份包含私密日记、文章、设置、版本、留言和图片。ZIP 是明文，请妥善保管。'),status)
  async function backup(encrypted){
    if(encrypted&&pass.value.length<12)throw Error('请输入至少 12 位的备份密码。')
    const started=session,secret=pass.value
    status.textContent='正在汇总…'
    const data=await library('export'),{items}=await library('media')
    const files=[['backup.json',JSON.stringify(data)]]
    for(const row of data.tables.online_posts)files.push(['drafts/'+row.id+'.md',JSON.parse(row.draft).body])
    data.images=[]
    for(const [i,item] of items.entries()){
      if(started!==session)return
      status.textContent='图片 '+(i+1)+' / '+items.length
      const blob=await getImage(item.path)
      const raw=new Uint8Array(await blob.arrayBuffer())
      if(encrypted)data.images.push({path:item.path,type:blob.type,body:b64(raw)})
      else files.push(['images/'+item.key.slice(8),raw])
    }
    const file=encrypted?await encrypt(JSON.stringify(data),secret):zip(files)
    if(started!==session)return
    download('DF152-'+data.created.slice(0,10)+(encrypted?'.dfbackup':'.zip'),file)
    status.textContent='备份已生成，共 '+items.length+' 张图片。'
  }
  host.append(btn('下载加密备份',()=>backup(true)),btn('下载明文 ZIP',()=>backup(false)))
  const file=field('恢复预览 · 选择加密包或 ZIP 中的 backup.json','vault-file','file',host)
  host.append(btn('解密并预览',async()=>{
    const started=session
    if(!file.files.length)return
    preview.replaceChildren()
    const txt=await file.files[0].text()
    let d=JSON.parse(txt)
    if(d.format==='df-lock-1')d=JSON.parse(await decrypt(txt,pass.value))
    if(started!==session)return
    const rows=d.tables?.online_posts||d.online_posts
    if(!Array.isArray(rows))throw Error('找不到可恢复的文章。')
    preview.append(el('p',rows.length+' 篇。仅复制选中稿件为新草稿，不覆盖现有文章、设置和互动。'))
    if(d.images?.length)preview.append(btn('重新上传备份中的 '+d.images.length+' 张图片',async()=>{
      if(!confirm('将按内容去重上传图片，是否继续？'))return
      for(const image of d.images){
        if(started!==session)return
        const path=await upload(new Blob([bytes(image.body)],{type:image.type}))
        if(path!==image.path)throw Error('图片校验失败。')
      }
      status.textContent='图片已恢复。'
    }))
    for(const row of rows){
      const draft=typeof row.draft==='string'?JSON.parse(row.draft):row.draft
      const wrap=el('details','')
      wrap.append(el('summary',draft.title||'未命名'),el('pre',draft.body),btn('恢复为新草稿',async()=>{
        if(!confirm('确认将此篇恢复为新草稿？'))return
        if(started!==session)return
        await call('',{...draft,id:0,version:0,action:'draft',releaseAt:''},'/api/studio')
        await desk.load();status.textContent='已恢复为新草稿。'
      }))
      preview.append(wrap)
    }
  }),preview)
  host.append(el('h3','年度文集 · 纯文字版'))
  const y=field('年份','year-book','number',host);y.value=new Date().getFullYear()
  const fore=field('前言','fore','area',host),after=field('后记','after','area',host)
  for(const [f,t] of [['epub','EPUB'],['md','Markdown'],['pdf','打印 / PDF']])host.append(btn(t,()=>anthology(y.value,fore.value,after.value,f)))
}
let musicEvents=new AbortController()
async function songManager(host){
  const epoch=session
  const form=el('form',''),list=el('div',''),message=el('p','')
  const view=el('a','查看音乐推荐页 ↗')
  view.href='/explore/listening/';view.target='_blank';view.rel='noopener'
  const title=field('歌名','pick-title','text',form),artist=field('歌手 / 音乐人','pick-artist','text',form)
  title.required=artist.required=true;title.maxLength=artist.maxLength=120
  const note=field('推荐语','pick-note','area',form)
  const lyrics=field('歌词（选填，可粘贴 LRC 或纯文本）','pick-lyrics','area',form)
  lyrics.rows=7;lyrics.maxLength=50000
  lyrics.placeholder='[00:05.00]第一句\n[00:09.50]第二句'
  const lyricFile=field('导入歌词文件（.lrc / .txt）','pick-lyric-file','file',form)
  lyricFile.accept='.lrc,.txt'
  const hint=el('small','');form.append(hint)
  let importing=0
  function describeLyrics(){
    const n=lyrics.value.split('\n').filter(t=>/^\s*\[\d{1,3}:[0-5]?\d(?:[.:]\d{1,3})?\]/.test(t)).length
    hint.textContent=(n?'已识别 '+n+' 行同步歌词':lyrics.value.trim()?'纯文本歌词，读者可以滚动查看。':'不填歌词也能发布。')+'　'+lyrics.value.length+' / 50000'
  }
  lyrics.oninput=()=>{importing++;describeLyrics()}
  lyricFile.onchange=async()=>{
    const f=lyricFile.files[0];if(!f)return
    lyricFile.value=''
    const mark=++importing
    try{
      if(f.size>220000)throw Error('文件过大，请使用 50,000 字以内的歌词文件。')
      const bytes=await f.arrayBuffer()
      let text
      try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
      catch{text=new TextDecoder('gb18030',{fatal:true}).decode(bytes)}
      if(mark!==importing||session!==epoch)return
      if(text.includes('\0')||text.length>50000)throw Error('请使用 UTF-8 编码且不超过 50,000 字的文本文件。')
      if(lyrics.value.trim()&&!confirm('用文件内容替换当前编辑框内的歌词？'))return
      changed=true;lyrics.value=text;describeLyrics()
    }catch(e){hint.textContent='导入失败。'+e.message}
  }
  const file=field('上传音频（最大 60 MB）','pick-file','file',form)
  file.accept='.mp3,.m4a,.ogg,.wav,.flac'
  const link=field('或填写 HTTPS 音频直链','pick-link','url',form)
  const source=el('small',''),listen=el('audio','')
  listen.preload='none';listen.controls=true;listen.hidden=true
  let local='',uploaded='',saved=''
  function stop(){
    listen.pause();listen.removeAttribute('src');listen.load();listen.hidden=true
    if(local)URL.revokeObjectURL(local)
    local=''
  }
  function preview(){
    stop()
    const f=file.files[0]
    file.disabled=!!link.value.trim()
    link.disabled=!!f
    source.textContent=f?'已选择 '+f.name:link.value.trim()?'外部音频，发布后读者可见此地址。':saved?'保留已上传的音频，重新选择文件即可替换。':'请选择音频来源。'
    if(f)local=URL.createObjectURL(f)
    const src=local||(/^https:\/\//i.test(link.value.trim())?link.value.trim():!link.value.trim()&&current.visible?saved:'')
    if(src){listen.src=src;listen.hidden=false}
  }
  file.onchange=()=>{uploaded='';preview()}
  link.oninput=preview
  form.append(source,listen)
  const clear=btn('重新选择音源',()=>{file.value='';link.value='';uploaded='';preview()})
  clear.className='secondary';form.append(clear)
  $('music-picks').addEventListener('toggle',()=>{if(!$('music-picks').open)listen.pause()},{signal:musicEvents.signal})
  musicEvents.signal.addEventListener('abort',stop,{once:true})
  note.maxLength=1200;link.maxLength=2048;note.rows=4
  note.placeholder='你在什么时候听到这首歌？';link.placeholder='https://…'
  const pinned=field('置顶推荐','pick-pin','checkbox',form)
  const post=el('button','发布推荐'),draft=el('button','保存草稿'),cancel=el('button','取消编辑')
  form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()})
  draft.className=cancel.className='secondary';draft.value='draft';cancel.type='button'
  message.setAttribute('role','status')
  form.append(post,draft,cancel)
  host.replaceChildren(view,el('p','上传你有权分享的音频，或填写可直接播放的音频地址。支持 MP3、M4A、OGG、WAV、FLAC，推荐 MP3。请试听后再发布。'),form,message,list)
  let current={},saving=false,changed=false
  form.addEventListener('input',()=>{changed=true})
  const past=rewind(host,'音乐推荐',openSong)
  async function openSong(p){
    if(saving||changed&&!confirm('打开这首推荐？尚未保存的内容会丢失。'))return
    saving=true;form.inert=list.inert=true
    try{
      const song=await library('song-index&id='+p.id)
      if(epoch!==session)return
      message.textContent='';edit(song)
    }finally{saving=false;form.inert=list.inert=false}
  }
  function edit(p={}){
    changed=false;importing++;lyrics.value=p.lyrics||'';describeLyrics()
    current=p;title.value=p.title||'';artist.value=p.artist||'';note.value=p.note||'';pinned.checked=!!p.pinned
    saved=p.link?.startsWith('/api/listening/')?p.link:''
    file.value='';uploaded='';link.value=saved?'':p.link||'';preview()
    cancel.hidden=!p.id;post.textContent=p.visible?'发布更新':'发布推荐';draft.textContent=p.visible?'撤下并存为草稿':'保存草稿'
    if(p.id){title.focus();form.scrollIntoView({block:'nearest'})}
  }
  async function refresh(){
    const {items}=await contentList('song-index',()=>library('song-index'))
    if(epoch!==session)return
    past.set(items.map(p=>({item:p,date:p.updated,group:p.visible?'已发布':'草稿',title:p.title+' · '+p.artist,detail:p.note,state:p.pinned?'置顶':'',action:'编辑推荐'})))
    list.replaceChildren(el('h3','我的推荐 · '+items.length))
    for(const p of items){
      const row=el('div','');row.className='pick-row'
      row.append(el('span',(p.visible?'已发布':'草稿')+(p.pinned?' ★':'')+'　'+p.title+' · '+p.artist))
      row.append(btn('编辑',()=>openSong(p)))
      const remove=btn('删除',async()=>{
        if(saving||!confirm('删除「'+p.title+'」的推荐？已上传的音频仍保存在存储桶中。'))return
        await library('song-picks',{action:'remove',id:p.id,version:p.version})
        if(current.id===p.id)edit()
        message.textContent='已删除推荐。';await refresh()
      })
      remove.className='secondary';row.append(remove);list.append(row)
    }
  }
  cancel.onclick=()=>{edit();message.textContent=''}
  form.onsubmit=async e=>{
    e.preventDefault()
    if(saving)return
    const visible=e.submitter===post
    if(current.visible&&!visible&&!confirm('撤下公开推荐并保存为草稿？'))return
    saving=true;form.inert=list.inert=true
    try{
      const f=file.files[0]
      if(!title.value.trim()||!artist.value.trim())throw Error('请填写歌名和歌手。')
      if(f&&!uploaded){
        if(f.size>60*1024*1024)throw Error('音频不能超过 60 MB。')
        const ext=f.name.split('.').pop().toLowerCase()
        message.textContent='正在上传音频，请稍候…'
        const res=await fetch('/api/studio/audio?for=listening&ext='+encodeURIComponent(ext),{method:'POST',headers:{Authorization:'Bearer '+credential,'X-Grant':grant},body:f})
        const data=await res.json()
        if(epoch!==session)return
        if(!res.ok)throw Error(data.error)
        uploaded=data.url
      }
      await library('song-picks',{action:'save',id:current.id||0,version:current.version||0,title:title.value,artist:artist.value,note:note.value,lyrics:lyrics.value,link:uploaded||link.value.trim()||saved,pinned:pinned.checked,visible})
      message.textContent=visible?'已发布到音乐推荐页。':'已保存为草稿，仅自己可见。'
      edit();await reloadSongs()
    }catch(e){message.textContent=e.message}finally{saving=false;form.inert=list.inert=false}
  }
  async function reloadSongs(){
    past.message('正在读取推荐…')
    try{await refresh()}catch(e){if(epoch===session)past.message('音乐读取失败。'+e.message)}
  }
  past.refreshWith(reloadSongs)
  edit();await reloadSongs()
}
let diaryEvents=new AbortController()
$('diary-desk').ontoggle=()=>{
  const host=$('diary-owner')
  if(!panel.hidden&&$('diary-desk').open&&!host.childElementCount){
    window.mountDiary(host,diaryEvents.signal,(id,data)=>!id&&!data?contentList('diary',()=>library('diary')):library('diary'+(id?'&id='+encodeURIComponent(id):''),data))
  }
}
const panels=[['music-picks','pick-manager',songManager],['media-library','media-body',media],['vault','vault-body',vault],['insights','dashboard-data',insights]]
for(const [id,target,fn] of panels)$(id).ontoggle=async()=>{
  if(panel.hidden||!$(id).open||id==='music-picks'&&$(target).querySelector('form'))return
  const epoch=session
  $(target).textContent='读取中…'
  try{await fn($(target))}catch(e){if(epoch===session)$(target).textContent=e.message}
}
function reset(){
  diaryEvents.abort();diaryEvents=new AbortController()
  $('diary-owner').replaceChildren();$('diary-desk').open=false
  musicEvents.abort();musicEvents=new AbortController()
  clearImages()
  for(const [id,target] of panels){$(id).open=false;$(target).replaceChildren()}
}
return {library,restore,layout,reset,encrypt,decrypt,photo,upload}
})()

// Register page-local handlers once. Clean up handlers when navigation replaces the page.
(()=>{
  // Capture the server-rendered index before any page widgets mutate it.
  if(document.querySelector('script[data-online]')&&!location.search&&
    location.pathname==='/'){
    window.blogInitialIndex={path:'/',html:document.documentElement.outerHTML};
  }
  const mounts=[];
  let controller=new AbortController();
  function mount(fn){
    const {signal}=controller;
    const repeat=(callback,delay)=>{
      const id=window.setInterval(()=>{if(!document.hidden)callback()},delay);
      signal.addEventListener('abort',()=>clearInterval(id),{once:true});
    };
    fn(signal,repeat);
  }
  const online=!!document.querySelector('script[data-online]');
  window.blogPage=fn=>{mounts.push(fn);if(!online)mount(fn)};
  window.disposeBlog=()=>controller.abort();
  window.remountBlog=()=>{
    controller.abort();
    controller=new AbortController();
    for(const fn of mounts)mount(fn);
  };
})();
window.blogPage((signal,setInterval)=>{
const root = document.documentElement;
const toggle = document.querySelector('#theme');
const themeCard = document.querySelector('#home-theme');
const syncTheme = () => {
  if(themeCard){
    const dark = root.dataset.theme==='dark';
    themeCard.setAttribute('aria-pressed',String(dark));
    themeCard.querySelector('strong').textContent=dark?'夜间模式':'日间模式';
    themeCard.querySelector('small').textContent=dark?'切换至日间':'切换至夜间';
  }
  if(document.querySelector('script[data-online]'))return;
  toggle.setAttribute('aria-pressed',String(root.dataset.theme === 'dark'));
  toggle.querySelector('path').setAttribute('d', root.dataset.theme==='dark'
    ? 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
    : 'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z');
};
syncTheme();
const FRACTURE_PATTERNS = [
  {
    name: 'radial', dur: 700,
    shards: [
      { pts: [[38,46],[0,0],[44,0]], tx:-14, ty:-22, rot:-3.2, d:0, sc:1.03 },
      { pts: [[38,46],[44,0],[86,0]], tx:14, ty:-24, rot:2.6, d:25, sc:1.04 },
      { pts: [[38,46],[86,0],[100,0],[100,48]], tx:28, ty:-10, rot:3.8, d:50, sc:1.03 },
      { pts: [[38,46],[100,48],[100,100],[52,100]], tx:22, ty:20, rot:-3.1, d:65, sc:1.04 },
      { pts: [[38,46],[52,100],[0,100]], tx:-8, ty:26, rot:2.4, d:40, sc:1.03 },
      { pts: [[38,46],[0,100],[0,56]], tx:-26, ty:12, rot:-2.8, d:20, sc:1.02 },
      { pts: [[38,46],[0,56],[0,0]], tx:-26, ty:-10, rot:2.2, d:10, sc:1.03 }
    ],
    cyan: [[[38,46],[0,0]],[[38,46],[44,0]],[[38,46],[86,0]],[[38,46],[100,48]],[[38,46],[52,100]],[[38,46],[0,100]],[[38,46],[0,56]]],
    lime: [[[38,46],[86,0]],[[38,46],[52,100]]]
  },
  {
    name: 'diagonal', dur: 660,
    shards: [
      { pts: [[0,0],[28,0],[0,46]], tx:-24, ty:-18, rot:-2.2, d:0, sc:1.02 },
      { pts: [[28,0],[58,0],[18,100],[0,100],[0,46]], tx:20, ty:16, rot:1.6, d:30, sc:1.03 },
      { pts: [[58,0],[86,0],[52,100],[18,100]], tx:-26, ty:-14, rot:-1.8, d:55, sc:1.04 },
      { pts: [[86,0],[100,0],[100,44],[78,100],[52,100]], tx:24, ty:18, rot:2.1, d:75, sc:1.03 },
      { pts: [[100,44],[100,100],[78,100]], tx:-16, ty:22, rot:-2.6, d:95, sc:1.02 }
    ],
    cyan: [[[28,0],[0,46]],[[58,0],[18,100]],[[86,0],[52,100]],[[100,44],[78,100]]],
    lime: [[[58,0],[18,100]],[[86,0],[52,100]]]
  },
  {
    name: 'cascade', dur: 740,
    shards: [
      { pts: [[0,0],[31,0],[31,44],[0,58]], tx:-6, ty:28, rot:-2.6, d:45, sc:1.01 },
      { pts: [[0,58],[31,44],[31,100],[0,100]], tx:-10, ty:42, rot:-3.4, d:0, sc:1.02 },
      { pts: [[31,0],[64,0],[64,62],[31,44]], tx:3, ty:30, rot:2.1, d:85, sc:1.01 },
      { pts: [[31,44],[64,62],[64,100],[31,100]], tx:-2, ty:46, rot:2.9, d:35, sc:1.02 },
      { pts: [[64,0],[100,0],[100,38],[64,62]], tx:8, ty:32, rot:-2.3, d:120, sc:1.01 },
      { pts: [[64,62],[100,38],[100,100],[64,100]], tx:12, ty:44, rot:3.2, d:70, sc:1.02 }
    ],
    cyan: [[[31,0],[31,100]],[[64,0],[64,100]],[[0,58],[31,44],[64,62],[100,38]]],
    lime: [[[31,44],[64,62]],[[64,62],[100,38]]]
  },
  {
    name: 'diamond', dur: 690,
    shards: [
      { pts: [[50,16],[78,50],[50,84],[22,50]], tx:0, ty:-6, rot:4.5, d:0, sc:1.1 },
      { pts: [[0,0],[50,0],[50,16],[22,50],[0,50]], tx:-22, ty:-16, rot:-2.4, d:35, sc:1.02 },
      { pts: [[50,0],[100,0],[100,50],[78,50],[50,16]], tx:22, ty:-16, rot:2.4, d:45, sc:1.02 },
      { pts: [[100,50],[100,100],[50,100],[50,84],[78,50]], tx:22, ty:16, rot:-2.4, d:55, sc:1.02 },
      { pts: [[0,50],[22,50],[50,84],[50,100],[0,100]], tx:-22, ty:16, rot:2.4, d:65, sc:1.02 }
    ],
    cyan: [[[50,16],[78,50],[50,84],[22,50],[50,16]],[[50,0],[50,16]],[[78,50],[100,50]],[[50,84],[50,100]],[[0,50],[22,50]]],
    lime: [[[50,16],[78,50],[50,84]]]
  },
  {
    name: 'strata', dur: 620,
    shards: [
      { pts: [[0,0],[100,0],[100,18],[0,21]], tx:-32, ty:-4, rot:-.8, d:0, sc:1.01 },
      { pts: [[0,21],[100,18],[100,37],[0,34]], tx:34, ty:2, rot:.9, d:28, sc:1.02 },
      { pts: [[0,34],[100,37],[100,55],[0,58]], tx:-38, ty:-2, rot:-1.1, d:50, sc:1.02 },
      { pts: [[0,58],[100,55],[100,74],[0,71]], tx:30, ty:4, rot:.8, d:18, sc:1.01 },
      { pts: [[0,71],[100,74],[100,87],[0,89]], tx:-28, ty:6, rot:-.9, d:64, sc:1.02 },
      { pts: [[0,89],[100,87],[100,100],[0,100]], tx:24, ty:10, rot:1.0, d:40, sc:1.01 }
    ],
    cyan: [[[0,21],[100,18]],[[0,34],[100,37]],[[0,58],[100,55]],[[0,71],[100,74]],[[0,89],[100,87]]],
    lime: [[[0,34],[100,37]],[[0,71],[100,74]]]
  },
  {
    name: 'mosaic', dur: 710,
    shards: [
      { pts: [[0,0],[46,0],[34,36],[0,32]], tx:-20, ty:-16, rot:-3.4, d:0, sc:1.03 },
      { pts: [[46,0],[100,0],[100,34],[68,64],[34,36]], tx:20, ty:-18, rot:2.8, d:35, sc:1.04 },
      { pts: [[0,32],[34,36],[26,100],[0,100]], tx:-24, ty:16, rot:2.6, d:20, sc:1.02 },
      { pts: [[34,36],[68,64],[62,100],[26,100]], tx:-6, ty:24, rot:-3.1, d:55, sc:1.04 },
      { pts: [[100,34],[100,72],[68,64]], tx:28, ty:4, rot:-3.6, d:45, sc:1.03 },
      { pts: [[68,64],[100,72],[100,100],[62,100]], tx:18, ty:22, rot:3.2, d:70, sc:1.03 }
    ],
    cyan: [[[46,0],[34,36],[0,32]],[[34,36],[68,64],[100,34]],[[34,36],[26,100]],[[68,64],[62,100]],[[68,64],[100,72]]],
    lime: [[[34,36],[68,64]],[[68,64],[62,100]]]
  }
];
const mirrorPt = ([x, y], fx, fy) => [fx ? 100 - x : x, fy ? 100 - y : y];
const toPath = (lines, fx, fy) => lines.map(seg =>
  seg.map((pt, idx) => {
    const [x, y] = mirrorPt(pt, fx, fy);
    return (idx ? 'L' : 'M') + x + ',' + y;
  }).join(' ')
).join(' ');
const pickPatterns = (hosts) => {
  const pool = [...FRACTURE_PATTERNS].sort(() => Math.random() - .5);
  const chosen = [];
  for(const host of hosts){
    const prev = host?.dataset.lastFracture;
    let idx = pool.findIndex(p => p.name !== prev);
    if(idx < 0) idx = 0;
    const picked = pool.splice(idx, 1)[0] || FRACTURE_PATTERNS[0];
    if(host) host.dataset.lastFracture = picked.name;
    chosen.push(picked);
  }
  return chosen;
};
const mountFracture = (host, bg, pos, size, pattern) => {
  if(!host || !pattern) return;
  host.querySelector(':scope > .fracture-stage')?.remove();
  const fx = Math.random() < .5;
  const fy = pattern.name === 'cascade' ? false : Math.random() < .5;
  const stage = document.createElement('div');
  stage.className = 'fracture-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.style.setProperty('--from-bg', bg);
  stage.style.setProperty('--from-pos', pos);
  stage.style.setProperty('--from-size', size);
  const rotSign = (fx ? -1 : 1) * (fy ? -1 : 1);
  const glintDeg = Math.round(90 + Math.random() * 140) + 'deg';
  let maxEnd = pattern.dur;
  for(const item of pattern.shards){
    const s = document.createElement('i');
    s.className = 'shard';
    const poly = item.pts.map(pt => {
      const [x, y] = mirrorPt(pt, fx, fy);
      return x + '% ' + y + '%';
    }).join(',');
    s.style.setProperty('--clip', 'polygon(' + poly + ')');
    s.style.setProperty('--tx', (fx ? -item.tx : item.tx) + 'px');
    s.style.setProperty('--ty', (fy ? -item.ty : item.ty) + 'px');
    s.style.setProperty('--rot', (item.rot * rotSign) + 'deg');
    s.style.setProperty('--sc', String(item.sc));
    s.style.setProperty('--d', item.d + 'ms');
    s.style.setProperty('--dur', pattern.dur + 'ms');
    s.style.setProperty('--glint-deg', glintDeg);
    stage.appendChild(s);
    if(pattern.dur + item.d > maxEnd) maxEnd = pattern.dur + item.d;
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'fracture-seams');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.innerHTML =
    '<path d="' + toPath(pattern.cyan, fx, fy) + '" stroke="#0f47e6" stroke-width=".55" vector-effect="non-scaling-stroke"/>' +
    '<path d="' + toPath(pattern.lime, fx, fy) + '" stroke="#ccff00" stroke-width=".7" vector-effect="non-scaling-stroke"/>';
  stage.appendChild(svg);
  host.appendChild(stage);
  setTimeout(() => stage.remove(), maxEnd + 80);
};
const runThemeScan = (wasDark) => {
  if(matchMedia('(prefers-reduced-motion: reduce), (max-width: 800px)').matches) return;
  document.querySelector('.theme-scan')?.remove();
  const scan = document.createElement('div');
  scan.className = 'theme-scan';
  scan.setAttribute('aria-hidden', 'true');
  document.body.appendChild(scan);
  setTimeout(() => scan.remove(), 520);

  const hero = document.querySelector('.hero:not(.gradient)');
  const feature = document.querySelector('.deck.feature');
  const wall = document.querySelector('.deck.gallery .sample-wall');
  const gallery = document.querySelector('.deck.gallery');
  const wallHost = wall || gallery;
  const targets = [hero, feature, wallHost].filter(Boolean);
  const patterns = pickPatterns(targets);
  let pi = 0;

  if(hero){
    const cs = getComputedStyle(hero);
    const art = wasDark
      ? (cs.getPropertyValue('--night').trim() || 'url(/static/night.webp)')
      : (cs.getPropertyValue('--day').trim() || 'url(/static/day.webp)');
    mountFracture(hero, art, 'center', 'cover', patterns[pi++]);
  }
  if(feature){
    const hasImg = !!feature.querySelector('.sheet:not([hidden]) img');
    const art = hasImg
      ? 'linear-gradient(135deg,rgba(44,226,255,.26),rgba(13,23,43,.45),rgba(200,250,50,.18))'
      : (wasDark
        ? 'linear-gradient(0deg,#031434f5,#051c3bc9 36%,transparent 84%),url(/static/archive-card.webp)'
        : 'linear-gradient(0deg,rgba(239,245,250,.94) 0%,rgba(239,245,250,.56) 30%,transparent 62%),url(/static/archive-day.webp)');
    mountFracture(feature, art, 'center 45%', 'cover', patterns[pi++]);
  }
  if(wall){
    const art = wasDark
      ? 'linear-gradient(90deg,#0d172b 10%,rgba(13,23,43,.68) 42%,transparent 76%),url(/static/photowall-night.webp)'
      : 'linear-gradient(90deg,#ffffff 8%,rgba(255,255,255,.58) 40%,transparent 74%),url(/static/photowall-card.webp)';
    mountFracture(wall, art, 'right center', 'cover', patterns[pi++]);
  }else if(gallery){
    mountFracture(gallery, 'linear-gradient(135deg,rgba(44,226,255,.24),rgba(13,23,43,.35),rgba(200,250,50,.18))', 'center', 'cover', patterns[pi++]);
  }
};
if(document.querySelector('script[data-online]')){
  window.themeChanged=previous=>{syncTheme();runThemeScan(previous)};
  if(themeCard)themeCard.onclick=()=>toggle.click();
}else{
toggle.onclick=()=>{
  const wasDark = root.dataset.theme==='dark';
  root.dataset.theme = wasDark ? 'light' : 'dark';
  try{localStorage.theme=root.dataset.theme}catch{}
  syncTheme();
  runThemeScan(wasDark);
};
if(themeCard)themeCard.onclick=()=>toggle.click();
document.querySelector('#search').onclick=()=>{
  const field=document.querySelector('#front-search');
  if(field){field.focus();field.select()}
  else document.querySelector('#find').showModal();
};
}
setTimeout(()=>{if(!signal.aborted)document.querySelector('.flash')?.remove()},4500);
const like=document.querySelector('#like');
if(like)like.onsubmit=async e=>{
  e.preventDefault();
  const btn=like.querySelector('button');
  btn.disabled=true;
  try{
    const resp=await fetch(like.action,{method:'POST',body:new FormData(like),headers:{'X-Requested-With':'fetch'}});
    const data=await resp.json();
    btn.setAttribute('aria-pressed',String(data.liked));
    btn.textContent=(data.liked?'♥ 已赞':'♡ 点赞')+' · '+data.count;
  }catch{alert('点赞没有成功，请刷新后重试。')}finally{btn.disabled=false}
};

});

// Load math and syntax highlighting only on pages that actually use them.
window.blogPage(()=>{
  const prose=[...document.querySelectorAll('main .prose')];
  if(!prose.some(p=>p.querySelector('pre code')||/\$[^$]+\$/.test(p.textContent)||
    [...p.querySelectorAll('li')].some(li=>/^\[[ xX]\] /.test(li.textContent))))return;
  if(window.typeset){prose.forEach(window.typeset);return}
  if(document.querySelector('script[src="/static/reading.js"]'))return;
  if(!document.querySelector('link[href="/static/reading.css"]')){
    const css=document.createElement('link');
    css.rel='stylesheet';css.href='/static/reading.css';document.head.append(css);
  }
  const script=document.createElement('script');
  script.src='/static/reading.js';script.onerror=()=>script.remove();
  document.head.append(script);
});

// Share a single settings request across client-side navigations.
if(document.querySelector('script[data-online]')){

  let settings;
  const icons='link[rel="icon"],link[rel="apple-touch-icon"]';
  const defaults=Array.from(document.head.querySelectorAll(icons),el=>el.cloneNode());
  let iconPath='';
  function updateIcons(path){
    if(path===iconPath)return;
    iconPath=path;
    document.head.querySelectorAll(icons).forEach(el=>el.remove());
    if(!path){document.head.append(...defaults.map(el=>el.cloneNode()));return}
    for(const rel of ['icon','apple-touch-icon']){
      const el=document.createElement('link');
      el.rel=rel;el.href=path;document.head.append(el);
    }
  }
  function picture(src,cls){
    const img=new Image();
    img.alt='';img.src=src;img.className=cls;
    return img;
  }
  window.blogPage(signal=>{
    const find=selector=>document.querySelector(selector);
    const brand=find('header .brand');
    const mark=brand?.querySelector('svg');
    const portrait=find('.portrait');
    const original=portrait?.firstElementChild;
    const heading=find('.archive-heading .archive-title');
    function after(node,text,cls){
      if(!node)return;
      if(node.nextElementSibling?.classList.contains(cls))node.nextElementSibling.remove();
      if(!text)return;
      const p=document.createElement('p');
      p.textContent=text;p.className=cls;node.after(p);
    }
    async function refresh(){
      const request=settings??=fetch('/api/site',{cache:'no-store'}).then(r=>{
        if(!r.ok)throw Error();return r.json();
      });
      let site;
      try{site=await request}catch{if(settings===request)settings=null;return}
      if(signal.aborted||settings!==request||!site.version)return;
      updateIcons(site.icon);
      if(mark){
        mark.style.display=site.logo?'none':'';
        brand.querySelector('.site-logo')?.remove();
        if(site.logo)mark.after(picture(site.logo,'site-logo'));
      }
      if(heading){
        heading.textContent=site.title;
        document.title=site.title+' · DDDF152';
        heading.classList.toggle('custom-title',site.title!=='DF_ARCHIVE');
        after(heading.parentElement,site.intro,'site-intro');
      }
      if(portrait&&original)portrait.replaceChildren(site.avatar?picture(site.avatar,'site-avatar'):original);
      after(find('.id-name'),site.signature,'site-signature');
    }
    function reload(){settings=null;refresh()}
    window.addEventListener('storage',e=>{if(e.key==='blog.site.version')reload()},{signal});
    window.addEventListener('pageshow',e=>{if(e.persisted)reload()},{signal});
    refresh();
  });
}

/* ============================================================================
   Terminal Command Palette (Ctrl+K / Cmd+K), Code Copy, Reading Font Size,
   and Selection Excerpt Quote Card Generator (Graphic Realism Canvas)
   ============================================================================ */
(()=>{
  let cachedArticles = null;
  async function loadArticles(){
    if(cachedArticles) return cachedArticles;
    const map = new Map();
    try{
      const raw = document.getElementById('search-index')?.textContent;
      if(raw){
        const idx = JSON.parse(raw);
        for(const [id, item] of Object.entries(idx)){
          map.set(String(id), {title: item.title||'', url: '/article/'+id+'/', meta: (item.labels||[]).slice(0,2).map(t=>'#'+t).join(' ')});
        }
      }
    }catch{}
    document.querySelectorAll('.listing .row[href]').forEach(row=>{
      const href = row.getAttribute('href')||'';
      const title = row.querySelector('h3')?.textContent?.trim()||'';
      const date = row.querySelector('time')?.textContent?.trim()||'';
      if(href && title && !map.has(href)) map.set(href, {title, url: href, meta: date});
    });
    if(document.querySelector('script[data-online]')){
      try{
        const res = await fetch('/api/articles', {signal: AbortSignal.timeout(2500)});
        if(res.ok){
          const data = await res.json();
          for(const p of (data.items||[])){
            if(!p.id || !p.title) continue;
            const url = '/article/'+p.id+'/';
            const day = p.published ? String(p.published).slice(0,10).replaceAll('-','.') : '';
            map.set(url, {title: p.title, url, meta: day || 'ARTICLE', search: [p.title, p.summary||'', ...(p.tags||[])].join(' ').toLowerCase()});
          }
        }
      }catch{}
    }
    cachedArticles = [...map.values()].map(x=>({...x, search: (x.search || (x.title+' '+x.meta)).toLowerCase()}));
    return cachedArticles;
  }

  function wrapLines(ctx, text, maxW){
    const lines = [];
    for(const para of String(text).split(/\n+/)){
      const s = para.trim();
      if(!s) continue;
      let cur = '';
      for(const ch of s){
        const next = cur + ch;
        if(cur && ctx.measureText(next).width > maxW){
          lines.push(cur);
          cur = ch.trim() ? ch : '';
        }else{
          cur = next;
        }
      }
      if(cur) lines.push(cur);
    }
    return lines.length ? lines : [''];
  }

  function renderQuoteCard(canvas, quote, title, dateStr, theme){
    const dark = theme === 'dark';
    const W = 1080;
    const padX = 88;
    const ctx = canvas.getContext('2d');
    ctx.font = '500 38px "IBM Plex Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
    const lines = wrapLines(ctx, quote, W - padX * 2 - 42).slice(0, 11);
    const lineH = 62;
    const H = Math.max(660, 320 + lines.length * lineH + 140);
    canvas.width = W;
    canvas.height = H;

    const bg = dark ? '#050812' : '#f2f5fa';
    const paper = dark ? '#091022' : '#ffffff';
    const ink = dark ? '#ebf2ff' : '#070d1f';
    const muted = dark ? '#8fa5cc' : '#445473';
    const blue = dark ? '#2e68ff' : '#002fa7';
    const lime = '#ccff00';
    const grid = dark ? 'rgba(46,104,255,0.12)' : 'rgba(0,47,167,0.07)';
    const border = dark ? '#233b70' : '#c3cfe4';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    for(let x = 0; x <= W; x += 48){ ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for(let y = 0; y <= H; y += 48){ ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Outer Graphic Realism Card Frame with top-right chamfer
    const m = 44, cut = 30;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(m, m);
    ctx.lineTo(W - m - cut, m);
    ctx.lineTo(W - m, m + cut);
    ctx.lineTo(W - m, H - m);
    ctx.lineTo(m, H - m);
    ctx.closePath();
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top signal strip
    ctx.clip();
    ctx.fillStyle = blue;
    ctx.fillRect(m, m, (W - m * 2) * 0.76, 8);
    ctx.fillStyle = lime;
    ctx.fillRect(m + (W - m * 2) * 0.76, m, (W - m * 2) * 0.18, 8);
    ctx.fillStyle = ink;
    ctx.fillRect(m + (W - m * 2) * 0.94, m, (W - m * 2) * 0.06, 8);
    ctx.restore();

    // Header badge
    ctx.fillStyle = blue;
    ctx.fillRect(padX, 94, 152, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px "Kode Mono","JetBrains Mono",Consolas,monospace';
    ctx.fillText('DF // 152', padX + 18, 117);

    ctx.fillStyle = muted;
    ctx.font = '700 18px "Kode Mono","JetBrains Mono",Consolas,monospace';
    ctx.fillText('EXCERPT ARCHIVE  ·  ' + (dateStr || new Date().toISOString().slice(0,10).replaceAll('-','.')), padX + 174, 117);

    // Acid-lime vertical accent bar + quotation text
    const textTop = 204;
    ctx.fillStyle = lime;
    ctx.fillRect(padX, textTop - 26, 7, Math.max(76, lines.length * lineH - 8));

    ctx.fillStyle = ink;
    ctx.font = '500 38px "IBM Plex Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
    lines.forEach((line, i) => {
      ctx.fillText(line, padX + 34, textTop + 12 + i * lineH);
    });

    // Divider + Footer attribution
    const footY = H - 122;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, footY - 30);
    ctx.lineTo(W - padX, footY - 30);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = '700 24px "IBM Plex Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
    const cleanTitle = (title || 'DF_ARCHIVE').slice(0, 32);
    ctx.fillText('—— 《' + cleanTitle + '》', padX, footY + 12);

    ctx.fillStyle = muted;
    ctx.font = '600 17px "Kode Mono","JetBrains Mono",Consolas,monospace';
    const host = location.host || 'DDDF152';
    ctx.fillText('DDDF152  /  ' + host, padX, footY + 46);

    // Minimalist DF orbital colophon stamp on bottom-right
    const sx = W - padX - 34, sy = footY + 20;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.strokeStyle = blue;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 12, -0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = lime;
    ctx.beginPath();
    ctx.arc(-18, -11, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = blue;
    ctx.beginPath();
    ctx.arc(20, 9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = '700 18px "Kode Mono","JetBrains Mono",Consolas,monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DF', 0, 6);
    ctx.restore();
  }

  window.blogPage(signal=>{
    // 1. Reading Font Size Cycle (persisted)
    const panel = document.querySelector('article.panel');
    const fontBtn = document.getElementById('font-cycle');
    if(panel){
      const modes = ['md', 'lg', 'sm'];
      const labels = {sm: '字号 A-', md: '字号 A', lg: '字号 A+'};
      const applyFont = m => {
        panel.classList.remove('font-sm', 'font-lg');
        if(m !== 'md') panel.classList.add('font-' + m);
        if(fontBtn) fontBtn.textContent = labels[m] || '字号 A';
        try{ localStorage.setItem('journal.font', m); }catch{}
      };
      let cur = 'md';
      try{ const saved = localStorage.getItem('journal.font'); if(modes.includes(saved)) cur = saved; }catch{}
      applyFont(cur);
      if(fontBtn){
        fontBtn.addEventListener('click', ()=>{
          cur = modes[(modes.indexOf(cur) + 1) % modes.length];
          applyFont(cur);
        }, {signal});
      }
    }

    // 2. One-click Code Block Copy Button
    document.querySelectorAll('article .prose pre').forEach(pre=>{
      if(pre.querySelector('.code-copy-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.textContent = 'COPY';
      btn.setAttribute('aria-label', '复制代码');
      btn.addEventListener('click', async ()=>{
        const text = (pre.querySelector('code') || pre).textContent || '';
        try{
          await navigator.clipboard.writeText(text);
        }catch{
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
          document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
        }
        btn.textContent = 'COPIED ✓';
        btn.classList.add('is-copied');
        setTimeout(()=>{ btn.textContent = 'COPY'; btn.classList.remove('is-copied'); }, 1600);
      }, {signal});
      pre.append(btn);
    });

    // 3. Selection Quote-Card Generator inside article .prose
    const prose = document.querySelector('article .prose');
    const qDialog = document.getElementById('quote-dialog');
    const qCanvas = document.getElementById('quote-canvas');
    if(prose && qDialog && qCanvas){
      let pop = null;
      let activeQuote = '';
      let qTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const titleText = document.querySelector('article.panel h1')?.textContent?.trim() || document.title;
      const dateText = document.querySelector('article.panel .meta time')?.textContent?.trim() || '';

      const hidePop = () => { pop?.remove(); pop = null; };
      signal.addEventListener('abort', hidePop, {once: true});

      const showPop = (rect, text) => {
        hidePop();
        activeQuote = text;
        pop = document.createElement('button');
        pop.type = 'button';
        pop.className = 'quote-pop';
        pop.textContent = '「生成摘录卡」';
        const left = Math.max(76, Math.min(innerWidth - 76, rect.left + rect.width / 2));
        const top = Math.max(54, rect.top - 10);
        pop.style.left = left + 'px';
        pop.style.top = top + 'px';
        pop.addEventListener('mousedown', e => e.preventDefault());
        pop.addEventListener('click', () => {
          hidePop();
          qTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
          qDialog.querySelectorAll('[data-qtheme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.qtheme === qTheme)));
          renderQuoteCard(qCanvas, activeQuote, titleText, dateText, qTheme);
          if(!qDialog.open) qDialog.showModal();
        });
        document.body.append(pop);
      };

      const checkSelection = () => {
        const sel = window.getSelection();
        if(!sel || sel.isCollapsed || !sel.rangeCount){ hidePop(); return; }
        const text = sel.toString().trim().replace(/\s+/g, ' ');
        if(text.length < 8 || text.length > 280){ hidePop(); return; }
        const range = sel.getRangeAt(0);
        if(!prose.contains(range.commonAncestorContainer)){ hidePop(); return; }
        const rect = range.getBoundingClientRect();
        if(!rect.width && !rect.height){ hidePop(); return; }
        showPop(rect, text);
      };

      document.addEventListener('mouseup', () => setTimeout(checkSelection, 20), {signal});
      document.addEventListener('keyup', () => setTimeout(checkSelection, 20), {signal});
      document.addEventListener('scroll', hidePop, {passive: true, signal});

      qDialog.querySelectorAll('[data-qtheme]').forEach(b => {
        b.addEventListener('click', () => {
          qTheme = b.dataset.qtheme;
          qDialog.querySelectorAll('[data-qtheme]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          renderQuoteCard(qCanvas, activeQuote, titleText, dateText, qTheme);
        }, {signal});
      });
      qDialog.querySelector('.quote-close')?.addEventListener('click', () => qDialog.close(), {signal});
      qDialog.addEventListener('click', e => { if(e.target === qDialog) qDialog.close(); }, {signal});

      document.getElementById('quote-download')?.addEventListener('click', () => {
        qCanvas.toBlob(blob => {
          if(!blob) return;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'df152-excerpt.png';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        }, 'image/png');
      }, {signal});

      document.getElementById('quote-copy-text')?.addEventListener('click', async e => {
        const btn = e.currentTarget;
        const copyStr = `「${activeQuote}」\n——《${titleText}》 ${location.href.split('#')[0]}`;
        try{ await navigator.clipboard.writeText(copyStr); btn.textContent = '已复制 ✓'; setTimeout(() => btn.textContent = '复制摘录文案', 1600); }
        catch{ prompt('请复制摘录', copyStr); }
      }, {signal});
    }

    // 4. Terminal Command Palette (Ctrl+K / Cmd+K)
    const dlg = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-input');
    const ul = document.getElementById('cmd-list');
    const openBtn = document.getElementById('cmd-open');
    if(!dlg || !input || !ul) return;

    const go = url => {
      dlg.close();
      if(url.startsWith('http') || url === '/rss.xml'){ window.open(url, '_blank', 'noopener'); return; }
      location.assign(url);
    };
    const baseCommands = [
      {title: '切换昼夜主题', meta: 'ACTION // THEME', search: '切换 昼夜 日间 夜间 暗黑 theme dark light', run: () => { dlg.close(); document.getElementById('theme')?.click(); }},
      {title: '随机阅读一篇文章', meta: 'ACTION // RANDOM', search: '随机 阅读 漫游 random', run: () => { dlg.close(); window.blogRandom ? window.blogRandom() : location.assign('/random/'); }},
      {title: '首页 · DF_ARCHIVE', meta: 'NAV // 00', search: '首页 主页 home index', run: () => go('/')},
      {title: '动态 · 随手记录', meta: 'NAV // 01', search: '动态 说说 杂谈 moment chatter', run: () => go('/read/moment/')},
      {title: '每日选刊', meta: 'NAV // 02', search: '每日 选刊 daily', run: () => go('/read/daily/')},
      {title: '照片墙', meta: 'NAV // 03', search: '照片墙 摄影 图库 photowall photo', run: () => go('/explore/photowall/')},
      {title: '项目清单', meta: 'NAV // 04', search: '项目 作品 projects', run: () => go('/explore/projects/')},
      {title: '友链', meta: 'NAV // 05', search: '友链 朋友 friends', run: () => go('/explore/friends/')},
      {title: '灵境 · 星图与记忆瓶', meta: 'NAV // 06', search: '灵境 星图 记忆瓶 lab', run: () => go('/lab/')},
      {title: '留言板', meta: 'NAV // 07', search: '留言 评论 messages guestbook', run: () => go('/messages/')},
      {title: '订阅 RSS 2.0', meta: 'FEED // XML', search: 'rss feed 订阅 xml atom', run: () => go('/rss.xml')},
      {title: '回到页面顶部', meta: 'ACTION // TOP', search: '顶部 top scroll', run: () => { dlg.close(); scrollTo({top: 0, behavior: 'smooth'}); }},
    ];

    let items = [], active = 0;
    const renderList = () => {
      const q = input.value.trim().toLowerCase();
      const filtered = q ? items.filter(x => x.search.includes(q)) : items.slice(0, 14);
      active = Math.min(active, Math.max(0, filtered.length - 1));
      ul.replaceChildren();
      if(!filtered.length){
        const empty = document.createElement('li');
        empty.className = 'cmd-empty';
        empty.textContent = '没有匹配的文章或指令';
        ul.append(empty);
        return;
      }
      filtered.slice(0, 18).forEach((item, idx) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(idx === active));
        const t = document.createElement('span');
        t.className = 'cmd-title';
        t.textContent = item.title;
        const m = document.createElement('span');
        m.className = 'cmd-sub';
        m.textContent = item.meta;
        li.append(t, m);
        li.addEventListener('mouseenter', () => {
          active = idx;
          ul.querySelectorAll('li[role=option]').forEach((el, i) => el.setAttribute('aria-selected', String(i === active)));
        });
        li.addEventListener('click', () => item.run());
        ul.append(li);
      });
    };

    const openPalette = async () => {
      if(dlg.open){ dlg.close(); return; }
      input.value = '';
      active = 0;
      items = [...baseCommands];
      renderList();
      dlg.showModal();
      input.focus();
      const arts = await loadArticles();
      if(signal.aborted) return;
      const artCmds = arts.map(a => ({title: a.title, meta: 'POST // ' + (a.meta || 'READ'), search: a.search, run: () => go(a.url)}));
      items = [...artCmds, ...baseCommands];
      renderList();
    };

    openBtn?.addEventListener('click', openPalette, {signal});
    input.addEventListener('input', () => { active = 0; renderList(); }, {signal});
    input.addEventListener('keydown', e => {
      const opts = ul.querySelectorAll('li[role=option]');
      if(!opts.length) return;
      if(e.key === 'ArrowDown'){ e.preventDefault(); active = (active + 1) % opts.length; renderList(); opts[active]?.scrollIntoView({block: 'nearest'}); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); active = (active - 1 + opts.length) % opts.length; renderList(); opts[active]?.scrollIntoView({block: 'nearest'}); }
      else if(e.key === 'Enter'){ e.preventDefault(); opts[active]?.click(); }
    }, {signal});
    dlg.addEventListener('click', e => { if(e.target === dlg) dlg.close(); }, {signal});
    document.addEventListener('keydown', e => {
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){
        e.preventDefault();
        openPalette();
      }
    }, {signal});
  });
})();

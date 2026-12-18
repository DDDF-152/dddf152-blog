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
  const initial=document.getElementById('public-profile');
  if(initial)try{settings=Promise.resolve(JSON.parse(initial.textContent))}catch{}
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
   Terminal Command Palette (Ctrl+K / Cmd+K), Code Copy & Reading Font Size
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

    // 3. Terminal Command Palette (Ctrl+K / Cmd+K)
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

;
window.blogPage((signal,setInterval)=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const read=id=>JSON.parse(document.getElementById(id)?.textContent||'[]');
const store=(k,v)=>{try{localStorage.setItem('journal.'+k,JSON.stringify(v))}catch{}};
const load=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('journal.'+k))??fallback}catch{return fallback}};
const el=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;return item};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock=$('#clock');
if(clock){
  const tick=()=>clock.textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false});
  tick();setInterval(tick,1000);
}
all('[data-copy],[data-share]').forEach(b=>b.onclick=async()=>{
  const original=b.textContent,word=b.dataset.copy||location.href.split('#')[0];
  try{await navigator.clipboard.writeText(word);b.textContent='已复制';setTimeout(()=>b.textContent=original,1600)}
  catch{prompt('请复制',word)}
});
const collection=$('.channel .tiles, .channel .masonry, .channel .flow');
const onward={
  '/read/chatter/':['还没有发布杂谈。','读一篇长文','/#articles'],
  '/read/moment/':['还没有发布动态。','去留言板坐坐','/messages/'],
  '/read/daily/':['首期选刊尚未发布。','浏览文章列表','/#articles'],
  '/explore/photowall/':['还没有公开的照片。','去灵境看星图','/lab/'],
  '/explore/projects/':['还没有公开的项目。','看看友链','/explore/friends/'],
  '/explore/friends/':['还没有收录友链。']
};
if(collection&&!$('.edition')&&onward[location.pathname]&&!location.search&&!collection.querySelector('.tile')){
  const [message,label,url]=onward[location.pathname];
  const text=document.createElement('p'),link=document.createElement('a');
  text.className='collection-empty';text.textContent=message;
  if(url){link.href=url;link.textContent=label+' ↗';text.append(link)}
  collection.replaceChildren(text);
  const form=$('.channel .findrow');
  if(form)form.hidden=true;
}
const issueDay=$('.issue-day');
if(issueDay&&!issueDay.dateTime){
  const query=new URLSearchParams(location.search).get('date');
  const date=query&&/^\d{4}-\d{2}-\d{2}$/.test(query)?query:new Date(Date.now()+28800000).toISOString().slice(0,10);
  issueDay.dateTime=date;issueDay.textContent=date.replaceAll('-','.');
}
const lab=$('#memory');
if(lab?.closest('.lab-stage')){
  const items=all('#memory a');
  // High-clarity Graphic Realism optical ink pigments: [name, mid, deep, glow, textAccent]
  const motifs=[
    ['潮汐','#007acc','#003785','#64dcff','#006bb8'],
    ['星夜','#0b43d6','#001b78','#73a8ff','#0038b8'],
    ['林野','#128f66','#064635','#7ef0bc','#0e7553'],
    ['回声','#cf2b72','#6a0d3b','#ff94c2','#b22060'],
    ['思辨','#d98412','#6e3a00','#ffd36b','#ad6608'],
    ['书页','#1f58cc','#092875','#94c3ff','#1848ad'],
    ['微光','#0b9496','#044754','#7af2ea','#09787a'],
  ];
  const fmt=n=>n.toLocaleString('zh-CN');
  const stage=lab.closest('.lab-stage');
  const full=stage.querySelector('.lab-full');
  const header=document.querySelector('header');
  function size(){
    stage.style.setProperty('--bar-height',(header?.getBoundingClientRect().height||0)+'px');
  }
  size();
  const observer=new ResizeObserver(size);
  if(header)observer.observe(header);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  function syncFull(){
    const active=document.fullscreenElement===stage||stage.classList.contains('expanded');
    full.textContent=active?'退出全屏':'全屏';
    full.setAttribute('aria-pressed',String(active));
  }
  function closeFull(){
    stage.classList.remove('expanded');
    if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
    syncFull();
  }
  full.onclick=async()=>{
    if(full.getAttribute('aria-pressed')==='true')return closeFull();
    try{await stage.requestFullscreen()}
    catch{stage.classList.add('expanded')}
    syncFull();
  };
  document.addEventListener('fullscreenchange',syncFull,{signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeFull()},{signal});
  stage.addEventListener('click',e=>{if(e.target.closest('a')&&!e.defaultPrevented)closeFull()},{signal});
  let touched=null;
  stage.addEventListener('pointerdown',e=>{
    if(touched&&!touched.contains(e.target)){touched.classList.remove('reading');touched=null}
  },{signal});

  items.forEach((node,index)=>{
    const words=Number(node.dataset.words)||0,seed=Number(node.dataset.seed)||index+1;
    // Smoothly approach peak luminance without clipping long essays.
    const light=words/(words+2400);
    node.style.setProperty('--light',light);
    let touch=false;
    node.onpointerdown=e=>{touch=e.pointerType==='touch'};
    node.addEventListener('click',e=>{
      if(touch&&e.detail&&e.target.closest('i')&&touched!==node){
        e.preventDefault();touched=node;node.classList.add('reading');
      }
      touch=false;
    });
    const motifIndex=node.dataset.motif!==undefined&&motifs[node.dataset.motif]?Number(node.dataset.motif):Math.abs(seed)%motifs.length;
    const [name,mid,deep,glow,accent]=motifs[motifIndex];
    const id='df'+index,rank=Math.min(1,Math.log1p(words/160)/3.8);
    const starScale=0.58+rank*0.57;
    let x=seed||index+1;
    const rand=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);


    const orbitCount=1+Math.floor(rank*2.6);
    const orbits=Array.from({length:orbitCount},(_,i)=>{
      const a=Math.round((seed%95)+i*52-35),rx=46+i*15,ry=14+i*6;
      const moonAngle=rand()*Math.PI*2;
      const mx=(110+Math.cos(moonAngle)*rx).toFixed(1),my=(115+Math.sin(moonAngle)*ry).toFixed(1);
      return `<g transform="rotate(${a} 110 115)">
        <ellipse cx="110" cy="115" rx="${rx}" ry="${ry}" fill="none" stroke="${glow}" stroke-width=".75" opacity="${(0.36-i*0.07).toFixed(2)}"/>
        <circle cx="${mx}" cy="${my}" r="${(1.5+i*0.35).toFixed(1)}" fill="#ffffff" opacity=".88"/>
        <circle cx="${mx}" cy="${my}" r="${(4.5+i).toFixed(1)}" fill="${glow}" opacity=".22"/>
      </g>`;
    }).join('');

    const spikeH=(56*starScale).toFixed(1),spikeW=(46*starScale).toFixed(1),diag=(25*starScale).toFixed(1);
    const coreR=(2.8+rank*3.6).toFixed(1);
    const star=`
      <circle cx="110" cy="115" r="${(38+rank*34).toFixed(1)}" fill="url(#${id}nebula)"/>
      <circle cx="110" cy="115" r="80" fill="none" stroke="${glow}" stroke-width=".6" stroke-dasharray="2 7" opacity=".06"/>
      <g class="lab-orbits">${orbits}</g>
      <g class="lab-star-core" style="--td:${(10+rand()*7).toFixed(1)}s;--tdel:${(-rand()*5).toFixed(1)}s">
        <line x1="110" y1="${115-Number(spikeH)}" x2="110" y2="${115+Number(spikeH)}" stroke="url(#${id}spikeV)" stroke-width="1.05" stroke-linecap="round"/>
        <line x1="${110-Number(spikeW)}" y1="115" x2="${110+Number(spikeW)}" y2="115" stroke="url(#${id}spikeH)" stroke-width=".85" stroke-linecap="round"/>
        <g opacity=".17" transform="rotate(45 110 115)">
          <line x1="110" y1="${115-Number(diag)}" x2="110" y2="${115+Number(diag)}" stroke="url(#${id}spikeV)" stroke-width=".85"/>
          <line x1="${110-Number(diag)}" y1="115" x2="${110+Number(diag)}" y2="115" stroke="url(#${id}spikeH)" stroke-width=".85"/>
        </g>
        <circle cx="110" cy="115" r="${(Number(coreR)*2.3).toFixed(1)}" fill="url(#${id}halo)"/>
        <circle cx="110" cy="115" r="${coreR}" fill="#ffffff"/>
      </g>`;

    node.style.setProperty('--signal',glow);
    node.style.setProperty('--signal-mid',mid);
    node.style.setProperty('--signal-ink',accent);
    node.style.setProperty('--drift-y',([35,-72,67,-29][index%4]+Math.round(rand()*24))+'px');
    node.style.setProperty('--drift-x',((index%3-1)*(4+Math.round(rand()*10)))+'px');

    const meta=document.createElement('small');
    meta.className="lab-count";
    meta.innerHTML=`<b class="lab-dot" aria-hidden="true"></b>${name} · ${fmt(words)} 字`;
    node.append(meta);

    const defs=`<defs>
      <radialGradient id="${id}nebula">
        <stop offset="0%" stop-color="${glow}" stop-opacity="${0.11+light*0.69}"/>
        <stop offset="45%" stop-color="${mid}" stop-opacity="${0.04+light*0.32}"/>
        <stop offset="100%" stop-color="${deep}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}halo">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
        <stop offset="38%" stop-color="${glow}" stop-opacity=".55"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}spikeV" gradientUnits="userSpaceOnUse" x1="110" y1="${115-Number(spikeH)}" x2="110" y2="${115+Number(spikeH)}">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="52%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}spikeH" gradientUnits="userSpaceOnUse" x1="${110-Number(spikeW)}" y1="115" x2="${110+Number(spikeW)}" y2="115">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="52%" stop-color="#ffffff" stop-opacity=".92"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </linearGradient>
    </defs>`;
    node.querySelector('i').innerHTML=`<svg viewBox="0 0 220 230" aria-hidden="true">${defs}${star}</svg>`;
  });



  // Graphic Realism wireframe isometric cube empty state when month has no posts
  if(!items.length){
    const empty=lab.querySelector('p');
    if(empty){
      empty.className='lab-empty';
      empty.innerHTML='<svg viewBox="0 0 140 144" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.15"><path d="M70 30 L108 46 V94 L70 110 L32 94 V46 Z" stroke-dasharray="4 4"/><path d="M32 46 L70 62 L108 46 M70 62 V110" opacity=".45"/><ellipse cx="70" cy="24" rx="18" ry="6.5"/></g><g class="lab-gr-cross" fill="none" stroke-width="1.3"><path d="M16 44h8M20 40v8M116 44h8M120 40v8M16 102h8M20 98v8M116 102h8M120 98v8"/></g></svg><span>本月还没有收录作品。</span>';
    }
  }

}
const lookup=$('#songinfo');
if(lookup)lookup.onclick=async()=>{
  const data=new FormData();
  data.set('id',$('#id_song_id').value);data.set('csrfmiddlewaretoken',lookup.form.elements.csrfmiddlewaretoken.value);
  try{
    const song=await (await fetch('/studio/song/',{method:'POST',body:data})).json();
    if(song.error)return alert(song.error);
    $('#id_title').value=song.title;$('#id_description').value=song.artist;$('#id_image_url').value=song.cover;
  }catch{alert('无法连接，请手动填写。')}
};
const toc=$('#toc');
if(toc){
  all('article .prose :is(h1,h2,h3,h4)').forEach((heading,i)=>{
    heading.id='section-'+i;
    const a=el('a',heading.textContent);a.href='#'+heading.id;
    a.style.marginLeft=Math.max(0,Number(heading.tagName[1])-2)+'em';
    toc.append(a);toc.hidden=false;
  });
  let frame=0;
  const bar=$('.progress'),prose=$('article .prose');
  bar.style.cssText='width:100%;transform-origin:left';
  const progress=()=>{
    frame=0;
    const article=prose.getBoundingClientRect();
    bar.style.transform='scaleX('+Math.min(1,Math.max(0,(innerHeight-article.top)/Math.max(1,article.height)))+')';
  };
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(progress)},{passive:true,signal});
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
  addEventListener('resize',progress,{signal});
  progress();
}
const lightbox=$('#lightbox');
if(lightbox){
  let selected=0;
  const photos=all('[data-photo],.prose img');
  function show(i){
    selected=(i+photos.length)%photos.length;
    const img=photos[selected];
    lightbox.querySelector('img').src=img.dataset.original||img.src;
    lightbox.querySelector('span').textContent=(selected+1)+' / '+photos.length+'　'+img.alt;
    if(!lightbox.open)lightbox.showModal();
  }
  photos.forEach((p,i)=>{p.tabIndex=0;p.onclick=()=>show(i);p.onkeydown=e=>{if(e.key==='Enter')show(i)}});
  all('[data-photo-step]').forEach(b=>b.onclick=()=>show(selected+Number(b.dataset.photoStep)));
  lightbox.onkeydown=e=>{if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1)};
}
const hero=$('.hero');
if(hero){
  const wallpapers=read('backgrounds');
  let index=0;
  const swap=()=>{
    for(const key of ['day','night']){
      const files=wallpapers[key]||[];
      if(files.length)hero.style.setProperty('--'+key,'url('+JSON.stringify(files[index%files.length])+')');
    }
    index++;
  };
  swap();
  const delay=Number($('#sky').dataset.interval);
  if(!reduced && delay && Object.values(wallpapers).some(files=>files.length>1))setInterval(swap,Math.max(delay,4)*1000);
  const lines=read('announcements').filter(Boolean);
  if(lines.length&&!reduced){
    let n=0;
    const add=()=>{
      if(document.hidden)return;
      const item=el('span',lines[n++%lines.length]);item.style.top=(10+Math.random()*68)+'%';
      $('#sky').append(item);setTimeout(()=>item.remove(),17000);
    };
    add();setInterval(add,5000);
  }
}
all('.reel').forEach(box=>{
  let n=0;
  const slides=Array.from(box.querySelectorAll('.slide'));
  const step=dir=>{
    box.dataset.rotated='';
    slides[n].hidden=true;n=(n+dir+slides.length)%slides.length;slides[n].hidden=false;
  };
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
  const wait=Number(box.dataset.rotate);
  if(!reduced&&wait&&slides.length>1)setInterval(()=>{if(!box.matches(':hover,:focus-within'))step(1)},Math.max(wait,4)*1000);
});

$('#open-contacts')?.addEventListener('click',()=>$('#contact-dialog').showModal());
all('.deck').forEach(deck=>{
  const sheets=Array.from(deck.querySelectorAll('.sheet'));
  const dots=Array.from(deck.querySelectorAll('.pager button'));
  if(!dots.length)return;
  let current=0;
  function select(i){
    deck.dataset.rotated='';
    sheets[current].hidden=true;
    dots[current].setAttribute('aria-pressed','false');
    current=(i+sheets.length)%sheets.length;
    sheets[current].hidden=false;
    dots[current].setAttribute('aria-pressed','true');
  }
  dots.forEach((b,i)=>b.onclick=()=>select(i));
  if(!reduced && sheets.length>1 && Number(deck.dataset.rotate))setInterval(()=>{
    if(!document.hidden && !deck.matches(':hover,:focus-within'))select(current+1);
  },1000*Math.max(4,Number(deck.dataset.rotate)));
});

const pet=$('#companion');
if(!pet)return;
const tools=$('#toolbox'),bubble=$('#bubble');
pet.style.width=pet.style.height=pet.dataset.size+'px';
const position=(x,y)=>{
  pet.style.left=Math.max(0,Math.min(innerWidth-pet.offsetWidth,x))+'px';
  pet.style.top=Math.max(0,Math.min(innerHeight-pet.offsetHeight,y))+'px';
};
const restore=()=>{const coords=load('pet',null);if(coords)position(...coords)};
restore();addEventListener('resize',restore,{signal});
let origin,moved=false;
pet.onpointerdown=e=>{
  origin=[e.clientX,e.clientY,pet.offsetLeft,pet.offsetTop];moved=false;pet.setPointerCapture(e.pointerId);
};
pet.onpointermove=e=>{
  if(!origin)return;
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
  if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
  if(moved)position(origin[2]+dx,origin[3]+dy);
};
pet.onpointerup=()=>{if(moved)store('pet',[pet.offsetLeft,pet.offsetTop]);origin=null};
pet.onpointercancel=()=>origin=null;
pet.onclick=e=>{if(moved&&e.detail){moved=false;return}tools.showModal()};
$('#hide-pet').onclick=()=>{tools.close();pet.hidden=true;bubble.hidden=true};
const phrases=read('pet-lines').filter(Boolean);
let seq=0;
function talk(){return phrases[seq++%phrases.length]||'今天想看什么？'}
if($('#feed')){
  $('#feed').onclick=()=>$('#pet-text').textContent='谢谢你！我会安静陪你读完这一页。';
  $('#pet-chat').onclick=()=>$('#pet-text').textContent=talk();
  $('#random').onclick=()=>window.blogRandom?window.blogRandom():location.assign('/random/');
  const interval=Number(pet.dataset.interval);
  if(interval>0)setInterval(()=>{
    if(tools.open||document.hidden||pet.hidden)return;
    bubble.textContent=talk();bubble.hidden=false;setTimeout(()=>bubble.hidden=true,4500);
  },Math.max(10,interval)*1000);
}
const chat=$('#chat');
if(chat)chat.onsubmit=async e=>{
  e.preventDefault();$('#pet-text').textContent='正在等回复……';
  try{
    const answer=await (await fetch('/api/pet/',{method:'POST',body:new FormData(chat)})).json();
    $('#pet-text').textContent=answer.error||answer.answer;
    if(answer.answer)chat.elements.text.value='';
  }catch{$('#pet-text').textContent='连接失败，请稍后再试。'}
};
if($('#todo')){
  const tasks=load('tasks',[]);
  function list(){
    store('tasks',tasks);$('#tasks').replaceChildren();
    tasks.forEach((task,i)=>{
      const label=el('label',''),cb=el('input',''),remove=el('button','移除'),row=el('div','');
      row.className='actions';cb.type='checkbox';cb.checked=task.done;
      cb.onchange=()=>{task.done=cb.checked;store('tasks',tasks)};
      remove.onclick=()=>{tasks.splice(i,1);list()};
      label.append(cb,el('span',task.text));row.append(label,remove);$('#tasks').append(row);
    });
  }
  $('#todo').onsubmit=e=>{
    e.preventDefault();const field=e.target.querySelector('input');
    if(field.value.trim())tasks.push({text:field.value.trim(),done:false});
    field.value='';list();
  };list();
}
const calc=$('#calc'),display=calc.querySelector('output');
let value='0',op='',acc=0,reset=true;
for(const key of ['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','=']){
  const btn=el('button',key);
  btn.onclick=()=>{
    if(key==='C'){acc=0;value='0';op='';reset=true}
    else if(/[0-9.]/.test(key)){
      if(reset)value='0';reset=false;
      if(key==='.'&&!value.includes('.'))value+='.';
      else if(key!=='.'&&value.length<16)value=value==='0'?key:value+key;
    }else if(key==='⌫')value=value.slice(0,-1)||'0';
    else if(key==='±')value=String(-Number(value));
    else if(key==='%')value=String(Number(value)/100);
    else{
      const n=Number(value);
      if(op&&!reset)acc={'+':acc+n,'−':acc-n,'×':acc*n,'÷':acc/n}[op];
      else acc=n;
      value=Number.isFinite(acc)?String(+acc.toPrecision(12)):'错误';
      op=key==='='?'':key;reset=true;
    }
    display.textContent=value;
  };
  calc.append(btn);
}
if(pet.dataset.effects==='1'&&!reduced){
  document.addEventListener('click',e=>{
    const star=el('span','✧');star.className='spark';star.style.left=e.clientX+'px';star.style.top=e.clientY+'px';
    document.body.append(star);setTimeout(()=>star.remove(),700);
  },{signal});
}
});

;
// Curated LeiBox Motion Engine — Klein-Blue Graphic Realism Blog
// Effects: ink-spread × distortion-waves cross-page & SPA view transitions,
//          fluid-tooltip nav pill, perforated-stamp-cards spring tilt + sheen,
//          stacked-metadata spring tag spread, sailing-toc curved route tracker,
//          notes-text-color reader passage highlighter.
(() => {
  'use strict';
  if (window.blogTransition) return;

  const VT_KEY = 'journal.vt';
  const VT_BAG_KEY = 'journal.vtBag.07';
  const VT_MODES = ['ink','shutter','slash','dots','file','wave','scan','hinge'];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  let activeVT = null;

  // Shuffle-bag picker: cycles through all 8 transition modes with zero back-to-back repeats
  let memory={bag:[],last:''};
  function pickMode() {
    let state=memory;
    try {
      const saved = JSON.parse(sessionStorage.getItem(VT_BAG_KEY) || 'null');
      if (saved && Array.isArray(saved.bag)) state = saved;
    } catch {}
    let bag = state.bag.filter(m => VT_MODES.includes(m));
    if (!bag.length) {
      bag = VT_MODES.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (state.last && bag[0] === state.last && bag.length > 1) {
        const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
        [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
      }
    }
    const mode = bag.shift();
    memory={bag,last:mode};
    try { sessionStorage.setItem(VT_BAG_KEY, JSON.stringify(memory)); } catch {}
    return mode;
  }

  function resolveOrigin(origin, el) {
    if (origin && Number.isFinite(origin.x) && Number.isFinite(origin.y) && (origin.x > 0 || origin.y > 0)) {
      return { x: Math.round(clamp(origin.x, 0, innerWidth)), y: Math.round(clamp(origin.y, 0, innerHeight)) };
    }
    if (el && typeof el.getBoundingClientRect === 'function') {
      const r = el.getBoundingClientRect();
      if (r.width || r.height) {
        return {
          x: Math.round(clamp(r.left + r.width / 2, 0, innerWidth)),
          y: Math.round(clamp(r.top + r.height / 2, 0, innerHeight)),
        };
      }
    }
    return { x: Math.round(innerWidth * 0.5), y: Math.round(innerHeight * 0.36) };
  }

  function rememberDestination(href) {
    try { sessionStorage.setItem(VT_KEY, JSON.stringify({href,t:Date.now()})); } catch {}
  }

  function setOrigin(origin) {
    const pt=resolveOrigin(origin);
    root.style.setProperty('--vt-x',pt.x+'px');
    root.style.setProperty('--vt-y',pt.y+'px');
    root.dataset.vtMode=pickMode();
    const radius=Math.hypot(Math.max(pt.x,innerWidth-pt.x),Math.max(pt.y,innerHeight-pt.y));
    root.style.setProperty('--vt-r',Math.ceil(radius+16)+'px');
  }

  // Full-document links use one entry fade, never a second view transition.
  addEventListener('click', e => {
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const link=e.target.closest('a[href]');
    if(!link||link.target||link.hasAttribute('download'))return;
    const u=new URL(link.href,location.href);
    if(u.origin===location.origin && (u.pathname!==location.pathname||u.search!==location.search)){
      rememberDestination(u.href);
    }
  });
  const root=document.documentElement;
  function fallbackFrames(mode){
    const start={
      ink:{clipPath:'circle(0 at var(--vt-x) var(--vt-y))'},
      shutter:{clipPath:'inset(0 0 100% 0)'},
      slash:{clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},
      dots:{opacity:0,transform:'scale(.96)'},
      file:{opacity:0,transform:'translateY(9vh) rotate(1deg)'},
      wave:{clipPath:'inset(100% 0 0 0)'},
      scan:{clipPath:'inset(50% 0)'},
      hinge:{opacity:0,transform:'perspective(1200px) rotateY(-14deg)'}
    }[mode];
    const end=mode==='ink'?{clipPath:'circle(150% at var(--vt-x) var(--vt-y))'}:
      mode==='slash'?{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}:
      start.clipPath?{clipPath:'inset(0)'}:{opacity:1,transform:'none'};
    return [start,end];
  }
  let fade;
  function stop(){
    delete root.dataset.vtEntry;
    fade?.cancel();
    activeVT?.skipTransition();
    activeVT=null;
    root.classList.remove('vt-back');
  }
  addEventListener('pagehide',stop);
  window.blogTransition={
    rememberDestination,
    async swap(commit,origin,back,signal){
      await Promise.resolve();
      if(signal.aborted)return;
      stop();
      if(reduced()){commit();return}
      setOrigin(origin);
      if(!document.startViewTransition||!window.CSS?.registerProperty){
        if(commit())fade=document.querySelector('main')?.animate?.(
          fallbackFrames(root.dataset.vtMode),{duration:390,easing:'cubic-bezier(.2,.7,.2,1)'});
        return;
      }
      root.classList.toggle('vt-back',back);
      const vt=activeVT=document.startViewTransition(()=>{
        if(!signal.aborted)commit();
      });
      // Skipping an interrupted snapshot rejects ready, but must not retry navigation.
      vt.ready.catch(()=>{});
      const done=()=>{
        if(activeVT===vt){
          activeVT=null;
          root.classList.remove('vt-back');
        }
      };
      vt.finished.then(done,done);
      await vt.updateCallbackDone;
    }
  };
})();

window.blogPage((signal) => {
  'use strict';

  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => media.matches;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const cleanups = [];
  signal.addEventListener('abort', () => {
    while (cleanups.length) {
      try { cleanups.pop()(); } catch {}
    }
  }, { once: true });

  // Analytical critically/under-damped spring (adapted from LeiBox stacked-metadata-spring)
  function stepSpring(state, stiffness, damping, dt) {
    const force = (state.target - state.value) * stiffness;
    state.velocity = (state.velocity + force * dt) * Math.exp(-damping * dt);
    state.value += state.velocity * dt;
    if (Math.abs(state.target - state.value) < 0.01 && Math.abs(state.velocity) < 0.05) {
      state.value = state.target;
      state.velocity = 0;
      return false;
    }
    return true;
  }

  /* ========================================================================
     1. FLUID SPRING NAV & FILTER INDICATOR (LeiBox fluid-tooltip / glass-tab)
     ======================================================================== */
  function mountFluidBar(container, itemSelector, activeSelector, opts = {}) {
    if (!container) return;
    const items = [...container.querySelectorAll(itemSelector)].filter(
      el => el.offsetWidth > 0 && el.offsetHeight > 0
    );
    if (items.length < 2) return;

    const pill = document.createElement('i');
    pill.className = 'fluid-pill';
    pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);
    container.classList.add('has-fluid-pill');

    const padX = opts.padX ?? 8;
    const padY = opts.padY ?? 2;
    const sX = { value: 0, target: 0, velocity: 0 };
    const sY = { value: 0, target: 0, velocity: 0 };
    const sW = { value: 0, target: 0, velocity: 0 };
    const sH = { value: 0, target: 0, velocity: 0 };
    let visible = false, raf = 0, last = 0, currentHot = null;

    function measure(el) {
      const cr = container.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      return {
        x: er.left - cr.left - padX,
        y: er.top - cr.top - padY,
        w: er.width + padX * 2,
        h: er.height + padY * 2,
      };
    }

    function paint() {
      pill.style.transform = `translate3d(${sX.value.toFixed(2)}px,${sY.value.toFixed(2)}px,0)`;
      pill.style.width = `${Math.max(0, sW.value).toFixed(2)}px`;
      pill.style.height = `${Math.max(0, sH.value).toFixed(2)}px`;
      pill.style.opacity = visible ? '1' : '0';
    }

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      const m1 = stepSpring(sX, 155, 18, dt);
      const m2 = stepSpring(sY, 155, 18, dt);
      const m3 = stepSpring(sW, 155, 18, dt);
      const m4 = stepSpring(sH, 155, 18, dt);
      paint();
      if (m1 || m2 || m3 || m4) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    function moveTo(el, snap = false) {
      if (currentHot && currentHot !== el) currentHot.classList.remove('is-fluid-hot');
      currentHot = el || null;
      if (!el) {
        visible = false;
        pill.style.opacity = '0';
        return;
      }
      el.classList.add('is-fluid-hot');
      const m = measure(el);
      const firstSnap = !visible || snap || reduced();
      visible = true;
      sX.target = m.x; sY.target = m.y; sW.target = m.w; sH.target = m.h;
      if (firstSnap) {
        sX.value = m.x; sY.value = m.y; sW.value = m.w; sH.value = m.h;
        sX.velocity = sY.velocity = sW.velocity = sH.velocity = 0;
        paint();
      } else if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    }

    const activeEl = () => container.querySelector(activeSelector);
    moveTo(activeEl(), true);

    for (const item of items) {
      item.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch') return;
        moveTo(item);
      }, { signal });
      item.addEventListener('focus', () => moveTo(item), { signal });
    }
    container.addEventListener('pointerleave', () => moveTo(activeEl()), { signal });
    container.addEventListener('focusout', e => {
      if (!container.contains(e.relatedTarget)) moveTo(activeEl());
    }, { signal });
    addEventListener('resize', () => moveTo(currentHot || activeEl(), true), { signal });

    cleanups.push(() => {
      if (raf) cancelAnimationFrame(raf);
      pill.remove();
      container.classList.remove('has-fluid-pill');
      items.forEach(el => el.classList.remove('is-fluid-hot'));
    });
  }

  mountFluidBar(document.querySelector('header nav'), ':scope > a, :scope > details > summary', ':scope > a[aria-current]', { padX: 8, padY: 4 });
  mountFluidBar(document.querySelector('.filters'), ':scope > a', ':scope > a.selected', { padX: 0, padY: 0 });

  /* ========================================================================
     2. SPRING TILT + OPTICAL POINTER SHEEN (LeiBox perforated-stamp-cards)
     ======================================================================== */
  (function mountCardSheen() {
    if (reduced() || matchMedia('(hover: none)').matches) return;
    const cards = [...document.querySelectorAll('.deck, .glass-cut, .tiles > .tile')];
    if (!cards.length) return;

    const states = cards.map(card => {
      card.classList.add('gr-tilt-card');
      let sheen = card.querySelector(':scope > .gr-sheen');
      if (!sheen) {
        sheen = document.createElement('i');
        sheen.className = 'gr-sheen';
        sheen.setAttribute('aria-hidden', 'true');
        card.append(sheen);
      }
      return {
        card, sheen,
        hover: false,
        rx: { value: 0, target: 0, velocity: 0 },
        ry: { value: 0, target: 0, velocity: 0 },
        ty: { value: 0, target: 0, velocity: 0 },
      };
    });

    const moving=new Set();
    let raf = 0, last = 0;

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      let alive = false;
      for (const s of moving) {
        if(s.dirty){
          s.dirty=false;
          const r = s.card.getBoundingClientRect();
          if (!r.width || !r.height) { moving.delete(s); continue; }
          const nx = clamp((s.x - r.left) / r.width, 0, 1);
          const ny = clamp((s.y - r.top) / r.height, 0, 1);
          s.sheen.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
          s.sheen.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
          if (!s.hover) { s.hover = true; s.card.dataset.tilting = 'true'; }
          // Restrained Graphic Realism tilt (±2.6 deg max)
          s.rx.target = (0.5 - ny) * 5.2;
          s.ry.target = (nx - 0.5) * 5.2;
          s.ty.target = -3;
        }
        const a = stepSpring(s.rx, 110, 15, dt);
        const b = stepSpring(s.ry, 110, 15, dt);
        const c = stepSpring(s.ty, 125, 16, dt);
        if (a || b || c) alive = true; else moving.delete(s);
        if (s.rx.value === 0 && s.ry.value === 0 && s.ty.value === 0) {
          s.card.style.transform = '';
        } else {
          s.card.style.transform =
            `perspective(900px) translateY(${s.ty.value.toFixed(2)}px) rotateX(${s.rx.value.toFixed(2)}deg) rotateY(${s.ry.value.toFixed(2)}deg)`;
        }
      }
      if (alive) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    const SHEEN_TONES = [
      ['rgba(255,255,255,.32)', 'rgba(204,255,0,.14)', 'rgba(0,47,167,.10)'],
      ['rgba(220,238,255,.34)', 'rgba(46,104,255,.15)', 'rgba(0,200,255,.09)'],
      ['rgba(255,255,255,.28)', 'rgba(0,200,255,.12)', 'rgba(255,43,120,.08)'],
    ];
    for (const s of states) {
      s.card.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch' || reduced()) return;
        const tone = SHEEN_TONES[Math.floor(Math.random() * SHEEN_TONES.length)];
        s.sheen.style.setProperty('--sh-core', tone[0]);
        s.sheen.style.setProperty('--sh-mid', tone[1]);
        s.sheen.style.setProperty('--sh-edge', tone[2]);
      }, { signal });
      s.card.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || reduced()) return;
        s.x=e.clientX; s.y=e.clientY; s.dirty=true;
        moving.add(s);
        kick();
      }, { signal });
      s.card.addEventListener('pointerleave', () => {
        moving.add(s); s.dirty=false;
        s.hover = false;
        s.card.dataset.tilting = 'false';
        s.rx.target = 0; s.ry.target = 0; s.ty.target = 0;
        kick();
      }, { signal });
    }

    cleanups.push(() => {
      if (raf) cancelAnimationFrame(raf);
      for (const s of states) {
        s.card.style.transform = '';
        delete s.card.dataset.tilting;
        s.sheen.remove();
      }
    });
  })();

  /* ========================================================================
     3. STACKED METADATA SPRING TAG SPREAD (LeiBox stacked-metadata)
     ======================================================================== */
  (function mountStackedTags() {
    const rows = [...document.querySelectorAll('.row, .timeline .line')];
    const stacks = [];
    for (const row of rows) {
      const tags = [...row.querySelectorAll('span.tag-px')].filter(t => !t.closest('h1,h2,h3,h4'));
      if (tags.length < 2) continue;
      // Only group tags sharing the exact same parent container
      const parent = tags[0].parentElement;
      if (!parent || parent.classList.contains('tag-stack') || tags.some(t => t.parentElement !== parent)) continue;
      const wrap = document.createElement('span');
      wrap.className = 'tag-stack';
      parent.insertBefore(wrap, tags[0]);
      tags.forEach(t => wrap.append(t));

      const spring = { value: 0, target: 0, velocity: 0 };
      stacks.push({ row, wrap, tags, spring });
    }
    if (!stacks.length) return;

    const moving=new Set();
    let raf = 0, last = 0;

    function paintStack(s) {
      const p = clamp(s.spring.value, -0.08, 1.12);
      s.tags.forEach((tag, i) => {
        if (i === 0) return;
        // Collapsed: gently overlapping (-7px each); Expanded: crisp 6px gap
        const tx = (-7 * (1 - p) + 6 * p) * i;
        tag.style.transform = `translateX(${tx.toFixed(2)}px)`;
        tag.style.zIndex = String(s.tags.length - i);
      });
    }

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      let alive = false;
      for (const s of moving) {
        if (stepSpring(s.spring, 118, 17, dt)) alive = true; else moving.delete(s);
        paintStack(s);
      }
      if (alive) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    for (const s of stacks) {
      paintStack(s);
      const expand = () => {
        s.spring.target = 1;
        if (reduced()) { s.spring.value = 1; s.spring.velocity = 0; paintStack(s); }
        else { moving.add(s); if (!raf) raf = requestAnimationFrame(tick); }
      };
      const collapse = () => {
        s.spring.target = 0;
        if (reduced()) { s.spring.value = 0; s.spring.velocity = 0; paintStack(s); }
        else { moving.add(s); if (!raf) raf = requestAnimationFrame(tick); }
      };
      s.row.addEventListener('pointerenter', expand, { signal });
      s.row.addEventListener('pointerleave', collapse, { signal });
      s.row.addEventListener('focusin', expand, { signal });
      s.row.addEventListener('focusout', collapse, { signal });
    }

    cleanups.push(() => { if (raf) cancelAnimationFrame(raf); });
  })();

  /* ========================================================================
     4. SAILING CURVE SCROLL TOC (LeiBox sailing-toc)
     ======================================================================== */
  (function mountSailingToc() {
    const prose = document.querySelector('article .prose');
    if (!prose) return;
    const headings = [...prose.querySelectorAll('h1,h2,h3,h4')].filter(h => h.textContent.trim());
    if (headings.length < 2) return;

    headings.forEach((h, i) => { if (!h.id) h.id = 'section-' + i; });

    document.querySelector('.sail-toc')?.remove();
    const aside = document.createElement('aside');
    aside.className = 'sail-toc';
    aside.setAttribute('aria-label', '文章航行目录');

    const head = document.createElement('div');
    head.className = 'sail-toc-head';
    const tag = document.createElement('span');
    tag.className = 'sail-toc-tag';
    tag.textContent = 'COURSE // TOC';
    const pct = document.createElement('span');
    pct.className = 'sail-toc-pct';
    pct.textContent = '0%';
    head.append(tag, pct);

    const body = document.createElement('div');
    body.className = 'sail-toc-body';

    const track = document.createElement('div');
    track.className = 'sail-track';
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'sail-svg');
    const route = document.createElementNS(ns, 'path');
    route.setAttribute('class', 'sail-route');
    const wake = document.createElementNS(ns, 'ellipse');
    wake.setAttribute('class', 'sail-wake');
    svg.append(wake, route);

    // Graphic Realism Geometric Sail / Beacon Marker
    const ship = document.createElement('div');
    ship.className = 'sail-ship';
    ship.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<polygon points="12,2 20,14 12,12" fill="var(--blue)"/>' +
      '<polygon points="12,5 5,14 12,13" fill="var(--lime)"/>' +
      '<path d="M4 16h16l-2.5 4h-11Z" fill="var(--ink)"/>' +
      '</svg>';
    track.append(svg, ship);

    const linksBox = document.createElement('div');
    linksBox.className = 'sail-links';
    const buttons = headings.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sail-link';
      b.dataset.depth = h.tagName[1];
      b.textContent = h.textContent.trim();
      b.title = b.textContent;
      b.addEventListener('click', () => {
        h.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
        select(i);
      }, { signal });
      linksBox.append(b);
      return b;
    });

    body.append(track, linksBox);
    aside.append(head, body);
    document.body.append(aside);
    document.body.classList.add('has-sail-toc');

    let active = 0, y = 14, target = 14, vel = 0, roll = 0, phase = 0, raf = 0, last = 0, prevScroll = scrollY;

    function draw() {
      const H = Math.max(linksBox.offsetHeight, 48);
      svg.setAttribute('viewBox', `0 0 28 ${H}`);
      svg.style.height = H + 'px';
      const c = clamp(y, 12, Math.max(12, H - 12));
      const topY = Math.max(2, c - 26);
      const botY = Math.min(H - 2, c + 26);
      // Curved dashed route bending around the active beacon (LeiBox sailing-toc geometry)
      route.setAttribute(
        'd',
        `M10 2 L10 ${topY.toFixed(1)} C10 ${(c - 12).toFixed(1)} 23 ${(c - 12).toFixed(1)} 23 ${c.toFixed(1)} C23 ${(c + 12).toFixed(1)} 10 ${(c + 12).toFixed(1)} 10 ${botY.toFixed(1)} L10 ${(H - 2).toFixed(1)}`
      );
      ship.style.transform = `translate3d(4px,${(c - 10).toFixed(2)}px,0) rotate(${roll.toFixed(2)}deg)`;
      const p = (phase * 0.65) % 1;
      wake.setAttribute('cx', '16');
      wake.setAttribute('cy', String(c + 4));
      wake.setAttribute('rx', (5 + p * 8).toFixed(1));
      wake.setAttribute('ry', (2 + p * 3).toFixed(1));
      wake.style.opacity = reduced() ? '0' : String((Math.sin(p * Math.PI) ** 2 * 0.55).toFixed(3));
    }

    function select(idx, snap = false) {
      buttons[active].classList.remove('is-active');
      buttons[active].removeAttribute('aria-current');
      active = clamp(idx, 0, buttons.length - 1);
      const btn = buttons[active];
      btn.classList.add('is-active');
      btn.setAttribute('aria-current','location');
      target = btn.offsetTop + btn.offsetHeight / 2;
      if (snap || reduced()) {
        y = target; vel = 0; roll = 0;
        draw();
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      raf = 0;
      if (document.hidden) { last = 0; return; }
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      phase += dt;
      const scrollDelta = dt > 0 ? clamp((scrollY - prevScroll) / dt, -5000, 5000) : 0;
      prevScroll = scrollY;
      vel += (115 * (target - y) - 19 * vel) * dt;
      y += vel * dt;
      const targetRoll = clamp(vel * 0.045 + scrollDelta * 0.004, -14, 14);
      roll += (targetRoll - roll) * (1 - Math.exp(-dt * 9));
      draw();
      if (Math.abs(target - y) > 0.15 || Math.abs(vel) > 0.25 || Math.abs(roll) > 0.2) {
        raf = requestAnimationFrame(tick);
      } else {
        y = target; vel = 0; roll = 0; last = 0;
        draw();
      }
    }

    const wide=matchMedia('(min-width:1281px)');
    let scrollFrame=0;
    function onScroll() {
      scrollFrame=0;
      if(!wide.matches)return;
      const rect=prose.getBoundingClientRect();
      const progress=clamp(Math.round(100*(innerHeight*.65-rect.top)/Math.max(rect.height,1)),0,100);
      // Headings follow document order. Only measure the binary search path.
      let lo=0,hi=headings.length;
      while(lo<hi){
        const mid=(lo+hi)>>>1;
        if(headings[mid].getBoundingClientRect().top<=136)lo=mid+1;else hi=mid;
      }
      const next=scrollY+innerHeight>=document.documentElement.scrollHeight-8?headings.length-1:Math.max(0,lo-1);
      if(pct.textContent!==progress+'%')pct.textContent=progress+'%';
      if(next!==active)select(next);
      else if(!reduced()&&!raf)raf=requestAnimationFrame(tick);
    }
    function schedule(){
      if(wide.matches&&!scrollFrame)scrollFrame=requestAnimationFrame(onScroll);
    }
    function resize(){
      if(!wide.matches){cancelAnimationFrame(raf);raf=0;return}
      select(active,true);
      aside.classList.add('is-ready');
      schedule();
    }
    addEventListener('scroll',schedule,{passive:true,signal});
    addEventListener('resize',resize,{signal});
    resize();

    cleanups.push(() => {
      cancelAnimationFrame(scrollFrame);
      if (raf) cancelAnimationFrame(raf);
      aside.remove();
      document.body.classList.remove('has-sail-toc');
    });
  })();

  /* ========================================================================
     5. NOTES TEXT COLOR — READER PASSAGE HIGHLIGHTER (LeiBox notes-text-color)
     ======================================================================== */
  (function mountPassageHighlighter() {
    const prose = document.querySelector('article .prose');
    if (!prose) return;

    const STORAGE_KEY = 'journal.notes.' + location.pathname;
    const SWATCHES = [
      { id: 'lime', label: '荧光绿标注', color: '#ccff00', bg: 'rgba(204,255,0,.34)', border: '#a3cc00' },
      { id: 'blue', label: '克莱因蓝标注', color: '#2e68ff', bg: 'rgba(46,104,255,.22)', border: '#002fa7' },
      { id: 'amber', label: '琥珀书签标注', color: '#f59e0b', bg: 'rgba(245,158,11,.26)', border: '#d97706' },
      { id: 'magenta', label: '品红批注', color: '#ff2b78', bg: 'rgba(255,43,120,.20)', border: '#ff2b78' },
    ];

    const palette = document.createElement('div');
    palette.className = 'nt-palette';
    palette.setAttribute('role', 'toolbar');
    palette.setAttribute('aria-label', '划词荧光标注');

    for (const sw of SWATCHES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nt-swatch';
      btn.dataset.swatch = sw.id;
      btn.style.setProperty('--sw-color', sw.color);
      btn.title = sw.label;
      btn.setAttribute('aria-label', sw.label);
      palette.append(btn);
    }

    const div = document.createElement('span');
    div.className = 'nt-divider';
    palette.append(div);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'nt-action';
    copyBtn.textContent = '摘录';
    copyBtn.title = '复制选中引文';
    palette.append(copyBtn);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'nt-action';
    clearBtn.textContent = '清除';
    clearBtn.hidden = true;
    palette.append(clearBtn);

    document.body.append(palette);

    let savedRange = null;
    let activeMark = null;
    let selTimer = 0;

    function loadSaved() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
    }
    function writeSaved(list) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-40))); } catch {}
    }

    function getOffsets(range) {
      const pre = document.createRange();
      pre.selectNodeContents(prose);
      pre.setEnd(range.startContainer, range.startOffset);
      const start = pre.toString().length;
      const text = range.toString();
      return { start, end: start + text.length, text };
    }

    function rangeFromOffsets(start, end) {
      const walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT);
      let node, pos = 0, sNode = null, sOff = 0, eNode = null, eOff = 0;
      while ((node = walker.nextNode())) {
        const next = pos + node.length;
        if (!sNode && start >= pos && start < next) { sNode = node; sOff = start - pos; }
        if (end > pos && end <= next) { eNode = node; eOff = end - pos; break; }
        pos = next;
      }
      if (!sNode || !eNode) return null;
      const r = document.createRange();
      r.setStart(sNode, sOff);
      r.setEnd(eNode, eOff);
      return r;
    }

    function applyMarkToRange(range, sw) {
      const walker = document.createTreeWalker(
        range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentNode : range.commonAncestorContainer,
        NodeFilter.SHOW_TEXT
      );
      const segments = [];
      let n;
      while ((n = walker.nextNode())) {
        if (!range.intersectsNode(n)) continue;
        if (n.parentElement?.closest('pre,code,script,style,.katex')) continue;
        const start = n === range.startContainer ? range.startOffset : 0;
        const end = n === range.endContainer ? range.endOffset : n.length;
        if (end > start && n.nodeValue.slice(start, end).trim()) {
          segments.push({ node: n, start, end });
        }
      }
      const created = [];
      for (const seg of segments) {
        let target = seg.node;
        if (seg.end < target.length) target.splitText(seg.end);
        if (seg.start > 0) target = target.splitText(seg.start);
        const existing = target.parentElement?.closest('mark.nt-mark');
        if (existing) {
          existing.dataset.swatch = sw.id;
          existing.style.setProperty('--nt-bg', sw.bg);
          existing.style.setProperty('--nt-border', sw.border);
          created.push(existing);
        } else {
          const mark = document.createElement('mark');
          mark.className = 'nt-mark';
          mark.dataset.swatch = sw.id;
          mark.style.setProperty('--nt-bg', sw.bg);
          mark.style.setProperty('--nt-border', sw.border);
          target.parentNode.insertBefore(mark, target);
          mark.append(target);
          created.push(mark);
        }
      }
      return created;
    }

    function unwrapMark(mark) {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      mark.remove();
      parent.normalize();
    }

    function persistAllMarks() {
      const list = [];
      for (const m of prose.querySelectorAll('mark.nt-mark')) {
        const r = document.createRange();
        r.selectNodeContents(m);
        const off = getOffsets(r);
        if (off.end > off.start) list.push({ start: off.start, end: off.end, swatch: m.dataset.swatch || 'lime' });
      }
      writeSaved(list);
    }

    // Restore persisted highlights for this article
    for (const item of loadSaved()) {
      const sw = SWATCHES.find(s => s.id === item.swatch) || SWATCHES[0];
      const r = rangeFromOffsets(item.start, item.end);
      if (r) applyMarkToRange(r, sw);
    }

    function hide() {
      palette.classList.remove('is-open');
      savedRange = null;
      activeMark = null;
      clearBtn.hidden = true;
    }

    function positionForRect(rect) {
      const pw = palette.offsetWidth || 210;
      const ph = palette.offsetHeight || 36;
      const cx = rect.left + rect.width / 2;
      const x = clamp(cx - pw / 2, 10, innerWidth - pw - 10);
      const above = rect.top - ph - 10;
      const below = above < 74;
      palette.dataset.side = below ? 'below' : 'above';
      palette.style.left = Math.round(x) + 'px';
      palette.style.top = Math.round(below ? Math.min(innerHeight - ph - 10, rect.bottom + 10) : above) + 'px';
      palette.classList.add('is-open');
    }

    function inspectSelection() {
      const sel = getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        if (!activeMark) hide();
        return;
      }
      const r = sel.getRangeAt(0);
      if (!prose.contains(r.startContainer) || !prose.contains(r.endContainer)) {
        if (!activeMark) hide();
        return;
      }
      const txt = r.toString().trim();
      if (txt.length < 2) { hide(); return; }
      const rect = r.getBoundingClientRect();
      if (!rect.width && !rect.height) { hide(); return; }
      savedRange = r.cloneRange();
      activeMark = null;
      clearBtn.hidden = true;
      copyBtn.textContent = '摘录';
      positionForRect(rect);
    }

    document.addEventListener('selectionchange', () => {
      clearTimeout(selTimer);
      selTimer = setTimeout(inspectSelection, 65);
    }, { signal });

    prose.addEventListener('click', e => {
      const mark = e.target.closest('mark.nt-mark');
      const sel = getSelection();
      if (sel && !sel.isCollapsed) return;
      if (mark) {
        activeMark = mark;
        const r = document.createRange();
        r.selectNodeContents(mark);
        savedRange = r;
        clearBtn.hidden = false;
        copyBtn.textContent = '摘录';
        positionForRect(mark.getBoundingClientRect());
      } else {
        hide();
      }
    }, { signal });

    palette.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) e.preventDefault();
    }, { signal });

    palette.addEventListener('click', async e => {
      const swBtn = e.target.closest('.nt-swatch');
      if (swBtn && savedRange) {
        const sw = SWATCHES.find(s => s.id === swBtn.dataset.swatch) || SWATCHES[0];
        if (activeMark) {
          activeMark.dataset.swatch = sw.id;
          activeMark.style.setProperty('--nt-bg', sw.bg);
          activeMark.style.setProperty('--nt-border', sw.border);
        } else {
          applyMarkToRange(savedRange, sw);
          getSelection()?.removeAllRanges();
        }
        persistAllMarks();
        hide();
        return;
      }
      if (e.target === clearBtn && activeMark) {
        unwrapMark(activeMark);
        persistAllMarks();
        hide();
        return;
      }
      if (e.target === copyBtn && savedRange) {
        const text = savedRange.toString().trim();
        const heading = document.querySelector('article h1')?.textContent.trim();
        const quote = heading ? `「${text}」——《${heading}》` : `「${text}」`;
        try {
          await navigator.clipboard.writeText(quote);
          copyBtn.textContent = '已复制';
          setTimeout(() => hide(), 700);
        } catch {
          prompt('复制摘录', quote);
        }
      }
    }, { signal });

    document.addEventListener('pointerdown', e => {
      if (palette.classList.contains('is-open') && !palette.contains(e.target) && !e.target.closest('mark.nt-mark')) {
        hide();
      }
    }, { signal });
    addEventListener('scroll', () => { if (palette.classList.contains('is-open')) hide(); }, { passive: true, signal });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); }, { signal });

    cleanups.push(() => {
      clearTimeout(selTimer);
      palette.remove();
    });
  })();

});

;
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
  if($('.journal-home'))return;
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

;
(()=>{/**
* @vue/shared v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function dt(e){let t=Object.create(null);for(let n of e.split(","))t[n]=1;return n=>n in t}var J={},Ye=[],st=()=>{},jn=()=>!1,ht=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),mt=e=>e.startsWith("onUpdate:"),oe=Object.assign,Kn=(e,t)=>{let n=e.indexOf(t);n>-1&&e.splice(n,1)},Ao=Object.prototype.hasOwnProperty,L=(e,t)=>Ao.call(e,t),R=Array.isArray,Le=e=>gt(e)==="[object Map]",pt=e=>gt(e)==="[object Set]",Bs=e=>gt(e)==="[object Date]";var W=e=>typeof e=="function",X=e=>typeof e=="string",me=e=>typeof e=="symbol",q=e=>e!==null&&typeof e=="object",Wn=e=>(q(e)||W(e))&&W(e.then)&&W(e.catch),zs=Object.prototype.toString,gt=e=>zs.call(e),qn=e=>gt(e).slice(8,-1),cn=e=>gt(e)==="[object Object]",an=e=>X(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,_t=dt(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted");var Ro=1e4,un=e=>{let t=Object.create(null),n=0;return(s=>{let r=t[s];return r!==void 0?r:(++n>Ro&&(t=Object.create(null),n=1),t[s]=e(s))})},ko=/-\w/g,ce=un(e=>e.replace(ko,t=>t.slice(1).toUpperCase())),Po=/\B([A-Z])/g,Fe=un(e=>e.replace(Po,"-$1").toLowerCase()),Vt=un(e=>e.charAt(0).toUpperCase()+e.slice(1)),At=un(e=>e?`on${Vt(e)}`:""),Ce=(e,t)=>!Object.is(e,t),yt=(e,...t)=>{for(let n=0;n<e.length;n++)e[n](...t)},fn=(e,t,n,s=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:s,value:n})},Rt=e=>{let t=parseFloat(e);return isNaN(t)?e:t};var js,kt=()=>js||(js=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function Pt(e){if(R(e)){let t={};for(let n=0;n<e.length;n++){let s=e[n],r=X(s)?Lo(s):Pt(s);if(r)for(let o in r)t[o]=r[o]}return t}else if(X(e)||q(e))return e}var Mo=/;(?![^(]*\))/g,Io=/:([^]+)/,$o=/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;function Lo(e){let t={};return e.replace($o,n=>n.startsWith("/*")?"":n).split(Mo).forEach(n=>{if(n){let s=n.split(Io);s.length>1&&(t[s[0].trim()]=s[1].trim())}}),t}function Ge(e){let t="";if(X(e))t=e;else if(R(e))for(let n=0;n<e.length;n++){let s=Ge(e[n]);s&&(t+=s+" ")}else if(q(e))for(let n in e)e[n]&&(t+=n+" ");return t.trim()}var Ys="itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly",Gs=dt(Ys),Fo=dt(Ys+",async,autofocus,autoplay,controls,default,defer,disabled,inert,loop,open,required,reversed,scoped,seamless,checked,muted,multiple,selected,webkitdirectory");function pn(e){return!!e||e===""}function Uo(e,t,n){if(e.length!==t.length)return!1;let s=!0;for(let r=0;s&&r<e.length;r++)s=Et(e[r],t[r],n);return s}function Ks(e,t,n){if(e.size!==t.size)return!1;let s=Array.from(t),r=new Uint8Array(s.length);for(let o of e){let l=-1;for(let i=0;i<s.length;i++)if(!r[i]&&Et(o,s[i],n)){l=i;break}if(l<0)return!1;r[l]=1}return!0}function Ho(e,t,n){let s=Le(e),r=Le(t);if(s||r||(s=pt(e),r=pt(t),s||r))return s&&r?Ks(e,t,n):!1;let o=Object.keys(e).length,l=Object.keys(t).length;if(o!==l)return!1;for(let i in e){let a=L(e,i),f=L(t,i);if(a&&!f||!a&&f||!Et(e[i],t[i],n))return!1}return qs(e)===qs(t)}function Ws(e,t,n,s){n||(n=[new Map,new Map]);let[r,o]=n;if(r.has(e)||o.has(t))return r.get(e)===t&&o.get(t)===e;r.set(e,t),o.set(t,e);let l=s(e,t,n);return r.delete(e),o.delete(t),l}function Et(e,t,n){if(e===t)return!0;let s=Bs(e),r=Bs(t);return s||r?s&&r?e.getTime()===t.getTime():!1:(s=me(e),r=me(t),s||r?e===t:(s=R(e),r=R(t),s||r?s&&r?Ws(e,t,n,Uo):!1:(s=q(e),r=q(t),s||r?!s||!r?!1:Ws(e,t,n,Ho):String(e)===String(t))))}function qs(e){return Object.getPrototypeOf(e)===null&&e[Symbol.toPrimitive]==null&&typeof e.toString!="function"&&typeof e.valueOf!="function"?gt(e):String(e)}var Js=e=>!!(e&&e.__v_isRef===!0),j=e=>X(e)?e:e==null?"":R(e)||q(e)&&(e.toString===zs||!W(e.toString))?Js(e)?j(e.value):JSON.stringify(e,Xs,2):String(e),Xs=(e,t)=>Js(t)?Xs(e,t.value):Le(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((n,[s,r],o)=>(n[Bn(s,o)+" =>"]=r,n),{})}:pt(t)?{[`Set(${t.size})`]:[...t.values()].map(n=>Bn(n))}:me(t)?Bn(t):q(t)&&!R(t)&&!cn(t)?String(t):t,Bn=(e,t="")=>{var n;return me(e)?`Symbol(${(n=e.description)!=null?n:t})`:e};/**
* @vue/reactivity v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/var ie,Lt=class{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this._warnOnRun=!0,this.__v_skip=!0,!t&&ie&&(ie.active?(this.parent=ie,this.index=(ie.scopes||(ie.scopes=[])).push(this)-1):(this._active=!1,this._warnOnRun=!1))}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,n;if(this.scopes){let s=this.scopes.slice();for(t=0,n=s.length;t<n;t++)s[t].pause()}for(t=0,n=this.effects.length;t<n;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,n;if(this.scopes){let r=this.scopes.slice();for(t=0,n=r.length;t<n;t++)r[t].resume()}let s=this.effects.slice();for(t=0,n=s.length;t<n;t++)s[t].resume()}}run(t){if(this._active){let n=ie;try{return ie=this,t()}finally{ie=n}}}on(){++this._on===1&&(this.prevScope=ie,ie=this)}off(){if(this._on>0&&--this._on===0){if(ie===this)ie=this.prevScope;else{let t=ie;for(;t;){if(t.prevScope===this){t.prevScope=this.prevScope;break}t=t.prevScope}}this.prevScope=void 0}}stop(t){if(this._active){this._active=!1;let n,s;for(n=0,s=this.effects.length;n<s;n++)this.effects[n].stop();for(this.effects.length=0,n=0,s=this.cleanups.length;n<s;n++)this.cleanups[n]();if(this.cleanups.length=0,this.scopes){let r=this.scopes.slice();for(n=0,s=r.length;n<s;n++)r[n].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){let r=this.parent.scopes.pop();r&&r!==this&&(this.parent.scopes[this.index]=r,r.index=this.index)}this.parent=void 0}}};var Y;var zn=new WeakSet,Ft=class{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,ie&&(ie.active?ie.effects.push(this):this.flags&=-2)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,zn.has(this)&&(zn.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||nr(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Zs(this),sr(this);let t=Y,n=ve;Y=this,ve=!0;try{return this.fn()}finally{rr(this),Y=t,ve=n,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)is(t);this.deps=this.depsTail=void 0,Zs(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?zn.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){Jn(this)&&this.run()}get dirty(){return Jn(this)}},tr=0,It,$t;function nr(e,t=!1){if(e.flags|=8,t){e.next=$t,$t=e;return}e.next=It,It=e}function rs(){tr++}function os(){if(--tr>0)return;if($t){let t=$t;for($t=void 0;t;){let n=t.next;t.next=void 0,t.flags&=-9,t=n}}let e;for(;It;){let t=It;for(It=void 0;t;){let n=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(s){e||(e=s)}t=n}}if(e)throw e}function sr(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function rr(e){let t,n=e.depsTail,s=n;for(;s;){let r=s.prevDep;s.version===-1?(s===n&&(n=r),is(s),Bo(s)):t=s,s.dep.activeLink=s.prevActiveLink,s.prevActiveLink=void 0,s=r}e.deps=t,e.depsTail=n}function Jn(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(or(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function or(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===Ut)||(e.globalVersion=Ut,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!Jn(e))))return;e.flags|=2;let t=e.dep,n=Y,s=ve;Y=e,ve=!0;try{sr(e);let r=e.fn(e._value);(t.version===0||Ce(r,e._value))&&(e.flags|=128,e._value=r,t.version++)}catch(r){throw t.version++,r}finally{Y=n,ve=s,rr(e),e.flags&=-3}}function is(e,t=!1){let{dep:n,prevSub:s,nextSub:r}=e;if(s&&(s.nextSub=r,e.prevSub=void 0),r&&(r.prevSub=s,e.nextSub=void 0),n.subs===e&&(n.subs=s,!s&&n.computed)){n.computed.flags&=-5;for(let o=n.computed.deps;o;o=o.nextDep)is(o,!0)}!t&&!--n.sc&&n.map&&n.map.delete(n.key)}function Bo(e){let{prevDep:t,nextDep:n}=e;t&&(t.nextDep=n,e.prevDep=void 0),n&&(n.prevDep=t,e.nextDep=void 0)}var ve=!0,ir=[];function Xe(){ir.push(ve),ve=!1}function Ze(){let e=ir.pop();ve=e===void 0?!0:e}function Zs(e){let{cleanup:t}=e;if(e.cleanup=void 0,t){let n=Y;Y=void 0;try{t()}finally{Y=n}}}var Ut=0,Xn=class{constructor(t,n){this.sub=t,this.dep=n,this.version=n.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}},Ht=class{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!Y||!ve||Y===this.computed)return;let n=this.activeLink;if(n===void 0||n.sub!==Y)n=this.activeLink=new Xn(Y,this),Y.deps?(n.prevDep=Y.depsTail,Y.depsTail.nextDep=n,Y.depsTail=n):Y.deps=Y.depsTail=n,lr(n);else if(n.version===-1&&(n.version=this.version,n.nextDep)){let s=n.nextDep;s.prevDep=n.prevDep,n.prevDep&&(n.prevDep.nextDep=s),n.prevDep=Y.depsTail,n.nextDep=void 0,Y.depsTail.nextDep=n,Y.depsTail=n,Y.deps===n&&(Y.deps=s)}return n}trigger(t){this.version++,Ut++,this.notify(t)}notify(t){rs();try{for(let n=this.subs;n;n=n.prevSub)n.sub.notify()&&n.sub.dep.notify()}finally{os()}}};function lr(e){if(e.dep.sc++,e.sub.flags&4){let t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let s=t.deps;s;s=s.nextDep)lr(s)}let n=e.dep.subs;n!==e&&(e.prevSub=n,n&&(n.nextSub=e)),e.dep.subs=e}}var Zn=new WeakMap,rt=Symbol(""),Qn=Symbol(""),Nt=Symbol("");function re(e,t,n){if(ve&&Y){let s=Zn.get(e);s||Zn.set(e,s=new Map);let r=s.get(n);r||(s.set(n,r=new Ht),r.map=s,r.key=n),r.track()}}function xe(e,t,n,s,r,o){let l=Zn.get(e);if(!l){Ut++;return}let i=a=>{a&&a.trigger()};if(rs(),t==="clear")l.forEach(i);else{let a=R(e),f=a&&an(n);if(a&&n==="length"){let p=Number(s);l.forEach((d,_)=>{(_==="length"||_===Nt||!me(_)&&_>=p)&&i(d)})}else switch((n!==void 0||l.has(void 0))&&i(l.get(n)),f&&i(l.get(Nt)),t){case"add":a?f&&i(l.get("length")):(i(l.get(rt)),Le(e)&&i(l.get(Qn)));break;case"delete":a||(i(l.get(rt)),Le(e)&&i(l.get(Qn)));break;case"set":Le(e)&&i(l.get(rt));break}}os()}function vt(e){let t=M(e);return t===e||(re(t,"iterate",Nt),Ee(e))?t:ge(e)?Qe(e)?t.map(n=>Be(fe(n))):t.map(Be):t.map(fe)}function Bt(e){return re(e=M(e),"iterate",Nt),e}var jo=e=>Be(fe(e));function He(e){return ge(e)?Qe(e)?jo:Be:fe}var Ko={__proto__:null,[Symbol.iterator](){return Yn(this,Symbol.iterator,He(this))},concat(...e){return vt(this).concat(...e.map(t=>R(t)?vt(t):t))},entries(){let e=He(this);return Yn(this,"entries",t=>(t[1]=e(t[1]),t))},every(e,t){return Ue(this,"every",e,t,void 0,arguments)},filter(e,t){return Ue(this,"filter",e,t,n=>n.map(He(this)),arguments)},find(e,t){return Ue(this,"find",e,t,n=>He(this)(n),arguments)},findIndex(e,t){return Ue(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return Ue(this,"findLast",e,t,n=>He(this)(n),arguments)},findLastIndex(e,t){return Ue(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return Ue(this,"forEach",e,t,void 0,arguments)},includes(...e){return Gn(this,"includes",e)},indexOf(...e){return Gn(this,"indexOf",e)},join(e){return vt(this).join(e)},lastIndexOf(...e){return Gn(this,"lastIndexOf",e)},map(e,t){return Ue(this,"map",e,t,void 0,arguments)},pop(){return Mt(this,"pop")},push(...e){return Mt(this,"push",e)},reduce(e,...t){return er(this,"reduce",e,t)},reduceRight(e,...t){return er(this,"reduceRight",e,t)},shift(){return Mt(this,"shift")},some(e,t){return Ue(this,"some",e,t,void 0,arguments)},splice(...e){return Mt(this,"splice",e)},toReversed(){return vt(this).toReversed()},toSorted(e){return vt(this).toSorted(e)},toSpliced(...e){return vt(this).toSpliced(...e)},unshift(...e){return Mt(this,"unshift",e)},values(){return Yn(this,"values",He(this))}};function Yn(e,t,n){let s=Bt(e),r=s[t],o=r.call(s);if(s!==e&&!Ee(e)){if(o[Symbol.toStringTag]==="Array Iterator"){let l=Object.create(Object.getPrototypeOf(o));return l.next=()=>Qs(o.next(),n),r!==cr[t]&&Object.defineProperties(l,{return:{get(){let i=o.return;return typeof i=="function"?i.bind(o):i}},throw:{get(){let i=o.throw;return typeof i=="function"?i.bind(o):i}}}),l}o._next=o.next,o.next=()=>Qs(o._next(),n)}return o}function Qs(e,t){return e.done||(e.value=t(e.value)),e}var cr=Array.prototype;function Ue(e,t,n,s,r,o){let l=Bt(e),i=l!==e&&!Ee(e),a=l[t];if(a!==cr[t]){let d=a.apply(e,o);return i?fe(d):d}let f=n;if(l!==e)if(i){let d=He(e);f=function(_,N){return n.call(this,d(_),N,e)}}else n.length>2&&(f=function(d,_){return n.call(this,d,_,e)});let p=a.call(l,f,s);return i&&r?r(p):p}function er(e,t,n,s){let r=Bt(e),o=r!==e&&!Ee(e),l=n,i=!1;if(r!==e)if(o){let f=He(e);i=s.length===0,l=function(p,d,_){return i&&(i=!1,p=f(p)),n.call(this,p,f(d),_,e)}}else n.length>3&&(l=function(f,p,d){return n.call(this,f,p,d,e)});let a=r[t](l,...s);return i?He(e)(a):a}function Gn(e,t,n){let s=M(e);re(s,"iterate",Nt);let r=s[t](...n);return(r===-1||r===!1)&&jt(n[0])?(n[0]=M(n[0]),s[t](...n)):r}function Mt(e,t,n=[]){Xe(),rs();let s=M(e)[t].apply(e,n);return os(),Ze(),s}var Wo=dt("__proto__,__v_isRef,__isVue"),ar=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(me));function qo(e){me(e)||(e=String(e));let t=M(this);return re(t,"has",e),t.hasOwnProperty(e)}var mn=class{constructor(t=!1,n=!1){this._isReadonly=t,this._isShallow=n}get(t,n,s){if(n==="__v_skip")return t.__v_skip;let r=this._isReadonly,o=this._isShallow;if(n==="__v_isReactive")return!r;if(n==="__v_isReadonly")return r;if(n==="__v_isShallow")return o;if(n==="__v_raw")return s===(r?o?ti:pr:o?fr:ur).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(s)?t:void 0;let l=R(t);if(!r){let a;if(l&&(a=Ko[n]))return a;if(n==="hasOwnProperty")return qo}let i=Reflect.get(t,n,le(t)?t:s);if((me(n)?ar.has(n):Wo(n))||(r||re(t,"get",n),o))return i;if(le(i)){let a=l&&an(n)?i:i.value;return r&&q(a)?_n(a):a}return q(i)?r?_n(i):yn(i):i}},gn=class extends mn{constructor(t=!1){super(!1,t)}set(t,n,s,r){let o=t[n],l=R(t)&&an(n);if(!this._isShallow){let f=ge(o);if(!Ee(s)&&!ge(s)&&(o=M(o),s=M(s)),!l&&le(o)&&!le(s))return f||(o.value=s),!0}let i=l?Number(n)<t.length:L(t,n),a=Reflect.set(t,n,s,le(t)?t:r);return t===M(r)&&a&&(i?Ce(s,o)&&xe(t,"set",n,s,o):xe(t,"add",n,s)),a}deleteProperty(t,n){let s=L(t,n),r=t[n],o=Reflect.deleteProperty(t,n);return o&&s&&xe(t,"delete",n,void 0,r),o}has(t,n){let s=Reflect.has(t,n);return(!me(n)||!ar.has(n))&&re(t,"has",n),s}ownKeys(t){return re(t,"iterate",R(t)?"length":rt),Reflect.ownKeys(t)}},es=class extends mn{constructor(t=!1){super(!0,t)}set(t,n){return!0}deleteProperty(t,n){return!0}},zo=new gn,Yo=new es,Go=new gn(!0);var ts=e=>e,dn=e=>Reflect.getPrototypeOf(e);function Jo(e,t,n){return function(...s){let r=this.__v_raw,o=M(r),l=Le(o),i=e==="entries"||e===Symbol.iterator&&l,a=e==="keys"&&l,f=r[e](...s),p=n?ts:t?Be:fe;return!t&&re(o,"iterate",a?Qn:rt),oe(Object.create(f),{next(){let{value:d,done:_}=f.next();return _?{value:d,done:_}:{value:i?[p(d[0]),p(d[1])]:p(d),done:_}}})}}function hn(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function Xo(e,t){let n={get(r){let o=this.__v_raw,l=M(o),i=M(r);e||(Ce(r,i)&&re(l,"get",r),re(l,"get",i));let{has:a}=dn(l),f=t?ts:e?Be:fe;if(a.call(l,r))return f(o.get(r));if(a.call(l,i))return f(o.get(i));o!==l&&o.get(r)},get size(){let r=this.__v_raw;return!e&&re(M(r),"iterate",rt),r.size},has(r){let o=this.__v_raw,l=M(o),i=M(r);return e||(Ce(r,i)&&re(l,"has",r),re(l,"has",i)),r===i?o.has(r):o.has(r)||o.has(i)},forEach(r,o){let l=this,i=l.__v_raw,a=M(i),f=t?ts:e?Be:fe;return!e&&re(a,"iterate",rt),i.forEach((p,d)=>r.call(o,f(p),f(d),l))}};return oe(n,e?{add:hn("add"),set:hn("set"),delete:hn("delete"),clear:hn("clear")}:{add(r){let o=M(this),l=dn(o),i=M(r),a=!t&&!Ee(r)&&!ge(r)?i:r;return l.has.call(o,a)||Ce(r,a)&&l.has.call(o,r)||Ce(i,a)&&l.has.call(o,i)||(o.add(a),xe(o,"add",a,a)),this},set(r,o){!t&&!Ee(o)&&!ge(o)&&(o=M(o));let l=M(this),{has:i,get:a}=dn(l),f=i.call(l,r);f||(r=M(r),f=i.call(l,r));let p=a.call(l,r);return l.set(r,o),f?Ce(o,p)&&xe(l,"set",r,o,p):xe(l,"add",r,o),this},delete(r){let o=M(this),{has:l,get:i}=dn(o),a=l.call(o,r);a||(r=M(r),a=l.call(o,r));let f=i?i.call(o,r):void 0,p=o.delete(r);return a&&xe(o,"delete",r,void 0,f),p},clear(){let r=M(this),o=r.size!==0,l=void 0,i=r.clear();return o&&xe(r,"clear",void 0,void 0,l),i}}),["keys","values","entries",Symbol.iterator].forEach(r=>{n[r]=Jo(r,e,t)}),n}function ls(e,t){let n=Xo(e,t);return(s,r,o)=>r==="__v_isReactive"?!e:r==="__v_isReadonly"?e:r==="__v_isShallow"?t:r==="__v_raw"?s:Reflect.get(L(n,r)&&r in s?n:s,r,o)}var Zo={get:ls(!1,!1)},Qo={get:ls(!1,!0)},ei={get:ls(!0,!1)};var ur=new WeakMap,fr=new WeakMap,pr=new WeakMap,ti=new WeakMap;function ni(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function yn(e){return ge(e)?e:as(e,!1,zo,Zo,ur)}function cs(e){return as(e,!1,Go,Qo,fr)}function _n(e){return as(e,!0,Yo,ei,pr)}function as(e,t,n,s,r){if(!q(e)||e.__v_raw&&!(t&&e.__v_isReactive)||e.__v_skip||!Object.isExtensible(e))return e;let o=r.get(e);if(o)return o;let l=ni(qn(e));if(l===0)return e;let i=new Proxy(e,l===2?s:n);return r.set(e,i),i}function Qe(e){return ge(e)?Qe(e.__v_raw):!!(e&&e.__v_isReactive)}function ge(e){return!!(e&&e.__v_isReadonly)}function Ee(e){return!!(e&&e.__v_isShallow)}function jt(e){return e?!!e.__v_raw:!1}function M(e){let t=e&&e.__v_raw;return t?M(t):e}function us(e){return!L(e,"__v_skip")&&Object.isExtensible(e)&&fn(e,"__v_skip",!0),e}var fe=e=>q(e)?yn(e):e,Be=e=>q(e)?_n(e):e;function le(e){return e?e.__v_isRef===!0:!1}function ne(e){return si(e,!1)}function si(e,t){return le(e)?e:new ns(e,t)}var ns=class{constructor(t,n){this.dep=new Ht,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=n?t:M(t),this._value=n?t:fe(t),this.__v_isShallow=n}get value(){return this.dep.track(),this._value}set value(t){let n=this._rawValue,s=this.__v_isShallow||Ee(t)||ge(t);t=s?t:M(t),Ce(t,n)&&(this._rawValue=t,this._value=s?t:fe(t),this.dep.trigger())}};function Z(e){return le(e)?e.value:e}var ri={get:(e,t,n)=>t==="__v_raw"?e:Z(Reflect.get(e,t,n)),set:(e,t,n,s)=>{let r=e[t];return le(r)&&!le(n)?(r.value=n,!0):Reflect.set(e,t,n,s)}};function En(e){return Qe(e)?e:new Proxy(e,ri)}var ss=class{constructor(t,n,s){this.fn=t,this.setter=n,this._value=void 0,this.dep=new Ht(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=Ut-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!n,this.isSSR=s}notify(){if(this.flags|=16,!(this.flags&8)&&Y!==this)return nr(this,!0),!0}get value(){let t=this.dep.track();return or(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}};function dr(e,t,n=!1){let s,r;return W(e)?s=e:(s=e.get,r=e.set),new ss(s,r,n)}function Je(e,t=1/0,n){if(t<=0||!q(e)||e.__v_skip||(n=n||new Map,(n.get(e)||0)>=t))return e;if(n.set(e,t),t--,le(e))Je(e.value,t,n);else if(R(e))if(Qe(e)&&!ge(e)&&!Ee(e)){let s=M(e);re(s,"iterate",Nt);for(let r=0;r<s.length;r++){let o=s[r];Je(le(o)?o:fe(o),t,n)}}else for(let s=0;s<e.length;s++)Je(e[s],t,n);else if(pt(e)||Le(e))e.forEach(s=>{Je(s,t,n)});else if(cn(e)){for(let r in e)Je(e[r],t,n);let s=M(e);for(let r of Object.getOwnPropertySymbols(s))Object.prototype.propertyIsEnumerable.call(s,r)&&Je(e[r],t,n)}return e}/**
* @vue/runtime-core v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function Qt(e,t,n,s){try{return s?e(...s):e()}catch(r){xn(r,t,n)}}function ke(e,t,n,s){if(W(e)){let r=Qt(e,t,n,s);return r&&Wn(r)&&r.catch(o=>{xn(o,t,n,void 0,!0)}),r}if(R(e)){let r=[];for(let o=0;o<e.length;o++)r.push(ke(e[o],t,n,s));return r}}function xn(e,t,n,s=!0,r=!1){let o=t?t.vnode:null,{errorHandler:l,throwUnhandledErrorInProduction:i}=t&&t.appContext.config||J;if(t){let a=t.parent,f=t.proxy,p=`https://vuejs.org/error-reference/#runtime-${n}`;for(;a;){let d=a.ec;if(d&&!a.isUnmounted&&(!r||a.scope.active)){for(let _=0;_<d.length;_++)if(d[_](e,f,p)===!1)return}a=a.parent}if(l){Xe(),Qt(l,null,10,[e,f,p]),Ze();return}}ui(e,n,o,s,i)}function ui(e,t,n,s=!0,r=!1){if(r)throw e;console.error(e)}var ue=[],Ne=-1,Ve=[],tt=null,bt=0,Cr=Promise.resolve(),On=null;function xr(e){let t=On||Cr;return e?t.then(this?e.bind(this):e):t}function fi(e){let t=Ne+1,n=ue.length;for(;t<n;){let s=t+n>>>1,r=ue[s],o=Jt(r);o<e||o===e&&r.flags&2?t=s+1:n=s}return t}function Dr(e){if(!(e.flags&1)){let t=Jt(e),n=ue[ue.length-1];!n||!(e.flags&2)&&t>=Jt(n)?ue.push(e):ue.splice(fi(t),0,e),e.flags|=1,Vr()}}function Vr(){On||(On=Cr.then(Pr))}function Ar(e){if(!R(e))tt&&e.id===-1?tt.splice(bt+1,0,e):e.flags&1||(Ve.push(e),e.flags|=1);else for(let t=0;t<e.length;t++)Ve.push(e[t]);Vr()}function Rr(e,t,n,s=Ne+1){for(;s<ue.length;s++){let r=ue[s];if(r&&r.flags&2){if(e&&r.id!==e.uid||t!==void 0&&!(r.id>=t))continue;ue.splice(s,1),s=e?s-1:Ne,r.flags&4&&(r.flags&=-2),r(),r.flags&4||(r.flags&=-2)}}}function kr(e,t,n=0){if(Ve.length){let s=Ve,r=0;if(t){s=[];for(let l=0;l<Ve.length;l++){let i=Ve[l];(i.i!==void 0?!i.i||i.i.uid<n:t.has(i))?Ve[r++]=i:s.push(i)}}let o=[...new Set(s)].sort((l,i)=>Jt(l)-Jt(i));if(Ve.length=r,tt){for(let l=0;l<o.length;l++)tt.push(o[l]);return}for(tt=o,bt=0;bt<tt.length;bt++){let l=tt[bt];l.flags&4&&(l.flags&=-2),l.flags&8||l(),l.flags&=-2}tt=null,bt=0}}var fs=!1;function pi(e,t){if(fs){e();return}let n=t===void 0?void 0:new Set(Ve);e(),fs=!0;try{Rr(void 0,t),kr(void 0,n,t)}finally{fs=!1}}var Jt=e=>e.id==null?e.flags&2?-1:1/0:e.id;function Pr(e){let t=st;try{for(Ne=0;Ne<ue.length;Ne++){let n=ue[Ne];n&&!(n.flags&8)&&(n.flags&4&&(n.flags&=-2),Qt(n,n.i,n.i?15:14),n.flags&4||(n.flags&=-2))}}finally{for(;Ne<ue.length;Ne++){let n=ue[Ne];n&&(n.flags&=-2)}Ne=-1,ue.length=0,kr(e),On=null,(ue.length||Ve.length)&&Pr(e)}}var be=null,Mr=null;function wn(e){let t=be;return be=e,Mr=e&&e.type.__scopeId||null,t}function di(e,t=be,n){if(!t||e._n)return e;let s=(...r)=>{s._d&&Nr(-1);let o=wn(t),l=ct.length,i;try{i=e(...r)}finally{for(let a=ct.length;a>l;a--)Zr();wn(o),s._d&&Nr(1)}return i};return s._n=!0,s._c=!0,s._d=!0,s}function St(e,t){if(be===null)return e;let n=Rn(be),s=e.dirs||(e.dirs=[]);for(let r=0;r<t.length;r++){let[o,l,i,a=J]=t[r];o&&(W(o)&&(o={mounted:o,updated:o}),o.deep&&Je(l),s.push({dir:o,instance:n,value:l,oldValue:void 0,arg:i,modifiers:a}))}return e}function ot(e,t,n,s){let r=e;if(s==="beforeMount")e._mount=e;else if(s==="beforeUpdate"){let i=t&&t._mount;i&&(i._latest=e,e._mount=i)}else if(s==="mounted"){let i=e._latest;e._mount=e._latest=void 0,i&&(r=i,i._mount=void 0)}let o=r.dirs,l=t&&t.dirs;for(let i=0;i<o.length;i++){let a=o[i];l?a.oldValue=l[i].value:s==="mounted"&&a.oldValue!==void 0&&(a=oe({},a,{oldValue:void 0}));let f=a.dir[s];f&&(Xe(),ke(f,n,8,[e.el,a,r,t]),Ze())}}var et=new WeakMap,Ir=Symbol("_vte"),Dn=e=>e.__isTeleport,lt=e=>e&&(e.disabled||e.disabled===""),hi=e=>e&&(e.defer||e.defer===""),hr=e=>typeof SVGElement<"u"&&e instanceof SVGElement,mr=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,_s=(e,t)=>{let n=e&&e.to;return X(n)?t?t(n):null:n},mi={name:"Teleport",__isTeleport:!0,process(e,t,n,s,r,o,l,i,a,f){let{mc:p,pc:d,pbc:_,o:{insert:N,querySelector:A,createText:x,createComment:I,parentNode:U}}=f,k=lt(t.props),{dynamicChildren:z}=t,ze=(D,K,P)=>{D.shapeFlag&16&&p(D.children,K,P,r,o,l,i,a)},ee=(D=t)=>{let K=lt(D.props),P=D.target=_s(D.props,A),nt=ys(P,D,x,N);P&&(l!=="svg"&&hr(P)?l="svg":l!=="mathml"&&mr(P)&&(l="mathml"),r&&r.isCE&&(r.ce._teleportTargets||(r.ce._teleportTargets=new Set)).add(P),K||(ze(D,P,nt),Wt(D,!1)))},Te=D=>{let K=()=>{if(et.get(D)===K){if(et.delete(D),lt(D.props)){let P=U(D.el)||n;ze(D,P,D.anchor),Wt(D,!0)}ee(D)}};et.set(D,K),ae(K,o)};if(e==null){let D=t.el=x(""),K=t.anchor=x("");if(N(D,n,s),N(K,n,s),hi(t.props)||o&&o.pendingBranch){Te(t);return}k&&(ze(t,n,K),Wt(t,!0)),ee()}else{t.el=e.el;let D=t.anchor=e.anchor,K=et.get(e);if(K){K.flags|=8,et.delete(e),Te(t);return}t.targetStart=e.targetStart;let P=t.target=e.target,nt=t.targetAnchor=e.targetAnchor,Me=lt(e.props),ut=Me?n:P,$n=Me?D:nt;if(l==="svg"||hr(P)?l="svg":(l==="mathml"||mr(P))&&(l="mathml"),z?(_(e.dynamicChildren,z,ut,r,o,l,i),ws(e,t,!0)):a||d(e,t,ut,$n,r,o,l,i,!1),k)Me?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):vn(t,n,D,f,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){let xt=_s(t.props,A);xt&&(t.target=xt,vn(t,xt,null,f,0))}else Me&&vn(t,P,nt,f,1);Wt(t,k)}},remove(e,t,n,{um:s,o:{remove:r}},o){let{shapeFlag:l,children:i,anchor:a,targetStart:f,targetAnchor:p,target:d,props:_}=e,N=lt(_),A=o||!N,x=et.get(e);if(x&&(x.flags|=8,et.delete(e)),d&&(r(f),r(p)),o&&r(a),!x&&(N||d)&&l&16)for(let I=0;I<i.length;I++){let U=i[I];s(U,t,n,A,!!U.dynamicChildren)}},move:vn,hydrate:gi};function vn(e,t,n,{o:{insert:s},m:r},o=2){o===0&&(e.targetStart&&s(e.targetStart,t,n),s(e.targetAnchor,t,n),n=e.targetAnchor);let{el:l,anchor:i,shapeFlag:a,children:f,props:p}=e,d=o===2;if(d&&s(l,t,n),!et.has(e)&&(!d||lt(p))&&a&16)for(let _=0;_<f.length;_++)r(f[_],t,n,2);d&&s(i,t,n)}function gi(e,t,n,s,r,o,{o:{nextSibling:l,parentNode:i,querySelector:a,insert:f,createText:p}},d){function _(I,U){let k=U;for(;k;){if(k&&k.nodeType===8){if(k.data==="teleport start anchor")t.targetStart=k;else if(k.data==="teleport anchor"){t.targetAnchor=k,I._lpa=t.targetAnchor&&l(t.targetAnchor);break}}k=l(k)}}function N(I,U){U.anchor=d(l(I),U,i(I),n,s,r,o)}let A=t.target=_s(t.props,a),x=lt(t.props);if(A){let I=A._lpa||A.firstChild;if(t.shapeFlag&16)if(x)_(A,I),N(e,t),t.targetAnchor||ys(A,t,p,f,i(e)===A?e:null);else{t.anchor=l(e),_(A,I);let U=!!t.targetAnchor;U||ys(A,t,p,f),d(U?I&&l(I):null,t,A,n,s,r,o,t.targetAnchor)}Wt(t,x)}else x&&t.shapeFlag&16&&(N(e,t),t.targetStart=e,t.targetAnchor=l(e));return t.anchor&&l(t.anchor)}var at=mi;function Wt(e,t){let n=e.ctx;n&&n.ut&&(t?n.ut(e.el,e.anchor):n.ut(e.targetStart,e.targetAnchor))}function ys(e,t,n,s,r=null){let o=t.targetStart=n(""),l=t.targetAnchor=n("");return o[Ir]=l,e&&(s(o,e,r),s(l,e,r)),l}var ps=Symbol("_leaveCb");function _i(e){let t=e[0];if(e.length>1){let n=!1;for(let s of e)if(s.type!==Oe){t=s,n=!0;break}}return t}function $r(e){if(!Lr(e))return Dn(e.type)&&e.children?_i(e.children):e;if(e.component)return e.component.subTree;let{shapeFlag:t,children:n}=e;if(n){if(t&16)return n[0];if(t&32&&W(n.default))return n.default()}}function Ot(e,t){if(e.shapeFlag&6&&e.component){e.transition=t;let n=e.component.subTree;Ot(Dn(n.type)&&$r(n)||n,t)}else if(e.shapeFlag&128){let n=e.suspense;if(n){let s=n.isHydrating?n.pendingBranch:n.activeBranch;s&&Ot(s,t.clone(s))}else e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)}else if(e.transition=t,e.type===Q&&R(e.children)){let n=Ur(e.children,!1);n&&Ot(n,t)}}function Es(e){if(e.component)return Es(e.component.subTree);if(e.type===Q){let t=R(e.children)&&Ur(e.children,!1);return t?Es(t):void 0}if(e.type!==Oe)return e}function yi(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}function gr(e,t){let n;return!!((n=Object.getOwnPropertyDescriptor(e,t))&&!n.configurable)}var Tn=new WeakMap;function qt(e,t,n,s,r=!1){if(R(e)){e.forEach((x,I)=>qt(x,t&&(R(t)?t[I]:t),n,s,r));return}if(zt(s)&&!r){s.shapeFlag&512&&s.type.__asyncResolved&&s.component.subTree.component&&qt(e,t,n,s.component.subTree);return}let o=s.shapeFlag&4?Rn(s.component):s.el,l=r?null:o,{i,r:a}=e,f=t&&t.r,p=i.refs===J?i.refs={}:i.refs,d=i.setupState,_=M(d),N=d===J?jn:x=>gr(p,x)?!1:L(_,x),A=(x,I)=>!(I&&gr(p,I));if(f!=null&&f!==a){if(_r(t),X(f))p[f]=null,N(f)&&(d[f]=null);else if(le(f)){let x=t;A(f,x.k)&&(f.value=null),x.k&&(p[x.k]=null)}}if(W(a))Qt(a,i,12,[l,p]);else{let x=X(a),I=le(a);if(x||I){let U=()=>{if(e.f){let k=x?N(a)?d[a]:p[a]:A(a)||!e.k?a.value:p[e.k];if(r)R(k)&&Kn(k,o);else if(R(k))k.includes(o)||k.push(o);else if(x)p[a]=[o],N(a)&&(d[a]=p[a]);else{let z=[o];A(a,e.k)&&(a.value=z),e.k&&(p[e.k]=z)}}else x?(p[a]=l,N(a)&&(d[a]=l)):I&&(A(a,e.k)&&(a.value=l),e.k&&(p[e.k]=l))};if(l){let k=()=>{U(),Tn.delete(e)};k.id=-1,Tn.set(e,k),ae(k,n)}else _r(e),U()}}}function _r(e){let t=Tn.get(e);t&&(t.flags|=8,Tn.delete(e))}var $c=kt().requestIdleCallback||(e=>setTimeout(e,1)),Lc=kt().cancelIdleCallback||(e=>clearTimeout(e));var zt=e=>!!e.type.__asyncLoader;var Lr=e=>e.type.__isKeepAlive;function Ei(e,t,n=Tt,s=!1){if(n){let r=n[e]||(n[e]=[]),o=t.__weh||(t.__weh=(...l)=>{Xe();let i=Ss(n),a=ke(t,n,e,l);return i(),Ze(),a});return s?r.unshift(o):r.push(o),o}}var Ke=e=>(t,n=Tt)=>{(!Cs||e==="sp")&&Ei(e,(...s)=>t(...s),n)},Fc=Ke("bm"),en=Ke("m"),vi=Ke("bu"),Ni=Ke("u"),Uc=Ke("bum"),tn=Ke("um"),Hc=Ke("sp"),Bc=Ke("rtg"),jc=Ke("rtc");var bi=Symbol.for("v-ndc");function We(e,t,n,s){let r,o=n&&n[s],l=R(e);if(l||X(e)){let i=l&&Qe(e),a=!1,f=!1;i&&(a=!Ee(e),f=ge(e),e=Bt(e)),r=new Array(e.length);for(let p=0,d=e.length;p<d;p++)r[p]=t(a?f?Be(fe(e[p])):fe(e[p]):e[p],p,void 0,o&&o[p])}else if(typeof e=="number")if(!Number.isInteger(e)||e<0)r=[];else{r=new Array(e);for(let i=0;i<e;i++)r[i]=t(i+1,i,void 0,o&&o[i])}else if(q(e))if(e[Symbol.iterator])r=Array.from(e,(i,a)=>t(i,a,void 0,o&&o[a]));else{let i=Object.keys(e);r=new Array(i.length);for(let a=0,f=i.length;a<f;a++){let p=i[a];r[a]=t(e[p],p,a,o&&o[a])}}else r=[];return n&&(n[s]=r),r}var vs=e=>e?no(e)?Rn(e):vs(e.parent):null;var Yt=oe(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>vs(e.parent),$root:e=>vs(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>e.type,$forceUpdate:e=>e.f||(e.f=()=>{Dr(e.update)}),$nextTick:e=>e.n||(e.n=xr.bind(e.proxy)),$watch:e=>st});var ds=(e,t)=>e!==J&&!e.__isScriptSetup&&L(e,t),Oi={get({_:e},t){if(t==="__v_skip")return!0;let{ctx:n,setupState:s,data:r,props:o,accessCache:l,type:i,appContext:a}=e;if(t[0]!=="$"){let _=l[t];if(_!==void 0)switch(_){case 1:return s[t];case 2:return r[t];case 4:return n[t];case 3:return o[t]}else{if(ds(s,t))return l[t]=1,s[t];if(L(o,t))return l[t]=3,o[t];if(n!==J&&L(n,t))return l[t]=4,n[t];l[t]=0}}let f=Yt[t],p,d;if(f)return t==="$attrs"&&re(e.attrs,"get",""),f(e);if((p=i.__cssModules)&&(p=p[t]))return p;if(n!==J&&L(n,t))return l[t]=4,n[t];if(d=a.config.globalProperties,L(d,t))return d[t]},set({_:e},t,n){let{data:s,setupState:r,ctx:o}=e;return ds(r,t)?(r[t]=n,!0):L(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(o[t]=n,!0)},has({_:{data:e,setupState:t,accessCache:n,ctx:s,appContext:r,props:o,type:l}},i){let a;return!!(n[i]||ds(t,i)||L(o,i)||L(s,i)||L(Yt,i)||L(r.config.globalProperties,i)||(a=l.__cssModules)&&a[i])},defineProperty(e,t,n){return n.get!=null?e._.accessCache[t]=0:L(n,"value")&&this.set(e,t,n.value,null),Reflect.defineProperty(e,t,n)}};function Fr(){return{app:null,config:{isNativeTag:jn,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}var wi=0;function Ti(e,t){return function(s,r=null){W(s)||(s=oe({},s)),r!=null&&!q(r)&&(r=null);let o=Fr(),l=new WeakSet,i=[],a=!1,f=o.app={_uid:wi++,_component:s,_props:r,_container:null,_context:o,_instance:null,version:nl,get config(){return o.config},set config(p){},use(p,...d){return l.has(p)||(p&&W(p.install)?(l.add(p),p.install(f,...d)):W(p)&&(l.add(p),p(f,...d))),f},mixin(p){return f},component(p,d){return d?(o.components[p]=d,f):o.components[p]},directive(p,d){return d?(o.directives[p]=d,f):o.directives[p]},mount(p,d,_){if(!a){let N=f._ceVNode||Re(s,r);return N.appContext=o,_===!0?_="svg":_===!1&&(_=void 0),d&&t?t(N,p):e(N,p,_),a=!0,f._container=p,p.__vue_app__=f,Rn(N.component)}},onUnmount(p){i.push(p)},unmount(){a&&(ke(i,f._instance,16),e(null,f._container),delete f._container.__vue_app__)},provide(p,d){return o.provides[p]=d,f},runWithContext(p){let d=hs;hs=f;try{return p()}finally{hs=d}}};return f}}var hs=null;var Si=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${ce(t)}Modifiers`]||e[`${Fe(t)}Modifiers`];function Ci(e,t,...n){if(e.isUnmounted)return;let s=e.vnode.props||J,r=n,o=t.startsWith("update:"),l=o&&Si(s,t.slice(7));l&&(l.trim&&(r=n.map(p=>X(p)?p.trim():p)),l.number&&(r=r.map(Rt)));let i,a=s[i=At(t)]||s[i=At(ce(t))];!a&&o&&(a=s[i=At(Fe(t))]),a&&ke(a,e,6,r);let f=s[i+"Once"];if(f){if(!e.emitted)e.emitted={};else if(e.emitted[i])return;e.emitted[i]=!0,ke(f,e,6,r)}}function xi(e,t,n=!1){let s=t.emitsCache,r=s.get(e);if(r!==void 0)return r;let o=e.emits,l={};return!o&&!!1?(q(e)&&s.set(e,null),null):(R(o)?o.forEach(a=>l[a]=null):oe(l,o),q(e)&&s.set(e,l),l)}function Vn(e,t){return!e||!ht(t)?!1:(t=t.slice(2),t=t==="Once"?t:t.replace(/Once$/,""),L(e,t[0].toLowerCase()+t.slice(1))||L(e,Fe(t))||L(e,t))}function ms(e){let{type:t,vnode:n,proxy:s,withProxy:r,propsOptions:[o],slots:l,attrs:i,emit:a,render:f,renderCache:p,props:d,data:_,setupState:N,ctx:A,inheritAttrs:x}=e,I=wn(e),U,k;try{if(n.shapeFlag&4){let ee=r||s,Te=ee;U=Ae(f.call(Te,ee,p,d,N,_,A)),k=i}else{let ee=t;U=Ae(ee.length>1?ee(d,{attrs:i,slots:l,emit:a}):ee(d,null)),k=t.props?i:Di(i)}}catch(ee){ct.length=0,xn(ee,e,1),U=Re(Oe)}let z=U,ze;if(k&&x!==!1){let ee=Object.keys(k),{shapeFlag:Te}=z;ee.length&&Te&7&&(o&&ee.some(mt)&&(k=Vi(k,o)),z=wt(z,k,!1,!0))}if(n.dirs&&(z=wt(z,null,!1,!0),z.dirs=z.dirs?z.dirs.concat(n.dirs):n.dirs),n.transition){let ee=Dn(z.type)&&$r(z)||z;Ot(ee,n.transition)}return U=z,wn(I),U}function Ur(e,t=!0){let n;for(let s=0;s<e.length;s++){let r=e[s];if(Ts(r)){if(r.type!==Oe||r.children==="v-if"){if(n)return;n=r}}else return}return n}var Di=e=>{let t;for(let n in e)(n==="class"||n==="style"||ht(n))&&((t||(t={}))[n]=e[n]);return t},Vi=(e,t)=>{let n={};for(let s in e)(!mt(s)||!(s.slice(9)in t))&&(n[s]=e[s]);return n};function Ai(e,t,n){let{props:s,children:r,component:o}=e,{props:l,children:i,patchFlag:a}=t,f=o.emitsOptions;if(t.dirs||t.transition)return!0;if(n&&a>=0){if(a&1024)return!0;if(a&16)return s?yr(s,l,f):!!l;if(a&8){let p=t.dynamicProps;for(let d=0;d<p.length;d++){let _=p[d];if(Hr(l,s,_)&&!Vn(f,_))return!0}}}else return(r||i)&&(!i||!i.$stable)?!0:s===l?!1:s?l?yr(s,l,f):!0:!!l;return!1}function yr(e,t,n){let s=Object.keys(t);if(s.length!==Object.keys(e).length)return!0;for(let r=0;r<s.length;r++){let o=s[r];if(!L(e,o)||Hr(t,e,o)&&!Vn(n,o))return!0}return!1}function Hr(e,t,n){let s=e[n],r=t[n];return n==="style"&&q(s)&&q(r)?!Et(s,r):s!==r}function Ri({vnode:e,parent:t,suspense:n},s){for(;t;){let r=t.subTree;if(r.suspense&&r.suspense.activeBranch===e&&(r.suspense.vnode.el=r.el=s,e=r),r===e)(e=t.vnode).el=s,t=t.parent;else break}n&&n.activeBranch===e&&(n.vnode.el=s)}var Br={},jr=()=>Object.create(Br),Kr=e=>Object.getPrototypeOf(e)===Br;function ki(e,t,n,s=!1){let r={},o=jr();e.propsDefaults=Object.create(null),Wr(e,t,r,o);for(let l in e.propsOptions[0])l in r||(r[l]=void 0);n?e.props=s?r:cs(r):e.type.props?e.props=r:e.props=o,e.attrs=o}function Pi(e,t,n,s){let{props:r,attrs:o,vnode:{patchFlag:l}}=e,i=M(r),[a]=e.propsOptions,f=!1;if((s||l>0)&&!(l&16)){if(l&8){let p=e.vnode.dynamicProps;for(let d=0;d<p.length;d++){let _=p[d];if(Vn(e.emitsOptions,_))continue;let N=t[_];if(a)if(L(o,_))N!==o[_]&&(o[_]=N,f=!0);else{let A=ce(_);r[A]=Ns(a,i,A,N,e,!1)}else N!==o[_]&&(o[_]=N,f=!0)}}}else{Wr(e,t,r,o)&&(f=!0);let p;for(let d in i)(!t||!L(t,d)&&((p=Fe(d))===d||!L(t,p)))&&(a?n&&(n[d]!==void 0||n[p]!==void 0)&&(r[d]=Ns(a,i,d,void 0,e,!0)):delete r[d]);if(o!==i)for(let d in o)(!t||!L(t,d))&&(delete o[d],f=!0)}f&&xe(e.attrs,"set","")}function Wr(e,t,n,s){let[r,o]=e.propsOptions,l=!1,i;if(t)for(let a in t){if(_t(a))continue;let f=t[a],p;r&&L(r,p=ce(a))?!o||!o.includes(p)?n[p]=f:(i||(i={}))[p]=f:Vn(e.emitsOptions,a)||(!(a in s)||f!==s[a])&&(s[a]=f,l=!0)}if(o){let a=M(n),f=i||J;for(let p=0;p<o.length;p++){let d=o[p];n[d]=Ns(r,a,d,f[d],e,!L(f,d))}}return l}function Ns(e,t,n,s,r,o){let l=e[n];if(l!=null){let i=L(l,"default");if(i&&s===void 0){let a=l.default;if(l.type!==Function&&!l.skipFactory&&W(a)){let{propsDefaults:f}=r;if(n in f)s=f[n];else{let p=Ss(r);s=f[n]=a.call(null,t),p()}}else s=a;r.ce&&r.ce._setProp(n,s)}l[0]&&(o&&!i?s=!1:l[1]&&(s===""||s===Fe(n))&&(s=!0))}return s}function Mi(e,t,n=!1){let s=t.propsCache,r=s.get(e);if(r)return r;let o=e.props,l={},i=[];if(!o&&!!1)return q(e)&&s.set(e,Ye),Ye;if(R(o))for(let p=0;p<o.length;p++){let d=ce(o[p]);Er(d)&&(l[d]=J)}else if(o)for(let p in o){let d=ce(p);if(Er(d)){let _=o[p],N=l[d]=R(_)||W(_)?{type:_}:oe({},_),A=N.type,x=!1,I=!0;if(R(A))for(let U=0;U<A.length;++U){let k=A[U],z=W(k)&&k.name;if(z==="Boolean"){x=!0;break}else z==="String"&&(I=!1)}else x=W(A)&&A.name==="Boolean";N[0]=x,N[1]=I,(x||L(N,"default"))&&i.push(d)}}let f=[l,i];return q(e)&&s.set(e,f),f}function Er(e){return e[0]!=="$"&&!_t(e)}var bs=e=>e==="_"||e==="_ctx"||e==="$stable",Os=e=>R(e)?e.map(Ae):[Ae(e)],Ii=(e,t,n)=>{if(t._n)return t;let s=di((...r)=>Os(t(...r)),n);return s._c=!1,s},qr=(e,t,n)=>{let s=e._ctx;for(let r in e){if(bs(r))continue;let o=e[r];if(W(o))t[r]=Ii(r,o,s);else if(o!=null){let l=Os(o);t[r]=()=>l}}},zr=(e,t)=>{let n=Os(t);e.slots.default=()=>n},Yr=(e,t,n)=>{for(let s in t)(n||!bs(s))&&(e[s]=t[s])},$i=(e,t,n)=>{let s=e.slots=jr();if(e.vnode.shapeFlag&32){let r=t._;r?(Yr(s,t,n),n&&fn(s,"_",r,!0)):qr(t,s)}else t&&zr(e,t)},Li=(e,t,n)=>{let{vnode:s,slots:r}=e,o=!0,l=J;if(s.shapeFlag&32){let i=t._;i?n&&i===1?o=!1:Yr(r,t,n):(o=!t.$stable,qr(t,r)),l=t}else t&&(zr(e,t),l={default:1});if(o)for(let i in r)!bs(i)&&l[i]==null&&delete r[i]};function Fi(){let e=[]}var ae=Ki;function Gr(e){return Ui(e)}function Ui(e,t){Fi();let n=kt();n.__VUE__=!0;let{insert:s,remove:r,patchProp:o,createElement:l,createText:i,createComment:a,setText:f,setElementText:p,parentNode:d,nextSibling:_,setScopeId:N=st,insertStaticContent:A}=e,x=(c,u,h,E=null,m=null,y=null,O=void 0,b=null,v=!!u.dynamicChildren)=>{if(c===u)return;c&&!Kt(c,u)&&(E=ln(c),Ie(c,m,y,!0),c=null),u.patchFlag===-2&&(v=!1,u.dynamicChildren=null),u.dynamicChildren&&c&&c.dynamicChildren&&c.dynamicChildren.hasOnce&&(u.dynamicChildren===Ye&&(u.dynamicChildren=[]),u.dynamicChildren.hasOnce=!0);let{type:g,ref:S,shapeFlag:w}=u;switch(g){case An:I(c,u,h,E);break;case Oe:U(c,u,h,E);break;case Nn:c==null&&k(u,h,E,O);break;case Q:$n(c,u,h,E,m,y,O,b,v);break;default:w&1?Te(c,u,h,E,m,y,O,b,v):w&6?xt(c,u,h,E,m,y,O,b,v):(w&64||w&128)&&g.process(c,u,h,E,m,y,O,b,v,ft)}S!=null&&m?qt(S,c&&c.ref,y,u||c,!u):S==null&&c&&c.ref!=null&&qt(c.ref,null,y,c,!0)},I=(c,u,h,E)=>{if(c==null)s(u.el=i(u.children),h,E);else{let m=u.el=c.el;u.children!==c.children&&f(m,u.children)}},U=(c,u,h,E)=>{c==null?s(u.el=a(u.children||""),h,E):u.el=c.el},k=(c,u,h,E)=>{[c.el,c.anchor]=A(c.children,u,h,E,c.el,c.anchor)},z=(c,u,h,E)=>{if(u.children!==c.children){let m=_(c.anchor);ee(c),[u.el,u.anchor]=A(u.children,h,m,E)}else u.el=c.el,u.anchor=c.anchor},ze=({el:c,anchor:u},h,E)=>{let m;for(;c&&c!==u;)m=_(c),s(c,h,E),c=m;s(u,h,E)},ee=({el:c,anchor:u})=>{let h;for(;c&&c!==u;)h=_(c),r(c),c=h;r(u)},Te=(c,u,h,E,m,y,O,b,v)=>{if(u.type==="svg"?O="svg":u.type==="math"&&(O="mathml"),c==null)D(u,h,E,m,y,O,b,v);else{let g=c.el&&c.el._isVueCE?c.el:null;try{g&&g._beginPatch(),nt(c,u,m,y,O,b,v)}finally{g&&g._endPatch()}}},D=(c,u,h,E,m,y,O,b)=>{let v,g,{props:S,shapeFlag:w,transition:T,dirs:V}=c;if(v=c.el=l(c.type,y,S&&S.is,S),w&8?p(v,c.children):w&16&&P(c.children,v,null,E,m,gs(c,y),O,b),V&&ot(c,null,E,"created"),K(v,c,c.scopeId,O,E),S){for(let B in S)B!=="value"&&!_t(B)&&o(v,B,null,S[B],y,E);"value"in S&&o(v,"value",null,S.value,y),(g=S.onVnodeBeforeMount)&&De(g,E,c)}V&&ot(c,null,E,"beforeMount");let $=Hi(m,T);$?T.beforeEnter(v):T&&!T.persisted&&(v[ji]=!0),s(v,u,h),((g=S&&S.onVnodeMounted)||$||V)&&ae(()=>{let H;try{g&&De(g,E,c),$&&T.enter(v),V&&ot(c,null,E,"mounted")}finally{}},m)},K=(c,u,h,E,m)=>{if(h&&N(c,h),E)for(let y=0;y<E.length;y++)N(c,E[y]);if(m){let y=m.subTree;if(u===y||Xr(y.type)&&(y.ssContent===u||y.ssFallback===u)){let O=m.vnode;K(c,O,O.scopeId,O.slotScopeIds,m.parent)}}},P=(c,u,h,E,m,y,O,b,v=0)=>{for(let g=v;g<c.length;g++){let S=c[g]=b?je(c[g]):Ae(c[g]);x(null,S,u,h,E,m,y,O,b)}},nt=(c,u,h,E,m,y,O)=>{let b=u.el=c.el,{patchFlag:v,dynamicChildren:g,dirs:S}=u;v|=c.patchFlag&16;let w=c.props||J,T=u.props||J,V;if(h&&it(h,!1),(V=T.onVnodeBeforeUpdate)&&De(V,h,u,c),S&&ot(u,c,h,"beforeUpdate"),h&&it(h,!0),g&&(!c.dynamicChildren||c.dynamicChildren.length!==g.length)&&(v=0,O=!1,g=null),(w.innerHTML&&T.innerHTML==null||w.textContent&&T.textContent==null)&&p(b,""),g?Me(c.dynamicChildren,g,b,h,E,gs(u,m),y):O||Fn(c,u,b,null,h,E,gs(u,m),y,!1),v>0){if(v&16)ut(b,w,T,h,m);else if(v&2&&w.class!==T.class&&o(b,"class",null,T.class,m),v&4&&o(b,"style",w.style,T.style,m),v&8){let $=u.dynamicProps;for(let B=0;B<$.length;B++){let H=$[B],te=w[H],se=T[H];(se!==te||H==="value")&&o(b,H,te,se,m,h)}}v&1&&c.children!==u.children&&p(b,u.children)}else!O&&g==null&&ut(b,w,T,h,m);((V=T.onVnodeUpdated)||S)&&ae(()=>{V&&De(V,h,u,c),S&&ot(u,c,h,"updated")},E)},Me=(c,u,h,E,m,y,O)=>{for(let b=0;b<u.length;b++){let v=c[b],g=u[b],S=v.el||Gt(v),w=S&&(v.type===Q||!Kt(v,g)||v.shapeFlag&198)?d(S):h;x(v,g,w,null,E,m,y,O,!0)}},ut=(c,u,h,E,m)=>{if(u!==h){if(u!==J)for(let y in u)!_t(y)&&!(y in h)&&o(c,y,u[y],null,m,E);for(let y in h){if(_t(y))continue;let O=h[y],b=u[y];O!==b&&y!=="value"&&o(c,y,b,O,m,E)}"value"in h&&o(c,"value",u.value,h.value,m)}},$n=(c,u,h,E,m,y,O,b,v)=>{let g=u.el=c?c.el:i(""),S=u.anchor=c?c.anchor:i(""),{patchFlag:w,dynamicChildren:T,slotScopeIds:V}=u;V&&(b=b?b.concat(V):V),c==null?(s(g,h,E),s(S,h,E),P(u.children||[],h,S,m,y,O,b,v)):w>0&&w&64&&T&&c.dynamicChildren&&c.dynamicChildren.length===T.length?(Me(c.dynamicChildren,T,h,m,y,O,b),(u.key!=null||m&&u===m.subTree)&&ws(c,u,!0)):Fn(c,u,h,S,m,y,O,b,v)},xt=(c,u,h,E,m,y,O,b,v)=>{u.slotScopeIds=b,c==null?u.shapeFlag&512?m.ctx.activate(u,h,E,O,v):ks(u,h,E,m,y,O,v):xo(c,u,v)},ks=(c,u,h,E,m,y,O)=>{let b=c.component=Ji(c,E,m);if(Lr(c)&&(b.ctx.renderer=ft),Xi(b,!1,O),b.asyncDep){if(m&&m.registerDep(b,Ps,O,y),!c.el){let v=b.subTree=Re(Oe);U(null,v,u,h),c.placeholder=v.el}}else Ps(b,c,u,h,m,y,O)},xo=(c,u,h)=>{let E=u.component=c.component;if(Ai(c,u,h))if(E.asyncDep&&!E.asyncResolved){u.el=c.el,u.placeholder=c.placeholder,Ln(E,u,h);return}else E.next=u,E.update();else u.el=c.el,u.placeholder=c.placeholder,E.vnode=u},Ps=(c,u,h,E,m,y,O)=>{let b=()=>{if(c.isMounted){let{next:w,bu:T,u:V,parent:$,vnode:B}=c;{let de=Jr(c);if(de){w&&(w.el=B.el,Ln(c,w,O)),de.asyncDep.then(()=>{let $e=()=>{c.job.flags&8||(m&&m.pendingBranch?ae($e,m):g())};$e.flags=48,ae($e,m)});return}}let H=w,te;it(c,!1),w?(w.el=B.el,Ln(c,w,O)):w=B,T&&yt(T),(te=w.props&&w.props.onVnodeBeforeUpdate)&&De(te,$,w,B),it(c,!0);let se=ms(c),ye=c.subTree;c.subTree=se,x(ye,se,d(ye.el||Gt(ye)),ln(ye),c,m,y),w.el=se.el,H===null&&Ri(c,se.el),V&&ae(V,m),(te=w.props&&w.props.onVnodeUpdated)&&ae(()=>De(te,$,w,B),m)}else{let w,{el:T,props:V}=u,{bm:$,m:B,parent:H,root:te,type:se}=c,ye=zt(u);if(it(c,!1),$&&yt($),!ye&&(w=V&&V.onVnodeBeforeMount)&&De(w,H,u),it(c,!0),T&&Hn){let de=()=>{c.subTree=ms(c),Hn(T,c.subTree,c,m,null)};ye&&se.__asyncHydrate?se.__asyncHydrate(T,c,de):de()}else{te.ce&&te.ce._hasShadowRoot()&&te.ce._injectChildStyle(se,c.parent?c.parent.type:void 0);let de=c.subTree=ms(c);x(null,de,h,E,c,m,y),u.el=de.el}if(B&&ae(B,m),!ye&&(w=V&&V.onVnodeMounted)){let de=u;ae(()=>De(w,H,de),m)}(u.shapeFlag&256||H&&zt(H.vnode)&&H.vnode.shapeFlag&256)&&c.a&&ae(c.a,m),c.isMounted=!0,u=h=E=null}};c.scope.on();let v=c.effect=new Ft(b);c.scope.off();let g=c.update=v.run.bind(v),S=c.job=v.runIfDirty.bind(v);S.i=c,S.id=c.uid,v.scheduler=()=>Dr(S),it(c,!0),g()},Ln=(c,u,h)=>{u.component=c;let E=c.vnode.props;c.vnode=u,c.next=null,Pi(c,u.props,E,h),Li(c,u.children,h),Xe(),Rr(c),Ze()},Fn=(c,u,h,E,m,y,O,b,v=!1)=>{let g=c&&c.children,S=c?c.shapeFlag:0,w=u.children,{patchFlag:T,shapeFlag:V}=u;if(T>0){if(T&128){Ms(g,w,h,E,m,y,O,b,v);return}else if(T&256){Do(g,w,h,E,m,y,O,b,v);return}}V&8?(S&16&&Dt(g,m,y),w!==g&&p(h,w)):S&16?V&16?Ms(g,w,h,E,m,y,O,b,v):Dt(g,m,y,!0):(S&8&&p(h,""),V&16&&P(w,h,E,m,y,O,b,v))},Do=(c,u,h,E,m,y,O,b,v)=>{c=c||Ye,u=u||Ye;let g=c.length,S=u.length,w=Math.min(g,S),T;for(T=0;T<w;T++){let V=u[T]=v?je(u[T]):Ae(u[T]);x(c[T],V,h,null,m,y,O,b,v)}g>S?Dt(c,m,y,!0,!1,w):P(u,h,E,m,y,O,b,v,w)},Ms=(c,u,h,E,m,y,O,b,v)=>{let g=0,S=u.length,w=c.length-1,T=S-1;for(;g<=w&&g<=T;){let V=c[g],$=u[g]=v?je(u[g]):Ae(u[g]);if(Kt(V,$))x(V,$,h,null,m,y,O,b,v);else break;g++}for(;g<=w&&g<=T;){let V=c[w],$=u[T]=v?je(u[T]):Ae(u[T]);if(Kt(V,$))x(V,$,h,null,m,y,O,b,v);else break;w--,T--}if(g>w){if(g<=T){let V=T+1,$=V<S?u[V].el:E;for(;g<=T;)x(null,u[g]=v?je(u[g]):Ae(u[g]),h,$,m,y,O,b,v),g++}}else if(g>T)for(;g<=w;)Ie(c[g],m,y,!0),g++;else{let V=g,$=g,B=new Map;for(g=$;g<=T;g++){let he=u[g]=v?je(u[g]):Ae(u[g]);he.key!=null&&B.set(he.key,g)}let H,te=0,se=T-$+1,ye=!1,de=0,$e=new Array(se);for(g=0;g<se;g++)$e[g]=0;for(g=V;g<=w;g++){let he=c[g];if(te>=se){Ie(he,m,y,!0);continue}let Se;if(he.key!=null)Se=B.get(he.key);else for(H=$;H<=T;H++)if($e[H-$]===0&&Kt(he,u[H])){Se=H;break}Se===void 0?Ie(he,m,y,!0):($e[Se-$]=g+1,Se>=de?de=Se:ye=!0,x(he,u[Se],h,null,m,y,O,b,v),te++)}let Fs=ye?Bi($e):Ye;for(H=Fs.length-1,g=se-1;g>=0;g--){let he=$+g,Se=u[he],Us=u[he+1],Hs=he+1<S?Us.el||Gt(Us):E;$e[g]===0?x(null,Se,h,Hs,m,y,O,b,v):ye&&(H<0||g!==Fs[H]?on(Se,h,Hs,2):H--)}}},on=(c,u,h,E,m=null)=>{let{el:y,type:O,transition:b,children:v,shapeFlag:g}=c;if(g&6){on(c.component.subTree,u,h,E);return}if(g&128){c.suspense.move(u,h,E);return}if(g&64){O.move(c,u,h,ft);return}if(O===Q){s(y,u,h);for(let w=0;w<v.length;w++)on(v[w],u,h,E);s(c.anchor,u,h);return}if(O===Nn){ze(c,u,h);return}if(E!==2&&g&1&&b)if(E===0)b.persisted&&!y[ps]?s(y,u,h):(b.beforeEnter(y),s(y,u,h),ae(()=>b.enter(y),m));else{let{leave:w,delayLeave:T,afterLeave:V}=b,$=()=>{c.ctx.isUnmounted?r(y):s(y,u,h)},B=()=>{let H=y._isLeaving||!!y[ps];y._isLeaving&&y[ps](!0),b.persisted&&!H?$():w(y,()=>{$(),V&&V()})};T?T(y,$,B):B()}else s(y,u,h)},Ie=(c,u,h,E=!1,m=!1)=>{let{type:y,props:O,ref:b,children:v,dynamicChildren:g,shapeFlag:S,patchFlag:w,dirs:T,cacheIndex:V,memo:$}=c;if((w===-2||g&&g.hasOnce)&&(m=!1),b!=null&&(Xe(),qt(b,null,h,c,!0),Ze()),V!=null&&(!c.ctx||c.ctx===u)&&(u.renderCache[V]=void 0),S&256&&u.ctx.deactivate(c))return;let B=S&1&&T,H=!zt(c),te;if(H&&(te=O&&O.onVnodeBeforeUnmount)&&De(te,u,c),S&6)Vo(c.component,h,E);else{if(S&128){c.suspense.unmount(h,E);return}B&&ot(c,null,u,"beforeUnmount"),S&64?c.type.remove(c,u,h,ft,E):g&&!g.hasOnce&&(y!==Q||w>0&&w&64)?Dt(g,u,h,!1,!0):(y===Q&&w&384||!m&&S&16)&&Dt(v,u,h),E&&Is(c)}let se=$!=null&&V==null;(H&&(te=O&&O.onVnodeUnmounted)||B||se)&&ae(()=>{te&&De(te,u,c),B&&ot(c,null,u,"unmounted"),se&&(c.el=null)},h)},Is=c=>{let{type:u,el:h,anchor:E,transition:m}=c,y=u===Q;if(y&&!m){$s(h,E);return}if(u===Nn){ee(c),m&&!m.persisted&&m.afterLeave&&m.afterLeave();return}let O=y?Es(c):c,b=()=>{y?d(h)&&$s(h,E):r(h),m&&!m.persisted&&m.afterLeave&&m.afterLeave()};if(O&&O.shapeFlag&1&&m&&!m.persisted){let{leave:v,delayLeave:g}=m,S=O.el,w=()=>v(S,b);g?g(S,b,w):w()}else b()},$s=(c,u)=>{let h;for(;c!==u;)h=_(c),r(c),c=h;r(u)},Vo=(c,u,h)=>{let{bum:E,scope:m,job:y,subTree:O,um:b,m:v,a:g}=c;vr(v),vr(g),E&&yt(E),m.stop(),y?(y.flags|=8,Ie(O,c,u,h)):O&&(O.transition=c.vnode.transition,Ie(O,c,u,h)),b&&ae(b,u);let S=()=>{c.isUnmounted=!0};S.flags=16,ae(S,u)},Dt=(c,u,h,E=!1,m=!1,y=0)=>{for(let O=y;O<c.length;O++)Ie(c[O],u,h,E,m)},ln=c=>{if(c.shapeFlag&6)return ln(c.component.subTree);if(c.shapeFlag&128)return c.suspense.next();let u=_(c.anchor||c.el),h=u&&u[Ir];return h?_(h):u},Ls=(c,u,h)=>{let E=c&&u._vnode?void 0:c&&c.component?c.component.uid:Gi();pi(()=>{c==null?u._vnode&&Ie(u._vnode,null,null,!0):x(u._vnode||null,c,u,null,null,null,h),u._vnode=c},E)},ft={p:x,um:Ie,m:on,r:Is,mt:ks,mc:P,pc:Fn,pbc:Me,n:ln,o:e},Un,Hn;return t&&([Un,Hn]=t(ft)),{render:Ls,hydrate:Un,createApp:Ti(Ls,Un)}}function gs({type:e,props:t},n){return n==="svg"&&e==="foreignObject"||n==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:n}function it({effect:e,job:t},n){n?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function Hi(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function ws(e,t,n=!1){let s=e.children,r=t.children;if(R(s)&&R(r))for(let o=0;o<s.length;o++){let l=s[o],i=r[o];i.shapeFlag&1&&!i.dynamicChildren&&((i.patchFlag<=0||i.patchFlag===32)&&(i=r[o]=je(r[o]),i.el=l.el),!n&&i.patchFlag!==-2&&ws(l,i)),i.type===An&&(i.patchFlag===-1&&(i=r[o]=je(i)),i.el=l.el),i.type===Oe&&!i.el&&(i.el=l.el)}}function Bi(e){let t=e.slice(),n=[0],s,r,o,l,i,a=e.length;for(s=0;s<a;s++){let f=e[s];if(f!==0){if(r=n[n.length-1],e[r]<f){t[s]=r,n.push(s);continue}for(o=0,l=n.length-1;o<l;)i=o+l>>1,e[n[i]]<f?o=i+1:l=i;f<e[n[o]]&&(o>0&&(t[s]=n[o-1]),n[o]=s)}}for(o=n.length,l=n[o-1];o-- >0;)n[o]=l,l=t[l];return n}function Jr(e){let t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:Jr(t)}function vr(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}function Gt(e){if(e.placeholder)return e.placeholder;let t=e.component;if(t)return Gt(t.subTree);let n=e.suspense;return n&&n.activeBranch?Gt(n.activeBranch):null}var Xr=e=>e.__isSuspense;var ji=Symbol("_deferredEnter");function Ki(e,t){t&&t.pendingBranch?R(e)?t.effects.push(...e):t.effects.push(e):Ar(e)}var Q=Symbol.for("v-fgt"),An=Symbol.for("v-txt"),Oe=Symbol.for("v-cmt"),Nn=Symbol.for("v-stc"),ct=[],_e=null;function F(e=!1){ct.push(_e=e?null:[])}function Zr(){ct.pop(),_e=ct[ct.length-1]||null}var Xt=1;function Nr(e,t=!1){Xt+=e,e<0&&_e&&t&&(_e.hasOnce=!0)}function Qr(e){return e.dynamicChildren=Xt>0?_e||Ye:null,Zr(),Xt>0&&_e&&_e.push(e),e}function G(e,t,n,s,r,o){return Qr(C(e,t,n,s,r,o,!0))}function Pe(e,t,n,s,r){return Qr(Re(e,t,n,s,r,!0))}function Ts(e){return e?e.__v_isVNode===!0:!1}function Kt(e,t){return e.type===t.type&&e.key===t.key}var eo=({key:e})=>e??null,bn=({ref:e,ref_key:t,ref_for:n})=>(typeof e=="number"&&(e=""+e),e!=null?X(e)||le(e)||W(e)?{i:be,r:e,k:t,f:!!n}:e:null);function C(e,t=null,n=null,s=0,r=null,o=e===Q?0:1,l=!1,i=!1){let a={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&eo(t),ref:t&&bn(t),scopeId:Mr,slotScopeIds:null,children:n,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:o,patchFlag:s,dynamicProps:r,dynamicChildren:null,appContext:null,ctx:be};return i?(Sn(a,n),o&128&&e.normalize(a)):n&&(a.shapeFlag|=X(n)?8:16),Xt>0&&!l&&_e&&(a.patchFlag>0||o&6)&&a.patchFlag!==32&&_e.push(a),a}var Re=Wi;function Wi(e,t=null,n=null,s=0,r=null,o=!1){if((!e||e===bi)&&(e=Oe),Ts(e)){let i=wt(e,t,!0);return n&&Sn(i,n),Xt>0&&!o&&_e&&(i.shapeFlag&6?_e[_e.indexOf(e)]=i:_e.push(i)),i.patchFlag=-2,i}if(tl(e)&&(e=e.__vccOpts),t){t=qi(t);let{class:i,style:a}=t;i&&!X(i)&&(t.class=Ge(i)),q(a)&&(jt(a)&&!R(a)&&(a=oe({},a)),t.style=Pt(a))}let l=X(e)?1:Xr(e)?128:Dn(e)?64:q(e)?4:W(e)?2:0;return C(e,t,n,s,r,l,o,!0)}function qi(e){return e?jt(e)?oe({},e):Kr(e)?oe({},e[ro]||e):e:null}function wt(e,t,n=!1,s=!1){let{props:r,ref:o,patchFlag:l,children:i,transition:a}=e,f=t?zi(r||{},t):r,p={__v_isVNode:!0,__v_skip:!0,type:e.type,props:f,key:f&&eo(f),ref:t&&t.ref?n&&o?R(o)?o.concat(bn(t)):[o,bn(t)]:bn(t):o,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:i,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==Q?l===-1?16:l|16:l,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:a,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&wt(e.ssContent),ssFallback:e.ssFallback&&wt(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce,cacheIndex:e.cacheIndex};return a&&s&&Ot(p,a.clone(p)),p}function we(e=" ",t=0){return Re(An,null,e,t)}function pe(e="",t=!1){return t?(F(),Pe(Oe,null,e)):Re(Oe,null,e)}function Ae(e){return e==null||typeof e=="boolean"?Re(Oe):R(e)?Re(Q,null,e.slice()):Ts(e)?je(e):Re(An,null,String(e))}function je(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:wt(e)}function Sn(e,t){let n=0,{shapeFlag:s}=e;if(t==null)t=null;else if(R(t))n=16;else if(typeof t=="object")if(s&65){let r=t.default;r&&(r._c&&(r._d=!1),Sn(e,r()),r._c&&(r._d=!0));return}else{n=32;let r=t._;!r&&!Kr(t)?t._ctx=be:r===3&&be&&(be.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else if(W(t)){if(s&65){Sn(e,{default:t});return}t={default:t,_ctx:be},n=32}else t=String(t),s&64?(n=16,t=[we(t)]):n=8;e.children=t,e.shapeFlag|=n}function zi(...e){let t={};for(let n=0;n<e.length;n++){let s=e[n];for(let r in s)if(r==="class")t.class!==s.class&&(t.class=Ge([t.class,s.class]));else if(r==="style")t.style=Pt([t.style,s.style]);else if(ht(r)){let o=t[r],l=s[r];l&&o!==l&&!(R(o)&&o.includes(l))?t[r]=o?[].concat(o,l):l:l==null&&o==null&&!mt(r)&&(t[r]=l)}else r!==""&&(t[r]=s[r])}return t}function De(e,t,n,s=null){ke(e,t,7,[n,s])}var Yi=Fr(),to=0;function Gi(){return to}function Ji(e,t,n){let s=e.type,r=(t?t.appContext:e.appContext)||Yi,o={uid:to++,vnode:e,type:s,parent:t,appContext:r,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new Lt(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(r.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:Mi(s,r),emitsOptions:xi(s,r),emit:null,emitted:null,propsDefaults:J,inheritAttrs:s.inheritAttrs,ctx:J,data:J,props:J,attrs:J,slots:J,refs:J,setupState:J,setupContext:null,suspense:n,suspenseId:n?n.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return o.ctx={_:o},o.root=t?t.root:o,o.emit=Ci.bind(null,o),e.ce&&e.ce(o),o}var Tt=null;var Cn,Zt;{let e=kt(),t=(n,s)=>{let r;return(r=e[n])||(r=e[n]=[]),r.push(s),o=>{r.length>1?r.forEach(l=>l(o)):r[0](o)}};Cn=t("__VUE_INSTANCE_SETTERS__",n=>Tt=n),Zt=t("__VUE_SSR_SETTERS__",n=>Cs=n)}var Ss=e=>{let t=Tt;return Cn(e),e.scope.on(),()=>{e.scope.off(),Cn(t)}},br=()=>{Tt&&Tt.scope.off(),Cn(null)};function no(e){return e.vnode.shapeFlag&4}var Cs=!1;function Xi(e,t=!1,n=!1){t&&Zt(t);let{props:s,children:r}=e.vnode,o=no(e);ki(e,s,o,t),$i(e,r,n||t);let l=o?Zi(e,t):void 0;return t&&Zt(!1),l}function Zi(e,t){let n=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,Oi);let{setup:s}=n;if(s){Xe();let r=e.setupContext=s.length>1?el(e):null,o=Ss(e),l=Qt(s,e,0,[e.props,r]),i=Wn(l);if(Ze(),o(),(i||e.sp)&&!zt(e)&&yi(e),i){if(l.then(br,br),t)return l.then(a=>{Zt(!0);try{Or(e,a,t)}finally{Zt(!1)}}).catch(a=>{xn(a,e,0,void 0,!0),e.ssrRender=(f,p)=>p("<!---->")});e.asyncDep=l}else Or(e,l,t)}else so(e,t)}function Or(e,t,n){W(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:q(t)&&(e.setupState=En(t)),so(e,n)}var wr,Tr;function so(e,t,n){let s=e.type;if(!e.render){if(!t&&wr&&!s.render){let r=s.template||!1;if(r){let{isCustomElement:o,compilerOptions:l}=e.appContext.config,{delimiters:i,compilerOptions:a}=s,f=oe(oe({isCustomElement:o,delimiters:i},l),a);s.render=wr(r,f)}}e.render=s.render||st,Tr&&Tr(e)}}var ro=Symbol(),Qi={get(e,t){return re(e,"get",""),t===ro?e:e[t]}};function el(e){let t=n=>{e.exposed=n||{}};return{attrs:new Proxy(e.attrs,Qi),slots:e.slots,emit:e.emit,expose:t}}function Rn(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(En(us(e.exposed)),{get(t,n){if(n in t)return t[n];if(n in Yt)return Yt[n](e)},has(t,n){return n in t||n in Yt}})):e.proxy}function tl(e){return W(e)&&"__vccOpts"in e}var oo=(e,t)=>dr(e,t,Cs);var nl="3.5.47";/**
* @vue/runtime-dom v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/var As,io=typeof window<"u"&&window.trustedTypes;if(io)try{As=io.createPolicy("vue",{createHTML:e=>e})}catch{}var yo=As?e=>As.createHTML(e):e=>e,sl="http://www.w3.org/2000/svg",rl="http://www.w3.org/1998/Math/MathML",qe=typeof document<"u"?document:null,lo=qe&&qe.createElement("template"),ol={insert:(e,t,n)=>{t.insertBefore(e,n||null)},remove:e=>{let t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,n,s)=>{let r=t==="svg"?qe.createElementNS(sl,e):t==="mathml"?qe.createElementNS(rl,e):n?qe.createElement(e,{is:n}):qe.createElement(e);return e==="select"&&s&&s.multiple!=null&&r.setAttribute("multiple",s.multiple),r},createText:e=>qe.createTextNode(e),createComment:e=>qe.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>qe.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,n,s,r,o){let l=n?n.previousSibling:t.lastChild;if(r&&(r===o||r.nextSibling))for(;t.insertBefore(r.cloneNode(!0),n),!(r===o||!(r=r.nextSibling)););else{lo.innerHTML=yo(s==="svg"?`<svg>${e}</svg>`:s==="mathml"?`<math>${e}</math>`:e);let i=lo.content;if(s==="svg"||s==="mathml"){let a=i.firstChild;for(;a.firstChild;)i.appendChild(a.firstChild);i.removeChild(a)}t.insertBefore(i,n)}return[l?l.nextSibling:t.firstChild,n?n.previousSibling:t.lastChild]}};var il=Symbol("_vtc");function ll(e,t,n){let s=e[il];s&&(t=(t?[t,...s]:[...s]).join(" ")),t==null?e.removeAttribute("class"):n?e.setAttribute("class",t):e.className=t}var In=Symbol("_vod"),Eo=Symbol("_vsh"),vo={name:"show",beforeMount(e,{value:t},{transition:n}){e[In]=e.style.display==="none"?"":e.style.display,n&&t?n.beforeEnter(e):nn(e,t)},mounted(e,{value:t},{transition:n}){n&&t&&n.enter(e)},updated(e,{value:t,oldValue:n},{transition:s}){!t!=!n&&(s?t?(s.beforeEnter(e),nn(e,!0),s.enter(e)):s.leave(e,()=>{nn(e,!1)}):nn(e,t))},beforeUnmount(e,{value:t}){nn(e,t)}};function nn(e,t){e.style.display=t?e[In]:"none",e[Eo]=!t}var cl=Symbol("");var al=/(?:^|;)\s*display\s*:/;function ul(e,t,n){let s=e.style,r=X(n),o=!1;if(n&&!r){if(t)if(X(t))for(let l of t.split(";")){let i=l.slice(0,l.indexOf(":")).trim();n[i]==null&&sn(s,i,"")}else for(let l in t)n[l]==null&&sn(s,l,"");for(let l in n){l==="display"&&(o=!0);let i=n[l];i!=null?pl(e,l,!X(t)&&t?t[l]:void 0,i)||sn(s,l,i):sn(s,l,"")}}else if(r){if(t!==n){let l=s[cl];l&&(n+=";"+l),s.cssText=n,o=al.test(n)}}else t&&e.removeAttribute("style");In in e&&((!r||t!==n)&&(e[In]=o?s.display:""),e[Eo]&&(s.display="none"))}var kn=/\s*!important$/;function sn(e,t,n){if(R(n))n.forEach(s=>sn(e,t,s));else if(n==null&&(n=""),t.startsWith("--"))kn.test(n)?e.setProperty(t,n.replace(kn,""),"important"):e.setProperty(t,n);else{let s=fl(e,t);kn.test(n)?e.setProperty(Fe(s),n.replace(kn,""),"important"):e[s]=n}}var co=["Webkit","Moz","ms"],xs={};function fl(e,t){let n=xs[t];if(n)return n;let s=ce(t);if(s!=="filter"&&s in e)return xs[t]=s;s=Vt(s);for(let r=0;r<co.length;r++){let o=co[r]+s;if(o in e)return xs[t]=o}return t}function pl(e,t,n,s){return e.tagName==="TEXTAREA"&&(t==="width"||t==="height")&&X(s)&&n===s}var ao="http://www.w3.org/1999/xlink";function uo(e,t,n,s,r,o=Gs(t)){s&&t.startsWith("xlink:")?n==null?e.removeAttributeNS(ao,t.slice(6,t.length)):e.setAttributeNS(ao,t,n):n==null||o&&!pn(n)?e.removeAttribute(t):e.setAttribute(t,o?"":me(n)?String(n):n)}function fo(e,t,n,s,r){if(t==="innerHTML"||t==="textContent"){n!=null&&(e[t]=t==="innerHTML"?yo(n):n);return}let o=e.tagName;if(t==="value"&&o!=="PROGRESS"&&!o.includes("-")){let i=o==="OPTION"?e.getAttribute("value")||"":e.value,a=n==null?e.type==="checkbox"?"on":"":String(n);(i!==a||!("_value"in e))&&(e.value=a),n==null&&e.removeAttribute(t),e._value=n;return}let l=!1;if(n===""||n==null){let i=typeof e[t];i==="boolean"?n=pn(n):n==null&&i==="string"?(n="",l=!0):i==="number"&&(n=0,l=!0)}try{e[t]=n}catch{}l&&e.removeAttribute(r||t)}function Ct(e,t,n,s){e.addEventListener(t,n,s)}function dl(e,t,n,s){e.removeEventListener(t,n,s)}var po=Symbol("_vei");function hl(e,t,n,s,r=null){let o=e[po]||(e[po]={}),l=o[t];if(s&&l)l.value=s;else{let[i,a]=_l(t);if(s){let f=o[t]=vl(s,r);Ct(e,i,f,a)}else l&&(dl(e,i,l,a),o[t]=void 0)}}var ml=/(Once|Passive|Capture)$/,gl=/^on:?(?:Once|Passive|Capture)$/;function _l(e){let t,n;for(;(n=e.match(ml))&&!gl.test(e);)t||(t={}),e=e.slice(0,e.length-n[1].length),t[n[1].toLowerCase()]=!0;return[e[2]===":"?e.slice(3):Fe(e.slice(2)),t]}var Ds=0,yl=Promise.resolve(),El=()=>Ds||(yl.then(()=>Ds=0),Ds=Date.now());function vl(e,t){let n=s=>{if(!s._vts)s._vts=Date.now();else if(s._vts<=n.attached)return;let r=n.value;if(R(r)){let o=s.stopImmediatePropagation;s.stopImmediatePropagation=()=>{o.call(s),s._stopped=!0};let l=r.slice(),i=[s];for(let a=0;a<l.length&&!s._stopped;a++){let f=l[a];f&&ke(f,t,5,i)}}else ke(r,t,5,[s])};return n.value=e,n.attached=El(),n}var ho=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,Nl=(e,t,n,s,r,o)=>{let l=r==="svg";t==="class"?ll(e,s,l):t==="style"?ul(e,n,s):ht(t)?mt(t)||hl(e,t,n,s,o):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):bl(e,t,s,l))?(fo(e,t,s),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&uo(e,t,s,l,o,t!=="value")):e._isVueCE&&(Ol(e,t)||e._def.__asyncLoader&&(/[A-Z]/.test(t)||!X(s)))?fo(e,ce(t),s,o,t):(t==="true-value"?e._trueValue=s:t==="false-value"&&(e._falseValue=s),uo(e,t,s,l))};function bl(e,t,n,s){if(s)return!!(t==="innerHTML"||t==="textContent"||t in e&&ho(t)&&W(n));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="sandbox"&&e.tagName==="IFRAME"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){let r=e.tagName;if(r==="IMG"||r==="VIDEO"||r==="CANVAS"||r==="SOURCE")return!1}return ho(t)&&X(n)?!1:t in e}function Ol(e,t){let n=e._def.props;if(!n)return!1;let s=ce(t);return Array.isArray(n)?n.some(r=>ce(r)===s):Object.keys(n).some(r=>ce(r)===s)}var mo=e=>{let t=e.props["onUpdate:modelValue"]||!1;return R(t)?n=>yt(t,n):t};function wl(e){e.target.composing=!0}function go(e){let t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}var Pn=Symbol("_assign"),Mn=Symbol("_initialValue");function Vs(e,t,n){return t&&(e=e.trim()),n&&(e=Rt(e)),e}var rn={created(e,{modifiers:{lazy:t,trim:n,number:s}},r){e.parentNode&&(e.type==="text"?e[Mn]=e.defaultValue.replace(/[\r\n]/g,""):e.type==="textarea"&&(e[Mn]=e.defaultValue.replace(/\r\n?/g,`
`))),e[Pn]=mo(r);let o=s||r.props&&r.props.type==="number";Ct(e,t?"change":"input",l=>{l.target.composing||e[Pn](Vs(e.value,n,o))}),(n||o)&&Ct(e,"change",()=>{e.value=Vs(e.value,n,o)}),t||(Ct(e,"compositionstart",wl),Ct(e,"compositionend",go),Ct(e,"change",go))},mounted(e,{value:t,modifiers:{trim:n,number:s}}){let r=t??"",o=e[Mn];delete e[Mn],o!==void 0&&(e.type==="text"||e.type==="textarea")&&e.value!==o?e[Pn](Vs(e.value,n,s)):e.value=r},beforeUpdate(e,{value:t,oldValue:n,modifiers:{lazy:s,trim:r,number:o}},l){if(e[Pn]=mo(l),e.composing)return;let i=(o||e.type==="number")&&!/^0\d/.test(e.value)?Rt(e.value):e.value,a=t??"";if(i===a)return;let f=e.getRootNode();(f instanceof Document||f instanceof ShadowRoot)&&f.activeElement===e&&e.type!=="range"&&(s&&t===n||r&&e.value.trim()===a)||(e.value=a)}};var Tl=["ctrl","shift","alt","meta"],Sl={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>Tl.some(n=>e[`${n}Key`]&&!t.includes(n))},No=(e,t)=>{if(!e)return e;let n=e._withMods||(e._withMods={}),s=t.join(".");return n[s]||(n[s]=((r,...o)=>{for(let l=0;l<t.length;l++){let i=Sl[t[l]];if(i&&i(r,t))return}return e(r,...o)}))};var Cl=oe({patchProp:Nl},ol),_o;function xl(){return _o||(_o=Gr(Cl))}var bo=((...e)=>{let t=xl().createApp(...e),{mount:n}=t;return t.mount=s=>{let r=Vl(s);if(!r)return;let o=t._component;!W(o)&&!o.render&&!o.template&&(o.template=r.innerHTML),r.nodeType===1&&(r.textContent="");let l=n(r,!1,Dl(r));return r instanceof Element&&(r.removeAttribute("v-cloak"),r.setAttribute("data-v-app","")),l},t});function Dl(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function Vl(e){return X(e)?document.querySelector(e):e}/**
* vue v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/var Al={class:"listhead"},Rl={class:"filters"},kl=["href","onClick"],Pl={key:0,style:{"overflow-wrap":"anywhere"}},Ml=["hidden","href"],Il={class:"meta"},$l={class:"row-idx"},Ll={class:"cat"},Fl={class:"read-dur"},Ul={key:0},Hl=["src"],Bl={key:0,class:"tag-px"},jl={key:1,class:"empty"},Oo={__name:"Articles",setup(e){let t=document.querySelector("#articles"),n=new URLSearchParams(location.search),s=["q","tag","date"].map(d=>n.get(d)?.trim()).filter(Boolean).join(" \xB7 ");function r(d){let _=new URL(d.href);for(let N of["q","tag","date"])n.get(N)?_.searchParams.set(N,n.get(N)):_.searchParams.delete(N);return _.pathname+_.search+_.hash}let o=Array.from(t.querySelectorAll(".filters a"),d=>({label:d.textContent,href:r(d),key:new URL(d.href).searchParams.get("cat")||""})),l=Array.from(t.querySelectorAll("a.row"),d=>{let _=N=>d.querySelector(N)?.textContent||"";return{href:d.getAttribute("href"),classes:d.className,category:o.find(N=>N.key&&d.classList.contains(N.key))?.key,num:_(".row-idx"),label:_(".cat"),date:_("time"),duration:_(".read-dur"),demo:_(".meta small"),pinned:_("h3 small"),title:d.querySelector("h3").lastChild.textContent,cover:d.querySelector("img")?.getAttribute("src"),tags:Array.from(d.querySelectorAll("div > .tag-px"),N=>N.textContent)}}),i=ne("");function a(){let d=new URLSearchParams(location.search).get("cat");i.value=o.some(_=>_.key===d)?d:""}a();let f=oo(()=>l.filter(d=>!i.value||d.category===i.value));function p(d,_){d.metaKey||d.ctrlKey||d.altKey||d.shiftKey||(d.preventDefault(),i.value!==_.key&&history.pushState({},"",_.href),i.value=_.key,t.scrollIntoView())}return en(()=>window.addEventListener("popstate",a)),tn(()=>window.removeEventListener("popstate",a)),t.replaceChildren(),(d,_)=>(F(),Pe(at,{to:"#articles"},[C("div",Al,[_[1]||(_[1]=C("h2",null,[C("span",{class:"sec-num"},"05 //"),we("\u6587\u7AE0\u5217\u8868")],-1)),C("div",Rl,[(F(!0),G(Q,null,We(Z(o),N=>(F(),G("a",{key:N.key,class:Ge({selected:N.key===i.value}),href:N.href,onClick:A=>p(A,N)},j(N.label),11,kl))),128))])]),Z(s)?(F(),G("p",Pl,[we("\u7B5B\u9009\u7ED3\u679C \xB7 "+j(Z(s))+"\u3000",1),_[2]||(_[2]=C("a",{href:"/#articles"},"\u6E05\u9664\u7B5B\u9009 \xD7",-1))])):pe("v-if",!0),(F(!0),G(Q,null,We(Z(l),N=>(F(),G("a",{key:N.href,hidden:!!i.value&&N.category!==i.value,class:Ge(N.classes),href:N.href},[C("div",Il,[C("span",$l,j(N.num),1),C("span",Ll,j(N.label),1),C("time",null,j(N.date),1),C("span",Fl,j(N.duration),1),N.demo?(F(),G("small",Ul,j(N.demo),1)):pe("v-if",!0)]),C("div",null,[N.cover?(F(),G("img",{key:0,class:"thumb",alt:"",src:N.cover,loading:"lazy",decoding:"async",fetchpriority:"low"},null,8,Hl)):pe("v-if",!0),C("h3",null,[N.pinned?(F(),G("small",Bl,j(N.pinned),1)):pe("v-if",!0),we(j(N.title),1)]),(F(!0),G(Q,null,We(N.tags,A=>(F(),G("span",{key:A,class:"tag-px"},j(A),1))),128))]),_[3]||(_[3]=C("svg",{class:"arrow",viewBox:"0 0 24 24"},[C("path",{d:"M7 17 17 7M7 7h10v10"})],-1))],10,Ml))),128)),f.value.length?pe("v-if",!0):(F(),G("p",jl,[_[4]||(_[4]=we("\u8FD9\u91CC\u8FD8\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u6587\u7AE0\u3002 ",-1)),C("a",{href:"/#articles",onClick:_[0]||(_[0]=N=>!Z(s)&&p(N,Z(o)[0]))},"\u67E5\u770B\u5168\u90E8")]))]))}};function wo(e,t){let n="/api/community?topic="+encodeURIComponent(e),s="";try{let o="journal.reader.v1";if(s=localStorage.getItem(o)||"",!/^[a-f0-9]{64}$/.test(s)){let l=crypto.getRandomValues(new Uint8Array(32));s=Array.from(l,i=>i.toString(16).padStart(2,"0")).join(""),localStorage.setItem(o,s)}}catch{s=""}async function r(o,l){let i={};s&&(i["X-Reader"]=s),o&&(i["Content-Type"]="application/json");let a,f;try{a=await fetch(n+(l?"&before="+l:""),{method:o?"POST":"GET",headers:i,body:JSON.stringify(o),credentials:"omit",signal:!o&&AbortSignal.any?AbortSignal.any([t,AbortSignal.timeout(1e4)]):AbortSignal.timeout(1e4),cache:"no-store"}),f=await a.json()}catch{throw Error("\u4E92\u52A8\u670D\u52A1\u6682\u4E0D\u53EF\u7528\uFF0C\u9605\u8BFB\u4E0D\u53D7\u5F71\u54CD\u3002")}if(!a.ok)throw Error(f.error||"\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002");return f}return{id:s,api:r}}var Kl=["data-existing","aria-pressed","disabled","title"],Wl={key:0},ql=["disabled"],zl={role:"status"},Yl={id:"responses-list"},Gl={style:{"white-space":"pre-wrap"}},Jl={key:0,style:{"white-space":"pre-wrap"}},Xl=["disabled"],To={__name:"Discussion",setup(e){let t=document.querySelector("#responses"),n=document.querySelector("#reaction"),s=new AbortController,{id:r,api:o}=wo(t.dataset.topic,s.signal),l=ne([]),i=ne([]),a=ne(!1),f=ne(!1),p=ne(!1),d=ne(""),_=ne(""),N=ne(!1),A=ne(!1),x=ne("\u6B63\u5728\u8FDE\u63A5\u4E92\u52A8\u670D\u52A1\u2026"),I=ne(!1),U=ne(Number(n?.dataset.existing||0));function k(D){I.value=!!D.liked,U.value=Number(D.count||0)+Number(n?.dataset.existing||0)}async function z(){if(!p.value){p.value=!0;try{let D=await o(void 0,l.value.at(-1)?.id);if(!Array.isArray(D.items))throw Error("\u4E92\u52A8\u670D\u52A1\u6682\u4E0D\u53EF\u7528\u3002");f.value||(k(D),i.value=D.alerts||[]),l.value.push(...D.items),f.value=!0,a.value=!!D.more,x.value=""}catch(D){x.value=D.message}finally{p.value=!1}}}async function ze(){if(!N.value){N.value=!0;try{await o({action:"message",nickname:d.value,text:_.value}),_.value="",x.value="\u5DF2\u7ECF\u6536\u5230\uFF0C\u535A\u4E3B\u5BA1\u6838\u540E\u4F1A\u516C\u5F00\u663E\u793A\u3002"}catch(D){x.value=D.message}finally{N.value=!1}}}async function ee(){if(!(A.value||!f.value||!r)){A.value=!0;try{k(await o({action:"like",liked:!I.value}))}catch(D){x.value=D.message}finally{A.value=!1}}}async function Te(){try{await o({action:"seen",through:i.value[0].id}),i.value=[]}catch(D){x.value=D.message}}return t.replaceChildren(),n&&n.remove(),en(z),tn(()=>s.abort()),(D,K)=>(F(),G(Q,null,[Z(n)?(F(),Pe(at,{key:0,to:"#interaction"},[C("button",{id:"reaction",class:"btn",type:"button","data-existing":Z(n).dataset.existing,"aria-pressed":I.value,disabled:!Z(r)||!f.value||A.value,title:Z(r)?"":"\u5141\u8BB8\u672C\u7AD9\u4F7F\u7528\u672C\u5730\u5B58\u50A8\u540E\u5373\u53EF\u70B9\u8D5E\u3002",onClick:ee},j(I.value?"\u2665 \u5DF2\u8D5E":"\u2661 \u70B9\u8D5E")+" \xB7 "+j(U.value),9,Kl)])):pe("v-if",!0),(F(),Pe(at,{to:"#responses"},[i.value.length?(F(),G("aside",Wl,[K[2]||(K[2]=C("strong",null,"\u535A\u4E3B\u56DE\u590D\u4E86\u4F60",-1)),(F(!0),G(Q,null,We(i.value,P=>(F(),G("blockquote",{key:P.id},j(P.reply),1))),128)),C("button",{class:"btn",onClick:Te},"\u6807\u4E3A\u5DF2\u8BFB")])):pe("v-if",!0),St(C("form",{id:"respond",onSubmit:No(ze,["prevent"])},[St(C("input",{name:"nickname","onUpdate:modelValue":K[0]||(K[0]=P=>d.value=P),maxlength:"32","aria-label":"\u6635\u79F0",placeholder:"\u4F60\u7684\u6635\u79F0",required:""},null,512),[[rn,d.value]]),St(C("textarea",{name:"text","onUpdate:modelValue":K[1]||(K[1]=P=>_.value=P),maxlength:"1500",rows:"4","aria-label":"\u5185\u5BB9",placeholder:"\u5199\u4E0B\u4F60\u7684\u60F3\u6CD5\u2026\u2026",required:""},null,512),[[rn,_.value]]),C("button",{class:"btn",disabled:N.value},"\u63D0\u4EA4"+j(Z(n)?"\u8BC4\u8BBA":"\u7559\u8A00"),9,ql),K[3]||(K[3]=C("small",null,"\u5BA1\u6838\u540E\u516C\u5F00\u6635\u79F0\u548C\u5185\u5BB9\u3002\u672C\u7AD9\u7528\u968F\u673A\u6D4F\u89C8\u5668\u6807\u8BC6\u8BB0\u5F55\u4E92\u52A8\uFF0C\u5728\u672C\u9875\u63D0\u9192\u4F60\u67E5\u770B\u56DE\u590D\u3002\u8BF7\u52FF\u586B\u5199\u79C1\u4EBA\u4FE1\u606F\u3002",-1))],544),[[vo,f.value]]),C("p",zl,j(x.value),1),C("div",Yl,[(F(!0),G(Q,null,We(l.value,P=>(F(),G("div",{class:"comment",key:P.id},[C("b",null,j(P.nickname),1),C("time",null,j(new Date(P.created*1e3).toLocaleDateString("zh-CN")),1),C("p",Gl,j(P.body),1),P.reply?(F(),G("blockquote",Jl,[C("strong",null,j(Z(t).dataset.author)+" \xB7 \u535A\u4E3B\u56DE\u590D\u3000",1),we(j(P.reply),1)])):pe("v-if",!0)]))),128))]),a.value||!f.value&&!p.value?(F(),G("button",{key:1,type:"button",id:"load-more",disabled:p.value,onClick:z},j(f.value?"\u67E5\u770B\u66F4\u591A":"\u91CD\u65B0\u8FDE\u63A5"),9,Xl)):pe("v-if",!0)]))],64))}};var Zl={class:"wrap bar"},Ql={class:"brand",href:"/"},ec={class:"brand-word"},tc=["href","aria-current"],nc={class:"tools"},sc=["aria-pressed"],rc={viewBox:"0 0 24 24"},oc=["d"],ic={action:"/#articles"},So={__name:"App",props:["name","primary","home","discussion"],setup(e){let t=location.pathname,n=ne(document.documentElement.dataset.theme==="dark"),s=ne(new URLSearchParams(location.search).get("q")||""),r=document.querySelector("#find");r.replaceChildren();function o(){let l=n.value;n.value=!l,document.documentElement.dataset.theme=n.value?"dark":"light";try{localStorage.theme=document.documentElement.dataset.theme}catch{}window.themeChanged?.(l)}return(l,i)=>(F(),G(Q,null,[C("div",Zl,[C("a",Ql,[i[3]||(i[3]=C("svg",{viewBox:"0 0 42 42",fill:"none","aria-hidden":"true"},[C("circle",{cx:"21",cy:"21",r:"16",stroke:"currentColor","stroke-width":"2.2"}),C("circle",{cx:"21",cy:"21",r:"5.5",fill:"var(--lime)",stroke:"currentColor","stroke-width":"1.6"}),C("path",{d:"M21 1v7M21 34v7M1 21h7M34 21h7",stroke:"currentColor","stroke-width":"2"})],-1)),C("span",ec,j(e.name),1),i[4]||(i[4]=C("em",{class:"brand-tag","aria-hidden":"true"},"LOG.07",-1))]),C("nav",null,[(F(!0),G(Q,null,We(e.primary,a=>(F(),G("a",{key:a.href,href:a.href,"aria-current":Z(t)===a.href||a.href==="/lab/"&&Z(t).startsWith("/lab/")||a.href==="/read/moment/"&&Z(t)==="/read/chatter/"?"page":null},j(a.text),9,tc))),128))]),C("div",nc,[C("button",{type:"button",id:"search","aria-label":"\u641C\u7D22\u6587\u7AE0",title:"\u641C\u7D22\u6587\u7AE0",onClick:i[0]||(i[0]=a=>Z(r).showModal())},[...i[5]||(i[5]=[C("svg",{viewBox:"0 0 24 24"},[C("circle",{cx:"10",cy:"10",r:"7"}),C("path",{d:"m15 15 6 6"})],-1)])]),C("button",{type:"button",id:"theme","aria-label":"\u5207\u6362\u663C\u591C\u4E3B\u9898",title:"\u5207\u6362\u663C\u591C\u4E3B\u9898","aria-pressed":n.value,onClick:o},[(F(),G("svg",rc,[C("path",{d:n.value?"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2":"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z"},null,8,oc)]))],8,sc)])]),(F(),Pe(at,{to:"#find"},[C("form",ic,[C("label",null,[i[6]||(i[6]=we("\u641C\u7D22\u6587\u7AE0",-1)),St(C("input",{"onUpdate:modelValue":i[1]||(i[1]=a=>s.value=a),name:"q",type:"search",placeholder:"\u6807\u9898\u3001\u6B63\u6587\u6216\u6807\u7B7E\u2026",required:"",autofocus:""},null,512),[[rn,s.value]])]),i[7]||(i[7]=C("button",{class:"btn"},"\u641C\u7D22",-1)),i[8]||(i[8]=we()),C("button",{type:"button",onClick:i[2]||(i[2]=a=>Z(r).close())},"\u53D6\u6D88")])])),e.home?(F(),Pe(Oo,{key:0})):pe("v-if",!0),e.discussion?(F(),Pe(To,{key:1})):pe("v-if",!0)],64))}};var Rs;function Co(){let e=document.querySelector("header"),t=s=>Array.from(e.querySelectorAll(s),r=>({href:r.getAttribute("href"),text:r.textContent})),n={name:e.querySelector(".brand-word").textContent,primary:t("nav > a"),home:!!document.querySelector("#articles .filters"),discussion:!!document.querySelector("#responses")};Rs=bo(So,n),Rs.mount(e),window.remountBlog()}window.mountPublicPage=Co;window.unmountPublicPage=()=>{Rs.unmount(),window.disposeBlog()};Co();})();

;
(()=>{
'use strict';
if(window.blogNavigationReady||!window.mountPublicPage||!document.currentScript.hasAttribute('data-online'))return;
window.blogNavigationReady=true;
const $=selector=>document.querySelector(selector);
const publicPath=/^\/(?:$|article\/\d+\/|messages\/|explore\/[\w-]+\/|read\/[\w-]+\/|lab\/(?:[\w-]+\/)?)$/;
// Only the homepage category tabs manage their own query-string history.
const pageKey=url=>url.pathname==='/'&&!/[?&](q|tag|date)=[^&]+/.test(url.search)?'/':url.pathname+url.search;
let pending,loaded=pageKey(location);
const homeSelector='link[href="/static/home.css"]';
let loadingHome;
function ensureHomeStyle(){
  const existing=$(homeSelector);
  if(existing?.sheet)return Promise.resolve(existing);
  if(loadingHome)return loadingHome;
  loadingHome=new Promise((resolve,reject)=>{
    const link=existing||document.createElement('link');
    link.onload=()=>resolve(link);
    link.onerror=()=>{link.remove();reject(Error('home stylesheet'))};
    if(!existing){
      link.rel='stylesheet';
      link.media='not all';
      link.href='/static/home.css';
      document.head.append(link);
    }
  }).finally(()=>{loadingHome=null});
  return loadingHome;
}
// Only reuse plain URLs briefly. Searches and filtered archives always fetch separately.
const indexes=new Map();
if(window.blogInitialIndex){
  const {path,html}=window.blogInitialIndex;
  delete window.blogInitialIndex;
  indexes.set(path,Promise.resolve(html));
  for(const key of indexes.keys())setTimeout(()=>indexes.delete(key),60000);
}
async function fetchPage(url,signal){
  const r=await fetch(url,{signal,headers:{'X-Page-Fragment':'1'},redirect:'error',priority:'high'});
  if(!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))throw Error('page');
  return r.text();
}
// The static exporter inserts the small shared menu here, with no extra round trip.
const menuBundle={"chunks":["<!doctype html>\n","<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n","<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n","<title>留言板 · DDDF152</title>\n","<meta name=\"description\" content=\"DF_ARCHIVE · 个人文学、阅读与思考档案馆\">\n","<meta property=\"og:site_name\" content=\"DDDF152\">\n","<meta property=\"og:type\" content=\"website\">\n","<meta property=\"og:title\" content=\"DF_ARCHIVE · DDDF152\">\n","<meta property=\"og:description\" content=\"DF_ARCHIVE · 个人文学、阅读与思考档案馆\">\n","<meta property=\"og:image\" content=\"/static/icon-512.png\">\n","<meta name=\"twitter:card\" content=\"summary\">\n","<link rel=\"alternate\" type=\"application/rss+xml\" title=\"DDDF152 RSS\" href=\"/rss.xml\">\n","<script>try{var r=document.documentElement;r.dataset.theme=localStorage.theme||'light';var v=JSON.parse(sessionStorage.getItem('journal.vt')||'null');if(v&&Date.now()-v.t<8000&&v.href===location.href){r.dataset.vtEntry=''}sessionStorage.removeItem('journal.vt')}catch{}</script>\n","<link rel=\"preconnect\" href=\"https://fontsapi.zeoseven.com\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-700-normal.woff2\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-400-normal.woff2\" crossorigin>\n","<link rel=\"stylesheet\" href=\"https://fontsapi.zeoseven.com/389/bold/result.css\">\n","<link rel=\"stylesheet\" href=\"https://fontsapi.zeoseven.com/389/main/result.css\">\n","<link rel=\"stylesheet\" href=\"/static/site.css?v=feat2\">\n","<script defer src=\"/static/site.js?v=feat2\"></script><link rel=\"stylesheet\" href=\"/static/explore.css?v=writing1\">\n","<link rel=\"icon\" href=\"/favicon.ico?v=2\" sizes=\"any\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/static/favicon-32.png?v=2\"><link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"/static/favicon-192.png?v=2\"><link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/static/apple-touch-icon.png?v=2\">\n","\n","<script defer src=\"/static/explore.js?v=nav8a\"></script>\n","<link rel=\"stylesheet\" href=\"/static/motion.css?v=vt7\">\n","<script defer src=\"/static/motion.js?v=vt7\"></script>\n","<script defer src=\"/static/published.js?v=nav8a\"></script>\n","<script defer src=\"/static/blog.js?v=nav8a\"></script>\n","<script defer src=\"/static/navigation.js?v=nav8a\" data-online></script></head>\n","<body>\n","<header><div class=\"wrap bar\">\n","<a class=\"brand\" href=\"/\">\n","<svg viewBox=\"0 0 42 42\" fill=\"none\" aria-hidden=\"true\">\n","<ellipse cx=\"21\" cy=\"21\" rx=\"18\" ry=\"8.5\" transform=\"rotate(-24 21 21)\" stroke=\"currentColor\" stroke-width=\"1.35\" opacity=\".72\"/>\n","<ellipse cx=\"21\" cy=\"21\" rx=\"14.5\" ry=\"6.5\" transform=\"rotate(28 21 21)\" stroke=\"currentColor\" stroke-width=\"1.15\" opacity=\".45\"/>\n","<path d=\"M11.5 13h6.8c4.2 0 6.7 2.9 6.7 8s-2.5 8-6.7 8h-6.8V13Zm3.2 2.9v10.2h3.3c2.4 0 3.7-1.7 3.7-5.1s-1.3-5.1-3.7-5.1h-3.3Zm11.5-2.9h9.2v2.9h-6v3.9h5.1v2.8h-5.1V29h-3.2V13Z\" fill=\"currentColor\"/>\n","<circle cx=\"15.5\" cy=\"11.2\" r=\"2.6\" fill=\"var(--lime)\" stroke=\"currentColor\" stroke-width=\"1\"/>\n","<circle cx=\"33.5\" cy=\"25.5\" r=\"1.9\" fill=\"currentColor\"/>\n","</svg>\n","<span class=\"brand-word\">DDDF152</span>\n","<em class=\"brand-tag\" aria-hidden=\"true\">DF // 152</em>\n","</a>\n","<nav><a href=\"/\" >首页</a>\n","<a href=\"/read/moment/\">动态</a><a href=\"/read/daily/\">每日选刊</a>\n","<a href=\"/explore/photowall/\">照片墙</a><a href=\"/explore/projects/\">项目</a><a href=\"/explore/friends/\">友链</a><a href=\"/lab/\">灵境</a><a href=\"/messages/\">留言</a>\n","</nav>\n","<div class=\"tools\"><button type=\"button\" id=\"cmd-open\" class=\"cmd-trigger\" aria-label=\"打开终端命令面板 (Ctrl+K)\" title=\"命令面板 (Ctrl+K)\"><span>⌘K</span></button><button type=\"button\" id=\"search\" aria-label=\"搜索文章\" title=\"搜索文章\"><svg viewBox=\"0 0 24 24\"><circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"m15 15 6 6\"/></svg></button>\n","<button type=\"button\" id=\"theme\" aria-label=\"切换昼夜主题\" title=\"切换昼夜主题\"><svg viewBox=\"0 0 24 24\"><path d=\"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z\"/></svg></button></div>\n","</div></header>\n","<dialog id=\"find\"><form action=\"/#articles\"><label>搜索文章<input name=\"q\" type=\"search\" placeholder=\"标题、正文或标签…\" value=\"\" required autofocus></label>\n","<button class=\"btn\">搜索</button> <button type=\"button\" onclick=\"this.closest('dialog').close()\">取消</button></form></dialog>\n","<main>\n","<section class=\"wrap subpage channel ch-board\"><div class=\"channel-title\">\n","<div class=\"section-code\">08　/　GUESTBOOK</div><h1>留言板</h1><p>如果你愿意，留几句话给我。</p>\n","<svg class=\"channel-art\" viewBox=\"0 0 280 175\" aria-hidden=\"true\" stroke=\"currentColor\" fill=\"none\"><g transform=\"rotate(-9 140 85)\"><path d=\"M40 29H231V150H40Z\" fill=\"#ebf2ff\"/><path d=\"M40 150L136 63L231 150\" fill=\"#b3ceff\" stroke=\"#22469e\"/><path d=\"M40 29L136 110L231 29Z\" fill=\"#fff\" stroke=\"#22469e\"/><circle cx=\"136\" cy=\"101\" r=\"14\" fill=\"#ccff00\" stroke=\"#22469e\"/></g><path d=\"M175 33Q196 14 219 26T266 22M175 41Q196 22 219 34T266 30M175 49Q196 30 219 42T266 38\"/></svg>\n","</div><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"board\" data-author=\"DDDF152\">\n","<form id=\"respond\" hidden>\n","<input name=\"nickname\" maxlength=\"32\" aria-label=\"昵称\" placeholder=\"你的昵称\" required>\n","<textarea name=\"text\" maxlength=\"1500\" rows=\"4\" aria-label=\"内容\" placeholder=\"写下你的想法……\" required></textarea>\n","<button class=\"btn\">提交留言</button>\n","<small>审核后公开昵称和内容。本站用随机浏览器标识记录互动，在本页提醒你查看回复。请勿填写私人信息。</small></form>\n","<p role=\"status\">正在连接互动服务…</p><div id=\"responses-list\"></div>\n","<button type=\"button\" id=\"load-more\" hidden>查看更多</button></div>\n","</section>\n","</section></main>\n","<script id=\"backgrounds\" type=\"application/json\">{\"day\": [], \"night\": []}</script><script id=\"announcements\" type=\"application/json\">[]</script><script id=\"pet-lines\" type=\"application/json\">[\"\\u613f\\u4f60\\u4eca\\u5929\\u8bfb\\u5230\\u559c\\u6b22\\u7684\\u53e5\\u5b50\\u3002\", \"\\u7d2f\\u4e86\\u5c31\\u671b\\u4e00\\u671b\\u7a97\\u5916\\u5427\\u3002\"]</script>\n","<dialog id=\"lightbox\"><form method=\"dialog\"><button>关闭</button></form><img alt=\"\"><div class=\"actions\"><button data-photo-step=\"-1\">上一张</button><span></span><button data-photo-step=\"1\">下一张</button></div></dialog>\n","<dialog id=\"cmd-palette\" class=\"cmd-dialog\" aria-label=\"终端命令面板\">\n","<div class=\"cmd-head\"><span class=\"cmd-badge\">CMD // 152</span><input id=\"cmd-input\" type=\"search\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"搜索文章或输入指令（如：灵境、暗黑、随机、RSS）…\"><kbd>ESC</kbd></div>\n","<ul id=\"cmd-list\" class=\"cmd-list\" role=\"listbox\"></ul>\n","<div class=\"cmd-foot\"><span>↑↓ 选择</span><span>↵ 执行</span><span>⌘K / Ctrl+K 呼出</span></div>\n","</dialog>\n","<footer class=\"wrap gr-footer\">\n","<div class=\"foot-left\">\n","<svg class=\"globe-mark\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"18\" r=\"15\" stroke=\"currentColor\" stroke-width=\"1.3\"/><ellipse cx=\"18\" cy=\"18\" rx=\"7.5\" ry=\"15\" stroke=\"currentColor\" stroke-width=\"1.1\"/><path d=\"M3 18h30M5.5 10.5h25M5.5 25.5h25M18 3v30\" stroke=\"currentColor\" stroke-width=\"1\"/></svg>\n","<span class=\"px-meta\">© 2026 DDDF152 // THOUGHT ARCHIVE</span>\n","</div>\n","<div class=\"foot-right\">\n","<a class=\"foot-rss\" href=\"/rss.xml\" target=\"_blank\" rel=\"noopener\" title=\"RSS 2.0 订阅\">RSS ↗</a>\n","<span class=\"foot-code\" aria-hidden=\"true\">DF // 152</span>\n","<button type=\"button\" class=\"foot-top\" onclick=\"scrollTo({top:0,behavior:'smooth'})\">TOP ↑</button>\n","</footer>\n","</body></html>\n"],"paths":{"/messages/":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,21,22,23,24,21,21,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,21,50,51,21,52,53,21,54,55,56,57,58,59,60,61,62,21,21,63,64,65,66,21,67,68,69,70,71,21,72,73,74,75,21,21,76,77,78,79,21,80,76,81,82]}};
const pages={};
function unpackMenu(data){
  if(!data?.paths)return;
  for(const [path,ids] of Object.entries(data.paths)){
    pages[path]=ids.map(i=>data.chunks[i]).join('');
  }
}
if(menuBundle)unpackMenu(menuBundle);
else fetch('/static/nav-pages.json?v=perf2',{priority:'low'}).then(r=>r.json()).then(unpackMenu).catch(()=>{});
function cancelVisit(){
  pending?.abort();
  pending=null;
  document.documentElement.classList.remove('page-pending');
}
async function visit(target,back=false,origin=null){
  if(!back&&pending?.href===target.href)return;
  pending?.abort();
  const task=pending=new AbortController();
  task.href=target.href;
  let committed=false;
  const progress=setTimeout(()=>{
    if(pending===task&&!committed)document.documentElement.classList.add('page-pending');
  },250);
  const fallback=()=>{
    if(pending!==task||committed)return;
    task.abort();
    pending=null;
    document.documentElement.classList.remove('page-pending');
    if(!back)window.blogTransition?.rememberDestination?.(target.href);
    if(back||location.href===target.href)location.reload();
    else location.assign(target.href);
  };
  const timer=setTimeout(fallback,8000);
  try{
    let html=pages[target.pathname];
    if(!target.search&&indexes.has(target.pathname))html=await indexes.get(target.pathname);
    if(task.signal.aborted)return;
    if(!html)html=await fetchPage(target,task.signal);
    const next=new DOMParser().parseFromString(html,'text/html');
    if(task.signal.aborted)return;
    if(!next.querySelector('main')||!next.querySelector('script[data-online]'))throw Error('layout');
    const needsHome=!!next.querySelector(homeSelector);
    const homeSheet=needsHome?await ensureHomeStyle():$(homeSelector);
    if(task.signal.aborted)return;
    const commit=()=>{
      if(task.signal.aborted||committed)return false;
      clearTimeout(timer);
      clearTimeout(progress);
      document.documentElement.classList.remove('page-pending');
      if(!back){
        history.replaceState({...history.state,scroll:scrollY},'');
        history.pushState({blogPage:true},'',target);
      }
      committed=true;
      loaded=pageKey(target);
      if(homeSheet)homeSheet.media=needsHome?'all':'not all';
      $('#search-index')?.remove();
      const index=next.querySelector('#search-index');if(index)document.head.append(index);
      document.title=next.title;
      window.unmountPublicPage();
      document.body.className=next.body.className;
      document.body.replaceChildren(...next.body.childNodes);
      window.mountPublicPage();
      loaded=pageKey(location);
      const anchor=document.getElementById(target.hash.slice(1));
      if(anchor)anchor.scrollIntoView();else scrollTo({top:back?history.state?.scroll||0:0,behavior:'instant'});
      return true;
    };
    if(window.blogTransition?.swap)await window.blogTransition.swap(commit,origin,back,task.signal);
    else commit();

  }catch(e){
    if(!task.signal.aborted){
      if(committed)console.error('Page mount failed',e);
      else fallback();
    }
  }
  finally{
    clearTimeout(progress);
    clearTimeout(timer);
    if(pending===task){pending=null;document.documentElement.classList.remove('page-pending')}
  }
}
document.addEventListener('submit',e=>{
  if(!e.target.matches('#find form'))return;
  e.preventDefault();
  const url=new URL('/#articles',location.origin);
  const q=e.target.elements.q.value.trim();
  if(q)url.searchParams.set('q',q);
  $('#find').close();
  visit(url);
});
window.blogRandom=async()=>{
  let path='/#articles';
  try{const r=await fetch('/api/articles'),items=(await r.json()).items;
    if(items.length)path='/article/'+items[Math.floor(Math.random()*items.length)].id+'/';
  }catch{}
  visit(new URL(path,location.origin));
};
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');
  if(!a||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href);
  if(u.origin!==location.origin)return;
  if(pending?.href===u.href||e.detail>1&&publicPath.test(u.pathname)&&!u.hash){
    e.preventDefault();
    return;
  }
  // Handle current-page links before checking the menu cache (also on direct visits).
  if(!publicPath.test(u.pathname)){cancelVisit();return}
  if(u.pathname===location.pathname&&u.search===location.search){
    cancelVisit();
    if(u.hash)return;
    e.preventDefault();
    if(location.hash)history.replaceState(history.state,'',u);
    if(scrollY)scrollTo({top:0,behavior:'smooth'});
    return;
  }
  // Cards, counters, menus and article links all use the same single commit.
  // A cache miss changes only where HTML comes from, never the transition.
  e.preventDefault();
  const origin={x:e.clientX,y:e.clientY};
  visit(u,false,origin);
});
addEventListener('pagehide',cancelVisit);
addEventListener('popstate',()=>{
  cancelVisit();
  // Hash changes and homepage category history belong to the current document.
  if(pageKey(location)===loaded||!publicPath.test(location.pathname))return;
  visit(new URL(location.href),true);
});
})();

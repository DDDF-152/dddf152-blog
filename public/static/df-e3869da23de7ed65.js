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
      if(signal.aborted||settings!==request)return;
      if(!site.version){window.dispatchEvent(new CustomEvent('df-profile',{detail:site}));return}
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
      window.dispatchEvent(new CustomEvent('df-profile',{detail:site}));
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
      {title: '日记星图', meta: 'NAV // 10', search: '日记 星图 diary', run: () => go('/explore/diary/')},
      {title: '音乐推荐', meta: 'NAV // 09', search: '音乐 推荐 歌曲 播放 music listening', run: () => go('/explore/listening/')},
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
      if(matchMedia('(pointer:coarse)').matches||navigator.connection?.saveData){
        if(commit())fade=document.querySelector('main')?.animate?.([{opacity:.42},{opacity:1}],{duration:190,easing:'ease-out'});
        return;
      }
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
    if (!container || matchMedia('(pointer:coarse)').matches) return;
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

;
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

;
(()=>{/**
* @vue/shared v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function wt(e){let t=Object.create(null);for(let n of e.split(","))t[n]=1;return n=>n in t}var Q={},tt=[],ft=()=>{},zn=()=>!1,Ot=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),Tt=e=>e.startsWith("onUpdate:"),ae=Object.assign,Yn=(e,t)=>{let n=e.indexOf(t);n>-1&&e.splice(n,1)},Mo=Object.prototype.hasOwnProperty,B=(e,t)=>Mo.call(e,t),I=Array.isArray,Ke=e=>St(e)==="[object Map]",et=e=>St(e)==="[object Set]",Ws=e=>St(e)==="[object Date]";var Y=e=>typeof e=="function",se=e=>typeof e=="string",ve=e=>typeof e=="symbol",G=e=>e!==null&&typeof e=="object",Gn=e=>(G(e)||Y(e))&&Y(e.then)&&Y(e.catch),Js=Object.prototype.toString,St=e=>Js.call(e),Jn=e=>St(e).slice(8,-1),hn=e=>St(e)==="[object Object]",mn=e=>se(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,Ct=wt(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted");var Io=1e4,gn=e=>{let t=Object.create(null),n=0;return(s=>{let r=t[s];return r!==void 0?r:(++n>Io&&(t=Object.create(null),n=1),t[s]=e(s))})},$o=/-\w/g,de=gn(e=>e.replace($o,t=>t.slice(1).toUpperCase())),Lo=/\B([A-Z])/g,We=gn(e=>e.replace(Lo,"-$1").toLowerCase()),Ft=gn(e=>e.charAt(0).toUpperCase()+e.slice(1)),Ut=gn(e=>e?`on${Ft(e)}`:""),Re=(e,t)=>!Object.is(e,t),xt=(e,...t)=>{for(let n=0;n<e.length;n++)e[n](...t)},_n=(e,t,n,s=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:s,value:n})},Ht=e=>{let t=parseFloat(e);return isNaN(t)?e:t};var qs,Bt=()=>qs||(qs=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function jt(e){if(I(e)){let t={};for(let n=0;n<e.length;n++){let s=e[n],r=se(s)?Bo(s):jt(s);if(r)for(let o in r)t[o]=r[o]}return t}else if(se(e)||G(e))return e}var Fo=/;(?![^(]*\))/g,Uo=/:([^]+)/,Ho=/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;function Bo(e){let t={};return e.replace(Ho,n=>n.startsWith("/*")?"":n).split(Fo).forEach(n=>{if(n){let s=n.split(Uo);s.length>1&&(t[s[0].trim()]=s[1].trim())}}),t}function nt(e){let t="";if(se(e))t=e;else if(I(e))for(let n=0;n<e.length;n++){let s=nt(e[n]);s&&(t+=s+" ")}else if(G(e))for(let n in e)e[n]&&(t+=n+" ");return t.trim()}var Xs="itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly",Zs=wt(Xs),jo=wt(Xs+",async,autofocus,autoplay,controls,default,defer,disabled,inert,loop,open,required,reversed,scoped,seamless,checked,muted,multiple,selected,webkitdirectory");function yn(e){return!!e||e===""}function Ko(e,t,n){if(e.length!==t.length)return!1;let s=!0;for(let r=0;s&&r<e.length;r++)s=st(e[r],t[r],n);return s}function zs(e,t,n){if(e.size!==t.size)return!1;let s=Array.from(t),r=new Uint8Array(s.length);for(let o of e){let i=-1;for(let l=0;l<s.length;l++)if(!r[l]&&st(o,s[l],n)){i=l;break}if(i<0)return!1;r[i]=1}return!0}function Wo(e,t,n){let s=Ke(e),r=Ke(t);if(s||r||(s=et(e),r=et(t),s||r))return s&&r?zs(e,t,n):!1;let o=Object.keys(e).length,i=Object.keys(t).length;if(o!==i)return!1;for(let l in e){let a=B(e,l),f=B(t,l);if(a&&!f||!a&&f||!st(e[l],t[l],n))return!1}return Gs(e)===Gs(t)}function Ys(e,t,n,s){n||(n=[new Map,new Map]);let[r,o]=n;if(r.has(e)||o.has(t))return r.get(e)===t&&o.get(t)===e;r.set(e,t),o.set(t,e);let i=s(e,t,n);return r.delete(e),o.delete(t),i}function st(e,t,n){if(e===t)return!0;let s=Ws(e),r=Ws(t);return s||r?s&&r?e.getTime()===t.getTime():!1:(s=ve(e),r=ve(t),s||r?e===t:(s=I(e),r=I(t),s||r?s&&r?Ys(e,t,n,Ko):!1:(s=G(e),r=G(t),s||r?!s||!r?!1:Ys(e,t,n,Wo):String(e)===String(t))))}function Xn(e,t){return e.findIndex(n=>st(n,t))}function Gs(e){return Object.getPrototypeOf(e)===null&&e[Symbol.toPrimitive]==null&&typeof e.toString!="function"&&typeof e.valueOf!="function"?St(e):String(e)}var Qs=e=>!!(e&&e.__v_isRef===!0),$=e=>se(e)?e:e==null?"":I(e)||G(e)&&(e.toString===Js||!Y(e.toString))?Qs(e)?$(e.value):JSON.stringify(e,er,2):String(e),er=(e,t)=>Qs(t)?er(e,t.value):Ke(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((n,[s,r],o)=>(n[qn(s,o)+" =>"]=r,n),{})}:et(t)?{[`Set(${t.size})`]:[...t.values()].map(n=>qn(n))}:ve(t)?qn(t):G(t)&&!I(t)&&!hn(t)?String(t):t,qn=(e,t="")=>{var n;return ve(e)?`Symbol(${(n=e.description)!=null?n:t})`:e};/**
* @vue/reactivity v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/var ue,zt=class{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this._warnOnRun=!0,this.__v_skip=!0,!t&&ue&&(ue.active?(this.parent=ue,this.index=(ue.scopes||(ue.scopes=[])).push(this)-1):(this._active=!1,this._warnOnRun=!1))}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,n;if(this.scopes){let s=this.scopes.slice();for(t=0,n=s.length;t<n;t++)s[t].pause()}for(t=0,n=this.effects.length;t<n;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,n;if(this.scopes){let r=this.scopes.slice();for(t=0,n=r.length;t<n;t++)r[t].resume()}let s=this.effects.slice();for(t=0,n=s.length;t<n;t++)s[t].resume()}}run(t){if(this._active){let n=ue;try{return ue=this,t()}finally{ue=n}}}on(){++this._on===1&&(this.prevScope=ue,ue=this)}off(){if(this._on>0&&--this._on===0){if(ue===this)ue=this.prevScope;else{let t=ue;for(;t;){if(t.prevScope===this){t.prevScope=this.prevScope;break}t=t.prevScope}}this.prevScope=void 0}}stop(t){if(this._active){this._active=!1;let n,s;for(n=0,s=this.effects.length;n<s;n++)this.effects[n].stop();for(this.effects.length=0,n=0,s=this.cleanups.length;n<s;n++)this.cleanups[n]();if(this.cleanups.length=0,this.scopes){let r=this.scopes.slice();for(n=0,s=r.length;n<s;n++)r[n].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){let r=this.parent.scopes.pop();r&&r!==this&&(this.parent.scopes[this.index]=r,r.index=this.index)}this.parent=void 0}}};var J;var Zn=new WeakSet,Yt=class{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,ue&&(ue.active?ue.effects.push(this):this.flags&=-2)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,Zn.has(this)&&(Zn.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||or(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,tr(this),ir(this);let t=J,n=Ce;J=this,Ce=!0;try{return this.fn()}finally{lr(this),J=t,Ce=n,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)fs(t);this.deps=this.depsTail=void 0,tr(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?Zn.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){ts(this)&&this.run()}get dirty(){return ts(this)}},rr=0,Wt,qt;function or(e,t=!1){if(e.flags|=8,t){e.next=qt,qt=e;return}e.next=Wt,Wt=e}function as(){rr++}function us(){if(--rr>0)return;if(qt){let t=qt;for(qt=void 0;t;){let n=t.next;t.next=void 0,t.flags&=-9,t=n}}let e;for(;Wt;){let t=Wt;for(Wt=void 0;t;){let n=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(s){e||(e=s)}t=n}}if(e)throw e}function ir(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function lr(e){let t,n=e.depsTail,s=n;for(;s;){let r=s.prevDep;s.version===-1?(s===n&&(n=r),fs(s),qo(s)):t=s,s.dep.activeLink=s.prevActiveLink,s.prevActiveLink=void 0,s=r}e.deps=t,e.depsTail=n}function ts(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(cr(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function cr(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===Gt)||(e.globalVersion=Gt,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!ts(e))))return;e.flags|=2;let t=e.dep,n=J,s=Ce;J=e,Ce=!0;try{ir(e);let r=e.fn(e._value);(t.version===0||Re(r,e._value))&&(e.flags|=128,e._value=r,t.version++)}catch(r){throw t.version++,r}finally{J=n,Ce=s,lr(e),e.flags&=-3}}function fs(e,t=!1){let{dep:n,prevSub:s,nextSub:r}=e;if(s&&(s.nextSub=r,e.prevSub=void 0),r&&(r.prevSub=s,e.nextSub=void 0),n.subs===e&&(n.subs=s,!s&&n.computed)){n.computed.flags&=-5;for(let o=n.computed.deps;o;o=o.nextDep)fs(o,!0)}!t&&!--n.sc&&n.map&&n.map.delete(n.key)}function qo(e){let{prevDep:t,nextDep:n}=e;t&&(t.nextDep=n,e.prevDep=void 0),n&&(n.prevDep=t,e.nextDep=void 0)}var Ce=!0,ar=[];function ot(){ar.push(Ce),Ce=!1}function it(){let e=ar.pop();Ce=e===void 0?!0:e}function tr(e){let{cleanup:t}=e;if(e.cleanup=void 0,t){let n=J;J=void 0;try{t()}finally{J=n}}}var Gt=0,ns=class{constructor(t,n){this.sub=t,this.dep=n,this.version=n.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}},Jt=class{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!J||!Ce||J===this.computed)return;let n=this.activeLink;if(n===void 0||n.sub!==J)n=this.activeLink=new ns(J,this),J.deps?(n.prevDep=J.depsTail,J.depsTail.nextDep=n,J.depsTail=n):J.deps=J.depsTail=n,ur(n);else if(n.version===-1&&(n.version=this.version,n.nextDep)){let s=n.nextDep;s.prevDep=n.prevDep,n.prevDep&&(n.prevDep.nextDep=s),n.prevDep=J.depsTail,n.nextDep=void 0,J.depsTail.nextDep=n,J.depsTail=n,J.deps===n&&(J.deps=s)}return n}trigger(t){this.version++,Gt++,this.notify(t)}notify(t){as();try{for(let n=this.subs;n;n=n.prevSub)n.sub.notify()&&n.sub.dep.notify()}finally{us()}}};function ur(e){if(e.dep.sc++,e.sub.flags&4){let t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let s=t.deps;s;s=s.nextDep)ur(s)}let n=e.dep.subs;n!==e&&(e.prevSub=n,n&&(n.nextSub=e)),e.dep.subs=e}}var ss=new WeakMap,dt=Symbol(""),rs=Symbol(""),Vt=Symbol("");function ce(e,t,n){if(Ce&&J){let s=ss.get(e);s||ss.set(e,s=new Map);let r=s.get(n);r||(s.set(n,r=new Jt),r.map=s,r.key=n),r.track()}}function Pe(e,t,n,s,r,o){let i=ss.get(e);if(!i){Gt++;return}let l=a=>{a&&a.trigger()};if(as(),t==="clear")i.forEach(l);else{let a=I(e),f=a&&mn(n);if(a&&n==="length"){let d=Number(s);i.forEach((h,w)=>{(w==="length"||w===Vt||!ve(w)&&w>=d)&&l(h)})}else switch((n!==void 0||i.has(void 0))&&l(i.get(n)),f&&l(i.get(Vt)),t){case"add":a?f&&l(i.get("length")):(l(i.get(dt)),Ke(e)&&l(i.get(rs)));break;case"delete":a||(l(i.get(dt)),Ke(e)&&l(i.get(rs)));break;case"set":Ke(e)&&l(i.get(dt));break}}us()}function Dt(e){let t=F(e);return t===e||(ce(t,"iterate",Vt),Se(e))?t:Ee(e)?lt(e)?t.map(n=>Ye(me(n))):t.map(Ye):t.map(me)}function Xt(e){return ce(e=F(e),"iterate",Vt),e}var zo=e=>Ye(me(e));function ze(e){return Ee(e)?lt(e)?zo:Ye:me}var Yo={__proto__:null,[Symbol.iterator](){return Qn(this,Symbol.iterator,ze(this))},concat(...e){return Dt(this).concat(...e.map(t=>I(t)?Dt(t):t))},entries(){let e=ze(this);return Qn(this,"entries",t=>(t[1]=e(t[1]),t))},every(e,t){return qe(this,"every",e,t,void 0,arguments)},filter(e,t){return qe(this,"filter",e,t,n=>n.map(ze(this)),arguments)},find(e,t){return qe(this,"find",e,t,n=>ze(this)(n),arguments)},findIndex(e,t){return qe(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return qe(this,"findLast",e,t,n=>ze(this)(n),arguments)},findLastIndex(e,t){return qe(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return qe(this,"forEach",e,t,void 0,arguments)},includes(...e){return es(this,"includes",e)},indexOf(...e){return es(this,"indexOf",e)},join(e){return Dt(this).join(e)},lastIndexOf(...e){return es(this,"lastIndexOf",e)},map(e,t){return qe(this,"map",e,t,void 0,arguments)},pop(){return Kt(this,"pop")},push(...e){return Kt(this,"push",e)},reduce(e,...t){return sr(this,"reduce",e,t)},reduceRight(e,...t){return sr(this,"reduceRight",e,t)},shift(){return Kt(this,"shift")},some(e,t){return qe(this,"some",e,t,void 0,arguments)},splice(...e){return Kt(this,"splice",e)},toReversed(){return Dt(this).toReversed()},toSorted(e){return Dt(this).toSorted(e)},toSpliced(...e){return Dt(this).toSpliced(...e)},unshift(...e){return Kt(this,"unshift",e)},values(){return Qn(this,"values",ze(this))}};function Qn(e,t,n){let s=Xt(e),r=s[t],o=r.call(s);if(s!==e&&!Se(e)){if(o[Symbol.toStringTag]==="Array Iterator"){let i=Object.create(Object.getPrototypeOf(o));return i.next=()=>nr(o.next(),n),r!==fr[t]&&Object.defineProperties(i,{return:{get(){let l=o.return;return typeof l=="function"?l.bind(o):l}},throw:{get(){let l=o.throw;return typeof l=="function"?l.bind(o):l}}}),i}o._next=o.next,o.next=()=>nr(o._next(),n)}return o}function nr(e,t){return e.done||(e.value=t(e.value)),e}var fr=Array.prototype;function qe(e,t,n,s,r,o){let i=Xt(e),l=i!==e&&!Se(e),a=i[t];if(a!==fr[t]){let h=a.apply(e,o);return l?me(h):h}let f=n;if(i!==e)if(l){let h=ze(e);f=function(w,A){return n.call(this,h(w),A,e)}}else n.length>2&&(f=function(h,w){return n.call(this,h,w,e)});let d=a.call(i,f,s);return l&&r?r(d):d}function sr(e,t,n,s){let r=Xt(e),o=r!==e&&!Se(e),i=n,l=!1;if(r!==e)if(o){let f=ze(e);l=s.length===0,i=function(d,h,w){return l&&(l=!1,d=f(d)),n.call(this,d,f(h),w,e)}}else n.length>3&&(i=function(f,d,h){return n.call(this,f,d,h,e)});let a=r[t](i,...s);return l?ze(e)(a):a}function es(e,t,n){let s=F(e);ce(s,"iterate",Vt);let r=s[t](...n);return(r===-1||r===!1)&&Zt(n[0])?(n[0]=F(n[0]),s[t](...n)):r}function Kt(e,t,n=[]){ot(),as();let s=F(e)[t].apply(e,n);return us(),it(),s}var Go=wt("__proto__,__v_isRef,__isVue"),dr=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(ve));function Jo(e){ve(e)||(e=String(e));let t=F(this);return ce(t,"has",e),t.hasOwnProperty(e)}var Nn=class{constructor(t=!1,n=!1){this._isReadonly=t,this._isShallow=n}get(t,n,s){if(n==="__v_skip")return t.__v_skip;let r=this._isReadonly,o=this._isShallow;if(n==="__v_isReactive")return!r;if(n==="__v_isReadonly")return r;if(n==="__v_isShallow")return o;if(n==="__v_raw")return s===(r?o?oi:mr:o?hr:pr).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(s)?t:void 0;let i=I(t);if(!r){let a;if(i&&(a=Yo[n]))return a;if(n==="hasOwnProperty")return Jo}let l=Reflect.get(t,n,fe(t)?t:s);if((ve(n)?dr.has(n):Go(n))||(r||ce(t,"get",n),o))return l;if(fe(l)){let a=i&&mn(n)?l:l.value;return r&&G(a)?wn(a):a}return G(l)?r?wn(l):On(l):l}},bn=class extends Nn{constructor(t=!1){super(!1,t)}set(t,n,s,r){let o=t[n],i=I(t)&&mn(n);if(!this._isShallow){let f=Ee(o);if(!Se(s)&&!Ee(s)&&(o=F(o),s=F(s)),!i&&fe(o)&&!fe(s))return f||(o.value=s),!0}let l=i?Number(n)<t.length:B(t,n),a=Reflect.set(t,n,s,fe(t)?t:r);return t===F(r)&&a&&(l?Re(s,o)&&Pe(t,"set",n,s,o):Pe(t,"add",n,s)),a}deleteProperty(t,n){let s=B(t,n),r=t[n],o=Reflect.deleteProperty(t,n);return o&&s&&Pe(t,"delete",n,void 0,r),o}has(t,n){let s=Reflect.has(t,n);return(!ve(n)||!dr.has(n))&&ce(t,"has",n),s}ownKeys(t){return ce(t,"iterate",I(t)?"length":dt),Reflect.ownKeys(t)}},os=class extends Nn{constructor(t=!1){super(!0,t)}set(t,n){return!0}deleteProperty(t,n){return!0}},Xo=new bn,Zo=new os,Qo=new bn(!0);var is=e=>e,vn=e=>Reflect.getPrototypeOf(e);function ei(e,t,n){return function(...s){let r=this.__v_raw,o=F(r),i=Ke(o),l=e==="entries"||e===Symbol.iterator&&i,a=e==="keys"&&i,f=r[e](...s),d=n?is:t?Ye:me;return!t&&ce(o,"iterate",a?rs:dt),ae(Object.create(f),{next(){let{value:h,done:w}=f.next();return w?{value:h,done:w}:{value:l?[d(h[0]),d(h[1])]:d(h),done:w}}})}}function En(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function ti(e,t){let n={get(r){let o=this.__v_raw,i=F(o),l=F(r);e||(Re(r,l)&&ce(i,"get",r),ce(i,"get",l));let{has:a}=vn(i),f=t?is:e?Ye:me;if(a.call(i,r))return f(o.get(r));if(a.call(i,l))return f(o.get(l));o!==i&&o.get(r)},get size(){let r=this.__v_raw;return!e&&ce(F(r),"iterate",dt),r.size},has(r){let o=this.__v_raw,i=F(o),l=F(r);return e||(Re(r,l)&&ce(i,"has",r),ce(i,"has",l)),r===l?o.has(r):o.has(r)||o.has(l)},forEach(r,o){let i=this,l=i.__v_raw,a=F(l),f=t?is:e?Ye:me;return!e&&ce(a,"iterate",dt),l.forEach((d,h)=>r.call(o,f(d),f(h),i))}};return ae(n,e?{add:En("add"),set:En("set"),delete:En("delete"),clear:En("clear")}:{add(r){let o=F(this),i=vn(o),l=F(r),a=!t&&!Se(r)&&!Ee(r)?l:r;return i.has.call(o,a)||Re(r,a)&&i.has.call(o,r)||Re(l,a)&&i.has.call(o,l)||(o.add(a),Pe(o,"add",a,a)),this},set(r,o){!t&&!Se(o)&&!Ee(o)&&(o=F(o));let i=F(this),{has:l,get:a}=vn(i),f=l.call(i,r);f||(r=F(r),f=l.call(i,r));let d=a.call(i,r);return i.set(r,o),f?Re(o,d)&&Pe(i,"set",r,o,d):Pe(i,"add",r,o),this},delete(r){let o=F(this),{has:i,get:l}=vn(o),a=i.call(o,r);a||(r=F(r),a=i.call(o,r));let f=l?l.call(o,r):void 0,d=o.delete(r);return a&&Pe(o,"delete",r,void 0,f),d},clear(){let r=F(this),o=r.size!==0,i=void 0,l=r.clear();return o&&Pe(r,"clear",void 0,void 0,i),l}}),["keys","values","entries",Symbol.iterator].forEach(r=>{n[r]=ei(r,e,t)}),n}function ds(e,t){let n=ti(e,t);return(s,r,o)=>r==="__v_isReactive"?!e:r==="__v_isReadonly"?e:r==="__v_isShallow"?t:r==="__v_raw"?s:Reflect.get(B(n,r)&&r in s?n:s,r,o)}var ni={get:ds(!1,!1)},si={get:ds(!1,!0)},ri={get:ds(!0,!1)};var pr=new WeakMap,hr=new WeakMap,mr=new WeakMap,oi=new WeakMap;function ii(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function On(e){return Ee(e)?e:hs(e,!1,Xo,ni,pr)}function ps(e){return hs(e,!1,Qo,si,hr)}function wn(e){return hs(e,!0,Zo,ri,mr)}function hs(e,t,n,s,r){if(!G(e)||e.__v_raw&&!(t&&e.__v_isReactive)||e.__v_skip||!Object.isExtensible(e))return e;let o=r.get(e);if(o)return o;let i=ii(Jn(e));if(i===0)return e;let l=new Proxy(e,i===2?s:n);return r.set(e,l),l}function lt(e){return Ee(e)?lt(e.__v_raw):!!(e&&e.__v_isReactive)}function Ee(e){return!!(e&&e.__v_isReadonly)}function Se(e){return!!(e&&e.__v_isShallow)}function Zt(e){return e?!!e.__v_raw:!1}function F(e){let t=e&&e.__v_raw;return t?F(t):e}function ms(e){return!B(e,"__v_skip")&&Object.isExtensible(e)&&_n(e,"__v_skip",!0),e}var me=e=>G(e)?On(e):e,Ye=e=>G(e)?wn(e):e;function fe(e){return e?e.__v_isRef===!0:!1}function X(e){return li(e,!1)}function li(e,t){return fe(e)?e:new ls(e,t)}var ls=class{constructor(t,n){this.dep=new Jt,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=n?t:F(t),this._value=n?t:me(t),this.__v_isShallow=n}get value(){return this.dep.track(),this._value}set value(t){let n=this._rawValue,s=this.__v_isShallow||Se(t)||Ee(t);t=s?t:F(t),Re(t,n)&&(this._rawValue=t,this._value=s?t:me(t),this.dep.trigger())}};function ee(e){return fe(e)?e.value:e}var ci={get:(e,t,n)=>t==="__v_raw"?e:ee(Reflect.get(e,t,n)),set:(e,t,n,s)=>{let r=e[t];return fe(r)&&!fe(n)?(r.value=n,!0):Reflect.set(e,t,n,s)}};function Tn(e){return lt(e)?e:new Proxy(e,ci)}var cs=class{constructor(t,n,s){this.fn=t,this.setter=n,this._value=void 0,this.dep=new Jt(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=Gt-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!n,this.isSSR=s}notify(){if(this.flags|=16,!(this.flags&8)&&J!==this)return or(this,!0),!0}get value(){let t=this.dep.track();return cr(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}};function gr(e,t,n=!1){let s,r;return Y(e)?s=e:(s=e.get,r=e.set),new cs(s,r,n)}function rt(e,t=1/0,n){if(t<=0||!G(e)||e.__v_skip||(n=n||new Map,(n.get(e)||0)>=t))return e;if(n.set(e,t),t--,fe(e))rt(e.value,t,n);else if(I(e))if(lt(e)&&!Ee(e)&&!Se(e)){let s=F(e);ce(s,"iterate",Vt);for(let r=0;r<s.length;r++){let o=s[r];rt(fe(o)?o:me(o),t,n)}}else for(let s=0;s<e.length;s++)rt(e[s],t,n);else if(et(e)||Ke(e))e.forEach(s=>{rt(s,t,n)});else if(hn(e)){for(let r in e)rt(e[r],t,n);let s=F(e);for(let r of Object.getOwnPropertySymbols(s))Object.prototype.propertyIsEnumerable.call(s,r)&&rt(e[r],t,n)}return e}/**
* @vue/runtime-core v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function an(e,t,n,s){try{return s?e(...s):e()}catch(r){Pn(r,t,n)}}function Fe(e,t,n,s){if(Y(e)){let r=an(e,t,n,s);return r&&Gn(r)&&r.catch(o=>{Pn(o,t,n,void 0,!0)}),r}if(I(e)){let r=[];for(let o=0;o<e.length;o++)r.push(Fe(e[o],t,n,s));return r}}function Pn(e,t,n,s=!0,r=!1){let o=t?t.vnode:null,{errorHandler:i,throwUnhandledErrorInProduction:l}=t&&t.appContext.config||Q;if(t){let a=t.parent,f=t.proxy,d=`https://vuejs.org/error-reference/#runtime-${n}`;for(;a;){let h=a.ec;if(h&&!a.isUnmounted&&(!r||a.scope.active)){for(let w=0;w<h.length;w++)if(h[w](e,f,d)===!1)return}a=a.parent}if(i){ot(),an(i,null,10,[e,f,d]),it();return}}hi(e,n,o,s,l)}function hi(e,t,n,s=!0,r=!1){if(r)throw e;console.error(e)}var he=[],xe=-1,Ie=[],at=null,At=0,Vr=Promise.resolve(),Dn=null;function Ar(e){let t=Dn||Vr;return e?t.then(this?e.bind(this):e):t}function mi(e){let t=xe+1,n=he.length;for(;t<n;){let s=t+n>>>1,r=he[s],o=on(r);o<e||o===e&&r.flags&2?t=s+1:n=s}return t}function kr(e){if(!(e.flags&1)){let t=on(e),n=he[he.length-1];!n||!(e.flags&2)&&t>=on(n)?he.push(e):he.splice(mi(t),0,e),e.flags|=1,Rr()}}function Rr(){Dn||(Dn=Vr.then($r))}function Pr(e){if(!I(e))at&&e.id===-1?at.splice(At+1,0,e):e.flags&1||(Ie.push(e),e.flags|=1);else for(let t=0;t<e.length;t++)Ie.push(e[t]);Rr()}function Mr(e,t,n,s=xe+1){for(;s<he.length;s++){let r=he[s];if(r&&r.flags&2){if(e&&r.id!==e.uid||t!==void 0&&!(r.id>=t))continue;he.splice(s,1),s=e?s-1:xe,r.flags&4&&(r.flags&=-2),r(),r.flags&4||(r.flags&=-2)}}}function Ir(e,t,n=0){if(Ie.length){let s=Ie,r=0;if(t){s=[];for(let i=0;i<Ie.length;i++){let l=Ie[i];(l.i!==void 0?!l.i||l.i.uid<n:t.has(l))?Ie[r++]=l:s.push(l)}}let o=[...new Set(s)].sort((i,l)=>on(i)-on(l));if(Ie.length=r,at){for(let i=0;i<o.length;i++)at.push(o[i]);return}for(at=o,At=0;At<at.length;At++){let i=at[At];i.flags&4&&(i.flags&=-2),i.flags&8||i(),i.flags&=-2}at=null,At=0}}var gs=!1;function gi(e,t){if(gs){e();return}let n=t===void 0?void 0:new Set(Ie);e(),gs=!0;try{Mr(void 0,t),Ir(void 0,n,t)}finally{gs=!1}}var on=e=>e.id==null?e.flags&2?-1:1/0:e.id;function $r(e){let t=ft;try{for(xe=0;xe<he.length;xe++){let n=he[xe];n&&!(n.flags&8)&&(n.flags&4&&(n.flags&=-2),an(n,n.i,n.i?15:14),n.flags&4||(n.flags&=-2))}}finally{for(;xe<he.length;xe++){let n=he[xe];n&&(n.flags&=-2)}xe=-1,he.length=0,Ir(e),Dn=null,(he.length||Ie.length)&&$r(e)}}var De=null,Lr=null;function Vn(e){let t=De;return De=e,Lr=e&&e.type.__scopeId||null,t}function _i(e,t=De,n){if(!t||e._n)return e;let s=(...r)=>{s._d&&Or(-1);let o=Vn(t),i=gt.length,l;try{l=e(...r)}finally{for(let a=gt.length;a>i;a--)to();Vn(o),s._d&&Or(1)}return l};return s._n=!0,s._c=!0,s._d=!0,s}function Je(e,t){if(De===null)return e;let n=Ln(De),s=e.dirs||(e.dirs=[]);for(let r=0;r<t.length;r++){let[o,i,l,a=Q]=t[r];o&&(Y(o)&&(o={mounted:o,updated:o}),o.deep&&rt(i),s.push({dir:o,instance:n,value:i,oldValue:void 0,arg:l,modifiers:a}))}return e}function pt(e,t,n,s){let r=e;if(s==="beforeMount")e._mount=e;else if(s==="beforeUpdate"){let l=t&&t._mount;l&&(l._latest=e,e._mount=l)}else if(s==="mounted"){let l=e._latest;e._mount=e._latest=void 0,l&&(r=l,l._mount=void 0)}let o=r.dirs,i=t&&t.dirs;for(let l=0;l<o.length;l++){let a=o[l];i?a.oldValue=i[l].value:s==="mounted"&&a.oldValue!==void 0&&(a=ae({},a,{oldValue:void 0}));let f=a.dir[s];f&&(ot(),Fe(f,n,8,[e.el,a,r,t]),it())}}var ct=new WeakMap,Fr=Symbol("_vte"),Mn=e=>e.__isTeleport,mt=e=>e&&(e.disabled||e.disabled===""),yi=e=>e&&(e.defer||e.defer===""),_r=e=>typeof SVGElement<"u"&&e instanceof SVGElement,yr=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,bs=(e,t)=>{let n=e&&e.to;return se(n)?t?t(n):null:n},vi={name:"Teleport",__isTeleport:!0,process(e,t,n,s,r,o,i,l,a,f){let{mc:d,pc:h,pbc:w,o:{insert:A,querySelector:M,createText:v,createComment:S,parentNode:O}}=f,V=mt(t.props),{dynamicChildren:z}=t,ge=(U,oe,Z)=>{U.shapeFlag&16&&d(U.children,oe,Z,r,o,i,l,a)},ne=(U=t)=>{let oe=mt(U.props),Z=U.target=bs(U.props,M),Ae=ws(Z,U,v,A);Z&&(i!=="svg"&&_r(Z)?i="svg":i!=="mathml"&&yr(Z)&&(i="mathml"),r&&r.isCE&&(r.ce._teleportTargets||(r.ce._teleportTargets=new Set)).add(Z),oe||(ge(U,Z,Ae),en(U,!1)))},we=U=>{let oe=()=>{if(ct.get(U)===oe){if(ct.delete(U),mt(U.props)){let Z=O(U.el)||n;ge(U,Z,U.anchor),en(U,!0)}ne(U)}};ct.set(U,oe),pe(oe,o)};if(e==null){let U=t.el=v(""),oe=t.anchor=v("");if(A(U,n,s),A(oe,n,s),yi(t.props)||o&&o.pendingBranch){we(t);return}V&&(ge(t,n,oe),en(t,!0)),ne()}else{t.el=e.el;let U=t.anchor=e.anchor,oe=ct.get(e);if(oe){oe.flags|=8,ct.delete(e),we(t);return}t.targetStart=e.targetStart;let Z=t.target=e.target,Ae=t.targetAnchor=e.targetAnchor,Oe=mt(e.props),Qe=Oe?n:Z,$t=Oe?U:Ae;if(i==="svg"||_r(Z)?i="svg":(i==="mathml"||yr(Z))&&(i="mathml"),z?(w(e.dynamicChildren,z,Qe,r,o,i,l),Ds(e,t,!0)):a||h(e,t,Qe,$t,r,o,i,l,!1),V)Oe?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):Sn(t,n,U,f,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){let ut=bs(t.props,M);ut&&(t.target=ut,Sn(t,ut,null,f,0))}else Oe&&Sn(t,Z,Ae,f,1);en(t,V)}},remove(e,t,n,{um:s,o:{remove:r}},o){let{shapeFlag:i,children:l,anchor:a,targetStart:f,targetAnchor:d,target:h,props:w}=e,A=mt(w),M=o||!A,v=ct.get(e);if(v&&(v.flags|=8,ct.delete(e)),h&&(r(f),r(d)),o&&r(a),!v&&(A||h)&&i&16)for(let S=0;S<l.length;S++){let O=l[S];s(O,t,n,M,!!O.dynamicChildren)}},move:Sn,hydrate:Ei};function Sn(e,t,n,{o:{insert:s},m:r},o=2){o===0&&(e.targetStart&&s(e.targetStart,t,n),s(e.targetAnchor,t,n),n=e.targetAnchor);let{el:i,anchor:l,shapeFlag:a,children:f,props:d}=e,h=o===2;if(h&&s(i,t,n),!ct.has(e)&&(!h||mt(d))&&a&16)for(let w=0;w<f.length;w++)r(f[w],t,n,2);h&&s(l,t,n)}function Ei(e,t,n,s,r,o,{o:{nextSibling:i,parentNode:l,querySelector:a,insert:f,createText:d}},h){function w(S,O){let V=O;for(;V;){if(V&&V.nodeType===8){if(V.data==="teleport start anchor")t.targetStart=V;else if(V.data==="teleport anchor"){t.targetAnchor=V,S._lpa=t.targetAnchor&&i(t.targetAnchor);break}}V=i(V)}}function A(S,O){O.anchor=h(i(S),O,l(S),n,s,r,o)}let M=t.target=bs(t.props,a),v=mt(t.props);if(M){let S=M._lpa||M.firstChild;if(t.shapeFlag&16)if(v)w(M,S),A(e,t),t.targetAnchor||ws(M,t,d,f,l(e)===M?e:null);else{t.anchor=i(e),w(M,S);let O=!!t.targetAnchor;O||ws(M,t,d,f),h(O?S&&i(S):null,t,M,n,s,r,o,t.targetAnchor)}en(t,v)}else v&&t.shapeFlag&16&&(A(e,t),t.targetStart=e,t.targetAnchor=i(e));return t.anchor&&i(t.anchor)}var _t=vi;function en(e,t){let n=e.ctx;n&&n.ut&&(t?n.ut(e.el,e.anchor):n.ut(e.targetStart,e.targetAnchor))}function ws(e,t,n,s,r=null){let o=t.targetStart=n(""),i=t.targetAnchor=n("");return o[Fr]=i,e&&(s(o,e,r),s(i,e,r)),i}var _s=Symbol("_leaveCb");function Ni(e){let t=e[0];if(e.length>1){let n=!1;for(let s of e)if(s.type!==Ve){t=s,n=!0;break}}return t}function Ur(e){if(!Hr(e))return Mn(e.type)&&e.children?Ni(e.children):e;if(e.component)return e.component.subTree;let{shapeFlag:t,children:n}=e;if(n){if(t&16)return n[0];if(t&32&&Y(n.default))return n.default()}}function kt(e,t){if(e.shapeFlag&6&&e.component){e.transition=t;let n=e.component.subTree;kt(Mn(n.type)&&Ur(n)||n,t)}else if(e.shapeFlag&128){let n=e.suspense;if(n){let s=n.isHydrating?n.pendingBranch:n.activeBranch;s&&kt(s,t.clone(s))}else e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)}else if(e.transition=t,e.type===te&&I(e.children)){let n=jr(e.children,!1);n&&kt(n,t)}}function Os(e){if(e.component)return Os(e.component.subTree);if(e.type===te){let t=I(e.children)&&jr(e.children,!1);return t?Os(t):void 0}if(e.type!==Ve)return e}function bi(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}function vr(e,t){let n;return!!((n=Object.getOwnPropertyDescriptor(e,t))&&!n.configurable)}var An=new WeakMap;function tn(e,t,n,s,r=!1){if(I(e)){e.forEach((v,S)=>tn(v,t&&(I(t)?t[S]:t),n,s,r));return}if(nn(s)&&!r){s.shapeFlag&512&&s.type.__asyncResolved&&s.component.subTree.component&&tn(e,t,n,s.component.subTree);return}let o=s.shapeFlag&4?Ln(s.component):s.el,i=r?null:o,{i:l,r:a}=e,f=t&&t.r,d=l.refs===Q?l.refs={}:l.refs,h=l.setupState,w=F(h),A=h===Q?zn:v=>vr(d,v)?!1:B(w,v),M=(v,S)=>!(S&&vr(d,S));if(f!=null&&f!==a){if(Er(t),se(f))d[f]=null,A(f)&&(h[f]=null);else if(fe(f)){let v=t;M(f,v.k)&&(f.value=null),v.k&&(d[v.k]=null)}}if(Y(a))an(a,l,12,[i,d]);else{let v=se(a),S=fe(a);if(v||S){let O=()=>{if(e.f){let V=v?A(a)?h[a]:d[a]:M(a)||!e.k?a.value:d[e.k];if(r)I(V)&&Yn(V,o);else if(I(V))V.includes(o)||V.push(o);else if(v)d[a]=[o],A(a)&&(h[a]=d[a]);else{let z=[o];M(a,e.k)&&(a.value=z),e.k&&(d[e.k]=z)}}else v?(d[a]=i,A(a)&&(h[a]=i)):S&&(M(a,e.k)&&(a.value=i),e.k&&(d[e.k]=i))};if(i){let V=()=>{O(),An.delete(e)};V.id=-1,An.set(e,V),pe(V,n)}else Er(e),O()}}}function Er(e){let t=An.get(e);t&&(t.flags|=8,An.delete(e))}var ea=Bt().requestIdleCallback||(e=>setTimeout(e,1)),ta=Bt().cancelIdleCallback||(e=>clearTimeout(e));var nn=e=>!!e.type.__asyncLoader;var Hr=e=>e.type.__isKeepAlive;function wi(e,t,n=Pt,s=!1){if(n){let r=n[e]||(n[e]=[]),o=t.__weh||(t.__weh=(...i)=>{ot();let l=As(n),a=Fe(t,n,e,i);return l(),it(),a});return s?r.unshift(o):r.push(o),o}}var Xe=e=>(t,n=Pt)=>{(!ks||e==="sp")&&wi(e,(...s)=>t(...s),n)},na=Xe("bm"),Mt=Xe("m"),Oi=Xe("bu"),Ti=Xe("u"),sa=Xe("bum"),It=Xe("um"),ra=Xe("sp"),oa=Xe("rtg"),ia=Xe("rtc");var Si=Symbol.for("v-ndc");function Ue(e,t,n,s){let r,o=n&&n[s],i=I(e);if(i||se(e)){let l=i&&lt(e),a=!1,f=!1;l&&(a=!Se(e),f=Ee(e),e=Xt(e)),r=new Array(e.length);for(let d=0,h=e.length;d<h;d++)r[d]=t(a?f?Ye(me(e[d])):me(e[d]):e[d],d,void 0,o&&o[d])}else if(typeof e=="number")if(!Number.isInteger(e)||e<0)r=[];else{r=new Array(e);for(let l=0;l<e;l++)r[l]=t(l+1,l,void 0,o&&o[l])}else if(G(e))if(e[Symbol.iterator])r=Array.from(e,(l,a)=>t(l,a,void 0,o&&o[a]));else{let l=Object.keys(e);r=new Array(l.length);for(let a=0,f=l.length;a<f;a++){let d=l[a];r[a]=t(e[d],d,a,o&&o[a])}}else r=[];return n&&(n[s]=r),r}var Ts=e=>e?oo(e)?Ln(e):Ts(e.parent):null;var sn=ae(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>Ts(e.parent),$root:e=>Ts(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>e.type,$forceUpdate:e=>e.f||(e.f=()=>{kr(e.update)}),$nextTick:e=>e.n||(e.n=Ar.bind(e.proxy)),$watch:e=>ft});var ys=(e,t)=>e!==Q&&!e.__isScriptSetup&&B(e,t),Ci={get({_:e},t){if(t==="__v_skip")return!0;let{ctx:n,setupState:s,data:r,props:o,accessCache:i,type:l,appContext:a}=e;if(t[0]!=="$"){let w=i[t];if(w!==void 0)switch(w){case 1:return s[t];case 2:return r[t];case 4:return n[t];case 3:return o[t]}else{if(ys(s,t))return i[t]=1,s[t];if(B(o,t))return i[t]=3,o[t];if(n!==Q&&B(n,t))return i[t]=4,n[t];i[t]=0}}let f=sn[t],d,h;if(f)return t==="$attrs"&&ce(e.attrs,"get",""),f(e);if((d=l.__cssModules)&&(d=d[t]))return d;if(n!==Q&&B(n,t))return i[t]=4,n[t];if(h=a.config.globalProperties,B(h,t))return h[t]},set({_:e},t,n){let{data:s,setupState:r,ctx:o}=e;return ys(r,t)?(r[t]=n,!0):B(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(o[t]=n,!0)},has({_:{data:e,setupState:t,accessCache:n,ctx:s,appContext:r,props:o,type:i}},l){let a;return!!(n[l]||ys(t,l)||B(o,l)||B(s,l)||B(sn,l)||B(r.config.globalProperties,l)||(a=i.__cssModules)&&a[l])},defineProperty(e,t,n){return n.get!=null?e._.accessCache[t]=0:B(n,"value")&&this.set(e,t,n.value,null),Reflect.defineProperty(e,t,n)}};function Br(){return{app:null,config:{isNativeTag:zn,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}var xi=0;function Di(e,t){return function(s,r=null){Y(s)||(s=ae({},s)),r!=null&&!G(r)&&(r=null);let o=Br(),i=new WeakSet,l=[],a=!1,f=o.app={_uid:xi++,_component:s,_props:r,_container:null,_context:o,_instance:null,version:il,get config(){return o.config},set config(d){},use(d,...h){return i.has(d)||(d&&Y(d.install)?(i.add(d),d.install(f,...h)):Y(d)&&(i.add(d),d(f,...h))),f},mixin(d){return f},component(d,h){return h?(o.components[d]=h,f):o.components[d]},directive(d,h){return h?(o.directives[d]=h,f):o.directives[d]},mount(d,h,w){if(!a){let A=f._ceVNode||Le(s,r);return A.appContext=o,w===!0?w="svg":w===!1&&(w=void 0),h&&t?t(A,d):e(A,d,w),a=!0,f._container=d,d.__vue_app__=f,Ln(A.component)}},onUnmount(d){l.push(d)},unmount(){a&&(Fe(l,f._instance,16),e(null,f._container),delete f._container.__vue_app__)},provide(d,h){return o.provides[d]=h,f},runWithContext(d){let h=vs;vs=f;try{return d()}finally{vs=h}}};return f}}var vs=null;var Vi=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${de(t)}Modifiers`]||e[`${We(t)}Modifiers`];function Ai(e,t,...n){if(e.isUnmounted)return;let s=e.vnode.props||Q,r=n,o=t.startsWith("update:"),i=o&&Vi(s,t.slice(7));i&&(i.trim&&(r=n.map(d=>se(d)?d.trim():d)),i.number&&(r=r.map(Ht)));let l,a=s[l=Ut(t)]||s[l=Ut(de(t))];!a&&o&&(a=s[l=Ut(We(t))]),a&&Fe(a,e,6,r);let f=s[l+"Once"];if(f){if(!e.emitted)e.emitted={};else if(e.emitted[l])return;e.emitted[l]=!0,Fe(f,e,6,r)}}function ki(e,t,n=!1){let s=t.emitsCache,r=s.get(e);if(r!==void 0)return r;let o=e.emits,i={};return!o&&!!1?(G(e)&&s.set(e,null),null):(I(o)?o.forEach(a=>i[a]=null):ae(i,o),G(e)&&s.set(e,i),i)}function In(e,t){return!e||!Ot(t)?!1:(t=t.slice(2),t=t==="Once"?t:t.replace(/Once$/,""),B(e,t[0].toLowerCase()+t.slice(1))||B(e,We(t))||B(e,t))}function Es(e){let{type:t,vnode:n,proxy:s,withProxy:r,propsOptions:[o],slots:i,attrs:l,emit:a,render:f,renderCache:d,props:h,data:w,setupState:A,ctx:M,inheritAttrs:v}=e,S=Vn(e),O,V;try{if(n.shapeFlag&4){let ne=r||s,we=ne;O=$e(f.call(we,ne,d,h,A,w,M)),V=l}else{let ne=t;O=$e(ne.length>1?ne(h,{attrs:l,slots:i,emit:a}):ne(h,null)),V=t.props?l:Ri(l)}}catch(ne){gt.length=0,Pn(ne,e,1),O=Le(Ve)}let z=O,ge;if(V&&v!==!1){let ne=Object.keys(V),{shapeFlag:we}=z;ne.length&&we&7&&(o&&ne.some(Tt)&&(V=Pi(V,o)),z=Rt(z,V,!1,!0))}if(n.dirs&&(z=Rt(z,null,!1,!0),z.dirs=z.dirs?z.dirs.concat(n.dirs):n.dirs),n.transition){let ne=Mn(z.type)&&Ur(z)||z;kt(ne,n.transition)}return O=z,Vn(S),O}function jr(e,t=!0){let n;for(let s=0;s<e.length;s++){let r=e[s];if(Vs(r)){if(r.type!==Ve||r.children==="v-if"){if(n)return;n=r}}else return}return n}var Ri=e=>{let t;for(let n in e)(n==="class"||n==="style"||Ot(n))&&((t||(t={}))[n]=e[n]);return t},Pi=(e,t)=>{let n={};for(let s in e)(!Tt(s)||!(s.slice(9)in t))&&(n[s]=e[s]);return n};function Mi(e,t,n){let{props:s,children:r,component:o}=e,{props:i,children:l,patchFlag:a}=t,f=o.emitsOptions;if(t.dirs||t.transition)return!0;if(n&&a>=0){if(a&1024)return!0;if(a&16)return s?Nr(s,i,f):!!i;if(a&8){let d=t.dynamicProps;for(let h=0;h<d.length;h++){let w=d[h];if(Kr(i,s,w)&&!In(f,w))return!0}}}else return(r||l)&&(!l||!l.$stable)?!0:s===i?!1:s?i?Nr(s,i,f):!0:!!i;return!1}function Nr(e,t,n){let s=Object.keys(t);if(s.length!==Object.keys(e).length)return!0;for(let r=0;r<s.length;r++){let o=s[r];if(!B(e,o)||Kr(t,e,o)&&!In(n,o))return!0}return!1}function Kr(e,t,n){let s=e[n],r=t[n];return n==="style"&&G(s)&&G(r)?!st(s,r):s!==r}function Ii({vnode:e,parent:t,suspense:n},s){for(;t;){let r=t.subTree;if(r.suspense&&r.suspense.activeBranch===e&&(r.suspense.vnode.el=r.el=s,e=r),r===e)(e=t.vnode).el=s,t=t.parent;else break}n&&n.activeBranch===e&&(n.vnode.el=s)}var Wr={},qr=()=>Object.create(Wr),zr=e=>Object.getPrototypeOf(e)===Wr;function $i(e,t,n,s=!1){let r={},o=qr();e.propsDefaults=Object.create(null),Yr(e,t,r,o);for(let i in e.propsOptions[0])i in r||(r[i]=void 0);n?e.props=s?r:ps(r):e.type.props?e.props=r:e.props=o,e.attrs=o}function Li(e,t,n,s){let{props:r,attrs:o,vnode:{patchFlag:i}}=e,l=F(r),[a]=e.propsOptions,f=!1;if((s||i>0)&&!(i&16)){if(i&8){let d=e.vnode.dynamicProps;for(let h=0;h<d.length;h++){let w=d[h];if(In(e.emitsOptions,w))continue;let A=t[w];if(a)if(B(o,w))A!==o[w]&&(o[w]=A,f=!0);else{let M=de(w);r[M]=Ss(a,l,M,A,e,!1)}else A!==o[w]&&(o[w]=A,f=!0)}}}else{Yr(e,t,r,o)&&(f=!0);let d;for(let h in l)(!t||!B(t,h)&&((d=We(h))===h||!B(t,d)))&&(a?n&&(n[h]!==void 0||n[d]!==void 0)&&(r[h]=Ss(a,l,h,void 0,e,!0)):delete r[h]);if(o!==l)for(let h in o)(!t||!B(t,h))&&(delete o[h],f=!0)}f&&Pe(e.attrs,"set","")}function Yr(e,t,n,s){let[r,o]=e.propsOptions,i=!1,l;if(t)for(let a in t){if(Ct(a))continue;let f=t[a],d;r&&B(r,d=de(a))?!o||!o.includes(d)?n[d]=f:(l||(l={}))[d]=f:In(e.emitsOptions,a)||(!(a in s)||f!==s[a])&&(s[a]=f,i=!0)}if(o){let a=F(n),f=l||Q;for(let d=0;d<o.length;d++){let h=o[d];n[h]=Ss(r,a,h,f[h],e,!B(f,h))}}return i}function Ss(e,t,n,s,r,o){let i=e[n];if(i!=null){let l=B(i,"default");if(l&&s===void 0){let a=i.default;if(i.type!==Function&&!i.skipFactory&&Y(a)){let{propsDefaults:f}=r;if(n in f)s=f[n];else{let d=As(r);s=f[n]=a.call(null,t),d()}}else s=a;r.ce&&r.ce._setProp(n,s)}i[0]&&(o&&!l?s=!1:i[1]&&(s===""||s===We(n))&&(s=!0))}return s}function Fi(e,t,n=!1){let s=t.propsCache,r=s.get(e);if(r)return r;let o=e.props,i={},l=[];if(!o&&!!1)return G(e)&&s.set(e,tt),tt;if(I(o))for(let d=0;d<o.length;d++){let h=de(o[d]);br(h)&&(i[h]=Q)}else if(o)for(let d in o){let h=de(d);if(br(h)){let w=o[d],A=i[h]=I(w)||Y(w)?{type:w}:ae({},w),M=A.type,v=!1,S=!0;if(I(M))for(let O=0;O<M.length;++O){let V=M[O],z=Y(V)&&V.name;if(z==="Boolean"){v=!0;break}else z==="String"&&(S=!1)}else v=Y(M)&&M.name==="Boolean";A[0]=v,A[1]=S,(v||B(A,"default"))&&l.push(h)}}let f=[i,l];return G(e)&&s.set(e,f),f}function br(e){return e[0]!=="$"&&!Ct(e)}var Cs=e=>e==="_"||e==="_ctx"||e==="$stable",xs=e=>I(e)?e.map($e):[$e(e)],Ui=(e,t,n)=>{if(t._n)return t;let s=_i((...r)=>xs(t(...r)),n);return s._c=!1,s},Gr=(e,t,n)=>{let s=e._ctx;for(let r in e){if(Cs(r))continue;let o=e[r];if(Y(o))t[r]=Ui(r,o,s);else if(o!=null){let i=xs(o);t[r]=()=>i}}},Jr=(e,t)=>{let n=xs(t);e.slots.default=()=>n},Xr=(e,t,n)=>{for(let s in t)(n||!Cs(s))&&(e[s]=t[s])},Hi=(e,t,n)=>{let s=e.slots=qr();if(e.vnode.shapeFlag&32){let r=t._;r?(Xr(s,t,n),n&&_n(s,"_",r,!0)):Gr(t,s)}else t&&Jr(e,t)},Bi=(e,t,n)=>{let{vnode:s,slots:r}=e,o=!0,i=Q;if(s.shapeFlag&32){let l=t._;l?n&&l===1?o=!1:Xr(r,t,n):(o=!t.$stable,Gr(t,r)),i=t}else t&&(Jr(e,t),i={default:1});if(o)for(let l in r)!Cs(l)&&i[l]==null&&delete r[l]};function ji(){let e=[]}var pe=Yi;function Zr(e){return Ki(e)}function Ki(e,t){ji();let n=Bt();n.__VUE__=!0;let{insert:s,remove:r,patchProp:o,createElement:i,createText:l,createComment:a,setText:f,setElementText:d,parentNode:h,nextSibling:w,setScopeId:A=ft,insertStaticContent:M}=e,v=(c,u,p,y=null,m=null,_=null,b=void 0,N=null,E=!!u.dynamicChildren)=>{if(c===u)return;c&&!Qt(c,u)&&(y=pn(c),Be(c,m,_,!0),c=null),u.patchFlag===-2&&(E=!1,u.dynamicChildren=null),u.dynamicChildren&&c&&c.dynamicChildren&&c.dynamicChildren.hasOnce&&(u.dynamicChildren===tt&&(u.dynamicChildren=[]),u.dynamicChildren.hasOnce=!0);let{type:g,ref:D,shapeFlag:T}=u;switch(g){case $n:S(c,u,p,y);break;case Ve:O(c,u,p,y);break;case Cn:c==null&&V(u,p,y,b);break;case te:$t(c,u,p,y,m,_,b,N,E);break;default:T&1?we(c,u,p,y,m,_,b,N,E):T&6?ut(c,u,p,y,m,_,b,N,E):(T&64||T&128)&&g.process(c,u,p,y,m,_,b,N,E,bt)}D!=null&&m?tn(D,c&&c.ref,_,u||c,!u):D==null&&c&&c.ref!=null&&tn(c.ref,null,_,c,!0)},S=(c,u,p,y)=>{if(c==null)s(u.el=l(u.children),p,y);else{let m=u.el=c.el;u.children!==c.children&&f(m,u.children)}},O=(c,u,p,y)=>{c==null?s(u.el=a(u.children||""),p,y):u.el=c.el},V=(c,u,p,y)=>{[c.el,c.anchor]=M(c.children,u,p,y,c.el,c.anchor)},z=(c,u,p,y)=>{if(u.children!==c.children){let m=w(c.anchor);ne(c),[u.el,u.anchor]=M(u.children,p,m,y)}else u.el=c.el,u.anchor=c.anchor},ge=({el:c,anchor:u},p,y)=>{let m;for(;c&&c!==u;)m=w(c),s(c,p,y),c=m;s(u,p,y)},ne=({el:c,anchor:u})=>{let p;for(;c&&c!==u;)p=w(c),r(c),c=p;r(u)},we=(c,u,p,y,m,_,b,N,E)=>{if(u.type==="svg"?b="svg":u.type==="math"&&(b="mathml"),c==null)U(u,p,y,m,_,b,N,E);else{let g=c.el&&c.el._isVueCE?c.el:null;try{g&&g._beginPatch(),Ae(c,u,m,_,b,N,E)}finally{g&&g._endPatch()}}},U=(c,u,p,y,m,_,b,N)=>{let E,g,{props:D,shapeFlag:T,transition:x,dirs:R}=c;if(E=c.el=i(c.type,_,D&&D.is,D),T&8?d(E,c.children):T&16&&Z(c.children,E,null,y,m,Ns(c,_),b,N),R&&pt(c,null,y,"created"),oe(E,c,c.scopeId,b,y),D){for(let q in D)q!=="value"&&!Ct(q)&&o(E,q,null,D[q],_,y);"value"in D&&o(E,"value",null,D.value,_),(g=D.onVnodeBeforeMount)&&Me(g,y,c)}R&&pt(c,null,y,"beforeMount");let H=Wi(m,x);H?x.beforeEnter(E):x&&!x.persisted&&(E[zi]=!0),s(E,u,p),((g=D&&D.onVnodeMounted)||H||R)&&pe(()=>{let W;try{g&&Me(g,y,c),H&&x.enter(E),R&&pt(c,null,y,"mounted")}finally{}},m)},oe=(c,u,p,y,m)=>{if(p&&A(c,p),y)for(let _=0;_<y.length;_++)A(c,y[_]);if(m){let _=m.subTree;if(u===_||eo(_.type)&&(_.ssContent===u||_.ssFallback===u)){let b=m.vnode;oe(c,b,b.scopeId,b.slotScopeIds,m.parent)}}},Z=(c,u,p,y,m,_,b,N,E=0)=>{for(let g=E;g<c.length;g++){let D=c[g]=N?Ge(c[g]):$e(c[g]);v(null,D,u,p,y,m,_,b,N)}},Ae=(c,u,p,y,m,_,b)=>{let N=u.el=c.el,{patchFlag:E,dynamicChildren:g,dirs:D}=u;E|=c.patchFlag&16;let T=c.props||Q,x=u.props||Q,R;if(p&&ht(p,!1),(R=x.onVnodeBeforeUpdate)&&Me(R,p,u,c),D&&pt(u,c,p,"beforeUpdate"),p&&ht(p,!0),g&&(!c.dynamicChildren||c.dynamicChildren.length!==g.length)&&(E=0,b=!1,g=null),(T.innerHTML&&x.innerHTML==null||T.textContent&&x.textContent==null)&&d(N,""),g?Oe(c.dynamicChildren,g,N,p,y,Ns(u,m),_):b||jn(c,u,N,null,p,y,Ns(u,m),_,!1),E>0){if(E&16)Qe(N,T,x,p,m);else if(E&2&&T.class!==x.class&&o(N,"class",null,x.class,m),E&4&&o(N,"style",T.style,x.style,m),E&8){let H=u.dynamicProps;for(let q=0;q<H.length;q++){let W=H[q],ie=T[W],le=x[W];(le!==ie||W==="value")&&o(N,W,ie,le,m,p)}}E&1&&c.children!==u.children&&d(N,u.children)}else!b&&g==null&&Qe(N,T,x,p,m);((R=x.onVnodeUpdated)||D)&&pe(()=>{R&&Me(R,p,u,c),D&&pt(u,c,p,"updated")},y)},Oe=(c,u,p,y,m,_,b)=>{for(let N=0;N<u.length;N++){let E=c[N],g=u[N],D=E.el||rn(E),T=D&&(E.type===te||!Qt(E,g)||E.shapeFlag&198)?h(D):p;v(E,g,T,null,y,m,_,b,!0)}},Qe=(c,u,p,y,m)=>{if(u!==p){if(u!==Q)for(let _ in u)!Ct(_)&&!(_ in p)&&o(c,_,u[_],null,m,y);for(let _ in p){if(Ct(_))continue;let b=p[_],N=u[_];b!==N&&_!=="value"&&o(c,_,N,b,m,y)}"value"in p&&o(c,"value",u.value,p.value,m)}},$t=(c,u,p,y,m,_,b,N,E)=>{let g=u.el=c?c.el:l(""),D=u.anchor=c?c.anchor:l(""),{patchFlag:T,dynamicChildren:x,slotScopeIds:R}=u;R&&(N=N?N.concat(R):R),c==null?(s(g,p,y),s(D,p,y),Z(u.children||[],p,D,m,_,b,N,E)):T>0&&T&64&&x&&c.dynamicChildren&&c.dynamicChildren.length===x.length?(Oe(c.dynamicChildren,x,p,m,_,b,N),(u.key!=null||m&&u===m.subTree)&&Ds(c,u,!0)):jn(c,u,p,D,m,_,b,N,E)},ut=(c,u,p,y,m,_,b,N,E)=>{u.slotScopeIds=N,c==null?u.shapeFlag&512?m.ctx.activate(u,p,y,b,E):j(u,p,y,m,_,b,E):K(c,u,E)},j=(c,u,p,y,m,_,b)=>{let N=c.component=el(c,y,m);if(Hr(c)&&(N.ctx.renderer=bt),tl(N,!1,b),N.asyncDep){if(m&&m.registerDep(N,k,b,_),!c.el){let E=N.subTree=Le(Ve);O(null,E,u,p),c.placeholder=E.el}}else k(N,c,u,p,m,_,b)},K=(c,u,p)=>{let y=u.component=c.component;if(Mi(c,u,p))if(y.asyncDep&&!y.asyncResolved){u.el=c.el,u.placeholder=c.placeholder,Nt(y,u,p);return}else y.next=u,y.update();else u.el=c.el,u.placeholder=c.placeholder,y.vnode=u},k=(c,u,p,y,m,_,b)=>{let N=()=>{if(c.isMounted){let{next:T,bu:x,u:R,parent:H,vnode:q}=c;{let _e=Qr(c);if(_e){T&&(T.el=q.el,Nt(c,T,b)),_e.asyncDep.then(()=>{let je=()=>{c.job.flags&8||(m&&m.pendingBranch?pe(je,m):g())};je.flags=48,pe(je,m)});return}}let W=T,ie;ht(c,!1),T?(T.el=q.el,Nt(c,T,b)):T=q,x&&xt(x),(ie=T.props&&T.props.onVnodeBeforeUpdate)&&Me(ie,H,T,q),ht(c,!0);let le=Es(c),Te=c.subTree;c.subTree=le,v(Te,le,h(Te.el||rn(Te)),pn(Te),c,m,_),T.el=le.el,W===null&&Ii(c,le.el),R&&pe(R,m),(ie=T.props&&T.props.onVnodeUpdated)&&pe(()=>Me(ie,H,T,q),m)}else{let T,{el:x,props:R}=u,{bm:H,m:q,parent:W,root:ie,type:le}=c,Te=nn(u);if(ht(c,!1),H&&xt(H),!Te&&(T=R&&R.onVnodeBeforeMount)&&Me(T,W,u),ht(c,!0),x&&Wn){let _e=()=>{c.subTree=Es(c),Wn(x,c.subTree,c,m,null)};Te&&le.__asyncHydrate?le.__asyncHydrate(x,c,_e):_e()}else{ie.ce&&ie.ce._hasShadowRoot()&&ie.ce._injectChildStyle(le,c.parent?c.parent.type:void 0);let _e=c.subTree=Es(c);v(null,_e,p,y,c,m,_),u.el=_e.el}if(q&&pe(q,m),!Te&&(T=R&&R.onVnodeMounted)){let _e=u;pe(()=>Me(T,W,_e),m)}(u.shapeFlag&256||W&&nn(W.vnode)&&W.vnode.shapeFlag&256)&&c.a&&pe(c.a,m),c.isMounted=!0,u=p=y=null}};c.scope.on();let E=c.effect=new Yt(N);c.scope.off();let g=c.update=E.run.bind(E),D=c.job=E.runIfDirty.bind(E);D.i=c,D.id=c.uid,E.scheduler=()=>kr(D),ht(c,!0),g()},Nt=(c,u,p)=>{u.component=c;let y=c.vnode.props;c.vnode=u,c.next=null,Li(c,u.props,y,p),Bi(c,u.children,p),ot(),Mr(c),it()},jn=(c,u,p,y,m,_,b,N,E=!1)=>{let g=c&&c.children,D=c?c.shapeFlag:0,T=u.children,{patchFlag:x,shapeFlag:R}=u;if(x>0){if(x&128){Ls(g,T,p,y,m,_,b,N,E);return}else if(x&256){Ro(g,T,p,y,m,_,b,N,E);return}}R&8?(D&16&&Lt(g,m,_),T!==g&&d(p,T)):D&16?R&16?Ls(g,T,p,y,m,_,b,N,E):Lt(g,m,_,!0):(D&8&&d(p,""),R&16&&Z(T,p,y,m,_,b,N,E))},Ro=(c,u,p,y,m,_,b,N,E)=>{c=c||tt,u=u||tt;let g=c.length,D=u.length,T=Math.min(g,D),x;for(x=0;x<T;x++){let R=u[x]=E?Ge(u[x]):$e(u[x]);v(c[x],R,p,null,m,_,b,N,E)}g>D?Lt(c,m,_,!0,!1,T):Z(u,p,y,m,_,b,N,E,T)},Ls=(c,u,p,y,m,_,b,N,E)=>{let g=0,D=u.length,T=c.length-1,x=D-1;for(;g<=T&&g<=x;){let R=c[g],H=u[g]=E?Ge(u[g]):$e(u[g]);if(Qt(R,H))v(R,H,p,null,m,_,b,N,E);else break;g++}for(;g<=T&&g<=x;){let R=c[T],H=u[x]=E?Ge(u[x]):$e(u[x]);if(Qt(R,H))v(R,H,p,null,m,_,b,N,E);else break;T--,x--}if(g>T){if(g<=x){let R=x+1,H=R<D?u[R].el:y;for(;g<=x;)v(null,u[g]=E?Ge(u[g]):$e(u[g]),p,H,m,_,b,N,E),g++}}else if(g>x)for(;g<=T;)Be(c[g],m,_,!0),g++;else{let R=g,H=g,q=new Map;for(g=H;g<=x;g++){let ye=u[g]=E?Ge(u[g]):$e(u[g]);ye.key!=null&&q.set(ye.key,g)}let W,ie=0,le=x-H+1,Te=!1,_e=0,je=new Array(le);for(g=0;g<le;g++)je[g]=0;for(g=R;g<=T;g++){let ye=c[g];if(ie>=le){Be(ye,m,_,!0);continue}let ke;if(ye.key!=null)ke=q.get(ye.key);else for(W=H;W<=x;W++)if(je[W-H]===0&&Qt(ye,u[W])){ke=W;break}ke===void 0?Be(ye,m,_,!0):(je[ke-H]=g+1,ke>=_e?_e=ke:Te=!0,v(ye,u[ke],p,null,m,_,b,N,E),ie++)}let Bs=Te?qi(je):tt;for(W=Bs.length-1,g=le-1;g>=0;g--){let ye=H+g,ke=u[ye],js=u[ye+1],Ks=ye+1<D?js.el||rn(js):y;je[g]===0?v(null,ke,p,Ks,m,_,b,N,E):Te&&(W<0||g!==Bs[W]?dn(ke,p,Ks,2):W--)}}},dn=(c,u,p,y,m=null)=>{let{el:_,type:b,transition:N,children:E,shapeFlag:g}=c;if(g&6){dn(c.component.subTree,u,p,y);return}if(g&128){c.suspense.move(u,p,y);return}if(g&64){b.move(c,u,p,bt);return}if(b===te){s(_,u,p);for(let T=0;T<E.length;T++)dn(E[T],u,p,y);s(c.anchor,u,p);return}if(b===Cn){ge(c,u,p);return}if(y!==2&&g&1&&N)if(y===0)N.persisted&&!_[_s]?s(_,u,p):(N.beforeEnter(_),s(_,u,p),pe(()=>N.enter(_),m));else{let{leave:T,delayLeave:x,afterLeave:R}=N,H=()=>{c.ctx.isUnmounted?r(_):s(_,u,p)},q=()=>{let W=_._isLeaving||!!_[_s];_._isLeaving&&_[_s](!0),N.persisted&&!W?H():T(_,()=>{H(),R&&R()})};x?x(_,H,q):q()}else s(_,u,p)},Be=(c,u,p,y=!1,m=!1)=>{let{type:_,props:b,ref:N,children:E,dynamicChildren:g,shapeFlag:D,patchFlag:T,dirs:x,cacheIndex:R,memo:H}=c;if((T===-2||g&&g.hasOnce)&&(m=!1),N!=null&&(ot(),tn(N,null,p,c,!0),it()),R!=null&&(!c.ctx||c.ctx===u)&&(u.renderCache[R]=void 0),D&256&&u.ctx.deactivate(c))return;let q=D&1&&x,W=!nn(c),ie;if(W&&(ie=b&&b.onVnodeBeforeUnmount)&&Me(ie,u,c),D&6)Po(c.component,p,y);else{if(D&128){c.suspense.unmount(p,y);return}q&&pt(c,null,u,"beforeUnmount"),D&64?c.type.remove(c,u,p,bt,y):g&&!g.hasOnce&&(_!==te||T>0&&T&64)?Lt(g,u,p,!1,!0):(_===te&&T&384||!m&&D&16)&&Lt(E,u,p),y&&Fs(c)}let le=H!=null&&R==null;(W&&(ie=b&&b.onVnodeUnmounted)||q||le)&&pe(()=>{ie&&Me(ie,u,c),q&&pt(c,null,u,"unmounted"),le&&(c.el=null)},p)},Fs=c=>{let{type:u,el:p,anchor:y,transition:m}=c,_=u===te;if(_&&!m){Us(p,y);return}if(u===Cn){ne(c),m&&!m.persisted&&m.afterLeave&&m.afterLeave();return}let b=_?Os(c):c,N=()=>{_?h(p)&&Us(p,y):r(p),m&&!m.persisted&&m.afterLeave&&m.afterLeave()};if(b&&b.shapeFlag&1&&m&&!m.persisted){let{leave:E,delayLeave:g}=m,D=b.el,T=()=>E(D,N);g?g(D,N,T):T()}else N()},Us=(c,u)=>{let p;for(;c!==u;)p=w(c),r(c),c=p;r(u)},Po=(c,u,p)=>{let{bum:y,scope:m,job:_,subTree:b,um:N,m:E,a:g}=c;wr(E),wr(g),y&&xt(y),m.stop(),_?(_.flags|=8,Be(b,c,u,p)):b&&(b.transition=c.vnode.transition,Be(b,c,u,p)),N&&pe(N,u);let D=()=>{c.isUnmounted=!0};D.flags=16,pe(D,u)},Lt=(c,u,p,y=!1,m=!1,_=0)=>{for(let b=_;b<c.length;b++)Be(c[b],u,p,y,m)},pn=c=>{if(c.shapeFlag&6)return pn(c.component.subTree);if(c.shapeFlag&128)return c.suspense.next();let u=w(c.anchor||c.el),p=u&&u[Fr];return p?w(p):u},Hs=(c,u,p)=>{let y=c&&u._vnode?void 0:c&&c.component?c.component.uid:Qi();gi(()=>{c==null?u._vnode&&Be(u._vnode,null,null,!0):v(u._vnode||null,c,u,null,null,null,p),u._vnode=c},y)},bt={p:v,um:Be,m:dn,r:Fs,mt:j,mc:Z,pc:jn,pbc:Oe,n:pn,o:e},Kn,Wn;return t&&([Kn,Wn]=t(bt)),{render:Hs,hydrate:Kn,createApp:Di(Hs,Kn)}}function Ns({type:e,props:t},n){return n==="svg"&&e==="foreignObject"||n==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:n}function ht({effect:e,job:t},n){n?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function Wi(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function Ds(e,t,n=!1){let s=e.children,r=t.children;if(I(s)&&I(r))for(let o=0;o<s.length;o++){let i=s[o],l=r[o];l.shapeFlag&1&&!l.dynamicChildren&&((l.patchFlag<=0||l.patchFlag===32)&&(l=r[o]=Ge(r[o]),l.el=i.el),!n&&l.patchFlag!==-2&&Ds(i,l)),l.type===$n&&(l.patchFlag===-1&&(l=r[o]=Ge(l)),l.el=i.el),l.type===Ve&&!l.el&&(l.el=i.el)}}function qi(e){let t=e.slice(),n=[0],s,r,o,i,l,a=e.length;for(s=0;s<a;s++){let f=e[s];if(f!==0){if(r=n[n.length-1],e[r]<f){t[s]=r,n.push(s);continue}for(o=0,i=n.length-1;o<i;)l=o+i>>1,e[n[l]]<f?o=l+1:i=l;f<e[n[o]]&&(o>0&&(t[s]=n[o-1]),n[o]=s)}}for(o=n.length,i=n[o-1];o-- >0;)n[o]=i,i=t[i];return n}function Qr(e){let t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:Qr(t)}function wr(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}function rn(e){if(e.placeholder)return e.placeholder;let t=e.component;if(t)return rn(t.subTree);let n=e.suspense;return n&&n.activeBranch?rn(n.activeBranch):null}var eo=e=>e.__isSuspense;var zi=Symbol("_deferredEnter");function Yi(e,t){t&&t.pendingBranch?I(e)?t.effects.push(...e):t.effects.push(e):Pr(e)}var te=Symbol.for("v-fgt"),$n=Symbol.for("v-txt"),Ve=Symbol.for("v-cmt"),Cn=Symbol.for("v-stc"),gt=[],Ne=null;function P(e=!1){gt.push(Ne=e?null:[])}function to(){gt.pop(),Ne=gt[gt.length-1]||null}var ln=1;function Or(e,t=!1){ln+=e,e<0&&Ne&&t&&(Ne.hasOnce=!0)}function no(e){return e.dynamicChildren=ln>0?Ne||tt:null,to(),ln>0&&Ne&&Ne.push(e),e}function L(e,t,n,s,r,o){return no(C(e,t,n,s,r,o,!0))}function He(e,t,n,s,r){return no(Le(e,t,n,s,r,!0))}function Vs(e){return e?e.__v_isVNode===!0:!1}function Qt(e,t){return e.type===t.type&&e.key===t.key}var so=({key:e})=>e??null,xn=({ref:e,ref_key:t,ref_for:n})=>(typeof e=="number"&&(e=""+e),e!=null?se(e)||fe(e)||Y(e)?{i:De,r:e,k:t,f:!!n}:e:null);function C(e,t=null,n=null,s=0,r=null,o=e===te?0:1,i=!1,l=!1){let a={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&so(t),ref:t&&xn(t),scopeId:Lr,slotScopeIds:null,children:n,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:o,patchFlag:s,dynamicProps:r,dynamicChildren:null,appContext:null,ctx:De};return l?(kn(a,n),o&128&&e.normalize(a)):n&&(a.shapeFlag|=se(n)?8:16),ln>0&&!i&&Ne&&(a.patchFlag>0||o&6)&&a.patchFlag!==32&&Ne.push(a),a}var Le=Gi;function Gi(e,t=null,n=null,s=0,r=null,o=!1){if((!e||e===Si)&&(e=Ve),Vs(e)){let l=Rt(e,t,!0);return n&&kn(l,n),ln>0&&!o&&Ne&&(l.shapeFlag&6?Ne[Ne.indexOf(e)]=l:Ne.push(l)),l.patchFlag=-2,l}if(ol(e)&&(e=e.__vccOpts),t){t=Ji(t);let{class:l,style:a}=t;l&&!se(l)&&(t.class=nt(l)),G(a)&&(Zt(a)&&!I(a)&&(a=ae({},a)),t.style=jt(a))}let i=se(e)?1:eo(e)?128:Mn(e)?64:G(e)?4:Y(e)?2:0;return C(e,t,n,s,r,i,o,!0)}function Ji(e){return e?Zt(e)?ae({},e):zr(e)?ae({},e[lo]||e):e:null}function Rt(e,t,n=!1,s=!1){let{props:r,ref:o,patchFlag:i,children:l,transition:a}=e,f=t?Xi(r||{},t):r,d={__v_isVNode:!0,__v_skip:!0,type:e.type,props:f,key:f&&so(f),ref:t&&t.ref?n&&o?I(o)?o.concat(xn(t)):[o,xn(t)]:xn(t):o,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:l,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==te?i===-1?16:i|16:i,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:a,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&Rt(e.ssContent),ssFallback:e.ssFallback&&Rt(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce,cacheIndex:e.cacheIndex};return a&&s&&kt(d,a.clone(d)),d}function be(e=" ",t=0){return Le($n,null,e,t)}function re(e="",t=!1){return t?(P(),He(Ve,null,e)):Le(Ve,null,e)}function $e(e){return e==null||typeof e=="boolean"?Le(Ve):I(e)?Le(te,null,e.slice()):Vs(e)?Ge(e):Le($n,null,String(e))}function Ge(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:Rt(e)}function kn(e,t){let n=0,{shapeFlag:s}=e;if(t==null)t=null;else if(I(t))n=16;else if(typeof t=="object")if(s&65){let r=t.default;r&&(r._c&&(r._d=!1),kn(e,r()),r._c&&(r._d=!0));return}else{n=32;let r=t._;!r&&!zr(t)?t._ctx=De:r===3&&De&&(De.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else if(Y(t)){if(s&65){kn(e,{default:t});return}t={default:t,_ctx:De},n=32}else t=String(t),s&64?(n=16,t=[be(t)]):n=8;e.children=t,e.shapeFlag|=n}function Xi(...e){let t={};for(let n=0;n<e.length;n++){let s=e[n];for(let r in s)if(r==="class")t.class!==s.class&&(t.class=nt([t.class,s.class]));else if(r==="style")t.style=jt([t.style,s.style]);else if(Ot(r)){let o=t[r],i=s[r];i&&o!==i&&!(I(o)&&o.includes(i))?t[r]=o?[].concat(o,i):i:i==null&&o==null&&!Tt(r)&&(t[r]=i)}else r!==""&&(t[r]=s[r])}return t}function Me(e,t,n,s=null){Fe(e,t,7,[n,s])}var Zi=Br(),ro=0;function Qi(){return ro}function el(e,t,n){let s=e.type,r=(t?t.appContext:e.appContext)||Zi,o={uid:ro++,vnode:e,type:s,parent:t,appContext:r,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new zt(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(r.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:Fi(s,r),emitsOptions:ki(s,r),emit:null,emitted:null,propsDefaults:Q,inheritAttrs:s.inheritAttrs,ctx:Q,data:Q,props:Q,attrs:Q,slots:Q,refs:Q,setupState:Q,setupContext:null,suspense:n,suspenseId:n?n.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return o.ctx={_:o},o.root=t?t.root:o,o.emit=Ai.bind(null,o),e.ce&&e.ce(o),o}var Pt=null;var Rn,cn;{let e=Bt(),t=(n,s)=>{let r;return(r=e[n])||(r=e[n]=[]),r.push(s),o=>{r.length>1?r.forEach(i=>i(o)):r[0](o)}};Rn=t("__VUE_INSTANCE_SETTERS__",n=>Pt=n),cn=t("__VUE_SSR_SETTERS__",n=>ks=n)}var As=e=>{let t=Pt;return Rn(e),e.scope.on(),()=>{e.scope.off(),Rn(t)}},Tr=()=>{Pt&&Pt.scope.off(),Rn(null)};function oo(e){return e.vnode.shapeFlag&4}var ks=!1;function tl(e,t=!1,n=!1){t&&cn(t);let{props:s,children:r}=e.vnode,o=oo(e);$i(e,s,o,t),Hi(e,r,n||t);let i=o?nl(e,t):void 0;return t&&cn(!1),i}function nl(e,t){let n=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,Ci);let{setup:s}=n;if(s){ot();let r=e.setupContext=s.length>1?rl(e):null,o=As(e),i=an(s,e,0,[e.props,r]),l=Gn(i);if(it(),o(),(l||e.sp)&&!nn(e)&&bi(e),l){if(i.then(Tr,Tr),t)return i.then(a=>{cn(!0);try{Sr(e,a,t)}finally{cn(!1)}}).catch(a=>{Pn(a,e,0,void 0,!0),e.ssrRender=(f,d)=>d("<!---->")});e.asyncDep=i}else Sr(e,i,t)}else io(e,t)}function Sr(e,t,n){Y(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:G(t)&&(e.setupState=Tn(t)),io(e,n)}var Cr,xr;function io(e,t,n){let s=e.type;if(!e.render){if(!t&&Cr&&!s.render){let r=s.template||!1;if(r){let{isCustomElement:o,compilerOptions:i}=e.appContext.config,{delimiters:l,compilerOptions:a}=s,f=ae(ae({isCustomElement:o,delimiters:l},i),a);s.render=Cr(r,f)}}e.render=s.render||ft,xr&&xr(e)}}var lo=Symbol(),sl={get(e,t){return ce(e,"get",""),t===lo?e:e[t]}};function rl(e){let t=n=>{e.exposed=n||{}};return{attrs:new Proxy(e.attrs,sl),slots:e.slots,emit:e.emit,expose:t}}function Ln(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(Tn(ms(e.exposed)),{get(t,n){if(n in t)return t[n];if(n in sn)return sn[n](e)},has(t,n){return n in t||n in sn}})):e.proxy}function ol(e){return Y(e)&&"__vccOpts"in e}var co=(e,t)=>gr(e,t,ks);var il="3.5.47";/**
* @vue/runtime-dom v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/var Is,ao=typeof window<"u"&&window.trustedTypes;if(ao)try{Is=ao.createPolicy("vue",{createHTML:e=>e})}catch{}var No=Is?e=>Is.createHTML(e):e=>e,ll="http://www.w3.org/2000/svg",cl="http://www.w3.org/1998/Math/MathML",Ze=typeof document<"u"?document:null,uo=Ze&&Ze.createElement("template"),al={insert:(e,t,n)=>{t.insertBefore(e,n||null)},remove:e=>{let t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,n,s)=>{let r=t==="svg"?Ze.createElementNS(ll,e):t==="mathml"?Ze.createElementNS(cl,e):n?Ze.createElement(e,{is:n}):Ze.createElement(e);return e==="select"&&s&&s.multiple!=null&&r.setAttribute("multiple",s.multiple),r},createText:e=>Ze.createTextNode(e),createComment:e=>Ze.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>Ze.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,n,s,r,o){let i=n?n.previousSibling:t.lastChild;if(r&&(r===o||r.nextSibling))for(;t.insertBefore(r.cloneNode(!0),n),!(r===o||!(r=r.nextSibling)););else{uo.innerHTML=No(s==="svg"?`<svg>${e}</svg>`:s==="mathml"?`<math>${e}</math>`:e);let l=uo.content;if(s==="svg"||s==="mathml"){let a=l.firstChild;for(;a.firstChild;)l.appendChild(a.firstChild);l.removeChild(a)}t.insertBefore(l,n)}return[i?i.nextSibling:t.firstChild,n?n.previousSibling:t.lastChild]}};var ul=Symbol("_vtc");function fl(e,t,n){let s=e[ul];s&&(t=(t?[t,...s]:[...s]).join(" ")),t==null?e.removeAttribute("class"):n?e.setAttribute("class",t):e.className=t}var Hn=Symbol("_vod"),bo=Symbol("_vsh"),wo={name:"show",beforeMount(e,{value:t},{transition:n}){e[Hn]=e.style.display==="none"?"":e.style.display,n&&t?n.beforeEnter(e):un(e,t)},mounted(e,{value:t},{transition:n}){n&&t&&n.enter(e)},updated(e,{value:t,oldValue:n},{transition:s}){!t!=!n&&(s?t?(s.beforeEnter(e),un(e,!0),s.enter(e)):s.leave(e,()=>{un(e,!1)}):un(e,t))},beforeUnmount(e,{value:t}){un(e,t)}};function un(e,t){e.style.display=t?e[Hn]:"none",e[bo]=!t}var dl=Symbol("");var pl=/(?:^|;)\s*display\s*:/;function hl(e,t,n){let s=e.style,r=se(n),o=!1;if(n&&!r){if(t)if(se(t))for(let i of t.split(";")){let l=i.slice(0,i.indexOf(":")).trim();n[l]==null&&fn(s,l,"")}else for(let i in t)n[i]==null&&fn(s,i,"");for(let i in n){i==="display"&&(o=!0);let l=n[i];l!=null?gl(e,i,!se(t)&&t?t[i]:void 0,l)||fn(s,i,l):fn(s,i,"")}}else if(r){if(t!==n){let i=s[dl];i&&(n+=";"+i),s.cssText=n,o=pl.test(n)}}else t&&e.removeAttribute("style");Hn in e&&((!r||t!==n)&&(e[Hn]=o?s.display:""),e[bo]&&(s.display="none"))}var Fn=/\s*!important$/;function fn(e,t,n){if(I(n))n.forEach(s=>fn(e,t,s));else if(n==null&&(n=""),t.startsWith("--"))Fn.test(n)?e.setProperty(t,n.replace(Fn,""),"important"):e.setProperty(t,n);else{let s=ml(e,t);Fn.test(n)?e.setProperty(We(s),n.replace(Fn,""),"important"):e[s]=n}}var fo=["Webkit","Moz","ms"],Rs={};function ml(e,t){let n=Rs[t];if(n)return n;let s=de(t);if(s!=="filter"&&s in e)return Rs[t]=s;s=Ft(s);for(let r=0;r<fo.length;r++){let o=fo[r]+s;if(o in e)return Rs[t]=o}return t}function gl(e,t,n,s){return e.tagName==="TEXTAREA"&&(t==="width"||t==="height")&&se(s)&&n===s}var po="http://www.w3.org/1999/xlink";function ho(e,t,n,s,r,o=Zs(t)){s&&t.startsWith("xlink:")?n==null?e.removeAttributeNS(po,t.slice(6,t.length)):e.setAttributeNS(po,t,n):n==null||o&&!yn(n)?e.removeAttribute(t):e.setAttribute(t,o?"":ve(n)?String(n):n)}function mo(e,t,n,s,r){if(t==="innerHTML"||t==="textContent"){n!=null&&(e[t]=t==="innerHTML"?No(n):n);return}let o=e.tagName;if(t==="value"&&o!=="PROGRESS"&&!o.includes("-")){let l=o==="OPTION"?e.getAttribute("value")||"":e.value,a=n==null?e.type==="checkbox"?"on":"":String(n);(l!==a||!("_value"in e))&&(e.value=a),n==null&&e.removeAttribute(t),e._value=n;return}let i=!1;if(n===""||n==null){let l=typeof e[t];l==="boolean"?n=yn(n):n==null&&l==="string"?(n="",i=!0):l==="number"&&(n=0,i=!0)}try{e[t]=n}catch{}i&&e.removeAttribute(r||t)}function yt(e,t,n,s){e.addEventListener(t,n,s)}function _l(e,t,n,s){e.removeEventListener(t,n,s)}var go=Symbol("_vei");function yl(e,t,n,s,r=null){let o=e[go]||(e[go]={}),i=o[t];if(s&&i)i.value=s;else{let[l,a]=Nl(t);if(s){let f=o[t]=Ol(s,r);yt(e,l,f,a)}else i&&(_l(e,l,i,a),o[t]=void 0)}}var vl=/(Once|Passive|Capture)$/,El=/^on:?(?:Once|Passive|Capture)$/;function Nl(e){let t,n;for(;(n=e.match(vl))&&!El.test(e);)t||(t={}),e=e.slice(0,e.length-n[1].length),t[n[1].toLowerCase()]=!0;return[e[2]===":"?e.slice(3):We(e.slice(2)),t]}var Ps=0,bl=Promise.resolve(),wl=()=>Ps||(bl.then(()=>Ps=0),Ps=Date.now());function Ol(e,t){let n=s=>{if(!s._vts)s._vts=Date.now();else if(s._vts<=n.attached)return;let r=n.value;if(I(r)){let o=s.stopImmediatePropagation;s.stopImmediatePropagation=()=>{o.call(s),s._stopped=!0};let i=r.slice(),l=[s];for(let a=0;a<i.length&&!s._stopped;a++){let f=i[a];f&&Fe(f,t,5,l)}}else Fe(r,t,5,[s])};return n.value=e,n.attached=wl(),n}var _o=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,Tl=(e,t,n,s,r,o)=>{let i=r==="svg";t==="class"?fl(e,s,i):t==="style"?hl(e,n,s):Ot(t)?Tt(t)||yl(e,t,n,s,o):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):Sl(e,t,s,i))?(mo(e,t,s),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&ho(e,t,s,i,o,t!=="value")):e._isVueCE&&(Cl(e,t)||e._def.__asyncLoader&&(/[A-Z]/.test(t)||!se(s)))?mo(e,de(t),s,o,t):(t==="true-value"?e._trueValue=s:t==="false-value"&&(e._falseValue=s),ho(e,t,s,i))};function Sl(e,t,n,s){if(s)return!!(t==="innerHTML"||t==="textContent"||t in e&&_o(t)&&Y(n));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="sandbox"&&e.tagName==="IFRAME"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){let r=e.tagName;if(r==="IMG"||r==="VIDEO"||r==="CANVAS"||r==="SOURCE")return!1}return _o(t)&&se(n)?!1:t in e}function Cl(e,t){let n=e._def.props;if(!n)return!1;let s=de(t);return Array.isArray(n)?n.some(r=>de(r)===s):Object.keys(n).some(r=>de(r)===s)}var Bn=e=>{let t=e.props["onUpdate:modelValue"]||!1;return I(t)?n=>xt(t,n):t};function xl(e){e.target.composing=!0}function yo(e){let t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}var vt=Symbol("_assign"),Un=Symbol("_initialValue");function Ms(e,t,n){return t&&(e=e.trim()),n&&(e=Ht(e)),e}var Et={created(e,{modifiers:{lazy:t,trim:n,number:s}},r){e.parentNode&&(e.type==="text"?e[Un]=e.defaultValue.replace(/[\r\n]/g,""):e.type==="textarea"&&(e[Un]=e.defaultValue.replace(/\r\n?/g,`
`))),e[vt]=Bn(r);let o=s||r.props&&r.props.type==="number";yt(e,t?"change":"input",i=>{i.target.composing||e[vt](Ms(e.value,n,o))}),(n||o)&&yt(e,"change",()=>{e.value=Ms(e.value,n,o)}),t||(yt(e,"compositionstart",xl),yt(e,"compositionend",yo),yt(e,"change",yo))},mounted(e,{value:t,modifiers:{trim:n,number:s}}){let r=t??"",o=e[Un];delete e[Un],o!==void 0&&(e.type==="text"||e.type==="textarea")&&e.value!==o?e[vt](Ms(e.value,n,s)):e.value=r},beforeUpdate(e,{value:t,oldValue:n,modifiers:{lazy:s,trim:r,number:o}},i){if(e[vt]=Bn(i),e.composing)return;let l=(o||e.type==="number")&&!/^0\d/.test(e.value)?Ht(e.value):e.value,a=t??"";if(l===a)return;let f=e.getRootNode();(f instanceof Document||f instanceof ShadowRoot)&&f.activeElement===e&&e.type!=="range"&&(s&&t===n||r&&e.value.trim()===a)||(e.value=a)}},Oo={deep:!0,created(e,t,n){e[vt]=Bn(n),yt(e,"change",()=>{let s=e._modelValue,r=Dl(e),o=e.checked,i=e[vt];if(I(s)){let l=Xn(s,r),a=l!==-1;if(o&&!a)i(s.concat(r));else if(!o&&a){let f=[...s];f.splice(l,1),i(f)}}else if(et(s)){let l=new Set(s);o?l.add(r):l.delete(r),i(l)}else i(To(e,o))})},mounted:vo,beforeUpdate(e,t,n){e[vt]=Bn(n),vo(e,t,n)}};function vo(e,{value:t,oldValue:n},s){e._modelValue=t;let r;if(I(t))r=Xn(t,s.props.value)>-1;else if(et(t))r=t.has(s.props.value);else{if(t===n)return;r=st(t,To(e,!0))}e.checked!==r&&(e.checked=r)}function Dl(e){return"_value"in e?e._value:e.value}function To(e,t){let n=t?"_trueValue":"_falseValue";return n in e?e[n]:t}var Vl=["ctrl","shift","alt","meta"],Al={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>Vl.some(n=>e[`${n}Key`]&&!t.includes(n))},So=(e,t)=>{if(!e)return e;let n=e._withMods||(e._withMods={}),s=t.join(".");return n[s]||(n[s]=((r,...o)=>{for(let i=0;i<t.length;i++){let l=Al[t[i]];if(l&&l(r,t))return}return e(r,...o)}))};var kl=ae({patchProp:Tl},al),Eo;function Rl(){return Eo||(Eo=Zr(kl))}var Co=((...e)=>{let t=Rl().createApp(...e),{mount:n}=t;return t.mount=s=>{let r=Ml(s);if(!r)return;let o=t._component;!Y(o)&&!o.render&&!o.template&&(o.template=r.innerHTML),r.nodeType===1&&(r.textContent="");let i=n(r,!1,Pl(r));return r instanceof Element&&(r.removeAttribute("v-cloak"),r.setAttribute("data-v-app","")),i},t});function Pl(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function Ml(e){return se(e)?document.querySelector(e):e}/**
* vue v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/var Il={class:"listhead"},$l={class:"filters"},Ll=["href","onClick"],Fl={key:0,style:{"overflow-wrap":"anywhere"}},Ul=["hidden","href"],Hl={class:"meta"},Bl={class:"row-idx"},jl={class:"cat"},Kl={class:"read-dur"},Wl={key:0},ql=["src"],zl={key:0,class:"tag-px"},Yl={key:1,class:"row-sub"},Gl={key:2,class:"read-state"},Jl={key:2,class:"empty"},xo={__name:"Articles",setup(e){let t=document.querySelector("#articles"),n=new URLSearchParams(location.search),s=["q","tag","date","series"].map(v=>n.get(v)?.trim()).filter(Boolean).join(" \xB7 ");function r(v){let S=new URL(v.href);for(let O of["q","tag","date","series"])n.get(O)?S.searchParams.set(O,n.get(O)):S.searchParams.delete(O);return S.pathname+S.search+S.hash}let o=Array.from(t.querySelectorAll(".filters a"),v=>({label:v.textContent,href:r(v),key:new URL(v.href).searchParams.get("cat")||""}));for(let[v,S]of Object.entries({literature:"\u6587\u5B66",thought:"\u54F2\u601D",cinema:"\u6620\u50CF",people:"\u4EBA\u7269"})){if(!t.querySelector("a.row."+v))continue;let O=document.createElement("a");O.href="/?cat="+v+"#articles",o.push({key:v,label:S,href:r(O)})}function i(v){try{let S=JSON.parse(localStorage.getItem("df.read."+v)||"{}");return S.percent>=97?"\u5DF2\u8BFB":S.percent>3?"\u8BFB\u81F3 "+S.percent+"%":""}catch{return""}}let l=!!document.getElementById("folio-index"),a=X(0);function f(v){a.value=!l||s?0:Number(v.detail?.layout?.limit)||0}Mt(()=>window.addEventListener("df-profile",f)),It(()=>window.removeEventListener("df-profile",f));let d=Array.from(t.querySelectorAll("a.row"),v=>{let S=V=>v.querySelector(V)?.textContent||"",O=Number(v.dataset.words);return{subtitle:v.dataset.subtitle,progress:i(v.pathname),length:O?O<500?"\u77ED\u8BB0":O<2e3?"\u77ED\u6587":O<5e3?"\u4E2D\u7BC7":"\u957F\u6587":"",href:v.getAttribute("href"),classes:v.className,category:o.find(V=>V.key&&v.classList.contains(V.key))?.key,num:S(".row-idx"),label:S(".cat"),date:S("time"),duration:S(".read-dur"),demo:S(".meta small"),pinned:S("h3 small"),title:v.querySelector("h3").lastChild.textContent,cover:v.querySelector("img")?.getAttribute("src"),tags:Array.from(v.querySelectorAll("div > .tag-px"),V=>V.textContent)}}),h=X("");function w(){let v=new URLSearchParams(location.search).get("cat");h.value=o.some(S=>S.key===v)?v:""}w();let A=co(()=>d.filter(v=>!h.value||v.category===h.value));function M(v,S){v.metaKey||v.ctrlKey||v.altKey||v.shiftKey||(v.preventDefault(),h.value!==S.key&&history.pushState({},"",S.href),h.value=S.key,t.scrollIntoView())}return Mt(()=>window.addEventListener("popstate",w)),It(()=>window.removeEventListener("popstate",w)),t.replaceChildren(),(v,S)=>(P(),He(_t,{to:"#articles"},[C("div",Il,[S[2]||(S[2]=C("h2",null,[C("span",{class:"sec-num"},"05 //"),be("\u6587\u7AE0\u5217\u8868")],-1)),C("div",$l,[(P(!0),L(te,null,Ue(ee(o),O=>(P(),L("a",{key:O.key,class:nt({selected:O.key===h.value}),href:O.href,onClick:V=>M(V,O)},$(O.label),11,Ll))),128))])]),ee(s)?(P(),L("p",Fl,[be("\u7B5B\u9009\u7ED3\u679C \xB7 "+$(ee(s))+"\u3000",1),S[3]||(S[3]=C("a",{href:"/#articles"},"\u6E05\u9664\u7B5B\u9009 \xD7",-1))])):re("v-if",!0),(P(!0),L(te,null,Ue(a.value>0?A.value.slice(0,a.value):A.value,O=>(P(),L("a",{key:O.href,hidden:!!h.value&&O.category!==h.value,class:nt(O.classes),href:O.href},[C("div",Hl,[C("span",Bl,$(O.num),1),C("span",jl,$(O.label),1),C("time",null,$(O.date),1),C("span",Kl,$(O.duration)+" "+$(O.length!==O.label?O.length:""),1),O.demo?(P(),L("small",Wl,$(O.demo),1)):re("v-if",!0)]),C("div",null,[O.cover?(P(),L("img",{key:0,class:"thumb",alt:"",src:O.cover,loading:"lazy",decoding:"async",fetchpriority:"low"},null,8,ql)):re("v-if",!0),C("h3",null,[O.pinned?(P(),L("small",zl,$(O.pinned),1)):re("v-if",!0),be($(O.title),1)]),O.subtitle?(P(),L("div",Yl,$(O.subtitle),1)):re("v-if",!0),l?(P(),L("small",Gl,$(O.progress),1)):re("v-if",!0),(P(!0),L(te,null,Ue(O.tags,V=>(P(),L("span",{key:V,class:"tag-px"},$(V),1))),128))]),S[4]||(S[4]=C("svg",{class:"arrow",viewBox:"0 0 24 24"},[C("path",{d:"M7 17 17 7M7 7h10v10"})],-1))],10,Ul))),128)),a.value>0&&A.value.length>a.value?(P(),L("button",{key:1,class:"btn",onClick:S[0]||(S[0]=O=>a.value=0)},"\u67E5\u770B\u5168\u90E8 "+$(A.value.length)+" \u7BC7",1)):re("v-if",!0),A.value.length?re("v-if",!0):(P(),L("p",Jl,[S[5]||(S[5]=be("\u8FD9\u91CC\u8FD8\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u6587\u7AE0\u3002 ",-1)),C("a",{href:"/#articles",onClick:S[1]||(S[1]=O=>!ee(s)&&M(O,ee(o)[0]))},"\u67E5\u770B\u5168\u90E8")]))]))}};function Do(e,t){let n="/api/community?topic="+encodeURIComponent(e),s="";try{let o="journal.reader.v1";if(s=localStorage.getItem(o)||"",!/^[a-f0-9]{64}$/.test(s)){let i=crypto.getRandomValues(new Uint8Array(32));s=Array.from(i,l=>l.toString(16).padStart(2,"0")).join(""),localStorage.setItem(o,s)}}catch{s=""}async function r(o,i){let l={};s&&(l["X-Reader"]=s),o&&(l["Content-Type"]="application/json");let a,f;try{a=await fetch(n+(i?"&before="+i:""),{method:o?"POST":"GET",headers:l,body:JSON.stringify(o),credentials:"omit",signal:!o&&AbortSignal.any?AbortSignal.any([t,AbortSignal.timeout(1e4)]):AbortSignal.timeout(1e4),cache:"no-store"}),f=await a.json()}catch{throw Error("\u4E92\u52A8\u670D\u52A1\u6682\u4E0D\u53EF\u7528\uFF0C\u9605\u8BFB\u4E0D\u53D7\u5F71\u54CD\u3002")}if(!a.ok)throw Error(f.error||"\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002");return f}return{id:s,api:r}}var Xl=["data-existing","aria-pressed","disabled","title"],Zl={key:0,class:"feel"},Ql=["aria-pressed","onClick"],ec={key:1},tc={class:"whisper"},nc=["disabled"],sc={role:"status"},rc={id:"responses-list"},oc=["id"],ic=["src"],lc=["href"],cc={key:2},ac=["href"],uc={style:{"white-space":"pre-wrap"}},fc=["onClick"],dc=["onClick"],pc={key:5,style:{"white-space":"pre-wrap"}},hc=["disabled"],Vo={__name:"Discussion",setup(e){let t=document.querySelector("#responses"),n=document.querySelector("#reaction"),s=new AbortController,{id:r,api:o}=Do(t.dataset.topic,s.signal),i=X([]),l=X([]),a=X(!1),f=X(!1),d=X(!1),h=X(""),w=X(""),A=X(!1),M=X(!1),v=X("\u6B63\u5728\u8FDE\u63A5\u4E92\u52A8\u670D\u52A1\u2026"),S=X(!1),O=X(Number(n?.dataset.existing||0)),V=X(!1),z=X([]),ge=X(null),ne=X(""),we=X("");function U(j,K){return z.value.find(k=>k.target===j&&k.vote===K)}async function oe(j,K){try{z.value=(await o({action:"vote",message:j,vote:U(j,K)?.mine?"":K})).votes}catch(k){v.value=k.message}}function Z(j){ge.value=j,document.querySelector("#respond textarea")?.focus()}function Ae(j){j.votes&&(z.value=j.votes),S.value=!!j.liked,O.value=Number(j.count||0)+Number(n?.dataset.existing||0)}async function Oe(){if(!d.value){d.value=!0;try{let j=await o(void 0,i.value.at(-1)?.id);if(!Array.isArray(j.items))throw Error("\u4E92\u52A8\u670D\u52A1\u6682\u4E0D\u53EF\u7528\u3002");f.value||(Ae(j),l.value=j.alerts||[]),i.value.push(...j.items),f.value=!0,a.value=!!j.more,v.value=""}catch(j){v.value=j.message}finally{d.value=!1}}}async function Qe(){if(!A.value){A.value=!0;try{await o({action:"message",nickname:h.value,text:w.value,private:V.value,replyTo:ge.value?.id,website:ne.value,avatar:we.value}),ge.value=null,w.value="",v.value=V.value?"\u5DF2\u79C1\u4E0B\u9001\u8FBE\uFF0C\u4EC5\u7AD9\u957F\u53EF\u89C1\u3002":"\u5DF2\u7ECF\u6536\u5230\uFF0C\u535A\u4E3B\u5BA1\u6838\u540E\u4F1A\u516C\u5F00\u663E\u793A\u3002"}catch(j){v.value=j.message}finally{A.value=!1}}}async function $t(){if(!(M.value||!f.value||!r)){M.value=!0;try{Ae(await o({action:"like",liked:!S.value}))}catch(j){v.value=j.message}finally{M.value=!1}}}async function ut(){try{await o({action:"seen",through:l.value[0].id}),l.value=[]}catch(j){v.value=j.message}}return t.replaceChildren(),n&&n.remove(),Mt(Oe),It(()=>s.abort()),(j,K)=>(P(),L(te,null,[ee(n)?(P(),He(_t,{key:0,to:"#interaction"},[C("button",{id:"reaction",class:"btn",type:"button","data-existing":ee(n).dataset.existing,"aria-pressed":S.value,disabled:!ee(r)||!f.value||M.value,title:ee(r)?"":"\u5141\u8BB8\u672C\u7AD9\u4F7F\u7528\u672C\u5730\u5B58\u50A8\u540E\u5373\u53EF\u70B9\u8D5E\u3002",onClick:$t},$(S.value?"\u2665 \u5DF2\u8D5E":"\u2661 \u70B9\u8D5E")+" \xB7 "+$(O.value),9,Xl)])):re("v-if",!0),(P(),He(_t,{to:"#responses"},[ee(n)&&f.value&&ee(r)?(P(),L("div",Zl,[K[6]||(K[6]=C("span",null,"\u8BFB\u5B8C\u6B64\u6587",-1)),(P(),L(te,null,Ue(["\u5171\u9E23","\u7591\u60D1","\u6C89\u601D","\u60B2\u4F24","\u60CA\u559C"],k=>C("button",{key:k,"aria-pressed":!!U(0,k)?.mine,onClick:Nt=>oe(0,k)},$(k)+" "+$(U(0,k)?.total||""),9,Ql)),64))])):re("v-if",!0),l.value.length?(P(),L("aside",ec,[K[7]||(K[7]=C("strong",null,"\u535A\u4E3B\u56DE\u590D\u4E86\u4F60",-1)),(P(!0),L(te,null,Ue(l.value,k=>(P(),L("blockquote",{key:k.id},$(k.reply),1))),128)),C("button",{class:"btn",onClick:ut},"\u6807\u4E3A\u5DF2\u8BFB")])):re("v-if",!0),Je(C("form",{id:"respond",onSubmit:So(Qe,["prevent"])},[Je(C("input",{name:"nickname","onUpdate:modelValue":K[0]||(K[0]=k=>h.value=k),maxlength:"32","aria-label":"\u6635\u79F0",placeholder:"\u4F60\u7684\u6635\u79F0",required:""},null,512),[[Et,h.value]]),Je(C("input",{type:"url","onUpdate:modelValue":K[1]||(K[1]=k=>ne.value=k),placeholder:"\u4E2A\u4EBA\u7F51\u7AD9\uFF08\u9009\u586B\uFF0Chttps://\uFF09","aria-label":"\u4E2A\u4EBA\u7F51\u7AD9",maxlength:"300"},null,512),[[Et,ne.value]]),Je(C("input",{type:"url","onUpdate:modelValue":K[2]||(K[2]=k=>we.value=k),placeholder:"\u5934\u50CF\u7F51\u5740\uFF08\u9009\u586B\uFF0Chttps://\uFF09","aria-label":"\u5934\u50CF\u7F51\u5740",maxlength:"300"},null,512),[[Et,we.value]]),ge.value?(P(),L("button",{key:0,type:"button",onClick:K[3]||(K[3]=k=>ge.value=null)},"\u56DE\u590D "+$(ge.value.nickname)+" \xD7",1)):re("v-if",!0),Je(C("textarea",{name:"text","onUpdate:modelValue":K[4]||(K[4]=k=>w.value=k),maxlength:"1500",rows:"4","aria-label":"\u5185\u5BB9",placeholder:"\u5199\u4E0B\u4F60\u7684\u60F3\u6CD5\u2026\u2026",required:""},null,512),[[Et,w.value]]),C("label",tc,[Je(C("input",{type:"checkbox","onUpdate:modelValue":K[5]||(K[5]=k=>V.value=k)},null,512),[[Oo,V.value]]),K[8]||(K[8]=be(" \u4EC5\u535A\u4E3B\u53EF\u89C1",-1))]),C("button",{class:"btn",disabled:A.value},"\u63D0\u4EA4"+$(ee(n)?"\u8BC4\u8BBA":"\u7559\u8A00"),9,nc),K[9]||(K[9]=C("small",null,"\u516C\u5F00\u7559\u8A00\u5BA1\u6838\u540E\u5C55\u793A\u6635\u79F0\u3001\u5185\u5BB9\u4E0E\u9009\u586B\u94FE\u63A5\u3002\u672C\u7AD9\u7528\u968F\u673A\u6D4F\u89C8\u5668\u6807\u8BC6\u8BB0\u5F55\u4E92\u52A8\uFF0C\u5728\u672C\u9875\u63D0\u9192\u4F60\u67E5\u770B\u56DE\u590D\u3002\u8BF7\u52FF\u586B\u5199\u79C1\u4EBA\u4FE1\u606F\u3002",-1))],544),[[wo,f.value]]),C("p",sc,$(v.value),1),C("div",rc,[(P(!0),L(te,null,Ue(i.value,k=>(P(),L("div",{class:"comment",id:"msg-"+k.id,key:k.id},[k.avatar?(P(),L("img",{key:0,class:"guest-avatar",loading:"lazy",referrerpolicy:"no-referrer",src:k.avatar,alt:""},null,8,ic)):re("v-if",!0),k.website?(P(),L("a",{key:1,href:k.website,target:"_blank",rel:"nofollow ugc noopener noreferrer"},$(k.nickname)+" \u2197",9,lc)):(P(),L("b",cc,$(k.nickname),1)),k.parent?(P(),L("a",{key:3,href:"#msg-"+k.parent},"\u3000\u56DE\u590D #"+$(k.parent),9,ac)):re("v-if",!0),C("time",null,$(new Date(k.created*1e3).toLocaleDateString("zh-CN")),1),C("p",uc,$(k.body),1),C("button",{type:"button",onClick:Nt=>Z(k)},"\u56DE\u590D #"+$(k.id),9,fc),K[10]||(K[10]=be("\u3000",-1)),ee(r)?(P(),L("button",{key:4,onClick:Nt=>oe(k.id,"\u559C\u6B22")},$(U(k.id,"\u559C\u6B22")?.mine?"\u2665":"\u2661")+" "+$(U(k.id,"\u559C\u6B22")?.total||""),9,dc)):re("v-if",!0),k.reply?(P(),L("blockquote",pc,[C("strong",null,$(ee(t).dataset.author)+" \xB7 \u535A\u4E3B\u56DE\u590D\u3000",1),be($(k.reply),1)])):re("v-if",!0)],8,oc))),128))]),a.value||!f.value&&!d.value?(P(),L("button",{key:2,type:"button",id:"load-more",disabled:d.value,onClick:Oe},$(f.value?"\u67E5\u770B\u66F4\u591A":"\u91CD\u65B0\u8FDE\u63A5"),9,hc)):re("v-if",!0)]))],64))}};var mc={class:"wrap bar"},gc={class:"brand",href:"/"},_c={class:"brand-word"},yc=["href","aria-current"],vc={class:"tools"},Ec=["aria-pressed"],Nc={viewBox:"0 0 24 24"},bc=["d"],wc={action:"/#articles"},Ao={__name:"App",props:["name","primary","home","discussion"],setup(e){let t=location.pathname,n=X(document.documentElement.dataset.theme==="dark"),s=X(new URLSearchParams(location.search).get("q")||""),r=document.querySelector("#find");r.replaceChildren();function o(){let i=n.value;n.value=!i,document.documentElement.dataset.theme=n.value?"dark":"light";try{localStorage.theme=document.documentElement.dataset.theme}catch{}window.themeChanged?.(i)}return(i,l)=>(P(),L(te,null,[C("div",mc,[C("a",gc,[l[3]||(l[3]=C("svg",{viewBox:"0 0 42 42",fill:"none","aria-hidden":"true"},[C("circle",{cx:"21",cy:"21",r:"16",stroke:"currentColor","stroke-width":"2.2"}),C("circle",{cx:"21",cy:"21",r:"5.5",fill:"var(--lime)",stroke:"currentColor","stroke-width":"1.6"}),C("path",{d:"M21 1v7M21 34v7M1 21h7M34 21h7",stroke:"currentColor","stroke-width":"2"})],-1)),C("span",_c,$(e.name),1),l[4]||(l[4]=C("em",{class:"brand-tag","aria-hidden":"true"},"LOG.07",-1))]),C("nav",null,[(P(!0),L(te,null,Ue(e.primary,a=>(P(),L("a",{key:a.href,href:a.href,"aria-current":ee(t)===a.href||a.href==="/lab/"&&ee(t).startsWith("/lab/")||a.href==="/read/moment/"&&ee(t)==="/read/chatter/"?"page":null},$(a.text),9,yc))),128))]),C("div",vc,[C("button",{type:"button",id:"search","aria-label":"\u641C\u7D22\u6587\u7AE0",title:"\u641C\u7D22\u6587\u7AE0",onClick:l[0]||(l[0]=a=>ee(r).showModal())},[...l[5]||(l[5]=[C("svg",{viewBox:"0 0 24 24"},[C("circle",{cx:"10",cy:"10",r:"7"}),C("path",{d:"m15 15 6 6"})],-1)])]),C("button",{type:"button",id:"theme","aria-label":"\u5207\u6362\u663C\u591C\u4E3B\u9898",title:"\u5207\u6362\u663C\u591C\u4E3B\u9898","aria-pressed":n.value,onClick:o},[(P(),L("svg",Nc,[C("path",{d:n.value?"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2":"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z"},null,8,bc)]))],8,Ec)])]),(P(),He(_t,{to:"#find"},[C("form",wc,[C("label",null,[l[6]||(l[6]=be("\u641C\u7D22\u6587\u7AE0",-1)),Je(C("input",{"onUpdate:modelValue":l[1]||(l[1]=a=>s.value=a),name:"q",type:"search",placeholder:"\u6807\u9898\u3001\u6B63\u6587\u6216\u6807\u7B7E\u2026",required:"",autofocus:""},null,512),[[Et,s.value]])]),l[7]||(l[7]=C("button",{class:"btn"},"\u641C\u7D22",-1)),l[8]||(l[8]=be()),C("button",{type:"button",onClick:l[2]||(l[2]=a=>ee(r).close())},"\u53D6\u6D88")])])),e.home?(P(),He(xo,{key:0})):re("v-if",!0),e.discussion?(P(),He(Vo,{key:1})):re("v-if",!0)],64))}};var $s;function ko(){let e=document.querySelector("header"),t=s=>Array.from(e.querySelectorAll(s),r=>({href:r.getAttribute("href"),text:r.textContent})),n={name:e.querySelector(".brand-word").textContent,primary:t("nav > a"),home:!!document.querySelector("#articles .filters"),discussion:!!document.querySelector("#responses")};$s=Co(Ao,n),$s.mount(e),window.remountBlog()}window.mountPublicPage=ko;window.unmountPublicPage=()=>{$s.unmount(),window.disposeBlog()};ko();})();

;
(()=>{
'use strict';
if(window.blogNavigationReady||!window.mountPublicPage||!document.currentScript.hasAttribute('data-online'))return;
window.blogNavigationReady=true;
const $=selector=>document.querySelector(selector);
const publicPath=/^\/(?:$|article\/\d+\/|messages\/|explore\/[\w-]+\/|read\/[\w-]+\/|lab\/(?:[\w-]+\/)?)$/;
// Only the homepage category tabs manage their own query-string history.
const pageKey=url=>url.pathname==='/'&&!/[?&](q|tag|date|series)=[^&]+/.test(url.search)?'/':url.pathname+url.search;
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
const menuBundle={"chunks":["<!doctype html>\n","<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n","<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n","<title>留言板 · DDDF152</title>\n","<meta name=\"description\" content=\"DF_ARCHIVE · 个人文学、阅读与思考档案馆\">\n","<meta property=\"og:site_name\" content=\"DDDF152\">\n","<meta property=\"og:type\" content=\"website\">\n","<meta property=\"og:title\" content=\"DF_ARCHIVE · DDDF152\">\n","<meta property=\"og:description\" content=\"DF_ARCHIVE · 个人文学、阅读与思考档案馆\">\n","<meta property=\"og:image\" content=\"/static/icon-512.png\">\n","<meta name=\"twitter:card\" content=\"summary\">\n","<link rel=\"alternate\" type=\"application/rss+xml\" title=\"DDDF152 RSS\" href=\"/rss.xml\">\n","<script>try{var r=document.documentElement;r.dataset.theme=localStorage.theme||'light';var v=JSON.parse(sessionStorage.getItem('journal.vt')||'null');if(v&&Date.now()-v.t<8000&&v.href===location.href){r.dataset.vtEntry=''}sessionStorage.removeItem('journal.vt')}catch{}</script>\n","\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-700-normal.woff2\" crossorigin>\n","<link rel=\"preload\" as=\"font\" type=\"font/woff2\" href=\"/static/fonts/kode-mono-latin-400-normal.woff2\" crossorigin>\n","<link rel=\"stylesheet\" media=\"print\" onload=\"this.onload=null;this.media='all'\" href=\"https://fontsapi.zeoseven.com/389/bold/result.css\">\n","<link rel=\"stylesheet\" media=\"print\" onload=\"this.onload=null;this.media='all'\" href=\"https://fontsapi.zeoseven.com/389/main/result.css\">\n","<link rel=\"stylesheet\" href=\"/static/site.css?v=feat2\">\n","<script defer src=\"/static/site.js?v=feat2\"></script><link rel=\"stylesheet\" href=\"/static/explore.css?v=writing1\">\n","<link rel=\"icon\" href=\"/favicon.ico?v=2\" sizes=\"any\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/static/favicon-32.png?v=2\"><link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"/static/favicon-192.png?v=2\"><link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/static/apple-touch-icon.png?v=2\">\n","<script defer src=\"/static/explore.js?v=nav8a\"></script>\n","<link rel=\"stylesheet\" href=\"/static/motion.css?v=vt7\">\n","<script defer src=\"/static/motion.js?v=vt7\"></script>\n","<script defer src=\"/static/published.js?v=nav8a\"></script>\n","<script defer src=\"/static/blog.js?v=nav8a\"></script>\n","<script defer src=\"/static/navigation.js?v=nav8a\" data-online></script></head>\n","<body>\n","<header><div class=\"wrap bar\">\n","<a class=\"brand\" href=\"/\">\n","<svg viewBox=\"0 0 42 42\" fill=\"none\" aria-hidden=\"true\">\n","<ellipse cx=\"21\" cy=\"21\" rx=\"18\" ry=\"8.5\" transform=\"rotate(-24 21 21)\" stroke=\"currentColor\" stroke-width=\"1.35\" opacity=\".72\"/>\n","<ellipse cx=\"21\" cy=\"21\" rx=\"14.5\" ry=\"6.5\" transform=\"rotate(28 21 21)\" stroke=\"currentColor\" stroke-width=\"1.15\" opacity=\".45\"/>\n","<path d=\"M11.5 13h6.8c4.2 0 6.7 2.9 6.7 8s-2.5 8-6.7 8h-6.8V13Zm3.2 2.9v10.2h3.3c2.4 0 3.7-1.7 3.7-5.1s-1.3-5.1-3.7-5.1h-3.3Zm11.5-2.9h9.2v2.9h-6v3.9h5.1v2.8h-5.1V29h-3.2V13Z\" fill=\"currentColor\"/>\n","<circle cx=\"15.5\" cy=\"11.2\" r=\"2.6\" fill=\"var(--lime)\" stroke=\"currentColor\" stroke-width=\"1\"/>\n","<circle cx=\"33.5\" cy=\"25.5\" r=\"1.9\" fill=\"currentColor\"/>\n","</svg>\n","<span class=\"brand-word\">DDDF152</span>\n","<em class=\"brand-tag\" aria-hidden=\"true\">DF // 152</em>\n","</a>\n","<nav><a href=\"/\" >首页</a>\n","<a href=\"/read/moment/\">动态</a><a href=\"/explore/diary/\">日记</a><a href=\"/read/daily/\">每日选刊</a>\n","<a href=\"/explore/photowall/\">照片墙</a><a href=\"/explore/listening/\">音乐</a><a href=\"/explore/projects/\">项目</a><a href=\"/explore/friends/\">友链</a><a href=\"/lab/\">灵境</a><a href=\"/messages/\">留言</a>\n","</nav>\n","<div class=\"tools\"><button type=\"button\" id=\"cmd-open\" class=\"cmd-trigger\" aria-label=\"打开终端命令面板 (Ctrl+K)\" title=\"命令面板 (Ctrl+K)\"><span>⌘K</span></button><button type=\"button\" id=\"search\" aria-label=\"搜索文章\" title=\"搜索文章\"><svg viewBox=\"0 0 24 24\"><circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"m15 15 6 6\"/></svg></button>\n","<button type=\"button\" id=\"theme\" aria-label=\"切换昼夜主题\" title=\"切换昼夜主题\"><svg viewBox=\"0 0 24 24\"><path d=\"M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z\"/></svg></button></div>\n","</div></header>\n","<dialog id=\"find\"><form action=\"/#articles\"><label>搜索文章<input name=\"q\" type=\"search\" placeholder=\"标题、正文或标签…\" value=\"\" required autofocus></label>\n","<button class=\"btn\">搜索</button> <button type=\"button\" onclick=\"this.closest('dialog').close()\">取消</button></form></dialog>\n","<main>\n","<section class=\"wrap subpage channel ch-board\"><div class=\"channel-title\">\n","<div class=\"section-code\">08　/　GUESTBOOK</div><h1>留言板</h1><p>如果你愿意，留几句话给我。</p>\n","<svg class=\"channel-art\" viewBox=\"0 0 280 175\" aria-hidden=\"true\" stroke=\"currentColor\" fill=\"none\"><g transform=\"rotate(-9 140 85)\"><path d=\"M40 29H231V150H40Z\" fill=\"#ebf2ff\"/><path d=\"M40 150L136 63L231 150\" fill=\"#b3ceff\" stroke=\"#22469e\"/><path d=\"M40 29L136 110L231 29Z\" fill=\"#fff\" stroke=\"#22469e\"/><circle cx=\"136\" cy=\"101\" r=\"14\" fill=\"#ccff00\" stroke=\"#22469e\"/></g><path d=\"M175 33Q196 14 219 26T266 22M175 41Q196 22 219 34T266 30M175 49Q196 30 219 42T266 38\"/></svg>\n","</div><section id=\"discussion\">\n","<div id=\"responses\" data-topic=\"board\" data-author=\"DDDF152\">\n","<form id=\"respond\" hidden>\n","<input name=\"nickname\" maxlength=\"32\" aria-label=\"昵称\" placeholder=\"你的昵称\" required>\n","<textarea name=\"text\" maxlength=\"1500\" rows=\"4\" aria-label=\"内容\" placeholder=\"写下你的想法……\" required></textarea>\n","<button class=\"btn\">提交留言</button>\n","<small>审核后公开昵称和内容。本站用随机浏览器标识记录互动，在本页提醒你查看回复。请勿填写私人信息。</small></form>\n","<p role=\"status\">正在连接互动服务…</p><div id=\"responses-list\"></div>\n","<button type=\"button\" id=\"load-more\" hidden>查看更多</button></div>\n","</section>\n","</section></main>\n","<script id=\"backgrounds\" type=\"application/json\">{\"day\": [], \"night\": []}</script><script id=\"announcements\" type=\"application/json\">[]</script><script id=\"pet-lines\" type=\"application/json\">[\"\\u613f\\u4f60\\u4eca\\u5929\\u8bfb\\u5230\\u559c\\u6b22\\u7684\\u53e5\\u5b50\\u3002\", \"\\u7d2f\\u4e86\\u5c31\\u671b\\u4e00\\u671b\\u7a97\\u5916\\u5427\\u3002\"]</script>\n","<dialog id=\"lightbox\"><form method=\"dialog\"><button>关闭</button></form><img alt=\"\"><div class=\"actions\"><button data-photo-step=\"-1\">上一张</button><span></span><button data-photo-step=\"1\">下一张</button></div></dialog>\n","<dialog id=\"cmd-palette\" class=\"cmd-dialog\" aria-label=\"终端命令面板\">\n","<div class=\"cmd-head\"><span class=\"cmd-badge\">CMD // 152</span><input id=\"cmd-input\" type=\"search\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"搜索文章或输入指令（如：灵境、暗黑、随机、RSS）…\"><kbd>ESC</kbd></div>\n","<ul id=\"cmd-list\" class=\"cmd-list\" role=\"listbox\"></ul>\n","<div class=\"cmd-foot\"><span>↑↓ 选择</span><span>↵ 执行</span><span>⌘K / Ctrl+K 呼出</span></div>\n","</dialog>\n","<footer class=\"wrap gr-footer\">\n","<div class=\"foot-left\">\n","<svg class=\"globe-mark\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"18\" r=\"15\" stroke=\"currentColor\" stroke-width=\"1.3\"/><ellipse cx=\"18\" cy=\"18\" rx=\"7.5\" ry=\"15\" stroke=\"currentColor\" stroke-width=\"1.1\"/><path d=\"M3 18h30M5.5 10.5h25M5.5 25.5h25M18 3v30\" stroke=\"currentColor\" stroke-width=\"1\"/></svg>\n","<span class=\"px-meta\">© 2026 DDDF152 // THOUGHT ARCHIVE</span>\n","</div>\n","<div class=\"foot-right\">\n","<a class=\"foot-rss\" href=\"/rss.xml\" target=\"_blank\" rel=\"noopener\" title=\"RSS 2.0 订阅\">RSS ↗</a>\n","<span class=\"foot-code\" aria-hidden=\"true\">DF // 152</span>\n","<button type=\"button\" class=\"foot-top\" onclick=\"scrollTo({top:0,behavior:'smooth'})\">TOP ↑</button>\n","</footer>\n","</body></html>\n"],"paths":{"/messages/":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,13,13,21,22,23,13,13,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,13,49,50,13,51,52,13,53,54,55,56,57,58,59,60,61,13,13,62,63,64,65,13,66,67,68,69,70,13,71,72,73,74,13,13,75,76,77,78,13,79,75,80,81]}};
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

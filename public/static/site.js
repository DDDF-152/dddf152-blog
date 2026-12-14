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
  toggle.setAttribute('aria-pressed',String(root.dataset.theme === 'dark'));
  toggle.querySelector('path').setAttribute('d', root.dataset.theme==='dark'
    ? 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
    : 'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z');
};
syncTheme();
toggle.onclick=()=>{
  root.dataset.theme = root.dataset.theme==='dark' ? 'light' : 'dark';
  try{localStorage.theme=root.dataset.theme}catch{}
  syncTheme();
};
if(themeCard)themeCard.onclick=()=>toggle.click();
document.querySelector('#search').onclick=()=>{
  const field=document.querySelector('#front-search');
  if(field){field.focus();field.select()}
  else document.querySelector('#find').showModal();
};
setTimeout(()=>document.querySelector('.flash')?.remove(),4500);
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

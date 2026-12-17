<script setup>
import {ref,computed,onMounted,onUnmounted} from 'vue'
const target=document.querySelector('#articles')
const params=new URLSearchParams(location.search)
const term=['q','tag','date'].map(k=>params.get(k)?.trim()).filter(Boolean).join(' · ')
function filterLink(a){
  const url=new URL(a.href)
  for(const key of ['q','tag','date']){
    if(params.get(key))url.searchParams.set(key,params.get(key))
    else url.searchParams.delete(key)
  }
  return url.pathname+url.search+url.hash
}
const filters=Array.from(target.querySelectorAll('.filters a'),a=>({
  label:a.textContent,href:filterLink(a),key:new URL(a.href).searchParams.get('cat')||''
}))
const rows=Array.from(target.querySelectorAll('a.row'),a=>{
  const text=selector=>a.querySelector(selector)?.textContent||''
  return {href:a.getAttribute('href'),classes:a.className,category:filters.find(f=>f.key&&a.classList.contains(f.key))?.key,
    num:text('.row-idx'),label:text('.cat'),date:text('time'),duration:text('.read-dur'),demo:text('.meta small'),
    pinned:text('h3 small'),title:a.querySelector('h3').lastChild.textContent,cover:a.querySelector('img')?.getAttribute('src'),
    tags:Array.from(a.querySelectorAll('div > .tag-px'),t=>t.textContent)}
})
const category=ref('')
function sync(){
  const cat=new URLSearchParams(location.search).get('cat')
  category.value=filters.some(f=>f.key===cat)?cat:''
}
sync()
const visible=computed(()=>rows.filter(r=>!category.value||r.category===category.value))
function select(event,f){
  if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
  event.preventDefault()
  if(category.value!==f.key)history.pushState({},'',f.href)
  category.value=f.key
  target.scrollIntoView()
}
onMounted(()=>window.addEventListener('popstate',sync))
onUnmounted(()=>window.removeEventListener('popstate',sync))
target.replaceChildren()
</script>
<template>
  <Teleport to="#articles">
    <div class="listhead"><h2><span class="sec-num">05 //</span>文章列表</h2>
      <div class="filters"><a v-for="f in filters" :key="f.key" :class="{selected:f.key===category}" :href="f.href" @click="select($event,f)">{{ f.label }}</a></div>
    </div>
    <p v-if="term" style="overflow-wrap:anywhere">筛选结果 · {{ term }}　<a href="/#articles">清除筛选 ×</a></p>
    <a v-for="r in rows"  :key="r.href" :hidden="!!category&&r.category!==category" :class="r.classes" :href="r.href">
      <div class="meta"><span class="row-idx">{{ r.num }}</span><span class="cat">{{ r.label }}</span>
        <time>{{ r.date }}</time><span class="read-dur">{{ r.duration }}</span><small v-if="r.demo">{{ r.demo }}</small></div>
      <div><img v-if="r.cover" class="thumb" alt="" :src="r.cover" loading="lazy" decoding="async" fetchpriority="low">
        <h3><small v-if="r.pinned" class="tag-px">{{ r.pinned }}</small>{{ r.title }}</h3><span v-for="tag in r.tags" :key="tag" class="tag-px">{{ tag }}</span></div>
      <svg class="arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg>
    </a>
    <p v-if="!visible.length" class="empty">这里还没有符合条件的文章。 <a href="/#articles" @click="!term && select($event,filters[0])">查看全部</a></p>
  </Teleport>
</template>

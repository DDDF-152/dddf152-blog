<script setup>
import {ref,computed,onMounted,onUnmounted} from 'vue'
const target=document.querySelector('#articles')
const params=new URLSearchParams(location.search)
const term=['q','tag','date','series'].map(k=>params.get(k)?.trim()).filter(Boolean).join(' · ')
function filterLink(a){
  const url=new URL(a.href)
  for(const key of ['q','tag','date','series']){
    if(params.get(key))url.searchParams.set(key,params.get(key))
    else url.searchParams.delete(key)
  }
  return url.pathname+url.search+url.hash
}
const filters=Array.from(target.querySelectorAll('.filters a'),a=>({
  label:a.textContent,href:filterLink(a),key:new URL(a.href).searchParams.get('cat')||''
}))
for(const [key,label] of Object.entries({literature:'文学',thought:'哲思',cinema:'映像',people:'人物'})){
  if(!target.querySelector('a.row.'+key))continue
  const a=document.createElement('a');a.href='/?cat='+key+'#articles'
  filters.push({key,label,href:filterLink(a)})
}
function state(path){
  try{
    const item=JSON.parse(localStorage.getItem('df.read.'+path)||'{}')
    return item.percent>=97?'已读':item.percent>3?'读至 '+item.percent+'%':''
  }catch{return ''}
}
const modern=!!document.getElementById('folio-index')
const cap=ref(0)
function limit(e){cap.value=!modern||term?0:Number(e.detail?.layout?.limit)||0}
onMounted(()=>window.addEventListener('df-profile',limit))
onUnmounted(()=>window.removeEventListener('df-profile',limit))
const rows=Array.from(target.querySelectorAll('a.row'),a=>{
  const text=selector=>a.querySelector(selector)?.textContent||''
  const n=Number(a.dataset.words)
  return {subtitle:a.dataset.subtitle,progress:state(a.pathname),length:n?(n<500?'短记':n<2000?'短文':n<5000?'中篇':'长文'):'',href:a.getAttribute('href'),classes:a.className,category:filters.find(f=>f.key&&a.classList.contains(f.key))?.key,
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
    <a v-for="r in (cap>0?visible.slice(0,cap):visible)"  :key="r.href" :hidden="!!category&&r.category!==category" :class="r.classes" :href="r.href">
      <div class="meta"><span class="row-idx">{{ r.num }}</span><span class="cat">{{ r.label }}</span>
        <time>{{ r.date }}</time><span class="read-dur">{{ r.duration }} {{r.length!==r.label?r.length:""}}</span><small v-if="r.demo">{{ r.demo }}</small></div>
      <div><img v-if="r.cover" class="thumb" alt="" :src="r.cover" loading="lazy" decoding="async" fetchpriority="low">
        <h3><small v-if="r.pinned" class="tag-px">{{ r.pinned }}</small>{{ r.title }}</h3><div v-if="r.subtitle" class="row-sub">{{r.subtitle}}</div><small v-if="modern" class="read-state">{{r.progress}}</small><span v-for="tag in r.tags" :key="tag" class="tag-px">{{ tag }}</span></div>
      <svg class="arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg>
    </a>
    <button class="btn" v-if="cap>0&&visible.length>cap" @click="cap=0">查看全部 {{visible.length}} 篇</button>
    <p v-if="!visible.length" class="empty">这里还没有符合条件的文章。 <a href="/#articles" @click="!term && select($event,filters[0])">查看全部</a></p>
  </Teleport>
</template>

<script setup>
import {computed,ref} from 'vue'
const params=new URLSearchParams(location.search)
const value=k=>params.get(k)||''
const query=value('q').trim().toLocaleLowerCase()
const form=document.querySelector('.findrow'), target=document.querySelector('.timeline')
const index=JSON.parse(document.querySelector('#search-index')?.textContent||'{}')
const kind=ref(value('kind')),sort=ref(value('sort')),view=ref(value('view')),search=ref(value('q'))
const kinds=Array.from(form.querySelectorAll('[name="kind"] option'),o=>({key:o.value,label:o.textContent}))
const rows=Array.from(target.querySelectorAll('[data-entry]'),a=>({
  ...index[a.dataset.entry],id:a.dataset.entry,href:a.getAttribute('href'),date:a.querySelector('time').textContent,
  num:a.querySelector('.arch-idx').textContent,label:a.querySelector('small').textContent
}))
const visible=computed(()=>{
  const result=rows.filter(r=>(!kind.value||kind.value===r.kind)&&(!value('tag')||r.labels.includes(value('tag')))&&
    (!value('cat')||r.category===value('cat'))&&(!value('date')||r.day===value('date'))&&
    (!query||[r.title,r.summary,r.body,...r.labels].some(t=>t?.toLocaleLowerCase().includes(query))))
  return sort.value==='old'?result.reverse():result
})
function changeView(){
  const url=new URL(location.href)
  for(const [key,field] of Object.entries({sort,kind,view})){
    if(field.value)url.searchParams.set(key,field.value)
    else url.searchParams.delete(key)
  }
  history.replaceState(history.state,'',url)
  target.className=view.value==='grid'?'tiles':'timeline'
  for(const a of document.querySelectorAll('.taglist a')){
    const tag=new URL(a.href).searchParams.get('tag')
    const next=new URL(url)
    if(tag)next.searchParams.set('tag',tag)
    else next.searchParams.delete('tag')
    a.href=next.href
    if(value('tag')===(tag||''))a.setAttribute('aria-current','true')
  }
}
form.replaceChildren()
target.replaceChildren()
changeView()
</script>
<template>
  <Teleport :to="form">
    <input type="search" aria-label="搜索归档" name="q" v-model="search" placeholder="搜索标题、正文、标签">
    <select name="kind" aria-label="内容类型" v-model="kind" @change="changeView"><option v-for="k in kinds" :key="k.key" :value="k.key">{{ k.label }}</option></select>
    <select name="sort" aria-label="排序" v-model="sort" @change="changeView"><option value="">最新在前</option><option value="old">最早在前</option></select>
    <select name="view" aria-label="视图" v-model="view" @change="changeView"><option value="">时间轴</option><option value="grid">卡片网格</option></select>
    <input v-if="value('tag')" type="hidden" name="tag" :value="value('tag')"><button class="btn">查看</button>
  </Teleport>
  <Teleport :to="target">
    <template v-for="(r,i) in visible" :key="r.id">
      <h2 v-if="view!=='grid'&&(!i||visible[i-1].year!==r.year)">{{ r.year }}</h2>
      <a :href="r.href" :class="view==='grid'?'tile':'line'" :data-entry="r.id">
        <img v-if="view==='grid'&&r.cover" :src="r.cover" alt="" loading="lazy">
        <span class="arch-idx">{{ r.num }}</span> <time>{{ r.date }}</time> <small>{{ r.label }}</small> <strong>{{ r.title }}</strong>
        <span v-for="tag in r.labels" :key="tag" class="tag-px">#{{ tag }}</span>
        <p v-if="view==='grid'">{{ r.summary.slice(0,72) }}</p>
      </a>
    </template>
    <p v-if="!visible.length" class="empty">暂无匹配内容。 <a href="/archive/">清除筛选</a></p>
  </Teleport>
</template>

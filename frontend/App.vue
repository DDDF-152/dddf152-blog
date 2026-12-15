<script setup>
import {ref,onMounted,onUnmounted} from 'vue'
import Articles from './Articles.vue'
import Archive from './Archive.vue'
import Discussion from './Discussion.vue'
defineProps(['name','primary','more','home','archive','discussion'])
const path=location.pathname
const dark=ref(document.documentElement.dataset.theme==='dark')
const menu=ref(null), search=ref(''), open=ref(false)
const dialog=document.querySelector('#find')
dialog.replaceChildren()
function toggle(){
  const previous=dark.value
  dark.value=!previous
  document.documentElement.dataset.theme=dark.value?'dark':'light'
  try{localStorage.theme=document.documentElement.dataset.theme}catch{}
  window.themeChanged?.(previous)
}
function close(e){if(!menu.value?.contains(e.target))open.value=false}
onMounted(()=>{
  document.addEventListener('click',close)
  document.addEventListener('keydown',closeEscape)
})
function closeEscape(e){if(e.key==='Escape')open.value=false}
onUnmounted(()=>{
  document.removeEventListener('click',close)
  document.removeEventListener('keydown',closeEscape)
})
</script>
<template>
  <div class="wrap bar">
    <a class="brand" href="/">
      <svg viewBox="0 0 42 42" fill="none" aria-hidden="true">
        <circle cx="21" cy="21" r="16" stroke="currentColor" stroke-width="2.2"/>
        <circle cx="21" cy="21" r="5.5" fill="var(--lime)" stroke="currentColor" stroke-width="1.6"/>
        <path d="M21 1v7M21 34v7M1 21h7M34 21h7" stroke="currentColor" stroke-width="2"/>
      </svg>
      <span class="brand-word">{{ name }}</span><em class="brand-tag" aria-hidden="true">LOG.07</em>
    </a>
    <nav>
      <a v-for="item in primary" :key="item.href" :class="{'wide-nav':item.wide}" :href="item.href" :aria-current="path===item.href?'page':null">{{ item.text }}</a>
      <details ref="menu" id="explore" :open="open" @toggle="open=$event.target.open">
        <summary>探索</summary><div class="navgrid">
          <a v-for="item in more" :key="item.href" :href="item.href" :aria-current="path===item.href?'page':null">{{ item.text }}</a>
        </div>
      </details>
      <a href="/about/" :aria-current="path==='/about/'?'page':null">关于</a>
    </nav>
    <div class="tools">
      <button type="button" id="search" aria-label="搜索文章" title="搜索文章" @click="dialog.showModal()"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>
      <button type="button" id="theme" aria-label="切换昼夜主题" title="切换昼夜主题" :aria-pressed="dark" @click="toggle">
        <svg viewBox="0 0 24 24"><path :d="dark?'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2':'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z'"/></svg>
      </button>
    </div>
  </div>
  <Teleport to="#find">
    <form action="/archive/"><label>搜索文章<input v-model="search" name="q" type="search" placeholder="标题、正文或标签…" required autofocus></label>
      <button class="btn">搜索</button> <button type="button" @click="dialog.close()">取消</button>
    </form>
  </Teleport>
  <Articles v-if="home"/>
  <Archive v-if="archive"/>
  <Discussion v-if="discussion"/>
</template>

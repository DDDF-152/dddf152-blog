<script setup>
import {ref,onMounted,onUnmounted} from 'vue'
import {community} from './community.js'
const box=document.querySelector('#responses')
const like=document.querySelector('#reaction')
const controller=new AbortController()
const {id,api}=community(box.dataset.topic,controller.signal)
const comments=ref([]),alerts=ref([]),more=ref(false),ready=ref(false),loading=ref(false)
const nickname=ref(''),text=ref(''),posting=ref(false),liking=ref(false)
const status=ref('正在连接互动服务…'),liked=ref(false),count=ref(Number(like?.dataset.existing||0))
const secret=ref(false),votes=ref([]),replyTo=ref(null),website=ref(''),avatar=ref('')
function voteInfo(target,vote){return votes.value.find(x=>x.target===target&&x.vote===vote)}
async function choose(target,vote){
  try{votes.value=(await api({action:'vote',message:target,vote:voteInfo(target,vote)?.mine?'':vote})).votes}
  catch(e){status.value=e.message}
}
function reply(item){replyTo.value=item;document.querySelector('#respond textarea')?.focus()}
function update(data){
  if(data.votes)votes.value=data.votes
  liked.value=!!data.liked
  count.value=Number(data.count||0)+Number(like?.dataset.existing||0)
}
async function load(){
  if(loading.value)return
  loading.value=true
  try{
    const data=await api(undefined,comments.value.at(-1)?.id)
    if(!Array.isArray(data.items))throw Error('互动服务暂不可用。')
    if(!ready.value){update(data);alerts.value=data.alerts||[]}
    comments.value.push(...data.items)
    ready.value=true
    more.value=!!data.more
    status.value=''
  }catch(e){status.value=e.message}
  finally{loading.value=false}
}
async function submit(){
  if(posting.value)return
  posting.value=true
  try{
    await api({action:'message',nickname:nickname.value,text:text.value,private:secret.value,replyTo:replyTo.value?.id,website:website.value,avatar:avatar.value})
    replyTo.value=null
    text.value=''
    status.value=secret.value?'已私下送达，仅站长可见。':'已经收到，博主审核后会公开显示。'
  }catch(e){status.value=e.message}
  finally{posting.value=false}
}
async function react(){
  if(liking.value||!ready.value||!id)return
  liking.value=true
  try{update(await api({action:'like',liked:!liked.value}))}
  catch(e){status.value=e.message}
  finally{liking.value=false}
}
async function read(){
  try{await api({action:'seen',through:alerts.value[0].id});alerts.value=[]}
  catch(e){status.value=e.message}
}
box.replaceChildren()
if(like)like.remove()
onMounted(load)
onUnmounted(()=>controller.abort())
</script>
<template>
  <Teleport v-if="like" to="#interaction">
    <button id="reaction" class="btn" type="button" :data-existing="like.dataset.existing" :aria-pressed="liked"
      :disabled="!id||!ready||liking" :title="id?'':'允许本站使用本地存储后即可点赞。'" @click="react">{{ liked?'♥ 已赞':'♡ 点赞' }} · {{ count }}</button>
  </Teleport>
  <Teleport to="#responses">
    <div v-if="like&&ready&&id" class="feel"><span>读完此文</span><button v-for="v in ['共鸣','疑惑','沉思','悲伤','惊喜']" :key="v" :aria-pressed="!!voteInfo(0,v)?.mine" @click="choose(0,v)">{{v}} {{voteInfo(0,v)?.total||''}}</button></div>
    <aside v-if="alerts.length"><strong>博主回复了你</strong>
      <blockquote v-for="a in alerts" :key="a.id">{{ a.reply }}</blockquote>
      <button class="btn" @click="read">标为已读</button>
    </aside>
    <form id="respond" v-show="ready" @submit.prevent="submit">
      <input name="nickname" v-model="nickname" maxlength="32" aria-label="昵称" placeholder="你的昵称" required>
      <input type="url" v-model="website" placeholder="个人网站（选填，https://）" aria-label="个人网站" maxlength="300">
      <input type="url" v-model="avatar" placeholder="头像网址（选填，https://）" aria-label="头像网址" maxlength="300">
      <button type="button" v-if="replyTo" @click="replyTo=null">回复 {{replyTo.nickname}} ×</button>
      <textarea name="text" v-model="text" maxlength="1500" rows="4" aria-label="内容" placeholder="写下你的想法……" required></textarea>
      <label class="whisper"><input type="checkbox" v-model="secret"> 仅博主可见</label>
      <button class="btn" :disabled="posting">提交{{ like?'评论':'留言' }}</button>
      <small>公开留言审核后展示昵称、内容与选填链接。本站用随机浏览器标识记录互动，在本页提醒你查看回复。请勿填写私人信息。</small>
    </form>
    <p role="status">{{ status }}</p>
    <div id="responses-list">
      <div class="comment" :id="'msg-'+item.id" v-for="item in comments" :key="item.id">
        <img v-if="item.avatar" class="guest-avatar" loading="lazy" referrerpolicy="no-referrer" :src="item.avatar" alt="">
        <a v-if="item.website" :href="item.website" target="_blank" rel="nofollow ugc noopener noreferrer">{{item.nickname}} ↗</a><b v-else>{{ item.nickname }}</b>
        <a v-if="item.parent" :href="'#msg-'+item.parent">　回复 #{{item.parent}}</a><time>{{ new Date(item.created*1000).toLocaleDateString('zh-CN') }}</time>
        <p style="white-space:pre-wrap">{{ item.body }}</p>
        <button type="button" @click="reply(item)">回复 #{{item.id}}</button>　<button v-if="id" @click="choose(item.id,'喜欢')">{{voteInfo(item.id,'喜欢')?.mine?'♥':'♡'}} {{voteInfo(item.id,'喜欢')?.total||''}}</button>
        <blockquote v-if="item.reply" style="white-space:pre-wrap"><strong>{{ box.dataset.author }} · 博主回复　</strong>{{ item.reply }}</blockquote>
      </div>
    </div>
    <button v-if="more||(!ready&&!loading)" type="button" id="load-more" :disabled="loading" @click="load">{{ ready?'查看更多':'重新连接' }}</button>
  </Teleport>
</template>

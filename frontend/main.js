import {createApp} from 'vue'
import App from './App.vue'

// The static site and Worker supply the same public HTML, including live D1 rows.
// Read only data and text. Never compile user-generated markup as a Vue template.
let app
function mount(){
  const header=document.querySelector('header')
  const links=selector=>Array.from(header.querySelectorAll(selector),a=>({
    href:a.getAttribute('href'),text:a.textContent
  }))
  const props={
    name:header.querySelector('.brand-word').textContent,
    primary:links('nav > a'),
    home:!!document.querySelector('#articles .filters'),
    discussion:!!document.querySelector('#responses')
  }
  app=createApp(App,props)
  app.mount(header)
  window.remountBlog()
}
window.mountPublicPage=mount
window.unmountPublicPage=()=>{app.unmount();window.disposeBlog()}
mount()

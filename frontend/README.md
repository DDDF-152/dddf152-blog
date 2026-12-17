# DDDF152 · Vue 3 前端

公开页先显示预渲染 HTML。Vue 负责导航、主题、搜索、文章列表、评论、留言和点赞。文章正文由 Cloudflare Worker 输出，旧网址继续有效。后台和数据库独立运行。

## 修改组件

- App.vue 负责页头、探索菜单、搜索弹窗和主题。
- Articles.vue 负责首页分类和搜索结果。旧归档链接由 Worker 转到相应的内容。
- Discussion.vue 和 community.js 负责文章互动、留言及回复通知。
- main.js 负责从公开页面读取初始内容。切页时 navigation.js 先卸载 Vue 组件，再挂载新页面。

## 从 GitHub 仓库构建

在仓库根目录执行以下命令。

```sh
npm ci --prefix frontend
npm run build --prefix frontend
```

提交 frontend 源文件和生成的 public/static/blog.js。部署使用预先构建的文件，浏览器无需访问第三方脚本服务。

在本机 Django 工程中，先运行 npm run build:blog，再运行原来的静态发布命令。发布会把 Vue 源码复制到 frontend 目录，网站只提供 public 目录的文件。

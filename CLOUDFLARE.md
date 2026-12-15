# DDDF152 博客部署指南

GitHub 保存发布文件。文章在本机写作，日常更新时重新生成静态站。以下操作在你决定公开网站时才需要做。先检查示例文章、图片、音乐及其使用权限。请勿把本机数据库、备份或管理口令放到仓库。

## 已上线后如何写文章

打开 `/api/manage/`，用已有管理口令进入后台。首次打开文章列表时，服务自动在 D1 中创建 `online_posts` 表，原来的互动数据会保留。

1. 在「我的文章」点击「＋ 写文章」，填写标题和正文。支持 Markdown、封面、标签和摘要。插图可以粘贴或上传，每张最多 5 MB，支持 PNG、JPG、GIF 和 WebP。
2. 点击「保存草稿」或按 Ctrl+S 保存到云端。离开页面前请确认保存成功。修改已发布的文章时，保存草稿会保留当前公开版本。
3. 点击「公开发布」或「发布更新」。读者可立即从首页、归档和随机阅读进入文章。无需再次提交 GitHub。网站主题及本机导出的文章仍由 GitHub 部署。
4. 「撤回」保留稿件并关闭公开访问。「删除」移除在线稿件及其公开版本。未在其他公开文章中使用的图片无法再通过公开链接读取，R2 文件仍会保留。
5. 在线文章单独存储于 D1，插图存放于私有 R2 桶的 `writing/` 下。请单独备份这两处数据。在线稿件不会自动下载至 Django 写作后台，也不包含在 GitHub 备份里。

## 1. 准备资源

安装 Node.js 24。在 Windows 解压完整发布包或下载 GitHub 仓库，在含有 `wrangler.jsonc` 的文件夹地址栏输入 `powershell`，回车。运行下面的登录命令，在浏览器里确认 Cloudflare 账号。

```powershell
npx.cmd wrangler@4 login
npx.cmd wrangler@4 whoami
```

在 Cloudflare 控制台核对各服务用量和费用。R2 若要求开通或添加付款方式，决定接受后再继续。按需逐行运行，已有的资源直接复用。升级旧版时务必沿用原来的 D1 数据库和管理口令。

```powershell
npx.cmd wrangler@4 d1 create dddf152-interactions
npx.cmd wrangler@4 kv namespace create dddf152-cache
npx.cmd wrangler@4 r2 bucket create dddf152-images
npx.cmd wrangler@4 queues create dddf152-notifications
```

用记事本打开 `wrangler.jsonc`，保留引号。用 D1 的 database_id 替换 `REPLACE_WITH_D1_DATABASE_ID`，用 KV 返回的 id 替换 `REPLACE_WITH_KV_NAMESPACE_ID`。R2 和队列按上面的名称连接。保持存储桶私有。

如果从本地写作项目反复生成发布包，把这两个编号分别单独保存到 `static_service/database-id.txt` 和 `static_service/kv-id.txt`，以后导出会自动填写。不要在这些文件中填写任何密钥。

## 2. 初始化并发布

先检查打包。已有数据时先在仓库之外备份 D1，再执行建表命令。建表脚本可以重复运行，保留已有评论和点赞。

```powershell
npx.cmd wrangler@4 deploy --dry-run
npx.cmd wrangler@4 d1 execute dddf152-interactions --remote --file=service/schema.sql
```

以下第一条命令会发布网站。首次部署后立即执行第二条，按提示粘贴密码管理器生成的至少 32 位随机字母和数字。妥善保管，勿复用本机口令。已设置过的站点可跳过第二条。

```powershell
npx.cmd wrangler@4 deploy
npx.cmd wrangler@4 secret put ADMIN_KEY
```

## 3. 检查网站

1. 在部署网址后加 `/api/manage/`，输入管理口令，点击「同步文章和图片」。可用「刷新状态」核对数量。定时任务每 15 分钟补同步一批并重试未送达通知。
2. 打开 `/api/articles` 查看文章列表。D1 保存公开文章、作者、匿名读者及互动记录。KV 按发布版本缓存文章接口 15 分钟。随机阅读可在接口暂不可用时使用静态列表。
3. R2 存放发布包里的 JPG、PNG、WebP 和 GIF。未同步或读取失败时使用静态原图。外部图床链接保持原样。
4. 用另一个浏览器点赞和留言。管理员刷新后可见队列送达的站内通知。审核并公开回复后，读者回到原浏览器的对应页面可见提醒。昵称与浏览器标识用于关联互动，清除站点数据或换设备后身份会变化。没有跨设备登录或邮件推送。
5. 日常改稿后部署整套新版，再同步并核对文章数。撤稿会从新版页面和公开文章接口移除内容。历史 D1 记录、R2 对象、旧发布包和 Git 历史不会自动清除。

更多说明见 [Workers 配置](https://developers.cloudflare.com/workers/wrangler/configuration/)、[D1](https://developers.cloudflare.com/d1/cli-commands/)、[R2](https://developers.cloudflare.com/r2/)、[KV](https://developers.cloudflare.com/kv/) 和 [Queues](https://developers.cloudflare.com/queues/get-started/)。

## 音乐馆

打开 /api/manage/，使用原管理口令登录。在「音乐管理」点「管理曲库」，点「＋ 添加歌曲」或搜索已有曲目并编辑。首次进入曲库时系统将公开歌单快照写入 D1 的 music_library 表。未进入前，访客直接读取发布包中的初始歌单。后台修改独立于 GitHub，更新网站不会覆盖曲库。

- 音频可选 MP3、M4A、FLAC、OGG 或 WAV，单个文件最大 60 MB，浏览器支持的编码可能不同。封面支持 PNG、JPG、GIF、WebP，最大 5 MB。上传文件与封面使用现有 R2 桶的 music/ 目录。请只使用有权公开播放的内容。
- 也可使用 HTTPS 音频直链或网易云歌曲数字 ID。填写带时间戳的 LRC 或导入 UTF-8 歌词文件可同步高亮。排序权重大的歌曲靠前。保存后刷新前台即可生效。
- 在「网易云歌单 · 导入与同步」粘贴公开歌单链接或数字 ID。点「同步」手动更新，单次最多 3000 首。只读取公开的曲目资料，不复制音乐。外链不可用时可跳转网易云或切换至站内试听。平台接口受限时会保留原曲库。单曲编辑优先于导入信息，勾选「暂不公开」可以隐藏曲目。
- 移除曲目不会删除 R2 中的原始文件，备份时应同时保存 D1 与 R2。KV 按版本缓存公开歌单 15 分钟。正在打开的页面刷新后可读取最新版本。
- 首页点队列图标调节音量、移除队列项或恢复全部。音乐馆支持按歌单和搜索结果播放。播放中点击同站导航会保持音频。刷新、新标签页或切换域名时无法保持同一个音频实例，浏览器可能要求重新点击播放。


# apis：文档源码

`docs/` 下的 HTML 是生成出来的，**不要直接改**。改这里，然后跑一次生成命令。

## 目录

```
apis/
├── site.json            站点常量：站点名、版本号、协议、仓库 / npm 链接、高亮 class 名
├── components.json      组件清单（唯一事实源）：分类 + 每个组件的 tag / 名称 / 路径
├── build.mjs            生成器（零依赖，只用 Node 内置模块）
├── layouts/page.html    页面骨架：head、body 分区、主容器
├── partials/            每页共用的片段
│   ├── topbar.html        顶栏 / 左侧导航栏
│   ├── mobile.html        小屏抽屉
│   ├── sidebar.html       文档目录树（组件部分由 components.json 生成）
│   ├── footer.html        页脚
│   └── scripts.html       页面底部脚本
└── pages/               每个页面只有自己的正文
    code components/index.html                     → docs/components/index.html（总览，卡片墙由清单生成）
    components/form/switch.html                    → docs/components/form/switch.html
    components/feedback/popup.html
    components/media/swiper.html
    guide/{installation,usage,api,changelog}.html
    index.html                                     → docs/index.html
```

组件页的**分类目录**必须与 `components.json` 里的 `category` 一致，链接由清单拼出来，对不上会在生成时报死链。

## 改东西时去哪儿

| 想改的内容 | 改哪个文件 |
| --- | --- |
| 某页正文 | `pages/` 下对应文件 |
| 组件分类、顺序、名称 | `components.json`（侧边栏、总览页、首页表格、上下页全跟着变） |
| 「开始」组的导航项 | `partials/sidebar.html`、`partials/topbar.html`、`partials/mobile.html` |
| 页脚布局、生态外链 | `partials/footer.html` |
| 站点标题、描述、favicon | `layouts/page.html` 的 head 部分 |
| 版本号、协议、GitHub 仓库、npm 地址、站点名 | `site.json` |
| 页面样式 | `docs/assets/css/docs.css`（`assets/` 是手写的，不参与生成） |
| 页面里的实时 demo | `docs/assets/js/demos.js`（只有 `ui-switch` / `ui-popup` / `ui-swiper` 三个） |

新增组件 = 在 `components.json` 里加一条 + 在 `pages/components/<分类>/<slug>.html` 建页面 + 在 `demos.js` 加一个 demo。
`{{componentPager}}` 会自动接上前后页，不用手写 `nav.pager`。

## 命令

```bash
npm run docs                      # 生成 docs/
npm run docs:dev                  # 生成 + 本地预览：http://localhost:20001/docs/ （改 apis 自动重建）
node apis/build.mjs --check       # 只检查站内死链，不动文件
```

预览必须以**仓库根目录**为服务器根：页面里的 demo 会去 `../node_modules`、`../src` 取真实源码，
服务根设在 `docs/` 只会拿到 404。`npm run docs:dev` 已经按这个前提起好了服务器；
换工具的话，在仓库根跑 `oipage-cli serve -p 20001` 或 `python3 -m http.server 20001`，再打开 `/docs/index.html` 也一样。

首次预览前记得 `npm install`，否则 demo 里的 `oipage` 解析不到。

## 页面写法

- 首行是 front-matter：`<!--meta { "title": "…", "desc": "…", "section": "guide", "demos": false }-->`
  - `section`：当前页属于哪一组导航，给 `{{in:…}}` 用
  - `demos`：是否需要底部演示脚本（`{{#if demos}}` 包住的 runtime.js）
- 正文里 `{{base}}` 表示「到站点根的相对前缀」，页面在第几级目录都不用改；
  资源的 `?v=` 由生成器算指纹，不用手写版本号。
- 代码示例里出现 `{{ }}` 这种像模板的写法，用 `{{#raw}}…{{/raw}}` 包住，会原样输出。

## 导航高亮

导航项的 class 三选一：

- `class="{{active:guide/installation.html}}"`：只有这一页高亮
- `class="{{in:components}}"`：`section` 为 `components` 的页面都高亮
- `class="{{on:guide/a.html|guide/b.html}}"`：列出的页面高亮（不规则分组用这个）

## 生成时还会做什么

- 每个产物顶部插一条「本文件由 apis 生成」的注释横幅。
- 检查站内 href / src 是否指向存在的文件、有没有从首页点不到的孤立页；
  `--strict` 下有告警以退出码 1 结束，可以挂进 CI。

## 发布到 GitHub Pages

`docs/` 本身就是可直接托管的静态站点，仓库 Settings → Pages 选 `main` 分支的 `/docs` 目录即可，
地址是 <https://handless-ui.github.io/LL-UI/>。页面之间的链接全是相对路径，不需要额外配置 base。
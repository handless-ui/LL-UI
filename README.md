# LL-UI

**跨端的 WebComponents 组件库** —— 没有框架、没有编译产物、没有 CSS 文件，44 个自定义元素开箱即用。

<p>
    <a href="https://zxl20070701.github.io/toolbox/#/npm-download?packages=ll-ui&interval=7">
        <img src="https://img.shields.io/npm/dm/ll-ui.svg" alt="downloads">
    </a>
    <a href="https://www.npmjs.com/package/ll-ui">
        <img src="https://img.shields.io/npm/v/ll-ui.svg" alt="Version">
    </a>
    <a href="https://github.com/handless-ui/LL-UI" target="_blank">
        <img alt="GitHub repo stars" src="https://img.shields.io/github/stars/handless-ui/LL-UI?style=social">
    </a>
</p>

<img src="./docs/assets/img/home.png" alt="LL-UI 文档首页" width="100%">

📖 在线文档：**https://handless-ui.github.io/LL-UI/**

## 为什么是它

LL-UI 用浏览器原生的 `customElements` 写组件：`<ui-switch>` 就是一个 HTML 标签，
React、Vue、原生页面都认，没有框架绑定，也没有需要构建的产物。

| | |
| --- | --- |
| **标签即 API** | 状态写在 `attribute` 上，改标签就改界面，用户操作也会把值写回标签 |
| **零构建产物** | npm 包里只有 `src/`，`import` 的就是源码，没有 `dist/` |
| **一份依赖** | 只用 `oipage` 的 `setStyle` 与 `animation`，不引入任何 UI 框架 |
| **样式写在 JS 里** | 包内没有 CSS 文件，不需要额外引入样式 |
| **跨端可用** | Web 标准组件，Electron / Tauri / 移动端 WebView 同样能用 |

## 组件

共 39 个组件（44 个自定义元素），分基础、布局、表单、数据展示、反馈、导航、媒体七类，
完整清单见[组件总览](https://handless-ui.github.io/LL-UI/components/)：

| 自定义元素 | 值 | 事件 | 说明 |
| --- | --- | --- | --- |
| `<ui-switch>` | `"on"` / `"off"` | `input`、`change` | 开关，点击切换，`detail.value` 回传新状态 |
| `<ui-popup>` | `"on"` / `"off"` | — | 全屏弹层，内容与关闭逻辑由宿主自己写 |
| `<ui-swiper>` | 索引数字，默认 `0` | `input`、`change` | 轮播，子元素是 `<ui-swiper-item>`，支持拖拽与自动轮播 |

> 所有组件的样式都用 `oipage` 的 `setStyle` 写在 JS 里，按内容需要放在 shadow DOM 或 light DOM。

有两处和「直觉」不太一样，先记下可以少踩坑：

- 值只认 `value` 属性。`el.value = "on"` 和 `setAttribute("value", "on")` 等价（组件内部做了 property ↔ attribute 同步），但外部赋值只同步界面，不派发事件。
- 事件不冒泡（`bubbles: false, composed: false`），监听必须挂在元素自己身上。

## 安装

```bash
npm install --save ll-ui
```

`oipage` 会作为依赖自动装上，请保持 `1.5.x`（2.x 改了目录结构，组件里的 import 路径会失效）。

```js
// 一次性注册全部自定义元素
import "ll-ui";
```

```js
// 或者只注册其中一个
import Switch from "ll-ui/src/Switch/index.js";

window.customElements.define("ui-switch", Switch);
```

```html
<ui-switch value="on"></ui-switch>

<!-- Swiper 需要宿主给高度 -->
<ui-swiper value="0" style="display:block;height:180px">
    <ui-swiper-item>1</ui-swiper-item>
    <ui-swiper-item>2</ui-swiper-item>
</ui-swiper>
```

## 浏览器里直接用（CDN）

组件源码里有 `import "oipage/web/style/index.js"` 这样的裸模块名，浏览器不认，
所以要先用 import map 把 `oipage/` 指到 CDN，再引入 `ll-ui@latest`：

```html
<script type="importmap">
{
    "imports": {
        "oipage/": "https://unpkg.com/oipage@1.5.0/"
    }
}
</script>

<script type="module">
    import "https://unpkg.com/ll-ui@latest/src/index.js";
</script>
```

## 文档

完整文档是一套静态站点，发布在 GitHub Pages 上，从 [handless-ui.github.io/LL-UI](https://handless-ui.github.io/LL-UI/) 打开：

- [概览](https://handless-ui.github.io/LL-UI/) —— 能力一览与实时预览
- [安装与引入](https://handless-ui.github.io/LL-UI/guide/installation.html) —— 环境要求、全局 / 单独引入、import map
- [使用方式](https://handless-ui.github.io/LL-UI/guide/usage.html) —— attribute、事件、shadow DOM 边界、跨框架用法
- [API 规范](https://handless-ui.github.io/LL-UI/guide/api.html) —— 命名、value 语义、事件时序、样式边界、TS 现状
- [组件总览](https://handless-ui.github.io/LL-UI/components/) —— 39 个组件的清单与实时预览
- [Switch 开关](https://handless-ui.github.io/LL-UI/components/form/switch.html)
- [Popup 弹层](https://handless-ui.github.io/LL-UI/components/feedback/popup.html)
- [Swiper 轮播](https://handless-ui.github.io/LL-UI/components/media/swiper.html)
- [更新日志](https://handless-ui.github.io/LL-UI/guide/changelog.html)

站点是生成出来的：页面源码在 `apis/`（页面、模板、组件清单），产物在 `docs/`。
改文档请改 `apis/`，然后重新生成，**不要直接编辑 `docs/*.html`**。

```bash
npm run docs        # 生成 docs/
npm run docs:dev    # 生成 + 本地预览 http://localhost:20001/docs/
```

预览必须在 HTTP 下打开（`file://` 加载不了 ES module）；地址上加 `?cdn=1` 可以强制走 CDN 上的 `ll-ui@latest` 与 `oipage@1.5.0`，用来验证发布版。

## 本地开发

```bash
npm run dev
# 打开 http://localhost:20000/docs/index.html
```

此时文档里的 demo 走本地 `node_modules/oipage` 与仓库里的 `src/`，改源码刷新即生效。

`examples/` 下是每个组件的独立示例页（不参与文档生成，也不进 npm 包），入口是 `examples/index.html`，同样需要先装依赖。

## 版权

MIT License

Copyright (c) [zxl20070701](https://zxl20070701.github.io/notebook/home.html) 走一步，再走一步

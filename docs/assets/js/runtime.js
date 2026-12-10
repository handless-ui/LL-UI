/* Runtime loader — LL-UI 文档
 *
 * LL-UI 是纯 ESM 的 WebComponents 库，浏览器里直接 import src 即可，没有构建产物。
 * 它依赖 oipage 的 setStyle / animation，因此用 import map 把裸模块名 "oipage/"
 * 映射到文档站内置的同源 vendor（docs/assets/vendor/oipage/）。
 *
 * 为什么本地化：GitHub Pages 只发布 docs/ 目录，线上子路径为 /LL-UI/；
 * 走 unpkg / jsdelivr 等外部 CDN 会受版本漂移、CORS、网络与浏览器缓存影响。
 * 构建时 apis/build.mjs 会把 node_modules/oipage/web、仓库 src/、examples/assets/
 * 同步到 docs/assets/vendor/，本地预览与线上行为完全一致。
 *
 * file:// 下浏览器不允许加载 ES module，所以这个站点需要静态服务器
 * （例如 npm run docs:dev，或在仓库根跑 python3 -m http.server 20001）。
 */
(function () {
    "use strict";

    var script = document.currentScript;
    var base = (script && script.getAttribute("data-base")) || "";
    var demo = (script && script.getAttribute("data-demo")) || "assets/js/demos.js";

    function abs(p) {
        return new URL(base + p, document.baseURI).href;
    }

    // 从 runtime.js 自身的 ?v= 指纹取版本，透传给 demos.js，发布后自动破缓存
    var ver = "";
    if (script && script.src) {
        try {
            ver = new URL(script.src).searchParams.get("v") || "";
        } catch (e) {
            ver = "";
        }
    }
    function withVer(url) {
        if (!ver) return url;
        return url + (url.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(ver);
    }

    // import map 前缀映射不能带 query（后缀会拼到 query 里），所以 oipage base 保持干净
    var OIPAGE_BASE = abs("assets/vendor/oipage/");
    var ENTRY_URL = withVer(abs("assets/vendor/ll-ui/src/index.js"));
    var DEMO_URL = withVer(abs(demo));

    function banner(text) {
        var el = document.createElement("div");
        el.style.cssText = "margin:24px auto;max-width:760px;padding:16px 18px;border-radius:10px;" +
            "background:#fff7e6;border:1px solid #f0c36d;color:#7a4f01;font-size:13.5px;line-height:1.7";
        el.textContent = text;
        (document.querySelector("main") || document.body).appendChild(el);
    }

    if (location.protocol === "file:") {
        banner("这个文档站需要在 HTTP 下运行：浏览器不允许 file:// 页面加载 ES module。" +
            "在项目根目录起一个静态服务器（例如 npm run docs:dev 或 python3 -m http.server 20001），" +
            "然后打开 http://localhost:20001/docs/index.html。");
        return;
    }

    function load() {
        // import map 必须在任何 module 加载前注入；本页其余脚本都是 classic script
        var map = document.createElement("script");
        map.type = "importmap";
        map.textContent = JSON.stringify({ imports: { "oipage/": OIPAGE_BASE } });
        document.head.appendChild(map);

        return import(ENTRY_URL)
            .then(function () { return import(DEMO_URL); })
            .catch(function (err) {
                console.error("[docs] module load failed:", err);
                banner("组件没加载成功：" + (err && err.message ? err.message : err) +
                    "。请先在仓库根运行 npm run docs 重新生成 docs/assets/vendor，" +
                    "并确认页面通过 HTTP 访问（不要直接双击打开 html）。");
            });
    }

    load();
})();

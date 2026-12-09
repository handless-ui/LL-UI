/* Runtime loader — LL-UI 文档
 *
 * LL-UI 是纯 ESM 的 WebComponents 库，浏览器里直接 import src 即可，没有构建产物。
 * 它依赖 oipage 的 setStyle / animation，因此必须用 import map 把裸模块名
 * "oipage/" 映射到真实地址：
 *   · 本地（localhost / 127.0.0.1）→ 项目自身的 node_modules，直接跑源码
 *   · 线上 → CDN（unpkg → jsdelivr → npmmirror 依次降级）
 *   · ?cdn=1 强制走 CDN
 *
 * file:// 下浏览器不允许加载 ES module，所以这个站点需要静态服务器
 * （文档里的示例命令是 http://localhost:20000/docs/index.html）。
 */
(function () {
    "use strict";

    var script = document.currentScript;
    var base = (script && script.getAttribute("data-base")) || "";
    var demo = (script && script.getAttribute("data-demo")) || "assets/js/demos.js";

    var isLocalHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(location.hostname);
    var forceCdn = /[?&]cdn=1/.test(location.search);
    var preferLocal = isLocalHost && !forceCdn;

    /* oipage 版本锁 1.5.0：ll-ui 的依赖声明是 ^1.5.0，npm 上的 2.x 不兼容 */
    var OIPAGE_VERSION = "1.5.0";

    function oipageCandidates() {
        return [
            "https://unpkg.com/oipage@" + OIPAGE_VERSION + "/",
            "https://cdn.jsdelivr.net/npm/oipage@" + OIPAGE_VERSION + "/",
            "https://registry.npmmirror.com/oipage/" + OIPAGE_VERSION + "/files/"
        ];
    }

    function entryCandidates() {
        return [
            "https://unpkg.com/ll-ui@latest/src/index.js",
            "https://cdn.jsdelivr.net/npm/ll-ui@latest/src/index.js",
            "https://registry.npmmirror.com/ll-ui/latest/files/src/index.js"
        ];
    }

    /* 本地：站点根就是项目根（oipage-cli serve / 任意静态服务器） */
    var LOCAL_MAP = "/node_modules/oipage/";
    var LOCAL_ENTRY = "/src/index.js";

    function banner(text) {
        var el = document.createElement("div");
        el.style.cssText = "margin:24px auto;max-width:760px;padding:16px 18px;border-radius:10px;" +
            "background:#fff7e6;border:1px solid #f0c36d;color:#7a4f01;font-size:13.5px;line-height:1.7";
        el.textContent = text;
        (document.querySelector("main") || document.body).appendChild(el);
    }

    if (location.protocol === "file:") {
        banner("这个文档站需要在 HTTP 下运行：浏览器不允许 file:// 页面加载 ES module。" +
            "在项目根目录起一个静态服务器（例如 oipage-cli serve -p 20000 或 python3 -m http.server 20000），" +
            "然后打开 http://localhost:20000/docs/index.html。");
        return;
    }

    function pick(urls) {
        var i = 0;
        function next() {
            if (i >= urls.length) return Promise.reject(urls[0]);
            var url = urls[i++];
            return fetch(url, { method: "GET", cache: "no-store" })
                .then(function (res) {
                    if (!res.ok) throw new Error(res.status);
                    return url;
                })
                .catch(function () { return next(); });
        }
        return next();
    }

    function load(entryUrl, oipageBase) {
        var map = document.createElement("script");
        map.type = "importmap";
        map.textContent = JSON.stringify({ imports: { "oipage/": oipageBase } });
        document.head.appendChild(map);

        /* classic script 里的 import() 以脚本自身 URL 为基准，
           所以这里统一用 document.baseURI 解析成绝对地址 */
        var demoUrl = new URL(base + demo, document.baseURI).href;

        return import(new URL(entryUrl, document.baseURI).href)
            .then(function () { return import(demoUrl); })
            .catch(function (err) {
                console.error("[docs] module load failed:", err);
                banner("组件没加载成功：" + (err && err.message ? err.message : err) +
                    "。请确认页面通过 HTTP 访问，并且网络能取到 oipage 与 ll-ui。");
            });
    }

    if (preferLocal) {
        load(LOCAL_ENTRY, LOCAL_MAP);
    } else {
        pick(oipageCandidates().map(function (u) { return u + "package.json"; }))
            .then(function (pkgUrl) { return pkgUrl.replace(/package\.json$/, ""); })
            .catch(function () { return oipageCandidates()[0]; })
            .then(function (oipageBase) {
                return pick(entryCandidates())
                    .catch(function () { return entryCandidates()[0]; })
                    .then(function (entryUrl) { load(entryUrl, oipageBase); });
            });
    }
})();

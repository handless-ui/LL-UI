/* 文档交互：复制、以及给自定义元素补键盘可达性 */
(function () {
    "use strict";

    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        }
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) { }
        document.body.removeChild(ta);
        return Promise.resolve();
    }

    document.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-copy]");
        if (!btn) return;

        var text = btn.getAttribute("data-copy");
        if (!text) {
            var scope = btn.closest(".install, .code");
            var codeEl = scope && scope.querySelector("code, pre");
            text = codeEl ? codeEl.innerText : "";
        }

        copyText(text).then(function () {
            var label = btn.textContent;
            btn.textContent = "已复制";
            setTimeout(function () { btn.textContent = label; }, 1200);
        });
    });

    /* 自定义元素默认不可聚焦：给演示区里的 switch 补 tabindex，让键盘也能用 */
    function enhance() {
        document.querySelectorAll("ui-switch").forEach(function (el) {
            if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var el = event.target;
        if (el && el.tagName === "UI-SWITCH") {
            event.preventDefault();
            el.click();
        }
    });

    enhance();
    new MutationObserver(enhance).observe(document.body, { childList: true, subtree: true });
})();

/* ------------------------------------------------------------ 明 / 暗 / 跟随系统 */

/* ------------------------------------------------------------ 手机抽屉 */

(function () {
    var drawer = document.getElementById("drawer");
    var scrim = document.querySelector(".scrim");
    var burger = document.querySelector(".m-burger");
    if (!drawer) return;

    function open() {
        drawer.hidden = false;
        if (scrim) scrim.hidden = false;
        requestAnimationFrame(function () {
            drawer.classList.add("open");
            document.body.classList.add("drawer-open");
        });
        drawer.setAttribute("aria-hidden", "false");
        if (burger) burger.setAttribute("aria-expanded", "true");
    }

    function close() {
        // 先把焦点收回触发器，否则 aria-hidden 会作用在带焦点的子树上
        if (burger && drawer.contains(document.activeElement)) burger.focus({ preventScroll: true });
        drawer.classList.remove("open");
        document.body.classList.remove("drawer-open");
        drawer.setAttribute("aria-hidden", "true");
        if (burger) burger.setAttribute("aria-expanded", "false");
        setTimeout(function () {
            if (!drawer.classList.contains("open")) {
                drawer.hidden = true;
                if (scrim) scrim.hidden = true;
            }
        }, 260);
    }

    document.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-drawer]") : null;
        if (!t) return;
        if (t.getAttribute("data-drawer") === "open") open();
        else close();
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") close();
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 1080) close();
    });
})();

/* 首页标记：用于 PC 单栏大气版与移动端抽屉的差异化布局 */
(function () {
    var path = location.pathname;
    if (/\/docs\/(index\.html)?$/.test(path)) {
        document.body.classList.add("home");
    }
}());

/* ------------------------------------------------------------ 顶栏搜索 */
(function () {
    var box = document.querySelector("[data-search]");
    if (!box) return;

    var input = box.querySelector("input");
    var pop = box.querySelector(".nd-search-pop");
    var base = document.body.getAttribute("data-base") || "";
    var index = null;
    var loading = false;
    var active = -1;
    var results = [];

    function open() { pop.hidden = false; }
    function close() { pop.hidden = true; active = -1; }

    function load() {
        if (index || loading) return;
        loading = true;
        fetch(base + "assets/search.json")
            .then(function (r) { return r.json(); })
            .then(function (data) { index = data || []; loading = false; render(input.value); })
            .catch(function () { index = []; loading = false; render(input.value); });
    }

    function matches(q) {
        if (!index) return [];
        var query = q.toLowerCase().trim();
        if (!query) return [];
        var out = [];
        index.forEach(function (item) {
            var title = item.title || "";
            var desc = item.desc || "";
            var t = title.toLowerCase();
            var at = t.indexOf(query);
            var score = at === 0 ? 3 : at > 0 ? 2 : desc.toLowerCase().indexOf(query) >= 0 ? 1 : 0;
            if (score) out.push({ item: item, score: score });
        });
        out.sort(function (a, b) { return b.score - a.score; });
        return out.slice(0, 8).map(function (x) { return x.item; });
    }

    function render(q) {
        var query = (q || "").trim();
        if (!query) { close(); return; }
        if (index === null) {
            open();
            pop.textContent = "正在加载索引…";
            return;
        }

        results = matches(query);
        active = -1;
        pop.innerHTML = "";

        if (!results.length) {
            open();
            var empty = document.createElement("div");
            empty.className = "nd-empty";
            empty.textContent = "没有找到相关页面";
            pop.appendChild(empty);
            return;
        }

        results.forEach(function (item) {
            var a = document.createElement("a");
            a.className = "nd-result";
            a.href = base + item.rel;

            var meta = document.createElement("span");
            meta.className = "nd-result-meta";
            meta.textContent = item.section === "components" ? "组件" : "文档";

            var title = document.createElement("span");
            title.className = "nd-result-title";
            title.textContent = item.title;

            var desc = document.createElement("span");
            desc.className = "nd-result-desc";
            desc.textContent = item.desc || "";

            a.appendChild(meta);
            a.appendChild(title);
            if (item.desc) a.appendChild(desc);
            pop.appendChild(a);
        });
        open();
    }

    input.addEventListener("focus", function () { load(); if (input.value.trim()) render(input.value); });
    input.addEventListener("input", function () { load(); render(input.value); });

    input.addEventListener("keydown", function (e) {
        var nodes = pop.querySelectorAll(".nd-result");
        if (e.key === "ArrowDown" && nodes.length) {
            e.preventDefault();
            active = Math.min(active + 1, nodes.length - 1);
        } else if (e.key === "ArrowUp" && nodes.length) {
            e.preventDefault();
            active = Math.max(active - 1, 0);
        } else if (e.key === "Enter" && nodes.length) {
            e.preventDefault();
            var target = nodes[Math.max(active, 0)];
            if (target) location.href = target.href;
            return;
        } else if (e.key === "Escape") {
            close();
            input.blur();
            return;
        }
        Array.prototype.forEach.call(nodes, function (n, i) { n.classList.toggle("on", i === active); });
    });

    document.addEventListener("keydown", function (e) {
        var tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey) return;
        if (e.key === "/") { e.preventDefault(); input.focus(); }
    });

    document.addEventListener("click", function (e) {
        if (!box.contains(e.target)) close();
    });
}());

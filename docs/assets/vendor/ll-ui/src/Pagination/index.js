import { style, T, emitValue, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host { display: block; font-family: ${T.font}; color: ${T.ink}; }
:host([hidden]) { display: none; }

.bar {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}

.btn {
    all: unset;
    box-sizing: border-box;
    min-width: 32px;
    height: 32px;
    padding: 0 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    border: 1px solid ${T.line};
    border-radius: 9px;
    background: ${T.surface};
    color: ${T.ink2};
    font-family: ${T.mono};
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: border-color .16s, color .16s, background-color .16s;
}
.btn:hover { border-color: ${T.primary}; color: ${T.primary}; }
.btn:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; }
.btn[aria-current="page"] { background: ${T.primary}; border-color: ${T.primary}; color: #fff; font-weight: 600; }
.btn[disabled] { color: ${T.ink3}; border-color: ${T.line}; background: ${T.bg}; cursor: not-allowed; opacity: .7; }
.btn.nav { color: ${T.ink2}; font-family: ${T.font}; font-size: 12.5px; }
.btn.nav svg { width: 12px; height: 12px; stroke: currentColor; stroke-width: 2; fill: none; stroke-linecap: round; }

.gap {
    min-width: 22px;
    text-align: center;
    color: ${T.ink3};
    font-size: 13px;
    letter-spacing: .06em;
}

.total {
    margin-left: 4px;
    font-size: 12px;
    color: ${T.ink3};
}
.total[hidden] { display: none; }

.simple { font-size: 13px; color: ${T.ink2}; font-variant-numeric: tabular-nums; }
.simple[hidden] { display: none; }
`;

export default class Pagination extends HTMLElement {

    #bar;
    #total;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var bar = document.createElement("div");
        bar.className = "bar";
        bar.setAttribute("role", "navigation");
        bar.setAttribute("aria-label", "分页");
        bar.addEventListener("click", function (event) {
            var btn = event.target.closest ? event.target.closest("button[data-page]") : null;
            if (!btn || btn.disabled) return;
            _this.#go(+btn.dataset.page, true);
        });

        var total = document.createElement("span");
        total.className = "total";

        shadow.appendChild(bar);
        shadow.appendChild(total);

        this.#bar = bar;
        this.#total = total;
    }

    connectedCallback() {
        if (!this.hasAttribute("value")) this.setAttribute("value", "1");
        this.#render();
    }

    get page() { return this.#current; }

    #current = 1;

    #pageCount() {
        var total = Number(attr(this, "total", "0")) || 0;
        var size = Number(attr(this, "page-size", "10")) || 10;
        return Math.max(1, Math.ceil(total / size));
    }

    #go(page, fromUser) {
        var count = this.#pageCount();
        page = Math.min(count, Math.max(1, page));
        if (page === this.#current && fromUser) return;

        this.#current = page;
        this.setAttribute("value", String(page));
        this.#render();

        if (fromUser) emitValue(this, String(page), { page: page, pageCount: count });
    }

    #render() {
        if (!this.#bar) return;

        var count = this.#pageCount();
        var current = Number(attr(this, "value", "1")) || 1;
        current = Math.min(count, Math.max(1, current));
        this.#current = current;

        var total = Number(attr(this, "total", "0")) || 0;
        var size = Number(attr(this, "page-size", "10")) || 10;
        var disabled = flag(this, "disabled");
        var simple = flag(this, "simple");

        this.#bar.textContent = "";

        // 单页时按 hide-on-single-page 决定是否收起来
        this.hidden = flag(this, "hide-on-single-page") && count <= 1;

        var labelTotal = this.getAttribute("show-total") !== "false";
        this.#total.hidden = !labelTotal;
        this.#total.textContent = labelTotal ? ("共 " + total + " 条 · 每页 " + size + " 条") : "";

        if (simple) {
            var info = document.createElement("span");
            info.className = "simple";
            info.textContent = current + " / " + count;
            var prev = navButton("上一页", current - 1, disabled || current <= 1, "prev");
            var next = navButton("下一页", current + 1, disabled || current >= count, "next");
            this.#bar.appendChild(prev);
            this.#bar.appendChild(info);
            this.#bar.appendChild(next);
            return;
        }

        var width = Number(attr(this, "pager-count", "7")) || 7;
        if (width < 5) width = 5;
        if (width % 2 === 0) width += 1;

        this.#bar.appendChild(navButton("", current - 1, disabled || current <= 1, "prev"));

        var pages = pageList(current, count, width);
        for (var i = 0; i < pages.length; i++) {
            var page = pages[i];
            if (page === "…") {
                var gap = document.createElement("span");
                gap.className = "gap";
                gap.textContent = "…";
                this.#bar.appendChild(gap);
                continue;
            }
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn";
            btn.dataset.page = page;
            btn.textContent = page;
            if (page === current) btn.setAttribute("aria-current", "page");
            btn.setAttribute("aria-label", "第 " + page + " 页");
            this.#bar.appendChild(btn);
        }

        this.#bar.appendChild(navButton("", current + 1, disabled || current >= count, "next"));
    }

    static get observedAttributes() {
        return ["total", "page-size", "value", "pager-count", "simple", "disabled",
            "hide-on-single-page", "show-total"];
    }

    #clamping = false;

    attributeChangedCallback(name, oldValue, value) {
        if (!this.isConnected || this.#clamping) return;

        // value 越界时把 attribute 一起夹回合法范围
        if (name === "value") {
            var count = this.#pageCount();
            var page = Math.min(count, Math.max(1, Number(value) || 1));
            if (String(page) !== value) {
                this.#clamping = true;
                this.setAttribute("value", String(page));
                this.#clamping = false;
            }
        }

        this.#render();
    }
}

function navButton(text, page, disabled, dir) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn nav";
    btn.dataset.page = page;
    btn.disabled = disabled;
    btn.setAttribute("aria-label", dir === "prev" ? "上一页" : "下一页");
    if (text) btn.textContent = text;
    else {
        btn.innerHTML = dir === "prev"
            ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6"/></svg>'
            : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4l6 6-6 6"/></svg>';
    }
    return btn;
}

/** 生成页码序列：始终含首尾，中间按窗口折叠成 …，总数正好是 width */
function pageList(current, count, width) {
    if (count <= width) {
        var all = [];
        for (var i = 1; i <= count; i++) all.push(i);
        return all;
    }

    var edge = width - 2;          // 1..edge + … + count
    var side = (width - 5) / 2;    // 中间态：左右各 side 页 + 两个 … + 首尾

    if (current < edge) {
        var head = [];
        for (var h = 1; h <= edge; h++) head.push(h);
        head.push("…");
        head.push(count);
        return head;
    }

    if (current > count - edge + 1) {
        var tail = [1, "…"];
        for (var t = count - edge + 1; t <= count; t++) tail.push(t);
        return tail;
    }

    var list = [1, "…"];
    for (var p = current - side; p <= current + side; p++) list.push(p);
    list.push("…");
    list.push(count);
    return list;
}

reflect(Pagination.prototype, [
    ["total", "num"],
    ["pageSize", "page-size", "num"],
    ["value", "num"],
    ["pagerCount", "pager-count", "num"],
    ["simple", "bool"],
    ["disabled", "bool"]
]);

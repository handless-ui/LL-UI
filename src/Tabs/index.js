import { style, T, emitValue, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
}

.bar {
    display: flex;
    gap: 2px;
    border-bottom: 1px solid ${T.line};
    margin-bottom: 16px;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
}
.bar::-webkit-scrollbar { display: none; }

.bar button {
    all: unset;
    position: relative;
    flex: none;
    padding: 9px 14px;
    font-family: ${T.font};
    font-size: 13.5px;
    font-weight: 500;
    line-height: 1.4;
    color: ${T.ink2};
    white-space: nowrap;
    cursor: pointer;
    border-radius: 8px 8px 0 0;
    transition: color .16s, background-color .16s;
}
.bar button:hover { color: ${T.ink}; background: rgba(29, 78, 216, .05); }
.bar button:focus-visible { outline: 2px solid ${T.primary}; outline-offset: -2px; }
.bar button[aria-selected="true"] { color: ${T.primary}; font-weight: 600; }
.bar button[aria-selected="true"]::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: ${T.primary};
}

.panels { padding-top: 2px; }

.bar:empty { display: none; }
`;

export default class Tabs extends HTMLElement {

    #value = 0;
    #bar;
    #panels;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var bar = document.createElement("div");
        bar.className = "bar";
        bar.setAttribute("role", "tablist");
        shadow.appendChild(bar);

        var panels = document.createElement("div");
        panels.className = "panels";
        panels.appendChild(document.createElement("slot"));
        shadow.appendChild(panels);

        this.#bar = bar;
        this.#panels = panels;

        bar.addEventListener("click", function (event) {
            var btn = event.target.closest("button");
            if (!btn) return;
            _this.#activate(+btn.dataset.index, true);
        });

        bar.addEventListener("keydown", function (event) {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            var step = event.key === "ArrowRight" ? 1 : -1;
            var next = _this.#value + step;
            var count = _this.#items.length;
            if (next < 0) next = count - 1;
            if (next >= count) next = 0;
            _this.#activate(next, true);
            var btn = bar.querySelector('button[data-index="' + next + '"]');
            if (btn) btn.focus();
        });

        this.#observer = new MutationObserver(function () { _this.#render(false); });
    }

    #observer;

    #items = [];

    connectedCallback() {
        this.#observer.observe(this, { childList: true, subtree: true, attributeFilter: ["title"] });
        this.#render(true);
    }

    disconnectedCallback() {
        if (this.#observer) this.#observer.disconnect();
    }

    #render(initial) {
        var items = Array.prototype.slice.call(this.querySelectorAll("ui-tab"));
        if (!items.length) return;

        // 重建按钮（标题可能变了）
        var sig = items.map(function (el) { return el.getAttribute("title") || ""; }).join("\u0001");
        if (sig !== this.#sig) {
            this.#sig = sig;
            this.#bar.textContent = "";
            for (var i = 0; i < items.length; i++) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.setAttribute("role", "tab");
                btn.dataset.index = i;
                btn.textContent = items[i].getAttribute("title") || ("Tab " + (i + 1));
                this.#bar.appendChild(btn);
            }
        }
        this.#items = items;

        var target = initial ? (+attr(this, "value", "0") || 0) : this.#value;
        this.#activate(target, false);
    }

    #sig = "";

    #activate(index, fromUser) {
        var count = this.#items.length;
        if (!count) return;

        if (index < 0) index = 0;
        if (index > count - 1) index = count - 1;

        var changed = index !== this.#value || this.getAttribute("value") !== String(index);
        this.#value = index;

        if (fromUser) this.setAttribute("value", String(index));

        for (var i = 0; i < this.#items.length; i++) {
            var tab = this.#items[i];
            var on = i === index;
            if (on) tab.removeAttribute("hidden");
            else tab.setAttribute("hidden", "");

            if (!tab.hasAttribute("role")) tab.setAttribute("role", "tabpanel");
        }

        var btns = this.#bar.querySelectorAll("button");
        for (var j = 0; j < btns.length; j++) {
            btns[j].setAttribute("aria-selected", j === index ? "true" : "false");
            btns[j].tabIndex = j === index ? 0 : -1;
        }

        // 滑出的面板跟着滚到可见区域
        var active = this.#items[index];
        if (fromUser && active && active.scrollIntoView && this.getAttribute("scroll-into-view") !== "false") {
            try { active.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { }
        }

        if (fromUser && changed) emitValue(this, String(index));
    }

    static get observedAttributes() {
        return ["value"];
    }

    attributeChangedCallback() {
        // 外部改 value 只切换面板，不回派事件
        if (!this.isConnected) return;
        var index = +this.getAttribute("value") || 0;
        if (index !== this.#value) this.#activate(index, false);
    }
}

reflect(Tabs.prototype, [["value", "index"]]);

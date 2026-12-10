import { style, T, emit, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    position: relative;
    overflow: hidden;
    font-family: ${T.font};
    color: ${T.ink};
    -webkit-tap-highlight-color: transparent;
}

.ind {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 12.5px;
    color: ${T.ink3};
    transform: translateY(-100%);
    pointer-events: none;
    opacity: 0;
    transition: opacity .18s;
}

.spin {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid ${T.line};
    border-top-color: ${T.primary};
    animation: turn .8s linear infinite;
    animation-play-state: paused;
}
:host([refreshing]) .spin { animation-play-state: running; }
:host([refreshing]) .ind { opacity: 1; transform: translateY(0); }
:host([refreshing]) .arrow { display: none; }
@keyframes turn { to { transform: rotate(360deg); } }

.arrow {
    width: 14px;
    height: 14px;
    transition: transform .2s;
}
.arrow svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2; fill: none; stroke-linecap: round; }
.arrow.down { transform: rotate(180deg); }

.content {
    position: relative;
    background: transparent;
    transition: transform .28s cubic-bezier(.32, .72, 0, 1);
    will-change: transform;
}
.content.dragging { transition: none; }
.content > slot { display: block; }

/* 刷新中把内容压到固定位置，留出指示器的高度 */
:host([refreshing]) .content { transform: translateY(52px); }
`;

export default class PullRefresh extends HTMLElement {

    #content;
    #ind;
    #arrow;
    #label;
    #startY = 0;
    #offset = 0;
    #pulling = false;
    #pointerId = null;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var ind = document.createElement("div");
        ind.className = "ind";
        var arrow = document.createElement("span");
        arrow.className = "arrow down";
        arrow.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v11M5.6 10.6l4.4 4.4 4.4-4.4"/></svg>';
        var spin = document.createElement("span");
        spin.className = "spin";
        spin.setAttribute("aria-hidden", "true");
        var label = document.createElement("span");
        label.className = "label";
        label.textContent = "下拉刷新";
        ind.appendChild(arrow);
        ind.appendChild(spin);
        ind.appendChild(label);

        var content = document.createElement("div");
        content.className = "content";
        content.appendChild(document.createElement("slot"));

        shadow.appendChild(ind);
        shadow.appendChild(content);

        this.#ind = ind;
        this.#arrow = arrow;
        this.#label = label;
        this.#content = content;

        content.addEventListener("pointerdown", function (event) { _this.#down(event); });
        content.addEventListener("pointermove", function (event) { _this.#move(event); }, { passive: false });
        content.addEventListener("pointerup", function (event) { _this.#up(event); });
        content.addEventListener("pointercancel", function (event) { _this.#up(event); });
    }

    connectedCallback() {
        if (!this.hasAttribute("role")) this.setAttribute("role", "group");
        if (this.hasAttribute("refreshing")) this.#sync(true);
    }

    /** 刷新结束：宿主调它（或直接把 refreshing 去掉） */
    end() {
        this.removeAttribute("refreshing");
    }

    #down(event) {
        if (flag(this, "disabled") || flag(this, "refreshing")) return;
        if (event.button !== undefined && event.button !== 0) return;

        // 只有内容已经滚到顶部才允许下拉
        var scroller = this.#scroller();
        if (scroller && scroller.scrollTop > 0) return;

        this.#pulling = true;
        this.#pointerId = event.pointerId;
        this.#startY = event.clientY;
        this.#offset = 0;
        this.#content.classList.add("dragging");
    }

    #move(event) {
        if (!this.#pulling || event.pointerId !== this.#pointerId) return;

        var dy = event.clientY - this.#startY;
        if (dy <= 0) {
            this.#offset = 0;
            this.#content.style.transform = "";
            return;
        }

        if (event.cancelable) event.preventDefault();
        // 阻尼：越拉越沉
        this.#offset = Math.min(90, dy * (1 - dy / 900));

        this.#content.style.transform = "translateY(" + this.#offset + "px)";
        this.#content.style.transition = "none";
        this.#ind.style.opacity = String(Math.min(1, this.#offset / 52));
        this.#ind.style.transform = "translateY(" + (this.#offset - 52) + "px)";

        var ready = this.#offset >= 52;
        this.#arrow.classList.toggle("down", !ready);
        this.#label.textContent = ready ? "松开刷新" : "下拉刷新";
    }

    #up(event) {
        if (!this.#pulling) return;
        if (event && event.pointerId !== undefined && event.pointerId !== this.#pointerId) return;

        this.#pulling = false;
        this.#pointerId = null;
        this.#content.classList.remove("dragging");
        this.#content.style.transition = "";
        this.#content.style.transform = "";
        this.#ind.style.opacity = "";
        this.#ind.style.transform = "";

        var offset = this.#offset;
        this.#offset = 0;
        this.#label.textContent = "下拉刷新";
        this.#arrow.classList.add("down");

        if (offset >= 52) {
            this.setAttribute("refreshing", "");
            emit(this, "refresh", { value: "on" });
        }
    }

    #scroller() {
        var node = this.#content.firstElementChild;
        // slot 拿不到真实节点，退一步看宿主上的 overflow 容器
        return this.closest("[data-scroll]") || (this.getAttribute("scroller") ? document.querySelector(this.getAttribute("scroller")) : null);
    }

    #sync() {
        if (!this.#ind) return;
        var refreshing = flag(this, "refreshing");
        this.#label.textContent = refreshing ? "正在刷新…" : "下拉刷新";
        this.#arrow.hidden = refreshing;
    }

    static get observedAttributes() {
        return ["refreshing"];
    }

    attributeChangedCallback() {
        this.#sync();
    }
}

reflect(PullRefresh.prototype, [
    ["refreshing", "bool"],
    ["disabled", "bool"]
]);

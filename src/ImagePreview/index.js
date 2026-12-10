import { style, T, emit, emitValue, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    position: fixed;
    inset: 0;
    z-index: 10000000;
    display: block;
    visibility: hidden;
    font-family: ${T.font};
    background: rgba(4, 9, 18, .92);
    -webkit-tap-highlight-color: transparent;
}
:host([open]) { visibility: visible; }
:host([hidden]) { display: none; }
:host(:focus) { outline: none; }

.stage {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 48px;
    box-sizing: border-box;
}

.frame {
    position: relative;
    max-width: 100%;
    max-height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    touch-action: pan-y;
    cursor: grab;
}
.frame:active { cursor: grabbing; }
.frame img {
    display: block;
    max-width: 100%;
    max-height: 100%;
    border-radius: 10px;
    box-shadow: 0 30px 80px rgba(0, 0, 0, .5);
    user-select: none;
    -webkit-user-drag: none;
    transition: opacity .18s;
}
.frame img[hidden] { display: none; }

/* 翻页按钮 */
.nav {
    all: unset;
    position: absolute;
    top: 50%;
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, .12);
    color: rgba(255, 255, 255, .86);
    backdrop-filter: blur(8px);
    cursor: pointer;
    transform: translateY(-50%);
    transition: background-color .16s, opacity .16s;
}
.nav:hover { background: rgba(255, 255, 255, .22); color: #fff; }
.nav:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.nav[disabled] { opacity: 0; pointer-events: none; }
.nav svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2; fill: none; stroke-linecap: round; }
.prev { left: 12px; }
.next { right: 12px; }

.count {
    position: absolute;
    left: 50%;
    bottom: -34px;
    transform: translateX(-50%);
    font-family: ${T.mono};
    font-size: 12px;
    letter-spacing: .08em;
    color: rgba(255, 255, 255, .72);
    white-space: nowrap;
}
.count[hidden] { display: none; }

.close {
    all: unset;
    position: absolute;
    right: 18px;
    top: 18px;
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, .12);
    color: rgba(255, 255, 255, .86);
    cursor: pointer;
    backdrop-filter: blur(8px);
}
.close:hover { background: rgba(255, 255, 255, .22); color: #fff; }
.close:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.close svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2; fill: none; }

.cap {
    position: absolute;
    left: 50%;
    bottom: 22px;
    transform: translateX(-50%);
    max-width: 80vw;
    padding: 6px 12px;
    border-radius: 8px;
    background: rgba(0, 0, 0, .4);
    color: rgba(255, 255, 255, .86);
    font-size: 12.5px;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.cap[hidden] { display: none; }
`;

export default class ImagePreview extends HTMLElement {

    #images = [];
    #img;
    #prev;
    #next;
    #count;
    #cap;
    #stage;
    #startX = 0;
    #tracking = false;
    #lastFocus = null;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var stage = document.createElement("div");
        stage.className = "stage";

        var frame = document.createElement("div");
        frame.className = "frame";
        frame.setAttribute("role", "dialog");
        frame.setAttribute("aria-modal", "true");

        var img = document.createElement("img");
        img.alt = "";
        img.draggable = false;

        var prev = arrow("prev", "M12 4l-6 6 6 6");
        var next = arrow("next", "M8 4l6 6-6 6");
        var count = document.createElement("div");
        count.className = "count";
        var cap = document.createElement("div");
        cap.className = "cap";
        cap.hidden = true;

        frame.appendChild(img);
        frame.appendChild(prev);
        frame.appendChild(next);
        frame.appendChild(count);
        frame.appendChild(cap);
        stage.appendChild(frame);

        var close = document.createElement("button");
        close.type = "button";
        close.className = "close";
        close.setAttribute("aria-label", "关闭预览");
        close.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5l-10 10"/></svg>';
        stage.appendChild(close);

        shadow.appendChild(stage);

        this.#img = img;
        this.#prev = prev;
        this.#next = next;
        this.#count = count;
        this.#cap = cap;
        this.#stage = stage;

        stage.addEventListener("click", function (event) {
            if (event.target === stage) _this.close();
        });
        close.addEventListener("click", function () { _this.close(); });
        prev.addEventListener("click", function () { _this.#step(-1, true); });
        next.addEventListener("click", function () { _this.#step(1, true); });

        this.addEventListener("keydown", function (event) {
            if (event.key === "Escape") { event.stopPropagation(); _this.close(); }
            if (event.key === "ArrowLeft") _this.#step(-1, true);
            if (event.key === "ArrowRight") _this.#step(1, true);
        });

        frame.addEventListener("pointerdown", function (event) {
            _this.#startX = event.clientX;
            _this.#tracking = true;
        });
        frame.addEventListener("pointerup", function (event) {
            if (!_this.#tracking) return;
            _this.#tracking = false;
            var dx = event.clientX - _this.#startX;
            if (Math.abs(dx) < 36) return;
            _this.#step(dx < 0 ? 1 : -1, true);
        });
        frame.addEventListener("pointercancel", function () { _this.#tracking = false; });
    }

    connectedCallback() {
        if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "-1");
        if (this.hasAttribute("open")) this.#open();
        this.#render();
    }

    get images() { return this.#images.slice(); }
    set images(value) {
        this.#images = normalize(value);
        this.#render();
    }

    /** 打开预览；open 这个属性名已被反射占用，方法叫 show */
    show(index) {
        if (index !== undefined) this.setAttribute("value", String(index));
        this.setAttribute("open", "");
        this.#open();
    }

    close() {
        if (!this.hasAttribute("open")) return;
        this.removeAttribute("open");
        emit(this, "close", { value: "off" });

        var last = this.#lastFocus;
        if (last && last.focus) setTimeout(function () { last.focus({ preventScroll: true }); }, 180);
    }

    #open() {
        this.#lastFocus = document.activeElement;
        var root = this;
        setTimeout(function () { root.focus({ preventScroll: true }); }, 20);
        this.#render();
    }

    #index() {
        var count = this.#images.length;
        if (!count) return 0;
        var index = Number(attr(this, "value", "0")) || 0;
        return Math.min(count - 1, Math.max(0, index));
    }

    #step(step, fromUser) {
        var count = this.#images.length;
        if (count < 2) return;
        var index = this.#index() + step;
        if (index < 0) index = count - 1;
        if (index >= count) index = 0;

        this.setAttribute("value", String(index));
        this.#render();
        if (fromUser) emitValue(this, String(index), { index: index, count: count });
    }

    #render() {
        if (!this.#img) return;

        var images = this.#images;
        var count = images.length;
        var index = this.#index();
        var item = images[index];

        this.#img.hidden = !item;
        if (item) {
            if (this.#img.getAttribute("src") !== item.src) this.#img.src = item.src;
            this.#img.alt = item.alt || "";
        }

        this.#prev.disabled = count < 2;
        this.#next.disabled = count < 2;
        this.#count.hidden = count < 2;
        this.#count.textContent = count ? ((index + 1) + " / " + count) : "";

        var cap = item && item.alt ? item.alt : "";
        this.#cap.textContent = cap;
        this.#cap.hidden = !cap;
    }

    static get observedAttributes() {
        return ["value", "open", "src"];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#img) return;

        if (name === "src") {
            var src = attr(this, "src", "");
            if (src) this.#images = normalize([src]);
            else if (this.#attrOnly) this.#images = [];
            this.#attrOnly = !!src;
        }
        if (name === "open" && newValue !== null) this.#open();
        if (this.isConnected) this.#render();
    }

    #attrOnly = false;
}

function arrow(kind, path) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav " + kind;
    btn.setAttribute("aria-label", kind === "prev" ? "上一张" : "下一张");
    btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + path + '"/></svg>';
    return btn;
}

function normalize(value) {
    if (!Array.isArray(value)) return value ? [{ src: String(value), alt: "" }] : [];
    return value.map(function (item) {
        return typeof item === "string" ? { src: item, alt: "" } : { src: item.src, alt: item.alt || "" };
    });
}

reflect(ImagePreview.prototype, [
    ["value", "num"],
    ["open", "bool"]
]);

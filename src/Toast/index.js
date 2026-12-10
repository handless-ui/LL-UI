import { style, T, emit, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: inline-block;
    max-width: min(80vw, 420px);
    font-family: ${T.font};
    font-size: 13.5px;
    line-height: 1.5;
    opacity: 0;
    transform: translateY(6px) scale(.98);
    transition: opacity .22s ease-out, transform .22s ease-out;
    pointer-events: none;
    -webkit-tap-highlight-color: transparent;
}
:host([value="on"]) { opacity: 1; transform: none; }

.bub {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 10px 16px;
    border-radius: 999px;
    background: rgba(10, 26, 48, .92);
    color: #fff;
    box-shadow: 0 12px 34px rgba(4, 12, 26, .28);
    backdrop-filter: blur(6px);
    text-align: left;
}
.i {
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #34d399;
}
:host([type="warn"]) .i { background: #fbbf24; }
:host([type="error"]) .i { background: #f87171; }
:host([type="loading"]) .i {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    border: 2px solid #93c5fd;
    border-top-color: transparent;
    background: transparent;
    animation: ll-toast-spin .75s linear infinite;
}
@keyframes ll-toast-spin { to { transform: rotate(360deg); } }

.txt { display: inline-block; }
.txt:empty { display: none; }
`;

const LAYER_ID = "ll-toast-layer";

function layer() {
    var old = document.getElementById(LAYER_ID);
    if (old) return old;

    var el = document.createElement("div");
    el.id = LAYER_ID;
    el.setAttribute("aria-live", "polite");
    el.style.cssText = [
        "position:fixed", "left:50%", "bottom:44px", "transform:translateX(-50%)",
        "display:flex", "flex-direction:column", "align-items:center", "gap:8px",
        "z-index:10000000", "pointer-events:none", "max-width:90vw"
    ].join(";");
    document.body.appendChild(el);
    return el;
}

export default class Toast extends HTMLElement {

    #timer = null;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var bub = document.createElement("div");
        bub.className = "bub";
        var i = document.createElement("span");
        i.className = "i";
        var txt = document.createElement("span");
        txt.className = "txt";
        txt.appendChild(document.createElement("slot"));
        bub.appendChild(i);
        bub.appendChild(txt);
        shadow.appendChild(bub);
    }

    #duration() {
        var d = attr(this, "duration", "2000");
        var n = parseInt(d, 10);
        return isNaN(n) ? 2000 : n;
    }

    #start() {
        this.#stop();
        var ms = this.#duration();
        if (ms <= 0) return;

        var _this = this;
        this.#timer = setTimeout(function () { _this.close(); }, ms);
    }

    #stop() {
        if (this.#timer) clearTimeout(this.#timer);
        this.#timer = null;
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        this.setAttribute("role", "status");
        if (this.getAttribute("value") === "on") this.#start();
    }

    disconnectedCallback() {
        this.#stop();
    }

    /** 外部关闭 / 定时到期都走这里 */
    close() {
        if (this.getAttribute("value") !== "on") return;

        this.#stop();
        this.setAttribute("value", "off");
        emit(this, "close", { value: "off" });

        var _this = this;
        setTimeout(function () {
            if (_this.parentNode) _this.parentNode.removeChild(_this);
        }, 320);
    }

    static get observedAttributes() {
        return ["value", "duration"];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "duration") {
            if (newValue === null) this.removeAttribute("duration");
            if (this.getAttribute("value") === "on") this.#start();
            return;
        }
        if (newValue === "on") this.#start();
        else this.#stop();
    }

    /**
     * 命令式调用：
     *   Toast.show("已保存")
     *   Toast.show("网络异常", { type: "error", duration: 3000 })
     */
    static show(text, options) {
        options = options || {};

        var el = document.createElement("ui-toast");
        el.textContent = text;

        if (options.type) el.setAttribute("type", options.type);
        if (options.duration != null) el.setAttribute("duration", String(options.duration));

        layer().appendChild(el);
        el.setAttribute("value", "on");

        return el;
    }
}

reflect(Toast.prototype, [
    ["value", "onoff"],
    ["type", "text"],
    ["duration", "num"]
]);

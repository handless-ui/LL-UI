import { style, T, emit, emitValue, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    position: fixed;
    inset: 0;
    z-index: 9999999;
    display: block;
    visibility: hidden;
    opacity: 0;
    font-family: ${T.font};
    color: ${T.ink};
    transition: opacity .24s ease-out, visibility .24s;
    -webkit-tap-highlight-color: transparent;
}
:host([value="on"]) { visibility: visible; opacity: 1; }

.mask {
    position: absolute;
    inset: 0;
    background: rgba(6, 14, 28, .52);
    backdrop-filter: blur(3px);
    opacity: 0;
    transition: opacity .24s ease-out;
}
:host([value="on"]) .mask { opacity: 1; }

.panel {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -47%);
    width: min(var(--ll-dialog-width, 420px), 86vw);
    max-height: 86vh;
    display: flex;
    flex-direction: column;
    background: ${T.surface};
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 26px 70px rgba(4, 12, 26, .3);
    transition: transform .24s cubic-bezier(.32, .72, 0, 1);
    outline: none;
}
:host([value="on"]) .panel { transform: translate(-50%, -50%); }

.hd {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 20px 0;
}
.hd[hidden] { display: none; }

.t {
    font-size: 16px;
    font-weight: 600;
    letter-spacing: -.01em;
}
.t:empty { display: none; }

.x {
    margin-left: auto;
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: ${T.ink3};
    cursor: pointer;
}
.x:hover { color: ${T.ink}; background: rgba(10, 26, 48, .06); }
.x:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 1px; }
.x svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2; stroke-linecap: round; fill: none; }
.x[hidden] { display: none; }

.bd {
    padding: 14px 20px 20px;
    overflow: auto;
    color: ${T.ink2};
    font-size: 14px;
    line-height: 1.78;
}

.ft {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 0 20px 20px;
}
.ft[hidden] { display: none; }

.btn {
    all: unset;
    box-sizing: border-box;
    padding: 0 18px;
    height: 38px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid ${T.line};
    border-radius: ${T.radius};
    background: ${T.surface};
    color: ${T.ink};
    font-family: ${T.font};
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .16s, border-color .16s, color .16s;
}
.btn:hover { border-color: ${T.primary}; color: ${T.primary}; }
.btn.cancel:hover { border-color: ${T.line}; color: ${T.ink2}; background: ${T.bg}; }
.btn.primary { background: ${T.primary}; border-color: ${T.primary}; color: #fff; }
.btn.primary:hover { background: #1740b6; border-color: #1740b6; color: #fff; }
.btn:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; }
`;

export default class Dialog extends HTMLElement {

    #panel;
    #titleEl;
    #headerEl;
    #closeEl;
    #footerEl;
    #cancelEl;
    #confirmEl;
    #lastFocus = null;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var mask = document.createElement("div");
        mask.className = "mask";
        shadow.appendChild(mask);

        var panel = document.createElement("div");
        panel.className = "panel";
        panel.tabIndex = -1;
        shadow.appendChild(panel);

        var header = document.createElement("div");
        header.className = "hd";
        var title = document.createElement("div");
        title.className = "t";
        var close = document.createElement("button");
        close.type = "button";
        close.className = "x";
        close.setAttribute("aria-label", "关闭");
        close.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5l-10 10"/></svg>';
        header.appendChild(title);
        header.appendChild(close);
        panel.appendChild(header);

        var body = document.createElement("div");
        body.className = "bd";
        body.appendChild(document.createElement("slot"));
        panel.appendChild(body);

        var footer = document.createElement("div");
        footer.className = "ft";
        var cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "btn cancel";
        var confirm = document.createElement("button");
        confirm.type = "button";
        confirm.className = "btn primary";
        footer.appendChild(cancel);
        footer.appendChild(confirm);
        panel.appendChild(footer);

        this.#panel = panel;
        this.#titleEl = title;
        this.#headerEl = header;
        this.#closeEl = close;
        this.#footerEl = footer;
        this.#cancelEl = cancel;
        this.#confirmEl = confirm;

        mask.addEventListener("click", function () {
            if (_this.getAttribute("mask-closable") === "false") return;
            _this.#close("cancel");
        });
        close.addEventListener("click", function () { _this.#close("cancel"); });
        cancel.addEventListener("click", function () { _this.#close("cancel"); });
        confirm.addEventListener("click", function () { _this.#close("confirm"); });

        this.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                event.stopPropagation();
                _this.#close("cancel");
            }
        });

        this.#syncTexts();
    }

    #syncTexts() {
        var title = attr(this, "title", "");
        this.#titleEl.textContent = title;
        this.#titleEl.hidden = !title;
        this.#headerEl.hidden = !title;
        this.#closeEl.hidden = this.getAttribute("closable") === "false";

        var actions = this.getAttribute("actions") !== "false";
        this.#footerEl.hidden = !actions;
        if (actions) {
            this.#cancelEl.textContent = attr(this, "cancel-text", "取消");
            this.#confirmEl.textContent = attr(this, "confirm-text", "确定");
        }
    }

    #open() {
        this.#lastFocus = document.activeElement;
        var panel = this.#panel;
        setTimeout(function () {
            panel.focus({ preventScroll: true });
        }, 30);
    }

    #close(reason) {
        if (this.getAttribute("value") !== "on") return;

        this.setAttribute("value", "off");
        emitValue(this, "off");
        emit(this, reason, { value: "off" });

        var last = this.#lastFocus;
        if (last && last.focus) setTimeout(function () { last.focus({ preventScroll: true }); }, 240);
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
        this.setAttribute("aria-modal", "true");
    }

    static get observedAttributes() {
        return ["value", "title", "closable", "actions", "cancel-text", "confirm-text"];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#panel) return;

        if (name === "value") {
            // 外部改 value：只同步（含焦点），不回派事件
            if (newValue === "on") this.#open();
            return;
        }
        this.#syncTexts();
    }
}

reflect(Dialog.prototype, [
    ["value", "onoff"],
    ["closable", "bool"],
    ["actions", "bool"],
    ["cancelText", "cancel-text", "text"],
    ["confirmText", "confirm-text", "text"],
    ["maskClosable", "mask-closable", "bool"]
]);

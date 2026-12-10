import { style, T, emit, emitValue, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    position: fixed;
    inset: 0;
    z-index: 9999999;
    display: block;
    visibility: hidden;
    font-family: ${T.font};
    color: ${T.ink};
    -webkit-tap-highlight-color: transparent;
}
:host([value="on"]) { visibility: visible; }

.mask {
    position: absolute;
    inset: 0;
    background: rgba(6, 14, 28, .5);
    backdrop-filter: blur(3px);
    opacity: 0;
    transition: opacity .24s ease-out;
}
:host([value="on"]) .mask { opacity: 1; }

.sheet {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: min(var(--ll-sheet-width, 460px), 100vw);
    max-height: 82vh;
    display: flex;
    flex-direction: column;
    padding-bottom: env(safe-area-inset-bottom, 0px);
    background: ${T.bg};
    border-radius: 18px 18px 0 0;
    box-shadow: 0 -18px 50px rgba(4, 12, 26, .22);
    transform: translate(-50%, 100%);
    transition: transform .28s cubic-bezier(.32, .72, 0, 1);
    outline: none;
}
:host([value="on"]) .sheet { transform: translate(-50%, 0); }

.hd {
    padding: 16px 20px 12px;
    font-size: 12.5px;
    color: ${T.ink3};
    text-align: center;
}
.hd[hidden] { display: none; }

.items {
    margin: 0 10px;
    border-radius: 14px;
    overflow: hidden auto;
    background: ${T.surface};
}

.item {
    all: unset;
    box-sizing: border-box;
    display: block;
    width: 100%;
    padding: 14px 18px;
    font-family: ${T.font};
    font-size: 15px;
    line-height: 1.4;
    text-align: center;
    color: ${T.ink};
    cursor: pointer;
    position: relative;
}
.item + .item::before {
    content: "";
    position: absolute;
    left: 18px;
    right: 18px;
    top: 0;
    height: 1px;
    background: ${T.line};
}
.item:hover { background: rgba(29, 78, 216, .05); }
.item:focus-visible { outline: 2px solid ${T.primary}; outline-offset: -3px; }
.item .desc {
    display: block;
    margin-top: 3px;
    font-size: 12px;
    font-weight: 400;
    color: ${T.ink3};
    line-height: 1.5;
}
.item[disabled] { color: ${T.ink3}; cursor: not-allowed; }
.item[disabled] .desc { display: none; }
.item.danger { color: ${T.danger}; }

.cancel {
    all: unset;
    box-sizing: border-box;
    display: block;
    margin: 10px;
    padding: 14px 18px;
    border-radius: 14px;
    background: ${T.surface};
    font-family: ${T.font};
    font-size: 15px;
    font-weight: 600;
    text-align: center;
    color: ${T.ink2};
    cursor: pointer;
}
.cancel:hover { background: ${T.surface}; color: ${T.ink}; }
.cancel:focus-visible { outline: 2px solid ${T.primary}; outline-offset: -3px; }

.grip {
    width: 40px;
    height: 4px;
    margin: 8px auto 0;
    border-radius: 2px;
    background: rgba(10, 26, 48, .16);
}

option { display: none; }
`;

export default class ActionSheet extends HTMLElement {

    #panel;
    #list;
    #cancel;
    #titleEl;
    #lastFocus = null;
    #observer;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var mask = document.createElement("div");
        mask.className = "mask";
        shadow.appendChild(mask);

        var sheet = document.createElement("div");
        sheet.className = "sheet";
        sheet.tabIndex = -1;
        sheet.setAttribute("role", "dialog");
        sheet.setAttribute("aria-modal", "true");

        var grip = document.createElement("div");
        grip.className = "grip";
        grip.setAttribute("aria-hidden", "true");
        sheet.appendChild(grip);

        var title = document.createElement("div");
        title.className = "hd";
        sheet.appendChild(title);

        var list = document.createElement("div");
        list.className = "items";
        list.setAttribute("role", "group");
        sheet.appendChild(list);

        var cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "cancel";
        sheet.appendChild(cancel);

        shadow.appendChild(sheet);

        this.#panel = sheet;
        this.#list = list;
        this.#cancel = cancel;
        this.#titleEl = title;

        mask.addEventListener("click", function () {
            if (_this.getAttribute("mask-closable") === "false") return;
            _this.#close("cancel");
        });
        cancel.addEventListener("click", function () { _this.#close("cancel"); });

        list.addEventListener("click", function (event) {
            var btn = event.target.closest ? event.target.closest(".item") : null;
            if (!btn) return;
            _this.#select(+btn.dataset.index);
        });

        this.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                event.stopPropagation();
                _this.#close("cancel");
            }
        });

        this.#observer = new MutationObserver(function () { _this.#render(); });
    }

    connectedCallback() {
        if (!this.hasAttribute("role")) this.setAttribute("role", "presentation");
        this.#observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "data-desc", "disabled", "class"] });
        this.#render();
        if (this.getAttribute("value") === "on") this.#open();
    }

    disconnectedCallback() {
        if (this.#observer) this.#observer.disconnect();
    }

    #options() {
        return Array.prototype.slice.call(this.querySelectorAll("option"));
    }

    #render() {
        if (!this.#list) return;

        var options = this.#options();
        var cancelText = attr(this, "cancel-text", "取消");
        this.#cancel.textContent = cancelText;
        this.#cancel.hidden = cancelText === "";
        this.#cancel.style.display = cancelText === "" ? "none" : "block";

        var title = attr(this, "title", "");
        this.#titleEl.textContent = title;
        this.#titleEl.hidden = !title;

        var sig = options.map(function (o) {
            return [o.getAttribute("value"), o.textContent.trim(), o.getAttribute("data-desc") || "", o.disabled ? 1 : 0, o.className].join("\u0001");
        }).join("\u0002");
        if (sig === this.#sig) return;
        this.#sig = sig;

        this.#list.textContent = "";
        options.forEach(function (option, index) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "item" + (option.className ? " " + option.className : "");
            btn.dataset.index = index;
            btn.textContent = option.textContent.trim();
            var desc = option.getAttribute("data-desc");
            if (desc) {
                var small = document.createElement("span");
                small.className = "desc";
                small.textContent = desc;
                btn.appendChild(small);
            }
            if (option.disabled) btn.disabled = true;
            this.#list.appendChild(btn);
        }, this);
    }

    #sig = "";

    #open() {
        this.#lastFocus = document.activeElement;
        var panel = this.#panel;
        setTimeout(function () { panel.focus({ preventScroll: true }); }, 30);
    }

    #close(reason) {
        if (this.getAttribute("value") !== "on") return;
        this.setAttribute("value", "off");
        emit(this, "cancel", { value: "off", reason: reason });

        var last = this.#lastFocus;
        if (last && last.focus) setTimeout(function () { last.focus({ preventScroll: true }); }, 300);
    }

    #select(index) {
        var options = this.#options();
        var option = options[index];
        if (!option || option.disabled) return;

        var value = option.getAttribute("value");
        if (value === null) value = String(index);
        this.setAttribute("value", "off");
        emitValue(this, value, { index: index, label: option.textContent.trim() });

        var last = this.#lastFocus;
        if (last && last.focus) setTimeout(function () { last.focus({ preventScroll: true }); }, 300);
    }

    static get observedAttributes() {
        return ["value", "title", "cancel-text", "mask-closable"];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#list) return;
        if (name === "value") {
            if (newValue === "on") this.#open();
            return;
        }
        this.#render();
    }
}

reflect(ActionSheet.prototype, [
    ["value", "onoff"],
    ["title", "text"],
    ["cancelText", "cancel-text", "text"],
    ["maskClosable", "mask-closable", "bool"]
]);

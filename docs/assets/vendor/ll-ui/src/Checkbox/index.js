import { style, T, emitValue, isDisabled, focusable, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    vertical-align: middle;
    font-family: ${T.font};
    font-size: 14px;
    line-height: 1.2;
    color: ${T.ink};
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}
:host([disabled]) { cursor: not-allowed; opacity: .55; }

.box {
    flex: none;
    width: 18px;
    height: 18px;
    display: grid;
    place-items: center;
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: 6px;
    transition: background-color .16s, border-color .16s, box-shadow .16s;
}
.box svg {
    width: 11px;
    height: 11px;
    stroke: #fff;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
    opacity: 0;
    transform: scale(.6);
    transition: opacity .16s, transform .16s;
}
:host(:hover) .box { border-color: ${T.primary}; }
:host([value="on"]) .box { background: ${T.primary}; border-color: ${T.primary}; }
:host([value="on"]) .box svg { opacity: 1; transform: none; }
:host(:focus-visible) { outline: none; }
:host(:focus-visible) .box { box-shadow: 0 0 0 3px rgba(29, 78, 216, .18); }

.lbl:empty { display: none; }
`;

export default class Checkbox extends HTMLElement {

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var box = document.createElement("span");
        box.className = "box";
        box.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.2 4.6 8.8 10 3.2"/></svg>';

        var lbl = document.createElement("span");
        lbl.className = "lbl";
        lbl.innerHTML = "<slot></slot>";

        shadow.appendChild(box);
        shadow.appendChild(lbl);

        this.#syncAria();

        this.addEventListener("click", function () {
            if (isDisabled(_this)) return;
            _this.#toggle();
        });

        this.addEventListener("keydown", function (event) {
            if (isDisabled(_this)) return;
            if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                _this.#toggle();
            }
        });
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        if (!this.hasAttribute("role")) this.setAttribute("role", "checkbox");
        focusable(this);
        this.#syncAria();
    }

    #toggle() {
        var next = this.getAttribute("value") === "on" ? "off" : "on";
        this.setAttribute("value", next);
        this.#syncAria();
        emitValue(this, next);
    }

    #syncAria() {
        var on = this.getAttribute("value") === "on" && !isDisabled(this);
        this.setAttribute("aria-checked", on ? "true" : "false");
        if (isDisabled(this)) this.setAttribute("aria-disabled", "true");
        else this.removeAttribute("aria-disabled");
        this.tabIndex = isDisabled(this) ? -1 : 0;
    }

    static get observedAttributes() {
        return ["value", "disabled"];
    }

    attributeChangedCallback() {
        // 外部改 value 只同步界面，不回派事件
        if (this.shadowRoot) this.#syncAria();
    }
}

reflect(Checkbox.prototype, [
    ["value", "onoff"],
    ["disabled", "bool"]
]);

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

.dot {
    flex: none;
    width: 18px;
    height: 18px;
    display: grid;
    place-items: center;
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: 50%;
    transition: background-color .16s, border-color .16s, box-shadow .16s;
}
.dot::after {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${T.primary};
    opacity: 0;
    transform: scale(.4);
    transition: opacity .16s, transform .16s;
}
:host(:hover) .dot { border-color: ${T.primary}; }
:host([checked]) .dot { border-color: ${T.primary}; background: rgba(29, 78, 216, .1); }
:host([checked]) .dot::after { opacity: 1; transform: none; }
:host(:focus-visible) { outline: none; }
:host(:focus-visible) .dot { box-shadow: 0 0 0 3px rgba(29, 78, 216, .18); }

.lbl:empty { display: none; }
`;

export default class Radio extends HTMLElement {

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var dot = document.createElement("span");
        dot.className = "dot";

        var lbl = document.createElement("span");
        lbl.className = "lbl";
        lbl.innerHTML = "<slot></slot>";

        shadow.appendChild(dot);
        shadow.appendChild(lbl);

        this.#syncAria();

        this.addEventListener("click", function () {
            if (isDisabled(_this)) return;
            // 在 ui-radio-group 里时，选中由 group 统一处理（它会写回 checked）
            if (_this.closest("ui-radio-group")) return;

            _this.setAttribute("checked", "");
            _this.#syncAria();
            emitValue(_this, _this.getAttribute("value") || "");
        });

        this.addEventListener("keydown", function (event) {
            if (isDisabled(_this)) return;
            if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                _this.click();
            }
        });
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        if (!this.hasAttribute("role")) this.setAttribute("role", "radio");
        focusable(this);
        this.#syncAria();
    }

    #syncAria() {
        var on = this.hasAttribute("checked") && !isDisabled(this);
        this.setAttribute("aria-checked", on ? "true" : "false");
        if (isDisabled(this)) this.setAttribute("aria-disabled", "true");
        else this.removeAttribute("aria-disabled");
        this.tabIndex = isDisabled(this) ? -1 : 0;
    }

    static get observedAttributes() {
        return ["checked", "value", "disabled"];
    }

    attributeChangedCallback() {
        if (this.shadowRoot) this.#syncAria();
    }
}

reflect(Radio.prototype, [
    ["value", "text"],
    ["checked", "bool"],
    ["disabled", "bool"]
]);

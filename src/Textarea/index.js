import { style, T, emitValue, isDisabled, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host { display: block; }
.field {
    padding: 10px 12px;
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: ${T.radius};
    transition: border-color .16s, box-shadow .16s;
}
.field:focus-within {
    border-color: ${T.primary};
    box-shadow: 0 0 0 3px rgba(29, 78, 216, .12);
}
textarea {
    all: unset;
    display: block;
    width: 100%;
    box-sizing: border-box;
    min-height: 24px;
    max-height: 320px;
    font-family: ${T.font};
    font-size: 14px;
    line-height: 1.7;
    color: ${T.ink};
    resize: vertical;
    overflow-y: auto;
}
textarea::placeholder { color: ${T.ink3}; }
:host([autosize]) textarea { resize: none; }
:host([disabled]) .field { background: ${T.bg}; opacity: .6; }
:host([disabled]) textarea { cursor: not-allowed; }
:host([readonly]) textarea { cursor: default; }
`;

export default class Textarea extends HTMLElement {

    #input;
    #value = "";
    #syncing = false;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var field = document.createElement("div");
        field.className = "field";

        var input = document.createElement("textarea");
        field.appendChild(input);
        shadow.appendChild(field);
        this.#input = input;

        // 用户输入 → 写回属性 → 派发事件
        input.addEventListener("input", function (e) {
            // 原生 input 事件是 composed 的，会自己穿到宿主上；拦住它，
            // 让宿主只收到一份带 detail 的 CustomEvent
            e.stopPropagation();
            _this.#value = input.value;
            _this.setAttribute("value", _this.#value);
            _this.#fit();
            emitValue(_this, _this.#value);
        });

        // 原生 change 会在失焦时才发，这里只需拦住它，别让它重复穿到宿主上
        input.addEventListener("change", function (e) {
            e.stopPropagation();
        });

        this.#syncAttrs();
    }

    /** autosize 时把高度顶到内容高度 */
    #fit() {
        if (!flag(this, "autosize")) return;
        var el = this.#input;
        el.style.height = "auto";
        el.style.height = el.scrollHeight + "px";
    }

    #syncAttrs() {
        this.#syncing = true;

        var value = attr(this, "value", "");
        this.#value = value;
        if (this.#input.value !== value) this.#input.value = value;

        this.#input.placeholder = attr(this, "placeholder", "");
        this.#input.rows = Math.max(1, Number(attr(this, "rows", "3")) || 3);
        this.#input.disabled = isDisabled(this);
        this.#input.readOnly = flag(this, "readonly");
        if (this.hasAttribute("maxlength")) this.#input.maxLength = +this.getAttribute("maxlength");

        this.#syncing = false;
        this.#fit();
    }

    static get observedAttributes() {
        return ["value", "placeholder", "rows", "maxlength", "disabled", "readonly", "autosize"];
    }

    attributeChangedCallback(name) {
        if (this.#syncing || !this.#input) return;

        // 外部改 value 只同步界面，不回派事件
        if (name === "value") {
            var value = attr(this, "value", "");
            if (this.#input.value !== value) this.#input.value = value;
            this.#value = value;
            this.#fit();
            return;
        }
        this.#syncAttrs();
    }

    /** 当前值的字符数，方便宿主做「已输入 n / max」的提示 */
    get length() {
        return this.#input.value.length;
    }

    focus(options) {
        this.#input.focus(options);
    }

    blur() {
        this.#input.blur();
    }

    select() {
        this.#input.select();
    }
}

reflect(Textarea.prototype, [
    ["value", "text"],
    ["placeholder", "text"],
    ["rows", "num"],
    ["maxlength", "num"],
    ["autosize", "bool"],
    ["readonly", "bool"],
    ["disabled", "bool"]
]);

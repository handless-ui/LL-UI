import { style, T, emitValue, isDisabled, attr, reflect } from "../shared/index.js";

const CSS = `
:host { display: block; }
.field {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 12px;
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: ${T.radius};
    transition: border-color .16s, box-shadow .16s;
}
.field:focus-within {
    border-color: ${T.primary};
    box-shadow: 0 0 0 3px rgba(29, 78, 216, .12);
}
input {
    all: unset;
    flex: 1;
    min-width: 0;
    height: 100%;
    font-family: ${T.font};
    font-size: 14px;
    color: ${T.ink};
}
input::placeholder { color: ${T.ink3}; }
:host([disabled]) .field { background: ${T.bg}; opacity: .6; }
:host([disabled]) input { cursor: not-allowed; }
`;

export default class Input extends HTMLElement {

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

        var input = document.createElement("input");
        input.type = "text";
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
            emitValue(_this, _this.#value);
        });

        // 原生 change 会在失焦时才发，这里只需拦住它，别让它重复穿到宿主上
        input.addEventListener("change", function (e) {
            e.stopPropagation();
        });

        this.#syncAttrs();
    }

    #syncAttrs() {
        this.#syncing = true;

        var value = attr(this, "value", "");
        this.#value = value;
        if (this.#input.value !== value) this.#input.value = value;

        this.#input.placeholder = attr(this, "placeholder", "");
        this.#input.type = attr(this, "type", "text");
        this.#input.disabled = isDisabled(this);
        if (this.hasAttribute("maxlength")) this.#input.maxLength = +this.getAttribute("maxlength");
        if (this.hasAttribute("readonly")) this.#input.readOnly = true;
        else this.#input.readOnly = false;

        this.#syncing = false;
    }

    static get observedAttributes() {
        return ["value", "placeholder", "type", "disabled", "maxlength", "readonly"];
    }

    attributeChangedCallback(name) {
        if (this.#syncing || !this.#input) return;

        // 外部改 value 只同步界面，不回派事件
        if (name === "value") {
            var value = attr(this, "value", "");
            if (this.#input.value !== value) this.#input.value = value;
            this.#value = value;
            return;
        }
        this.#syncAttrs();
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

reflect(Input.prototype, [
    ["value", "text"],
    ["placeholder", "text"],
    ["type", "text"],
    ["readonly", "bool"],
    ["maxlength", "num"],
    ["disabled", "bool"]
]);

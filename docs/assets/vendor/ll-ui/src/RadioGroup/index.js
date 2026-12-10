import { style, T, emitValue, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 18px;
    font-family: ${T.font};
    font-size: 14px;
    color: ${T.ink};
}
`;

export default class RadioGroup extends HTMLElement {

    #value = "";

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var slot = document.createElement("slot");
        shadow.appendChild(slot);

        // 用一次点击委托处理所有子 radio（包括之后动态插进来的）
        this.addEventListener("click", function (event) {
            var path = event.composedPath();
            var radio = null;
            for (var i = 0; i < path.length; i++) {
                if (path[i].tagName === "UI-RADIO") {
                    radio = path[i];
                    break;
                }
            }
            if (!radio || radio.hasAttribute("disabled")) return;
            if (_this.#value === (radio.getAttribute("value") || "")) return;

            _this.setAttribute("value", radio.getAttribute("value") || "");
            _this.#sync();
            emitValue(_this, _this.#value);
        });
    }

    #sync() {
        this.#value = this.getAttribute("value") || "";

        var radios = this.querySelectorAll("ui-radio");
        for (var i = 0; i < radios.length; i++) {
            var hit = (radios[i].getAttribute("value") || "") === this.#value;
            // 同步 checked 属性，视觉由 ui-radio 自己负责
            if (hit) radios[i].setAttribute("checked", "");
            else radios[i].removeAttribute("checked");
        }
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        if (!this.hasAttribute("role")) this.setAttribute("role", "radiogroup");
        this.#sync();
    }

    static get observedAttributes() {
        return ["value"];
    }

    attributeChangedCallback() {
        // 外部改 value 只同步界面，不回派事件
        if (this.isConnected) this.#sync();
    }
}

reflect(RadioGroup.prototype, [["value", "text"]]);

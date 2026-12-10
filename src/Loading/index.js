import { style, T, attr, reflect } from "../shared/index.js";

const CSS = `
@keyframes ll-loading-spin { to { transform: rotate(360deg); } }

:host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    vertical-align: middle;
    font-family: ${T.font};
    font-size: 13.5px;
    color: ${T.ink2};
}
:host([value="off"]) { display: none; }

:host([full]) {
    position: fixed;
    inset: 0;
    z-index: 9999998;
    flex-direction: column;
    gap: 12px;
    background: rgba(244, 247, 252, .8);
    backdrop-filter: blur(2px);
}
:host([full][value="off"]) { display: none; }

.spin {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2.5px solid rgba(29, 78, 216, .18);
    border-top-color: ${T.primary};
    animation: ll-loading-spin .8s linear infinite;
}
:host([size="small"]) .spin { width: 14px; height: 14px; border-width: 2px; }
:host([size="large"]) .spin { width: 28px; height: 28px; border-width: 3px; }

.txt:empty { display: none; }
`;

export default class Loading extends HTMLElement {

    #txt;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var spin = document.createElement("span");
        spin.className = "spin";
        spin.setAttribute("aria-hidden", "true");

        var txt = document.createElement("span");
        txt.className = "txt";
        shadow.appendChild(spin);
        shadow.appendChild(txt);
        this.#txt = txt;
        this.#syncText();
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        this.setAttribute("role", "status");
        this.setAttribute("aria-live", "polite");
    }

    #syncText() {
        this.#txt.textContent = attr(this, "text", "");
    }

    static get observedAttributes() {
        return ["text"];
    }

    attributeChangedCallback() {
        if (this.#txt) this.#syncText();
    }
}

reflect(Loading.prototype, [
    ["value", "onoffOn"],
    ["text", "text"],
    ["size", "text"],
    ["full", "bool"]
]);

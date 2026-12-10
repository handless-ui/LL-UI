import { style, T, flag, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: inline-block;
    position: relative;
    --dot: 8px;
}
::slotted(*) { display: inline-flex; }

.mark {
    position: absolute;
    top: 0;
    right: 0;
    transform: translate(50%, -50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    background: ${T.danger};
    color: #fff;
    font-family: ${T.font};
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}
:host([dot]) .mark {
    width: var(--dot);
    height: var(--dot);
    min-width: 0;
    padding: 0;
}
.mark[hidden] { display: none; }
`;

function fmt(n, max) {
    if (n <= 0) return "";
    return n > max ? max + "+" : String(n);
}

export default class Badge extends HTMLElement {

    #mark;
    #slot;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var slot = document.createElement("slot");
        var mark = document.createElement("span");
        mark.className = "mark";
        mark.setAttribute("aria-hidden", "true");

        shadow.appendChild(slot);
        shadow.appendChild(mark);

        this.#mark = mark;
        this.#slot = slot;
    }

    connectedCallback() {
        this.#paint();
    }

    #paint() {
        var dot = flag(this, "dot");
        var max = Number(attr(this, "max", "99")) || 99;
        var count = Number(attr(this, "value", "0")) || 0;

        if (dot) {
            this.#mark.hidden = false;
            this.#mark.textContent = "";
            this.#mark.setAttribute("aria-label", "有新内容");
            return;
        }

        var text = fmt(count, max);
        this.#mark.hidden = text === "";
        this.#mark.textContent = text;
        if (text) this.#mark.setAttribute("aria-label", count + " 条未读");
        else this.#mark.removeAttribute("aria-label");
    }

    static get observedAttributes() {
        return ["value", "max", "dot"];
    }

    attributeChangedCallback() {
        if (this.#mark) this.#paint();
    }
}

reflect(Badge.prototype, [
    ["value", "num"],
    ["max", "num"],
    ["dot", "bool"]
]);

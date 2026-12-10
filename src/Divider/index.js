import { style, T, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: var(--gap, 14px) 0;
    color: ${T.ink3};
    font-family: ${T.font};
    font-size: 12.5px;
    letter-spacing: .06em;
}
.line {
    flex: 1;
    min-width: 0;
    height: 1px;
    background: ${T.line};
}
:host([dashed]) .line {
    height: 0;
    border-top: 1px dashed ${T.line};
    background: none;
}
.txt { flex: none; white-space: nowrap; }
.txt[hidden] { display: none; }

/* 竖线：不给文案，只有一个 1px 的道具 */
:host([direction="vertical"]) {
    display: inline-block;
    width: 1px;
    height: var(--h, 100%);
    margin: 0 var(--gap, 10px);
    padding: 0;
    background: ${T.line};
}
:host([direction="vertical"]) .line,
:host([direction="vertical"]) .txt { display: none; }
:host([direction="vertical"][dashed]) {
    background: none;
    border-left: 1px dashed ${T.line};
}
`;

export default class Divider extends HTMLElement {

    #txt;
    #slot;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var l = document.createElement("span");
        l.className = "line";
        var txt = document.createElement("span");
        txt.className = "txt";
        var slot = document.createElement("slot");
        slot.className = "slot";
        var r = document.createElement("span");
        r.className = "line";

        txt.appendChild(slot);
        shadow.appendChild(l);
        shadow.appendChild(txt);
        shadow.appendChild(r);

        this.#txt = txt;
        this.#slot = slot;

        slot.addEventListener("slotchange", function () { _this.#paint(); });
    }

    connectedCallback() {
        this.#paint();
    }

    /** 中间有字就嵌字，没字就是一条通栏线 */
    #paint() {
        var hasText = this.#slot.assignedNodes().some(function (n) {
            return n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim() !== "");
        });
        this.#txt.hidden = !hasText;

        this.setAttribute("role", "separator");
        if (attr(this, "direction", "") === "vertical") this.setAttribute("aria-orientation", "vertical");
        else this.removeAttribute("aria-orientation");

        var gap = Number(attr(this, "gap", ""));
        if (Number.isFinite(gap) && gap >= 0) this.style.setProperty("--gap", gap + "px");
        else this.style.removeProperty("--gap");
    }

    static get observedAttributes() {
        return ["direction", "dashed", "gap"];
    }

    attributeChangedCallback() {
        if (this.#txt) this.#paint();
    }
}

reflect(Divider.prototype, [
    ["direction", "text"],
    ["dashed", "bool"],
    ["gap", "num"]
]);

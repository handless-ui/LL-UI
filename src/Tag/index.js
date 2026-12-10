import { style, T, emit, flag, attr, reflect } from "../shared/index.js";

const COLORS = {
    default: ["rgba(10, 26, 48, .06)", T.ink2],
    primary: ["rgba(29, 78, 216, .10)", T.primary],
    success: ["rgba(5, 150, 105, .12)", "#047857"],
    warn: ["rgba(217, 119, 6, .14)", "#b45309"],
    danger: ["rgba(217, 45, 32, .12)", T.danger]
};

const CSS = `
:host { display: inline-flex; vertical-align: middle; }

.tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    padding: 2px 9px;
    box-sizing: border-box;
    border-radius: 999px;
    border: 1px solid transparent;
    font-family: ${T.font};
    font-size: 12.5px;
    line-height: 1.7;
    white-space: nowrap;
}
:host([size="medium"]) .tag { font-size: 13.5px; padding: 4px 12px; }
:host([plain]) .tag { background: none; }
:host([plain]) .tag { border-color: currentColor; }

::slotted(*) { overflow: hidden; text-overflow: ellipsis; }

.x {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 15px;
    height: 15px;
    margin-right: -3px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    font-size: 12px;
    line-height: 1;
    cursor: pointer;
    opacity: .7;
}
.x:hover { opacity: 1; background: rgba(10, 26, 48, .08); }
.x[hidden] { display: none; }
.x svg { width: 9px; height: 9px; }
:host([closable="false"]) .x { display: none; }
`;

export default class Tag extends HTMLElement {

    #bubble;
    #x;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var bubble = document.createElement("span");
        bubble.className = "tag";

        var slot = document.createElement("slot");
        bubble.appendChild(slot);

        var x = document.createElement("button");
        x.type = "button";
        x.className = "x";
        x.setAttribute("aria-label", "移除");
        x.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>';
        bubble.appendChild(x);

        shadow.appendChild(bubble);
        this.#bubble = bubble;
        this.#x = x;

        x.addEventListener("click", function (e) {
            e.stopPropagation();
            emit(_this, "close", { value: "off" });
        });
    }

    connectedCallback() {
        if (!this.hasAttribute("type")) this.setAttribute("type", "default");
        this.#paint();
    }

    #paint() {
        var type = attr(this, "type", "default");
        var pair = COLORS[type] || COLORS.default;

        this.#bubble.style.background = flag(this, "plain") ? "transparent" : pair[0];
        this.#bubble.style.color = pair[1];
        this.#x.hidden = !flag(this, "closable");
    }

    static get observedAttributes() {
        return ["type", "plain", "closable"];
    }

    attributeChangedCallback() {
        if (this.#bubble) this.#paint();
    }
}

reflect(Tag.prototype, [
    ["type", "text"],
    ["plain", "bool"],
    ["size", "text"],
    ["closable", "bool"]
]);

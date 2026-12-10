import { style, T, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: flex;
    align-items: flex-start;
    font-family: ${T.font};
    color: ${T.ink};
}

::slotted(ui-step) {
    flex: 1;
    min-width: 0;
}
`;

export default class Steps extends HTMLElement {

    #observer;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);
        shadow.appendChild(document.createElement("slot"));

        this.#observer = new MutationObserver(function () { _this.#sync(); });
    }

    connectedCallback() {
        if (!this.hasAttribute("role")) this.setAttribute("role", "list");
        this.#observer.observe(this, { childList: true, subtree: true, attributeFilter: ["title", "desc"] });
        this.#sync();
    }

    disconnectedCallback() {
        if (this.#observer) this.#observer.disconnect();
    }

    get steps() {
        return Array.prototype.slice.call(this.querySelectorAll("ui-step"));
    }

    #syncing = false;

    #sync() {
        var steps = this.steps;
        if (!steps.length) return;

        var index = Number(attr(this, "value", "0")) || 0;
        if (index < 0) index = 0;
        if (index > steps.length - 1) index = steps.length - 1;

        // 越界时把 attribute 也拉回合法范围，保证 property 与界面一致
        if (!this.#syncing && String(index) !== this.getAttribute("value")) {
            this.#syncing = true;
            this.setAttribute("value", String(index));
            this.#syncing = false;
        }

        for (var i = 0; i < steps.length; i++) {
            var step = steps[i];
            step.setAttribute("index", String(i));
            if (i === steps.length - 1) step.setAttribute("data-last", "");
            else step.removeAttribute("data-last");

            var state = i < index ? "done" : (i === index ? "current" : "pending");
            if (step.getAttribute("data-state") !== state) step.setAttribute("data-state", state);
            if (flag(this, "clickable")) step.setAttribute("tabindex", "0");
        }
    }

    static get observedAttributes() {
        return ["value", "clickable"];
    }

    attributeChangedCallback() {
        if (this.#syncing) return;
        this.#sync();
    }
}

reflect(Steps.prototype, [
    ["value", "num"],
    ["clickable", "bool"]
]);

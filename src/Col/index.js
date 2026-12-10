import { style, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    box-sizing: border-box;
    flex: 0 0 auto;
    min-width: 0;
    padding: 0 calc(var(--gutter, 0px) / 2);
}
`;

export default class Col extends HTMLElement {

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);
        shadow.appendChild(document.createElement("slot"));
    }

    connectedCallback() {
        this.#paint();
    }

    #paint() {
        var span = Number(attr(this, "span", "24"));
        if (!Number.isFinite(span) || span <= 0) span = 24;
        if (span > 24) span = 24;

        var offset = Number(attr(this, "offset", "0"));
        if (!Number.isFinite(offset) || offset < 0) offset = 0;
        if (offset > 23) offset = 23;

        this.style.width = (span / 24 * 100).toFixed(4) + "%";
        this.style.marginLeft = offset ? (offset / 24 * 100).toFixed(4) + "%" : "";
    }

    static get observedAttributes() {
        return ["span", "offset"];
    }

    attributeChangedCallback() {
        if (this.shadowRoot) this.#paint();
    }
}

reflect(Col.prototype, [
    ["span", "num"],
    ["offset", "num"]
]);

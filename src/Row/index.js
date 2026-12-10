import { style, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: flex;
    flex-wrap: wrap;
    box-sizing: border-box;
    margin: 0 calc(var(--gutter, 0px) / -2);
    row-gap: var(--gutter, 0px);
}
`;

export default class Row extends HTMLElement {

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
        var gutter = Number(attr(this, "gutter", "0"));
        if (!Number.isFinite(gutter) || gutter < 0) gutter = 0;

        this.style.setProperty("--gutter", gutter + "px");

        var justify = attr(this, "justify", "");
        if (justify) this.style.justifyContent = justify === "start" ? "flex-start" : justify === "end" ? "flex-end" : justify;
        else this.style.removeProperty("justify-content");

        var align = attr(this, "align", "");
        if (align) this.style.alignItems = align === "start" ? "flex-start" : align === "end" ? "flex-end" : align;
        else this.style.removeProperty("align-items");
    }

    static get observedAttributes() {
        return ["gutter", "justify", "align"];
    }

    attributeChangedCallback() {
        if (this.shadowRoot) this.#paint();
    }
}

reflect(Row.prototype, [
    ["gutter", "num"],
    ["justify", "text"],
    ["align", "text"]
]);

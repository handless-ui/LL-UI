import { style, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: flex;
    gap: var(--gap, 8px);
    align-items: var(--align, stretch);
    justify-content: var(--justify, flex-start);
}
:host([wrap]) { flex-wrap: wrap; }
:host([direction="vertical"]) { flex-direction: column; }
:host([direction="vertical"]) ::slotted(*) { flex: none; }
`;

export default class Space extends HTMLElement {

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
        var size = Number(attr(this, "size", "8"));
        if (!Number.isFinite(size) || size < 0) size = 8;
        this.style.setProperty("--gap", size + "px");

        var align = attr(this, "align", "");
        if (align) this.style.setProperty("--align", align === "start" ? "flex-start" : align === "end" ? "flex-end" : align);
        else this.style.removeProperty("--align");

        var justify = attr(this, "justify", "");
        if (justify) this.style.setProperty("--justify", justify === "start" ? "flex-start" : justify === "end" ? "flex-end" : justify);
        else this.style.removeProperty("--justify");
    }

    static get observedAttributes() {
        return ["size", "align", "justify", "direction", "wrap"];
    }

    attributeChangedCallback() {
        if (this.shadowRoot) this.#paint();
    }
}

reflect(Space.prototype, [
    ["size", "num"],
    ["align", "text"],
    ["justify", "text"],
    ["direction", "text"],
    ["wrap", "bool"]
]);

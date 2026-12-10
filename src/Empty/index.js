import { style, T, attr, reflect } from "../shared/index.js";

const ILLU = `
<svg viewBox="0 0 120 96" aria-hidden="true">
  <ellipse cx="60" cy="82" rx="34" ry="5" fill="rgba(10,26,48,.06)"/>
  <rect x="30" y="22" width="60" height="46" rx="8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M30 34h60M38 26.5h.01M46 26.5h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M48 50l8 8 14-16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
</svg>`;

const CSS = `
:host {
    display: flex;
    justify-content: center;
    padding: 8px 0;
}
.inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    max-width: 320px;
    text-align: center;
    font-family: ${T.font};
    color: ${T.ink3};
}
.art {
    width: 132px;
    color: rgba(29, 78, 216, .38);
}
.art svg { display: block; width: 100%; height: auto; }
:host([size="small"]) .art { width: 88px; }
:host(:not([size="small"])) .art { width: 132px; }
.art[hidden], .t[hidden], .d[hidden] { display: none; }
.t {
    margin: 0;
    font-size: 14.5px;
    font-weight: 600;
    color: ${T.ink2};
}
.d {
    margin: 0;
    font-size: 13px;
    line-height: 1.7;
}
.slot { display: flex; justify-content: center; }
`;

export default class Empty extends HTMLElement {

    #art;
    #title;
    #desc;
    #slot;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var inner = document.createElement("div");
        inner.className = "inner";

        var art = document.createElement("div");
        art.className = "art";
        art.innerHTML = ILLU;

        var title = document.createElement("p");
        title.className = "t";

        var desc = document.createElement("p");
        desc.className = "d";

        var slot = document.createElement("div");
        slot.className = "slot";
        slot.innerHTML = "<slot></slot>";

        inner.appendChild(art);
        inner.appendChild(title);
        inner.appendChild(desc);
        inner.appendChild(slot);
        shadow.appendChild(inner);

        this.#art = art;
        this.#title = title;
        this.#desc = desc;
        this.#slot = slot;

        slot.addEventListener("slotchange", function () { _this.#paint(); });
    }

    connectedCallback() {
        this.#paint();
    }

    #hasSlot() {
        var slotted = this.querySelector("*");
        return !!slotted;
    }

    #paint() {
        var hasSlot = this.#hasSlot();

        this.#art.hidden = hasSlot;
        this.#title.hidden = false;
        this.#desc.hidden = true;
        this.#slot.hidden = !hasSlot;

        this.#title.textContent = attr(this, "text", "暂无数据");

        var desc = attr(this, "desc", "");
        if (desc) {
            this.#desc.hidden = false;
            this.#desc.textContent = desc;
        }
    }

    static get observedAttributes() {
        return ["text", "desc", "size"];
    }

    attributeChangedCallback() {
        if (this.#title) this.#paint();
    }
}

reflect(Empty.prototype, [
    ["text", "text"],
    ["desc", "text"],
    ["size", "text"]
]);

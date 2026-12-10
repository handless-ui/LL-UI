import { style, T, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: inline-flex;
    flex: none;
    --size: 40px;
    width: var(--size);
    height: var(--size);
}
.box {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 50%;
    background: linear-gradient(140deg, #dbe7ff, #eef3fb);
    color: ${T.primary};
    font-family: ${T.font};
    font-size: calc(var(--size) / 2.6);
    font-weight: 600;
    line-height: 1;
    user-select: none;
}
:host([shape="square"]) .box { border-radius: ${T.radius}; }
img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
img[hidden], .txt[hidden], slot[hidden] { display: none; }
.slot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
`;

export default class Avatar extends HTMLElement {

    #img;
    #text;
    #slot;
    #broken = false;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var box = document.createElement("div");
        box.className = "box";

        var img = document.createElement("img");
        img.alt = "";
        img.hidden = true;
        img.addEventListener("error", function () {
            _this.#broken = true;
            _this.#paint();
        });

        var text = document.createElement("span");
        text.className = "txt";

        var slot = document.createElement("slot");
        slot.className = "slot";

        box.appendChild(img);
        box.appendChild(text);
        box.appendChild(slot);
        shadow.appendChild(box);

        this.#img = img;
        this.#text = text;
        this.#slot = slot;

        slot.addEventListener("slotchange", function () { _this.#paint(); });
    }

    connectedCallback() {
        this.#paint();
    }

    #hasSlot() {
        return this.#slot.assignedNodes().some(function (n) {
            return n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim() !== "");
        });
    }

    #paint() {
        var size = Number(attr(this, "size", "40"));
        if (Number.isFinite(size) && size > 0) this.style.setProperty("--size", size + "px");

        var src = attr(this, "src", "");
        var hasSlot = this.#hasSlot();

        if (src && this.#img.getAttribute("src") !== src) {
            this.#broken = false;
            this.#img.src = src;
            this.#img.alt = attr(this, "alt", "");
        }

        var showImg = !!src && !this.#broken;

        this.#img.hidden = !showImg;
        this.#slot.hidden = !hasSlot;
        this.#text.hidden = showImg || hasSlot;

        if (!this.#text.hidden) {
            var name = attr(this, "text", "") || (this.textContent || "").trim();
            this.#text.textContent = name ? Array.from(name)[0] : "?";
        }

        if (!src) this.#img.removeAttribute("src");
    }

    static get observedAttributes() {
        return ["src", "alt", "size", "shape", "text"];
    }

    attributeChangedCallback() {
        if (this.#img) this.#paint();
    }
}

reflect(Avatar.prototype, [
    ["src", "text"],
    ["alt", "text"],
    ["text", "text"],
    ["size", "num"],
    ["shape", "text"]
]);

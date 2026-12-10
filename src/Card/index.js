import { style, T, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
    background: ${T.surface};
    border-radius: calc(${T.radius} + 4px);
    border: 1px solid ${T.line};
    overflow: hidden;
    transition: box-shadow .2s, border-color .2s, transform .2s;
}
:host([bordered="false"]) { border-color: transparent; }
:host([shadow="always"]) { box-shadow: 0 18px 40px -30px rgba(10, 26, 48, .45), 0 2px 6px rgba(10, 26, 48, .05); }
:host([shadow="hover"]:hover),
:host([shadow="always"]:hover) {
    box-shadow: 0 24px 48px -30px rgba(10, 26, 48, .5), 0 2px 6px rgba(10, 26, 48, .05);
    border-color: rgba(29, 78, 216, .28);
}
:host([clickable]) { cursor: pointer; }
:host([clickable]:focus-visible) {
    outline: 2px solid ${T.primary};
    outline-offset: 2px;
}

.cover { display: none; line-height: 0; }
.cover.on { display: block; }
.cover ::slotted(*) {
    display: block;
    width: 100%;
    object-fit: cover;
}

.head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 18px 20px 0;
}
.head.off { display: none; }
.head .text { min-width: 0; flex: 1; }
.title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: -.01em;
}
.subtitle {
    margin: 3px 0 0;
    font-size: 12.5px;
    line-height: 1.6;
    color: ${T.ink3};
}
.subtitle.off { display: none; }
.extra { flex: none; font-size: 12.5px; color: ${T.ink2}; }

.body { padding: 14px 20px 18px; font-size: 13.5px; line-height: 1.75; color: ${T.ink2}; }
:host([padding="none"]) .body { padding: 0; }
:host([padding="sm"]) .body { padding: 10px 14px; }
:host([padding="none"]) .head { padding: 0; }
:host([padding="none"]) .head + .body { padding: 0; }
.body.off { display: none; }

.foot {
    padding: 12px 20px 16px;
    border-top: 1px solid ${T.line};
    display: flex;
    gap: 10px;
    justify-content: flex-end;
}
.foot.off { display: none; }
`;

export default class Card extends HTMLElement {

    #head;
    #title;
    #subtitle;
    #body;
    #foot;
    #cover;
    #extraSlot;
    #extraText;
    #footSlot;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var cover = document.createElement("div");
        cover.className = "cover";
        var coverSlot = document.createElement("slot");
        coverSlot.name = "cover";
        cover.appendChild(coverSlot);

        var head = document.createElement("div");
        head.className = "head";
        var text = document.createElement("div");
        text.className = "text";
        var title = document.createElement("h3");
        title.className = "title";
        var subtitle = document.createElement("p");
        subtitle.className = "subtitle";
        text.appendChild(title);
        text.appendChild(subtitle);

        var extra = document.createElement("div");
        extra.className = "extra";
        var extraText = document.createElement("span");
        extraText.className = "extra-text";
        var extraSlot = document.createElement("slot");
        extraSlot.name = "extra";
        extra.appendChild(extraText);
        extra.appendChild(extraSlot);

        head.appendChild(text);
        head.appendChild(extra);

        var body = document.createElement("div");
        body.className = "body";
        body.appendChild(document.createElement("slot"));

        var foot = document.createElement("div");
        foot.className = "foot";
        var footSlot = document.createElement("slot");
        footSlot.name = "footer";
        foot.appendChild(footSlot);

        shadow.appendChild(cover);
        shadow.appendChild(head);
        shadow.appendChild(body);
        shadow.appendChild(foot);

        this.#cover = cover;
        this.#head = head;
        this.#title = title;
        this.#subtitle = subtitle;
        this.#body = body;
        this.#foot = foot;
        this.#extraSlot = extraSlot;
        this.#extraText = extraText;
        this.#footSlot = footSlot;

        coverSlot.addEventListener("slotchange", function () { _this.#paint(); });
        extraSlot.addEventListener("slotchange", function () { _this.#paint(); });
        footSlot.addEventListener("slotchange", function () { _this.#paint(); });
        this.addEventListener("keydown", function (event) {
            if (!flag(_this, "clickable")) return;
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            _this.click();
        });
    }

    connectedCallback() {
        this.#paint();
    }

    #paint() {
        var title = attr(this, "title", "");
        var subtitle = attr(this, "subtitle", "");
        var extra = attr(this, "extra", "");
        var hasExtraSlot = this.#hasLight(this.#extraSlot);

        this.#title.textContent = title;
        this.#title.hidden = !title;
        this.#subtitle.textContent = subtitle;
        this.#subtitle.hidden = !subtitle;

        this.#extraText.textContent = extra;
        this.#extraText.hidden = !extra;
        this.#extraSlot.hidden = !!extra;

        var hasExtra = !!(extra || hasExtraSlot);
        this.#head.hidden = !(title || subtitle || hasExtra);
        this.#head.classList.toggle("off", !(title || subtitle || hasExtra));

        this.#body.classList.toggle("off", !this.#hasLight(this.shadowRoot.querySelector("slot:not([name])")));
        this.#cover.classList.toggle("on", this.#hasLight(this.#cover.querySelector("slot")));
        this.#foot.classList.toggle("off", !this.#hasLight(this.#footSlot));

        if (flag(this, "clickable")) {
            if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
            this.setAttribute("role", "button");
        } else {
            this.removeAttribute("role");
        }
    }

    #hasLight(slot) {
        if (!slot) return false;
        var nodes = slot.assignedNodes({ flatten: true });
        return nodes.some(function (n) {
            return n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim() !== "");
        });
    }

    static get observedAttributes() {
        return ["title", "subtitle", "extra", "shadow", "bordered", "padding", "clickable"];
    }

    attributeChangedCallback() {
        if (this.#head) this.#paint();
    }
}

reflect(Card.prototype, [
    ["title", "text"],
    ["subtitle", "text"],
    ["extra", "text"],
    ["shadow", "text"],
    ["bordered", "bool"],
    ["padding", "text"],
    ["clickable", "bool"]
]);

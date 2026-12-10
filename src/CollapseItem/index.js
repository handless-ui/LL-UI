import { style, T, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
    background: ${T.surface};
    border-top: 1px solid ${T.line};
}
:host([data-first]) { border-top: 0; }
:host([disabled]) { opacity: .6; }

.head {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 13px 16px;
    font-family: ${T.font};
    font-size: 13.5px;
    font-weight: 500;
    color: ${T.ink};
    cursor: pointer;
    transition: background .16s;
}
.head:hover { background: rgba(29, 78, 216, .04); }
.head:focus-visible { outline: 2px solid ${T.primary}; outline-offset: -2px; }
:host([disabled]) .head { cursor: not-allowed; }

.title {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
}
.txt[hidden] { display: none; }
slot[hidden] { display: none; }

.arrow {
    flex: none;
    width: 8px;
    height: 8px;
    border-right: 1.6px solid ${T.ink3};
    border-bottom: 1.6px solid ${T.ink3};
    transform: rotate(-45deg);
    transition: transform .22s ease;
    margin-right: 2px;
}
:host([open]) .arrow { transform: rotate(45deg); }

.body {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows .22s ease;
}
:host([open]) .body { grid-template-rows: 1fr; }
.inner {
    min-height: 0;
    overflow: hidden;
}
.pad {
    padding: 0 16px 16px;
    font-size: 13px;
    line-height: 1.8;
    color: ${T.ink2};
}
`;

export default class CollapseItem extends HTMLElement {

    #head;
    #txt;
    #slot;
    #inner;

    /** 父级 Collapse 会写入真实序号 */
    index = -1;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var head = document.createElement("button");
        head.type = "button";
        head.className = "head";
        head.setAttribute("aria-expanded", "false");

        var title = document.createElement("span");
        title.className = "title";
        var txt = document.createElement("span");
        txt.className = "txt";
        var slot = document.createElement("slot");
        slot.name = "title";
        title.appendChild(txt);
        title.appendChild(slot);

        var arrow = document.createElement("span");
        arrow.className = "arrow";
        arrow.setAttribute("aria-hidden", "true");

        head.appendChild(title);
        head.appendChild(arrow);

        var body = document.createElement("div");
        body.className = "body";
        var inner = document.createElement("div");
        inner.className = "inner";
        inner.id = "body-" + Math.random().toString(36).slice(2, 8);
        var pad = document.createElement("div");
        pad.className = "pad";
        pad.appendChild(document.createElement("slot"));
        inner.appendChild(pad);
        body.appendChild(inner);

        shadow.appendChild(head);
        shadow.appendChild(body);

        head.setAttribute("aria-controls", inner.id);

        this.#head = head;
        this.#txt = txt;
        this.#slot = slot;
        this.#inner = inner;

        head.addEventListener("click", function () {
            if (flag(_this, "disabled")) return;
            var parent = _this.closest("ui-collapse");
            if (parent && typeof parent.toggle === "function") parent.toggle(_this.index, true);
        });

        slot.addEventListener("slotchange", function () { _this.#paint(); });
    }

    connectedCallback() {
        this.#paint();
        // 子项可能比父级晚升级，连上后请父级重新派一次展开态
        var parent = this.closest("ui-collapse");
        if (parent && typeof parent.refresh === "function") parent.refresh();
    }

    /** 父级 Collapse 调用：同步展开态（不派发事件） */
    setOpen(open) {
        this.#head.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) this.setAttribute("open", "");
        else this.removeAttribute("open");
    }

    #paint() {
        var title = attr(this, "title", "");
        this.#txt.textContent = title;
        this.#txt.hidden = !title;
        this.#slot.hidden = !!title;

        this.#head.tabIndex = flag(this, "disabled") ? -1 : 0;
        if (flag(this, "disabled")) this.#head.setAttribute("aria-disabled", "true");
        else this.#head.removeAttribute("aria-disabled");
    }

    static get observedAttributes() {
        return ["title", "disabled", "open"];
    }

    attributeChangedCallback() {
        if (this.#head) this.#paint();
    }
}

reflect(CollapseItem.prototype, [
    ["title", "text"],
    ["open", "bool"]
]);

import { style, T, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: flex;
    flex: 1;
    min-width: 0;
    font-family: ${T.font};
    color: ${T.ink};
}

.inner {
    position: relative;
    flex: 1;
    min-width: 0;
    padding-right: 14px;
}
:host([data-last]) .inner { padding-right: 0; }

/* 连接线：从圆点右侧拉到下一项 */
.line {
    position: absolute;
    left: 42px;
    right: 4px;
    top: 15px;
    height: 1.5px;
    background: ${T.line};
    transition: background-color .2s;
}
.line[hidden] { display: none; }
:host([data-state="done"]) .line { background: rgba(29, 78, 216, .45); }

.head {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 11px;
}

.dot {
    flex: none;
    width: 31px;
    height: 31px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 1.5px solid ${T.line};
    background: ${T.surface};
    color: ${T.ink3};
    font-family: ${T.mono};
    font-size: 12.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    transition: border-color .2s, background-color .2s, color .2s, box-shadow .2s;
}
.dot svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2.2; fill: none; stroke-linecap: round; }
.dot svg[hidden] { display: none; }

:host([data-state="current"]) .dot {
    border-color: ${T.primary};
    background: ${T.primary};
    color: #fff;
    box-shadow: 0 0 0 4px rgba(29, 78, 216, .12);
}
:host([data-state="done"]) .dot {
    border-color: rgba(29, 78, 216, .5);
    background: ${T.primarySoft};
    color: ${T.primary};
}

.text { min-width: 0; padding-top: 5px; position: relative; z-index: 1; background: ${T.surface}; }
.head.center .text { padding-top: 0; text-align: center; }

.title {
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.3;
    color: ${T.ink2};
    letter-spacing: -.01em;
}
:host([data-state="current"]) .title { color: ${T.ink}; }
:host([data-state="pending"]) .title { color: ${T.ink3}; font-weight: 500; }

.desc {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    line-height: 1.5;
    color: ${T.ink3};
}
.desc[hidden] { display: none; }
`;

export default class Step extends HTMLElement {

    #dot;
    #num;
    #check;
    #title;
    #desc;
    #line;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var inner = document.createElement("div");
        inner.className = "inner";
        var line = document.createElement("span");
        line.className = "line";
        line.setAttribute("aria-hidden", "true");
        inner.appendChild(line);

        var head = document.createElement("div");
        head.className = "head";

        var dot = document.createElement("span");
        dot.className = "dot";
        var num = document.createElement("span");
        var check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        check.setAttribute("viewBox", "0 0 20 20");
        check.setAttribute("aria-hidden", "true");
        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M4 10.6l4.2 4.2 7.8-9");
        check.appendChild(path);
        check.setAttribute("hidden", "");
        dot.appendChild(num);
        dot.appendChild(check);

        var text = document.createElement("div");
        text.className = "text";
        var title = document.createElement("div");
        title.className = "title";
        var desc = document.createElement("span");
        desc.className = "desc";
        text.appendChild(title);
        text.appendChild(desc);

        head.appendChild(dot);
        head.appendChild(text);
        inner.appendChild(head);
        shadow.appendChild(inner);

        this.#dot = dot;
        this.#num = num;
        this.#check = check;
        this.#title = title;
        this.#desc = desc;
        this.#line = line;
    }

    connectedCallback() {
        if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
        this.#sync();
    }

    #sync() {
        if (!this.#title) return;
        this.#title.textContent = attr(this, "title", "");
        var desc = attr(this, "desc", "");
        this.#desc.textContent = desc;
        this.#desc.hidden = !desc;

        var index = attr(this, "index", "0");
        this.#num.textContent = String(Number(index) + 1);

        var done = this.getAttribute("data-state") === "done";
        // SVG 元素的 hidden 不会反射成属性，必须显式 setAttribute
        if (done) this.#check.removeAttribute("hidden");
        else this.#check.setAttribute("hidden", "");
        this.#num.hidden = done;

        this.#line.hidden = this.hasAttribute("data-last");
        this.#dot.setAttribute("aria-label", this.#title.textContent);
    }

    static get observedAttributes() {
        return ["title", "desc", "index", "data-state", "data-last", "align"];
    }

    attributeChangedCallback() {
        this.#sync();
    }
}

reflect(Step.prototype, [
    ["title", "text"],
    ["desc", "text"]
]);

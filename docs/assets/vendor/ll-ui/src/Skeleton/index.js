import { style, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host { display: block; --row-h: 14px; }
.list { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 10px; }
.line {
    position: relative;
    height: var(--row-h);
    border-radius: 7px;
    background: rgba(10, 26, 48, .07);
    overflow: hidden;
}
.line.title { height: calc(var(--row-h) + 6px); width: 46%; border-radius: 8px; }
.line:last-of-type { width: 68%; }

.row { display: flex; gap: 14px; align-items: flex-start; }
.head {
    position: relative;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: rgba(10, 26, 48, .07);
    overflow: hidden;
}

:host([animated]) .line,
:host([animated]) .head {
    background: linear-gradient(90deg, rgba(10, 26, 48, .05) 25%, rgba(10, 26, 48, .10) 37%, rgba(10, 26, 48, .05) 63%);
    background-size: 400% 100%;
    animation: ll-skeleton 1.4s ease-in-out infinite;
}
@keyframes ll-skeleton {
    0% { background-position: 100% 50%; }
    100% { background-position: 0 50%; }
}
@media (prefers-reduced-motion: reduce) {
    :host([animated]) .line, :host([animated]) .head { animation: none; }
}
`;

export default class Skeleton extends HTMLElement {

    #list;
    #row;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var row = document.createElement("div");
        row.className = "row";
        var head = document.createElement("div");
        head.className = "head";
        var list = document.createElement("div");
        list.className = "list";
        row.appendChild(head);
        row.appendChild(list);

        shadow.appendChild(row);
        this.#list = list;
        this.#row = row;
    }

    connectedCallback() {
        this.#build();
    }

    #build() {
        var rows = Number(attr(this, "rows", "3")) || 3;
        var avatar = flag(this, "avatar");

        this.#row.firstChild.hidden = !avatar;

        this.#list.textContent = "";
        for (var i = 0; i < rows; i++) {
            var line = document.createElement("div");
            line.className = "line" + (i === 0 && !avatar ? " title" : "");
            this.#list.appendChild(line);
        }
    }

    static get observedAttributes() {
        return ["rows", "avatar"];
    }

    attributeChangedCallback() {
        if (this.#list) this.#build();
    }
}

reflect(Skeleton.prototype, [
    ["rows", "num"],
    ["avatar", "bool"],
    ["animated", "bool"]
]);

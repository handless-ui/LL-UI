import { style, T, attr, flag, reflect } from "../shared/index.js";

/**
 * 内置图标：都是 24×24 视口里的 path 片段。
 * 想要别的图形，直接写 path 属性塞自己的 d。
 */
const ICONS = {
    check: "M4 12.6 9.2 18 20 6.4",
    close: "M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5 21 21",
    arrowRight: "M4 12h15M13 6l6 6-6 6",
    arrowLeft: "M20 12H5M11 6l-6 6 6 6",
    arrowUp: "M12 20V5M6 11l6-6 6 6",
    arrowDown: "M12 4v15M6 13l6 6 6-6",
    info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.6v.01",
    warn: "M12 3.6 21 19.4H3zM12 9.4v4.6M12 17v.01",
    user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.6-6.4 8-6.4s8 2.4 8 6.4",
    mail: "M3 6h18v12H3zM3 7l9 6.4L21 7",
    bell: "M6.4 10a5.6 5.6 0 0 1 11.2 0c0 4.4 1.6 6 1.6 6H4.8s1.6-1.6 1.6-6zM10.6 19.6a1.6 1.6 0 0 0 2.8 0",
    settings: "M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zM19.4 12l1.6-2.2-1.8-3.1-2.7.4-1.5-1.4-.5-2.7h-3.4l-.5 2.7-1.5 1.4-2.7-.4-1.8 3.1L4.6 12l-1.6 2.2 1.8 3.1 2.7-.4 1.5 1.4.5 2.7h3.4l.5-2.7 1.5-1.4 2.7.4 1.8-3.1z",
    home: "M4 11 12 4l8 7v9h-5.5v-6h-5v6H4z",
    download: "M12 4v11M7.4 10.6 12 15.2l4.6-4.6M4.6 19.4h14.8",
    upload: "M12 18.6V7.6M7.4 12.2 12 7.6l4.6 4.6M4.6 19.4h14.8",
    refresh: "M19.4 12a7.4 7.4 0 1 1-2.2-5.2M19.6 4.4v4h-4",
    more: "M6 12h.01M12 12h.01M18 12h.01",
    star: "M12 4l2.6 5.4 5.9.9-4.3 4.2 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.3-4.2 5.9-.9z"
};

const FILLED = { star: true };

const CSS = `
:host {
    display: inline-flex;
    flex: none;
    vertical-align: middle;
    width: var(--size, 20px);
    height: var(--size, 20px);
    color: var(--color, currentColor);
}
svg { display: block; width: 100%; height: 100%; }
path {
    fill: none;
    stroke: currentColor;
    stroke-width: var(--sw, 1.9);
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
}
:host([filled]) path,
svg.fill path { fill: currentColor; stroke: none; }
:host([spin]) svg { animation: ll-icon-spin 1.1s linear infinite; }
@keyframes ll-icon-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
    :host([spin]) svg { animation-duration: 3s; }
}
`;

export default class Icon extends HTMLElement {

    #path;
    #svg;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");

        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        svg.appendChild(path);
        shadow.appendChild(svg);

        this.#svg = svg;
        this.#path = path;
    }

    connectedCallback() {
        this.#paint();
    }

    #paint() {
        var raw = attr(this, "path", "");
        var name = attr(this, "name", "");
        var d = raw || ICONS[name] || ICONS.info;

        if (this.#path.getAttribute("d") !== d) this.#path.setAttribute("d", d);

        var filled = raw ? flag(this, "filled") : (FILLED[name] || flag(this, "filled"));
        // 不能回写自己的 observedAttributes，否则 attributeChangedCallback 会无限递归
        this.#svg.classList.toggle("fill", !!filled);

        var size = Number(attr(this, "size", "20"));
        if (Number.isFinite(size) && size > 0) this.style.setProperty("--size", size + "px");

        var color = attr(this, "color", "");
        if (color) this.style.setProperty("--color", color);
        else this.style.removeProperty("--color");

        var label = attr(this, "label", "");
        if (label) {
            this.#svg.removeAttribute("aria-hidden");
            this.#svg.setAttribute("role", "img");
            this.#svg.setAttribute("aria-label", label);
        } else {
            this.#svg.setAttribute("aria-hidden", "true");
            this.#svg.removeAttribute("role");
            this.#svg.removeAttribute("aria-label");
        }
    }

    static get observedAttributes() {
        return ["name", "path", "size", "color", "label", "filled", "spin"];
    }

    attributeChangedCallback() {
        if (this.#path) this.#paint();
    }

    /** 可用内置图标列表，方便文档或编辑器列出来 */
    static get icons() {
        return Object.keys(ICONS);
    }
}

reflect(Icon.prototype, [
    ["name", "text"],
    ["path", "text"],
    ["size", "num"],
    ["color", "text"],
    ["label", "text"],
    ["filled", "bool"],
    ["spin", "bool"]
]);

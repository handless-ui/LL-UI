import { style, T, attr, flag, isDisabled, reflect } from "../shared/index.js";

const CSS = `
:host { display: inline; }

a {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 0 2px;
    border-radius: 4px;
    font-family: ${T.font};
    font-size: inherit;
    color: ${T.primary};
    text-decoration: none;
    cursor: pointer;
    transition: color .14s, background .14s;
}
a:hover { color: #153ea8; background: rgba(29, 78, 216, .07); }
:host([type="muted"]) a { color: ${T.ink2}; }
:host([type="muted"]) a:hover { color: ${T.ink}; background: rgba(10, 26, 48, .05); }
:host([type="danger"]) a { color: ${T.danger}; }
:host([type="danger"]) a:hover { color: #b42318; background: rgba(217, 45, 32, .08); }

:host([underline]) a { text-decoration: underline; text-underline-offset: 3px; text-decoration-color: rgba(29, 78, 216, .4); }
:host([underline]) a:hover { text-decoration-color: currentColor; }

a:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(29, 78, 216, .2);
}

.ext {
    width: 11px;
    height: 11px;
    flex: none;
    opacity: .75;
}
.ext path { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
.ext[hidden] { display: none; }

:host([disabled]) a,
a[aria-disabled="true"] {
    color: ${T.ink3};
    background: none;
    cursor: not-allowed;
    text-decoration: none;
    opacity: .7;
}
`;

export default class Link extends HTMLElement {

    #a;
    #ext;
    #slot;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var a = document.createElement("a");
        var slot = document.createElement("slot");
        var ext = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        ext.setAttribute("viewBox", "0 0 12 12");
        ext.setAttribute("aria-hidden", "true");
        ext.classList.add("ext");
        ext.innerHTML = '<path d="M4 8 10 2M5.4 2H10v4.6"/>';

        a.appendChild(slot);
        a.appendChild(ext);
        shadow.appendChild(a);

        this.#a = a;
        this.#ext = ext;
        this.#slot = slot;

        // 禁用态只拦跳转，不拦事件（方便宿主在捕获阶段自己处理）
        a.addEventListener("click", function (e) {
            if (isDisabled(_this)) {
                e.preventDefault();
                e.stopPropagation();
            }
        });

        slot.addEventListener("slotchange", function () { _this.#paint(); });
    }

    connectedCallback() {
        this.#paint();
    }

    #paint() {
        var href = attr(this, "href", "");
        var disabled = isDisabled(this);

        if (href) this.#a.setAttribute("href", href);
        else this.#a.removeAttribute("href");

        var target = attr(this, "target", "");
        if (target) this.#a.setAttribute("target", target);
        else this.#a.removeAttribute("target");

        if (target === "_blank") this.#a.setAttribute("rel", "noopener noreferrer");
        else this.#a.removeAttribute("rel");

        if (disabled) this.#a.setAttribute("aria-disabled", "true");
        else this.#a.removeAttribute("aria-disabled");

        this.#a.tabIndex = disabled ? -1 : 0;

        // 外链默认带 ↗ 标记；显式 external="false" 可关掉
        var external = flag(this, "external") || (target === "_blank" && /^https?:/.test(href));
        if (attr(this, "external", "") === "false") external = false;
        // SVG 元素没有 hidden 反射属性，只能改 attribute
        if (external) this.#ext.removeAttribute("hidden");
        else this.#ext.setAttribute("hidden", "");

        var label = attr(this, "label", "") || (this.textContent || "").trim();
        if (label) this.#a.setAttribute("aria-label", external ? label + "（新窗口打开）" : label);
        else this.#a.removeAttribute("aria-label");
    }

    static get observedAttributes() {
        return ["href", "target", "type", "underline", "disabled", "external", "label"];
    }

    attributeChangedCallback() {
        if (this.#a) this.#paint();
    }
}

reflect(Link.prototype, [
    ["href", "text"],
    ["target", "text"],
    ["type", "text"],
    ["underline", "bool"],
    ["disabled", "bool"],
    ["external", "bool"],
    ["label", "text"]
]);

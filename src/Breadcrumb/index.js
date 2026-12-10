import { style, T, attr, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
}

.bc {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    line-height: 1.6;
    color: ${T.ink3};
}

.sep {
    color: ${T.ink3};
    opacity: .7;
    font-size: 11px;
}
.sep[hidden] { display: none; }

a {
    color: ${T.ink2};
    text-decoration: none;
    border-radius: 4px;
    transition: color .16s;
}
a:hover { color: ${T.primary}; text-decoration: underline; text-underline-offset: 3px; }
a:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; }

.cur {
    color: ${T.ink};
    font-weight: 600;
}
`;

export default class Breadcrumb extends HTMLElement {

    #root;
    #observer;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var root = document.createElement("nav");
        root.className = "bc";
        root.setAttribute("aria-label", "面包屑");
        shadow.appendChild(root);
        this.#root = root;

        this.#observer = new MutationObserver(function () { _this.#render(); });
    }

    connectedCallback() {
        this.#observer.observe(this, { childList: true, subtree: true, characterData: true, attributeFilter: ["href"] });
        this.#render();
    }

    disconnectedCallback() {
        if (this.#observer) this.#observer.disconnect();
    }

    #items() {
        var list = [];
        var children = this.children;
        for (var i = 0; i < children.length; i++) {
            var node = children[i];
            if (node.tagName === "TEMPLATE") continue;
            var text = (node.textContent || "").replace(/\s+/g, " ").trim();
            if (!text) continue;
            list.push({
                text: text,
                href: node.getAttribute("href"),
                node: node
            });
        }
        return list;
    }

    #render() {
        if (!this.#root) return;

        var items = this.#items();
        var sig = items.map(function (x) { return x.text + "\u0001" + (x.href || ""); }).join("\u0002");
        var sepText = attr(this, "separator", "/");
        if (sig === this.#sig && sepText === this.#sep) return;
        this.#sig = sig;
        this.#sep = sepText;

        var self = this;
        this.#root.textContent = "";
        for (var i = 0; i < items.length; i++) {            if (i > 0) {
                var sep = document.createElement("span");
                sep.className = "sep";
                sep.setAttribute("aria-hidden", "true");
                sep.textContent = sepText;
                sep.hidden = !sepText;
                this.#root.appendChild(sep);
            }

            var last = i === items.length - 1;
            var item = items[i];

            if (!last && item.href) {
                var link = document.createElement("a");
                link.href = item.href;
                link.textContent = item.text;
                link.addEventListener("click", function (event) {
                    // 宿主自己接 click 就能接管跳转（比如前端路由）
                    event.preventDefault();
                    var anchor = event.currentTarget;
                    self.dispatchEvent(new CustomEvent("navigate", {
                        detail: { href: anchor.getAttribute("href") },
                        bubbles: false,
                        composed: false
                    }));
                });
                this.#root.appendChild(link);
            } else {
                var span = document.createElement("span");
                span.className = last ? "cur" : "";
                span.textContent = item.text;
                if (last) span.setAttribute("aria-current", "page");
                this.#root.appendChild(span);
            }
        }
    }

    #sig = "";
    #sep = "";

    static get observedAttributes() {
        return ["separator"];
    }

    attributeChangedCallback() {
        this.#render();
    }
}

reflect(Breadcrumb.prototype, [["separator", "text"]]);

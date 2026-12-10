import { style, T, emit, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    position: relative;
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
    padding-right: 30px;
}
:host([hidden]) { display: none; }

.content {
    display: block;
    height: 100%;
}

.rail {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    gap: 1px;
    max-height: 100%;
    overflow: auto;
    scrollbar-width: none;
    padding: 4px 2px;
    border-radius: 12px;
    background: rgba(255, 255, 255, .86);
    box-shadow: 0 6px 18px rgba(10, 26, 48, .08);
    backdrop-filter: blur(6px);
}
.rail::-webkit-scrollbar { display: none; }

.key {
    all: unset;
    box-sizing: border-box;
    width: 22px;
    height: 20px;
    display: grid;
    place-items: center;
    border-radius: 6px;
    font-family: ${T.mono};
    font-size: 11px;
    font-weight: 600;
    color: ${T.ink3};
    cursor: pointer;
}
.key:hover { background: ${T.primarySoft}; color: ${T.primary}; }
.key:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 0; }
.key[aria-current="true"] {
    background: ${T.primary};
    color: #fff;
}

/* 激活时浮出的大号提示字 */
.bubble {
    position: absolute;
    right: 32px;
    top: 50%;
    width: 46px;
    height: 46px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgba(10, 26, 48, .78);
    color: #fff;
    font-family: ${T.mono};
    font-size: 18px;
    font-weight: 600;
    opacity: 0;
    pointer-events: none;
    transform: translateY(-50%) scale(.86);
    transition: opacity .16s, transform .16s;
}
.bubble.show { opacity: 1; transform: translateY(-50%) scale(1); }
`;

export default class IndexBar extends HTMLElement {

    #rail;
    #bubble;
    #hideTimer = null;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var rail = document.createElement("div");
        rail.className = "rail";
        rail.setAttribute("role", "navigation");
        rail.setAttribute("aria-label", "字母索引");
        rail.addEventListener("click", function (event) {
            var key = event.target.closest ? event.target.closest(".key") : null;
            if (!key) return;
            _this.#select(key.dataset.key);
        });

        var bubble = document.createElement("div");
        bubble.className = "bubble";
        bubble.setAttribute("aria-hidden", "true");

        var content = document.createElement("div");
        content.className = "content";
        content.appendChild(document.createElement("slot"));

        shadow.appendChild(content);
        shadow.appendChild(rail);
        shadow.appendChild(bubble);

        this.#rail = rail;
        this.#bubble = bubble;
    }

    connectedCallback() {
        this.#render();
    }

    #keys() {
        var raw = attr(this, "keys", "");
        if (!raw) raw = "A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,#";
        return raw.split(",").map(function (k) { return k.trim(); }).filter(Boolean);
    }

    #select(key) {
        var keys = this.#keys();
        var index = keys.indexOf(key);
        if (index < 0) return;

        this.setAttribute("value", key);
        this.#render();

        this.#bubble.textContent = key;
        this.#bubble.classList.add("show");
        if (this.#hideTimer) clearTimeout(this.#hideTimer);
        this.#hideTimer = setTimeout(function () { this.#bubble.classList.remove("show"); }.bind(this), 700);

        emit(this, "select", { value: key, key: key, index: index });
    }

    #render() {
        if (!this.#rail) return;

        var keys = this.#keys();
        var active = attr(this, "value", "");
        var disabled = flag(this, "disabled");

        var sig = keys.join("\u0001");
        if (sig !== this.#sig) {
            this.#sig = sig;
            this.#rail.textContent = "";
            keys.forEach(function (key) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "key";
                btn.dataset.key = key;
                btn.textContent = key;
                btn.disabled = disabled;
                this.#rail.appendChild(btn);
            }, this);
        }

        var buttons = this.#rail.querySelectorAll(".key");
        for (var i = 0; i < buttons.length; i++) {
            var on = buttons[i].dataset.key === active;
            buttons[i].setAttribute("aria-current", on ? "true" : "false");
            buttons[i].disabled = disabled;
        }
    }

    #sig = "";

    static get observedAttributes() {
        return ["keys", "value", "disabled"];
    }

    attributeChangedCallback() {
        if (!this.isConnected) return;
        this.#render();
    }
}

reflect(IndexBar.prototype, [
    ["keys", "text"],
    ["value", "text"],
    ["disabled", "bool"]
]);

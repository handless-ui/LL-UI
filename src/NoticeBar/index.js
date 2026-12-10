import { style, T, emit, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
}

.bar {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--nb-bg, #eef4ff);
    border: 1px solid var(--nb-line, rgba(29, 78, 216, .18));
    overflow: hidden;
}

:host([type="success"]) .bar { --nb-bg: #ecfdf3; --nb-line: rgba(4, 120, 87, .2); --nb-ink: #046c4e; }
:host([type="warning"]) .bar { --nb-bg: #fff7e8; --nb-line: rgba(180, 83, 9, .24); --nb-ink: #9a4c07; }
:host([type="danger"]) .bar { --nb-bg: #fef2f2; --nb-line: rgba(217, 45, 32, .22); --nb-ink: #b42318; }

.ic {
    flex: none;
    width: 18px;
    height: 18px;
    display: grid;
    place-items: center;
    color: var(--nb-ink, ${T.primary});
}
.ic svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 1.8; fill: none; stroke-linecap: round; }

.body {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font-size: 13px;
    line-height: 1.5;
    color: var(--nb-ink, ${T.ink2});
}
.body[hidden] { display: none; }

/* 不滚动：普通文本，超出换行 */
.text { display: block; }
.text .link {
    all: unset;
    margin-left: 8px;
    font-weight: 600;
    color: var(--nb-ink, ${T.primary});
    cursor: pointer;
    text-decoration: underline;
}
.text .link:hover { opacity: .8; }

/* 滚动：两份内容首尾相接，整体左移一半 */
.track {
    display: flex;
    width: max-content;
    animation: slide var(--nb-speed, 14s) linear infinite;
}
.track.paused { animation-play-state: paused; }
.track > span {
    display: inline-block;
    padding-right: 64px;
    white-space: nowrap;
}
@keyframes slide {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
}

.close {
    all: unset;
    flex: none;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 7px;
    color: var(--nb-ink, ${T.ink3});
    opacity: .7;
    cursor: pointer;
}
.close:hover { opacity: 1; background: rgba(10, 26, 48, .06); }
.close:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 1px; }
.close svg { width: 12px; height: 12px; stroke: currentColor; stroke-width: 2; fill: none; }
.close[hidden] { display: none; }
`;

const ICONS = {
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8.2v.1M12 11.4V16"/></svg>',
    success: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/></svg>',
    warning: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l8.4 14.6H3.6z"/><path d="M12 9.6v3.2M12 15.6v.1"/></svg>',
    danger: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.4v5.6M12 16v.1"/></svg>'
};

export default class NoticeBar extends HTMLElement {

    #bar;
    #icon;
    #body;
    #close;
    #text = "";
    #live;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var bar = document.createElement("div");
        bar.className = "bar";
        bar.setAttribute("role", "status");

        var icon = document.createElement("span");
        icon.className = "ic";
        icon.setAttribute("aria-hidden", "true");

        var body = document.createElement("div");
        body.className = "body";

        var live = document.createElement("slot");
        live.hidden = true;

        var close = document.createElement("button");
        close.type = "button";
        close.className = "close";
        close.setAttribute("aria-label", "关闭通知");
        close.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5l-10 10"/></svg>';

        bar.appendChild(icon);
        bar.appendChild(body);
        bar.appendChild(live);
        bar.appendChild(close);
        shadow.appendChild(bar);

        this.#bar = bar;
        this.#icon = icon;
        this.#body = body;
        this.#live = live;
        this.#close = close;

        close.addEventListener("click", function () {
            _this.hidden = true;
            emit(_this, "close", { value: "off" });
        });

        body.addEventListener("mouseenter", function () { _this.#pause(true); });
        body.addEventListener("mouseleave", function () { _this.#pause(false); });
    }

    connectedCallback() {
        this.#sync();
        if (!this.hasAttribute("role")) this.setAttribute("role", "note");
    }

    #pause(on) {
        var track = this.#body.querySelector(".track");
        if (track) track.classList.toggle("paused", on);
    }

    #readText() {
        var own = attr(this, "text", "");
        if (own) return own;
        return (this.textContent || "").replace(/\s+/g, " ").trim();
    }

    #sync() {
        if (!this.#bar) return;

        var type = attr(this, "type", "info");
        this.#icon.innerHTML = ICONS[type] || ICONS.info;

        var text = this.#readText();
        var speed = attr(this, "speed", "14");

        var closable = flag(this, "closable");
        this.#close.hidden = !closable;

        var link = attr(this, "link-text", "");
        var scrollable = flag(this, "scrollable");

        var signature = [text, link, scrollable, speed, type].join("\u0001");
        if (signature === this.#sig) return;
        this.#sig = signature;

        this.#body.textContent = "";

        if (scrollable && text) {
            this.#bar.style.setProperty("--nb-speed", speed + "s");
            var track = document.createElement("div");
            track.className = "track";
            for (var i = 0; i < 2; i++) {
                var span = document.createElement("span");
                span.textContent = text;
                if (link && i === 0) {
                    var jump = document.createElement("button");
                    jump.type = "button";
                    jump.className = "link";
                    jump.textContent = link;
                    jump.addEventListener("click", function () {
                        this.dispatchEvent(new CustomEvent("link", { detail: { value: "on" }, bubbles: false, composed: false }));
                    }.bind(this));
                    span.appendChild(jump);
                }
                track.appendChild(span);
            }
            this.#body.appendChild(track);
        } else {
            var p = document.createElement("p");
            p.className = "text";
            p.style.margin = "0";
            p.textContent = text;
            if (link) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "link";
                btn.textContent = link;
                btn.addEventListener("click", function () {
                    this.dispatchEvent(new CustomEvent("link", { detail: { value: "on" }, bubbles: false, composed: false }));
                }.bind(this));
                p.appendChild(btn);
            }
            this.#body.appendChild(p);
        }

        this.#body.hidden = !text;
        this.hidden = false;
    }

    #sig = "";

    static get observedAttributes() {
        return ["text", "type", "scrollable", "closable", "link-text", "speed"];
    }

    attributeChangedCallback() {
        this.#sync();
    }
}

reflect(NoticeBar.prototype, [
    ["text", "text"],
    ["type", "text"],
    ["scrollable", "bool"],
    ["closable", "bool"],
    ["linkText", "link-text", "text"],
    ["speed", "text"]
]);

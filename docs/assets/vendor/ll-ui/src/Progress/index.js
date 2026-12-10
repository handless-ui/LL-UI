import { style, T, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host { display: block; --p: 0%; --v: 0; }
.rail {
    position: relative;
    height: 8px;
    border-radius: 999px;
    background: rgba(10, 26, 48, .08);
    overflow: hidden;
}
.bar {
    height: 100%;
    width: var(--p);
    border-radius: inherit;
    background: linear-gradient(90deg, #93b4ff, ${T.primary});
    transition: width .24s ease-out;
}
.meta {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-top: 7px;
    font-family: ${T.font};
    font-size: 12.5px;
    color: ${T.ink3};
    font-variant-numeric: tabular-nums;
}
.meta b { color: ${T.ink2}; font-weight: 600; }
.meta[hidden] { display: none; }

.ring {
    position: relative;
    width: 96px;
    height: 96px;
    margin: 0 auto;
}
.ring svg { display: block; width: 100%; height: 100%; transform: rotate(-90deg); }
.ring .track { fill: none; stroke: rgba(10, 26, 48, .08); stroke-width: 8; }
.ring .fill {
    fill: none;
    stroke: ${T.primary};
    stroke-width: 8;
    stroke-linecap: round;
    transition: stroke-dashoffset .3s ease-out;
}
.ring .num {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: ${T.font};
    font-size: 20px;
    font-weight: 700;
    color: ${T.ink};
    font-variant-numeric: tabular-nums;
}
:host([status="success"]) .bar,
:host([status="success"]) .ring .fill { background: linear-gradient(90deg, #6ee7b7, #059669); }
:host([status="success"]) .ring .fill { stroke: #059669; }

:host([shape="ring"]) .rail,
:host([shape="ring"]) .meta { display: none; }
:host(:not([shape="ring"])) .ring { display: none; }
`;

const R = 42;
const C = 2 * Math.PI * R;

export default class Progress extends HTMLElement {

    #bar;
    #meta;
    #val;
    #label;
    #ringFill;
    #ringNum;
    #syncing = false;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        // 线性
        var rail = document.createElement("div");
        rail.className = "rail";
        var bar = document.createElement("div");
        bar.className = "bar";
        rail.appendChild(bar);

        var meta = document.createElement("div");
        meta.className = "meta";
        var label = document.createElement("span");
        var val = document.createElement("b");
        meta.appendChild(label);
        meta.appendChild(val);

        // 环形
        var ring = document.createElement("div");
        ring.className = "ring";
        ring.innerHTML =
            '<svg viewBox="0 0 96 96" aria-hidden="true">' +
            '<circle class="track" cx="48" cy="48" r="' + R + '"/>' +
            '<circle class="fill" cx="48" cy="48" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/>' +
            "</svg>" +
            '<span class="num"></span>';

        shadow.appendChild(rail);
        shadow.appendChild(meta);
        shadow.appendChild(ring);

        this.#bar = bar;
        this.#meta = meta;
        this.#val = val;
        this.#label = label;
        this.#ringFill = ring.querySelector(".fill");
        this.#ringNum = ring.querySelector(".num");
    }

    connectedCallback() {
        this.#paint();
    }

    #paint() {
        var n = Number(attr(this, "value", "0"));
        if (!Number.isFinite(n)) n = 0;
        n = Math.min(100, Math.max(0, n));

        var label = attr(this, "label", "");
        var status = attr(this, "status", "");
        if (status === "success" && !label) label = "已完成";
        if (status === "error") n = Math.min(100, n);

        this.#bar.style.width = n + "%";
        this.#ringFill.setAttribute("stroke-dashoffset", String(C - (C * n) / 100));
        this.#ringNum.textContent = Math.round(n) + "%";
        this.#val.textContent = Math.round(n) + "%";
        this.#label.textContent = label;

        this.#meta.hidden = !flag(this, "show-text");
        this.setAttribute("role", "progressbar");
        this.setAttribute("aria-valuemin", "0");
        this.setAttribute("aria-valuemax", "100");
        this.setAttribute("aria-valuenow", String(Math.round(n)));
    }

    static get observedAttributes() {
        return ["value", "label", "show-text", "shape", "status"];
    }

    attributeChangedCallback() {
        if (this.#bar) this.#paint();
    }
}

reflect(Progress.prototype, [
    ["value", "num"],
    ["label", "text"],
    ["show-text", "bool"],
    ["shape", "text"],
    ["status", "text"]
]);

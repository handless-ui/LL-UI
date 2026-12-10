import { style, T, emitValue, isDisabled, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host { display: flex; align-items: center; gap: 12px; --fill: 50%; }
.track { flex: 1; min-width: 0; display: flex; }
input[type="range"] {
    all: unset;
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 28px;
    cursor: pointer;
}

input[type="range"]::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(90deg, ${T.primary} 0 var(--fill), ${T.line} var(--fill) 100%);
}
input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    margin-top: -6px;
    border-radius: 50%;
    background: ${T.surface};
    border: 2px solid ${T.primary};
    box-shadow: 0 2px 6px rgba(10, 26, 48, .18);
    transition: transform .12s, box-shadow .12s;
}
input[type="range"]:active::-webkit-slider-thumb { transform: scale(1.12); }

input[type="range"]::-moz-range-track {
    height: 6px;
    border-radius: 999px;
    background: ${T.line};
}
input[type="range"]::-moz-range-progress {
    height: 6px;
    border-radius: 999px;
    background: ${T.primary};
}
input[type="range"]::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: ${T.surface};
    border: 2px solid ${T.primary};
    box-shadow: 0 2px 6px rgba(10, 26, 48, .18);
}

input[type="range"]:focus-visible::-webkit-slider-thumb {
    box-shadow: 0 0 0 4px rgba(29, 78, 216, .18);
}

.num {
    flex: none;
    min-width: 44px;
    font-family: ${T.mono};
    font-size: 13px;
    color: ${T.ink2};
    text-align: right;
    font-variant-numeric: tabular-nums;
}
:host([disabled]) { opacity: .55; }
:host([disabled]) input { cursor: not-allowed; }
`;

export default class Slider extends HTMLElement {

    #input;
    #num;
    #syncing = false;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var track = document.createElement("div");
        track.className = "track";

        var input = document.createElement("input");
        input.type = "range";
        track.appendChild(input);

        var num = document.createElement("span");
        num.className = "num";

        shadow.appendChild(track);
        shadow.appendChild(num);
        this.#input = input;
        this.#num = num;

        // 拖动过程中每一次值变化都写回属性并派发（与其它组件同一套约定）
        input.addEventListener("input", function (e) {
            // 原生 input 事件是 composed 的，会自己穿到宿主上；拦住它，
            // 让宿主只收到一份带 detail 的 CustomEvent
            e.stopPropagation();
            var value = Number(input.value);
            _this.setAttribute("value", String(value));
            _this.#syncAttrs();
            emitValue(_this, String(value));
        });

        // 原生 change 会在松手时发，这里只需拦住它，别让它重复穿到宿主上
        input.addEventListener("change", function (e) {
            e.stopPropagation();
        });

        this.#syncAttrs();
    }

    #syncAttrs() {
        this.#syncing = true;

        var min = Number(attr(this, "min", "0")) || 0;
        var max = Number(attr(this, "max", "100"));
        if (!Number.isFinite(max) || max <= min) max = min + 100;

        var step = Number(attr(this, "step", "1"));
        if (!Number.isFinite(step) || step <= 0) step = 1;

        this.#input.min = String(min);
        this.#input.max = String(max);
        this.#input.step = String(step);

        var value = Number(attr(this, "value", String(min)));
        if (!Number.isFinite(value)) value = min;
        value = Math.min(max, Math.max(min, value));

        this.#input.value = String(value);
        this.#input.disabled = isDisabled(this);

        var pct = ((value - min) / (max - min)) * 100;
        this.#input.style.setProperty("--fill", pct.toFixed(2) + "%");
        this.#num.hidden = !flag(this, "show-value");
        this.#num.textContent = attr(this, "format", "value") === "percent"
            ? Math.round(pct) + "%"
            : String(value);

        this.#syncing = false;
    }

    static get observedAttributes() {
        return ["value", "min", "max", "step", "disabled", "show-value", "format"];
    }

    attributeChangedCallback(name) {
        if (this.#syncing || !this.#input) return;
        // 外部改 value 只同步界面，不回派事件
        this.#syncAttrs();
    }

    focus(options) {
        this.#input.focus(options);
    }

    blur() {
        this.#input.blur();
    }
}

reflect(Slider.prototype, [
    ["value", "num"],
    ["min", "num"],
    ["max", "num"],
    ["step", "num"],
    ["show-value", "bool"],
    ["disabled", "bool"]
]);

import { style, T, emitValue, attr, flag, focusable, isDisabled, reflect } from "../shared/index.js";

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.46 6.1 20.58l1.13-6.58L2.45 9.34l6.6-.96z"/></svg>';

const CSS = `
:host {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
    border-radius: 8px;
    cursor: pointer;
    --s: 26px;
}
:host(:focus-visible) {
    outline: none;
    box-shadow: 0 0 0 3px rgba(29, 78, 216, .18);
}
.stars {
    display: flex;
    align-items: center;
    gap: 2px;
}
.star {
    display: block;
    position: relative;
    flex: none;
    width: var(--s);
    height: var(--s);
}
.star svg {
    display: block;
    width: var(--s);
    height: var(--s);
}
.star .base { display: block; }
.star .base path { fill: rgba(10, 26, 48, .16); }
.star .fill {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: 0;
    overflow: hidden;
}
.star .fill svg path { fill: ${T.primary}; }
:host([readonly]) { cursor: default; }
:host([disabled]) { opacity: .5; cursor: not-allowed; }
:host([disabled]) .star .fill svg path { fill: ${T.ink3}; }
`;

export default class Rate extends HTMLElement {

    #box;
    #cells = [];
    #syncing = false;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var box = document.createElement("div");
        box.className = "stars";
        shadow.appendChild(box);
        this.#box = box;

        // 悬停预览
        box.addEventListener("pointermove", function (e) {
            if (_this.#locked()) return;
            var v = _this.#valueAt(e);
            if (v != null) _this.#paint(v);
        });

        box.addEventListener("pointerleave", function () {
            if (_this.#locked()) return;
            _this.#paint(_this.#committed());
        });

        // 点击落定
        box.addEventListener("click", function (e) {
            if (_this.#locked()) return;
            var v = _this.#valueAt(e);
            if (v == null) return;
            _this.#commit(v);
        });

        // 键盘：← → 一次一格，按住 Shift 是整格
        this.addEventListener("keydown", function (e) {
            if (_this.#locked()) return;
            var step = flag(_this, "allow-half") && !e.shiftKey ? 0.5 : 1;
            var v = _this.#committed();

            if (e.key === "ArrowRight" || e.key === "ArrowUp") v += step;
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") v -= step;
            else if (e.key === "Home") v = 0;
            else if (e.key === "End") v = _this.#max();
            else return;

            e.preventDefault();
            _this.#commit(v);
        });

        this.#build();
    }

    connectedCallback() {
        // a11y 属性不能写在 constructor 里（规范不允许构造期加属性）
        focusable(this);
        if (!this.hasAttribute("role")) this.setAttribute("role", "slider");
        this.#paint(this.#committed());
    }

    #locked() {
        return flag(this, "readonly") || isDisabled(this);
    }

    #max() {
        return Math.max(1, Number(attr(this, "count", "5")) || 5);
    }

    #committed() {
        var v = Number(attr(this, "value", "0"));
        if (!Number.isFinite(v)) v = 0;
        return Math.min(this.#max(), Math.max(0, v));
    }

    /** 从指针位置算出目标值；指针不在星星上时返回 null */
    #valueAt(e) {
        var path = e.composedPath();
        var cell = null;
        for (var i = 0; i < path.length; i++) {
            var node = path[i];
            if (node && node.classList && node.classList.contains("star")) {
                cell = node;
                break;
            }
        }
        if (!cell) return null;

        var index = Number(cell.dataset.index);
        var rect = cell.getBoundingClientRect();
        var ratio = (e.clientX - rect.left) / rect.width;

        if (flag(this, "allow-half") && ratio < 0.5) return index + 0.5;
        return index + 1;
    }

    #build() {
        var _this = this;
        var count = this.#max();
        var size = Number(attr(this, "size", "26"));
        if (Number.isFinite(size) && size > 0) this.style.setProperty("--s", size + "px");

        this.#box.textContent = "";
        this.#cells = [];

        for (var i = 0; i < count; i++) {
            var cell = document.createElement("span");
            cell.className = "star";
            cell.dataset.index = String(i);
            cell.innerHTML = '<span class="base">' + STAR + '</span><span class="fill">' + STAR + "</span>";
            this.#box.appendChild(cell);
            this.#cells.push(cell);
        }

        this.#paint(this.#committed());
    }

    /** 只刷界面，不写属性、不派发事件 */
    #paint(value) {
        this.#cells.forEach(function (cell, i) {
            var part = Math.min(1, Math.max(0, value - i));
            cell.querySelector(".fill").style.width = (part * 100).toFixed(2) + "%";
        });
        this.setAttribute("aria-valuenow", String(value));
        this.setAttribute("aria-valuemin", "0");
        this.setAttribute("aria-valuemax", String(this.#max()));
    }

    #commit(value) {
        var v = Math.min(this.#max(), Math.max(0, value));
        this.#paint(v);
        if (v === this.#committed()) return;

        this.setAttribute("value", String(v));
        emitValue(this, String(v));
    }

    static get observedAttributes() {
        return ["value", "count", "size", "readonly", "disabled"];
    }

    attributeChangedCallback(name) {
        if (this.#syncing || !this.#box) return;

        if (name === "value") {
            this.#paint(this.#committed());
            return;
        }
        if (name === "count" || name === "size") {
            this.#build();
            return;
        }
        this.#paint(this.#committed());
    }
}

reflect(Rate.prototype, [
    ["value", "num"],
    ["count", "num"],
    ["size", "num"],
    ["allow-half", "bool"],
    ["readonly", "bool"],
    ["disabled", "bool"]
]);

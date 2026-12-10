import { style, T, emitValue, isDisabled, attr, reflect } from "../shared/index.js";

const CSS = `
:host { display: block; position: relative; }

.control {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    height: 40px;
    padding: 0 12px;
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: ${T.radius};
    font-family: ${T.font};
    font-size: 14px;
    color: ${T.ink};
    text-align: left;
    cursor: pointer;
    transition: border-color .16s, box-shadow .16s;
}
.control:focus-visible, :host([open]) .control {
    border-color: ${T.primary};
    box-shadow: 0 0 0 3px rgba(29, 78, 216, .12);
    outline: none;
}
.label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}
.label.is-empty { color: ${T.ink3}; }
.arrow {
    flex: none;
    width: 10px;
    height: 10px;
    border-right: 1.5px solid ${T.ink3};
    border-bottom: 1.5px solid ${T.ink3};
    transform: translateY(-2px) rotate(45deg);
    transition: transform .18s;
}
:host([open]) .arrow { transform: translateY(2px) rotate(-135deg); }

.panel {
    position: absolute;
    left: 0;
    right: 0;
    top: calc(100% + 6px);
    z-index: 20;
    max-height: 240px;
    overflow: auto;
    padding: 6px;
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: ${T.radius};
    box-shadow: 0 12px 32px rgba(10, 26, 48, .14);
    box-sizing: border-box;
    display: none;
}
:host([open]) .panel { display: block; }

.opt {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 10px;
    border-radius: 8px;
    font-family: ${T.font};
    font-size: 14px;
    color: ${T.ink};
    cursor: pointer;
}
.opt:hover, .opt.active { background: ${T.bg}; }
.opt.on { color: ${T.primary}; font-weight: 600; }
.opt.on::after {
    content: "";
    margin-left: auto;
    width: 8px;
    height: 5px;
    border-left: 1.5px solid ${T.primary};
    border-bottom: 1.5px solid ${T.primary};
    transform: rotate(-45deg);
}
.opt[data-disabled] { color: ${T.ink3}; cursor: not-allowed; background: none; }
.empty {
    padding: 10px;
    font-family: ${T.font};
    font-size: 13px;
    color: ${T.ink3};
    text-align: center;
}
:host([disabled]) .control { background: ${T.bg}; opacity: .6; cursor: not-allowed; }
`;

export default class Select extends HTMLElement {

    #control;
    #label;
    #panel;
    #list = [];
    #active = -1;
    #observer;
    #onDocDown;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var control = document.createElement("button");
        control.type = "button";
        control.className = "control";
        control.setAttribute("role", "combobox");
        control.setAttribute("aria-haspopup", "listbox");
        control.setAttribute("aria-expanded", "false");

        var label = document.createElement("span");
        label.className = "label is-empty";

        var arrow = document.createElement("span");
        arrow.className = "arrow";
        arrow.setAttribute("aria-hidden", "true");

        control.appendChild(label);
        control.appendChild(arrow);

        var panel = document.createElement("div");
        panel.className = "panel";
        panel.setAttribute("role", "listbox");

        shadow.appendChild(control);
        shadow.appendChild(panel);
        this.#control = control;
        this.#label = label;
        this.#panel = panel;

        // 点控制条：开 / 关
        control.addEventListener("click", function () {
            if (isDisabled(_this)) return;
            if (_this.hasAttribute("open")) _this.removeAttribute("open");
            else _this.setAttribute("open", "");
        });

        // 选项：事件委托，从 composedPath 里认出被点的 .opt
        panel.addEventListener("click", function (e) {
            var path = e.composedPath();
            for (var i = 0; i < path.length; i++) {
                var node = path[i];
                if (node && node.classList && node.classList.contains("opt")) {
                    _this.#choose(Number(node.dataset.index));
                    return;
                }
            }
        });

        // 键盘：↑↓ / Home / End / Enter / Esc
        control.addEventListener("keydown", function (e) {
            if (isDisabled(_this)) return;
            var open = _this.hasAttribute("open");

            if (e.key === "Escape" && open) {
                _this.removeAttribute("open");
                e.preventDefault();
                return;
            }

            if (!open) {
                if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
                    _this.setAttribute("open", "");
                    _this.#move(e.key === "ArrowUp" ? -1 : 1);
                    e.preventDefault();
                }
                return;
            }

            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                _this.#move(e.key === "ArrowDown" ? 1 : -1);
                e.preventDefault();
            } else if (e.key === "Home") {
                _this.#jump(0);
                e.preventDefault();
            } else if (e.key === "End") {
                _this.#jump(_this.#list.length - 1);
                e.preventDefault();
            } else if (e.key === "Enter" || e.key === " ") {
                _this.#choose(_this.#active);
                e.preventDefault();
            }
        });

        // 点外面就收起
        this.#onDocDown = function (e) {
            if (!_this.hasAttribute("open")) return;
            if (e.composedPath().indexOf(_this) >= 0) return;
            _this.removeAttribute("open");
        };

        // 子选项增删改 → 重建列表
        this.#observer = new MutationObserver(function () { _this.#rebuild(); });

        this.#rebuild();
    }

    connectedCallback() {
        var _this = this;
        document.addEventListener("pointerdown", this.#onDocDown, true);
        this.#observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
        // 首帧之后再对齐一次，等 option 上的 value / disabled 都到位
        queueMicrotask(function () { _this.#rebuild(); });
    }

    disconnectedCallback() {
        document.removeEventListener("pointerdown", this.#onDocDown, true);
        this.#observer.disconnect();
    }

    #rebuild() {
        var _this = this;
        var opts = Array.prototype.slice.call(this.querySelectorAll("option"));
        this.#list = opts;
        this.#active = -1;

        this.#panel.textContent = "";

        if (!opts.length) {
            var empty = document.createElement("div");
            empty.className = "empty";
            empty.textContent = "没有可选项";
            this.#panel.appendChild(empty);
            this.#paint();
            return;
        }

        opts.forEach(function (opt, i) {
            var item = document.createElement("div");
            item.className = "opt";
            item.setAttribute("role", "option");
            item.dataset.index = String(i);
            if (opt.disabled) {
                item.dataset.disabled = "";
                item.setAttribute("aria-disabled", "true");
            }
            item.textContent = (opt.textContent || "").trim();
            _this.#panel.appendChild(item);
        });

        this.#paint();
    }

    /** 把 value 与列表对齐，刷新控制条文案与选中标记 */
    #paint() {
        var _this = this;
        var value = attr(this, "value", "");
        var matched = -1;
        var text = "";

        this.#list.forEach(function (opt, i) {
            if (matched < 0 && value !== "" && opt.value === value) {
                matched = i;
                text = (opt.textContent || "").trim();
            }
        });

        this.#label.textContent = text || attr(this, "placeholder", "请选择");
        this.#label.classList.toggle("is-empty", !text);
        this.#control.setAttribute("aria-expanded", this.hasAttribute("open") ? "true" : "false");
        this.#control.disabled = isDisabled(this);

        var items = this.#panel.querySelectorAll(".opt");
        Array.prototype.forEach.call(items, function (el, i) {
            el.classList.toggle("on", i === matched);
            el.classList.toggle("active", i === _this.#active);
            el.setAttribute("aria-selected", i === matched ? "true" : "false");
        });
    }

    #move(step) {
        if (!this.#list.length) return;
        var from = this.#active < 0 ? (step > 0 ? -1 : this.#list.length) : this.#active;
        this.#jump(from + step);
    }

    #jump(index) {
        if (!this.#list.length) return;
        var i = Math.min(this.#list.length - 1, Math.max(0, index));
        this.#active = i;
        this.#paint();
        var item = this.#panel.querySelectorAll(".opt")[i];
        if (item && item.scrollIntoView) item.scrollIntoView({ block: "nearest" });
    }

    #choose(index) {
        var opt = this.#list[index];
        if (!opt || opt.disabled || isDisabled(this)) return;

        var value = opt.value;
        if (this.hasAttribute("open")) this.removeAttribute("open");
        if (value === attr(this, "value", "")) return;

        this.setAttribute("value", value);
        emitValue(this, value, { index: String(index) });
    }

    static get observedAttributes() {
        return ["value", "placeholder", "open", "disabled"];
    }

    attributeChangedCallback() {
        if (!this.#control) return;
        this.#paint();
    }

    focus(options) {
        this.#control.focus(options);
    }

    blur() {
        this.#control.blur();
    }
}

reflect(Select.prototype, [
    ["value", "text"],
    ["placeholder", "text"],
    ["open", "bool"],
    ["disabled", "bool"]
]);

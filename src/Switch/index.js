import { setStyle } from "oipage/web/style/index.js";
import { emitValue, T, isDisabled, reflect } from "../shared/index.js";

export default class Switch extends HTMLElement {

    #value = "off"; // 表示开关打开还是关闭
    #rootEl;
    #bgEl;
    #btnEl;

    constructor() {
        super();

        var _this = this;
        var shadow = _this.attachShadow({ mode: 'open' });

        var rootEl = document.createElement("div");
        shadow.appendChild(rootEl);

        setStyle(rootEl, {
            position: "relative",
            width: "50px",
            height: "30px",
            display: "inline-block",
            boxSizing: "content-box",
            borderRadius: "15px",
            backgroundColor: T.line,
            border: "1px solid " + T.line,
            transitionProperty: "background-color,border-color",
            transitionDuration: "300ms",
            "overflow": "hidden"
        });

        var bgEl = document.createElement("div");
        rootEl.appendChild(bgEl);

        setStyle(bgEl, {
            backgroundColor: T.primary,
            height: "32px",
            borderRadius: "15px",
            position: "absolute",
            top: "-1px",
            left: "-1px",
            transitionProperty: "width",
            transitionDuration: "300ms"
        });

        var btnEl = document.createElement("div");
        rootEl.appendChild(btnEl);

        setStyle(btnEl, {
            width: "30px",
            height: "30px",
            borderRadius: "50%",
            backgroundColor: "#fff",
            boxShadow: "0 1px 3px rgba(0, 0, 0, .4)",
            position: "absolute",
            top: 0,
            transitionProperty: "left",
            transitionDuration: "300ms"
        });

        _this.#rootEl = rootEl;
        _this.#bgEl = bgEl;
        _this.#btnEl = btnEl;

        if (!_this.hasAttribute("role")) _this.setAttribute("role", "switch");
        _this.#syncAria();

        if (_this.getAttribute("value") == "on") {
            _this.#value = "on";
        }
        _this.#updateView();

        _this.addEventListener("click", function () {
            if (isDisabled(_this)) return;
            _this.#toggle();
        }, false);

        _this.addEventListener("keydown", function (event) {
            if (isDisabled(_this)) return;
            if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                _this.#toggle();
            }
        });
    }

    #toggle() {
        this.#value = this.#value == "off" ? "on" : "off";
        this.setAttribute("value", this.#value);
        this.#updateView();
        emitValue(this, this.#value);
    }

    #syncAria() {
        var on = this.#value == "on" && !isDisabled(this);
        this.setAttribute("aria-checked", on ? "true" : "false");
        if (isDisabled(this)) this.setAttribute("aria-disabled", "true");
        else this.removeAttribute("aria-disabled");
        this.tabIndex = isDisabled(this) ? -1 : 0;
    }

    #updateView() {
        if (this.#value == "on") {

            setStyle(this.#rootEl, {
                backgroundColor: "transparent",
                borderColor: T.primary
            });

            setStyle(this.#bgEl, {
                width: "52px"
            });

            setStyle(this.#btnEl, {
                left: "20px"
            });
        } else {

            setStyle(this.#rootEl, {
                backgroundColor: T.line,
                borderColor: T.line
            });

            setStyle(this.#bgEl, {
                width: "0"
            });

            setStyle(this.#btnEl, {
                left: 0
            });
        }

        // 宿主层面的定位：跨端时需要它可点、可聚焦
        setStyle(this, {
            display: "inline-block",
            verticalAlign: "middle",
            padding: "0",
            opacity: isDisabled(this) ? "0.55" : "1",
            cursor: isDisabled(this) ? "not-allowed" : "pointer"
        });
    }

    static get observedAttributes() {
        return ['value', 'disabled'];
    }

    attributeChangedCallback(attrName, oldValue, newValue) {
        if (!this.#rootEl) return;

        if (attrName == "value") {
            // 外部改 value 只同步界面，不回派事件
            var next = newValue == "on" ? "on" : "off";
            if (next == this.#value) {
                this.#syncAria();
                return;
            }
            this.#value = next;
        }

        this.#updateView();
        this.#syncAria();
    }
};

reflect(Switch.prototype, [
    ["value", "onoff"],
    ["disabled", "bool"]
]);

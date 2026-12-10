import { style, T, emitValue, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
    border-radius: calc(${T.radius} + 2px);
    overflow: hidden;
}
:host([bordered]) {
    border: 1px solid ${T.line};
    background: ${T.surface};
}
`;

export default class Collapse extends HTMLElement {

    #items = [];
    #open = [];
    #observer;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);
        shadow.appendChild(document.createElement("slot"));

        this.#observer = new MutationObserver(function () { _this.#collect(); });
    }

    connectedCallback() {
        this.#observer.observe(this, { childList: true, subtree: true });
        this.#collect();
    }

    disconnectedCallback() {
        this.#observer.disconnect();
    }

    /** 子项升级完成后会回调这里，重新编号并落一次展开态 */
    refresh() {
        this.#collect();
    }

    /** 给子项调用：请求切换某一项（用户交互） */
    toggle(index, fromUser) {
        var item = this.#items[index];
        if (!item || item.disabled) return;

        var open = this.#open.slice();
        var at = open.indexOf(index);
        var has = at !== -1;
        var value;

        if (flag(this, "accordion")) {
            value = has ? "" : String(index);
        } else {
            if (has) open.splice(at, 1);
            else open.push(index);
            open.sort(function (a, b) { return a - b; });
            value = open.join(",");
        }

        var changed = value !== this.getAttribute("value");
        // 用户交互才回写属性；随后由 attributeChangedCallback 统一落界面
        this.setAttribute("value", value);
        if (changed && fromUser !== false) emitValue(this, value, { open: this.#open.slice() });
    }

    #collect() {
        var items = Array.prototype.slice.call(this.querySelectorAll("ui-collapse-item"));
        this.#items = items;
        for (var i = 0; i < items.length; i++) {
            // 内部约定：父级会给子项发 index，子项反过来调 toggle
            items[i].index = i;
            if (i === 0) items[i].setAttribute("data-first", "");
            else items[i].removeAttribute("data-first");
        }
        this.#sync();
    }

    #sync() {
        var raw = attr(this, "value", "");
        var open = raw.split(",").map(function (s) { return parseInt(s, 10); })
            .filter(function (n) { return Number.isFinite(n) && n >= 0; });
        open.sort(function (a, b) { return a - b; });
        this.#open = open;

        for (var i = 0; i < this.#items.length; i++) {
            var item = this.#items[i];
            if (typeof item.setOpen === "function") item.setOpen(open.indexOf(i) !== -1);
        }
    }

    static get observedAttributes() {
        return ["value", "accordion"];
    }

    attributeChangedCallback() {
        if (this.#items.length) this.#sync();
    }
}

reflect(Collapse.prototype, [["value", "text"], ["accordion", "bool"]]);

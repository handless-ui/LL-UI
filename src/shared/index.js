/**
 * LL-UI 内部共用的极小工具层。
 *
 * 约定（详见 docs 的「API 规范」页）：
 *  - 状态一律写在 value 属性上；
 *  - 用户交互导致值变化时同时派发 input 与 change，detail.value 为新值；
 *  - 外部 setAttribute 只同步界面，不回派事件；
 *  - 事件不冒泡、不穿透 shadow（bubbles: false, composed: false）；
 *  - 样式写在 shadow root 里的 <style>，颜色 / 圆角走 CSS 变量。
 */

/** 设计 token：都带兜底值，宿主不定义也能跑 */
export const T = {
    primary: "var(--ll-color-primary, #1d4ed8)",
    primarySoft: "var(--ll-color-primary-soft, #dbe7ff)",
    ink: "var(--ll-color-ink, #0a1a30)",
    ink2: "var(--ll-color-ink-2, #35506f)",
    ink3: "var(--ll-color-ink-3, #6b83a0)",
    line: "var(--ll-color-line, rgba(10, 26, 48, .12))",
    surface: "var(--ll-color-surface, #ffffff)",
    bg: "var(--ll-color-bg, #f4f7fc)",
    danger: "var(--ll-color-danger, #d92d20)",
    radius: "var(--ll-radius, 10px)",
    font: 'var(--ll-font, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif)',
    mono: 'var(--ll-font-mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace)'
};

/** 往 shadow root 里塞一段样式 */
export function style(root, css) {
    var el = document.createElement("style");
    el.textContent = css;
    root.appendChild(el);
}

/** 派发一个自定义事件（不冒泡、不穿透 shadow） */
export function emit(el, type, detail) {
    el.dispatchEvent(new CustomEvent(type, {
        detail: detail,
        bubbles: false,
        composed: false
    }));
}

/** 值变化：input 与 change 同时派发，语义一致 */
export function emitValue(el, value, extra) {
    var detail = Object.assign({ value: value }, extra || {});
    emit(el, "input", detail);
    emit(el, "change", detail);
}

/** 读属性，带默认值 */
export function attr(el, name, fallback) {
    var v = el.getAttribute(name);
    return v === null ? fallback : v;
}

/** 布尔属性：写了就算开（value="false" 除外） */
export function flag(el, name) {
    if (!el.hasAttribute(name)) return false;
    return el.getAttribute(name) !== "false";
}

/** 是否禁用 */
export function isDisabled(el) {
    return flag(el, "disabled");
}

/** 注册自定义元素，重复注册直接跳过 */
export function define(tag, ctor) {
    if (typeof window === "undefined" || !window.customElements) return;
    if (window.customElements.get(tag)) return;
    window.customElements.define(tag, ctor);
}

/** 让宿主元素可被键盘聚焦（已设置 tabindex 就不覆盖） */
export function focusable(el) {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
}

/* ------------------------------------------------------------------ 属性反射 */

/**
 * 把 attribute 包成 property，方便 `el.value = "on"` 这类写法，
 * 但底层仍然只有 attribute —— 不新增任何状态。
 *
 * kind：
 *   onoff   开关型：默认 off，只有 "on" 算开
 *   onoffOn 开关型：默认 on（Loading 用）
 *   bool    布尔属性：有就算 true
 *   index   索引型：默认 "0"
 *   num     数字：默认 0
 *   text    文本：默认 ""
 */
const KINDS = {
    onoff: {
        get: (el, name) => (el.getAttribute(name) === "on" ? "on" : "off"),
        set: (el, name, v) => el.setAttribute(name, v === "on" ? "on" : "off")
    },
    onoffOn: {
        get: (el, name) => (el.getAttribute(name) === "off" ? "off" : "on"),
        set: (el, name, v) => el.setAttribute(name, v === "off" ? "off" : "on")
    },
    bool: {
        get: (el, name) => el.hasAttribute(name) && el.getAttribute(name) !== "false",
        set: (el, name, v) => {
            if (v) el.setAttribute(name, "");
            else el.removeAttribute(name);
        }
    },
    index: {
        get: (el, name) => el.getAttribute(name) || "0",
        set: (el, name, v) => el.setAttribute(name, String(v))
    },
    num: {
        get: (el, name) => Number(el.getAttribute(name)) || 0,
        set: (el, name, v) => el.setAttribute(name, String(Number(v) || 0))
    },
    text: {
        get: (el, name) => el.getAttribute(name) || "",
        set: (el, name, v) => {
            if (v == null || v === "") el.removeAttribute(name);
            else el.setAttribute(name, String(v));
        }
    }
};

/**
 * spec 里每项是 [属性名, kind] 或 [property 名, attribute 名, kind]
 */
export function reflect(proto, spec) {
    for (var i = 0; i < spec.length; i++) {
        bind(proto, spec[i]);
    }
}

/** 单个属性绑定；必须独立成函数，否则循环里的 var 会被所有 getter / setter 共享 */
function bind(proto, item) {
    var prop = item[0];
    var attrName = item.length > 2 ? item[1] : item[0];
    var kind = KINDS[item[item.length - 1]] || KINDS.text;

    Object.defineProperty(proto, prop, {
        configurable: true,
        enumerable: false,
        get: function () { return kind.get(this, attrName); },
        set: function (value) { kind.set(this, attrName, value); }
    });
}

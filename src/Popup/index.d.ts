export default class Popup extends HTMLElement {
    /** "on" 显示，"off" 隐藏；显隐完全由宿主控制，组件不派发 value 事件 */
    value: "on" | "off";
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-popup": Popup;
    }
}

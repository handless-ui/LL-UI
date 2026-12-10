export default class Loading extends HTMLElement {
    /** "on" 显示（默认），"off" 隐藏 */
    value: "on" | "off";
    /** 文案，留空则只显示转圈 */
    text: string;
    /** "small" | "medium" | "large" */
    size: "small" | "medium" | "large";
    /** 全屏遮罩模式 */
    full: boolean;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-loading": Loading;
    }
}

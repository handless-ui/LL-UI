export default class Icon extends HTMLElement {
    /** 内置图标名（check / close / search / arrowRight …），见 Icon.icons */
    name: string;
    /** 自定义路径，优先于 name；写的是 SVG 的 d 片段 */
    path: string;
    /** 边长（px），默认 20 */
    size: number;
    /** 颜色，默认继承父级 currentColor */
    color: string;
    /** 无障碍标签；不写则对读屏隐藏 */
    label: string;
    /** 实心模式（内置 star 默认实心） */
    filled: boolean;
    /** 持续旋转（适合 loading / refresh） */
    spin: boolean;

    static readonly icons: string[];
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-icon": Icon;
    }
}

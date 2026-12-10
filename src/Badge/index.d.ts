export default class Badge extends HTMLElement {
    /** 角标数字，0 时不显示 */
    value: number;
    /** 超过这个数显示成 "max+"，默认 99 */
    max: number;
    /** 小红点模式（不显示数字） */
    dot: boolean;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-badge": Badge;
    }
}

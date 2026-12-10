export default class Divider extends HTMLElement {
    /** 方向：horizontal（默认，横线）/ vertical（竖线） */
    direction: "horizontal" | "vertical" | string;
    /** 虚线 */
    dashed: boolean;
    /** 与上下文的外间距（px），默认 14 */
    gap: number;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-divider": Divider;
    }
}

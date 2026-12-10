export default class Space extends HTMLElement {
    /** 间距（px），默认 8 */
    size: number;
    /** 主轴方向：horizontal（默认）/ vertical */
    direction: "horizontal" | "vertical" | string;
    /** 交叉轴对齐：start / center / end / stretch */
    align: "start" | "center" | "end" | "stretch" | string;
    /** 主轴对齐：start / center / end / between / around */
    justify: "start" | "center" | "end" | "between" | "around" | string;
    /** 允许换行 */
    wrap: boolean;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-space": Space;
    }
}

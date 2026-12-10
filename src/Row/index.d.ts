/** 24 栏栅格的行容器，子元素用 ui-col */
export default class Row extends HTMLElement {
    /** 列间距（px），默认 0 */
    gutter: number;
    /** 主轴对齐：start / center / end / between / around */
    justify: "start" | "center" | "end" | "between" | "around" | string;
    /** 交叉轴对齐：start / center / end / stretch */
    align: "start" | "center" | "end" | "stretch" | string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-row": Row;
    }
}

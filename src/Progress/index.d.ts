export default class Progress extends HTMLElement {
    /** 0–100，越界会被夹回 */
    value: number;
    /** 左侧文案，show-text 时才显示 */
    label: string;
    /** 显示数值文案 */
    "show-text": boolean;
    /** 形状：line（默认）/ ring */
    shape: "line" | "ring" | string;
    /** 状态：success 会换成绿色，未给 label 时默认「已完成」 */
    status: "success" | string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-progress": Progress;
    }
}

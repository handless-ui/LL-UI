/** 24 栏栅格的列，必须放在 ui-row 里 */
export default class Col extends HTMLElement {
    /** 占几栏，1–24，默认 24 */
    span: number;
    /** 左侧偏移几栏，0–23，默认 0 */
    offset: number;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-col": Col;
    }
}

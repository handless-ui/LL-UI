export default class Empty extends HTMLElement {
    /** 主文案，默认「暂无数据」 */
    text: string;
    /** 补充说明 */
    desc: string;
    /** 尺寸：默认 / "small" */
    size: "small" | string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-empty": Empty;
    }
}

export interface NoticeBarAttributes {
    /** 文案；不写则取子节点文本 */
    text?: string;
    type?: "info" | "success" | "warning" | "danger";
    /** 滚动播报 */
    scrollable?: "true" | "false";
    closable?: "true" | "false";
    /** 右侧「查看详情」按钮文案 */
    "link-text"?: string;
    /** 滚动一轮的秒数 */
    speed?: string;
}

export interface NoticeBarElement extends HTMLElement, NoticeBarAttributes {
    linkText: string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-notice-bar": NoticeBarElement;
    }
}

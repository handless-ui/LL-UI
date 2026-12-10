export type LlLinkType = "primary" | "muted" | "danger";

export default class Link extends HTMLElement {
    href: string;
    target: "_blank" | "_self" | string;
    /** 配色，默认 primary */
    type: LlLinkType;
    /** 常驻下划线（悬停时加深） */
    underline: boolean;
    /** 禁用：不跳转、不可聚焦 */
    disabled: boolean;
    /** 外链标记，默认在 target=_blank 或 http(s) 链接时自动出现 */
    external: boolean;
    /** 无障碍标签，默认用文字内容 */
    label: string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-link": Link;
    }
}

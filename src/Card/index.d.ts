/** 属性见 docs/components/display/card.html */
export interface CardAttributes {
    /** 标题 */
    title?: string;
    /** 副标题 */
    subtitle?: string;
    /** 右上角附加文本 */
    extra?: string;
    /** 阴影：always / hover / none */
    shadow?: "always" | "hover" | "none";
    /** 是否显示边框，默认显示 */
    bordered?: "true" | "false";
    /** 内边距：md（默认）/ sm / none */
    padding?: "md" | "sm" | "none";
    /** 整卡可点击（键盘 Enter / 空格同鼠标） */
    clickable?: "true" | "false";
}

export interface CardElement extends HTMLElement, CardAttributes {
    title: string;
    subtitle: string;
    extra: string;
    shadow: string;
    bordered: boolean;
    padding: string;
    clickable: boolean;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-card": CardElement;
    }
}

export type LlTagType = "default" | "primary" | "success" | "warn" | "danger";

/** close 事件的 detail */
export interface LlTagCloseDetail {
    value: "off";
}

export default class Tag extends HTMLElement {
    /** 配色，默认 default */
    type: LlTagType;
    /** 尺寸：默认 / "medium" */
    size: "medium" | string;
    /** 描边样式（背景透明） */
    plain: boolean;
    /** 显示关闭按钮 */
    closable: boolean;

    addEventListener(type: "close", listener: (this: Tag, ev: CustomEvent<LlTagCloseDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-tag": Tag;
    }
}

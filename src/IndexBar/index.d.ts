export interface IndexBarAttributes {
    /** 逗号分隔的索引键，默认 A–Z + # */
    keys?: string;
    /** 当前激活键 */
    value?: string;
    disabled?: "true" | "false";
}

export interface IndexBarSelectDetail {
    value: string;
    key: string;
    index: number;
}

export interface IndexBarElement extends HTMLElement, IndexBarAttributes {
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-index-bar": IndexBarElement;
    }
}

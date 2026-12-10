export interface PaginationAttributes {
    total?: string;
    "page-size"?: string;
    /** 当前页码，从 1 开始；作为 property 读写是 number，attribute 是字符串 */
    value?: string | number;
    /** 页码按钮最大数量，奇数，默认 7 */
    "pager-count"?: string;
    disabled?: "true" | "false";
    /** 精简模式：上一页 / x / n / 下一页 */
    simple?: "true" | "false";
    "hide-on-single-page"?: "true" | "false";
    "show-total"?: "true" | "false";
}

export interface PaginationChangeDetail {
    value: string;
    page: number;
    pageCount: number;
}

export interface PaginationElement extends HTMLElement, PaginationAttributes {
    readonly page: number;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-pagination": PaginationElement;
    }
}

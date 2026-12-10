/** 属性见 docs/components/display/collapse.html */
export interface CollapseAttributes {
    /** 展开项索引，多个用逗号分隔，如 "0,2" */
    value?: string;
    /** 手风琴模式：一次只展开一项 */
    accordion?: "true" | "false";
    /** 外框与分隔线，默认显示 */
    bordered?: "true" | "false";
}

export interface CollapseElement extends HTMLElement, CollapseAttributes {
    value: string;
    accordion: boolean;
}

export interface CollapseItemAttributes {
    /** 面板标题 */
    title?: string;
    /** 禁用 */
    disabled?: "true" | "false";
    /** 是否展开（由父级 ui-collapse 维护） */
    open?: "true" | "false";
}

export interface CollapseItemElement extends HTMLElement, CollapseItemAttributes {
    title: string;
    open: boolean;
    index: number;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-collapse": CollapseElement;
        "ui-collapse-item": CollapseItemElement;
    }
}

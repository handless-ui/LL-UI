export interface StepsAttributes {
    /** 当前步骤索引（0 基）；property 为 number，attribute 为字符串 */
    value?: string | number;
    clickable?: "true" | "false";
}

export interface StepsElement extends HTMLElement, StepsAttributes {
    readonly steps: HTMLElement[];
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-steps": StepsElement;
    }
}

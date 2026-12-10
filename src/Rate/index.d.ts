/** 值变化事件的 detail */
export interface LlValueDetail {
    /** 当前分值（数字字符串，allow-half 时可能是 "3.5"） */
    value: string;
}

export default class Rate extends HTMLElement {
    /** 当前分值，默认 0 */
    value: number;
    /** 星星总数，默认 5 */
    count: number;
    /** 单颗星边长（px），默认 26 */
    size: number;
    /** 允许半星 */
    "allow-half": boolean;
    /** 只读：只展示，不响应指针与键盘 */
    readonly: boolean;
    disabled: boolean;

    focus(options?: FocusOptions): void;

    addEventListener(type: "input" | "change", listener: (this: Rate, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-rate": Rate;
    }
}

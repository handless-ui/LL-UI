/** 值变化事件的 detail */
export interface LlValueDetail {
    value: string;
}

export default class Textarea extends HTMLElement {
    /** 当前值 */
    value: string;
    placeholder: string;
    /** 初始行数，默认 3 */
    rows: number;
    maxlength: number;
    /** 随内容自动长高（此时不能手动拖拽改高） */
    autosize: boolean;
    readonly: boolean;
    disabled: boolean;

    /** 当前值的字符数 */
    readonly length: number;

    focus(options?: FocusOptions): void;
    blur(): void;
    select(): void;

    addEventListener(type: "input" | "change", listener: (this: Textarea, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-textarea": Textarea;
    }
}

/** 值变化事件的 detail */
export interface LlValueDetail {
    value: string;
}

export default class Input extends HTMLElement {
    /** 当前输入值 */
    value: string;
    placeholder: string;
    /** 原生 input 的 type，默认 text */
    type: string;
    disabled: boolean;
    readonly: boolean;
    maxlength: number;

    focus(options?: FocusOptions): void;
    blur(): void;
    select(): void;

    addEventListener(type: "input" | "change", listener: (this: Input, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-input": Input;
    }
}

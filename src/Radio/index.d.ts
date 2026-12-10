export interface LlValueDetail {
    value: string;
}

export default class Radio extends HTMLElement {
    /** 这个选项自己的标识值 */
    value: string;
    /** 是否选中（由 ui-radio-group 或自身点击维护） */
    checked: boolean;
    disabled: boolean;

    addEventListener(type: "input" | "change", listener: (this: Radio, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-radio": Radio;
    }
}

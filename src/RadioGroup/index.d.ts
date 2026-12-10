export interface LlValueDetail {
    value: string;
}

export default class RadioGroup extends HTMLElement {
    /** 当前选中的 ui-radio 的 value */
    value: string;

    addEventListener(type: "input" | "change", listener: (this: RadioGroup, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-radio-group": RadioGroup;
    }
}

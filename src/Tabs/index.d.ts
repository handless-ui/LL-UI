export interface LlValueDetail {
    value: string;
}

export default class Tabs extends HTMLElement {
    /** 当前页签索引（字符串形式的数字），默认 "0" */
    value: string;

    addEventListener(type: "input" | "change", listener: (this: Tabs, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-tabs": Tabs;
    }
}

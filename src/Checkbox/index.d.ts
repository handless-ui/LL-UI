export interface LlValueDetail {
    value: "on" | "off";
}

export default class Checkbox extends HTMLElement {
    /** "on" | "off"，默认 off */
    value: "on" | "off";
    disabled: boolean;

    addEventListener(type: "input" | "change", listener: (this: Checkbox, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-checkbox": Checkbox;
    }
}

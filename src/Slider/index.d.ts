/** 值变化事件的 detail */
export interface LlValueDetail {
    /** 当前值（数字字符串） */
    value: string;
}

export default class Slider extends HTMLElement {
    /** 当前值，默认等于 min */
    value: number;
    min: number;
    max: number;
    step: number;
    /** 是否在右侧显示当前值 */
    "show-value": boolean;
    disabled: boolean;

    focus(options?: FocusOptions): void;
    blur(): void;

    addEventListener(type: "input" | "change", listener: (this: Slider, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-slider": Slider;
    }
}

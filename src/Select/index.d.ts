/** 值变化事件的 detail */
export interface LlValueDetail {
    /** 选中项的 value */
    value: string;
    /** 选中项在列表里的索引（字符串） */
    index: string;
}

export default class Select extends HTMLElement {
    /** 选中项的 value，未选中时为 "" */
    value: string;
    /** 没有选中项时显示的文字，默认「请选择」 */
    placeholder: string;
    /** 面板是否展开（也作为属性暴露） */
    open: boolean;
    disabled: boolean;

    focus(options?: FocusOptions): void;
    blur(): void;

    addEventListener(type: "input" | "change", listener: (this: Select, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-select": Select;
    }
}

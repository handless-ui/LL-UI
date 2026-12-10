export interface LlValueDetail {
    value: "on" | "off";
}

export default class Dialog extends HTMLElement {
    /** "on" 打开，"off" 关闭 */
    value: "on" | "off";
    title: string;
    /** 是否显示右上角关闭按钮，默认 true（closable="false" 关闭） */
    closable: boolean;
    /** 是否显示底部按钮，默认 true（actions="false" 隐藏） */
    actions: boolean;
    cancelText: string;
    confirmText: string;
    /** 点遮罩是否关闭，默认 true（mask-closable="false" 禁止） */
    maskClosable: boolean;

    addEventListener(type: "input" | "change", listener: (this: Dialog, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
    /** 点「确定」时派发，detail.value 固定为 "off"（随后关闭） */
    addEventListener(type: "confirm" | "cancel", listener: (this: Dialog, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-dialog": Dialog;
    }
}

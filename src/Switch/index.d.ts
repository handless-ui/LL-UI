export interface LlValueDetail {
    value: "on" | "off";
}

export default class Switch extends HTMLElement {
    /** "on" 打开，"off" 关闭（默认 off） */
    value: "on" | "off";
    /** 禁用：不响应点击与键盘 */
    disabled: boolean;
    /** 禁用后自动移出 tab 顺序，启用时恢复 */
    tabIndex: number;

    addEventListener(type: "input" | "change", listener: (this: Switch, ev: CustomEvent<LlValueDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-switch": Switch;
    }
}

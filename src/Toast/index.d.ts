export interface ToastOptions {
    /** 气泡类型，影响左侧圆点颜色 */
    type?: "default" | "warn" | "error" | "loading";
    /** 自动关闭毫秒数，0 表示不自动关；默认 2000 */
    duration?: number;
}

export default class Toast extends HTMLElement {
    /** "on" 显示，"off" 隐藏 */
    value: "on" | "off";
    /** "default" | "warn" | "error" | "loading" */
    type: ToastOptions["type"];
    /** 自动关闭毫秒数；属性不存在时按 2000 处理 */
    duration?: number;

    close(): void;

    /** 命令式调用：Toast.show("已保存", { type: "success" }) */
    static show(text: string, options?: ToastOptions): Toast;

    addEventListener(type: "close", listener: (this: Toast, ev: CustomEvent<{ value: "off" }>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-toast": Toast;
    }
}

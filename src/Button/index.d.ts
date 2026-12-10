export interface ButtonAttributes {
    type?: "default" | "primary" | "ghost" | "danger";
    size?: "small" | "medium" | "large";
    block?: boolean;
    disabled?: boolean;
    loading?: boolean;
}

export default class Button extends HTMLElement {
    /** "default" | "primary" | "ghost" | "danger"（默认 default） */
    type: ButtonAttributes["type"];
    /** "small" | "medium" | "large"（默认 medium） */
    size: ButtonAttributes["size"];
    /** 占满一行 */
    block: boolean;
    /** 禁用：点击会被拦在宿主边界上 */
    disabled: boolean;
    /** 加载中：显示转圈并屏蔽点击 */
    loading: boolean;

    focus(options?: FocusOptions): void;
    blur(): void;

    addEventListener(type: "click", listener: (this: Button, ev: MouseEvent) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-button": Button;
    }
}

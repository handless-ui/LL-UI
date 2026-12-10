export interface StepAttributes {
    title?: string;
    desc?: string;
    /** 由 ui-steps 写入 */
    index?: string;
    "data-state"?: "done" | "current" | "pending";
    "data-last"?: "true";
}

export interface StepElement extends HTMLElement, StepAttributes {
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-step": StepElement;
    }
}

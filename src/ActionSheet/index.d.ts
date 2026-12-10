export interface ActionSheetAttributes {
    /** on 打开 / off 关闭 */
    value?: "on" | "off";
    title?: string;
    "cancel-text"?: string;
    "mask-closable"?: "true" | "false";
}

export interface ActionSheetSelectDetail {
    /** 选中项的 value（没写则回落到索引） */
    value: string;
    index: number;
    label: string;
}

export interface ActionSheetCancelDetail {
    value: "off";
    reason: "cancel" | "mask";
}

export interface ActionSheetElement extends HTMLElement, ActionSheetAttributes {
    /** 与 value 平行的属性写法 */
    maskClosable: boolean;
    cancelText: string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-action-sheet": ActionSheetElement;
    }
}

export interface UploadAttributes {
    /** input accept 的取值，如 image/*,.pdf */
    accept?: string;
    multiple?: "true" | "false";
    "max-count"?: string;
    disabled?: "true" | "false";
}

export interface UploadChangeDetail {
    files: File[];
    count: number;
}

export interface UploadRemoveDetail extends UploadChangeDetail {
    file: File;
    index: number;
}

export interface UploadElement extends HTMLElement, UploadAttributes {
    /** 当前选中的文件（副本，改它不会生效） */
    readonly files: File[];
    add(files: FileList | File[]): void;
    clear(): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-upload": UploadElement;
    }
}

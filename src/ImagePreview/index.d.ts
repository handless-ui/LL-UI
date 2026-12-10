export interface PreviewImage {
    src: string;
    alt?: string;
}

export interface ImagePreviewAttributes {
    /** 当前图片索引（0 基）；property 为 number，attribute 为字符串 */
    value?: string | number;
    /** 打开预览 */
    open?: "true" | "false";
    /** 单图快捷入口 */
    src?: string;
}

export interface ImagePreviewChangeDetail {
    value: string;
    index: number;
    count: number;
}

export interface ImagePreviewElement extends HTMLElement, ImagePreviewAttributes {
    images: Array<PreviewImage | string>;
    /** 打开预览（open 是布尔属性，所以方法叫 show） */
    show(index?: number): void;
    close(): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-image-preview": ImagePreviewElement;
    }
}

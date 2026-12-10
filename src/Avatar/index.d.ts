export default class Avatar extends HTMLElement {
    /** 图片地址；加载失败自动回落成文字头像 */
    src: string;
    /** 图片替代文字 */
    alt: string;
    /** 文字头像用的名字，取首字；空则取标签内文字 */
    text: string;
    /** 边长（px），默认 40 */
    size: number;
    /** 形状：circle（默认）/ square */
    shape: "circle" | "square" | string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-avatar": Avatar;
    }
}

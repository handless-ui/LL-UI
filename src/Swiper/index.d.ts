export interface LlSwiperDetail {
    /** 当前索引 */
    value: number;
    /** 子项总数 */
    count: number;
}

export default class Swiper extends HTMLElement {
    /** 当前索引，字符串形式的数字 */
    value: string;

    scrollTo(value: number, deep?: number): void;

    addEventListener(type: "input" | "change", listener: (this: Swiper, ev: CustomEvent<LlSwiperDetail>) => any, options?: boolean | AddEventListenerOptions): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-swiper": Swiper;
    }
}

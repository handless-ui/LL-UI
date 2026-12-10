export default class Skeleton extends HTMLElement {
    /** 灰块行数，默认 3 */
    rows: number;
    /** 左侧圆形头像占位 */
    avatar: boolean;
    /** 是否开呼吸动画（默认关闭，写 animated 才动） */
    animated: boolean;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-skeleton": Skeleton;
    }
}

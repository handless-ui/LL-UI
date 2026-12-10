export default class Tab extends HTMLElement {
    /** 页签标题，ui-tabs 用它渲染顶部按钮 */
    title: string;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-tab": Tab;
    }
}

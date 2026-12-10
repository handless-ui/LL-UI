export interface PullRefreshAttributes {
    /** 是否正在刷新（由组件自己写，宿主清掉即结束） */
    refreshing?: "true" | "false";
    disabled?: "true" | "false";
}

export interface PullRefreshElement extends HTMLElement, PullRefreshAttributes {
    /** 结束刷新：等价于去掉 refreshing */
    end(): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-pull-refresh": PullRefreshElement;
    }
}

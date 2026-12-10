export interface BreadcrumbAttributes {
    /** 分隔符，默认 / */
    separator?: string;
}

export interface BreadcrumbNavigateDetail {
    href: string;
}

export interface BreadcrumbElement extends HTMLElement, BreadcrumbAttributes {
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-breadcrumb": BreadcrumbElement;
    }
}

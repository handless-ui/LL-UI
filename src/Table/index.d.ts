/** 列定义：属性只能给字符串，数据和格式化函数走 property */
export interface TableColumn {
    /** 取值字段名 */
    key: string;
    /** 表头文案 */
    title?: string;
    /** 列宽：120px / 20% */
    width?: string;
    /** 对齐 */
    align?: "left" | "right" | "center";
    /** 数字列（右对齐；排序按数值比较） */
    type?: "number";
    /** 单元格文案格式化，返回值一律按纯文本渲染 */
    formatter?: (row: Record<string, unknown>, value: unknown, index: number) => string | number | null | undefined;
}

/** 属性见 docs/components/display/table.html */
export interface TableAttributes {
    /** 斑马纹 */
    striped?: "true" | "false";
    /** 外框 */
    bordered?: "true" | "false";
    /** 紧凑行高 */
    compact?: "true" | "false";
    /** 空数据文案 */
    empty?: string;
    /** 加载态（降低不透明度并显示提示条） */
    loading?: "true" | "false";
    /** 表头吸顶 */
    "sticky-header"?: "true" | "false";
    /** 最大高度（px），超出后表体滚动 */
    "max-height"?: string;
    /** 表头可点击排序 */
    sortable?: "true" | "false";
    /** 当前排序字段（由用户点击或外部写入） */
    "sort-key"?: string;
    /** 排序列定义（JSON 字符串，等价于给 columns 赋值） */
    columns?: string;
    /** 排序行数据（JSON 字符串，等价于给 rows 赋值） */
    rows?: string;
    /** 排序方向：asc / desc */
    "sort-order"?: "asc" | "desc";
}

export interface TableElement extends HTMLElement, TableAttributes {
    /** 列定义；元素升级前写入会丢失，声明式请改用 columns 属性传 JSON */
    columns: TableColumn[];
    rows: Array<Record<string, unknown>>;
}

export interface TableSortDetail {
    key: string;
    order: "asc" | "desc";
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-table": TableElement;
    }
}

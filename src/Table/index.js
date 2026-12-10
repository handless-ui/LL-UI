import { style, T, emit, attr, flag } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
    border-radius: calc(${T.radius} + 2px);
    overflow: hidden;
}
:host([bordered]) { border: 1px solid ${T.line}; }

.wrap {
    overflow: auto;
    -webkit-overflow-scrolling: touch;
}

table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    line-height: 1.6;
    font-variant-numeric: tabular-nums;
}

th {
    text-align: left;
    font-family: ${T.mono};
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: ${T.ink3};
    background: #f6f9ff;
    border-bottom: 1px solid ${T.line};
    padding: 10px 14px;
    white-space: nowrap;
}
:host([compact]) th { padding: 8px 10px; }

th .sort {
    all: unset;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    font: inherit;
    color: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
}
th .sort:hover { color: ${T.ink2}; }
th .sort:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; border-radius: 3px; }
th .sort.on { color: ${T.primary}; }
th .sort .caret {
    width: 0;
    height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-bottom: 5px solid ${T.ink3};
    transition: transform .18s;
}
th .sort.on .caret { border-bottom-color: ${T.primary}; }
th .sort.on.desc .caret { transform: rotate(180deg); }

td {
    padding: 11px 14px;
    border-bottom: 1px solid rgba(10, 26, 48, .06);
    color: ${T.ink2};
    vertical-align: top;
}
:host([compact]) td { padding: 8px 10px; }

tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover td { background: rgba(29, 78, 216, .04); }
:host([striped]) tbody tr:nth-child(even) td { background: rgba(29, 78, 216, .025); }
:host([striped]) tbody tr:nth-child(even):hover td { background: rgba(29, 78, 216, .05); }

td.num, th.num { text-align: right; }
td.center, th.center { text-align: center; }

.empty td {
    padding: 32px 14px;
    text-align: center;
    color: ${T.ink3};
    font-size: 12.5px;
}

:host([sticky-header]) thead th {
    position: sticky;
    top: 0;
    z-index: 1;
}

[hidden] { display: none !important; }

:host([loading]) .wrap { opacity: .55; }
.loading {
    padding: 10px 14px;
    font-size: 12px;
    color: ${T.ink3};
    border-bottom: 1px solid ${T.line};
}
`;

export default class Table extends HTMLElement {

    #wrap;
    #table;
    #loadingBar;

    // null 表示"尚未用属性赋值"，此时回落到 columns / rows 属性上的 JSON
    #columns = null;
    #rows = null;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var loadingBar = document.createElement("div");
        loadingBar.className = "loading";
        loadingBar.textContent = "加载中…";
        loadingBar.hidden = true;

        var wrap = document.createElement("div");
        wrap.className = "wrap";
        var table = document.createElement("table");

        wrap.appendChild(table);

        shadow.appendChild(loadingBar);
        shadow.appendChild(wrap);

        this.#loadingBar = loadingBar;
        this.#wrap = wrap;
        this.#table = table;

        table.addEventListener("click", function (event) {
            var btn = event.target.closest ? event.target.closest(".sort") : null;
            if (!btn) return;
            _this.#sortBy(btn.dataset.key);
        });
    }

    connectedCallback() {
        // createElement 之后、注册/挂载之前写的 columns / rows 会落在未升级的节点上，
        // 变成同名的自有属性把原型 setter 挡住；挂载时把它们领回来再走一遍 setter
        adoptProperties(this, ["columns", "rows"]);
        this.#render();
    }

    get columns() { return this.#columns || parseList(attr(this, "columns", "")); }
    set columns(value) {
        this.#columns = Array.isArray(value) ? value : null;
        this.#render();
    }

    get rows() { return this.#rows || parseList(attr(this, "rows", "")); }
    set rows(value) {
        this.#rows = Array.isArray(value) ? value : null;
        this.#render();
    }

    #sortBy(key) {
        var order = "asc";
        if (attr(this, "sort-key", "") === key && attr(this, "sort-order", "") === "asc") order = "desc";
        this.setAttribute("sort-key", key);
        this.setAttribute("sort-order", order);
        this.#render();
        emit(this, "sort", { key: key, order: order });
    }

    #sortedRows() {
        var key = attr(this, "sort-key", "");
        var order = attr(this, "sort-order", "asc");
        var rows = this.rows;
        if (!key) return rows;

        var copy = rows.slice();
        copy.sort(function (a, b) {
            var x = a ? a[key] : null;
            var y = b ? b[key] : null;
            var nx = Number(x);
            var ny = Number(y);
            var bothNum = x !== "" && y !== "" && Number.isFinite(nx) && Number.isFinite(ny);
            var r = bothNum ? nx - ny : String(x == null ? "" : x).localeCompare(String(y == null ? "" : y));
            return order === "desc" ? -r : r;
        });
        return copy;
    }

    #render() {
        if (!this.#table) return;

        var columns = this.columns;
        var rows = this.#sortedRows();
        var sortable = flag(this, "sortable");
        var sortKey = attr(this, "sort-key", "");
        var sortOrder = attr(this, "sort-order", "asc");

        this.#loadingBar.hidden = !flag(this, "loading");

        var maxH = Number(attr(this, "max-height", ""));
        if (Number.isFinite(maxH) && maxH > 0) this.#wrap.style.maxHeight = maxH + "px";
        else this.#wrap.style.removeProperty("max-height");

        this.#table.textContent = "";

        if (!columns.length) return;

        var thead = document.createElement("thead");
        var tr = document.createElement("tr");
        for (var i = 0; i < columns.length; i++) {
            var col = columns[i] || {};
            var th = document.createElement("th");
            th.setAttribute("scope", "col");
            if (col.align === "right" || col.type === "number") th.classList.add("num");
            if (col.align === "center") th.classList.add("center");
            if (col.width) th.style.width = String(col.width);

            if (sortable) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "sort";
                btn.dataset.key = col.key;
                if (sortKey === col.key) btn.classList.add("on");
                if (sortKey === col.key && sortOrder === "desc") btn.classList.add("desc");
                btn.setAttribute("aria-label", "按 " + (col.title || col.key) + " 排序");

                var label = document.createElement("span");
                label.textContent = col.title || col.key;
                var caret = document.createElement("span");
                caret.className = "caret";
                caret.setAttribute("aria-hidden", "true");
                btn.appendChild(label);
                btn.appendChild(caret);
                th.appendChild(btn);
            } else {
                th.textContent = col.title || col.key;
            }
            tr.appendChild(th);
        }
        thead.appendChild(tr);

        var tbody = document.createElement("tbody");

        if (!rows.length) {
            var emptyTr = document.createElement("tr");
            emptyTr.className = "empty";
            var emptyTd = document.createElement("td");
            emptyTd.colSpan = columns.length;
            emptyTd.textContent = attr(this, "empty", "暂无数据");
            emptyTr.appendChild(emptyTd);
            tbody.appendChild(emptyTr);
        } else {
            for (var r = 0; r < rows.length; r++) {
                var row = rows[r] || {};
                var rowTr = document.createElement("tr");
                for (var c = 0; c < columns.length; c++) {
                    var column = columns[c] || {};
                    var td = document.createElement("td");
                    if (column.align === "right" || column.type === "number") td.classList.add("num");
                    if (column.align === "center") td.classList.add("center");

                    var raw = row[column.key];
                    var text;
                    // 只接受文本返回值，渲染一律走 textContent，避免注入
                    if (typeof column.formatter === "function") text = column.formatter(row, raw, r);
                    else text = raw;
                    td.textContent = text == null ? "—" : String(text);
                    rowTr.appendChild(td);
                }
                tbody.appendChild(rowTr);
            }
        }

        this.#table.appendChild(thead);
        this.#table.appendChild(tbody);
    }

    static get observedAttributes() {
        return ["striped", "bordered", "compact", "empty", "loading", "sticky-header",
            "max-height", "sortable", "sort-key", "sort-order", "columns", "rows"];
    }

    attributeChangedCallback() {
        if (this.#table && this.isConnected) this.#render();
    }
}

/** 与其他组件一致：sort 事件不冒泡、不穿透 shadow，同时暴露排序状态属性 */
export const TABLE_SORT_EVENT = "sort";

/** 把升级前写入的自有同名属性领回来，交还给原型上的 setter */
function adoptProperties(element, names) {
    for (var i = 0; i < names.length; i++) {
        var name = names[i];
        if (!Object.prototype.hasOwnProperty.call(element, name)) continue;
        var value = element[name];
        try { delete element[name]; } catch (error) { /* 删不掉就保持原样，不影响渲染 */ }
        element[name] = value;
    }
}

/** 属性里的 JSON 列 / 行定义：解析失败就当空数组，不抛错 */function parseList(text) {
    if (!text) return [];
    try {
        var data = JSON.parse(text);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

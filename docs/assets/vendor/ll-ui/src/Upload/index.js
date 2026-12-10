import { style, T, emit, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
}
:host([disabled]) { pointer-events: none; }

.zone {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 18px 18px;
    border: 1.5px dashed ${T.line};
    border-radius: 14px;
    background:
        linear-gradient(180deg, rgba(29, 78, 216, .03), rgba(29, 78, 216, 0)) ,
        ${T.surface};
    cursor: pointer;
    text-align: left;
    transition: border-color .16s, background-color .16s;
}
.zone:hover, .zone:focus-visible { border-color: ${T.primary}; background-color: rgba(29, 78, 216, .04); outline: none; }
.zone.drag { border-color: ${T.primary}; border-style: solid; background-color: rgba(29, 78, 216, .07); }
:host([disabled]) .zone { opacity: .55; cursor: not-allowed; border-color: ${T.line}; }

.ic {
    flex: none;
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: ${T.primarySoft};
    color: ${T.primary};
}
.ic svg { width: 20px; height: 20px; stroke: currentColor; stroke-width: 1.8; fill: none; stroke-linecap: round; }

.copy { min-width: 0; }
.copy b { display: block; font-size: 14px; font-weight: 600; letter-spacing: -.01em; }
.copy span { display: block; margin-top: 3px; font-size: 12.5px; color: ${T.ink3}; }
.copy span[hidden] { display: none; }

.list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.list[hidden] { display: none; }

.chip {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px 9px 12px;
    border: 1px solid ${T.line};
    border-radius: 10px;
    background: ${T.surface};
    font-size: 13px;
}
.chip .ext {
    flex: none;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    border-radius: 7px;
    background: ${T.bg};
    color: ${T.ink3};
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: .04em;
    text-transform: uppercase;
}
.chip .nm { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chip .sz { flex: none; color: ${T.ink3}; font-size: 12px; font-variant-numeric: tabular-nums; }
.chip .rm {
    all: unset;
    flex: none;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 7px;
    color: ${T.ink3};
    cursor: pointer;
}
.chip .rm:hover { color: ${T.danger}; background: rgba(217, 45, 32, .08); }
.chip .rm:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 1px; }
.chip .rm svg { width: 12px; height: 12px; stroke: currentColor; stroke-width: 2; fill: none; }

.file { display: none; }
`;

export default class Upload extends HTMLElement {

    #files = [];
    #zone;
    #input;
    #list;
    #hint;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var file = document.createElement("input");
        file.type = "file";
        file.className = "file";
        file.addEventListener("change", function () {
            _this.#add(file.files);
            file.value = "";
        });

        var zone = document.createElement("div");
        zone.className = "zone";
        zone.tabIndex = 0;
        zone.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg></span>' +
            '<span class="copy"><b>点击或拖入文件</b><span class="hint"></span></span>';

        var list = document.createElement("div");
        list.className = "list";
        list.hidden = true;

        shadow.appendChild(file);
        shadow.appendChild(zone);
        shadow.appendChild(list);

        this.#zone = zone;
        this.#input = file;
        this.#list = list;
        this.#hint = zone.querySelector(".hint");

        zone.addEventListener("click", function () {
            if (flag(_this, "disabled")) return;
            file.click();
        });
        zone.addEventListener("keydown", function (event) {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            if (flag(_this, "disabled")) return;
            file.click();
        });

        ["dragenter", "dragover"].forEach(function (type) {
            zone.addEventListener(type, function (event) {
                event.preventDefault();
                if (flag(_this, "disabled")) return;
                zone.classList.add("drag");
            });
        });
        ["dragleave", "dragend"].forEach(function (type) {
            zone.addEventListener(type, function () { zone.classList.remove("drag"); });
        });
        zone.addEventListener("drop", function (event) {
            event.preventDefault();
            zone.classList.remove("drag");
            if (flag(_this, "disabled")) return;
            _this.#add(event.dataTransfer ? event.dataTransfer.files : null);
        });
    }

    connectedCallback() {
        if (!this.hasAttribute("role")) this.setAttribute("role", "group");
        this.#sync();
        this.#renderList();
    }

    /** 当前文件列表（File[]），只读引用，改数组请走 add / clear */
    get files() { return this.#files.slice(); }

    /** 手动塞一批 File（拖拽、粘贴等场景） */
    add(files) { this.#add(files); }

    clear() {
        this.#files = [];
        this.#renderList();
    }

    #add(fileList) {
        if (!fileList || !fileList.length) return;

        var multiple = flag(this, "multiple");
        var max = Number(attr(this, "max-count", "0")) || 0;
        var picked = multiple ? Array.prototype.slice.call(fileList, 0) : Array.prototype.slice.call(fileList, 0, 1);

        if (!multiple) this.#files = [];
        for (var i = 0; i < picked.length; i++) {
            if (max > 0 && this.#files.length >= max) break;
            this.#files.push(picked[i]);
        }

        this.#renderList();
        emit(this, "select", { files: this.files, count: this.#files.length });
    }

    #renderList() {
        if (!this.#list) return;

        var items = this.#files;
        this.#list.textContent = "";
        this.#list.hidden = items.length === 0;

        for (var i = 0; i < items.length; i++) {
            var file = items[i];
            var chip = document.createElement("div");
            chip.className = "chip";

            var ext = document.createElement("span");
            ext.className = "ext";
            var name = file.name || "file";
            ext.textContent = (name.split(".").pop() || "?").slice(0, 4);

            var nm = document.createElement("span");
            nm.className = "nm";
            nm.textContent = name;

            var sz = document.createElement("span");
            sz.className = "sz";
            sz.textContent = formatSize(file.size);

            var rm = document.createElement("button");
            rm.type = "button";
            rm.className = "rm";
            rm.setAttribute("aria-label", "移除 " + name);
            rm.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5l-10 10"/></svg>';

            var index = i;
            var self = this;
            rm.addEventListener("click", (function (index) {
                return function () {
                    var removed = self.#files[index];
                    self.#files.splice(index, 1);
                    self.#renderList();
                    emit(self, "remove", { file: removed, index: index, files: self.files, count: self.#files.length });
                };
            })(i));

            chip.appendChild(ext);
            chip.appendChild(nm);
            chip.appendChild(sz);
            chip.appendChild(rm);
            this.#list.appendChild(chip);
        }

        this.#sync();
    }

    #sync() {
        if (!this.#hint) return;

        var parts = [];
        var accept = attr(this, "accept", "");
        var max = Number(attr(this, "max-count", "0")) || 0;
        if (accept) parts.push("支持 " + accept);
        if (flag(this, "multiple")) parts.push(max > 0 ? ("最多 " + max + " 个") : "可多选");
        if (this.#files.length) parts.push("已选 " + this.#files.length + " 个");
        this.#hint.textContent = parts.join(" · ");
        this.#hint.hidden = parts.length === 0;

        this.#zone.setAttribute("aria-disabled", flag(this, "disabled") ? "true" : "false");
    }

    static get observedAttributes() {
        return ["accept", "multiple", "max-count", "disabled"];
    }

    attributeChangedCallback() {
        this.#sync();
    }
}

function formatSize(size) {
    var n = Number(size);
    if (!Number.isFinite(n)) return "";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1).replace(".0", "") + " KB";
    return (n / 1024 / 1024).toFixed(1).replace(".0", "") + " MB";
}

reflect(Upload.prototype, [
    ["accept", "text"],
    ["multiple", "bool"],
    ["maxCount", "max-count", "num"],
    ["disabled", "bool"]
]);

/* 代码着色：@oipage/shader
 * 语言从 .code-head 的文件名推断，颜色使用文档站暗色面板配色。
 */
(function () {
    "use strict";

    var COLORS = {
        text: "#1F2D45",
        annotation: "#8A99B0",
        insign: "#7B8AA0",
        key: "#2563EB",
        keyword: "#2563EB",
        string: "#047857",
        funName: "#7C3AED",
        execName: "#1D4ED8",
        node: "#2563EB",
        attrKey: "#B45309",
        attrValue: "#047857",
        selector: "#2563EB",
        command: "#2563EB",
        option: "#B45309",
        argument: "#047857",
        variable: "#B91C1C",
        number: "#7C3AED"
    };

    function langOf(file, source) {
        var name = String(file || "").toLowerCase().trim();
        if (name === "terminal" || name === "shell" || name === "bash") return "shell";
        var ext = name.indexOf(".") >= 0 ? name.split(".").pop() : "";
        var map = {
            html: "html", htm: "html", vue: "html", svg: "html", xml: "html",
            js: "javascript", mjs: "javascript", cjs: "javascript", jsx: "javascript",
            ts: "javascript", tsx: "javascript",
            css: "css", scss: "css", less: "css",
            json: "json",
            sh: "shell", bash: "shell", zsh: "shell",
            sql: "sql", mysql: "sql",
            py: "python", java: "java", go: "go", kt: "kotlin", kts: "kotlin",
            c: "c", h: "c"
        };
        if (map[ext]) return map[ext];
        if (/^\s*</.test(source)) return "html";
        return "javascript";
    }

    function highlight() {
        if (!window.Shader || typeof window.Shader.shader !== "function") return;

        var blocks = document.querySelectorAll(".code-body pre");
        Array.prototype.forEach.call(blocks, function (pre) {
            if (pre.getAttribute("data-shader-done")) return;

            var code = pre.closest(".code");
            var fileEl = code && code.querySelector(".code-head .file");
            var file = fileEl ? fileEl.textContent : "";
            var raw = pre.textContent || "";
            var lang = langOf(file, raw);

            // 旧页面里手写的 <span class="c"> 注释在这里统一交给 shader 处理
            pre.textContent = raw;
            pre.setAttribute("tag", lang);

            try {
                window.Shader.shader(pre.parentNode, { colors: COLORS });
                // 站点旧样式里有 `pre span { color: ... !important }`，
                // 用行内 important 让 shader 生成的颜色真正生效。
                Array.prototype.forEach.call(pre.querySelectorAll("span"), function (span) {
                    var color = span.style.color;
                    if (color) span.style.setProperty("color", color, "important");
                });
                pre.setAttribute("data-shader-done", "1");
            } catch (err) {
                pre.textContent = raw;
                if (window.console && console.warn) console.warn("[shader]", file, err);
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", highlight);
    } else {
        highlight();
    }
})();

/* LL-UI 文档 demo：真实自定义元素 + 真实事件
 * 组件已在 runtime 里通过同源 vendor（assets/vendor/ll-ui/src/index.js）注册完毕。
 */
(function () {
    "use strict";

    // 文档站部署在子路径（如 /LL-UI/），示例图片统一走构建同步进来的同源 vendor
    var BASE = document.body.getAttribute("data-base") || "./";
    function asset(p) { return BASE + p; }

    function mount(selector, html, setup) {
        var el = document.querySelector(selector);
        if (!el) return;
        el.innerHTML = html;
        if (setup) setup(el);
    }

    /* 需要静态方法（Toast.show）时，直接问 customElements 要类本身 */
    function toast(text, type) {
        var Ctor = window.customElements.get("ui-toast");
        if (Ctor && Ctor.show) return Ctor.show(text, { type: type });
    }

    /* ------------------------------------------------------------ switch */

    mount('[data-demo="switch"]', `
      <div class="panel">
        <div class="panel-title">通知设置</div>
        <div class="panel-sub">ui-switch · value 属性 + change 事件</div>
        <div class="row">
          <div>
            <div class="t">推送通知</div>
            <div class="hint">接收订单与系统消息</div>
          </div>
          <ui-switch value="on"></ui-switch>
        </div>
        <div class="row">
          <div>
            <div class="t">每日摘要</div>
            <div class="hint">每天 09:00 发送一次</div>
          </div>
          <ui-switch value="off"></ui-switch>
        </div>
        <div class="row">
          <div>
            <div class="t">实验开关（禁用）</div>
            <div class="hint">disabled · tabindex = -1</div>
          </div>
          <ui-switch value="on" disabled></ui-switch>
        </div>
        <div class="readout">push = <b data-out="push">on</b>　／　digest = <b data-out="digest">off</b></div>
      </div>`, function (root) {
        var list = root.querySelectorAll("ui-switch");
        list[0].addEventListener("change", function (e) {
            root.querySelector('[data-out="push"]').textContent = e.detail.value;
        });
        list[1].addEventListener("change", function (e) {
            root.querySelector('[data-out="digest"]').textContent = e.detail.value;
        });
    });

    /* ------------------------------------------------------------ swiper */

    mount('[data-demo="swiper"]', `
      <ui-swiper value="0">
        <ui-swiper-item><span>01</span><span class="cap">custom elements</span></ui-swiper-item>
        <ui-swiper-item><span>02</span><span class="cap">shadow dom</span></ui-swiper-item>
        <ui-swiper-item><span>03</span><span class="cap">zero runtime</span></ui-swiper-item>
      </ui-swiper>
      <div class="readout">index = <b data-out="idx">0</b>　/　count = <b data-out="cnt">3</b></div>`, function (root) {
        var sw = root.querySelector("ui-swiper");
        sw.addEventListener("input", function (e) {
            root.querySelector('[data-out="idx"]').textContent = e.detail.value;
            root.querySelector('[data-out="cnt"]').textContent = e.detail.count;
        });
    });

    /* ------------------------------------------------------------ popup */

    mount('[data-demo="popup"]', `
      <button class="opener" data-open>打开弹层</button>
      <ui-popup value="off">
        <div class="mask" data-close></div>
        <div class="pop-card">
          <h4>确认提交？</h4>
          <p>这是真实的 ui-popup：value 控制显隐，300ms 透明度过渡。</p>
          <button data-close>知道了</button>
        </div>
      </ui-popup>`, function (root) {
        var pop = root.querySelector("ui-popup");
        root.querySelector("[data-open]").addEventListener("click", function () {
            pop.setAttribute("value", "on");
        });
        root.querySelectorAll("[data-close]").forEach(function (el) {
            el.addEventListener("click", function () {
                pop.setAttribute("value", "off");
            });
        });
    });

    /* ------------------------------------------------------------ button */

    mount('[data-demo="button"]', `
      <div class="panel">
        <div class="panel-title">按钮矩阵</div>
        <div class="panel-sub">ui-button · type / size / loading / disabled</div>
        <div class="btn-row">
          <ui-button>默认</ui-button>
          <ui-button type="primary">主要</ui-button>
          <ui-button type="ghost">次要</ui-button>
          <ui-button type="danger" size="small">删除</ui-button>
        </div>
        <div class="btn-row">
          <ui-button type="primary" size="small">小号</ui-button>
          <ui-button type="primary" size="large">大号</ui-button>
          <ui-button type="primary" loading>提交中</ui-button>
          <ui-button type="primary" disabled>已禁用</ui-button>
        </div>
        <div class="readout">有效点击 = <b data-out="n">0</b>　（加载中 / 禁用时监听收不到）</div>
      </div>`, function (root) {
        var n = 0;
        root.querySelectorAll("ui-button").forEach(function (btn) {
            btn.addEventListener("click", function () {
                n += 1;
                root.querySelector('[data-out="n"]').textContent = n;
            });
        });
        var loading = root.querySelectorAll("ui-button")[6];
        loading.addEventListener("click", function () {
            loading.setAttribute("loading", "");
            setTimeout(function () { loading.removeAttribute("loading"); }, 1600);
        });
    });

    /* ------------------------------------------------------------- input */

    mount('[data-demo="input"]', `
      <div class="panel">
        <div class="panel-title">登录表单</div>
        <div class="panel-sub">ui-input · value / placeholder / type</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">邮箱</div>
            <ui-input placeholder="you@example.com" type="email"></ui-input>
          </div>
          <div class="row-inline">
            <div class="t">密码</div>
            <ui-input type="password" value="ll-ui-2026"></ui-input>
          </div>
          <div class="row-inline">
            <div class="t">只读</div>
            <ui-input value="不可编辑" readonly></ui-input>
          </div>
        </div>
        <div class="readout">邮箱 = <b data-out="mail">（空）</b></div>
      </div>`, function (root) {
        var mail = root.querySelector("ui-input");
        mail.addEventListener("input", function (e) {
            root.querySelector('[data-out="mail"]').textContent = e.detail.value || "（空）";
        });
    });

    /* ---------------------------------------------------------- textarea */

    mount('[data-demo="textarea"]', `
      <div class="panel panel-wide">
        <div class="panel-title">工单备注</div>
        <div class="panel-sub">ui-textarea · value / autosize / length</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">问题描述</div>
            <ui-textarea autosize maxlength="200" placeholder="把现象、复现步骤写清楚"></ui-textarea>
          </div>
          <div class="row-inline">
            <div class="t">内部结论</div>
            <ui-textarea value="已定位为缓存未清理，等下一版修复。" readonly rows="2"></ui-textarea>
          </div>
        </div>
        <div class="readout">已输入 = <b data-out="len">0</b> / 200　·　高度跟着内容走</div>
      </div>`, function (root) {
        var ta = root.querySelector("ui-textarea[autosize]");
        ta.addEventListener("input", function (e) {
            root.querySelector('[data-out="len"]').textContent = String(e.detail.value.length);
        });
    });

    /* ------------------------------------------------------------ select */

    mount('[data-demo="select"]', `
      <div class="panel panel-wide">
        <div class="panel-title">发货城市</div>
        <div class="panel-sub">ui-select · 子元素 option 就是数据源</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">城市</div>
            <ui-select value="nj" placeholder="选择城市">
              <option value="nj">南京（当日达）</option>
              <option value="sh">上海（次日达）</option>
              <option value="hz">杭州（次日达）</option>
              <option value="bj" disabled>北京（暂不可选）</option>
            </ui-select>
          </div>
          <div class="row-inline">
            <div class="t">禁用态</div>
            <ui-select placeholder="整条不可选" disabled>
              <option value="a">A</option>
              <option value="b">B</option>
            </ui-select>
          </div>
        </div>
        <div class="readout">value = <b data-out="v">nj</b>　/　index = <b data-out="i">0</b></div>
      </div>`, function (root) {
        var sel = root.querySelector("ui-select");
        sel.addEventListener("change", function (e) {
            root.querySelector('[data-out="v"]').textContent = e.detail.value;
            root.querySelector('[data-out="i"]').textContent = e.detail.index;
        });
    });

    /* ------------------------------------------------------------ slider */

    mount('[data-demo="slider"]', `
      <div class="panel panel-wide">
        <div class="panel-title">资源配额</div>
        <div class="panel-sub">ui-slider · value / min / max / step</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">并发数</div>
            <ui-slider value="8" min="1" max="32" show-value></ui-slider>
          </div>
          <div class="row-inline">
            <div class="t">采样率</div>
            <ui-slider value="0.6" min="0" max="1" step="0.1" format="percent" show-value></ui-slider>
          </div>
          <div class="row-inline">
            <div class="t">禁用态</div>
            <ui-slider value="50" disabled show-value></ui-slider>
          </div>
        </div>
        <div class="readout">并发 = <b data-out="v">8</b></div>
      </div>`, function (root) {
        var s = root.querySelector("ui-slider");
        s.addEventListener("input", function (e) {
            root.querySelector('[data-out="v"]').textContent = e.detail.value;
        });
    });

    /* -------------------------------------------------------------- rate */

    mount('[data-demo="rate"]', `
      <div class="panel panel-wide">
        <div class="panel-title">这次服务怎么样？</div>
        <div class="panel-sub">ui-rate · value / allow-half / readonly</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">整星评分</div>
            <ui-rate value="4"></ui-rate>
          </div>
          <div class="row-inline">
            <div class="t">允许半星</div>
            <ui-rate value="3.5" allow-half></ui-rate>
          </div>
          <div class="row-inline">
            <div class="t">只读 4.5</div>
            <ui-rate value="4.5" allow-half readonly></ui-rate>
          </div>
        </div>
        <div class="readout">你打了 = <b data-out="v">4</b> 分　·　悬停只预览，点击才落定</div>
      </div>`, function (root) {
        var rate = root.querySelector("ui-rate");
        rate.addEventListener("change", function (e) {
            root.querySelector('[data-out="v"]').textContent = e.detail.value;
        });
    });

    /* ---------------------------------------------------------- checkbox */

    mount('[data-demo="checkbox"]', `
      <div class="panel">
        <div class="panel-title">通知渠道</div>
        <div class="panel-sub">ui-checkbox · value = "on" / "off"</div>
        <div class="stack">
          <ui-checkbox value="on">站内信</ui-checkbox>
          <ui-checkbox>邮件</ui-checkbox>
          <ui-checkbox>短信（每日限量）</ui-checkbox>
          <ui-checkbox disabled>电话（已下线）</ui-checkbox>
        </div>
        <div class="readout">已选 = <b data-out="n">1</b> 项</div>
      </div>`, function (root) {
        var list = root.querySelectorAll("ui-checkbox");
        function sync() {
            var n = 0;
            list.forEach(function (el) {
                if (el.getAttribute("value") === "on") n += 1;
            });
            root.querySelector('[data-out="n"]').textContent = n;
        }
        list.forEach(function (el) {
            el.addEventListener("change", sync);
            el.setAttribute("value", el.getAttribute("value") === "on" ? "on" : "off");
        });
        sync();
    });

    /* ------------------------------------------------------------- radio */

    mount('[data-demo="radio"]', `
      <div class="panel">
        <div class="panel-title">计费周期</div>
        <div class="panel-sub">ui-radio-group · 事件从 group 上发</div>
        <ui-radio-group value="monthly">
          <ui-radio value="monthly">按月 ¥30</ui-radio>
          <ui-radio value="yearly">按年 ¥288（省 20%）</ui-radio>
          <ui-radio value="once" disabled>买断（暂未开放）</ui-radio>
        </ui-radio-group>
        <div class="readout">选中 = <b data-out="v">monthly</b></div>
      </div>`, function (root) {
        var group = root.querySelector("ui-radio-group");
        group.addEventListener("change", function (e) {
            root.querySelector('[data-out="v"]').textContent = e.detail.value;
        });
    });

    /* -------------------------------------------------------------- tabs */

    mount('[data-demo="tabs"]', `
      <div class="panel panel-wide">
        <div class="panel-title">项目面板</div>
        <div class="panel-sub">ui-tabs / ui-tab · 索引型 value</div>
        <ui-tabs value="0">
          <ui-tab title="概览">
            <p class="p">这个面板的内容是真实的 tab 内容节点，切换时靠 <code>hidden</code> 属性显隐。</p>
          </ui-tab>
          <ui-tab title="用量">
            <p class="p">今天的请求量 12,408 次，比昨天多 4.2%。</p>
          </ui-tab>
          <ui-tab title="设置">
            <p class="p">方向键 ← → 也可以切换页签，按钮会自动拿到焦点。</p>
          </ui-tab>
        </ui-tabs>
        <div class="readout">index = <b data-out="i">0</b></div>
      </div>`, function (root) {
        var tabs = root.querySelector("ui-tabs");
        tabs.addEventListener("change", function (e) {
            root.querySelector('[data-out="i"]').textContent = e.detail.value;
        });
    });

    /* ------------------------------------------------------------ dialog */

    mount('[data-demo="dialog"]', `
      <button class="opener" data-open>打开对话框</button>
      <div class="readout">最后操作 = <b data-out="r">—</b></div>
      <ui-dialog value="off" title="确认删除这条记录？" confirm-text="删除" cancel-text="再想想">
        <p class="p">删除后无法恢复。这个对话框的遮罩、标题、底部按钮、Esc 与焦点归还都是组件自带的。</p>
      </ui-dialog>`, function (root) {
        var dlg = root.querySelector("ui-dialog");
        root.querySelector("[data-open]").addEventListener("click", function () {
            dlg.setAttribute("value", "on");
        });
        dlg.addEventListener("confirm", function () {
            root.querySelector('[data-out="r"]').textContent = "confirm";
        });
        dlg.addEventListener("cancel", function () {
            root.querySelector('[data-out="r"]').textContent = "cancel";
        });
    });

    /* ------------------------------------------------------------- toast */

    mount('[data-demo="toast"]', `
      <div class="panel">
        <div class="panel-title">轻提示</div>
        <div class="panel-sub">Toast.show(text, { type, duration })</div>
        <div class="btn-row">
          <ui-button size="small" data-t="default">默认</ui-button>
          <ui-button size="small" data-t="warn">警告</ui-button>
          <ui-button size="small" data-t="error">错误</ui-button>
          <ui-button size="small" data-t="loading">常驻（演示自动收）</ui-button>
        </div>
        <div class="readout">提示层固定在视口底部，多条自动堆叠；<b>loading</b> 那条 <code>duration = 0</code>，正式环境由你手动 <code>close()</code>，演示里 2.6 秒自动收起。</div>
      </div>`, function (root) {
        root.querySelectorAll("[data-t]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var type = btn.getAttribute("data-t");
                if (type === "loading") {
                    var el = toast("正在上传…", "loading");
                    setTimeout(function () { el && el.close(); }, 2600);
                } else if (type === "error") {
                    toast("网络异常，请稍后重试", "error");
                } else if (type === "warn") {
                    toast("库存不足，仅剩 2 件", "warn");
                } else {
                    toast("已保存");
                }
            });
        });
    });

    /* ----------------------------------------------------------- loading */

    mount('[data-demo="loading"]', `
      <div class="panel">
        <div class="panel-title">加载态</div>
        <div class="panel-sub">ui-loading · size / text / full</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">小号</div>
            <ui-loading size="small" text="同步中"></ui-loading>
          </div>
          <div class="row-inline">
            <div class="t">默认</div>
            <ui-loading text="加载数据"></ui-loading>
          </div>
          <div class="row-inline">
            <div class="t">大号 + 无文案</div>
            <ui-loading size="large"></ui-loading>
          </div>
        </div>
        <div class="btn-row">
          <ui-button size="small" data-full>看全屏遮罩（2 秒）</ui-button>
        </div>
        <ui-loading full text="正在提交订单…" value="off"></ui-loading>
      </div>`, function (root) {
        var full = root.querySelector("ui-loading[full]");
        root.querySelector("[data-full]").addEventListener("click", function () {
            full.setAttribute("value", "on");
            setTimeout(function () { full.setAttribute("value", "off"); }, 2000);
        });
    });

    /* -------------------------------------------------------------- home */

    mount('[data-demo="home"]', `
      <div class="panel panel-wide">
        <div class="panel-title">几个组件，一个页面</div>
        <div class="panel-sub">ui-switch · ui-input · ui-tabs · ui-button</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">推送通知</div>
            <ui-switch value="on"></ui-switch>
          </div>
          <div class="row-inline">
            <div class="t">邮箱</div>
            <ui-input placeholder="you@example.com"></ui-input>
          </div>
        </div>
        <div style="margin-top:14px">
          <ui-tabs value="0">
            <ui-tab title="表单">
              <p class="p">这一页里的所有控件都是自定义元素，没有框架运行时。</p>
            </ui-tab>
            <ui-tab title="说明">
              <p class="p">样式写在 shadow root 里，主题走 CSS 变量。</p>
            </ui-tab>
          </ui-tabs>
        </div>
        <div class="btn-row" style="margin-top:16px">
          <ui-button type="primary" size="small" data-pop>打开 Dialog</ui-button>
          <ui-button size="small" data-toast>来一条 Toast</ui-button>
          <ui-button type="ghost" size="small" disabled>禁用按钮</ui-button>
        </div>
        <ui-dialog value="off" title="你好" confirm-text="知道了" actions="false">
          <p class="p">这个对话框和组件页里的是同一个自定义元素实现，<code>actions="false"</code> 去掉了底部按钮。</p>
        </ui-dialog>
      </div>`, function (root) {
        var dlg = root.querySelector("ui-dialog");
        root.querySelector("[data-pop]").addEventListener("click", function () {
            dlg.setAttribute("value", "on");
        });
        root.querySelector("[data-toast]").addEventListener("click", function () {
            toast("已保存");
        });
    });
    /* --------------------------------------------------------------- tag */

    mount('[data-demo="tag"]', `
      <div class="panel">
        <div class="panel-title">订单标签</div>
        <div class="panel-sub">ui-tag · type / plain / size / closable</div>
        <div class="tag-row">
          <ui-tag>默认</ui-tag>
          <ui-tag type="primary">进行中</ui-tag>
          <ui-tag type="success">已发布</ui-tag>
          <ui-tag type="warn">待审核</ui-tag>
          <ui-tag type="danger">已驳回</ui-tag>
        </div>
        <div class="tag-row">
          <ui-tag type="primary" plain>描边样式</ui-tag>
          <ui-tag size="medium" type="success" plain>大号描边</ui-tag>
          <ui-tag type="primary" closable>可关闭</ui-tag>
          <ui-tag type="danger" closable>再点一次就删</ui-tag>
        </div>
        <div class="readout">close 次数 = <b data-out="n">0</b>　·　× 只通知，不自动删节点</div>
      </div>`, function (root) {
        var n = 0;
        root.querySelectorAll("ui-tag[closable]").forEach(function (tag) {
            tag.addEventListener("close", function () {
                n += 1;
                root.querySelector('[data-out="n"]').textContent = String(n);
                tag.remove();
            });
        });
    });

    /* ------------------------------------------------------------- badge */

    mount('[data-demo="badge"]', `
      <div class="panel">
        <div class="panel-title">消息入口</div>
        <div class="panel-sub">ui-badge · value / max / dot</div>
        <div class="badge-row">
          <ui-badge value="3"><ui-button size="small">消息</ui-button></ui-badge>
          <ui-badge value="128" max="99"><ui-button size="small">通知</ui-button></ui-badge>
          <ui-badge value="0"><ui-button size="small">无未读</ui-button></ui-badge>
          <ui-badge dot><ui-button size="small">有新版本</ui-button></ui-badge>
        </div>
        <div class="readout">角标 = 数字，0 就是隐藏；dot 模式不带数字</div>
      </div>`);

    /* ------------------------------------------------------------ avatar */

    mount('[data-demo="avatar"]', `
      <div class="panel">
        <div class="panel-title">成员列表</div>
        <div class="panel-sub">ui-avatar · src / text / size / shape</div>
        <div class="avatar-row">
          <ui-avatar size="52" alt="张伟" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23e0ecff'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%231d4ed8'/%3E%3Cpath d='M6 40c0-8 6-13 14-13s14 5 14 13z' fill='%231d4ed8'/%3E%3C/svg%3E"></ui-avatar>
          <ui-avatar text="李" size="48"></ui-avatar>
          <ui-avatar text="王" size="44" shape="square"></ui-avatar>
          <ui-avatar size="40"></ui-avatar>
        </div>
        <div class="readout">有 src 就画图；图挂了自动回落成「首字」；什么都不给就是 ?</div>
      </div>`);

    /* ---------------------------------------------------------- progress */

    mount('[data-demo="progress"]', `
      <div class="panel panel-wide">
        <div class="panel-title">同步进度</div>
        <div class="panel-sub">ui-progress · value / show-text / shape</div>
        <div class="stack">
          <ui-progress value="62" show-text label="正在同步" data-line></ui-progress>
          <ui-progress value="100" status="success" show-text></ui-progress>
          <ui-progress value="50" min="0" data-slider></ui-progress>
          <div class="row-inline">
            <div class="t">拖动改值</div>
            <ui-slider value="50" show-value min="0" max="100"></ui-slider>
          </div>
        </div>
        <div class="readout" style="margin-top:18px">环形：
          <span class="ring-inline"><ui-progress value="68" shape="ring"></ui-progress></span>
        </div>
      </div>`, function (root) {
        var bar = root.querySelector("[data-slider]");
        var s = root.querySelector("ui-slider");
        s.addEventListener("input", function (e) {
            bar.setAttribute("value", e.detail.value);
        });
    });

    /* ---------------------------------------------------------- skeleton */

    mount('[data-demo="skeleton"]', `
      <div class="panel panel-wide">
        <div class="panel-title">列表加载中</div>
        <div class="panel-sub">ui-skeleton · rows / avatar / animated</div>
        <div class="stack">
          <ui-skeleton rows="3" avatar animated></ui-skeleton>
          <ui-skeleton rows="4"></ui-skeleton>
        </div>
        <div class="readout">上一块开呼吸动画，下一块是静态灰条</div>
      </div>`);

    /* ------------------------------------------------------------- empty */

    mount('[data-demo="empty"]', `
      <div class="panel panel-wide">
        <div class="panel-title">默认空状态</div>
        <div class="panel-sub">ui-empty · 自带插图与「暂无数据」</div>
        <div class="stack">
          <ui-empty></ui-empty>
        </div>
      </div>
      <div class="panel panel-wide" style="margin-top:16px">
        <div class="panel-title">自定义文案 + 插槽按钮</div>
        <div class="panel-sub">ui-empty · text / desc / 子节点</div>
        <div class="stack">
          <ui-empty text="还没有优惠券" desc="关注店铺后会自动发到账上">
            <ui-button type="primary" size="small">去关注</ui-button>
          </ui-empty>
        </div>
      </div>
      <div class="readout" style="margin-top:14px">塞了子节点就换掉自带插图，文案照旧</div>`);

    /* -------------------------------------------------------------- icon */

    mount('[data-demo="icon"]', `
      <div class="panel panel-wide">
        <div class="panel-title">内置图标</div>
        <div class="panel-sub">ui-icon · name / size / color / spin / filled</div>
        <div class="icon-grid">
          ${["check", "close", "plus", "minus", "search", "arrowRight", "arrowLeft", "arrowUp", "arrowDown", "info", "warn", "user", "mail", "bell", "settings", "home", "download", "upload", "refresh", "more", "star"]
            .map(function (n) {
                return '<div class="icon-cell"><ui-icon name="' + n + '"></ui-icon><span>' + n + "</span></div>";
            })
            .join("")}
        </div>
        <div class="icon-row">
          <ui-icon name="check" size="16"></ui-icon>
          <ui-icon name="check" size="22"></ui-icon>
          <ui-icon name="check" size="32"></ui-icon>
          <ui-icon name="refresh" size="22" spin></ui-icon>
          <ui-icon name="star" size="26"></ui-icon>
          <ui-icon path="M3 12h18M12 3v18" size="22" color="#d92d20"></ui-icon>
          <ui-icon name="warn" size="26" color="#b45309"></ui-icon>
        </div>
        <div class="readout">最后两个：自定义 path 与自定义 color</div>
      </div>`);

    /* -------------------------------------------------------------- link */

    mount('[data-demo="link"]', `
      <div class="panel panel-wide">
        <div class="panel-title">链接样式</div>
        <div class="panel-sub">ui-link · type / underline / disabled / 外链标记</div>
        <div class="stack">
          <div class="row-inline"><div class="t">默认</div><div><ui-link href="#usage">跳到本页用法</ui-link></div></div>
          <div class="row-inline"><div class="t">次要</div><div><ui-link href="#usage" type="muted">次要链接</ui-link></div></div>
          <div class="row-inline"><div class="t">危险</div><div><ui-link href="#usage" type="danger">删除这条记录</ui-link></div></div>
          <div class="row-inline"><div class="t">下划线</div><div><ui-link href="#usage" underline>带下划线的链接</ui-link></div></div>
          <div class="row-inline"><div class="t">外链</div><div><ui-link href="https://github.com/handless-ui/LL-UI" target="_blank">GitHub 仓库</ui-link></div></div>
          <div class="row-inline"><div class="t">禁用</div><div><ui-link href="#usage" disabled>已禁用的链接</ui-link></div></div>
        </div>
        <div class="readout">点「删除这条记录」次数 = <b data-out="n">0</b>　·　它只是跳到本页锚点，别当真</div>
      </div>`, function (root) {
        var n = 0;
        root.querySelector('ui-link[type="danger"]').addEventListener("click", function () {
            n += 1;
            root.querySelector('[data-out="n"]').textContent = String(n);
        });
    });

    /* ------------------------------------------------------------- space */

    mount('[data-demo="space"]', `
      <div class="panel panel-wide">
        <div class="panel-title">间距</div>
        <div class="panel-sub">ui-space · size / direction / align</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">size 8</div>
            <ui-space size="8">
              <ui-tag>a</ui-tag><ui-tag type="primary">b</ui-tag><ui-tag type="success">c</ui-tag>
            </ui-space>
          </div>
          <div class="row-inline">
            <div class="t">size 20</div>
            <ui-space size="20" align="center">
              <ui-badge value="2"><ui-button size="small">消息</ui-button></ui-badge>
              <ui-button size="small">设置</ui-button>
              <ui-avatar text="李" size="32"></ui-avatar>
            </ui-space>
          </div>
          <div class="row-inline">
            <div class="t">纵向</div>
            <ui-space direction="vertical" size="10" align="start">
              <ui-button size="small" type="primary">第一条</ui-button>
              <ui-button size="small" type="ghost">第二条</ui-button>
            </ui-space>
          </div>
        </div>
        <div class="readout">空隙由 gap 画，子元素两端不会多留白</div>
      </div>`);

    /* ----------------------------------------------------------- divider */

    mount('[data-demo="divider"]', `
      <div class="panel panel-wide">
        <div class="panel-title">分割线</div>
        <div class="panel-sub">ui-divider · direction / dashed / gap / 嵌字</div>
        <div class="stack">
          <div>上面一段内容</div>
          <ui-divider></ui-divider>
          <div>下面一段内容</div>
          <ui-divider dashed>或</ui-divider>
          <div>虚线 + 中间嵌字</div>
          <ui-divider gap="26"></ui-divider>
          <div class="divider-inline">
            <span>左</span>
            <ui-divider direction="vertical" gap="12"></ui-divider>
            <span>右</span>
          </div>
        </div>
        <div class="readout">竖线的高度取父级，这里是 100%</div>
      </div>`);

    /* -------------------------------------------------------------- grid */

    mount('[data-demo="grid"]', `
      <div class="panel panel-wide">
        <div class="panel-title">24 栏栅格</div>
        <div class="panel-sub">ui-row · gutter　/　ui-col · span / offset</div>
        <div class="stack">
          <ui-row gutter="12">
            <ui-col span="8"><div class="gbox">span 8</div></ui-col>
            <ui-col span="8"><div class="gbox">span 8</div></ui-col>
            <ui-col span="8"><div class="gbox">span 8</div></ui-col>
          </ui-row>
          <ui-row gutter="12">
            <ui-col span="6"><div class="gbox">span 6</div></ui-col>
            <ui-col span="10"><div class="gbox">span 10</div></ui-col>
            <ui-col span="8"><div class="gbox">span 8</div></ui-col>
          </ui-row>
          <ui-row gutter="12">
            <ui-col span="6" offset="2"><div class="gbox">6 + offset 2</div></ui-col>
            <ui-col span="14"><div class="gbox">span 14</div></ui-col>
          </ui-row>
        </div>
        <div class="readout">三行都是 24 栏；最后一行左边故意空了 2 栏</div>
      </div>`);

    /* -------------------------------------------------------------- card */

    mount('[data-demo="card"]', `
      <div class="card-demo">
        <ui-card title="发布说明" subtitle="v0.2.0 · 今天" extra="更多" shadow="always">
          <div class="p">布局类补齐了 Space / Divider / Row，顺手修掉图标与链接的两个事件坑。</div>
          <ui-button slot="footer" size="small">知道了</ui-button>
          <ui-button slot="footer" size="small" type="primary">查看日志</ui-button>
        </ui-card>
        <ui-card title="本周待办" subtitle="3 项未完成" clickable>
          <div class="todo-line"><span>补 Table 的空状态</span><ui-tag type="warn">高</ui-tag></div>
          <div class="todo-line"><span>验收 Collapse 键盘</span><ui-tag>中</ui-tag></div>
          <div class="todo-line"><span>写 Card 文档</span><ui-tag type="success">已完成</ui-tag></div>
        </ui-card>
        <ui-card padding="none" title="封面卡" subtitle="padding=none + cover 插槽">
          <div slot="cover" class="cover-demo"></div>
          <div class="p" style="padding:0 18px 16px">封面贴边铺满，正文自己控制内边距。</div>
        </ui-card>
      </div>
      <div class="readout">点「本周待办」整卡次数 = <b data-out="card">0</b>　（键盘 Enter 也算）</div>`, function (root) {
        var n = 0;
        var card = root.querySelectorAll("ui-card")[1];
        card.addEventListener("click", function () {
            n += 1;
            root.querySelector('[data-out="card"]').textContent = String(n);
        });
    });

    /* ---------------------------------------------------------- collapse */

    mount('[data-demo="collapse"]', `
      <div class="panel panel-wide">
        <div class="panel-title">折叠面板</div>
        <div class="panel-sub">ui-collapse · value / accordion / input + change</div>
        <div class="collapse-demo">
          <ui-collapse bordered value="0">
            <ui-collapse-item title="运费怎么算？">满 99 免运费，其余按重量阶梯计费，偏远地区单独补差。</ui-collapse-item>
            <ui-collapse-item title="可以开票吗？">支持电子普票与专票，下单后在订单页申请，3 个工作日内开出。</ui-collapse-item>
            <ui-collapse-item title="这项暂时不可用" disabled>灰掉的面板点不开，也不会进入 Tab 序列。</ui-collapse-item>
          </ui-collapse>
        </div>
        <div class="panel-sub" style="margin-top:16px">手风琴：一次只展开一项</div>
        <div class="collapse-demo">
          <ui-collapse accordion bordered value="1">
            <ui-collapse-item title="第一步 · 选品">把商品加进购物车。</ui-collapse-item>
            <ui-collapse-item title="第二步 · 结算">确认地址、优惠与发票。</ui-collapse-item>
            <ui-collapse-item title="第三步 · 支付">支持微信、支付宝与对公转账。</ui-collapse-item>
          </ui-collapse>
        </div>
        <div class="readout">当前 value = <b data-out="cv">0</b></div>
      </div>`, function (root) {
        var out = root.querySelector('[data-out="cv"]');
        root.querySelectorAll("ui-collapse").forEach(function (c) {
            c.addEventListener("change", function (e) {
                out.textContent = JSON.stringify(e.detail.value);
            });
        });
    });

    /* ------------------------------------------------------------- table */

    mount('[data-demo="table"]', `
      <div class="panel panel-wide panel-table">
        <div class="panel-title">成员表</div>
        <div class="panel-sub">ui-table · columns / rows / sortable</div>
        <ui-table bordered striped sortable sticky-header max-height="240"></ui-table>
        <div class="readout">排序：<b data-out="t">未排序</b>　点表头试试「评分」列</div>
      </div>`, function (root) {
        var table = root.querySelector("ui-table");
        table.columns = [
            { key: "name", title: "姓名", width: "24%" },
            { key: "role", title: "角色" },
            { key: "score", title: "评分", type: "number", align: "right" },
            { key: "status", title: "状态", formatter: function (row, v) { return v === "on" ? "在职" : "离职"; } }
        ];
        table.rows = [
            { name: "林可", role: "视觉设计", score: 92, status: "on" },
            { name: "周野", role: "前端", score: 88, status: "on" },
            { name: "陈其", role: "前端", score: 95, status: "off" },
            { name: "苏禾", role: "产品", score: 84, status: "on" },
            { name: "何川", role: "后端", score: 90, status: "on" },
            { name: "萧然", role: "测试", score: 79, status: "off" }
        ];
        var out = root.querySelector('[data-out="t"]');
        table.addEventListener("sort", function (e) {
            out.textContent = e.detail.key + " · " + e.detail.order;
        });
    });

    /* ------------------------------------------------------------ upload */

    mount('[data-demo="upload"]', `
      <div class="panel panel-wide">
        <div class="panel-title">上传附件</div>
        <div class="panel-sub">ui-upload · accept / multiple / max-count</div>
        <ui-upload accept="image/*,.pdf" multiple max-count="3"></ui-upload>
        <div class="readout">已选 <b data-out="un">0</b> 个 ／ <b data-out="names">—</b></div>
      </div>`, function (root) {
        var up = root.querySelector("ui-upload");
        var n = root.querySelector('[data-out="un"]');
        var names = root.querySelector('[data-out="names"]');
        function paint() {
            var files = up.files;
            n.textContent = String(files.length);
            names.textContent = files.length ? files.map(function (f) { return f.name; }).join(" / ") : "—";
        }
        up.addEventListener("select", paint);
        up.addEventListener("remove", paint);
    });

    /* ------------------------------------------------------ action-sheet */

    mount('[data-demo="action-sheet"]', `
      <div class="panel">
        <div class="panel-title">动作面板</div>
        <div class="panel-sub">ui-action-sheet · option 子节点 / change + cancel</div>
        <button class="opener" data-open>打开操作菜单</button>
        <div class="readout">最近一次：<b data-out="as">—</b></div>
      </div>
      <ui-action-sheet title="选择对这条订单的操作" cancel-text="取消">
        <option value="edit" data-desc="改地址、发票与备注">编辑订单</option>
        <option value="share">分享给同事</option>
        <option value="copy" disabled data-desc="当前账号无权限">复制为新订单</option>
        <option value="del" class="danger" data-desc="删除后不可恢复">删除订单</option>
      </ui-action-sheet>`, function (root) {
        var sheet = root.querySelector("ui-action-sheet");
        var out = root.querySelector('[data-out="as"]');
        root.querySelector("[data-open]").addEventListener("click", function () {
            sheet.value = "on";
        });
        sheet.addEventListener("change", function (e) {
            out.textContent = "选中 " + e.detail.value + "（" + e.detail.label + "，index " + e.detail.index + "）";
        });
        sheet.addEventListener("cancel", function (e) {
            out.textContent = "取消，原因 " + e.detail.reason;
        });
    });

    /* -------------------------------------------------------- notice-bar */

    mount('[data-demo="notice-bar"]', `
      <div class="panel panel-wide">
        <div class="panel-title">通知栏</div>
        <div class="panel-sub">ui-notice-bar · type / scrollable / closable</div>
        <div class="stack">
          <ui-notice-bar type="info" closable link-text="查看规则">
            本周五 23:00 起进行计费系统升级，期间开票会延迟 30 分钟。
          </ui-notice-bar>
          <ui-notice-bar type="warning" scrollable speed="16"
            text="这是一条很长的滚动通知：为了演示无缝循环，组件会把同一段文案拼两遍首尾相接；鼠标悬停会暂停，移开继续。"></ui-notice-bar>
          <ui-notice-bar type="success" text="所有组件已补齐，39 个标签全部 ready。"></ui-notice-bar>
          <ui-notice-bar type="danger" closable text="生产环境 04:12 出现 2 次 5xx，已自动回滚到上一稳定版本。"></ui-notice-bar>
        </div>
        <div class="readout">关闭 / 详情事件：<b data-out="nb">—</b></div>
      </div>`, function (root) {
        var out = root.querySelector('[data-out="nb"]');
        root.querySelectorAll("ui-notice-bar").forEach(function (bar) {
            bar.addEventListener("close", function () { out.textContent = "close · 已隐藏一条"; });
            bar.addEventListener("link", function () { out.textContent = "link · 点了查看详情"; });
        });
    });

    /* ----------------------------------------------------- pull-refresh */

    mount('[data-demo="pull-refresh"]', `
      <div class="panel panel-wide">
        <div class="panel-title">下拉刷新</div>
        <div class="panel-sub">按住下面的列表往下拉，超过阈值松手</div>
        <div class="pr-frame" data-scroll>
          <ui-pull-refresh>
            <div class="pr-list">
              <div class="pr-row"><span>08:12 · 构建通过</span><ui-tag type="success">成功</ui-tag></div>
              <div class="pr-row"><span>09:40 · 样式回归</span><ui-tag type="success">成功</ui-tag></div>
              <div class="pr-row"><span>11:06 · 文档链接检查</span><ui-tag type="warn">警告 1</ui-tag></div>
              <div class="pr-row"><span>14:18 · 打包体积</span><ui-tag>稳定</ui-tag></div>
              <div class="pr-row"><span>16:02 · 示例页巡检</span><ui-tag type="success">成功</ui-tag></div>
            </div>
          </ui-pull-refresh>
        </div>
        <div class="readout">刷新次数 = <b data-out="pr">0</b>　（1 秒后自动结束）</div>
      </div>`, function (root) {
        var pr = root.querySelector("ui-pull-refresh");
        var out = root.querySelector('[data-out="pr"]');
        var n = 0;
        pr.addEventListener("refresh", function () {
            n += 1;
            out.textContent = String(n);
            setTimeout(function () { pr.end(); }, 1000);
        });
    });

    /* -------------------------------------------------------- breadcrumb */

    mount('[data-demo="breadcrumb"]', `
      <div class="panel">
        <div class="panel-title">面包屑</div>
        <div class="panel-sub">ui-breadcrumb · 子节点即层级</div>
        <ui-breadcrumb separator="/">
          <a href="#home">首页</a>
          <a href="#orders">订单</a>
          <a href="#detail">订单 #20261122</a>
          <span>售后</span>
        </ui-breadcrumb>
        <div class="readout">navigate = <b data-out="bc">—</b></div>
      </div>`, function (root) {
        var crumb = root.querySelector("ui-breadcrumb");
        var out = root.querySelector('[data-out="bc"]');
        crumb.addEventListener("navigate", function (e) {
            out.textContent = e.detail.href;
        });
    });

    /* -------------------------------------------------------- pagination */

    mount('[data-demo="pagination"]', `
      <div class="panel panel-wide">
        <div class="panel-title">分页</div>
        <div class="panel-sub">ui-pagination · total / page-size / pager-count</div>
        <div class="stack">
          <ui-pagination total="286" page-size="20" value="1"></ui-pagination>
          <ui-pagination total="286" page-size="20" value="3" simple show-total="false"></ui-pagination>
        </div>
        <div class="readout">当前第 <b data-out="pg">1</b> 页 ／ 共 <b data-out="pc">15</b> 页</div>
      </div>`, function (root) {
        var out = root.querySelector('[data-out="pg"]');
        var pc = root.querySelector('[data-out="pc"]');
        root.querySelectorAll("ui-pagination").forEach(function (pager) {
            pager.addEventListener("change", function (e) {
                out.textContent = e.detail.page;
                pc.textContent = e.detail.pageCount;
            });
        });
    });

    /* ------------------------------------------------------------- steps */

    mount('[data-demo="steps"]', `
      <div class="panel panel-wide">
        <div class="panel-title">步骤条</div>
        <div class="panel-sub">ui-steps · value 推三态</div>
        <ui-steps value="1">
          <ui-step title="选品" desc="12 件商品"></ui-step>
          <ui-step title="结算" desc="确认地址与优惠"></ui-step>
          <ui-step title="支付" desc="微信 / 支付宝"></ui-step>
          <ui-step title="完成"></ui-step>
        </ui-steps>
        <div class="btn-row" style="margin-top:18px">
          <ui-button size="small" data-prev>上一步</ui-button>
          <ui-button size="small" type="primary" data-next>下一步</ui-button>
        </div>
        <div class="readout">当前 value = <b data-out="st">1</b></div>
      </div>`, function (root) {
        var steps = root.querySelector("ui-steps");
        var out = root.querySelector('[data-out="st"]');
        function paint() {
            out.textContent = steps.value;
        }
        root.querySelector("[data-prev]").addEventListener("click", function () {
            steps.value = Math.max(0, +steps.value - 1);
            paint();
        });
        root.querySelector("[data-next]").addEventListener("click", function () {
            steps.value = Math.min(steps.steps.length - 1, +steps.value + 1);
            paint();
        });
    });

    /* -------------------------------------------------------- index-bar */

    mount('[data-demo="index-bar"]', `
      <div class="panel panel-wide">
        <div class="panel-title">索引栏</div>
        <div class="panel-sub">ui-index-bar · keys / value / select</div>
        <div class="idx-wrap">
          <ui-index-bar keys="A,B,C,D,#">
            <div class="idx-list">
              <div class="idx-head" data-letter="A">A</div>
              <div class="idx-row">安禾 · 视觉</div>
              <div class="idx-row">艾米 · 运营</div>
              <div class="idx-head" data-letter="B">B</div>
              <div class="idx-row">白露 · 前端</div>
              <div class="idx-row">毕方 · 测试</div>
              <div class="idx-head" data-letter="C">C</div>
              <div class="idx-row">陈其 · 前端</div>
              <div class="idx-head" data-letter="D">D</div>
              <div class="idx-row">邓一 · 后端</div>
              <div class="idx-head" data-letter="#">#</div>
              <div class="idx-row">123 · 机器人</div>
            </div>
          </ui-index-bar>
        </div>
        <div class="readout">选中键 = <b data-out="ib">—</b></div>
      </div>`, function (root) {
        var bar = root.querySelector("ui-index-bar");
        var list = root.querySelector(".idx-list");
        var out = root.querySelector('[data-out="ib"]');
        bar.addEventListener("select", function (e) {
            out.textContent = e.detail.key + "（index " + e.detail.index + "）";
            var head = list.querySelector('[data-letter="' + e.detail.key + '"]');
            if (head) list.scrollTo({ top: head.offsetTop - 8, behavior: "smooth" });
        });
    });

    /* ---------------------------------------------------- image-preview */

    mount('[data-demo="image-preview"]', `
      <div class="panel panel-wide">
        <div class="panel-title">图片预览</div>
        <div class="panel-sub">ui-image-preview · images / value / swipe</div>
        <div class="thumb-row">
          <button class="thumb" data-i="0"><img src="${BASE}assets/vendor/examples/swiper1.jpeg" alt="封面"><span>封面</span></button>
          <button class="thumb" data-i="1"><img src="${BASE}assets/vendor/examples/swiper2.jpeg" alt="细节"><span>细节</span></button>
          <button class="thumb" data-i="2"><img src="${BASE}assets/vendor/examples/swiper3.jpeg" alt="场景"><span>场景</span></button>
          <button class="thumb" data-i="3"><img src="${BASE}assets/vendor/examples/swiper4.jpeg" alt="结尾"><span>结尾</span></button>
        </div>
        <div class="readout">当前索引 = <b data-out="ip">—</b></div>
      </div>
      <ui-image-preview></ui-image-preview>`, function (root) {
        var preview = root.querySelector("ui-image-preview");
        var out = root.querySelector('[data-out="ip"]');
        preview.images = [
            { src: asset("assets/vendor/examples/swiper1.jpeg"), alt: "封面" },
            { src: asset("assets/vendor/examples/swiper2.jpeg"), alt: "细节" },
            { src: asset("assets/vendor/examples/swiper3.jpeg"), alt: "场景" },
            { src: asset("assets/vendor/examples/swiper4.jpeg"), alt: "结尾" }
        ];
        root.querySelectorAll(".thumb").forEach(function (btn) {
            btn.addEventListener("click", function () {
                preview.show(+btn.dataset.i);
            });
        });
        preview.addEventListener("change", function (e) {
            out.textContent = e.detail.index + " / " + e.detail.count;
        });
        preview.addEventListener("close", function () {
            out.textContent = "已关闭";
        });
    });

    /* ------------------------------------------------------------- video */

    mount('[data-demo="video"]', `
      <div class="panel panel-wide">
        <div class="panel-title">视频播放器</div>
        <div class="panel-sub">ui-video · src / poster / ratio</div>
        <ui-video src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
                  poster="${BASE}assets/vendor/examples/swiper1.jpeg" ratio="16:9" title="花"></ui-video>
        <div class="readout">状态：<b data-out="vd">待播放</b>　播放到 <b data-out="vt">0.0</b>s</div>
      </div>`, function (root) {
        var video = root.querySelector("ui-video");
        var st = root.querySelector('[data-out="vd"]');
        var tm = root.querySelector('[data-out="vt"]');
        video.addEventListener("play", function () { st.textContent = "播放中"; });
        video.addEventListener("pause", function () { st.textContent = "已暂停"; });
        video.addEventListener("ended", function () { st.textContent = "已结束"; });
        video.video.addEventListener("timeupdate", function () {
            tm.textContent = (video.video.currentTime || 0).toFixed(1);
        });
    });

})();

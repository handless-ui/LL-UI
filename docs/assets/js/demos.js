/* LL-UI 文档 demo：真实自定义元素 + 真实事件
 * 组件已在 runtime 里通过 import "/src/index.js"（或 CDN）注册完毕。
 * 目前只有 ui-switch / ui-popup / ui-swiper 三个组件，所以这里也只挂这三个 demo。
 */
(function () {
    "use strict";

    function mount(selector, html, setup) {
        var el = document.querySelector(selector);
        if (!el) return;
        el.innerHTML = html;
        if (setup) setup(el);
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
        <ui-swiper-item><span>03</span><span class="cap">no build step</span></ui-swiper-item>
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

    /* -------------------------------------------------------------- home */

    mount('[data-demo="home"]', `
      <div class="panel panel-wide">
        <div class="panel-title">三个组件，一个页面</div>
        <div class="panel-sub">ui-switch · ui-swiper · ui-popup</div>
        <div class="stack">
          <div class="row-inline">
            <div class="t">推送通知</div>
            <ui-switch value="on"></ui-switch>
          </div>
          <div class="row-inline">
            <div class="t">当前开关</div>
            <b data-out="val" style="font-size:13px">on</b>
          </div>
        </div>
        <div style="margin-top:16px">
          <ui-swiper value="0" style="display:block;height:120px;border-radius:12px;overflow:hidden">
            <ui-swiper-item style="background:linear-gradient(135deg,#0b2a6f,#1d4ed8)">01</ui-swiper-item>
            <ui-swiper-item style="background:linear-gradient(135deg,#1d4ed8,#3b82f6)">02</ui-swiper-item>
            <ui-swiper-item style="background:linear-gradient(135deg,#12386f,#2563eb)">03</ui-swiper-item>
          </ui-swiper>
        </div>
        <div class="btn-row" style="margin-top:16px">
          <button class="opener" data-pop>打开 ui-popup</button>
        </div>
        <ui-popup value="off">
          <div class="mask" data-close></div>
          <div class="pop-card">
            <h4>ui-popup 弹层</h4>
            <p>和组件页里的是同一个自定义元素：value="on" 打开，value="off" 关闭。</p>
            <button data-close>关闭</button>
          </div>
        </ui-popup>
      </div>`, function (root) {
        var sw = root.querySelector("ui-switch");
        var out = root.querySelector('[data-out="val"]');
        sw.addEventListener("change", function (e) {
            out.textContent = e.detail.value;
        });

        var pop = root.querySelector("ui-popup");
        root.querySelector("[data-pop]").addEventListener("click", function () {
            pop.setAttribute("value", "on");
        });
        root.querySelectorAll("[data-close]").forEach(function (el) {
            el.addEventListener("click", function () {
                pop.setAttribute("value", "off");
            });
        });
    });
})();
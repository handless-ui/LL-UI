import { style, T, isDisabled, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: inline-block;
    vertical-align: middle;
    --h: 40px;
    --fs: 14px;
    --pad: 18px;
}
:host([block]) { display: block; }
:host([size="small"]) { --h: 32px; --fs: 13px; --pad: 13px; }
:host([size="large"]) { --h: 48px; --fs: 15px; --pad: 26px; }

button {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: var(--h);
    padding: 0 var(--pad);
    font-family: ${T.font};
    font-size: var(--fs);
    font-weight: 600;
    line-height: 1;
    letter-spacing: .01em;
    white-space: nowrap;
    color: ${T.ink};
    background: ${T.surface};
    border: 1px solid ${T.line};
    border-radius: ${T.radius};
    cursor: pointer;
    transition: background-color .16s, border-color .16s, color .16s, box-shadow .16s, transform .1s;
    -webkit-tap-highlight-color: transparent;
}
button:hover { border-color: ${T.primary}; color: ${T.primary}; }
button:active { transform: translateY(1px); }
button:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; }

:host([type="primary"]) button {
    color: #fff;
    background: ${T.primary};
    border-color: ${T.primary};
    box-shadow: 0 6px 16px rgba(29, 78, 216, .18);
}
:host([type="primary"]) button:hover { background: #1740b6; border-color: #1740b6; color: #fff; }

:host([type="ghost"]) button { background: transparent; border-color: transparent; color: ${T.ink2}; }
:host([type="ghost"]) button:hover { background: rgba(29, 78, 216, .07); border-color: transparent; color: ${T.primary}; }

:host([type="danger"]) button { color: #fff; background: ${T.danger}; border-color: ${T.danger}; }
:host([type="danger"]) button:hover { background: #b42318; border-color: #b42318; color: #fff; }

:host([disabled]) button,
:host([loading]) button {
    cursor: not-allowed;
    opacity: .5;
    transform: none;
    box-shadow: none;
}
:host([disabled]) button:hover { border-color: ${T.line}; color: ${T.ink}; }
:host([disabled][type="primary"]) button:hover { background: ${T.primary}; border-color: ${T.primary}; color: #fff; }

.spin {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    border: 2px solid currentColor;
    border-top-color: transparent;
    opacity: .8;
    animation: ll-spin .7s linear infinite;
    display: none;
}
:host([loading]) .spin { display: block; }
@keyframes ll-spin { to { transform: rotate(360deg); } }
`;

export default class Button extends HTMLElement {

    #btn;

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = '<span class="spin" aria-hidden="true"></span><slot></slot>';
        shadow.appendChild(btn);
        this.#btn = btn;

        // 禁用 / 加载中时，把点击拦在宿主边界上，宿主自己的监听也收不到
        this.addEventListener("click", function (event) {
            if (isDisabled(this) || flag(this, "loading")) {
                event.stopImmediatePropagation();
                event.preventDefault();
            }
        }, true);
    }

    focus(options) {
        this.#btn.focus(options);
    }

    blur() {
        this.#btn.blur();
    }
}

reflect(Button.prototype, [
    ["type", "text"],
    ["size", "text"],
    ["block", "bool"],
    ["disabled", "bool"],
    ["loading", "bool"]
]);

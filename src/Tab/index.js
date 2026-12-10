import { style, T } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
    font-size: 14px;
    line-height: 1.75;
}
:host([hidden]) { display: none; }
`;

export default class Tab extends HTMLElement {

    constructor() {
        super();

        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);
        shadow.appendChild(document.createElement("slot"));
    }
}

import { style, T, emit, attr, flag, reflect } from "../shared/index.js";

const CSS = `
:host {
    display: block;
    font-family: ${T.font};
    color: ${T.ink};
}

.box {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 14px;
    overflow: hidden;
    background: #0a1526;
    box-shadow: 0 18px 40px rgba(4, 12, 26, .18);
}

:host([ratio="4:3"]) .box { aspect-ratio: 4 / 3; }
:host([ratio="1:1"]) .box { aspect-ratio: 1 / 1; }
:host([ratio="21:9"]) .box { aspect-ratio: 21 / 9; }
:host([ratio="auto"]) .box { aspect-ratio: auto; }

video {
    display: block;
    width: 100%;
    height: 100%;
    background: #0a1526;
    object-fit: contain;
}

/* 没给 poster 时给一块更像"待播放"的底 */
.veil {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    gap: 14px;
    background:
        radial-gradient(120% 90% at 50% 0%, rgba(37, 99, 235, .32), transparent 60%),
        linear-gradient(160deg, #0b2148, #071326 70%);
    color: rgba(255, 255, 255, .84);
    transition: opacity .2s;
}
.veil[hidden] { display: none; }

.veil .play {
    width: 54px;
    height: 54px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, .14);
    border: 1px solid rgba(255, 255, 255, .28);
    backdrop-filter: blur(6px);
    color: #fff;
    cursor: pointer;
}
.veil .play svg { width: 18px; height: 18px; fill: currentColor; margin-left: 3px; }
.veil .tip { font-size: 12.5px; letter-spacing: .04em; color: rgba(255, 255, 255, .62); }
`;

export default class Video extends HTMLElement {

    #video;
    #veil;
    #tip;

    constructor() {
        super();

        var _this = this;
        var shadow = this.attachShadow({ mode: "open" });
        style(shadow, CSS);

        var box = document.createElement("div");
        box.className = "box";

        var video = document.createElement("video");
        video.setAttribute("playsinline", "");
        video.setAttribute("preload", "metadata");
        video.setAttribute("controls", "");

        var veil = document.createElement("div");
        veil.className = "veil";
        var play = document.createElement("button");
        play.type = "button";
        play.className = "play";
        play.setAttribute("aria-label", "播放");
        play.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l9 6-9 6z"/></svg>';
        var tip = document.createElement("span");
        tip.className = "tip";
        veil.appendChild(play);
        veil.appendChild(tip);

        box.appendChild(video);
        box.appendChild(veil);
        shadow.appendChild(box);

        this.#video = video;
        this.#veil = veil;
        this.#tip = tip;

        play.addEventListener("click", function () { _this.play(); });
        video.addEventListener("play", function () {
            veil.hidden = true;
            _this.#relay("play");
        });
        video.addEventListener("pause", function () { _this.#relay("pause"); });
        video.addEventListener("ended", function () {
            _this.#relay("ended");
            if (flag(_this, "loop")) return;
            veil.hidden = false;
        });
        video.addEventListener("loadedmetadata", function () { _this.#relay("loadedmetadata"); });
        video.addEventListener("error", function () { _this.#relay("error"); });
    }

    connectedCallback() {
        if (!this.hasAttribute("role")) this.setAttribute("role", "region");
        this.#sync();
    }

    get video() { return this.#video; }
    get currentTime() { return this.#video.currentTime; }
    set currentTime(value) { this.#video.currentTime = value; }
    get duration() { return this.#video.duration; }
    get paused() { return this.#video.paused; }

    play() {
        var result = this.#video.play();
        if (result && result.catch) result.catch(function () { });
    }

    pause() { this.#video.pause(); }

    #relay(type) {
        emit(this, type, {
            value: String(this.#video.currentTime || 0),
            currentTime: this.#video.currentTime,
            duration: this.#video.duration
        });
    }

    #sync() {
        if (!this.#video) return;

        var src = attr(this, "src", "");
        if (src && this.#video.getAttribute("src") !== src) this.#video.src = src;

        var poster = attr(this, "poster", "");
        if (poster) this.#video.setAttribute("poster", poster);
        else this.#video.removeAttribute("poster");

        this.#video.controls = this.getAttribute("controls") !== "false";
        this.#video.loop = flag(this, "loop");
        this.#video.muted = flag(this, "muted");
        this.#video.autoplay = flag(this, "autoplay");

        var name = attr(this, "title", "");
        this.#video.setAttribute("aria-label", name || "视频播放器");
        this.#tip.textContent = name || "点击播放";
        this.#tip.hidden = !name;

        // 有封面就不挡封面，用户点原生按钮即可
        this.#veil.hidden = !!poster || flag(this, "autoplay");
    }

    static get observedAttributes() {
        return ["src", "poster", "title", "ratio", "controls", "loop", "muted", "autoplay"];
    }

    attributeChangedCallback() {
        this.#sync();
    }
}

reflect(Video.prototype, [
    ["src", "text"],
    ["poster", "text"],
    ["title", "text"],
    ["ratio", "text"],
    ["controls", "bool"],
    ["loop", "bool"],
    ["muted", "bool"],
    ["autoplay", "bool"]
]);

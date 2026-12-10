export interface VideoAttributes {
    src?: string;
    poster?: string;
    title?: string;
    /** 16:9 / 4:3 / 1:1 / 21:9 / auto，默认 16:9 */
    ratio?: string;
    controls?: "true" | "false";
    loop?: "true" | "false";
    muted?: "true" | "false";
    autoplay?: "true" | "false";
}

export interface VideoEventDetail {
    value: string;
    currentTime: number;
    duration: number;
}

export interface VideoElement extends HTMLElement, VideoAttributes {
    readonly video: HTMLVideoElement;
    readonly currentTime: number;
    readonly duration: number;
    readonly paused: boolean;
    play(): void;
    pause(): void;
}

declare global {
    interface HTMLElementTagNameMap {
        "ui-video": VideoElement;
    }
}

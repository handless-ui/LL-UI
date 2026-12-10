/*!
* onReady of OIPage v1.5.0
* git+https://github.com/oi-contrib/OIPage.git
*/

export function onReady(callback) {
    var readyState = document.readyState;
    if (readyState === 'interactive' || readyState === 'complete') {
        callback();
    } else {
        window.addEventListener("DOMContentLoaded", callback);
    }
}
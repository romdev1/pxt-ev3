"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initShareUrlOverride = void 0;
/**
 * Returns true when the editor is served from a local/private origin where
 * shared links pointing back to the current host would not work for others.
 */
function isLocalOrigin() {
    const { hostname, protocol } = window.location;
    return protocol === "file:"
        || hostname === "localhost"
        || hostname === "127.0.0.1"
        || hostname === "::1"
        || hostname === "[::1]"
        || hostname === "0.0.0.0"
        || /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)
        || hostname.endsWith(".local");
}
/**
 * Resolves the base directory URL of the currently running editor page.
 */
function getCurrentOriginUrl() {
    try {
        return new URL("./", window.location.href).href;
    }
    catch (e) {
        return window.location.origin + "/";
    }
}
/**
 * Returns the public base URL to use in shared project links.
 * On local origins, falls back to the target's configured public homeUrl or
 * embedUrl (filtering out relative routes such as "/" set by `pxt staticpkg`).
 */
function getEditorBaseUrl() {
    var _a, _b, _c, _d;
    if (isLocalOrigin()) {
        const candidates = [
            (_b = (_a = pxt.appTarget) === null || _a === void 0 ? void 0 : _a.appTheme) === null || _b === void 0 ? void 0 : _b.homeUrl,
            (_d = (_c = pxt.appTarget) === null || _c === void 0 ? void 0 : _c.appTheme) === null || _d === void 0 ? void 0 : _d.embedUrl
        ];
        for (const url of candidates) {
            if (typeof url === "string" && /^https?:\/\//i.test(url)) {
                return url.endsWith("/") ? url : `${url}/`;
            }
        }
    }
    return getCurrentOriginUrl();
}
/**
 * Builds the static share preview page URL (`<editorBase>share/#<pubId>`).
 */
function buildSharePageUrl(pubId) {
    return `${getEditorBaseUrl()}share/#${pubId}`;
}
/**
 * Rewrites a standard makecode.com share URL into `<editorBase>share/#<id>`.
 */
function rewriteShareUrl(url) {
    if (typeof url !== "string")
        return url;
    const match = url.match(/^https?:\/\/(?:www\.)?makecode\.com\/([a-zA-Z0-9_-]+)\/?$/);
    if (!match)
        return url;
    return buildSharePageUrl(match[1]);
}
/**
 * Overrides projectView.getShareUrl (with fallback to publishAsync) and
 * pxt.Cloud.parseScriptId so shareable links point to the static share preview
 * page (`share/#<id>`) and can also be imported back via URL.
 */
function initShareUrlOverride(projectView) {
    const view = projectView;
    if (!view || view.__shareUrlPatched)
        return;
    view.__shareUrlPatched = true;
    const cloud = pxt.Cloud;
    if (cloud && typeof cloud.parseScriptId === "function" && !cloud.__shareUrlPatched) {
        cloud.__shareUrlPatched = true;
        const origParseScriptId = cloud.parseScriptId.bind(cloud);
        cloud.parseScriptId = (uri) => {
            const parsed = origParseScriptId(uri);
            if (parsed)
                return parsed;
            if (typeof uri === "string") {
                const match = uri.trim().match(/^https?:\/\/[^/]+(?:\/[^#?]*)?\/(?:share\/)?(?:#(?:pub:|sandbox:)?|\?(?:id|pub)=)(_[a-zA-Z0-9_-]{6,}|S?\d{5}-\d{5}-\d{5}-\d{5})$/i);
                if (match)
                    return match[1];
            }
            return undefined;
        };
    }
    if (typeof view.getShareUrl === "function") {
        const origGetShareUrl = view.getShareUrl.bind(view);
        view.getShareUrl = async (pubId, persistent) => {
            const shareData = await origGetShareUrl(pubId, persistent);
            if (shareData && pubId) {
                shareData.url = buildSharePageUrl(pubId);
            }
            return shareData;
        };
        return;
    }
    if (typeof view.publishAsync === "function") {
        const origPublishAsync = view.publishAsync.bind(view);
        view.publishAsync = async (...args) => {
            const shareData = await origPublishAsync(...args);
            if (shareData && typeof shareData.url === "string") {
                shareData.url = rewriteShareUrl(shareData.url);
            }
            return shareData;
        };
    }
}
exports.initShareUrlOverride = initShareUrlOverride;

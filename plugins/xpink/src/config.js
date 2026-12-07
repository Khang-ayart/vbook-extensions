var UA_STR = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
var BASE_URL = "https://xpink-video.com";
try { if (CONFIG_URL) BASE_URL = CONFIG_URL; } catch (e) {}
var PAGE_SIZE = 60;

var SITES = [
    { name: "XPINK", base: "https://xpink-video.com" },
    { name: "TikPINK", base: "https://tikpink-video.com" },
    { name: "InstaPINK", base: "https://instapink-video.com" }
];
var PERIODS = [
    { title: "Top 24 giờ", path: "/en/", api: "24h" },
    { title: "Top 3 ngày", path: "/en/ranking/3days/", api: "3d" },
    { title: "Top 1 tuần", path: "/en/ranking/week/", api: "7d" },
    { title: "Top 1 tháng", path: "/en/ranking/month/", api: "30d" },
    { title: "Video mới", path: "/en/ranking/rising/", api: "new" }
];
var SECTIONS = [];
SITES.forEach(function (st) {
    PERIODS.forEach(function (pd) {
        SECTIONS.push({ title: st.name + " · " + pd.title, url: st.base + pd.path, base: st.base, api: pd.api });
    });
});

function htmlHeaders() {
    return {
        "User-Agent": UA_STR,
        "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
    };
}

function getText(url) {
    try {
        var res = fetch(url, { headers: htmlHeaders() });
        if (!res.ok) return "";
        return res.text() + "";
    } catch (e) { return ""; }
}

function cleanText(s) {
    return ((s || "") + "").replace(/\s+/g, " ").trim();
}

function fmtDur(ms) {
    var s = Math.round((parseInt(ms, 10) || 0) / 1000);
    if (!s) return "";
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return h ? h + ":" + p(m) + ":" + p(r) : m + ":" + p(r);
}

function fmtNum(n) {
    n = parseInt(n, 10) || 0;
    if (n >= 1000000) return (Math.round(n / 100000) / 10) + "M";
    if (n >= 1000) return (Math.round(n / 100) / 10) + "K";
    return n + "";
}

// Tim danh sach item trong cac the <script type="application/json"> (ranking-first-page, listing-data)
function itemsFromHtml(html) {
    var out = [];
    var re = /<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/gi;
    var m;
    while ((m = re.exec(html)) !== null) {
        try {
            var j = JSON.parse(m[1]);
            var arr = (j && j.page && j.page.items) || (j && j.items) || null;
            if (arr && arr.length) { out = arr; break; }
        } catch (e) {}
    }
    return out;
}

function absUrl(u, base) {
    u = (u || "") + "";
    if (!u) return "";
    if (u.indexOf("//") === 0) return "https:" + u;
    if (u.charAt(0) === "/") return (base || BASE_URL) + u;
    return u;
}

// Thu thap moi link trong 1 gia tri (chuoi/object long nhau): [{path,url}]
function collectMedia(v, path, out, depth) {
    if (v === null || v === undefined || depth > 5) return;
    if (typeof v === "string") {
        if (/^(https?:)?\/\//.test(v) || /\.(mp4|m3u8)(\?|$)/i.test(v)) out.push({ path: path, url: v });
        return;
    }
    if (typeof v !== "object") return;
    var keys = Object.keys(v);
    for (var i = 0; i < keys.length; i++) collectMedia(v[keys[i]], path + "/" + keys[i], out, depth + 1);
}

// Chon link tot nhat: uu tien host cua chinh site (proxy/CDN rieng), roi mp4, roi m3u8
function findMedia(v, depth, base) {
    var out = [];
    collectMedia(v, "", out, 0);
    if (!out.length) return "";
    var dom = ((base || "").match(/\/\/(?:www\.)?([^\/]+)/) || [0, ""])[1].replace(/^[^.]+\./, "");
    var best = null, bestScore = -1;
    for (var i = 0; i < out.length; i++) {
        var u = out[i].url, sc = 0;
        if (dom && u.indexOf(dom) !== -1) sc += 4;
        if (/\.mp4(\?|$)/i.test(u)) sc += 2; else if (/\.m3u8/i.test(u)) sc += 1;
        if (/cdninstagram|fbcdn/.test(u)) sc -= 1;
        if (sc > bestScore) { bestScore = sc; best = u; }
    }
    return best;
}

function mediaMap(v) {
    var out = [];
    collectMedia(v, "", out, 0);
    return out.map(function (o) {
        var h = o.url.replace(/^(https?:)?\/\//, "");
        return o.path + " = " + h.substring(0, 40) + "…" + h.slice(-16);
    }).join(" ; ");
}

function toBook(it, base) {
    var video = absUrl(it.video || it.videoUrl || it.mp4 || findMedia(it.cdnPlayback, 0, base) || findMedia(it.playback, 0, base) || it.url || it.media, base);
    var diag = "";
    var pmap = "";
    try { pmap = mediaMap(it.cdnPlayback); } catch (e) {}
    if (!video && it.canonicalUrl) {
        video = "webview:" + it.canonicalUrl;
        try { diag = JSON.stringify(it.cdnPlayback).substring(0, 120); } catch (e) {}
    }
    if (!video) return null;
    var post = (it.post || it.postId || "") + "";
    var author = it.author ? (it.author + "") : "";
    var thumb = absUrl(it.thumbnail || it.cdnThumbnailUrl || it.thumbnailUrl || it.thumb || it.photo || it.cover, base);
    var q = "?u=" + encodeURIComponent(video)
        + "&t=" + encodeURIComponent(thumb)
        + "&a=" + encodeURIComponent(author)
        + "&d=" + (parseInt(it.duration, 10) || 0)
        + "&w=" + (parseInt(it.views, 10) || 0)
        + "&s=" + (parseInt(it.saveCount, 10) || 0)
        + "&r=" + encodeURIComponent(base || BASE_URL)
        + "&c=" + encodeURIComponent(absUrl(it.canonicalUrl, base))
        + "&m=" + encodeURIComponent(pmap);
    var name = (author ? "@" + author : "Video") + " · " + (post || (video.match(/\/(\d{8,})\//) || [0, ""])[1]);
    var desc = [];
    if (it.views) desc.push(fmtNum(it.views) + " views");
    if (it.saveCount) desc.push(it.saveCount + " saves");
    return {
        name: name,
        link: BASE_URL + "/v/" + (post || "0") + q,
        cover: thumb,
        description: diag ? ("PB: " + diag) : desc.join(" · "),
        host: BASE_URL,
        tag: fmtDur(it.duration)
    };
}

function booksFromItems(items, base) {
    var out = [], seen = {};
    for (var i = 0; i < items.length; i++) {
        var b = toBook(items[i], base);
        if (!b || seen[b.link]) continue;
        seen[b.link] = 1;
        out.push(b);
    }
    return out;
}

function parseQuery(url) {
    var o = {};
    var qs = ((url || "") + "").split("?")[1] || "";
    qs = qs.split("#")[0];
    var parts = qs.split("&");
    for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split("=");
        if (!kv[0]) continue;
        var v = kv.slice(1).join("=");
        try { v = decodeURIComponent(v); } catch (e) {}
        o[kv[0]] = v;
    }
    return o;
}

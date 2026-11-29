var SITE = "https://www.69shuba.com";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";

function getDoc(url) {
    var r = fetch(url, {headers: {"User-Agent": UA, "Referer": SITE + "/"}});
    if (!r.ok) return null;
    return r.html("gbk");
}

function abs(u) {
    if (!u) return "";
    if (u.indexOf("//") === 0) return "https:" + u;
    if (u.indexOf("http") === 0) return u;
    return SITE + (u.charAt(0) === "/" ? "" : "/") + u;
}

function hasCJK(s) { return /[一-鿿]/.test(s || ""); }

function bookId(url) {
    var m = /\/(?:book|txt)\/(\d+)/.exec(url);
    return m ? m[1] : "";
}

function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Bat/tat tung goi tu dien (false = khong nap, nhe hon)
var PACK_TERMS = true;

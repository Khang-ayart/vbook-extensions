var SITE = "https://www.apptruyenchu.app";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
function getHtml(url) {
    let res = fetch(url, {headers: {"User-Agent": UA, "Referer": SITE + "/"}});
    if (res.ok) return res.html();
    try { let b = Engine.newBrowser(); let d = b.launch(url, 8000); b.close(); if (d) return d; } catch (e) {}
    return res.html();
}
function abs(u) {
    if (!u) return "";
    if (u.indexOf("//") == 0) return "https:" + u;
    if (u.indexOf("/") == 0) return SITE + u;
    return u;
}
function realImg(src) {
    if (!src) return "";
    let m = src.match(/[?&]url=([^&]+)/);
    if (m) { try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } }
    return abs(src);
}
function parseList(doc) {
    let data = [], seen = {};
    doc.select("a[href^=/truyen/]").forEach(function(a) {
        let href = a.attr("href").split("?")[0];
        if (href.replace(/\/$/, "").split("/").length != 3) return; // ch\u1ec9 /truyen/<slug>
        let img = a.select("img").first();
        if (!img || seen[href]) return;
        seen[href] = 1;
        let name = img.attr("alt") || a.attr("title") || "";
        data.push({name: name, link: SITE + href, cover: realImg(img.attr("src")), description: "", host: SITE});
    });
    return data;
}

function execute(url) {
    let doc = getHtml(url);
    let el = doc.select("div.reader-text.whitespace-break-spaces").first() || doc.select("div.reader-text").last();
    if (!el) return Response.error("Kh\u00f4ng \u0111\u1ecdc \u0111\u01b0\u1ee3c n\u1ed9i dung ch\u01b0\u01a1ng.");
    let html = el.html().replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
    return Response.success(html);
}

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

function execute(input, page) {
    if (!page) page = "1";
    let url = input;
    if (parseInt(page) > 1) url += (url.indexOf("?") >= 0 ? "&" : "?") + "page=" + page;
    let data = parseList(getHtml(url));
    if (data.length == 0) return Response.error("Kh\u00f4ng c\u00f3 d\u1eef li\u1ec7u.");
    return Response.success(data, String(parseInt(page) + 1));
}

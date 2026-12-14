var SITE = "https://hoitruyenchu.org";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
function getHtml(url) {
    let res = fetch(url, {headers: {"User-Agent": UA, "Referer": SITE + "/"}});
    if (res.ok) return res.html();
    try { let b = Engine.newBrowser(); let d = b.launch(url, 10000); b.close(); if (d) return d; } catch (e) {}
    return res.html();
}
function abs(u) {
    if (!u) return "";
    if (u.indexOf("//") == 0) return "https:" + u;
    if (u.indexOf("/") == 0) return SITE + u;
    return u;
}
// Trang dùng tên miền của mình trong link, app có thể mở bằng www
function normalize(url) {
    return String(url).split("#")[0].split("?")[0].replace(/\/+$/, "").replace("://www.", "://");
}
function parseList(doc) {
    let data = [], seen = {};
    function add(a) {
        let href = String(a.attr("href")).split("?")[0];
        if (!/^\/[a-z0-9-]+$/.test(href) || seen[href]) return;
        let img = a.select("img").first();
        if (!img) return;
        let name = String(img.attr("alt")).replace(/^Bìa truyện (chữ )?/, "");
        let cover = String(img.attr("src"));
        if (!name || cover.indexOf("/book-cover/") < 0) return;
        seen[href] = 1;
        data.push({name: name, link: SITE + href, cover: abs(cover), description: "", host: SITE});
    }
    doc.select("article a").forEach(add);
    // Trang tìm kiếm không bọc kết quả trong article
    if (data.length == 0) doc.select("a").forEach(add);
    return data;
}
function hasPage(doc, n) {
    return !!doc.select("a[href$='page=" + n + "']").first();
}

var SITE = "https://xtruyen.vn";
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
function bigImg(img) {
    if (!img) return "";
    let c = img.attr("data-src") || img.attr("data-lazy-src") || img.attr("src") || "";
    c = c.replace("thumb.xtruyen.vn", "img.xtruyen.vn");
    c = c.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)(\?.*)?$/, "$1");
    return abs(c);
}
function parseList(doc) {
    let data = [], seen = {};
    doc.select(".page-item-detail, .c-tabs-item__content, .popular-item-wrap").forEach(function(e) {
        let a = e.select("a[href*=/truyen/]").first();
        if (!a) return;
        let link = abs(a.attr("href"));
        if (seen[link]) return; seen[link] = 1;
        let t = e.select(".story-title-seo, .widget-title a, h3 a, h4 a, h5 a, .post-title a").first();
        let lc = e.select(".btn-link").first();
        let img = e.select("img").first();
        data.push({
            name: t ? t.text() : (a.attr("title") || ""),
            link: link,
            cover: bigImg(img),
            description: lc ? String(lc.text()).trim() : "",
            host: SITE
        });
    });
    if (data.length == 0) {
        doc.select("a[href*=/truyen/]").forEach(function(a) {
            let href = a.attr("href").split("?")[0];
            let path = href.replace(/^https?:\/\/[^\/]+/, "").replace(/\/$/, "");
            if (path.split("/").length != 3) return;
            let link = abs(path + "/");
            if (seen[link]) return;
            let img = a.select("img").first();
            let name = a.attr("title") || (img ? img.attr("alt") : "") || a.text();
            if (!name || !String(name).trim()) return;
            seen[link] = 1;
            data.push({name: String(name).trim(), link: link, cover: bigImg(img), description: "", host: SITE});
        });
    }
    return data;
}
function nextPage(doc, page) {
    let n = doc.select("a.nextpostslink, .wp-pagenavi a.next, a.next.page-numbers").first();
    if (n) return String(parseInt(page) + 1);
    let found = false;
    doc.select(".pagination a").forEach(function(a) {
        if (String(a.html()).indexOf("chevron-right") >= 0) found = true;
    });
    return found ? String(parseInt(page) + 1) : null;
}

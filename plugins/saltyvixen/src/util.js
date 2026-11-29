var SITE = "https://www.saltyvixenstories.com";
var COOKIE = ""; // neu bi chan (Cloudflare), dan cookie vao day: "cf_clearance=...; ..."
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";

function getHtml(url) {
    var headers = {"User-Agent": UA, "Referer": SITE + "/"};
    if (COOKIE) headers["Cookie"] = COOKIE;
    var r = fetch(url, {headers: headers});
    if (!r.ok) return null;
    return r.html();
}

function abs(u) {
    if (!u) return "";
    if (u.indexOf("//") === 0) return "https:" + u;
    if (u.indexOf("http") === 0) return u;
    return SITE + (u.charAt(0) === "/" ? "" : "/") + u;
}

function parseList(doc) {
    var data = [];
    var seen = {};
    var arts = doc.select("article.elementor-post, article.post");
    arts.forEach(function (a) {
        var link = a.select("h1 a, h2 a, h3 a, .elementor-post__title a, a.elementor-post__thumbnail__link").first();
        if (!link) return;
        var href = abs(link.attr("href"));
        if (!href || seen[href]) return;
        seen[href] = 1;
        var name = a.select(".elementor-post__title").text();
        if (!name) name = link.text();
        var img = a.select("img").first();
        var cover = img ? abs(img.attr("src")) : "";
        data.push({
            name: String(name).replace(/\s+/g, " ").trim(),
            link: href,
            cover: cover,
            description: "",
            host: SITE
        });
    });
    return data;
}

function hasNext(doc, page) {
    var n = doc.select("link[rel=next]").first();
    if (n) return true;
    var a = doc.select("nav.elementor-pagination a.page-numbers");
    var more = false;
    a.forEach(function (x) {
        var m = /\/page\/(\d+)/.exec(x.attr("href") || "");
        if (m && parseInt(m[1], 10) > page) more = true;
    });
    return more;
}

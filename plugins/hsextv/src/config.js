var BASE_URL = "https://hsex.icu";
try { if (CONFIG_URL) BASE_URL = CONFIG_URL; } catch (e) {}
var UA_STR = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";

var SECTIONS = [
    { title: "Mới nhất", input: "list" },
    { title: "Hot (tháng)", input: "top_list?sort=hot" },
    { title: "Mới (tháng)", input: "top_list?sort=new" },
    { title: "Bảng tuần", input: "top7_list" },
    { title: "Trên 5 phút", input: "5min_list" },
    { title: "Trên 10 phút", input: "long_list" }
];

function headers() {
    return { "User-Agent": UA_STR, "Referer": BASE_URL + "/", "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8" };
}

function getDoc(url) {
    try {
        var res = fetch(url, { headers: headers() });
        return res.ok ? res.html() : null;
    } catch (e) { return null; }
}

function abs(u, base) {
    u = ((u || "") + "").trim();
    if (!u) return "";
    if (/^https?:/.test(u)) return u;
    if (u.indexOf("//") === 0) return "https:" + u;
    base = base || BASE_URL;
    return base + (u.charAt(0) === "/" ? "" : "/") + u;
}

// input dạng "list", "top_list?sort=hot", "user.htm?author=xxx", "search.htm?search=xxx"
// page là href của nút ▶ trang trước (rỗng = trang đầu)
function listUrl(input, page) {
    if (page) return abs(page);
    input = (input + "").replace(/^\//, "");
    var q = "", i = input.indexOf("?");
    if (i >= 0) { q = input.substring(i); input = input.substring(0, i); }
    if (/\.htm$/.test(input)) return BASE_URL + "/" + input + q;
    return BASE_URL + "/" + input + "-1.htm" + q;
}

function parseList(doc) {
    var out = [], seen = {};
    doc.select(".thumbnail").forEach(function (t) {
        var a = t.select("a[href^='video-']").first();
        if (!a) return;
        var link = abs(a.attr("href"));
        if (seen[link]) return;
        seen[link] = 1;
        var img = t.select(".image").first();
        var cover = "";
        if (img) {
            var m = (img.attr("style") || "").match(/url\(['"]?([^'")]+)/);
            if (m) cover = m[1];
        }
        var name = (img && img.attr("title")) || t.select("h5 a").text();
        var info = t.select(".info p").text().replace(/\s+/g, " ").trim();
        out.push({
            name: name,
            link: link,
            cover: cover,
            description: info,
            tag: t.select("var.duration").text().trim(),
            host: BASE_URL
        });
    });
    return out;
}

function nextPage(doc) {
    var next = "";
    doc.select(".pagination1 a.page-link").forEach(function (a) {
        if ((a.text() + "").indexOf("\u25b6") >= 0) next = a.attr("href");
    });
    return next;
}

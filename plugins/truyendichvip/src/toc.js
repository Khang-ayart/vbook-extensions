var SITE = "https://www.truyendichvip.live";
function abs(u) {
    u = (u || "").trim();
    if (!u || /^https?:/.test(u)) return u;
    return SITE + (u.charAt(0) == "/" ? u : "/" + u);
}
function getDoc(url) {
    let res = fetch(encodeURI(decodeURI(url)));
    return res.ok ? res.html() : null;
}
function parseList(root) {
    let data = [], seen = {};
    root.select("article.book-card").forEach(function (e) {
        let a = e.select("h3 a").first();
        if (!a) return;
        let link = abs(a.attr("href"));
        if (seen[link]) return;
        seen[link] = 1;
        data.push({
            name: a.text(),
            link: link,
            cover: abs(e.select("a.book-image img").attr("src")),
            description: e.select("p").text(),
            host: SITE
        });
    });
    return data;
}


function execute(url) {
    let doc = getDoc(url);
    if (!doc) return Response.error("Kh\u00f4ng t\u1ea3i \u0111\u01b0\u1ee3c m\u1ee5c l\u1ee5c.");
    let data = [];
    doc.select("#novel-chapter-list a").forEach(function (a) {
        let lock = a.select("i.fa-lock-alt").size() > 0 ? "[VIP] " : "";
        data.push({name: lock + a.select(".chapter-info").text(), url: abs(a.attr("href")), host: SITE});
    });
    return Response.success(data);
}

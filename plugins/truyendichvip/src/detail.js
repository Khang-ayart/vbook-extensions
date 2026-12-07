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
    if (!doc) return Response.error("Kh\u00f4ng t\u1ea3i \u0111\u01b0\u1ee3c trang truy\u1ec7n.");
    let genres = [];
    doc.select(".product-detail li a").forEach(function (a) {
        genres.push({title: a.text(), input: abs(a.attr("href")), script: "genre.js"});
    });
    let info = doc.select(".product-content p.new-price").text();
    return Response.success({
        name: doc.select("h2.product-title").text(),
        cover: abs(doc.select("meta[property=og:image]").attr("content")),
        author: doc.select(".product-content a[href*=tac-gia]").text(),
        description: doc.select("#description p.lead").html().replace(/\n/g, "<br>"),
        detail: info,
        ongoing: info.indexOf("Ho\u00e0n th\u00e0nh") < 0,
        genres: genres,
        host: SITE
    });
}

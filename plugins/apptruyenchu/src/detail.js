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
  try {
    let doc = getHtml(url);
    let name = doc.select("h1").first();
    let img = doc.select("img[src*=_next/image]").first();
    let desc = "";
    var rawHtml = "" + doc.html();
    var dm = rawHtml.match(/Gi\u1edbi thi\u1ec7u<\/h2><p[^>]*>([\s\S]*?)<\/p>/);
    if (dm) desc = dm[1].replace(/\n/g, "<br>");
    let genres = [], seen = {};
    doc.select("a[href*=?cate=]").forEach(function(a) {
        let h = a.attr("href");
        if (seen[h]) return; seen[h] = 1;
        genres.push({title: a.text().trim(), input: abs(h), script: "genre.js"});
    });
    var ongoing = true, author = "";
    var h = rawHtml;
    var st = h.match(/Tr\u1ea1ng th\u00e1i<\/dt><dd[^>]*>([^<]*)</);
    if (st && st[1].indexOf("Ho\u00e0n") >= 0) ongoing = false;
    var au = h.match(/T\u00e1c gi\u1ea3<\/dt><dd[^>]*>([^<]*)</);
    if (au && au[1].trim() != "\u2014") author = au[1].trim();
    return Response.success({
        name: name ? name.text() : "",
        cover: img ? realImg(img.attr("src")) : "",
        author: author,
        description: desc,
        detail: "",
        host: SITE,
        ongoing: ongoing,
        genres: genres
    });
  } catch (e) {
    return Response.error("detail loi: " + e);
  }
}

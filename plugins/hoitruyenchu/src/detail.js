load("util.js");
function execute(url) {
    url = normalize(url);
    let doc = getHtml(url);
    let h1 = doc.select("h1").first();
    if (!h1) return Response.error("Không đọc được trang truyện.");
    let html = String(doc.html());
    let author = html.match(/"author":\{"@type":"Person","name":"([^"\\]+)"/);
    let og = doc.select("meta[property=og:image]").first();
    let desc = [];
    let intro = doc.select("article").first();
    if (intro) intro.select("p").forEach(function (p) { desc.push(p.text()); });
    let genres = [];
    doc.select("section[aria-labelledby=book-faq] a[href^=/the-loai/]").forEach(function (a) {
        genres.push({title: a.text(), input: abs(a.attr("href")), script: "genre.js"});
    });
    return Response.success({
        name: h1.text(),
        cover: og ? abs(og.attr("content")) : "",
        author: author ? author[1] : "",
        description: desc.join("<br>"),
        detail: "",
        host: SITE,
        ongoing: html.indexOf("truyện vẫn đang được cập nhật") >= 0,
        genres: genres
    });
}

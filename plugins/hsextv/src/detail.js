load("config.js");
function execute(url) {
    var base = (url.match(/^https?:\/\/[^\/]+/) || [BASE_URL])[0];
    var doc = getDoc(url);
    if (!doc) return Response.error("Không tải được trang video.");
    var cover = doc.select("video[poster]").attr("poster") || doc.select("meta[property=og:image]").attr("content");
    var author = doc.select(".panel-body a[href^='user.htm']").first();
    var genres = [];
    if (author) genres.push({ title: author.text().trim(), input: author.attr("href"), script: "list.js" });
    var info = [];
    doc.select(".panel-body > div").forEach(function (d) {
        var t = d.text().replace(/\s+/g, " ").trim();
        if (/^(时长|观看|日期)/.test(t)) info.push(t);
    });
    return Response.success({
        name: doc.select("h3.panel-title").text().trim(),
        cover: abs(cover, base),
        author: author ? author.text().trim() : "",
        description: doc.select("meta[name=description]").attr("content"),
        detail: info.join("<br>"),
        url: url,
        type: "video",
        format: "series",
        ongoing: false,
        genres: genres,
        host: base
    });
}

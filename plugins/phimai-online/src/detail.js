load("config.js");
function execute(url) {
    var id = idFromUrl(url);
    if (!id) return Response.error("Link phim không hợp lệ: " + url);
    var f = apiGet("/api/films/" + encodeURIComponent(id));
    if (!f || !f.id) f = {id: id, title: "Phim AI (" + id + ")"};

    var lines = [];
    if (f.channel) lines.push("Kênh: " + f.channel);
    if (f.dur) lines.push("Thời lượng: " + f.dur);
    var v = fmtViews(f.views);
    if (v) lines.push("Lượt xem: " + v);
    if (f.tool) lines.push("Công cụ AI: " + f.tool);
    if (f.cat && CAT_LABEL[f.cat]) lines.push("Thể loại: " + CAT_LABEL[f.cat]);

    var genres = [];
    if (f.cat && CAT_LABEL[f.cat]) {
        genres.push({title: CAT_LABEL[f.cat], input: "cat=" + f.cat + "&sort=new", script: "list.js"});
    }
    var tags = f.tags || [];
    for (var i = 0; i < tags.length && i < 8; i++) {
        genres.push({title: String(tags[i]), input: String(tags[i]), script: "search.js"});
    }

    return Response.success({
        name: f.title,
        cover: thumb(id),
        author: f.channel || "YouTube",
        description: f.blurbLong || f.blurb || "Phim AI trên YouTube.",
        detail: lines.join("<br>"),
        url: filmUrl(id),
        type: "video",
        format: "series",
        ongoing: false,
        genres: genres
    });
}

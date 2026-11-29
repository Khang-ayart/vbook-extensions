load("util.js");
function execute(url) {
    let doc = getHtml(url);

    let title = doc.select(".post-title h1").text().trim() || doc.select("h1").first().text().trim();
    let img = doc.select(".summary_image img").first();
    let cover = img.attr("data-src") || img.attr("src");

    let author = doc.select(".author-content a").map(function(el) {
        return el.text().trim();
    }).join(", ");

    // Danh mục + thẻ thể loại
    let genres = [];
    doc.select(".genres-content a, .tags-content a").forEach(function(el) {
        genres.push({title: el.text().trim(), input: el.attr("href"), script: "genre.js"});
    });

    // Tình trạng: duyệt từng mục để không lấy nhầm mục "Năm"
    let status = "";
    doc.select(".post-status .post-content_item").forEach(function(el) {
        if (el.select(".summary-heading").text().indexOf("Tình trạng") !== -1) {
            status = el.select(".summary-content").text().trim().toLowerCase();
        }
    });
    let ongoing = status.indexOf("ongoing") !== -1 || status.indexOf("đang") !== -1;

    let description = doc.select(".summary__content").html();

    return Response.success({
        name: title,
        author: author || "Không rõ",
        cover: cover,
        description: description,
        detail: "Tình trạng: " + (status || "không rõ"),
        host: SITE,
        ongoing: ongoing,
        genres: genres
    });
}

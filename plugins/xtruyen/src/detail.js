load("util.js");
function execute(url) {
    let doc = getHtml(url);
    let name = doc.select(".post-title h1, h1").first();
    let img = doc.select(".summary_image img").first();
    let author = doc.select(".author-content a").first();
    let desc = doc.select(".summary__content, .description-summary").first();
    let genres = [];
    doc.select(".genres-content a").forEach(a => {
        genres.push({title: a.text(), input: abs(a.attr("href")) + "?m_orderby=views", script: "genre.js"});
    });
    let ongoing = true;
    doc.select(".post-content_item").forEach(i => {
        let h = i.select(".summary-heading").text();
        if (h.indexOf("Tình trạng") >= 0 || h.indexOf("Trạng thái") >= 0) {
            let s = i.select(".summary-content").text();
            if (s.indexOf("Hoàn") >= 0 || s.indexOf("Full") >= 0) ongoing = false;
        }
    });
    return Response.success({
        name: name ? name.text() : "",
        cover: img ? abs(img.attr("data-src") || img.attr("src")) : "",
        author: author ? author.text() : "",
        description: desc ? desc.html() : "",
        detail: "",
        host: SITE,
        ongoing: ongoing,
        genres: genres
    });
}

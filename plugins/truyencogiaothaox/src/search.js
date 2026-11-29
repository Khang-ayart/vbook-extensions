load("util.js");
function execute(query, page) {
    page = page || "1";
    let url = SITE + "/?s=" + encodeURIComponent(query) + "&post_type=wp-manga&paged=" + page;
    let doc = getHtml(url);

    let items = doc.select(".c-tabs-item__content, .page-item-detail").map(function(el) {
        let a = el.select("h3 a, .post-title h3 a, .post-title a");
        let img = el.select("img");
        let desc = el.select(".post-summary p, .mg_excerpt, .summary");
        let latestChapter = el.select(".list-chapter .chapter-item:eq(0) a, .latest-chapter a").text().trim();

        return {
            name: a.text().trim(),
            link: a.attr("href"),
            cover: img.attr("data-src") || img.attr("src"),
            description: latestChapter || desc.text().trim()
        };
    }).filter(function(i){ return i.name && i.link; });
    let hasNext = !doc.select(".nextpostslink, .next.page-numbers, .pagination .next, .nav-next").isEmpty();
    let nextPage = hasNext ? (parseInt(page) + 1).toString() : "";

    return Response.success(items, nextPage);
}

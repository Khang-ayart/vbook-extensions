load("util.js");
function execute(url, page) {
    page = page || "1";

    // Chuẩn hóa link thể loại: bỏ phân trang cũ, thêm trang mới
    let base = url.replace(/\/page\/\d+\/?$/, "").replace(/\/$/, "");
    if (base.indexOf("http") !== 0) base = SITE + base;
    let pageUrl;
    if (url.indexOf("?") !== -1) {
        pageUrl = url + (page === "1" ? "" : "&paged=" + page);
    } else {
        pageUrl = page === "1" ? base + "/" : base + "/page/" + page + "/";
    }

    let doc = getHtml(pageUrl);

    let items = doc.select(".page-item-detail, .c-tabs-item__content").map(function(el) {
        let a = el.select("h3 a, .post-title h3 a, .post-title a");
        let img = el.select("img");
        let latestChapter = el.select(".list-chapter .chapter-item:eq(0) a, .latest-chapter a").text().trim();

        return {
            name: a.text().trim(),
            link: a.attr("href"),
            cover: img.attr("data-src") || img.attr("src"),
            description: latestChapter
        };
    }).filter(function(i){ return i.name && i.link; });
    let hasNext = !doc.select(".nextpostslink, .next.page-numbers, .pagination .next, .nav-next").isEmpty();
    let nextPage = hasNext ? (parseInt(page) + 1).toString() : "";

    return Response.success(items, nextPage);
}

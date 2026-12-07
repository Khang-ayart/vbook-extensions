load("util.js");
function execute(key, page) {
    if (!page) page = "1";
    let doc = getHtml(SITE + "/?s=" + encodeURIComponent(key) + "&post_type=wp-manga&paged=" + page);
    let data = parseList(doc);
    return Response.success(data, nextPage(doc, page));
}

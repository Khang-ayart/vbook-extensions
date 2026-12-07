load('config.js');

function execute(url) {
    var q = parseQuery(url);
    var base = q.r || BASE_URL;
    var items = itemsFromHtml(getText(base + "/en/"));
    var list = booksFromItems(items, base).filter(function (b) { return parseQuery(b.link).u !== q.u; });
    return Response.success(list);
}

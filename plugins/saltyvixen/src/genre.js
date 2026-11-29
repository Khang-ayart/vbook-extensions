load("util.js");
function execute(url, page) {
    page = parseInt(page || "1", 10);
    var base = url.replace(/\/page\/\d+\/?$/, "").replace(/\/?$/, "/");
    var u = page > 1 ? base + "page/" + page + "/" : base;
    var doc = getHtml(u);
    if (!doc) return Response.success([], null);
    var data = parseList(doc);
    return Response.success(data, hasNext(doc, page) ? String(page + 1) : null);
}

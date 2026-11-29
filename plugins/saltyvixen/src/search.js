load("util.js");
function execute(key, page) {
    page = parseInt(page || "1", 10);
    var u = page > 1 ? SITE + "/page/" + page + "/?s=" + encodeURIComponent(key) : SITE + "/?s=" + encodeURIComponent(key);
    var doc = getHtml(u);
    if (!doc) return Response.success([], null);
    var data = parseList(doc);
    return Response.success(data, data.length > 0 && hasNext(doc, page) ? String(page + 1) : null);
}

load("config.js");
function execute(key, page) {
    key = (key + "").trim();
    if (!key && !page) return Response.success([], "");
    var url = page ? abs(page) : BASE_URL + "/search.htm?search=" + encodeURIComponent(key) + "&sort=new";
    var doc = getDoc(url);
    if (!doc) return Response.error("Không tìm kiếm được.");
    return Response.success(parseList(doc), nextPage(doc));
}

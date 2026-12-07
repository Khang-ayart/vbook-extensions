load("config.js");
function execute(key, page) {
    var q = String(key || "").trim();
    if (!q) return Response.success([], "");
    var p = page ? parseInt(page, 10) : 1;
    if (!p || p < 1) p = 1;
    var j = apiGet("/api/films/search?q=" + encodeURIComponent(q) + "&limit=" + LIMIT + "&page=" + p);
    if (!j) return Response.error("Không tìm kiếm được (API lỗi hoặc không truy cập được).");
    var list = j.items || [];
    var more = j.total ? (p * LIMIT < j.total) : (list.length >= LIMIT);
    return Response.success(toItems(list), more ? String(p + 1) : "");
}

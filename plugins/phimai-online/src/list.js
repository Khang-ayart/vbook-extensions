load("config.js");
// input: chuỗi query của API, ví dụ "cat=fantasy&sort=new"; page: số trang (rỗng = 1)
function execute(input, page) {
    var p = page ? parseInt(page, 10) : 1;
    if (!p || p < 1) p = 1;
    var j = apiGet("/api/films?" + input + "&limit=" + LIMIT + "&page=" + p);
    if (!j) return Response.error("Không tải được danh sách phim (API lỗi hoặc không truy cập được).");
    var list = j.items || [];
    var items = toItems(list);
    var more = j.total ? (p * LIMIT < j.total) : (list.length >= LIMIT);
    return Response.success(items, more ? String(p + 1) : "");
}

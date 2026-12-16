load("config.js");
function execute(input, page) {
    var doc = getDoc(listUrl(input, page));
    if (!doc) return Response.error("Không tải được danh sách (kiểm tra địa chỉ trang trong config).");
    return Response.success(parseList(doc), nextPage(doc));
}

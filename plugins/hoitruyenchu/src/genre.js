load("util.js");
function execute(input, page) {
    let n = parseInt(page || "1", 10);
    let doc = getHtml(n > 1 ? input + "?page=" + n : input);
    let data = parseList(doc);
    if (data.length == 0) return Response.error("Không có dữ liệu.");
    return Response.success(data, hasPage(doc, n + 1) ? String(n + 1) : null);
}

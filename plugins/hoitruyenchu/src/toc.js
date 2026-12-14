load("util.js");
function execute(url) {
    let doc = getHtml(url);
    let list = [];
    // Chỉ lấy trong khối "Danh Sách Chương", bỏ khối "Chương Mới"
    doc.select("section:has(input[aria-label='Tìm chương']) a[href*='/chuong-']").forEach(function (a) {
        let span = a.select("span").first();
        let locked = !!a.select("[aria-label='Chương dành cho hội viên']").first();
        list.push({name: (locked ? "🔒 " : "") + (span ? span.text() : a.text()), url: abs(a.attr("href")), host: SITE});
    });
    if (list.length == 0) return Response.error("Không lấy được mục lục.");
    return Response.success(list);
}

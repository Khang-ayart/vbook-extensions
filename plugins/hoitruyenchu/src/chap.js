load("util.js");
function execute(url) {
    let doc = getHtml(url);
    if (String(doc.html()).indexOf('"isAccessibleForFree":false') >= 0) {
        return Response.error("Chương dành cho hội viên, hãy đọc trên trang hoặc app của hoitruyenchu.");
    }
    let lines = [];
    doc.select("p[data-line]").forEach(function (p) {
        // Dòng đầu lặp lại tên chương
        if (p.attr("data-line") == "0" && /^Chương \d+/.test(p.text())) return;
        lines.push(p.text());
    });
    if (lines.length == 0) return Response.error("Không đọc được nội dung chương.");
    return Response.success(lines.join("<br><br>"));
}

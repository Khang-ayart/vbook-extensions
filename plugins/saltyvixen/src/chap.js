load("util.js");
function execute(url) {
    var doc = getHtml(url);
    if (!doc) return Response.error("Khong tai duoc chuong");
    var out = [];
    doc.select(".entry-content p[dir=auto]").forEach(function (p) {
        var t = String(p.text()).replace(/\s+/g, " ").trim();
        if (t) out.push("<p>" + p.html() + "</p>");
    });
    if (out.length === 0) {
        // du phong: moi <p> trong entry-content, bo phan giao dien
        doc.select(".entry-content p").forEach(function (p) {
            var t = String(p.text()).replace(/\s+/g, " ").trim();
            if (t.length > 60) out.push("<p>" + p.html() + "</p>");
        });
    }
    if (out.length === 0) return Response.error("Khong thay noi dung (co the can cookie)");
    return Response.success(out.join(""));
}

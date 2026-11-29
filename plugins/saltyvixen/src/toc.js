load("util.js");
// Moi truyen la mot bai viet duy nhat => 1 chuong
function execute(url) {
    var doc = getHtml(url);
    var name = "Nội dung";
    if (doc) {
        var h1 = doc.select("h1.entry-title").first();
        if (h1) name = h1.text();
    }
    return Response.success([{name: String(name).trim(), url: url, host: SITE}]);
}

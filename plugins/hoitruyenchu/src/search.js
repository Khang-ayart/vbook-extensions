load("util.js");
function execute(key, page) {
    let n = parseInt(page || "1", 10);
    let url = SITE + "/tim-kiem?search=" + encodeURIComponent(key) + (n > 1 ? "&page=" + n : "");
    // Ưu tiên trình duyệt: bản HTML tải thẳng có thể là danh sách mặc định, chưa lọc theo từ khóa
    let doc = null;
    try {
        let br = Engine.newBrowser();
        doc = br.launch(url, 10000);
        br.close();
    } catch (e) {}
    if (!doc) doc = getHtml(url);
    let data = parseList(doc);
    return Response.success(data, hasPage(doc, n + 1) ? String(n + 1) : null);
}

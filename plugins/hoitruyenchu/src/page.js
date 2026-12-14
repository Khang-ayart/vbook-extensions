load("util.js");
// Mục lục chia trang: trả về link từng trang cho toc.js
function execute(url) {
    url = normalize(url);
    let doc = getHtml(url);
    let last = 1;
    doc.select("a[href*='?page=']").forEach(function (a) {
        let m = String(a.attr("href")).match(/\?page=(\d+)/);
        if (m) last = Math.max(last, parseInt(m[1], 10));
    });
    let pages = [];
    for (let i = 1; i <= last; i++) pages.push(url + "?page=" + i);
    return Response.success(pages);
}

load("util.js");
function clean(doc) {
    let el = doc.select("#chapter-reading-content").first() || doc.select(".reading-content .text-left").first();
    if (!el) return "";
    el.select("script, style, iframe, ins, .aam-ad-container, input").remove();
    return el.html().replace(/<p>\s*(&nbsp;)?\s*<\/p>/g, "");
}
function execute(url) {
    let doc = getHtml(url);
    let html = clean(doc);
    let el = doc.select("#chapter-reading-content").first();
    let preview = el && el.attr("data-seo-preview") == "1";
    if (!html || preview) {
        try {
            let b = Engine.newBrowser();
            let d = b.launch(url, 10000);
            b.close();
            if (d) { let h2 = clean(d); if (h2 && h2.length > (html ? html.length : 0)) { html = h2; let e2 = d.select("#chapter-reading-content").first(); preview = !!e2 && e2.attr("data-seo-preview") == "1"; } }
        } catch (e) {}
    }
    if (!html) return Response.error("Không đọc được nội dung chương.");
    if (preview) html = "<p>[Chỉ tải được đoạn xem trước, hãy mở Trang nguồn rồi tải lại chương]</p>" + html;
    return Response.success(html);
}

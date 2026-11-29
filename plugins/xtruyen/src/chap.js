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
            if (d) { let h2 = clean(d); if (h2 && h2.length > (html ? html.length : 0)) html = h2; }
        } catch (e) {}
    }
    if (!html) return Response.error("Không đọc được nội dung chương.");
    return Response.success(html);
}

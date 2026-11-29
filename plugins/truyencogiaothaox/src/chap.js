load("util.js");
function execute(url) {
    let doc = getHtml(url);

    // Bỏ phần không phải nội dung
    doc.select("script, style, iframe, #text-chapter-toolbar, input, .ads, .adsbygoogle").forEach(function(el) {
        el.remove();
    });

    let box = doc.select(".reading-content .text-left").first();
    let content = box ? box.html() : "";

    // Dự phòng nếu theme đổi cấu trúc
    if (!content || content.trim() === "") content = doc.select(".reading-content").html();
    if (!content || content.trim() === "") content = doc.select(".entry-content_wrap, .entry-content").html();

    if (!content || content.trim() === "") {
        return Response.error("Không lấy được nội dung chương.");
    }

    content = content
        .replace(/<p>(\s|&nbsp;| )*<\/p>/gi, "")   // bỏ đoạn trống
        .replace(/&nbsp;/g, " ")
        .trim();

    return Response.success(content);
}

load("util.js");
function execute(url) {
    try {
        var doc = getHtml(url);
        if (!doc) return Response.error("Khong tai duoc trang");
        var h1 = doc.select("h1.entry-title").first();
        var name = h1 ? h1.text() : doc.select("title").text();
        var og = doc.select("meta[property=og:image]").first();
        var desc = doc.select("meta[property=og:description]").first();
        return Response.success({
            name: String(name).trim(),
            cover: og ? abs(og.attr("content")) : "",
            author: "Salty Vixen",
            description: desc ? desc.attr("content") : "",
            detail: "Nguồn: saltyvixenstories.com",
            ongoing: false,
            host: SITE
        });
    } catch (e) {
        return Response.error("detail loi: " + e);
    }
}

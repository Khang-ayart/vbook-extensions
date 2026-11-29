load("util.js");
load("names.js");
load("titles.js");
load("terms.js");
load("dich.js");
function execute(url) {
    var id = bookId(url);
    var doc = getDoc(SITE + "/book/" + id + ".htm");
    if (!doc) return Response.error("Khong tai duoc trang truyen");
    var h1 = doc.select("h1").first();
    var name = h1 ? String(h1.text()).trim() : "";
    var og = doc.select("meta[property=og:image]").first();
    var cover = og ? abs(og.attr("content")) : "";
    var d = doc.select("meta[property=og:description]").first();
    var desc = d ? String(d.attr("content")) : "";
    var out = dichLines([name, desc].filter(function (x) { return x; }));
    return Response.success({
        name: out[0] || name,
        cover: cover,
        author: "",
        description: out[1] || "",
        detail: "Nguon: 69shuba.com",
        ongoing: true,
        host: SITE
    });
}

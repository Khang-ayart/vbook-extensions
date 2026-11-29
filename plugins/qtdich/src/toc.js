load("util.js");
load("names.js");
load("titles.js");
load("terms.js");
load("dich.js");
function execute(url) {
    var id = bookId(url);
    if (!id) return Response.error("Khong nhan ra id truyen");
    var doc = getDoc(SITE + "/book/" + id + "/");
    if (!doc) return Response.error("Khong tai duoc muc luc");
    var re = new RegExp("/txt/" + id + "/(\\d+)");
    var seen = {}, items = [];
    doc.select("a[href]").forEach(function (a) {
        var href = abs(a.attr("href"));
        var m = re.exec(href);
        if (!m || seen[m[1]]) return;
        var name = String(a.text()).trim();
        if (!name) return;
        seen[m[1]] = 1;
        items.push({zh: name, url: href});
    });
    if (!items.length) return Response.error("Khong thay chuong nao");
    var names = dichLines(items.map(function (x) { return x.zh; }));
    return Response.success(items.map(function (x, i) {
        return {name: (names.length === items.length ? names[i] : x.zh), url: x.url, host: SITE};
    }));
}

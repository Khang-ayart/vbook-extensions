load("util.js");
load("names.js");
load("titles.js");
load("terms.js");
load("dich.js");
function execute(url, page) {
    var r = fetch(url, {headers: {"User-Agent": UA, "Referer": SITE + "/"}});
    if (!r.ok) return Response.error("Khong tai duoc: " + url);
    var doc = r.html("gbk");
    var seen = {}, items = [];
    doc.select("a[href]").forEach(function (a) {
        var m = /\/book\/(\d+)\.htm/.exec(a.attr("href") || "");
        var name = String(a.text()).trim();
        if (!m || seen[m[1]] || !hasCJK(name)) return;
        seen[m[1]] = 1;
        items.push({zh: name, id: m[1]});
    });
    if (!items.length) return Response.error("Khong tim thay truyen nao");
    var vi = null;
    try { vi = dichLines(items.map(function (x) { return x.zh; })); } catch (e) { vi = null; }
    return Response.success(items.map(function (x, i) {
        var n = (vi && vi.length === items.length && vi[i]) ? vi[i] : x.zh;
        return {name: n, link: SITE + "/book/" + x.id + ".htm", cover: "", description: "", host: SITE};
    }), null);
}

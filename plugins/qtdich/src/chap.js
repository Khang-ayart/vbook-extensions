load("util.js");
load("names.js");
load("titles.js");
load("terms.js");
load("dich.js");
function execute(url) {
    var doc = getDoc(url);
    if (!doc) return Response.error("Khong tai duoc chuong");
    var box = doc.select("div.txtnav").first();
    if (!box) return Response.error("Khong thay noi dung (txtnav)");
    var html = box.html();
    html = html.replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<div class="contentadv">[\s\S]*?<\/div>/gi, "")
        .replace(/<h1[\s\S]*?<\/h1>/gi, "")
        .replace(/<div class="txtinfo[\s\S]*?<\/div>/gi, "")
        .replace(/<div id="txtright">[\s\S]*?<\/div>/gi, "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&emsp;|&nbsp;| |　/g, "")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"");
    var lines = html.split("\n").map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 0; });
    if (lines.length && /^第.{1,12}[章节回]/.test(lines[0]) && lines[0].length < 60) lines.shift();
    if (!lines.length || !hasCJK(lines.join(""))) return Response.error("Giai ma GBK that bai hoac chuong trong");
    var vi = dichLines(lines);
    return Response.success(vi.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join(""));
}

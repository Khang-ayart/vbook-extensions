load("util.js");
function parse(doc) {
    let list = [];
    doc.select("li.wp-manga-chapter a, .wp-manga-chapter a").forEach(a => {
        let h = a.attr("href");
        if (h && h.indexOf("/chuong") >= 0) list.push({name: a.text(), url: abs(h)});
    });
    return list;
}
function execute(url) {
    if (url.charAt(url.length - 1) != "/") url += "/";
    let list = [];
    let doc = null;
    // 1. AJAX trước
    try {
        let r = fetch(url + "ajax/chapters/", {method: "POST", headers: {"User-Agent": UA, "Referer": url, "X-Requested-With": "XMLHttpRequest"}});
        if (r.ok) list = parse(r.html());
    } catch (e) {}
    // 2. HTML (và admin-ajax bằng id truyện) nếu AJAX rỗng
    if (list.length == 0) {
        doc = getHtml(url);
        list = parse(doc);
        if (list.length == 0) {
            let h = doc.select("#manga-chapters-holder").first();
            let id = h ? h.attr("data-id") : "";
            if (id) {
                let r = fetch(SITE + "/wp-admin/admin-ajax.php", {method: "POST",
                    headers: {"User-Agent": UA, "Referer": url, "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded"},
                    body: "action=manga_get_chapters&manga=" + id});
                if (r.ok) list = parse(r.html());
            }
        }
    }
    if (list.length == 0) return Response.error("Không lấy được danh sách chương. Hãy gửi HTML trang truyện để chỉnh lại.");
    let seen = {}, out = [];
    list.forEach(c => { if (!seen[c.url]) { seen[c.url] = 1; out.push(c); } });
    let n = function (c) { let m = c.url.match(/chuong-(\d+)/); return m ? parseInt(m[1]) : 0; };
    if (out.length > 1 && n(out[0]) > n(out[out.length - 1])) out.reverse();
    return Response.success(out);
}

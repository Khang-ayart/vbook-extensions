load("util.js");
var API = SITE + "/api/api-chapters.php";
var AUTH = "abC0000011111"; // mã cố định trang web gửi kèm, không phải thông tin đăng nhập
var STEP = 200; // API trả tối đa 200 chương mỗi lần

function fetchRange(id, from, referer) {
    let opt = {method: "POST",
        headers: {"User-Agent": UA, "Referer": referer, "X-Requested-With": "XMLHttpRequest",
            "x-custom-auth": AUTH, "Content-Type": "application/x-www-form-urlencoded"},
        body: "manga_id=" + id + "&from=" + from + "&to=" + (from + STEP - 1) + "&vol="};
    let r = fetch(API, opt);
    if (!r.ok) { sleep(2000); r = fetch(API, opt); } // thử lại khi bị giới hạn tốc độ
    if (!r.ok) throw new Error("API lỗi HTTP " + r.status);
    let data = JSON.parse(String(r.text()));
    if (!Array.isArray(data)) throw new Error("API trả sai định dạng");
    return data;
}
function decode(s) {
    return String(s).replace(/&nbsp;/g, " ")
        .replace(/&#(\d+);/g, function (m, c) { return String.fromCharCode(parseInt(c, 10)); })
        .replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
        .replace(/\s+/g, " ").trim();
}
function key(u) {
    let v = u.match(/quyen-(\d+)/), c = u.match(/chuong-(\d+)/);
    return [v ? parseInt(v[1], 10) : 0, c ? parseInt(c[1], 10) : 1000000000];
}
function execute(url) {
    url = url.split("#")[0].split("?")[0];
    if (url.charAt(url.length - 1) != "/") url += "/";
    try {
        let holder = getHtml(url).select("#manga-chapters-holder").first();
        let id = holder ? String(holder.attr("data-id")) : "";
        if (!id) return Response.error("Không tìm thấy mã truyện. Hãy mở Trang nguồn để kiểm tra.");

        let out = [], seen = {};
        for (let page = 0; page < 100; page++) {
            if (page > 0) sleep(400);
            let items = fetchRange(id, page * STEP + 1, url);
            let added = 0;
            for (let i = 0; i < items.length; i++) {
                if (!items[i] || !items[i].s) continue;
                let link = url + String(items[i].s).replace(/^\/+|\/+$/g, "") + "/";
                if (seen[link]) continue;
                seen[link] = 1;
                out.push({name: decode(items[i].n || items[i].s), url: link, host: SITE});
                added++;
            }
            if (added == 0) break;
        }
        if (out.length == 0) return Response.error("Truyện chưa có chương nào.");
        out.sort(function (a, b) {
            let x = key(a.url), y = key(b.url);
            return (x[0] - y[0]) || (x[1] - y[1]);
        });
        return Response.success(out);
    } catch (e) {
        return Response.error("Không lấy được mục lục: " + e);
    }
}

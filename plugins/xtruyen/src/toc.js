load("util.js");
var API = SITE + "/api/api-chapters.php";
var AUTH = "abC0000011111"; // mã cố định trang web gửi kèm, không phải thông tin đăng nhập
var STEP = 200; // API trả tối đa 200 chương mỗi lần

function pause(ms) { try { sleep(ms); } catch (e) {} }
function fetchRange(id, from, referer) {
    var opt = {method: "POST",
        headers: {"User-Agent": UA, "Referer": referer, "X-Requested-With": "XMLHttpRequest",
            "x-custom-auth": AUTH, "Content-Type": "application/x-www-form-urlencoded"},
        body: "manga_id=" + id + "&from=" + from + "&to=" + (from + STEP - 1) + "&vol="};
    var r = fetch(API, opt);
    if (!r.ok) { pause(2000); r = fetch(API, opt); } // thử lại khi bị giới hạn tốc độ
    if (!r.ok) throw "API HTTP " + r.status;
    var text = String(r.text());
    var data = null;
    try { data = JSON.parse(text); } catch (e) {}
    if (!data || typeof data.length != "number" || typeof data == "string") throw "API trả: " + text.substring(0, 80);
    return data;
}
function decode(s) {
    return String(s).replace(/&nbsp;/g, " ")
        .replace(/&#(\d+);/g, function (m, c) { return String.fromCharCode(parseInt(c, 10)); })
        .replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
        .replace(/\s+/g, " ");
}
function key(u) {
    var v = u.match(/quyen-(\d+)/), c = u.match(/chuong-(\d+)/);
    return [v ? parseInt(v[1], 10) : 0, c ? parseInt(c[1], 10) : 1000000000];
}
function fromApi(id, url) {
    var out = [], seen = {};
    for (var page = 0; page < 100; page++) {
        if (page > 0) pause(400);
        var items = fetchRange(id, page * STEP + 1, url);
        var added = 0;
        for (var i = 0; i < items.length; i++) {
            if (!items[i] || !items[i].s) continue;
            var link = url + String(items[i].s).replace(/^\/+|\/+$/g, "") + "/";
            if (seen[link]) continue;
            seen[link] = 1;
            out.push({name: decode(items[i].n || items[i].s), url: link, host: SITE});
            added++;
        }
        if (added == 0) break;
    }
    out.sort(function (a, b) {
        var x = key(a.url), y = key(b.url);
        return (x[0] - y[0]) || (x[1] - y[1]);
    });
    return out;
}
// Dự phòng: lấy số chương mới nhất trên trang truyện rồi tự tạo link chuong-1..N
function fromLatest(html, url) {
    var path = url.replace(/^https?:\/\/[^\/]+/, "");
    var parts = html.split(path + "chuong-");
    var max = 0;
    for (var i = 1; i < parts.length; i++) {
        var m = parts[i].match(/^(\d+)\/?["']/);
        if (m && parseInt(m[1], 10) > max) max = parseInt(m[1], 10);
    }
    var out = [];
    for (var n = 1; n <= max; n++) out.push({name: "Chương " + n, url: url + "chuong-" + n + "/", host: SITE});
    return out;
}
// Mã truyện xuất hiện ở nhiều chỗ trên trang, thử lần lượt
function findId(html) {
    var patterns = [
        /id=["']manga-chapters-holder["'][^>]*data-id=["'](\d+)/,
        /data-id=["'](\d+)["'][^>]*id=["']manga-chapters-holder["']/,
        /manga_id["']?\s*[:=]\s*["']?(\d+)/,
        /class=["']rating-post-id["'][^>]*value=["'](\d+)/,
        /data-action=["']bookmark["'][^>]*data-post=["'](\d+)/,
        /\bpostid-(\d+)/,
        /id=["']manga-item-(\d+)["'][^>]*class=["'][^"']*summary/,
        /[?&]p=(\d+)["'][^>]*rel=["']shortlink/,
        /comment_post_ID["'][^>]*value=["'](\d+)/
    ];
    for (var i = 0; i < patterns.length; i++) {
        var m = html.match(patterns[i]);
        if (m) return m;
    }
    return null;
}
function browserHtml(url) {
    try {
        var b = Engine.newBrowser();
        var d = b.launch(url, 10000);
        b.close();
        return d ? String(d.html()) : "";
    } catch (e) { return ""; }
}
function execute(url) {
    url = String(url).split("#")[0].split("?")[0];
    if (url.charAt(url.length - 1) != "/") url += "/";
    var step = "tải trang truyện", html = "", note = "";
    try {
        var doc = getHtml(url);
        html = String(doc.html());
        step = "tìm mã truyện";
        var m = findId(html);
        if (!m) {
            var h2 = browserHtml(url);
            if (findId(h2)) { html = h2; m = findId(h2); }
        }
        if (!m) {
            throw "không thấy mã (" + html.length + " ký tự, khung chương: " + (html.indexOf("manga-chapters-holder") >= 0 ? "có" : "không")
                + ", data-id: " + (html.indexOf("data-id") >= 0 ? "có" : "không") + ")";
        }
        step = "gọi API chương";
        var list = fromApi(m[1], url);
        if (list.length > 0) return Response.success(list);
        note = "API trả rỗng";
    } catch (e) {
        note = step + ": " + e;
    }
    var backup = fromLatest(html, url);
    if (backup.length == 0) backup = [{name: "", url: url, host: SITE}];
    // vBook không hiện nội dung Response.error nên ghi lý do vào tên mục đầu
    backup[0].name = (backup[0].name + " [LỖI " + note + "]").trim();
    return Response.success(backup);
}

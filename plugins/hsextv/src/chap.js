load("config.js");
// Lấy link HLS ngay lúc phát (link có token + thời hạn nên không cache ở danh sách)
function execute(url) {
    var base = (url.match(/^https?:\/\/[^\/]+/) || [BASE_URL])[0];
    var res = fetch(url, { headers: headers() });
    if (!res.ok) return Response.error("Không tải được trang video (" + res.status + ").");
    var doc = res.html();
    var src = doc.select("video source").attr("src") || doc.select("video").attr("src");
    if (!src) {
        var m = ("" + doc.html()).match(/https?:[^"'\s<>]+?\.m3u8[^"'\s<>]*/);
        if (m) src = m[0].replace(/\\\//g, "/").replace(/&amp;/g, "&");
    }
    if (!src) return Response.error("Không tìm thấy link phát (trang có thể nạp bằng JavaScript).");
    return Response.success([{ title: "HLS", data: abs(src, base) + "@@@" + base }]);
}

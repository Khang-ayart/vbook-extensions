load('config.js');

function execute(data) {
    data = (data || "") + "";
    var parts = data.split("@@@");
    var url = parts[0];
    var site = parts[1] || "";
    var variant = parts[2] || "";
    if (url.indexOf("http") !== 0) return Response.error("Link video không hợp lệ");
    var origin = url.replace(/^(https?:\/\/[^\/]+).*$/, "$1");
    var headers = { "User-Agent": UA_STR, "Accept": "*/*" };
    // twimg / Instagram CDN: khong gui Referer cua site la (Instagram CDN tu choi); CDN khac giu Referer site
    var noRef = /twimg\.com|cdninstagram\.com|fbcdn\.net|instagram\.com/.test(origin);
    if (site && !noRef) { headers["Referer"] = site + "/"; headers["Origin"] = site; }
    var type = /\.m3u8/i.test(url) ? "auto" : "native";
    if (variant === "B") { headers["Referer"] = "https://www.instagram.com/"; headers["Origin"] = "https://www.instagram.com"; }
    if (variant === "C") { headers = { "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36", "Accept": "*/*", "Range": "bytes=0-" }; }
    if (variant === "D") { headers = {}; type = "auto"; }
    return Response.success({
        data: url,
        type: type,
        host: origin,
        headers: headers,
        timeSkip: []
    });
}

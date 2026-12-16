load("config.js");
function execute(data) {
    var p = (data + "").split("@@@");
    var url = p[0], site = p[1] || BASE_URL;
    if (url.indexOf("http") !== 0) return Response.error("Link video không hợp lệ");
    return Response.success({
        data: url,
        type: /\.m3u8/i.test(url) ? "auto" : "native",
        host: url.replace(/^(https?:\/\/[^\/]+).*$/, "$1"),
        headers: { "User-Agent": UA_STR, "Referer": site + "/", "Origin": site, "Accept": "*/*" },
        timeSkip: []
    });
}

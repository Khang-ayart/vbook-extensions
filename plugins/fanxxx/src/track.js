load('config.js');

function execute(data) {
    data = String(data || "").trim();
    if (!data) return Response.error("Khong co du lieu phat");
    let p;
    try {
        p = JSON.parse(data);
    } catch (e) {
        return Response.error("Du lieu track khong hop le");
    }
    if (!p.url) return Response.error("Thieu link video");

    let origin = String(p.embed || BASE_URL).replace(/^(https?:\/\/[^\/]+).*$/, "$1");
    return Response.success({
        type: /\.m3u8/i.test(p.url) ? "auto" : "native",
        data: p.url,
        mimeType: /\.m3u8/i.test(p.url) ? "application/x-mpegURL" : "video/mp4",
        host: p.url.replace(/^(https?:\/\/[^\/]+).*$/, "$1"),
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": origin + "/",
            "Origin": origin
        },
        timeSkip: []
    });
}

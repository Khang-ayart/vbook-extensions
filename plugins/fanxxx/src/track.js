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

    let origin = String(p.ref || p.embed || BASE_URL).replace(/^(https?:\/\/[^\/]+).*$/, "$1");
    // vidara tra HLS (trinh phat dung blob/hls.js): chi coi la mp4 khi duoi file ro rang
    let isMp4 = /\.mp4(\?|$)/i.test(p.url);
    return Response.success({
        type: isMp4 ? "native" : "auto",
        data: p.url,
        mimeType: isMp4 ? "video/mp4" : "application/x-mpegURL",
        host: p.url.replace(/^(https?:\/\/[^\/]+).*$/, "$1"),
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": origin + "/",
            "Origin": origin
        },
        timeSkip: []
    });
}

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
    if (!p.slug || !p.t || !p.n) return Response.error("Thieu slug/token");

    // &hls=1 la che do 'HLS goc' cua site: URL tra thang playlist m3u8 de player tu tai
    let stream = BASE_URL + "/api/play/" + encodeURIComponent(p.slug) +
        "?t=" + encodeURIComponent(p.t) + "&n=" + encodeURIComponent(p.n) + "&hls=1";

    return Response.success({
        type: "native",
        data: stream,
        mimeType: "application/x-mpegURL",
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": p.page || (BASE_URL + "/"),
            "Origin": BASE_URL
        }
    });
}

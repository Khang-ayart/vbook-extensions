load('config.js');

function isMedia(u) {
    return /^https?:\/\//i.test(u) && /\.(m3u8|mp4|webm|mkv|m4v)(\?|#|$)/i.test(u);
}

function execute(data) {
    data = String(data || "").trim();
    if (!data) return Response.error("Không có link phát");

    let stream = data;
    let page = BASE_URL + "/";
    if (data.charAt(0) === "{") {
        try {
            let p = JSON.parse(data);
            stream = String(p.url || "");
            if (p.page) page = String(p.page);
        } catch (e) {
            return Response.error("Dữ liệu track không hợp lệ");
        }
    }
    if (!stream) return Response.error("Không có link phát");

    let headers = { "User-Agent": UserAgent.chrome(), "Referer": page };

    if (isMedia(stream)) {
        let mime = /\.m3u8(\?|#|$)/i.test(stream) ? "application/x-mpegURL" : "video/mp4";
        return Response.success({ type: "native", data: stream, mimeType: mime, headers: headers });
    }

    return Response.success({ type: "auto", data: stream, headers: headers });
}

load('config.js');

function clean(u) {
    return String(u || "")
        .replace(/\\u0026/g, "&")
        .replace(/\\u002F/gi, "/")
        .replace(/\\\//g, "/")
        .replace(/&amp;/g, "&")
        .trim();
}

function isMedia(u) {
    return /\.(m3u8|mp4|webm|mkv|m4v)(\?|#|$)/i.test(u);
}

// Quét trang tập: <video>/<source>/iframe, JSON-LD (contentUrl/embedUrl) và mọi URL .m3u8/.mp4 trong HTML/script
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url, { headers: { "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = String(response.text());
    let doc = Html.parse(html);

    let urls = [];
    let seen = {};
    function add(u) {
        u = clean(u);
        if (!u || u.charAt(0) === "#" || u.indexOf("data:") === 0) return;
        u = absUrl(u);
        if (seen[u]) return;
        seen[u] = true;
        urls.push(u);
    }

    doc.select("video[src], video source[src], source[src]").forEach(function (el) { add(el.attr("src")); });
    doc.select("video[data-src]").forEach(function (el) { add(el.attr("data-src")); });

    let re = /https?:(?:\\?\/){2}[^"'\s<>\\]+?\.(?:m3u8|mp4)(?:\?[^"'\s<>\\]*)?/gi;
    let mm;
    while ((mm = re.exec(html)) !== null) add(mm[0]);

    let ld = /"(?:contentUrl|embedUrl|videoUrl|hls|m3u8|src)"\s*:\s*"([^"]+)"/gi;
    while ((mm = ld.exec(html)) !== null) {
        let u = clean(mm[1]);
        if (isMedia(u)) add(u);
    }

    let media = urls.filter(isMedia);
    let tracks = [];
    media.forEach(function (u, i) {
        tracks.push({
            title: media.length > 1 ? "Server " + (i + 1) : "Mặc định",
            data: JSON.stringify({ url: u, page: url })
        });
    });

    if (tracks.length === 0) {
        // Dự phòng: iframe nhúng player
        doc.select("iframe[src]").forEach(function (el, i) {
            let u = absUrl(clean(el.attr("src")));
            if (u && !/google|facebook|twitter|cloudflare/i.test(u)) {
                tracks.push({ title: "Embed " + (i + 1), data: JSON.stringify({ url: u, page: url }) });
            }
        });
    }

    if (tracks.length === 0) return Response.error("Không tìm thấy link phát (trang đổi cấu trúc, cần cập nhật script)");
    return Response.success(tracks);
}

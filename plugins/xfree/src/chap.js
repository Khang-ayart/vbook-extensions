load('config.js');

// Trang video chua san link mp4 trong the meta (og:video) va JSON-LD
function execute(url) {
    url = normalizeUrl(url);
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let html = String(response.text());
    let doc = Html.parse(html);

    let stream = findStream(doc, html);
    if (!stream) return Response.error("Khong tim thay link video (trang doi cau truc, can cap nhat script)");

    return Response.success([
        {
            title: "Mặc định",
            data: JSON.stringify({ url: stream, page: url })
        }
    ]);
}

load('config.js');

// Moi video la mot "tap" duy nhat
function execute(url) {
    url = normalizeUrl(url);
    let id = videoId(url);
    if (id) url = BASE_URL + "/video?id=" + id;
    return Response.success([
        { name: "Xem video", url: url, description: "", lock: false, pay: false }
    ]);
}

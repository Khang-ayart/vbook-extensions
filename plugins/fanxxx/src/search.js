load('config.js');

function execute(query, page) {
    let url;
    if (page) {
        url = normalizeUrl(page);
    } else {
        query = String(query || "").trim();
        if (!query) return Response.success([], "");
        url = BASE_URL + "/?s=" + encodeURIComponent(query);
    }
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    return Response.success(parseList(doc), nextPage(doc));
}

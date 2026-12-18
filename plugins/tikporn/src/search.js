load('config.js');

function execute(query, page) {
    let url;
    if (page) {
        url = normalizeUrl(page);
    } else {
        query = String(query || "").trim();
        if (!query) return Response.success([], "");
        url = BASE_URL + "/search?q=" + encodeURIComponent(query);
    }
    return listPage(url);
}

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

    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();

    let items = parseList(doc);
    return Response.success(items, items.length ? nextPageUrl(doc, url) : "");
}

load('config.js');

function execute(query, page) {
    let url;
    if (page) {
        url = normalizeUrl(page);
    } else {
        let value = String(query || "").trim();
        url = value ? normalizeUrl(value) : BASE_URL + "/ai-drama";
    }

    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();

    let items = translateTitles(parseList(doc));
    return Response.success(items, items.length ? nextPageUrl(doc, url) : "");
}

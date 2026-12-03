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

    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseList(response.html());

    let n = pageOf(url);
    if (n > 1 && items.length) {
        let first = http(withPage(url, 1));
        if (first.ok) {
            let known = {};
            parseList(first.html()).forEach(function (i) { known[i.link] = true; });
            items = items.filter(function (i) { return !known[i.link]; });
        }
    }
    return Response.success(items, items.length ? withPage(url, n + 1) : "");
}
